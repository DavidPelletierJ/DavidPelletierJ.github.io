// Fetches the shared 3D stage the first time an exhibit comes near the screen, and hands out its exhibits.
// Everything here is optional: with no WebGL 2 or if anything fails, the sections work without their pictures.
const html = document.documentElement, off = html.classList.contains('nogl');
const SRC = /[?&]src\b/.test(location.search);   // ?src runs the source files instead of the bundle
let stage;
// A visitor who arrives on a case study's own address gets the case study first. The homepage behind it stays quiet, and its
// 3D is fetched when they leave the case, or on a computer once the case has had time to arrive.
export const calm = !html.classList.contains('case-first') ? Promise.resolve() : new Promise(done => addEventListener('dp:cover', e => {
  if (!e.detail) done(); else if (matchMedia('(min-width:901px) and (pointer:fine)').matches) setTimeout(done, 6000);
}));
const get = mark => import(new URL((SRC ? './stage.js' : './dist/stage.js') + mark, import.meta.url).href);
const load = () => stage || (stage = get('').catch(() => new Promise(ok => setTimeout(ok, 1500)).then(() => get('?again'))).catch(e => { console.error('[stage] did not load', e); throw e; }));

// On a computer the scenes get ready one after another while nothing is moving, so scrolling never has to wait for one.
// Phones, and anyone saving data, fetch each scene only as they come near it.
const waiting = new Map(), net = navigator.connection || {}; let moved = 0, going = false;
const ahead = !net.saveData && !/2g|3g/.test(net.effectiveType || '') && matchMedia('(min-width:901px) and (pointer:fine)').matches;
const idle = window.requestIdleCallback ? f => requestIdleCallback(f, { timeout: 4000 }) : f => setTimeout(f, 200);
const next = () => idle(() => {
  if (!waiting.size) { going = false; return; } if (document.hidden || performance.now() - moved < 400) return void setTimeout(next, 500);
  const [name, start] = waiting.entries().next().value; waiting.delete(name); start(true).then(() => setTimeout(next, 250), () => {});
});
/** Resolves to the exhibit's own controls (its scene's `api`). Rejects if it cannot run. */
export function lab(name, el, o = {}) {
  if (off) { el.classList.add('lab-off'); const p = Promise.reject(new Error('no WebGL 2')); p.catch(() => {}); return p; }
  return new Promise((ok, no) => {
    let begun = null; const start = now => begun || (begun = calm.then(load).then(m => m.mountStage(name, el, { ...o, now }).ready).then(ok, e => { el.classList.add('lab-off'); no(e); }));
    new IntersectionObserver((e, ob) => { if (!e.some(x => x.isIntersecting)) return; ob.disconnect(); waiting.delete(name); start(false); }, { rootMargin: '140% 0px' }).observe(el);
    if (ahead) { waiting.set(name, start); if (!going) { going = true; addEventListener('scroll', () => { moved = performance.now(); }, { passive: true }); setTimeout(next, 2200); } }
  });
}
export const stageModule = () => stage;   // undefined until the first exhibit has asked for it
if (/[?&]debug\b/.test(location.search)) Object.defineProperty(window, '__stage', { get: () => window.__stageMod, configurable: true });
if (/[?&]debug\b/.test(location.search)) { const wait = setInterval(() => { if (stage) { clearInterval(wait); stage.then(m => { window.__stageMod = m; }, () => {}); } }, 200); }
