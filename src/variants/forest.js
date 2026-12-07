import { reduced } from '../deck.js';

/** Forest: the deck's own look. Content rises in softly; a chapter opens with a trail of paw prints. */
export default {
  name: 'Forest',
  light: ['cream'], // the tones whose slides put the header in dark ink
  enter(tl, els, pos = 0.15) {
    tl.from(els, { y: 36, opacity: 0, duration: 1, ease: 'power3.out', stagger: 0.08 }, pos);
  },
  strike(tl) {
    if (reduced) return;
    document.querySelectorAll('.fx i').forEach((paw, i) => {
      tl.fromTo(paw, { opacity: 0, scale: 0.4 }, { opacity: 0.9, scale: 1, duration: 0.22, ease: 'back.out(3)' }, 0.05 + i * 0.09);
      tl.to(paw, { opacity: 0, duration: 0.45 }, 0.55 + i * 0.09);
    });
  },
};
