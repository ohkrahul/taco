import gsap from 'gsap';
import { SplitText } from 'gsap/SplitText';
import { slide, scrollMode, reduced, config, jump } from '../deck.js';
import { hoverZoom } from '../zoom.js';

// Every slide's build: the shared behaviour (videos play while it's on, pictures enlarge on hover) plus its own.
// A label in a timeline is a click stop (deck.js). Listeners go on `sig`, which is aborted when the slide leaves.

const slides = [...document.querySelectorAll('main > .slide')];
const fmt = new Intl.NumberFormat('en-IN').format;

/** Counts every `.n[data-to]` on the slide up from 0, in Indian digit grouping. */
function counters(tl, el, at = 0.5) {
  el.querySelectorAll('.n[data-to]').forEach((n) => {
    const v = { n: 0 };
    tl.to(v, { n: +n.dataset.to, duration: 2, ease: 'power2.out', onUpdate: () => (n.textContent = fmt(Math.round(v.n))) }, at);
  });
}

/** Cover: a trail of paw prints walks in, up to the porthole; its photos fade one into the next while the slide is on. */
function open(tl, el) {
  if (reduced) return;
  tl.from(el.querySelectorAll('.paw-trail li'), { opacity: 0, scale: 0.3, duration: 0.35, ease: 'back.out(3)', stagger: 0.16 }, 0.8);
  const pics = [...el.querySelectorAll('.open-pics img')];
  let k = pics.findIndex((p) => +getComputedStyle(p).opacity > 0.5);
  const tick = setInterval(() => {
    gsap.to(pics[k], { opacity: 0, duration: 0.8, ease: 'power1.inOut' });
    k = (k + 1) % pics.length;
    gsap.fromTo(pics[k], { opacity: 0, scale: 1.08 }, { opacity: 1, scale: 1, duration: 0.8, ease: 'power1.inOut' });
  }, 1800);
  return () => clearInterval(tick);
}

/** Our learnings: on the click, "reach" and "engagement" are struck out and "volunteer sign-ups" lands. */
function learnings(tl, el) {
  tl.addLabel('measure');
  tl.from(el.querySelectorAll('.m-x i'), { scaleX: 0, duration: 0.4, ease: 'power2.in', stagger: 0.32 }, 'measure+=0.05');
  tl.from(el.querySelector('.m-win'), { scale: 0.5, opacity: 0, duration: 0.6, ease: 'back.out(2.6)' }, '>-0.05');
}

/** The film: the storyboard plays as an animatic (a slow push into each frame, its line as a subtitle) and ends on
 *  the three supers. Thumbnails jump to a frame, the button pauses; one click on the slide skips to the supers. */
