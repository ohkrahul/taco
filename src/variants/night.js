import { reduced } from '../deck.js';

/** Night Screening: content flickers on like a projector warming up; a chapter opens with the beam sweeping. */
export default {
  name: 'Night Screening',
  light: [],
  enter(tl, els, pos = 0.15) {
    tl.from(els, { y: 22, duration: 0.9, ease: 'power3.out', stagger: 0.08 }, pos);
    tl.set(els, { opacity: 0 }, 0); // keyframes don't set a start state: hide them until their flicker
    tl.from(els, { keyframes: { opacity: [0, 0.8, 0.2, 1] }, duration: reduced ? 0.01 : 0.45, ease: 'none', stagger: 0.08 }, pos);
  },
  strike(tl) {
    if (reduced) return;
    const [beam, flash] = document.querySelectorAll('.fx i');
    tl.set(beam, { opacity: 1 }, 0)
      .fromTo(beam, { rotation: 42 }, { rotation: -42, duration: 1.2, ease: 'sine.inOut' }, 0)
      .to(beam, { opacity: 0, duration: 0.35 }, 0.95)
      .fromTo(flash, { opacity: 0 }, { opacity: 0.28, duration: 0.07, yoyo: true, repeat: 1, ease: 'none' }, 0.55);
  },
};
