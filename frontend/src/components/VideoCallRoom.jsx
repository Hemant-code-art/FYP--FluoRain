import { useLanguage } from "../context/LanguageContext";
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { 
  Video, 
  VideoOff, 
  Mic, 
  MicOff, 
  PhoneOff, 
  ShieldCheck, 
  FileText,
  RefreshCw,
  Maximize2,
  Minimize2,
  Camera,
  Volume2,
  VolumeX
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';

const RTC_CONFIG = {
  iceServers: [{ urls: 'stun:stun.l.google.com:19302' }]
};

export default function VideoCallRoom() {
  const { t: translate } = useLanguage();
  const { isVideoRoomOpen, closeVideoRoom, activeCallAppointment, showToast } = useApp();
  const { currentUser, activeDisplayName } = useAuth();

  const [isVideoOn, setIsVideoOn] = useState(true);
  const [isMicOn, setIsMicOn] = useState(true);
  const [isAudioOnly, setIsAudioOnly] = useState(false);
  const [isSpeakerMuted, setIsSpeakerMuted] = useState(false);
  const [showNotes, setShowNotes] = useState(false);
  const [notes, setNotes] = useState('');
  const [secondsRemaining, setSecondsRemaining] = useState(2850);

  // Local Camera / Media Stream state
  const [cameraStatus, setCameraStatus] = useState('idle'); // 'idle' | 'requesting' | 'active' | 'error'
  const [cameraError, setCameraError] = useState('');
  const [videoDevices, setVideoDevices] = useState([]);
  const [selectedDeviceId, setSelectedDeviceId] = useState('');
  const [isSelfViewExpanded, setIsSelfViewExpanded] = useState(false);

  // Remote Peer (Doctor / Patient in other tab) WebRTC state
  const [remoteConnected, setRemoteConnected] = useState(false);
  const [remoteInfo, setRemoteInfo] = useState(null); // { displayName, role }
  const [remoteMediaState, setRemoteMediaState] = useState({
    isVideoOn: true,
    isMicOn: true,
    isAudioOnly: false
  });
  const [remoteStreamVersion, setRemoteStreamVersion] = useState(0);

  const localVideoRef = useRef(null);
  const remoteVideoRef = useRef(null);
  const streamRef = useRef(null);
  const remoteStreamRef = useRef(null);
  const shouldStreamRef = useRef(false);

  // Signaling & PeerConnection refs
  const peerIdRef = useRef(`peer_${Math.random().toString(36).slice(2, 10)}`);
  const channelRef = useRef(null);
  const pcRef = useRef(null);
  const remotePeerIdRef = useRef(null);
  const pendingCandidatesRef = useRef([]);
  const isNegotiatingRef = useRef(false);

  const isDoctor = currentUser?.role === 'doctor';
  const localRole = isDoctor ? 'doctor' : 'patient';
  const localDisplayName = isDoctor
    ? (currentUser?.fullName || activeCallAppointment?.therapistName || 'Doctor')
    : (activeDisplayName !== 'Guest Visitor' ? activeDisplayName : (activeCallAppointment?.clientName || 'Patient'));

  const roomKey = activeCallAppointment?.bookingCode || activeCallAppointment?.id || 'FR-LIVE';

  const mediaStateRef = useRef({ isVideoOn: true, isMicOn: true, isAudioOnly: false });
  useEffect(() => {
    mediaStateRef.current = { isVideoOn, isMicOn, isAudioOnly };
  }, [isVideoOn, isMicOn, isAudioOnly]);

  const attachStreamToVideo = useCallback((videoEl, stream) => {
    if (videoEl && stream) {
      if (videoEl.srcObject !== stream) {
        videoEl.srcObject = stream;
      }
      videoEl.play().catch(() => {
        // Autoplay fallback handled by video element attributes
      });
    }
  }, []);

  const stopMediaStream = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (localVideoRef.current) {
      localVideoRef.current.srcObject = null;
    }
  }, []);

  const closePeerConnection = useCallback(() => {
    pendingCandidatesRef.current = [];
    remotePeerIdRef.current = null;
    isNegotiatingRef.current = false;
    if (pcRef.current) {
      pcRef.current.onicecandidate = null;
      pcRef.current.ontrack = null;
      pcRef.current.onconnectionstatechange = null;
      pcRef.current.close();
      pcRef.current = null;
    }
    if (remoteStreamRef.current) {
      remoteStreamRef.current.getTracks().forEach((t) => t.stop());
      remoteStreamRef.current = null;
    }
    if (remoteVideoRef.current) {
      remoteVideoRef.current.srcObject = null;
    }
    setRemoteConnected(false);
    setRemoteInfo(null);
    setRemoteStreamVersion(0);
  }, []);

  const broadcastSignal = useCallback((payload) => {
    if (channelRef.current) {
      try {
        channelRef.current.postMessage({
          ...payload,
          from: peerIdRef.current,
          role: localRole,
          displayName: localDisplayName
        });
      } catch {
        // Channel might already be closed
      }
    }
  }, [localDisplayName, localRole]);

  const syncTracksToPeer = useCallback(async (pc) => {
    if (!pc) return false;
    const stream = streamRef.current;
    let addedNewTrack = false;

    if (stream) {
      const transceivers = pc.getTransceivers();
      for (const track of stream.getTracks()) {
        // First look for an existing sender already sending this kind, or an inactive/recvonly transceiver for this kind
        const matchingTransceiver = transceivers.find(
          (t) =>
            (t.sender.track && t.sender.track.kind === track.kind) ||
            (!t.sender.track && t.receiver.track && t.receiver.track.kind === track.kind)
        );

        if (matchingTransceiver) {
          await matchingTransceiver.sender.replaceTrack(track);
          if (matchingTransceiver.direction !== 'sendrecv') {
            matchingTransceiver.direction = 'sendrecv';
            addedNewTrack = true;
          }
        } else {
          pc.addTrack(track, stream);
          addedNewTrack = true;
        }
      }
    }
    return addedNewTrack;
  }, []);

  const createPeerConnection = useCallback((targetPeerId) => {
    if (pcRef.current) {
      pcRef.current.close();
    }
    pendingCandidatesRef.current = [];
    remotePeerIdRef.current = targetPeerId;

    const pc = new RTCPeerConnection(RTC_CONFIG);
    pcRef.current = pc;

    pc.onicecandidate = (event) => {
      if (event.candidate) {
        broadcastSignal({
          type: 'ice-candidate',
          to: targetPeerId,
          candidate: event.candidate.toJSON()
        });
      }
    };

    pc.ontrack = (event) => {
      const inboundStream = event.streams && event.streams[0];
      if (inboundStream) {
        remoteStreamRef.current = inboundStream;
      } else {
        if (!remoteStreamRef.current) {
          remoteStreamRef.current = new MediaStream();
        }
        remoteStreamRef.current.addTrack(event.track);
      }
      setRemoteStreamVersion((v) => v + 1);
      setRemoteConnected(true);
    };

    pc.onconnectionstatechange = () => {
      if (pc.connectionState === 'connected') {
        setRemoteConnected(true);
      } else if (pc.connectionState === 'disconnected' || pc.connectionState === 'failed') {
        setRemoteConnected(false);
      }
    };

    return pc;
  }, [broadcastSignal]);

  const sendOffer = useCallback(async (targetPeerId, existingPc) => {
    if (!targetPeerId || isNegotiatingRef.current) return;
    isNegotiatingRef.current = true;
    try {
      const pc = existingPc || createPeerConnection(targetPeerId);
      await syncTracksToPeer(pc);

      const offer = await pc.createOffer({
        offerToReceiveAudio: true,
        offerToReceiveVideo: true
      });
      await pc.setLocalDescription(offer);

      broadcastSignal({
        type: 'offer',
        to: targetPeerId,
        sdp: pc.localDescription,
        mediaState: mediaStateRef.current
      });
    } catch {
      // Ignore transient negotiation errors
    } finally {
      isNegotiatingRef.current = false;
    }
  }, [broadcastSignal, createPeerConnection, syncTracksToPeer]);

  const startCamera = useCallback(async (deviceIdOverride) => {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraStatus('error');
      setCameraError('Camera access requires a modern browser on HTTPS or localhost.');
      return false;
    }

    shouldStreamRef.current = true;
    setCameraStatus('requesting');
    setCameraError('');
    stopMediaStream();

    const targetDeviceId = deviceIdOverride ?? selectedDeviceId;
    const videoConstraints = targetDeviceId
      ? { deviceId: { exact: targetDeviceId }, width: { ideal: 1280 }, height: { ideal: 720 } }
      : { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } };

    const audioConstraints = {
      echoCancellation: true,
      noiseSuppression: true,
      autoGainControl: true
    };

    try {
      let stream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: videoConstraints,
          audio: audioConstraints
        });
      } catch (audioOrDeviceErr) {
        if (
          audioOrDeviceErr.name === 'NotFoundError' ||
          audioOrDeviceErr.name === 'OverconstrainedError'
        ) {
          stream = await navigator.mediaDevices.getUserMedia({
            video: true,
            audio: false
          });
        } else {
          throw audioOrDeviceErr;
        }
      }

      if (!shouldStreamRef.current) {
        stream.getTracks().forEach((track) => track.stop());
        return false;
      }

      stream.getAudioTracks().forEach((track) => {
        track.enabled = mediaStateRef.current.isMicOn;
      });

      streamRef.current = stream;
      setCameraStatus('active');
      attachStreamToVideo(localVideoRef.current, stream);

      // Push new camera/mic tracks into active peer connection if peer is already connected
      if (pcRef.current && remotePeerIdRef.current) {
        const needsRenegotiation = await syncTracksToPeer(pcRef.current);
        if (needsRenegotiation) {
          const isInitiator = isDoctor || peerIdRef.current > remotePeerIdRef.current;
          if (isInitiator) {
            await sendOffer(remotePeerIdRef.current, pcRef.current);
          } else {
            broadcastSignal({
              type: 'renegotiate-request',
              to: remotePeerIdRef.current,
              mediaState: mediaStateRef.current
            });
          }
        }
      }

      // Populate available cameras
      if (navigator.mediaDevices.enumerateDevices) {
        try {
          const devices = await navigator.mediaDevices.enumerateDevices();
          const cams = devices.filter((d) => d.kind === 'videoinput');
          setVideoDevices(cams);
          const activeTrack = stream.getVideoTracks()[0];
          const activeId = activeTrack?.getSettings?.()?.deviceId;
          if (activeId) {
            setSelectedDeviceId(activeId);
          }
        } catch {
          // Ignore device enumeration errors
        }
      }

      return true;
    } catch (err) {
      if (!shouldStreamRef.current) return false;
      setCameraStatus('error');
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        setCameraError('Camera permission denied. Please allow camera access in your browser address bar.');
      } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
        setCameraError('No webcam detected on this device.');
      } else if (err.name === 'NotReadableError' || err.name === 'TrackStartError') {
        setCameraError('Camera is locked by another app/tab. Remote feed will still connect.');
      } else {
        setCameraError(err.message || 'Unable to start camera.');
      }
      return false;
    }
  }, [
    attachStreamToVideo,
    broadcastSignal,
    isDoctor,
    selectedDeviceId,
    sendOffer,
    stopMediaStream,
    syncTracksToPeer
  ]);

  // Reset room defaults whenever modal opens for an appointment
  useEffect(() => {
    if (isVideoRoomOpen && activeCallAppointment) {
      const voiceOnly = activeCallAppointment.mode?.toLowerCase().includes('voice') ?? false;
      setIsAudioOnly(voiceOnly);
      setIsVideoOn(!voiceOnly);
      setIsMicOn(true);
      setSecondsRemaining(2850);
      setIsSelfViewExpanded(false);
      setRemoteConnected(false);
      setRemoteInfo(null);
      setRemoteMediaState({ isVideoOn: !voiceOnly, isMicOn: true, isAudioOnly: voiceOnly });
    } else {
      shouldStreamRef.current = false;
      stopMediaStream();
      closePeerConnection();
      setCameraStatus('idle');
      setCameraError('');
    }
  }, [isVideoRoomOpen, activeCallAppointment, stopMediaStream, closePeerConnection]);

  // Main orchestration: start local camera and connect cross-tab BroadcastChannel + WebRTC signaling
  useEffect(() => {
    if (!isVideoRoomOpen || !activeCallAppointment) return;

    let disposed = false;
    const channelName = `fluorain_video_${roomKey}`;
    const channel = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel(channelName) : null;
    channelRef.current = channel;

    const handleMessage = async (event) => {
      if (disposed) return;
      const msg = event.data;
      if (!msg || msg.from === peerIdRef.current) return;
      if (msg.to && msg.to !== peerIdRef.current) return;

      const determineInitiator = (otherPeerId, otherRole) => {
        if (localRole !== otherRole) {
          return localRole === 'doctor';
        }
        return peerIdRef.current > otherPeerId;
      };

      if (msg.type === 'join' || msg.type === 'ready') {
        setRemoteInfo({ displayName: msg.displayName, role: msg.role });
        setRemoteConnected(true);
        if (msg.mediaState) {
          setRemoteMediaState(msg.mediaState);
        }

        const initiator = determineInitiator(msg.from, msg.role);
        if (initiator) {
          // Initiator creates/reuses connection and sends SDP offer
          await sendOffer(msg.from);
        } else if (msg.type === 'join') {
          // Non-initiator replies 'ready' so initiator knows we are present
          broadcastSignal({
            type: 'ready',
            to: msg.from,
            mediaState: mediaStateRef.current
          });
        }
      } else if (msg.type === 'offer') {
        setRemoteInfo({ displayName: msg.displayName, role: msg.role });
        if (msg.mediaState) {
          setRemoteMediaState(msg.mediaState);
        }

        try {
          const pc =
            pcRef.current && remotePeerIdRef.current === msg.from
              ? pcRef.current
              : createPeerConnection(msg.from);

          await pc.setRemoteDescription(new RTCSessionDescription(msg.sdp));
          await syncTracksToPeer(pc);

          // Flush queued ICE candidates
          for (const cand of pendingCandidatesRef.current) {
            try {
              await pc.addIceCandidate(new RTCIceCandidate(cand));
            } catch {
              // Ignore stale candidates
            }
          }
          pendingCandidatesRef.current = [];

          const answer = await pc.createAnswer();
          await pc.setLocalDescription(answer);

          broadcastSignal({
            type: 'answer',
            to: msg.from,
            sdp: pc.localDescription,
            mediaState: mediaStateRef.current
          });
        } catch {
          // Ignore offer handling errors on rapid toggles
        }
      } else if (msg.type === 'answer') {
        const pc = pcRef.current;
        if (!pc) return;
        if (msg.mediaState) {
          setRemoteMediaState(msg.mediaState);
        }
        try {
          await pc.setRemoteDescription(new RTCSessionDescription(msg.sdp));
          for (const cand of pendingCandidatesRef.current) {
            try {
              await pc.addIceCandidate(new RTCIceCandidate(cand));
            } catch {
              // Ignore stale candidates
            }
          }
          pendingCandidatesRef.current = [];
        } catch {
          // Ignore answer mismatch
        }
      } else if (msg.type === 'ice-candidate') {
        const pc = pcRef.current;
        if (!pc || !pc.remoteDescription) {
          pendingCandidatesRef.current.push(msg.candidate);
        } else {
          try {
            await pc.addIceCandidate(new RTCIceCandidate(msg.candidate));
          } catch {
            // Ignore bad candidate
          }
        }
      } else if (msg.type === 'renegotiate-request') {
        if (msg.mediaState) {
          setRemoteMediaState(msg.mediaState);
        }
        if (remotePeerIdRef.current === msg.from && pcRef.current) {
          await sendOffer(msg.from, pcRef.current);
        }
      } else if (msg.type === 'media-state') {
        if (msg.mediaState) {
          setRemoteMediaState(msg.mediaState);
        }
      } else if (msg.type === 'leave') {
        if (remotePeerIdRef.current === msg.from) {
          closePeerConnection();
        }
      }
    };

    if (channel) {
      channel.onmessage = handleMessage;
    }

    const initializeSession = async () => {
      const voiceOnly = activeCallAppointment.mode?.toLowerCase().includes('voice') ?? false;
      if (!voiceOnly) {
        await startCamera();
      }
      if (!disposed) {
        broadcastSignal({
          type: 'join',
          mediaState: mediaStateRef.current
        });
      }
    };

    initializeSession();

    const handleBeforeUnload = () => {
      broadcastSignal({ type: 'leave' });
    };
    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      disposed = true;
      window.removeEventListener('beforeunload', handleBeforeUnload);
      broadcastSignal({ type: 'leave' });
      if (channel) {
        channel.onmessage = null;
        channel.close();
      }
      channelRef.current = null;
      shouldStreamRef.current = false;
      stopMediaStream();
      closePeerConnection();
    };
  }, [isVideoRoomOpen, activeCallAppointment, roomKey]); // eslint-disable-line react-hooks/exhaustive-deps

  // Handle toggling video on/off or switching audio-only mode while staying in room
  useEffect(() => {
    if (!isVideoRoomOpen || !activeCallAppointment) return;

    broadcastSignal({
      type: 'media-state',
      to: remotePeerIdRef.current || undefined,
      mediaState: { isVideoOn, isMicOn, isAudioOnly }
    });
  }, [isVideoRoomOpen, activeCallAppointment, isVideoOn, isMicOn, isAudioOnly, broadcastSignal]);

  // Re-attach local & remote video streams when layout switches or stream updates
  useEffect(() => {
    if (cameraStatus === 'active' && streamRef.current) {
      attachStreamToVideo(localVideoRef.current, streamRef.current);
    }
  }, [cameraStatus, isSelfViewExpanded, isVideoOn, isAudioOnly, attachStreamToVideo]);

  useEffect(() => {
    if (remoteStreamRef.current && remoteVideoRef.current) {
      attachStreamToVideo(remoteVideoRef.current, remoteStreamRef.current);
    }
  }, [remoteStreamVersion, remoteConnected, remoteMediaState, isSelfViewExpanded, attachStreamToVideo]);

  // Sync mic mute state to active local audio tracks
  useEffect(() => {
    if (streamRef.current) {
      streamRef.current.getAudioTracks().forEach((track) => {
        track.enabled = isMicOn;
      });
    }
  }, [isMicOn]);

  // Sync speaker mute on remote video element
  useEffect(() => {
    if (remoteVideoRef.current) {
      remoteVideoRef.current.muted = isSpeakerMuted;
    }
  }, [isSpeakerMuted, remoteStreamVersion]);

  // Countdown timer
  useEffect(() => {
    let interval;
    if (isVideoRoomOpen) {
      interval = setInterval(() => {
        setSecondsRemaining((prev) => Math.max(0, prev - 1));
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isVideoRoomOpen]);

  if (!isVideoRoomOpen || !activeCallAppointment) return null;

  const formatTimer = (totalSecs) => {
    const mins = Math.floor(totalSecs / 60);
    const secs = totalSecs % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const handleEndCall = () => {
    shouldStreamRef.current = false;
    broadcastSignal({ type: 'leave' });
    stopMediaStream();
    closePeerConnection();
    closeVideoRoom();
    showToast('Consultation session concluded peacefully. Remember to drink water and take a gentle stroll.');
  };

  const handleToggleVideo = async () => {
    if (isAudioOnly) {
      setIsAudioOnly(false);
      setIsVideoOn(true);
      await startCamera();
      return;
    }

    if (isVideoOn) {
      shouldStreamRef.current = false;
      setIsVideoOn(false);
      stopMediaStream();
      setCameraStatus('idle');
    } else {
      setIsVideoOn(true);
      await startCamera();
    }
  };

  const handleToggleAudioOnly = async () => {
    if (!isAudioOnly) {
      shouldStreamRef.current = false;
      setIsAudioOnly(true);
      stopMediaStream();
      setCameraStatus('idle');
    } else {
      setIsAudioOnly(false);
      setIsVideoOn(true);
      await startCamera();
    }
  };

  const handleSwitchCamera = async () => {
    if (videoDevices.length < 2) return;
    const currentIndex = videoDevices.findIndex((d) => d.deviceId === selectedDeviceId);
    const nextDevice = videoDevices[(currentIndex + 1) % videoDevices.length];
    if (nextDevice) {
      setSelectedDeviceId(nextDevice.deviceId);
      await startCamera(nextDevice.deviceId);
    }
  };

  const remoteName = isDoctor
    ? (remoteInfo?.displayName || activeCallAppointment.clientName)
    : (remoteInfo?.displayName || activeCallAppointment.therapistName);

  const remoteSubtitle = isDoctor
    ? 'Confidential Patient Session'
    : activeCallAppointment.therapistTitle;

  const remoteInitials = isDoctor
    ? (remoteName.replace('Anonymous (', '').substring(0, 2).toUpperCase() || 'PT')
    : (activeCallAppointment.therapistInitials || 'TH');

  const remoteVideoLive =
    remoteConnected &&
    remoteStreamRef.current &&
    remoteStreamRef.current.getVideoTracks().some((t) => t.readyState === 'live') &&
    remoteMediaState.isVideoOn &&
    !remoteMediaState.isAudioOnly;

  const cameraLive = isVideoOn && !isAudioOnly && cameraStatus === 'active';

  return (
    <div className="fluo-call fixed inset-0 z-50 bg-[#0F2942] text-white flex flex-col animate-fade-in">
      
      {/* Top Bar with Baby Blue Accents */}
      <div className="px-6 py-4 bg-[#0F2942]/95 border-b border-sky-900/60 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-9 h-9 rounded-xl bg-sky-500/20 border border-sky-400/40 flex items-center justify-center text-sky-400">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-sm tracking-tight text-white">
              {translate("FluoRain Tele-Consultation ·")}{' '}{remoteName}
            </h3>
            <p className="text-[11px] text-sky-200 flex items-center gap-2">
              <span>{translate("End-to-End Encrypted Room (")}{roomKey})</span>
              <span className="text-sky-600">•</span>
              <span className="uppercase font-bold text-sky-300">
                {translate("Logged in as")}{' '}{isDoctor ? 'Doctor' : 'Patient'}
              </span>
            </p>
          </div>
        </div>

        {/* Timer & Session State */}
        <div className="flex items-center space-x-3">
          <div className="hidden md:flex items-center space-x-1.5 bg-sky-950/80 px-3 py-1.5 rounded-full border border-sky-800 text-xs">
            <span className={`w-2 h-2 rounded-full ${remoteConnected ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400 animate-ping'}`}></span>
            <span className="text-sky-100 font-semibold">
              {remoteConnected ? `${isDoctor ? 'Patient' : 'Doctor'} Connected` : `Waiting for ${isDoctor ? 'Patient' : 'Doctor'}`}
            </span>
          </div>

          <div className="flex items-center space-x-1.5 bg-sky-950/80 px-3 py-1.5 rounded-full border border-sky-800 text-xs font-mono">
            <span className="w-2 h-2 rounded-full bg-sky-400 animate-pulse"></span>
            <span className="text-sky-200">{translate("Remaining:")}</span>
            <span className="font-bold text-white">{formatTimer(secondsRemaining)}</span>
          </div>

          <button
            onClick={() => setShowNotes(!showNotes)}
            className={`p-2 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition ${
              showNotes ? 'bg-sky-500 border-sky-400 text-white' : 'bg-sky-950 border-sky-800 text-sky-200 hover:text-white'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span className="hidden sm:inline">{translate("Session Notes")}</span>
          </button>
        </div>
      </div>

      {/* Main Video Consultation Stage */}
      <div className="flex-1 relative flex overflow-hidden">
        
        {/* Main Stage: Remote Participant Feed (or Expanded Local Camera Preview) */}
        <div className="flex-1 relative call-stage flex items-center justify-center p-4">
          
          <div className="relative w-full h-full max-w-5xl rounded-3xl overflow-hidden border border-sky-900/60 bg-[#0F2942] flex items-center justify-center shadow-2xl">
            
            {isSelfViewExpanded && !isAudioOnly ? (
              /* Expanded Self Camera View */
              <div className="relative w-full h-full bg-[#091827] flex items-center justify-center">
                {cameraLive ? (
                  <video
                    ref={localVideoRef}
                    autoPlay
                    playsInline
                    muted
                    className="w-full h-full object-cover scale-x-[-1]"
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center text-sky-300 space-y-3 p-6 text-center">
                    <VideoOff className="w-10 h-10 text-sky-400" />
                    <span className="text-sm font-semibold">
                      {cameraStatus === 'requesting'
                        ? 'Starting camera...'
                        : cameraError || 'Camera is turned off'}
                    </span>
                    {cameraStatus === 'error' && (
                      <button
                        onClick={() => startCamera()}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-sky-500 hover:bg-sky-600 text-white text-xs font-bold transition"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        <span>{translate("Retry Camera")}</span>
                      </button>
                    )}
                  </div>
                )}

                <button
                  onClick={() => setIsSelfViewExpanded(false)}
                  className="absolute top-5 right-5 p-2.5 rounded-xl bg-[#0F2942]/80 hover:bg-[#0F2942] border border-sky-700/70 text-sky-200 hover:text-white transition"
                  title={translate("Minimize self view")}
                >
                  <Minimize2 className="w-4 h-4" />
                </button>
              </div>
            ) : (
              /* Main Remote Stage: Live WebRTC Remote Camera or Waiting Avatar */
              <div className="relative w-full h-full flex items-center justify-center bg-[#091827]">
                <video
                  ref={remoteVideoRef}
                  autoPlay
                  playsInline
                  muted={isSpeakerMuted}
                  className={`w-full h-full object-cover transition-opacity duration-300 ${
                    remoteVideoLive ? 'opacity-100' : 'opacity-0 pointer-events-none absolute inset-0'
                  }`}
                />

                {!remoteVideoLive && (
                  <div className="flex flex-col items-center justify-center text-center p-8 space-y-4 z-10">
                    <div className="w-32 h-32 rounded-3xl bg-gradient-to-tr from-sky-400 to-sky-600 text-white font-extrabold text-4xl flex items-center justify-center border-4 border-sky-300 shadow-2xl">
                      {remoteInitials}
                    </div>
                    <div>
                      <h4 className="font-extrabold text-2xl text-white tracking-tight">{remoteName}</h4>
                      <p className="text-xs text-sky-200">{remoteSubtitle}</p>
                      <div className="mt-3 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-sky-950/80 border border-sky-700 text-sky-200 text-xs">
                        <span className={`w-2 h-2 rounded-full ${remoteConnected ? 'bg-emerald-400 animate-pulse' : 'bg-sky-400 animate-ping'}`}></span>
                        <span>
                          {remoteConnected
                            ? (remoteMediaState.isAudioOnly
                                ? 'Connected in Audio-Only Mode'
                                : 'Connected · Waiting for remote camera')
                            : `Open another tab as ${isDoctor ? 'Patient' : 'Doctor'} and join room ${roomKey}`}
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Audio-only local stage overlay */}
            {isAudioOnly && (
              <div className="absolute inset-0 bg-[#0F2942]/95 flex flex-col items-center justify-center space-y-4 z-10">
                <div className="w-24 h-24 rounded-full bg-sky-500/20 border-2 border-sky-400 flex items-center justify-center text-sky-300 animate-pulse">
                  <Mic className="w-10 h-10" />
                </div>
                <div className="text-center">
                  <h4 className="font-bold text-lg text-white">{remoteName}</h4>
                  <p className="text-xs text-sky-300">
                    {remoteConnected ? 'Voice Consultation Connected' : 'Voice-Only Consultation Active'}
                  </p>
                </div>
              </div>
            )}

            {/* Remote Participant Info Badge Overlay */}
            <div className="absolute bottom-6 left-6 bg-[#0F2942]/90 backdrop-blur-md px-4 py-2.5 rounded-2xl border border-sky-700/60 flex items-center space-x-3 z-20">
              <span className={`w-2.5 h-2.5 rounded-full ${remoteConnected ? 'bg-emerald-400 animate-pulse' : 'bg-sky-400 animate-ping'}`}></span>
              <div>
                <div className="text-xs font-bold text-white flex items-center gap-1.5">
                  <span>{remoteName}</span>
                  <span className="text-[10px] bg-sky-500/20 text-sky-300 px-1.5 py-0.2 rounded">
                    {isDoctor ? 'Patient' : 'NMC Verified'}
                  </span>
                  {remoteConnected && !remoteMediaState.isMicOn && (
                    <span className="inline-flex items-center gap-1 text-[10px] bg-rose-500/20 text-rose-300 px-1.5 py-0.2 rounded">
                      <MicOff className="w-3 h-3" />
                      {translate("Muted")}
                    </span>
                  )}
                </div>
                <div className="text-[10px] text-sky-200">{remoteSubtitle}</div>
              </div>
            </div>

            {/* Client Floating Self-View (Live Webcam Feed) */}
            {!isSelfViewExpanded && (
              <div className="absolute top-6 right-6 w-48 sm:w-64 aspect-video rounded-2xl overflow-hidden border-2 border-sky-400/70 bg-sky-950 shadow-xl flex items-center justify-center group z-20">
                {isVideoOn && !isAudioOnly ? (
                  cameraStatus === 'active' ? (
                    <div className="relative w-full h-full bg-[#091827]">
                      <video
                        ref={localVideoRef}
                        autoPlay
                        playsInline
                        muted
                        className="w-full h-full object-cover scale-x-[-1]"
                      />

                      {/* Live Indicator & Name Overlay */}
                      <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between gap-2 pointer-events-none">
                        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-lg bg-[#0F2942]/85 backdrop-blur-xs border border-sky-700/60 text-[10px] font-semibold text-white truncate max-w-[165px]">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0"></span>
                          <span className="truncate">{translate("You (")}{isDoctor ? 'Doctor' : 'Patient'})</span>
                        </span>
                        {!isMicOn && (
                          <span className="p-1 rounded-lg bg-rose-600/90 text-white">
                            <MicOff className="w-3 h-3" />
                          </span>
                        )}
                      </div>

                      {/* Quick Actions on Hover */}
                      <div className="absolute top-2 right-2 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        {videoDevices.length > 1 && (
                          <button
                            onClick={handleSwitchCamera}
                            className="p-1.5 rounded-lg bg-[#0F2942]/80 hover:bg-[#0F2942] border border-sky-700/60 text-sky-200 hover:text-white transition"
                            title={translate("Switch Camera")}
                          >
                            <Camera className="w-3.5 h-3.5" />
                          </button>
                        )}
                        <button
                          onClick={() => setIsSelfViewExpanded(true)}
                          className="p-1.5 rounded-lg bg-[#0F2942]/80 hover:bg-[#0F2942] border border-sky-700/60 text-sky-200 hover:text-white transition"
                          title={translate("Expand camera view")}
                        >
                          <Maximize2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ) : cameraStatus === 'requesting' ? (
                    <div className="w-full h-full bg-[#0F2942] flex flex-col items-center justify-center text-sky-300 p-3 text-center">
                      <RefreshCw className="w-5 h-5 mb-1.5 text-sky-400 animate-spin" />
                      <span className="text-[10px] font-semibold text-sky-100">{translate("Accessing Camera...")}</span>
                    </div>
                  ) : (
                    <div className="w-full h-full bg-[#0F2942] flex flex-col items-center justify-center text-center p-3 space-y-1.5">
                      <VideoOff className="w-5 h-5 text-amber-400" />
                      <span className="text-[10px] text-sky-100 leading-tight line-clamp-2">
                        {cameraError || 'Camera unavailable'}
                      </span>
                      <button
                        onClick={() => startCamera()}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-sky-500 hover:bg-sky-600 text-white text-[10px] font-bold transition"
                      >
                        <RefreshCw className="w-3 h-3" />
                        <span>{translate("Enable Camera")}</span>
                      </button>
                    </div>
                  )
                ) : (
                  <div className="w-full h-full bg-sky-950 flex flex-col items-center justify-center text-sky-400">
                    <VideoOff className="w-6 h-6 mb-1 text-sky-500" />
                    <span className="text-[10px]">
                      {isAudioOnly ? 'Audio Only' : 'Camera Off'}
                    </span>
                  </div>
                )}
              </div>
            )}

          </div>

        </div>

        {/* Side Notes Drawer in Baby Blue & Navy */}
        {showNotes && (
          <div className="w-80 bg-[#0F2942] border-l border-sky-900 p-5 flex flex-col">
            <h4 className="font-bold text-xs uppercase tracking-wider text-sky-300 mb-3 flex items-center gap-1.5">
              <FileText className="w-4 h-4 text-sky-400" />
              <span>{isDoctor ? 'Clinical Session Scratchpad' : 'Personal Reflection Notes'}</span>
            </h4>
            <p className="text-[11px] text-sky-200/70 mb-3">
              {translate("These notes are private to you. They are never shared or uploaded to the cloud.")}
            </p>
            <textarea
              rows={14}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Jot down therapeutic insights, coping techniques, or reflections discussed during your session..."
              className="w-full flex-1 p-3 bg-sky-950/80 border border-sky-800 rounded-xl text-xs text-slate-100 focus:outline-none focus:ring-1 focus:ring-sky-400"
            />
          </div>
        )}

      </div>

      {/* Bottom Floating Control Bar */}
      <div className="py-4 bg-[#0F2942] border-t border-sky-900 flex flex-wrap items-center justify-center gap-3 px-4">
        
        {/* Toggle Mic */}
        <button
          onClick={() => setIsMicOn(!isMicOn)}
          className={`p-3.5 rounded-2xl transition ${
            isMicOn ? 'bg-sky-950 hover:bg-sky-900 text-white border border-sky-800' : 'bg-rose-600 hover:bg-rose-700 text-white shadow-lg'
          }`}
          title={isMicOn ? 'Mute Microphone' : 'Unmute Microphone'}
        >
          {isMicOn ? <Mic className="w-5 h-5 text-sky-300" /> : <MicOff className="w-5 h-5" />}
        </button>

        {/* Toggle Video */}
        <button
          onClick={handleToggleVideo}
          className={`p-3.5 rounded-2xl transition ${
            isVideoOn && !isAudioOnly
              ? 'bg-sky-950 hover:bg-sky-900 text-white border border-sky-800'
              : 'bg-rose-600 hover:bg-rose-700 text-white shadow-lg'
          }`}
          title={isVideoOn && !isAudioOnly ? 'Turn Off Camera' : 'Turn On Camera'}
        >
          {isVideoOn && !isAudioOnly ? <Video className="w-5 h-5 text-sky-300" /> : <VideoOff className="w-5 h-5" />}
        </button>

        {/* Toggle Remote Speaker Mute (helpful when testing 2 tabs on one laptop) */}
        <button
          onClick={() => setIsSpeakerMuted(!isSpeakerMuted)}
          className={`p-3.5 rounded-2xl transition ${
            !isSpeakerMuted
              ? 'bg-sky-950 hover:bg-sky-900 text-white border border-sky-800'
              : 'bg-amber-600 hover:bg-amber-700 text-white shadow-lg'
          }`}
          title={isSpeakerMuted ? 'Unmute Remote Audio' : 'Mute Remote Audio (avoid speaker echo)'}
        >
          {!isSpeakerMuted ? <Volume2 className="w-5 h-5 text-sky-300" /> : <VolumeX className="w-5 h-5" />}
        </button>

        {/* Switch Camera Button (when multiple cameras exist) */}
        {videoDevices.length > 1 && isVideoOn && !isAudioOnly && (
          <button
            onClick={handleSwitchCamera}
            className="p-3.5 rounded-2xl bg-sky-950 hover:bg-sky-900 text-white border border-sky-800 transition"
            title={translate("Switch Camera Device")}
          >
            <Camera className="w-5 h-5 text-sky-300" />
          </button>
        )}

        {/* Switch to Voice-Only Call */}
        <button
          onClick={handleToggleAudioOnly}
          className={`px-4 py-3 rounded-2xl border text-xs font-bold transition ${
            isAudioOnly ? 'bg-sky-500 border-sky-400 text-white' : 'bg-sky-950 border-sky-800 text-sky-200 hover:text-white'
          }`}
        >
          {isAudioOnly ? 'Switch to Video Mode' : 'Audio Only Mode'}
        </button>

        {/* End Call Button */}
        <button
          onClick={handleEndCall}
          className="flex items-center space-x-2 px-6 py-3.5 rounded-2xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-sm shadow-lg shadow-rose-600/30 transition hover:scale-[1.02]"
        >
          <PhoneOff className="w-5 h-5" />
          <span>{translate("Leave Session")}</span>
        </button>

      </div>

    </div>
  );
}
