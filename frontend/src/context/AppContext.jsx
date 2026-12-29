import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';
import { 
  INITIAL_CRISIS_LOGS,
} from '../data/mockDatabase';

const AppContext = createContext();

async function communityRequest(path, token, method = 'GET', body, signal) {
  const headers = {};
  if (token) headers.Authorization = 'Bearer ' + token;
  if (body) headers['Content-Type'] = 'application/json';
  const response = await fetch(path, { method, headers, body: body ? JSON.stringify(body) : undefined, signal });
  const result = await response.json().catch(() => null);
  if (!response.ok || result === null) throw new Error(result?.error || 'Could not connect to Chautari. Please try again.');
  return result;
}

export const AppProvider = ({ children }) => {
  const { isAuthenticated, currentUser, authToken } = useAuth();
  // Navigation & Role View state (per-tab via sessionStorage so Doctor and Patient tabs stay independent)
  const [currentView, setCurrentView] = useState(() => {
    if (new URLSearchParams(window.location.hash.slice(1)).has('reset')) return 'login';
    return sessionStorage.getItem('fluorain_view') || 'landing';
  });

  // Posts state
  const [posts, setPosts] = useState([]);
  const [postsError, setPostsError] = useState('');

  // Appointments state
  const [appointments, setAppointments] = useState([]);
  const [appointmentsLoading, setAppointmentsLoading] = useState(false);
  const [appointmentsError, setAppointmentsError] = useState('');

  useEffect(() => {
    setAppointments([]);
    setAppointmentsError('');
    if (!authToken || !currentUser) {
      setAppointmentsLoading(false);
      return;
    }
    const controller = new AbortController();
    const loadAppointments = async () => {
      setAppointmentsLoading(true);
      try {
        const response = await fetch('/api/appointments', {
          headers: { Authorization: `Bearer ${authToken}` },
          signal: controller.signal
        });
        if (!response.headers.get('content-type')?.includes('application/json')) {
          throw new Error('The appointments service is unavailable. Please restart the backend and refresh this page.');
        }
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || 'Could not load appointments.');
        if (!Array.isArray(result)) throw new Error('Could not load appointments.');
        if (!controller.signal.aborted) setAppointments(result);
      } catch (error) {
        if (!controller.signal.aborted) setAppointmentsError(error.message);
      } finally {
        if (!controller.signal.aborted) setAppointmentsLoading(false);
      }
    };
    loadAppointments();
    window.addEventListener('focus', loadAppointments);
    return () => {
      controller.abort();
      window.removeEventListener('focus', loadAppointments);
    };
  }, [authToken, currentUser?.id, currentUser?._id, currentView]);

  // The directory starts empty; real clinicians are added through registration.
  const [therapistsList, setTherapistsList] = useState([]);

  useEffect(() => {
    let cancelled = false;
    const loadProfessionals = () => fetch('/api/professionals')
      .then((response) => {
        if (!response.ok) throw new Error('Could not load counselor profiles.');
        return response.json();
      })
      .then((doctors) => {
        if (cancelled || !Array.isArray(doctors)) return;
        setTherapistsList(doctors.map((doctor) => ({
          id: doctor.id,
          name: doctor.fullName,
          title: doctor.professionalType || doctor.title || 'Mental health professional',
          license: doctor.license || 'License not provided',
          experience: '',
          rating: null,
          reviewCount: 0,
          initials: doctor.avatarInitials || doctor.fullName.split(/\s+/).map((part) => part[0]).join('').slice(0, 2).toUpperCase(),
          location: doctor.city || 'Nepal',
          languages: doctor.languages || [],
          consultationModes: doctor.consultationModes || [],
          availableDays: doctor.availableDays || [],
          availableSlots: doctor.availableSlots || [],
          feeNpr: doctor.feeNpr || null,
          specialties: doctor.specialties || [],
          bio: doctor.bio || 'Professional profile details will be added soon.',
          profileReady: Boolean(doctor.profileReady) && doctor.verificationStatus === 'Verified',
          verificationStatus: doctor.verificationStatus || 'Pending Review'
        })));
      })
      .catch(() => { if (!cancelled) setTherapistsList([]); });
    loadProfessionals();
    window.addEventListener('fluorain:professionals-updated', loadProfessionals);
    return () => { cancelled = true; window.removeEventListener('fluorain:professionals-updated', loadProfessionals); };
  }, [currentUser?.id]);

  // Reports state (for Admin)
  const [reports, setReports] = useState([]);
  const [reportsError, setReportsError] = useState('');

  useEffect(() => {
    let controller;
    const load = async () => {
      controller?.abort();
      controller = new AbortController();
      const { signal } = controller;
      setPostsError('');
      setReportsError('');
      const loadPosts = communityRequest('/api/posts', authToken, 'GET', undefined, signal)
        .then((result) => { if (!signal.aborted) setPosts(result); })
        .catch((error) => { if (!signal.aborted) setPostsError(error.message); });
      const loadReports = authToken && currentUser?.role === 'admin'
        ? communityRequest('/api/admin/reports', authToken, 'GET', undefined, signal)
          .then((result) => { if (!signal.aborted) setReports(result); })
          .catch((error) => { if (!signal.aborted) setReportsError(error.message); })
        : null;
      await Promise.all([loadPosts, loadReports]);
    };
    if (currentUser?.role !== 'admin') setReports([]);
    load();
    window.addEventListener('focus', load);
    return () => {
      controller?.abort();
      window.removeEventListener('focus', load);
    };
  }, [authToken, currentUser?.role, currentView]);

  // Crisis logs state (for Admin)
  const [crisisLogs, setCrisisLogs] = useState(() => {
    const saved = localStorage.getItem('fluorain_crisis_logs');
    return saved ? JSON.parse(saved) : INITIAL_CRISIS_LOGS;
  });

  const [clinicalNotes, setClinicalNotes] = useState([]);
  const [clinicalNotesLoading, setClinicalNotesLoading] = useState(false);
  const [clinicalNotesError, setClinicalNotesError] = useState('');

  useEffect(() => {
    let cancelled = false;
    setClinicalNotes([]);
    setClinicalNotesError('');
    if (!authToken || currentUser?.role !== 'doctor') {
      setClinicalNotesLoading(false);
      return;
    }
    const loadNotes = async () => {
      setClinicalNotesLoading(true);
      try {
        const headers = { Authorization: 'Bearer ' + authToken, 'Content-Type': 'application/json' };
        // Recover older browser notes only when they belong to this clinician
        // and can be linked to one of their saved appointments.
        let legacy = [];
        try { legacy = JSON.parse(localStorage.getItem('fluorain_clinical_notes') || '[]'); } catch {}
        if (!Array.isArray(legacy)) legacy = [];
        const clinicianId = currentUser.id || currentUser._id;
        const migratedIds = new Set();
        for (const note of legacy) {
          if (cancelled) return;
          if (note.therapistId !== clinicianId || !note.summary?.trim() || !note.id) continue;
          const matches = appointments.filter((appointment) =>
            appointment.therapistId === clinicianId &&
            (note.appointmentId ? appointment.id === note.appointmentId : appointment.clientName === note.clientName)
          );
          if (matches.length !== 1) continue;
          const response = await fetch('/api/clinical-notes', {
            method: 'POST', headers,
            body: JSON.stringify({
              appointmentId: matches[0].id, summary: note.summary,
              homework: note.homework || '', nextStep: note.nextStep || '', sourceId: note.id
            })
          });
          if (!response.ok) throw new Error('Could not transfer an older browser note. It is still kept in this browser.');
          migratedIds.add(note.id);
        }
        if (migratedIds.size) {
          const latest = JSON.parse(localStorage.getItem('fluorain_clinical_notes') || '[]');
          localStorage.setItem('fluorain_clinical_notes', JSON.stringify(latest.filter((note) => !migratedIds.has(note.id))));
        }
        const response = await fetch('/api/clinical-notes', { headers });
        const result = await response.json().catch(() => ({}));
        if (!response.ok || !Array.isArray(result)) throw new Error(result.error || 'Could not load clinical records. Restart the backend and refresh.');
        if (!cancelled) setClinicalNotes(result);
      } catch (error) {
        if (!cancelled) setClinicalNotesError(error.message);
      } finally {
        if (!cancelled) setClinicalNotesLoading(false);
      }
    };
    loadNotes();
    return () => { cancelled = true; };
  }, [authToken, currentUser?.id, currentUser?._id, currentUser?.role, appointments]);

  // Consultant Availability Slots
  const [consultantSlots, setConsultantSlots] = useState({
    "10:30 AM": true,
    "02:00 PM": true,
    "04:30 PM": true,
    "06:00 PM": false,
    "07:30 PM": false
  });

  // Modals state
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatPrefill, setChatPrefill] = useState('');
  
  const [isBookingOpen, setIsBookingOpen] = useState(false);
  const [bookingTherapist, setBookingTherapist] = useState(null);
  const [bookingAfterSignIn, setBookingAfterSignIn] = useState(null);
  
  const [isEsewaOpen, setIsEsewaOpen] = useState(false);
  const [pendingBookingData, setPendingBookingData] = useState(null);

  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isSignOutConfirmOpen, setIsSignOutConfirmOpen] = useState(false);

  const [isVideoRoomOpen, setIsVideoRoomOpen] = useState(false);
  const [activeCallAppointment, setActiveCallAppointment] = useState(null);

  const [activeSpecialtyFilter, setActiveSpecialtyFilter] = useState('All');

  // Toast notification
  const [toast, setToast] = useState(null);

  useEffect(() => {
    sessionStorage.setItem('fluorain_view', currentView);
  }, [currentView]);

  // Keep shared state synced across browser tabs (e.g. Patient & Doctor tabs)
  useEffect(() => {
    const handleStorage = (e) => {
      if (!e.newValue) return;
      try {
        if (e.key === 'fluorain_crisis_logs') setCrisisLogs(JSON.parse(e.newValue));
      } catch {
        // ignore parse errors
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  useEffect(() => {
    localStorage.setItem('fluorain_crisis_logs', JSON.stringify(crisisLogs));
  }, [crisisLogs]);



  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), type === 'warning' ? 3000 : 4500);
  };
  const dismissToast = () => setToast(null);

  const saveCommunityChange = async (path, body, onSaved, message, method = 'POST') => {
    if (!authToken) {
      showToast('Sign in to participate in Chautari.', 'info');
      return false;
    }
    try {
      const result = await communityRequest(path, authToken, method, body);
      onSaved(result);
      if (message) showToast(message);
      return true;
    } catch (error) {
      showToast(error.message, 'error');
      return false;
    }
  };

  const replacePost = (post) => setPosts((previous) => previous.map((item) => item.id === post.id ? post : item));
  const createPost = (post) => saveCommunityChange('/api/posts', post,
    (saved) => setPosts((previous) => [saved, ...previous.filter((item) => item.id !== saved.id)]), 'Your post was shared.');
  const reactToPost = (postId, reaction) => saveCommunityChange('/api/posts/' + postId + '/reactions', { reaction }, replacePost);
  const addComment = (postId, comment) => saveCommunityChange('/api/posts/' + postId + '/comments', comment, replacePost, 'Your reply was posted.');
  const reportPost = (postId) => saveCommunityChange('/api/posts/' + postId + '/reports', {}, () => {}, 'Post reported for moderation review.');

  const dismissReport = (reportId) => saveCommunityChange('/api/admin/reports/' + reportId, { action: 'dismiss' },
    () => setReports((previous) => previous.filter((report) => report.id !== reportId)), 'Report dismissed.', 'PATCH');
  const deleteReportedPost = (reportId) => saveCommunityChange('/api/admin/reports/' + reportId, { action: 'remove-post' },
    ({ postId }) => {
      setPosts((previous) => previous.filter((post) => post.id !== postId));
      setReports((previous) => previous.filter((report) => report.postId !== postId));
    }, 'Post removed from Chautari.', 'PATCH');

  const updateTherapistVerification = async (therapistId, status) => {
    try {
      const response = await fetch(`/api/admin/professionals/${therapistId}/verification`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${authToken}` },
        body: JSON.stringify({ verificationStatus: status })
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || 'Could not update verification status.');
      setTherapistsList((prev) => prev.map((therapist) => therapist.id === result.id
        ? { ...therapist, verificationStatus: result.verificationStatus }
        : therapist));
      showToast(`Professional verification updated to: ${result.verificationStatus}`);
    } catch (error) {
      showToast(error.message || 'Could not update verification status.', 'error');
    }
  };

  // Consultant actions
  const addClinicalNote = async (note) => {
    try {
      const response = await fetch('/api/clinical-notes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + authToken },
        body: JSON.stringify(note)
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || 'Could not save the clinical note.');
      setClinicalNotes((previous) => [result, ...previous.filter((item) => item.id !== result.id)]);
      showToast('Clinical note saved to the database.');
      return true;
    } catch (error) {
      showToast(error.message, 'error');
      return false;
    }
  };

  const toggleConsultantSlot = (slot) => {
    setConsultantSlots(prev => ({
      ...prev,
      [slot]: !prev[slot]
    }));
  };

  const completeAppointment = (aptId) => {
    setAppointments(prev =>
      prev.map(a => (a.id === aptId ? { ...a, status: 'Completed' } : a))
    );
    showToast('Session marked as completed. Payout recorded.');
  };

  // Booking & Appointment methods
  const openBookingModal = (therapist) => {
    if (!isAuthenticated) {
      setBookingAfterSignIn(therapist);
      setCurrentView('login');
      showToast('Please sign in as a patient before booking an appointment.', 'info');
      return;
    }
    if (currentUser?.role !== 'patient') {
      showToast('Only patient accounts can book appointments.', 'warning');
      return;
    }
    setBookingTherapist(therapist);
    setIsBookingOpen(true);
  };

  const resumeBooking = (user, dashboard) => {
    const requested = bookingAfterSignIn;
    setBookingAfterSignIn(null);
    setCurrentView(dashboard);
    if (user.role !== 'patient' || !requested) return;
    setBookingTherapist(requested);
    setIsBookingOpen(true);
  };

  const closeBookingModal = () => {
    setIsBookingOpen(false);
    setBookingTherapist(null);
  };

  const initiatePayment = (bookingPayload) => {
    setPendingBookingData(bookingPayload);
    setIsBookingOpen(false);
    setIsEsewaOpen(true);
  };

  const completeEsewaPayment = async (esewaRef) => {
    if (!pendingBookingData) return;

    const booking = pendingBookingData;
    try {
      const response = await fetch('/api/appointments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`
        },
        body: JSON.stringify({
          therapistId: booking.therapist.id,
          therapistName: booking.therapist.name,
          therapistTitle: booking.therapist.title,
          therapistInitials: booking.therapist.initials,
          date: booking.selectedDay,
          timeSlot: booking.selectedSlot,
          mode: booking.selectedMode,
          clientDisplayName: booking.clientName,
          concerns: booking.notes,
          feeNpr: booking.therapist.feeNpr,
          paymentRef: esewaRef || `ESEWA_TXN_${Math.floor(10000 + Math.random() * 90000)}`
        })
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || 'The appointment could not be saved.');

      setAppointments((prev) => [result, ...prev]);
      setIsEsewaOpen(false);
      setPendingBookingData(null);
      setCurrentView('patient');
      showToast(`Appointment confirmed with ${result.therapistName}!`, 'success');
    } catch (error) {
      setIsEsewaOpen(false);
      setPendingBookingData(null);
      showToast(error.message || 'The appointment could not be saved. Please sign in and try again.', 'error');
    }
  };

  const cancelAppointment = (aptId) => {
    setAppointments(prev =>
      prev.map(a => (a.id === aptId ? { ...a, status: 'Cancelled' } : a))
    );
    showToast('Appointment cancelled. Refund initiated to your eSewa ID.', 'info');
  };

  const rescheduleAppointment = (aptId, newDateSlot) => {
    setAppointments(prev =>
      prev.map(a => (a.id === aptId ? { ...a, date: newDateSlot, status: 'Rescheduled' } : a))
    );
    showToast('Appointment rescheduled successfully.');
  };

  // Video Consultation Room
  const openVideoRoom = (appointment) => {
    setActiveCallAppointment(appointment);
    setIsVideoRoomOpen(true);
  };

  const closeVideoRoom = () => {
    setIsVideoRoomOpen(false);
    setActiveCallAppointment(null);
  };

  // Chatbot helpers
  const openChatWithPrompt = (promptText = '') => {
    setChatPrefill(promptText);
    setIsChatOpen(true);
  };

  return (
    <AppContext.Provider
      value={{
        currentView,
        setCurrentView,
        posts,
        postsError,
        createPost,
        reactToPost,
        addComment,
        reportPost,
        reports,
        reportsError,
        dismissReport,
        deleteReportedPost,
        crisisLogs,
        clinicalNotes,
        clinicalNotesLoading,
        clinicalNotesError,
        addClinicalNote,
        consultantSlots,
        toggleConsultantSlot,
        completeAppointment,
        appointments,
        appointmentsLoading,
        appointmentsError,
        therapists: therapistsList,
        updateTherapistVerification,
        openBookingModal,
        closeBookingModal,
        isBookingOpen,
        bookingTherapist,
        bookingAfterSignIn,
        resumeBooking,
        initiatePayment,
        isEsewaOpen,
        setIsEsewaOpen,
        pendingBookingData,
        completeEsewaPayment,
        cancelAppointment,
        rescheduleAppointment,
        isProfileOpen,
        setIsProfileOpen,
        isSignOutConfirmOpen,
        setIsSignOutConfirmOpen,
        isVideoRoomOpen,
        activeCallAppointment,
        openVideoRoom,
        closeVideoRoom,
        isChatOpen,
        setIsChatOpen,
        chatPrefill,
        openChatWithPrompt,
        activeSpecialtyFilter,
        setActiveSpecialtyFilter,
        toast,
        showToast,
        dismissToast
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => useContext(AppContext);