function film(tl, el, sig) {
  if (scrollMode) return; // phones: a strip to swipe (base.css)
  const shots = [...el.querySelectorAll('.shot')];
  const thumbs = [...el.querySelectorAll('.film-script button')];
  const supers = el.querySelectorAll('.supers li');
  const count = el.querySelector('.film-count b');
  const btn = el.querySelector('.film-play');
  const D = 3.4; // seconds a frame holds
  const mark = (i) => {
    count.textContent = String(i + 1).padStart(2, '0');
    thumbs.forEach((b, k) => b.setAttribute('aria-current', String(k === i)));
  };
  const playing = (on) => btn.setAttribute('aria-pressed', String(on));

  const anim = gsap.timeline({ paused: true, onComplete: () => playing(false) });
  gsap.set(shots, { opacity: (i) => (i ? 0 : 1) });
  gsap.set(supers, { opacity: 0.22 });
  shots.forEach((s, i) => {
    const at = i * D;
    anim.addLabel(`f${i}`, at).call(mark, [i], at);
    if (i) anim.fromTo(s, { opacity: 0 }, { opacity: 1, duration: 0.7, ease: 'none', immediateRender: false }, at);
    anim.fromTo(s.querySelector('img'), { scale: 1 }, { scale: 1.09, duration: D + 0.7, ease: 'none', immediateRender: false }, at);
    anim.fromTo(s.querySelector('.sub'), { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out', immediateRender: false }, at + 0.3);
  });
  anim.addLabel('supers', shots.length * D - 0.4);
  anim.fromTo(supers, { opacity: 0.22, y: 12 }, { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out', stagger: 0.6, immediateRender: false }, 'supers');
  mark(0);

  if (reduced) {
    anim.progress(1);
    mark(shots.length - 1);
  } else gsap.delayedCall(0.9, () => (anim.play(), playing(true)));

  btn.addEventListener('click', () => {
    if (anim.progress() === 1) anim.restart();
    else anim.paused(!anim.paused());
    playing(!anim.paused());
  }, { signal: sig });
  thumbs.forEach((b, i) => b.addEventListener('click', () => {
    anim.seek(`f${i}`);
    mark(i);
    if (!reduced) anim.play(), playing(true);
  }, { signal: sig }));

  // the slide's one click: skip to the supers
  tl.addLabel('skip');
  tl.call(() => (anim.seek('supers'), mark(shots.length - 1), anim.play(), playing(true)), null, 'skip+=0.01');
  tl.to({}, { duration: 0.05 });
  return () => anim.pause();
}

/** Meet the jaanwars: each click opens the next animal (Cat → Donkey → Monkey → Cow); its script comes in line by
 *  line, then its supers. A tab jumps straight to that animal. */
function jaanwars(tl, el, sig) {
  const tabs = [...el.querySelectorAll('.jw-tabs button')];
  const panels = [...el.querySelectorAll('.jw')];
  const starts = [];
  panels.forEach((p, k) => {
    const at = Math.max(0, tl.duration() + (k ? 0.1 : -0.4));
    starts.push(at);
    if (k) {
      tl.to(panels[k - 1], { autoAlpha: 0, x: -24, duration: 0.35, ease: 'power2.in' }, at);
      tl.set(tabs[k - 1], { attr: { 'aria-selected': 'false' } }, at);
    }
    tl.set(tabs[k], { attr: { 'aria-selected': 'true' } }, at);
    const t = at + (k ? 0.3 : 0);
    tl.fromTo(p, { autoAlpha: 0, x: 24 }, { autoAlpha: 1, x: 0, duration: 0.5, ease: 'power3.out', immediateRender: !k }, t);
    if (!reduced) {
      tl.from(p.querySelector('.jw-face'), { scale: 0.9, rotation: k % 2 ? 3 : -3, opacity: 0, duration: 0.7, ease: 'back.out(1.8)' }, t + 0.05);
      tl.from(p.querySelectorAll('.jw-lines li'), { opacity: 0, x: 16, duration: 0.4, ease: 'power2.out', stagger: 0.11 }, t + 0.3);
      tl.from(p.querySelectorAll('.jw-supers li'), { opacity: 0, y: 14, duration: 0.45, ease: 'back.out(2)', stagger: 0.14 }, '>-0.1');
    }
    tl.addLabel(`jw${k}`);
  });
  tabs.forEach((b, k) => b.addEventListener('click', () => jump(el, k, starts[k]), { signal: sig }));
}

/** OOH: every board shows the insult; the click flips them in turn to the billboard with its comeback. Any board
 *  flips back and forth on its own when clicked (or tapped). Phones skip the cascade: people tap. */
function ooh(tl, el, sig) {
  const cards = [...el.querySelectorAll('.flip')];
  const parts = (c) => [c.querySelector('.flip-in'), c.querySelector('figcaption')];
  cards.forEach((c) => c.addEventListener('click', () => {
    const [inner, cap] = parts(c);
    const on = gsap.getProperty(inner, 'rotationY') < 90;
    gsap.to(inner, { rotationY: on ? 180 : 0, duration: reduced ? 0 : 0.8, ease: 'power3.inOut' });
    gsap.to(cap, { opacity: on ? 1 : 0, duration: 0.35, delay: on && !reduced ? 0.45 : 0 });
  }, { signal: sig }));
  if (scrollMode) return;
  tl.addLabel('flip');
  cards.forEach((c, i) => {
    const [inner, cap] = parts(c);
    tl.to(inner, { rotationY: 180, duration: 0.9, ease: 'power3.inOut' }, `flip+=${i * 0.24}`);
    tl.to(cap, { opacity: 1, duration: 0.4 }, `flip+=${i * 0.24 + 0.6}`);
  });
}

/** Certified Jaanwar drive: the meal tracker counts up, then keeps ticking while the slide is on. */
function drive(tl, el) {
  const n = el.querySelector('.tracker-n b');
  const pop = el.querySelector('.tracker-pop');
  const v = { n: 0 };
  const show = () => (n.textContent = fmt(Math.round(v.n)));
  tl.to(v, { n: 12486, duration: 2.2, ease: 'power2.out', onUpdate: show }, 0.5);
  if (reduced) return;
  let tick = 0;
  const wait = setTimeout(() => (tick = setInterval(() => {
    v.n = Math.round(v.n) + 1;
    show();
    gsap.fromTo(pop, { opacity: 1, y: 0 }, { opacity: 0, y: -22, duration: 1.2, ease: 'power1.out' });
  }, 1700)), 3200);
  return () => (clearTimeout(wait), clearInterval(tick));
}

/** The certificate: the name writes itself in; the click brings the stamp down. */
function certified(tl, el) {
  const name = SplitText.create(el.querySelector('.cert-name span'), { type: 'chars' });
  tl.from(name.chars, { opacity: 0, duration: 0.01, stagger: 0.1 }, 0.9);
  tl.addLabel('stamp');
  if (reduced) return void tl.from(el.querySelector('.stamp'), { opacity: 0, duration: 0.01 }, 'stamp');
  tl.from(el.querySelector('.stamp'), { scale: 2.8, opacity: 0, rotation: -50, duration: 0.38, ease: 'power4.in' }, 'stamp+=0.05');
  tl.to(el.querySelector('.cert'), { keyframes: { x: [0, -7, 6, -3, 0], y: [0, 3, -2, 1, 0] }, duration: 0.32, ease: 'none' }, '>');
}

/** Try it (ours): three questions pick a jaanwar (the most picked; a tie goes to the later answer). Your name and
 *  its trait fill in the certificate, which then gets stamped. Nothing is stored. The Cow's "gentle" is ours: the
 *  deck gives the Cow the Monkey's line (an open question in docs/progress.md). */
const JAANWARS = { cat: 'kind', donkey: 'patient', monkey: 'carefree', cow: 'gentle' };
function quiz(tl, el, sig) {
  const qs = [...el.querySelectorAll('.q')];
  const input = el.querySelector('.quiz-name input');
  const name = el.querySelector('.cert-name span');
  const trait = el.querySelector('.cert-trait');
  const result = el.querySelector('.quiz-result');
  const stamp = el.querySelector('.stamp');
  const cert = el.querySelector('.cert');
  let picks = [];
  const show = (box) => {
    [...qs, result].forEach((b) => (b.hidden = b !== box));
    if (!reduced) gsap.from(box, { autoAlpha: 0, y: 12, duration: 0.35, ease: 'power2.out' });
  };
  const reset = () => {
    picks = [];
    trait.textContent = 'a jaanwar in the making';
    gsap.set(stamp, { autoAlpha: 0 });
    show(qs[0]);
  };
  input.addEventListener('input', () => (name.textContent = input.value.trim() || 'Your name'), { signal: sig });
  qs.forEach((q, i) => q.addEventListener('click', (e) => {
    const a = e.target.closest('button')?.dataset.a;
    if (!a) return;
    picks.push(a);
    if (i < qs.length - 1) return show(qs[i + 1]);
    const n = (x) => picks.filter((p) => p === x).length;
    const win = picks.reduce((w, x) => (n(x) >= n(w) ? x : w));
    result.querySelector('.quiz-animal').textContent = win[0].toUpperCase() + win.slice(1);
    result.querySelector('.quiz-trait').textContent = JAANWARS[win];
    trait.textContent = `as ${JAANWARS[win]} as a ${win}`;
    show(result);
    if (reduced) return void gsap.set(stamp, { autoAlpha: 0.9 });
    gsap.timeline()
      .fromTo(stamp, { scale: 2.8, autoAlpha: 0, rotation: -50 }, { scale: 1, autoAlpha: 0.9, rotation: -14, duration: 0.38, ease: 'power4.in' }, 0.25) // -14: the stamp's CSS tilt, which GSAP takes over
      .to(cert, { keyframes: { x: [0, -7, 6, -3, 0], y: [0, 3, -2, 1, 0] }, duration: 0.32, ease: 'none' });
  }, { signal: sig }));
  result.querySelector('.quiz-again').addEventListener('click', reset, { signal: sig });
  reset();
}

/** The mechanism: the four steps come in one per click. */
function mechanism(tl, el) {
  [...el.querySelectorAll('.steps li')].forEach((s, i) => {
    config.enter(tl, [s], i ? tl.duration() : Math.max(0, tl.duration() - 0.5));
    if (i < 3) tl.addLabel(`step${i + 1}`);
  });
}

/** Meme wall: the votes keep coming in (demo); a click on a heart adds yours; the leader wears the crown. */
function memes(tl, el, sig) {
  const items = [...el.querySelectorAll('.meme')];
  const count = (m) => +m.querySelector('.vote b').dataset.votes;
  const set = (m, n) => {
    const b = m.querySelector('.vote b');
    b.dataset.votes = n;
    b.textContent = fmt(n);
  };
  const crown = () => {
    const top = Math.max(...items.map(count));
    items.forEach((m) => m.classList.toggle('is-top', count(m) === top));
  };
  crown();
  maker(el, sig, crown);
  items.forEach((m) => {
    const btn = m.querySelector('.vote');
    btn.addEventListener('click', () => {
      const on = btn.getAttribute('aria-pressed') !== 'true';
      btn.setAttribute('aria-pressed', String(on));
      set(m, count(m) + (on ? 1 : -1));
      if (!reduced) gsap.fromTo(btn.querySelector('.heart'), { scale: 2 }, { scale: 1, duration: 0.5, ease: 'back.out(3)' });
      crown();
    }, { signal: sig });
  });
  if (reduced) return;
  const live = setInterval(() => {
    const shown = items.filter((m) => !m.hidden);
    const m = shown[Math.floor(Math.random() * shown.length)];
    set(m, count(m) + 1 + Math.floor(Math.random() * 3));
    crown();
  }, 900);
  return () => clearInterval(live);
}

/** Make your own meme (ours): pick one of the deck's photos, write a caption, and it joins the wall as its own entry
 *  (the last tile), open to votes. Edit reopens the maker. Nothing is stored. */
function maker(el, sig, crown) {
  const dlg = el.querySelector('.maker');
  const form = dlg.querySelector('form');
  const yours = el.querySelector('.meme-yours');
  const fig = yours.querySelector('.meme');
  const make = yours.querySelector('.meme-make');
  const draw = (art) => {
    const pick = form.querySelector('[name=pic]:checked');
    const text = form.cap.value.trim();
    const cap = art.querySelector('.meme-cap');
    art.querySelector('img').src = pick.value;
    art.style.setProperty('--z', pick.closest('label').style.getPropertyValue('--z') || 1);
    cap.textContent = text;
    cap.style.fontSize = `${text.length > 48 ? 8.5 : text.length > 26 ? 10.5 : 12.5}cqw`;
    return text;
  };
  const preview = () => draw(dlg.querySelector('.maker-preview'));
  form.addEventListener('input', preview, { signal: sig });
  dlg.querySelectorAll('.maker-ideas button').forEach((b) => b.addEventListener('click', () => {
    form.cap.value = b.textContent;
    preview();
  }, { signal: sig }));
  make.addEventListener('click', () => {
    preview();
    dlg.returnValue = ''; // Esc keeps the last value: don't let it re-add
    dlg.showModal();
  }, { signal: sig });
  dlg.addEventListener('close', () => {
    if (dlg.returnValue !== 'add') return;
    fig.querySelector('img').alt = `Your meme: ${draw(fig.querySelector('.meme-art'))}`;
    fig.hidden = false;
    yours.classList.add('is-made');
    make.querySelector('span').textContent = 'Edit';
    crown();
    if (!reduced) gsap.from(fig, { scale: 0.6, opacity: 0, rotation: -6, duration: 0.6, ease: 'back.out(2)' });
  }, { signal: sig });
}

const own = { open, learnings, film, jaanwars, ooh, drive, certified, quiz, mechanism, drivers: (tl, el) => counters(tl, el, 0.9), memes, outcome: (tl, el) => counters(tl, el, 0.6) };

/** Videos run only while their slide is on; they load only when it is near. */
function videos(tl, el) {
  const vids = [...el.querySelectorAll('video')];
  if (!vids.length) return;
  tl.call(() => vids.forEach((v) => {
    v.preload = 'auto';
    v.play().catch(() => {});
  }), null, 0.3);
  return () => vids.forEach((v) => v.pause());
}

function zoom(el) {
  const items = [...el.querySelectorAll('.zoomable')];
  return items.length ? hoverZoom(el, items, (it) => it.querySelector('.frame, .phone') ?? it) : null;
}

export function init() {
  // Justified rows: each row's sum of picture shapes and count size the block (base.css explains the formula).
  document.querySelectorAll('.ooh-wall').forEach((block) => {
    let inv = 0, gt = 0;
    const rows = [...block.querySelectorAll('.mrow')];
    for (const row of rows) {
      const ars = [...row.querySelectorAll('[style*="--ar"]')].map((f) => parseFloat(f.style.getPropertyValue('--ar')) || 1);
      const sum = ars.reduce((x, y) => x + y, 0);
      inv += 1 / sum;
      gt += (ars.length - 1) / sum;
    }
    block.style.cssText += `--rows:${rows.length};--inv:${inv};--gt:${gt}`;
  });
  for (const el of slides) {
    slide(el.id, (tl, el) => {
      const ctl = new AbortController();
      const leaves = [videos(tl, el), scrollMode ? null : zoom(el), own[el.id]?.(tl, el, ctl.signal)];
      return () => (ctl.abort(), leaves.forEach((f) => f?.()));
    });
  }
}
