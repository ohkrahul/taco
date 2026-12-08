// The login is off for now: the client didn't want a code, or the campaign line on the login page, before the pitch
// (8 Dec). The deck is open to anyone with the link; old /login links go straight to it. To lock the deck again,
// restore this file from commit 0d1c41b (login.html, api/login and lib/session.js are still in place).
export const config = { matcher: ['/login', '/login.html'] };

export default function middleware(request) {
  return Response.redirect(new URL('/', request.url), 307);
}
