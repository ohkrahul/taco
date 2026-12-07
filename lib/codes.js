// Login codes are stored only as a keyed hash, so a database leak doesn't hand out working codes.
import crypto from 'node:crypto';

export const hashCode = (email, code) => crypto.createHmac('sha256', process.env.SESSION_SECRET).update(`${email}:${code}`).digest('hex');
export const sameHash = (a, b) => a.length === b.length && crypto.timingSafeEqual(Buffer.from(a), Buffer.from(b));
