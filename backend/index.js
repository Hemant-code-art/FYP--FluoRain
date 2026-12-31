import express from 'express';
import cors from 'cors';
import { createHmac, randomBytes, scryptSync, timingSafeEqual } from 'crypto';
import mongoose from 'mongoose';
import { User, Appointment, Post, Report, ClinicalNote } from '../database/models.js';
import { connectDatabase } from '../database/connect.js';
import path from 'path';
import { fileURLToPath } from 'url';
import { FIXED_ADMIN } from '../frontend/src/data/mockDatabase.js';
import { registerPasswordRecovery } from './passwordRecovery.js';
import { registerVideoSignaling } from './videoSignaling.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Serve static build from dist if available
const distPath = path.join(__dirname, '..', 'frontend', 'dist');
app.use(express.static(distPath));

const AUTH_TOKEN_SECRET = process.env.AUTH_TOKEN_SECRET || randomBytes(32).toString('hex');

const hashPassword = (password, salt = randomBytes(16).toString('hex')) => {
  const hash = scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
};

const seedDemoAccounts = async () => {
  for (const account of [FIXED_ADMIN]) {
    const email = account.email.trim().toLowerCase();
    if (await User.exists({ email })) continue;
    const { password, id, ...profile } = account;
    await User.create({
      ...profile,
      email,
      phone: profile.phone || '+977 9800000000',
      address: profile.address || profile.location || 'Kathmandu, Nepal',
      age: profile.age || 25,
      sex: profile.sex || 'Prefer not to say',
      professionalType: profile.professionalType || (profile.role === 'doctor' ? 'Clinical Psychologist' : undefined),
      passwordHash: hashPassword(password)
    });
  }
};

const verifyPassword = (password, storedHash) => {
  if (!storedHash) return false;
  const [salt, expectedHex] = storedHash.split(':');
  const expected = Buffer.from(expectedHex || '', 'hex');
  const actual = scryptSync(password, salt, 64);
  return expected.length === actual.length && timingSafeEqual(expected, actual);
};

const publicUser = (user) => {
  const plain = user?.toObject ? user.toObject() : { ...user };
  delete plain.passwordHash;
  delete plain.passwordResetHash;
  delete plain.passwordResetExpiresAt;
  delete plain.sessionVersion;
  delete plain.__v;
  plain.id = plain._id.toString();
  return plain;
};

const createAuthToken = (user) => {
  const payload = Buffer.from(JSON.stringify({
    sub: user._id.toString(),
    role: user.role,
    version: user.sessionVersion ?? 0,
    exp: Date.now() + (8 * 60 * 60 * 1000)
  })).toString('base64url');
  const signature = createHmac('sha256', AUTH_TOKEN_SECRET).update(payload).digest('base64url');
  return `${payload}.${signature}`;
};

const requireAuth = async (req, res, next) => {
  const token = req.get('authorization')?.match(/^Bearer (.+)$/i)?.[1];
  if (!token) return res.status(401).json({ error: 'Please sign in to continue.' });

  const [payload, signature] = token.split('.');
  if (!payload || !signature) return res.status(401).json({ error: 'Invalid sign-in session.' });

  const expected = createHmac('sha256', AUTH_TOKEN_SECRET).update(payload).digest();
  let received;
  try {
    received = Buffer.from(signature, 'base64url');
  } catch {
    return res.status(401).json({ error: 'Invalid sign-in session.' });
  }
  if (received.length !== expected.length || !timingSafeEqual(received, expected)) {
    return res.status(401).json({ error: 'Invalid sign-in session.' });
  }

  try {
    const claims = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    const user = claims.exp < Date.now() ? null : await User.findById(claims.sub);
    if (!user || !user.isActive || claims.exp < Date.now() || (claims.version ?? 0) !== (user.sessionVersion ?? 0)) {
      return res.status(401).json({ error: 'Your sign-in session has expired. Please sign in again.' });
    }
    req.authUser = user;
    next();
  } catch {
    return res.status(401).json({ error: 'Invalid sign-in session.' });
  }
};

app.post('/api/auth/login', async (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');
  const role = String(req.body.role || '');
  const user = await User.findOne({ email }).select('+passwordHash');

  if (!user || !user.isActive || !verifyPassword(password, user.passwordHash) || (user.role !== 'admin' && user.role !== role)) {
    return res.status(401).json({ error: 'Email, password, or account type is incorrect.' });
  }

  user.lastLogin = new Date();
  await user.save();
  res.json({ user: publicUser(user.toObject()), token: createAuthToken(user) });
});

