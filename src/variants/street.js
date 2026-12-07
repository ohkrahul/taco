import { reduced } from '../deck.js';

/** Street Indie: content slaps on like stickers; a chapter opens with a "Jaanwar kahi ka!" rubber stamp. */
export default {
  name: 'Street Indie',
  light: ['forest', 'cream'],
  enter(tl, els, pos = 0.15) {
    if (reduced) return void tl.from(els, { opacity: 0, duration: 0.01 }, pos);
    tl.from(els, { opacity: 0, scale: 0.84, y: 18, rotation: (i) => (i % 2 ? 2.5 : -2.5), duration: 0.7, ease: 'back.out(2.2)', stagger: 0.08 }, pos);
  },
  strike(tl) {
    if (reduced) return;
    const stamp = document.querySelector('.fx i');
    tl.fromTo(stamp, { opacity: 0, scale: 2.6 }, { opacity: 0.92, scale: 1, duration: 0.32, ease: 'power4.in' }, 0.05)
      .to(stamp, { opacity: 0, duration: 0.45 }, 1.15);
  },
};
