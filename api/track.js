// POST (sendBeacon, text/plain JSON) { sid, events: [{ t, slide?, ms?, meta?, ago }] } from src/track.js.
// The viewer is the session cookie; the server adds device, browser and city to each visit's 'session' event.
import { geolocation } from '@vercel/functions';
import { sql, device, SITE } from '../lib/server.js';
import { viewer } from '../lib/session.js';

const TYPES = new Set(['session', 'enter', 'time', 'zoom', 'capture']);
const clamp = (n, max) => (Number.isFinite(n) ? Math.max(0, Math.min(Math.round(n), max)) : null);

export async function POST(request) {
  const email = await viewer(request);
  if (!email) return new Response(null, { status: 401 });
  let body;
  try {
    body = JSON.parse(await request.text());
  } catch {
    return new Response(null, { status: 400 });
  }
  const sid = String(body?.sid || '');
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(sid)) return new Response(null, { status: 400 });

  const rows = (Array.isArray(body.events) ? body.events : []).slice(0, 300).filter((e) => TYPES.has(e?.t)).map((e) => {
    let meta = e.meta && typeof e.meta === 'object' ? e.meta : null;
    if (e.t === 'session') {
      const geo = geolocation(request);
      meta = { ...meta, ...device(request.headers.get('user-agent') || ''), city: geo.city, region: geo.countryRegion, country: geo.country };
    }
    const m = meta && JSON.stringify(meta);
    return {
      type: e.t,
      slide: e.slide ? String(e.slide).slice(0, 64) : null,
      ms: clamp(e.ms, 3_600_000),
      meta: m && m.length <= 2000 ? m : null,
      ago: clamp(e.ago, 86_400_000) ?? 0,
    };
  });
  if (rows.length) {
    await sql`insert into events (site, email, session_id, type, slide_id, ms, meta, at)
      select ${SITE}, ${email}, ${sid}::uuid, r.type, r.slide, r.ms, r.meta::jsonb, now() - make_interval(secs => r.ago / 1000.0)
      from json_to_recordset(${JSON.stringify(rows)}::json) as r(type text, slide text, ms int, meta text, ago int)`;
  }
  return new Response(null, { status: 204 });
}
