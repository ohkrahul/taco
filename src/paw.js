// Used by the deck (main.js) and the login page.
import './paw.css';

/** A paw print wherever the mouse walks, left and right in turn, fading out (mouse only; not with reduced motion). */
export function pawTrail() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !matchMedia('(pointer: fine)').matches) return;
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