app.get('/api/auth/me', requireAuth, (req, res) => {
  res.json({ user: publicUser(req.authUser) });
});

registerPasswordRecovery(app, hashPassword);

app.post('/api/auth/register', async (req, res) => {
  const fullName = String(req.body.fullName || '').trim();
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');
  const role = String(req.body.role || '');
  const license = String(req.body.license || '').trim();
  const phone = String(req.body.phone || '').trim();
  const address = String(req.body.address || '').trim();
  const age = Number(req.body.age);
  const sex = String(req.body.sex || '');
  const professionalType = String(req.body.professionalType || '').trim();

  if (!fullName || !/^\S+@\S+\.\S+$/.test(email) || password.length < 8 || !['patient', 'doctor'].includes(role) || !phone || !address || !Number.isInteger(age) || age < 13 || age > 120 || !['Female', 'Male', 'Other', 'Prefer not to say'].includes(sex)) {
    return res.status(400).json({ error: 'Enter your name, valid email, password of at least 8 characters, phone, address, age (13–120), and sex.' });
  }
  if (role === 'doctor' && (!license || !professionalType)) {
    return res.status(400).json({ error: 'Select your professional type and enter your professional license number.' });
  }
  if (await User.exists({ email })) return res.status(409).json({ error: 'An account with this email already exists. Please log in.' });

  const initials = fullName.split(/\s+/).map((part) => part[0]).join('').slice(0, 2).toUpperCase();
  const user = {
    fullName,
    email,
    role,
    phone,
    address,
    age,
    sex,
    professionalType: role === 'doctor' ? professionalType : undefined,
    isAnonymous: role === 'patient',
    anonymousAlias: role === 'patient' ? `CalmSeeker${Math.floor(10 + Math.random() * 90)}` : undefined,
    avatarInitials: initials,
    avatarColor: role === 'doctor' ? 'bg-sky-500 text-white' : 'bg-sky-100 text-sky-800',
    license: role === 'doctor' ? license : undefined,
    title: role === 'doctor' ? professionalType : undefined,
    city: 'Kathmandu, Nepal',
    createdAt: new Date().toISOString(),
    passwordHash: hashPassword(password)
  };
  const created = await User.create(user);
  res.status(201).json({ user: publicUser(created.toObject()), token: createAuthToken(created) });
});

// Public counselor directory: expose professional fields only, never account contact or demographic data.
app.get('/api/professionals', async (req, res) => {
  const doctors = await User.find({ role: 'doctor', isActive: true })
    .select('fullName professionalType title license city avatarInitials verificationStatus bio specialties languages consultationModes feeNpr availableDays availableSlots createdAt')
    .sort({ createdAt: -1 })
    .lean();
  res.json(doctors.map(({ _id, __v, ...doctor }) => ({
    ...doctor,
    id: _id.toString(),
    profileReady: Boolean(doctor.bio && doctor.bio.length >= 20 && doctor.specialties?.length && doctor.languages?.length && doctor.consultationModes?.length && doctor.feeNpr > 0 && doctor.city && doctor.availableDays?.length && doctor.availableSlots?.length)
  })));
});

app.patch('/api/doctor/profile', requireAuth, async (req, res) => {
  if (req.authUser.role !== 'doctor') return res.status(403).json({ error: 'Doctor access is required.' });
  const { bio, specialties, languages, consultationModes, feeNpr, city, availableDays, availableSlots } = req.body;
  const fee = Number(feeNpr);
  if (typeof bio !== 'string' || bio.trim().length < 20 || !Array.isArray(specialties) || specialties.length === 0 || !Array.isArray(languages) || languages.length === 0 || !Array.isArray(consultationModes) || consultationModes.length === 0 || !Number.isFinite(fee) || fee < 1 || !String(city || '').trim() || !Array.isArray(availableDays) || availableDays.length === 0 || !Array.isArray(availableSlots) || availableSlots.length === 0) {
    return res.status(400).json({ error: 'Complete your bio, specialties, languages, consultation modes, location, fee, and availability.' });
  }
  const doctor = await User.findByIdAndUpdate(req.authUser._id, { $set: {
    bio: bio.trim(), specialties: specialties.map(String), languages: languages.map(String),
    consultationModes: consultationModes.map(String), feeNpr: fee, city: String(city).trim(),
    availableDays: availableDays.map(String), availableSlots: availableSlots.map(String)
  } }, { new: true, runValidators: true }).select('fullName professionalType title license city avatarInitials verificationStatus bio specialties languages consultationModes feeNpr availableDays availableSlots').lean();
  res.json({ ...doctor, id: doctor._id.toString(), profileReady: true });
});

