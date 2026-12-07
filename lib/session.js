// The login session: a signed, HttpOnly cookie holding the viewer's email. Read by middleware.js (the lock) and
// the api/ functions. SESSION_SECRET is a Vercel env var.
import { SignJWT, jwtVerify } from 'jose';

const DAYS = 30;
const key = () => new TextEncoder().encode(process.env.SESSION_SECRET);

export async function sessionCookie(email) {
  const jwt = await new SignJWT({ email }).setProtectedHeader({ alg: 'HS256' }).setIssuedAt().setExpirationTime(`${DAYS}d`).sign(key());
  return `taco_session=${jwt}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${DAYS * 86400}`;
}

/** The signed-in viewer's email, or null. */
export async function viewer(request) {
  const token = (request.headers.get('cookie') || '').match(/(?:^|;\s*)taco_session=([^;]+)/)?.[1];
  if (!token) return null;
  try {
    return (await jwtVerify(token, key(), { algorithms: ['HS256'] })).payload.email ?? null;
  } catch {
    return null;
  }
}

export const isAdmin = (email) => !!email && (process.env.ADMIN_EMAILS || '').toLowerCase().split(/[,\s]+/).includes(email);
