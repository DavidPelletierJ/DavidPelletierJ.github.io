// The light in the room follows the pointer on a computer and the finger, the scroll and (where no permission is needed) the
// tilt on a phone. It only blends two pictures. Nothing here is needed to use the page, and it stops when nothing moves.
const left = document.querySelector('.lamp.left'), right = document.querySelector('.lamp.right'), cuts = [...document.querySelectorAll('.cut')], save = document.querySelector('.save');
if (!matchMedia('(prefers-reduced-motion:reduce)').matches) {
  let to = .1, x = .1, raf = 0, lit = 0;        // 0: the left lamp, 1: the right one
  const step = () => {
    x += (to - x) * .085; const both = Math.max(0, lit - performance.now()) / 900; raf = Math.abs(to - x) > .002 || both > 0 ? requestAnimationFrame(step) : 0;
    left.style.opacity = Math.min(1, 1.04 - x * .72 + both * .4).toFixed(3); right.style.opacity = Math.max(0, x * (1 - both * .8)).toFixed(3);
  };
  const go = v => { to = Math.min(1, Math.max(0, v)); if (!raf) raf = requestAnimationFrame(step); };
  // the edge of each button is brightest where the light is
  const edges = px => { for (const c of cuts) { const r = c.getBoundingClientRect(); c.style.setProperty('--at', (px - r.left).toFixed(0) + 'px'); } };
  addEventListener('pointermove', e => { go(e.clientX / innerWidth); edges(e.clientX); }, { passive: true });
  document.addEventListener('pointerleave', () => go(.1));
  const phone = matchMedia('(hover:none)').matches;
  if (phone) {
    addEventListener('scroll', () => go(.1 + scrollY / innerHeight * 1.3), { passive: true });
    const O = window.DeviceOrientationEvent;
    if (O && typeof O.requestPermission !== 'function') { let rest = null; addEventListener('deviceorientation', e => { if (e.gamma === null) return; if (rest === null) rest = e.gamma; go(.1 + (e.gamma - rest) / 34); edges(innerWidth * (.3 + (e.gamma - rest) / 50)); }, { passive: true }); }
  }
  // saving the contact brings the lamp up for a moment
  save.addEventListener('click', () => { lit = performance.now() + 900; go(to); });
}