app.patch('/api/admin/professionals/:id/verification', requireAuth, async (req, res) => {
  if (req.authUser.role !== 'admin') return res.status(403).json({ error: 'Administrator access is required.' });
  const { verificationStatus } = req.body;
  if (!['Pending Review', 'Verified'].includes(verificationStatus)) {
    return res.status(400).json({ error: 'Choose a valid verification status.' });
  }
  const doctor = await User.findOneAndUpdate(
    { _id: req.params.id, role: 'doctor' },
    { $set: { verificationStatus } },
    { new: true, runValidators: true }
  ).select('fullName professionalType title license city avatarInitials verificationStatus createdAt').lean();
  if (!doctor) return res.status(404).json({ error: 'Doctor profile not found.' });
  const { _id, __v, ...profile } = doctor;
  res.json({ ...profile, id: _id.toString() });
});

app.get('/api/admin/users', requireAuth, async (req, res) => {
  if (req.authUser.role !== 'admin') return res.status(403).json({ error: 'Administrator access is required.' });
  const users = await User.find().select('-passwordHash').sort({ createdAt: -1 }).lean();
  res.json(users.map(({ _id, __v, ...user }) => ({ ...user, id: _id.toString() })));
});

app.patch('/api/admin/users/:id/status', requireAuth, async (req, res) => {
  if (req.authUser.role !== 'admin') return res.status(403).json({ error: 'Administrator access is required.' });
  if (typeof req.body.isActive !== 'boolean') return res.status(400).json({ error: 'isActive must be true or false.' });
  const target = await User.findById(req.params.id);
  if (!target) return res.status(404).json({ error: 'User not found.' });
  if (target.role === 'admin') return res.status(403).json({ error: 'The fixed administrator account cannot be suspended here.' });
  target.isActive = req.body.isActive;
  await target.save();
  const updated = publicUser(target);
  res.json({ user: { ...updated, id: target._id.toString() } });
});

const publicClinicalNote = (record) => {
  const plain = record.toObject ? record.toObject() : record;
  return {
    ...plain, id: plain._id.toString(), therapistId: plain.clinicianId.toString(),
    appointmentId: plain.appointmentId.toString(), patientId: plain.patientId.toString(),
    summary: plain.note, nextStep: plain.followUp || '',
    date: new Date(plain.createdAt).toLocaleDateString('en-GB')
  };
};

app.get('/api/clinical-notes', requireAuth, async (req, res) => {
  if (req.authUser.role !== 'doctor') return res.status(403).json({ error: 'Doctor access is required.' });
  try {
    const records = await ClinicalNote.find({ clinicianId: req.authUser._id }).sort({ createdAt: -1 }).lean();
    res.json(records.map(publicClinicalNote));
  } catch {
    res.status(500).json({ error: 'Could not load clinical records.' });
  }
});

app.post('/api/clinical-notes', requireAuth, async (req, res) => {
  if (req.authUser.role !== 'doctor') return res.status(403).json({ error: 'Doctor access is required.' });
  const { appointmentId, summary, homework = '', nextStep = '', sourceId } = req.body;
  if (!mongoose.isObjectIdOrHexString(appointmentId) || typeof summary !== 'string' || !summary.trim() || summary.length > 10000 ||
      typeof homework !== 'string' || homework.length > 3000 || typeof nextStep !== 'string' || nextStep.length > 1000 ||
      typeof sourceId !== 'string' || !sourceId.trim() || sourceId.length > 100) {
    return res.status(400).json({ error: 'Select a patient session and enter a clinical note within the allowed lengths.' });
  }
  try {
    const appointment = await Appointment.findOne({ _id: appointmentId, therapistId: req.authUser._id.toString() });
    if (!appointment) return res.status(403).json({ error: 'You can only save notes for your own patient sessions.' });
    const record = await ClinicalNote.findOneAndUpdate(
      { clinicianId: req.authUser._id, sourceId },
      { $setOnInsert: {
        appointmentId: appointment._id, patientId: appointment.patientId,
        clinicianId: req.authUser._id, clientName: appointment.clientName,
        note: summary.trim(), homework: homework.trim(), followUp: nextStep.trim(), sourceId
      } },
      { upsert: true, new: true, runValidators: true }
    );
    res.status(201).json(publicClinicalNote(record));
  } catch (error) {
    if (error.code === 11000) {
      const record = await ClinicalNote.findOne({ clinicianId: req.authUser._id, sourceId });
      if (record) return res.json(publicClinicalNote(record));
    }
    res.status(500).json({ error: 'Could not save the clinical note. Please try again.' });
  }
});

