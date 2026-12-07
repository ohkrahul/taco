import '@fontsource/inter/400.css';
import '@fontsource/inter/600.css';
import '@fontsource/inter/800.css';
import './styles/base.css';

import * as deck from './deck.js';
import * as slides from './sections/slides.js';
import * as track from './track.js';

// Three looks of one deck: /forest (the default: the deck's own look), /street, /night (or ?v=). Same slides and
// content; each look brings its own CSS (palette per tone, type, frames) and motion preset. T, or the look's name
// in the presenter bar, switches to the next one on the same slide.

const LOOKS = {
  forest: () => Promise.all([import('./variants/forest.css'), import('./variants/forest.js')]),
  street: () => Promise.all([import('./variants/street.css'), import('./variants/street.js')]),
  night: () => Promise.all([import('./variants/night.css'), import('./variants/night.js')]),
};
const names = Object.keys(LOOKS);
const asked = location.pathname.split('/').filter(Boolean).pop() || new URLSearchParams(location.search).get('v');
const look = names.includes(asked) ? asked : 'forest';
document.documentElement.dataset.variant = look;

/** A paw print wherever the mouse walks, left and right in turn, fading out (mouse only; not with reduced motion). */
function pawTrail() {
  if (deck.reduced || !matchMedia('(pointer: fine)').matches) return;
  let last = null;
  let step = 0;
  addEventListener('pointermove', (e) => {
    if (last && Math.hypot(e.clientX - last.x, e.clientY - last.y) < 70) return;
    const a = last ? Math.atan2(e.clientY - last.y, e.clientX - last.x) : -Math.PI / 2;
    const side = step++ % 2 ? 9 : -9;
    last = { x: e.clientX, y: e.clientY };
    const p = document.createElement('i');
    p.className = 'paw';
    p.style.cssText = `left:${e.clientX - Math.sin(a) * side}px;top:${e.clientY + Math.cos(a) * side}px;rotate:${a + Math.PI / 2}rad`;
    p.addEventListener('animationend', () => p.remove());
    document.body.append(p);
  }, { passive: true });
}

async function start() {
  const [, { default: v }] = await LOOKS[look]();
  // which slides are light (dark header) depends on how the look paints the deck's three tones
  document.querySelectorAll('main > .slide').forEach((s) => (s.dataset.theme = v.light.includes(s.dataset.tone) ? 'light' : 'dark'));
  await document.fonts.ready;
  Object.assign(deck.config, { name: v.name, enter: v.enter, strike: v.strike });
  deck.config.switchVariant = () => {
    try {
      sessionStorage.setItem('resume', window.deck.state.id);
    } catch {}
    location.href = `/${names[(names.indexOf(look) + 1) % names.length]}${location.search}`;
  };

  slides.init();
  document.documentElement.classList.remove('is-loading');
  deck.start(0.2);
  pawTrail();
  track.start(); // who watched which slide, for how long (api/track.js)
  document.documentElement.classList.add('is-ready'); // read by scripts/smoke.mjs
}

start();
