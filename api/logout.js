// GET /logout (vercel.json) → forgets this browser's login and goes back to the login page.
export function GET(request) {
  return new Response(null, { status: 303, headers: {
    location: new URL('/login', request.url).href,
    'set-cookie': 'taco_session=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0',
    'cache-control': 'no-store',
  } });
}