const publicAppointment = (appointment) => {
  const plain = appointment.toObject ? appointment.toObject() : appointment;
  return { ...plain, id: plain._id.toString(), patientId: plain.patientId.toString() };
};

registerVideoSignaling(app, requireAuth, Appointment);

app.get('/api/appointments', requireAuth, async (req, res) => {
  try {
    const userId = req.authUser._id;
    const query = req.authUser.role === 'patient'
      ? { patientId: userId }
      : req.authUser.role === 'doctor'
        ? { therapistId: userId.toString() }
        : {};
    const appointments = await Appointment.find(query).sort({ date: 1, timeSlot: 1 }).lean();
    res.json(appointments.map(publicAppointment));
  } catch {
    res.status(500).json({ error: 'Could not load appointments. Please try again.' });
  }
});

app.post('/api/appointments', requireAuth, async (req, res) => {
  if (req.authUser.role !== 'patient') {
    return res.status(403).json({ error: 'Only patient accounts can book appointments.' });
  }

  const { therapistId, date, timeSlot, mode, clientDisplayName, concerns, paymentRef } = req.body;
  const doctor = await User.findOne({ _id: therapistId, role: 'doctor', isActive: true });
  if (!doctor || doctor.verificationStatus !== 'Verified') return res.status(400).json({ error: 'This professional is not verified for booking.' });
  if (!doctor.bio || doctor.bio.length < 20 || !doctor.specialties?.length || !doctor.languages?.length || !doctor.consultationModes?.length || !doctor.feeNpr || !doctor.availableDays?.length || !doctor.availableSlots?.length) return res.status(400).json({ error: 'This professional has not completed their booking profile.' });
  const dateOnly = String(date || '').slice(0, 10);
  const weekday = new Date(`${dateOnly}T00:00:00.000Z`).toLocaleDateString('en-US', { weekday: 'long', timeZone: 'UTC' });
  const bookingDate = new Date(`${dateOnly}T12:00:00.000Z`);
  if (Number.isNaN(bookingDate.getTime()) || dateOnly < new Date().toISOString().slice(0, 10) || !doctor.availableDays.includes(weekday) || !doctor.availableSlots.includes(timeSlot) || !doctor.consultationModes.includes(mode)) return res.status(400).json({ error: 'Choose an available date, time, and consultation mode.' });
  if (await Appointment.exists({ therapistId: doctor._id.toString(), date: bookingDate, timeSlot, status: { $ne: 'Cancelled' } })) return res.status(409).json({ error: 'That appointment time has already been booked.' });

  const appointment = await Appointment.create({
    bookingCode: `FR-${Math.floor(1000 + Math.random() * 9000)}`,
    patientId: req.authUser._id,
    clientName: clientDisplayName || req.authUser.anonymousAlias || req.authUser.fullName,
    therapistId: doctor._id.toString(),
    therapistName: doctor.fullName,
    therapistTitle: doctor.professionalType || doctor.title || '',
    therapistInitials: doctor.avatarInitials || '',
    date: bookingDate,
    timeSlot,
    mode,
    status: 'Confirmed',
    concerns: concerns || 'General mental health exploration',
    feeNpr: doctor.feeNpr,
    paymentStatus: 'Paid via eSewa',
    paymentRef: paymentRef || '',
  });
  res.status(201).json(publicAppointment(appointment));
});

// Crisis triggers for Nepal mental health safety
const CRISIS_KEYWORDS = [
  'suicide', 'kill myself', 'marna man cha', 'end my life', 'harm myself', 'aatmahatya', 'die', 'no point living'
];

