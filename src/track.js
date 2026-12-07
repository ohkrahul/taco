// Viewer tracking, sent to /api/track (the session cookie says who). Records:
// - each slide arrived on (enter) and the active seconds spent on it (time): the clock runs only while the tab is
//   visible and there was a mouse, key, scroll or touch in the last 2 minutes;
// - seconds with a creative enlarged (zoom);
// - capture signals (capture): the screenshot shortcuts a browser can see (Print Screen, Win+Shift+S,
//   Cmd+Shift+3/4/5), print / save as PDF, save page, copy, and right-click or drag on a picture. Phone
//   screenshots and screen recording are invisible to any web page.
// window.deck.state.id is the slide on screen in both modes (deck, and the phone's scrolling page).
const IDLE = 120_000;
const sid = crypto.randomUUID();
let queue = [];
let time = {};
let zoom = {};
let slide = null;
let lastInput = Date.now();
let lastCapture = 0;
let metaShift = 0;

const push = (t, extra = {}) => queue.push({ t, at: Date.now(), ...extra });

function flush() {
  for (const [s, ms] of Object.entries(time)) push('time', { slide: s, ms });
  for (const [src, z] of Object.entries(zoom)) push('zoom', { slide: z.slide, ms: z.ms, meta: { src } });
  time = {};
  zoom = {};
  if (!queue.length) return;
  const now = Date.now();
  const body = JSON.stringify({ sid, events: queue.map(({ at, ...e }) => ({ ...e, ago: now - at })) });
  queue = [];
  if (!navigator.sendBeacon?.('/api/track', new Blob([body], { type: 'text/plain' }))) {
    fetch('/api/track', { method: 'POST', body, keepalive: true }).catch(() => {});
  }
}

function capture(kind) {
  if (Date.now() - lastCapture < 2000) return; // one shortcut can fire two signals (Print Screen opening the Snipping Tool)
  lastCapture = Date.now();
  push('capture', { slide, meta: { kind } });
  flush();
}

function tick() {
  const id = window.deck.state.id;
  if (id !== slide) {
    slide = id;
    const el = document.getElementById(id);
    const i = [...document.querySelectorAll('main > .slide')].indexOf(el) + 1;
    push('enter', { slide: id, meta: { i, n: window.deck.count, label: el?.dataset.label } });
    flush();
  }
  if (document.hidden || Date.now() - lastInput > IDLE) return;
  time[id] = (time[id] || 0) + 1000;
  const z = document.querySelector('.is-zoomed img, .is-zoomed video');
  if (z) (zoom[z.getAttribute('src')] ||= { slide: id, ms: 0 }).ms += 1000;
}

export function start() {
  push('session', {
    meta: {
      path: location.pathname,
      mode: window.deck.mode,
      screen: `${screen.width}×${screen.height}`,
      viewport: `${innerWidth}×${innerHeight}`,
      dpr: devicePixelRatio,
      touch: navigator.maxTouchPoints > 0,
      lang: navigator.language,
      tz: Intl.DateTimeFormat().resolvedOptions().timeZone,
      ref: document.referrer || null,
    },
  });
  tick();
  setInterval(tick, 1000);
  setInterval(flush, 15_000);

  const active = () => (lastInput = Date.now());
  for (const type of ['pointermove', 'pointerdown', 'keydown', 'wheel', 'touchstart', 'scroll']) addEventListener(type, active, { passive: true, capture: true });
  addEventListener('visibilitychange', () => document.hidden && flush());
  addEventListener('pagehide', flush);

  addEventListener('keyup', (e) => e.key === 'PrintScreen' && capture('print-screen key'));
  addEventListener('keydown', (e) => {
    if (e.metaKey && e.shiftKey) {
      metaShift = Date.now();
      if (['Digit3', 'Digit4', 'Digit5'].includes(e.code)) capture('Mac screenshot (Cmd+Shift+' + e.code.slice(-1) + ')');
    }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') capture('save page');
  }, true);
  addEventListener('blur', () => Date.now() - metaShift < 1500 && capture('Snipping Tool (Win+Shift+S)'));
  addEventListener('beforeprint', () => capture('print / save as PDF'));
  addEventListener('copy', () => capture('copy'));
  addEventListener('contextmenu', (e) => e.target.closest?.('img, video') && capture('right-click on a picture'));
  addEventListener('dragstart', (e) => e.target.closest?.('img, video') && capture('dragged a picture'));
}
