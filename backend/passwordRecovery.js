import { createHash, randomBytes } from 'node:crypto';
import nodemailer from 'nodemailer';
import { User } from '../database/models.js';

const validityMs = 30 * 60 * 1000;
const cooldownMs = 60 * 1000;
const genericMessage = 'If an active account uses that email, you will receive a password reset link.';
const resetHash = (token) => createHash('sha256').update(token).digest('hex');

function rateLimit(maxRequests) {
  const attempts = new Map();
  let sweepAt = 0;
  const windowMs = 15 * 60 * 1000;
  return (req, res, next) => {
    const now = Date.now();
    if (now >= sweepAt) {
      for (const [ip, attempt] of attempts) {
        if (attempt.expires <= now) attempts.delete(ip);
      }
      sweepAt = now + cooldownMs;
    }
    const key = req.ip;
    let attempt = attempts.get(key);
    if (!attempt || attempt.expires <= now) {
      if (!attempt && attempts.size >= 10000) {
        return res.status(503).json({ error: 'Password recovery is temporarily unavailable.' });
      }
      attempt = { count: 0, expires: now + windowMs };
      attempts.set(key, attempt);
    }
    if (attempt.count >= maxRequests) {
      res.set('Retry-After', String(Math.ceil((attempt.expires - now) / 1000)));
      return res.status(429).json({ error: 'Too many attempts. Please try again later.' });
    }
    attempt.count++;
    next();
  };
}

function getMailSettings() {
  const {
    GMAIL_SENDER: gmail, GMAIL_APP_PASSWORD: appPassword,
    RESEND_API_KEY: apiKey, PASSWORD_RESET_FROM: from, APP_PUBLIC_URL: publicUrl,
  } = process.env;
  if (!publicUrl) return null;
  try {
    const url = new URL(publicUrl);
    const local = ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname);
    if (url.username || url.password || url.search || url.hash || (url.protocol !== 'https:' && !(local && url.protocol === 'http:'))) return null;
    if (gmail) {
      if (!appPassword?.replace(/\s/g, '')) return null;
      return {
        from: gmail,
        url,
        transporter: nodemailer.createTransport({
          host: 'smtp.gmail.com',
          port: 465,
          secure: true,
          auth: { user: gmail, pass: appPassword.replace(/\s/g, '') },
          connectionTimeout: 10000,
          greetingTimeout: 10000,
          socketTimeout: 15000,
        }),
      };
    }
    return apiKey && from ? { apiKey, from, url } : null;
  } catch {
    return null;
  }
}

async function requestReset(email, settings) {
  const token = randomBytes(32).toString('base64url');
  const hash = resetHash(token);
  const now = Date.now();
  const user = await User.findOneAndUpdate(
    { email, isActive: true, $or: [
      { passwordResetExpiresAt: { $exists: false } },
      { passwordResetExpiresAt: { $lte: new Date(now + validityMs - cooldownMs) } },
    ] },
    { $set: { passwordResetHash: hash, passwordResetExpiresAt: new Date(now + validityMs) } },
    { projection: { email: 1 } }
  );
  if (!user) return;

  const link = new URL(settings.url);
  link.hash = new URLSearchParams({ reset: token }).toString();
  const mail = {
    from: settings.from,
    to: [user.email],
    subject: 'Reset your FluoRain password',
    text: 'Open this link to reset your FluoRain password. It expires in 30 minutes and can be used once.\n\n' +
      link.href + '\n\nIf you did not request a reset, you can ignore this email.',
  };
  if (settings.transporter) {
    await settings.transporter.sendMail(mail);
    return;
  }
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + settings.apiKey, 'Content-Type': 'application/json' },
    signal: AbortSignal.timeout(10000),
    body: JSON.stringify(mail),
  });
  if (!response.ok) throw new Error('Email provider rejected the password reset message.');
}

export function registerPasswordRecovery(app, hashPassword) {
  app.post('/api/auth/forgot-password', rateLimit(10), (req, res) => {
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    if (email.length > 254 || !/^\S+@\S+\.\S+$/.test(email)) {
      return res.status(400).json({ error: 'Enter a valid email address.' });
    }
    const settings = getMailSettings();
    if (!settings) return res.status(503).json({ error: 'Password recovery is temporarily unavailable.' });
    res.status(202).json({ message: genericMessage });
    requestReset(email, settings).catch(() => console.error('Could not send a FluoRain password reset email.'));
  });

  app.post('/api/auth/reset-password', rateLimit(20), async (req, res) => {
    const { token, password } = req.body ?? {};
    const invalidLink = 'This reset link is invalid or expired. Request a new link.';
    if (typeof token !== 'string' || !/^[A-Za-z0-9_-]{43}$/.test(token)) {
      return res.status(400).json({ error: invalidLink });
    }
    if (typeof password !== 'string' || password.length < 8 || password.length > 128) {
      return res.status(400).json({ error: 'Use a password with 8 to 128 characters.' });
    }
    try {
      const query = {
        isActive: true,
        passwordResetHash: resetHash(token),
        passwordResetExpiresAt: { $gt: new Date() },
      };
      if (!await User.exists(query)) return res.status(400).json({ error: invalidLink });
      const passwordHash = hashPassword(password);
      query.passwordResetExpiresAt.$gt = new Date();
      const updated = await User.updateOne(query, {
        $set: { passwordHash },
        $unset: { passwordResetHash: '', passwordResetExpiresAt: '' },
        $inc: { sessionVersion: 1 },
      });
      if (!updated.modifiedCount) return res.status(400).json({ error: invalidLink });
      res.json({ message: 'Password updated. Sign in with your new password.' });
    } catch {
      res.status(500).json({ error: 'Could not reset your password. Please try again.' });
    }
  });
}