// 1. Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'online',
    project: 'FluoRain',
    tagline: 'For your better mental health, go with the Fluo.',
    region: 'Nepal',
    version: '1.0.0'
  });
});

// 2. Chatbot AI endpoint with guardrails (Slide 4 Feature 03 & Slide 6 Chatbot Safety Limitation)
app.post('/api/chat', (req, res) => {
  const { message, history } = req.body;
  if (!message) {
    return res.status(400).json({ error: 'Message is required' });
  }

  const lower = message.toLowerCase();

  // Safety trigger check
  const isCrisis = CRISIS_KEYWORDS.some(kw => lower.includes(kw));

  if (isCrisis) {
    return res.json({
      reply: "I hear how much pain you are holding right now, and please know that you do not have to carry this alone. Your life matters deeply. Because Fluo is an AI and not a crisis intervention service, please connect immediately with compassionate human help in Nepal:\n\nNational Suicide Prevention Helpline (Govt of Nepal): 1166 (24/7 Toll-Free)\nTPO Nepal Psychosocial Support: 16600102005 (Toll-Free)\nPatan Mental Hospital: 01-5521333\n\nThere are counselors ready right now to listen without any judgment.",
      isCrisis: true,
      suggestedAction: "call_helpline",
      disclaimer: "Emergency crisis detection activated. Fluo cannot provide crisis therapy."
    });
  }

  // Academic / Student Pressure in Nepal
  if (lower.includes('exam') || lower.includes('study') || lower.includes('ioe') || lower.includes('tu') || lower.includes('grades') || lower.includes('college')) {
    return res.json({
      reply: "Academic stress among Nepali students is very intense—between high expectations from parents, competitive entrance exams, and fear of failure, it's completely understandable that your nervous system feels flooded. \n\nRemember: your worth as a human being is not measured by semester marks. \n\nGrounding step right now:\nTry the 4-7-8 breath: Inhale gently through your nose for 4 seconds, hold for 7 seconds, and exhale slowly through your mouth for 8 seconds. Notice your shoulders relaxing.\n\nWould you like guidance on breaking study blocks into manageable parts, or would you like to explore talking with a youth counselor specializing in academic anxiety?",
      suggestedAction: "browse_therapists",
      recommendedSpecialty: "Academic Stress",
      disclaimer: "Fluo offers supportive guidance only. Not a clinical diagnosis."
    });
  }

  // Career / Abroad pressure
  if (lower.includes('abroad') || lower.includes('visa') || lower.includes('australia') || lower.includes('us') || lower.includes('career') || lower.includes('job') || lower.includes('money')) {
    return res.json({
      reply: "It is so heavy when society makes it feel like leaving the country is the only valid definition of success. Seeing peers leave while trying to build a career in Nepal often creates severe comparison anxiety and grief.\n\nGive yourself credit for the courage it takes to pause and reflect. What aspect of this decision feels most overwhelming right now—the family pressure, or uncertainty about your own path?",
      suggestedAction: "browse_therapists",
      recommendedSpecialty: "Career Uncertainty",
      disclaimer: "Fluo offers supportive guidance only. Not a clinical diagnosis."
    });
  }

  // General compassionate response
  return res.json({
    reply: "Thank you for sharing that with me. Acknowledging what you are going through is often the hardest first step.\n\nIt is completely normal to feel confused or hesitant when exploring mental health. You don't need to have everything figured out before seeking support.\n\nHow does your body feel right now? Are you experiencing tightness in the chest, racing thoughts, or low physical energy?",
    suggestedAction: "open_journey",
    disclaimer: "Fluo offers supportive guidance only. Not a clinical diagnosis."
  });
});

// 3. eSewa Payment Gateway Simulation endpoints (Slide 5: "Integration: REST API + AI/LLM API + esewa API")
app.post('/api/payment/esewa/initiate', (req, res) => {
  const { appointmentId, amount, therapistName } = req.body;
  const transactionId = `ESEWA_TXN_${Date.now()}`;
  
  res.json({
    success: true,
    paymentGateway: "eSewa Nepal",
    merchantCode: "EPAYTEST",
    transactionId,
    amount: amount || 1500,
    productName: `FluoRain Therapy Session with ${therapistName || 'Specialist'}`,
    callbackUrl: `/api/payment/esewa/verify`,
    environment: "Sandbox / Integrated Test"
  });
});

