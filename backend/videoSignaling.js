import mongoose from 'mongoose';

const presenceTimeout = 25_000;
const signalTypes = new Set(['offer', 'answer', 'ice-candidate', 'media-state']);

export function registerVideoSignaling(app, requireAuth, Appointment) {
  const rooms = new Map();
  const prune = () => {
    for (const [key, room] of rooms) {
      for (const [role, peer] of room) {
        if (Date.now() - peer.lastSeen > presenceTimeout) room.delete(role);
      }
      if (!room.size) rooms.delete(key);
    }
  };
  setInterval(prune, presenceTimeout).unref();

  app.post('/api/appointments/:id/video', requireAuth, async (req, res, next) => {
    try {
      const { id } = req.params;
      const { peerId, action, signal } = req.body ?? {};
      const { role, _id } = req.authUser;
      if (!mongoose.isObjectIdOrHexString(id) || typeof peerId !== 'string' ||
          !/^[a-f0-9-]{36}$/.test(peerId) || !['join', 'poll', 'signal', 'leave'].includes(action)) {
        return res.status(400).json({ error: 'Invalid video room request.' });
      }

      const ownership = role === 'doctor' ? { therapistId: String(_id) } : { patientId: _id };
      if (!['patient', 'doctor'].includes(role) || !await Appointment.exists({
        _id: id, ...ownership, status: 'Confirmed', mode: 'Video Call'
      })) {
        return res.status(403).json({ error: 'This video room is only available to the booked patient and doctor.' });
      }

      res.set('Cache-Control', 'no-store');
      const key = id.toLowerCase();
      let room = rooms.get(key);
      let peer = room?.get(role);
      if (action === 'leave') {
        if (peer?.id === peerId) {
          room.delete(role);
          if (!room.size) rooms.delete(key);
        }
        return res.json({});
      }
      if (action === 'join') {
        if (!room) rooms.set(key, room = new Map());
        if (peer?.id !== peerId) {
          peer = { id: peerId, messages: [], sequence: 0 };
          room.set(role, peer);
        }
      } else if (peer?.id !== peerId || Date.now() - peer.lastSeen > presenceTimeout) {
        return res.status(409).json({ error: 'This video room connection ended. Leave and rejoin to resume.' });
      }
      peer.lastSeen = Date.now();
      const other = room.get(role === 'doctor' ? 'patient' : 'doctor');
      const remote = other && Date.now() - other.lastSeen <= presenceTimeout ? other : null;

      if (action === 'signal') {
        if (!signalTypes.has(signal?.type)) return res.status(400).json({ error: 'Invalid video signal.' });
        if (remote?.id === signal.to) {
          remote.messages.push({ ...signal, from: peer.id, sequence: ++remote.sequence });
          if (remote.messages.length > 256) remote.messages.shift();
        }
        return res.json({});
      }

      const cursor = Number.isSafeInteger(req.body.cursor) ? req.body.cursor : 0;
      peer.messages = peer.messages.filter(message => message.sequence > cursor);
      const iceServers = [{ urls: process.env.VIDEO_STUN_URL || 'stun:stun.l.google.com:19302' }];
      if (process.env.VIDEO_TURN_URL && process.env.VIDEO_TURN_USERNAME && process.env.VIDEO_TURN_CREDENTIAL) {
        iceServers.push({
          urls: process.env.VIDEO_TURN_URL.split(',').map(url => url.trim()),
          username: process.env.VIDEO_TURN_USERNAME,
          credential: process.env.VIDEO_TURN_CREDENTIAL
        });
      }
      return res.json({
        remoteId: remote?.id ?? null,
        messages: peer.messages.filter(message => message.from === remote?.id),
        ...(action === 'join' && { iceServers })
      });
    } catch (error) {
      next(error);
    }
  });
}
