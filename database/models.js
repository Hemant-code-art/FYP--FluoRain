import mongoose from 'mongoose';

const { Schema, model } = mongoose;

const userSchema = new Schema({
  fullName: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
  passwordHash: { type: String, required: true, select: false },
  passwordResetHash: { type: String, select: false },
  passwordResetExpiresAt: { type: Date, select: false },
  sessionVersion: { type: Number, default: 0 },
  role: { type: String, enum: ['patient', 'doctor', 'admin'], required: true },
  isActive: { type: Boolean, default: true, index: true },
  verificationStatus: { type: String, enum: ['Pending Review', 'Verified'], default: 'Pending Review' },
  phone: { type: String, required: true }, address: { type: String, required: true },
  age: { type: Number, required: true, min: 13, max: 120 },
  sex: { type: String, required: true, enum: ['Female', 'Male', 'Other', 'Prefer not to say'] },
  professionalType: String, isAnonymous: { type: Boolean, default: false }, anonymousAlias: String,
  avatarInitials: String, avatarColor: String, license: String, title: String, city: String,
  bio: String, specialties: [String], languages: [String], consultationModes: [String],
  feeNpr: Number, availableDays: [String], availableSlots: [String],
  department: String, location: String, occupation: String, privacySettings: Schema.Types.Mixed,
  lastLogin: Date
}, { timestamps: true, strict: true });
userSchema.index({ passwordResetHash: 1 }, { unique: true, sparse: true });

const appointmentSchema = new Schema({
  bookingCode: { type: String, required: true, unique: true },
  patientId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  clientName: String, therapistId: String, therapistName: String, therapistTitle: String,
  therapistInitials: String, date: { type: Date, required: true }, timeSlot: String, mode: String,
  status: { type: String, default: 'Confirmed' }, concerns: String, feeNpr: Number,
  paymentStatus: String, paymentRef: String
}, { timestamps: true });

const postSchema = new Schema({
  authorId: { type: Schema.Types.ObjectId, ref: 'User' }, authorAlias: String,
  isAnonymous: { type: Boolean, default: true }, initials: String, category: String,
  title: { type: String, required: true, trim: true }, content: { type: String, required: true },
  reactions: { care: { type: Number, default: 0 }, hugs: { type: Number, default: 0 }, insightful: { type: Number, default: 0 } },
  reactionByUser: { type: Map, of: String, default: () => ({}) },
  commentsCount: { type: Number, default: 0 },
  comments: [{ authorAlias: String, isAnonymous: Boolean, initials: String, text: String, createdAt: Date }],
  removedAt: Date
}, { timestamps: true, optimisticConcurrency: true });

const reportSchema = new Schema({ reporterId: { type: Schema.Types.ObjectId, ref: 'User' }, postId: { type: Schema.Types.ObjectId, ref: 'Post' }, reason: String, details: String, status: { type: String, default: 'open' } }, { timestamps: true });
reportSchema.index({ reporterId: 1, postId: 1 }, { unique: true, partialFilterExpression: { status: 'open', reporterId: { $type: 'objectId' }, postId: { $type: 'objectId' } } });
const clinicalNoteSchema = new Schema({
  appointmentId: { type: Schema.Types.ObjectId, ref: 'Appointment', required: true },
  patientId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  clinicianId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  note: { type: String, required: true, trim: true, maxlength: 10000 },
  homework: { type: String, default: '', maxlength: 3000 },
  followUp: { type: String, default: '', maxlength: 1000 },
  clientName: String,
  sourceId: String
}, { timestamps: true });
clinicalNoteSchema.index({ clinicianId: 1, sourceId: 1 }, { unique: true, partialFilterExpression: { sourceId: { $type: 'string' } } });

export const User = model('User', userSchema);
export const Appointment = model('Appointment', appointmentSchema);
export const Post = model('Post', postSchema);
export const Report = model('Report', reportSchema);
export const ClinicalNote = model('ClinicalNote', clinicalNoteSchema);