app.post('/api/payment/esewa/verify', (req, res) => {
  const { transactionId, esewaId } = req.body;
  res.json({
    success: true,
    status: "COMPLETE",
    message: "Payment successfully verified through eSewa Nepal.",
    transactionId: transactionId || `ESEWA_TXN_${Date.now()}`,
    payer: esewaId || "98XXXXXXXX",
    verifiedAt: new Date().toISOString()
  });
});

const communityRoute = (handler) => async (req, res) => {
  try {
    await handler(req, res);
  } catch {
    res.status(500).json({ error: 'Chautari could not complete this request. Please try again.' });
  }
};

const entryDate = (date) => date ? new Date(date).toLocaleDateString('en-GB') : '';
const publicPost = (post, userId) => {
  const { _id, title, content, category, authorAlias, initials, isAnonymous, reactions, comments = [], reactionByUser } = post;
  return {
    id: _id.toString(), title, content, category, authorAlias, initials, isAnonymous,
    reactions: reactions || { care: 0, hugs: 0, insightful: 0 },
    userReacted: userId ? reactionByUser?.get?.(userId) ?? reactionByUser?.[userId] ?? null : null,
    timeAgo: entryDate(post.createdAt),
    commentsCount: comments.length,
    comments: comments.map((comment) => ({
      id: comment._id.toString(), text: comment.text, authorAlias: comment.authorAlias,
      isAnonymous: comment.isAnonymous, initials: comment.initials, timeAgo: entryDate(comment.createdAt)
    }))
  };
};

const communityAuthor = (user, isAnonymous) => {
  const authorAlias = isAnonymous ? user.anonymousAlias || 'Anonymous' : user.fullName;
  return { authorAlias, isAnonymous, initials: authorAlias.slice(0, 2).toUpperCase() };
};

const validText = (value, max) => typeof value === 'string' && value.trim() && value.trim().length <= max;
const activePost = (id) => ({ _id: id, removedAt: null });

app.get('/api/posts', (req, res, next) => {
  if (req.get('authorization')) return requireAuth(req, res, next);
  next();
}, communityRoute(async (req, res) => {
  const posts = await Post.find({ removedAt: null }).sort({ createdAt: -1 }).lean();
  res.json(posts.map((post) => publicPost(post, req.authUser?._id.toString())));
}));

app.post('/api/posts', requireAuth, communityRoute(async (req, res) => {
  const { title, content, category, isAnonymous } = req.body;
  if (!validText(title, 150) || !validText(content, 5000) || !validText(category, 80)) {
    return res.status(400).json({ error: 'Enter a title, category and post within the allowed lengths.' });
  }
  const post = await Post.create({
    authorId: req.authUser._id,
    ...communityAuthor(req.authUser, isAnonymous !== false),
    title: title.trim(), content: content.trim(), category: category.trim()
  });
  res.status(201).json(publicPost(post, req.authUser._id.toString()));
}));

app.post('/api/posts/:id/comments', requireAuth, communityRoute(async (req, res) => {
  const { text, isAnonymous } = req.body;
  if (!mongoose.isObjectIdOrHexString(req.params.id) || !validText(text, 2000)) {
    return res.status(400).json({ error: 'Enter a reply of up to 2,000 characters.' });
  }
  const post = await Post.findOneAndUpdate(activePost(req.params.id), {
    $push: { comments: { ...communityAuthor(req.authUser, isAnonymous !== false), text: text.trim(), createdAt: new Date() } },
    $inc: { commentsCount: 1, __v: 1 }
  }, { new: true });
  if (!post) return res.status(404).json({ error: 'This post is no longer available.' });
  res.status(201).json(publicPost(post, req.authUser._id.toString()));
}));

