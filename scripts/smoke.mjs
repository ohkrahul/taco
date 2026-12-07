// End-to-end check of the three looks. Run against the dev server (URL=http://localhost:5185) or `npm run preview`
// (default http://localhost:4185). Exits non-zero on any failure.
//  Deck (1440×900 and 1920×1080): clicks through every slide and build; no page errors or failed requests; every
//  image on every slide decoded; videos not in error; frame times while it runs.
//  Phone (390×844, scroll mode): reaches the end with no sideways scroll and no errors.
import { chromium } from 'playwright-core';

const URL = process.env.URL || 'http://localhost:4185';
const LOOKS = (process.env.LOOKS || 'forest,street,night').split(','); // LOOKS=forest for a quick pass: all three share the same scripts
const fails = [];
const browser = await chromium.launch({ channel: process.env.CHANNEL || 'msedge' });

async function open(look, viewport, extra = {}) {
  const page = await browser.newPage({ viewport, ...extra });
  const errs = [];
  page.on('pageerror', (e) => errs.push(e.message));
  const ours = (u) => !u || (u.startsWith(URL) && !u.includes('/api/')); // /api runs only on Vercel (vercel dev)
  page.on('console', (m) => m.type() === 'error' && ours(m.location()?.url) && errs.push(m.text()));
  page.on('requestfailed', (r) => ours(r.url()) && !/ERR_ABORTED/.test(r.failure()?.errorText) && errs.push(`request failed ${r.url()}`));
  page.on('response', (r) => ours(r.url()) && r.status() >= 400 && errs.push(`HTTP ${r.status()} ${r.url()}`));
  await page.goto(`${URL}/${look}?present`, { waitUntil: 'domcontentloaded', timeout: 90000 });
  await page.waitForSelector('html.is-ready', { timeout: 90000 });
  return { page, errs };
}

for (const look of LOOKS) {
  for (const viewport of [{ width: 1440, height: 900 }, { width: 1920, height: 1080 }]) {
    const tag = `${look} ${viewport.width}`;
    const { page, errs } = await open(look, viewport);
    await page.evaluate(() => {
      window.__frames = [];
      let last = performance.now();
      const tick = (t) => (window.__frames.push(t - last), (last = t), requestAnimationFrame(tick));
      requestAnimationFrame(tick);
    });
    const count = await page.evaluate(() => window.deck.count);
    let clicks = 0;
    for (let guard = 0; guard < 120; guard++) {
      const s = await page.evaluate(() => window.deck.state);
      if (s.index === count - 1 && s.stop >= s.stops - 1) break;
      await page.evaluate(() => window.deck.next());
      clicks++;
      await page.waitForFunction(() => !window.deck.state.busy, null, { timeout: 5000 });
      await page.waitForTimeout(350);
    }
    const s = await page.evaluate(() => window.deck.state);
    if (s.index !== count - 1) fails.push(`${tag}: stopped at slide ${s.index + 1}/${count}`);
    const broken = await page.evaluate(() => [...document.querySelectorAll('main img')].filter((i) => i.complete && !i.naturalWidth).map((i) => i.src));
    const badVideo = await page.evaluate(() => [...document.querySelectorAll('video')].filter((v) => v.error).map((v) => v.src));
    if (broken.length) fails.push(`${tag}: broken images ${broken.join(', ')}`);
    if (badVideo.length) fails.push(`${tag}: video errors ${badVideo.join(', ')}`);
    if (errs.length) fails.push(`${tag}: ${errs.join(' / ')}`);
    const f = (await page.evaluate(() => window.__frames.slice(10))).sort((a, b) => a - b);
    const p = (q) => f[Math.floor(f.length * q)]?.toFixed(1);
    console.log(`${tag}: ${clicks} clicks through ${count} slides · frame p50 ${p(0.5)} ms, p95 ${p(0.95)} ms`);
    await page.close();
  }
  const { page, errs } = await open(look, { width: 390, height: 844 }, { isMobile: true, hasTouch: true });
  const mode = await page.evaluate(() => window.deck.mode);
  for (let y = 0; y < 60; y++) {
    const done = await page.evaluate(() => (scrollBy(0, innerHeight * 0.9), innerHeight + scrollY >= document.documentElement.scrollHeight - 2));
    await page.waitForTimeout(250);
    if (done) break;
  }
  const sw = await page.evaluate(() => document.documentElement.scrollWidth);
  if (mode !== 'scroll') fails.push(`${look} phone: mode ${mode}`);
  if (sw > 390) fails.push(`${look} phone: sideways scroll (${sw}px)`);
  if (errs.length) fails.push(`${look} phone: ${errs.join(' / ')}`);
  console.log(`${look} phone: ${mode}, width ${sw}`);
  await page.close();
}

await browser.close();
if (fails.length) {
  console.log('SMOKE FAIL\n- ' + fails.join('\n- '));
  process.exit(1);
}
console.log('SMOKE PASS');