app.post('/api/posts/:id/reactions', requireAuth, communityRoute(async (req, res) => {
  const { reaction } = req.body;
  if (!mongoose.isObjectIdOrHexString(req.params.id) || !['care', 'hugs', 'insightful'].includes(reaction)) {
    return res.status(400).json({ error: 'Choose a valid reaction.' });
  }
  const userId = req.authUser._id.toString();
  for (let attempt = 0; attempt < 3; attempt++) {
    const post = await Post.findOne(activePost(req.params.id));
    if (!post) return res.status(404).json({ error: 'This post is no longer available.' });
    const previous = post.reactionByUser.get(userId);
    if (previous) post.reactions[previous] = Math.max(0, post.reactions[previous] - 1);
    if (previous === reaction) post.reactionByUser.delete(userId);
    else {
      post.reactionByUser.set(userId, reaction);
      post.reactions[reaction]++;
    }
    try {
      await post.save();
      return res.json(publicPost(post, userId));
    } catch (error) {
      if (error.name !== 'VersionError') throw error;
    }
  }
  res.status(409).json({ error: 'The post changed while reacting. Please try again.' });
}));

app.post('/api/posts/:id/reports', requireAuth, communityRoute(async (req, res) => {
  if (!mongoose.isObjectIdOrHexString(req.params.id) || !await Post.exists(activePost(req.params.id))) {
    return res.status(404).json({ error: 'This post is no longer available.' });
  }
  const query = { postId: req.params.id, reporterId: req.authUser._id, status: 'open' };
  try {
    await Report.updateOne(query, { $setOnInsert: { ...query, reason: 'Flagged by peer user for review' } }, { upsert: true });
  } catch (error) {
    if (error.code !== 11000) throw error;
  }
  res.status(201).json({ success: true });
}));

const requireCommunityAdmin = (req, res, next) => {
  if (req.authUser.role !== 'admin') return res.status(403).json({ error: 'Administrator access is required.' });
  next();
};

app.get('/api/admin/reports', requireAuth, requireCommunityAdmin, communityRoute(async (req, res) => {
  const reports = await Report.find({ status: 'open' }).sort({ createdAt: -1 })
    .populate('postId', 'title removedAt').lean();
  res.json(reports.filter((report) => report.postId && !report.postId.removedAt).map((report) => ({
    id: report._id.toString(), postId: report.postId._id.toString(), postTitle: report.postId.title,
    reportedBy: 'Community member', reason: report.reason, timestamp: entryDate(report.createdAt), status: 'Pending Review'
  })));
}));

app.patch('/api/admin/reports/:id', requireAuth, requireCommunityAdmin, communityRoute(async (req, res) => {
  const { action } = req.body;
  if (!mongoose.isObjectIdOrHexString(req.params.id) || !['dismiss', 'remove-post'].includes(action)) {
    return res.status(400).json({ error: 'Choose a valid moderation action.' });
  }
  const report = await Report.findById(req.params.id);
  if (!report) return res.status(404).json({ error: 'This report is no longer available.' });
  if (action === 'remove-post') {
    await Post.updateOne(activePost(report.postId), { $set: { removedAt: new Date() }, $inc: { __v: 1 } });
    await Report.updateMany({ postId: report.postId, status: 'open' }, { $set: { status: 'removed' } });
  } else {
    await Report.updateOne({ _id: report._id, status: 'open' }, { $set: { status: 'dismissed' } });
  }
  res.json({ postId: report.postId.toString() });
}));

// Start listening
app.use('/api', (req, res) => {
  res.status(404).json({ error: 'This API route is unavailable. Restart the FluoRain backend to load the latest version.' });
});

app.get('*', (req, res) => {
  res.sendFile(path.join(distPath, 'index.html'));
});

if (process.env.NODE_ENV !== 'test') {
  connectDatabase()
    .then(async () => {
      console.log(`Connected to MongoDB database: ${mongoose.connection.name}`);
      await Promise.all([User.init(), Appointment.init(), Post.init(), Report.init(), ClinicalNote.init()]);
      await User.updateMany({ isActive: { $exists: false } }, { $set: { isActive: true } });
      await User.updateMany({ phone: { $exists: false } }, { $set: { phone: '+977 9800000000' } });
      await User.updateMany({ address: { $exists: false } }, { $set: { address: 'Kathmandu, Nepal' } });
      await User.updateMany({ age: { $exists: false } }, { $set: { age: 25 } });
      await User.updateMany({ sex: { $exists: false } }, { $set: { sex: 'Prefer not to say' } });
      await seedDemoAccounts();
      app.listen(PORT, () => console.log(`FluoRain backend running on http://localhost:${PORT}`));
    })
    .catch((error) => {
      console.error('Could not connect to MongoDB:', error.message);
      process.exit(1);
    });
}

export default app;
