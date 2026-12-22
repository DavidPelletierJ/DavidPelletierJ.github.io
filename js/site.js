// Page behaviour: the hero scene, navigation, addresses, and the small interactions.
// All text comes from content.js (SITE); the sections are built in sections.js.
import { build } from './sections.js';
import { mountSignature } from './signature.js';
import { calm } from './labs.js';

const $ = id => document.getElementById(id);
const html = document.documentElement;
const params = new URLSearchParams(location.search);
const DEBUG = params.has('debug');
const reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
const S = SITE;   // from content.js

/* ---------- small helpers shared with the sections ---------- */
let sayT;
export function say(text) {
  const el = $('say'); el.textContent = text; el.classList.add('on');
  clearTimeout(sayT); sayT = setTimeout(() => el.classList.remove('on'), 1800);
}

/* ---------- hero ---------- */
$('role').textContent = S.role;
$('proof').textContent = S.proof;
$('askLink').textContent = S.bot.homeCard.button;
let room = 'hero', sig = null;
const canvas = $('scene'), poster = $('poster'), cubeBtn = $('cubeBtn'), heroStage = canvas.parentElement;
let hero = null, turnAt = 0; const turnEl = $('turn');
// the rule the style sheets use to put the text above the sculpture instead of beside it
const TALL = matchMedia('(max-aspect-ratio:23/20)');
function showStill(why) {
  // The finished still stands in for the live scene: reduced motion, no WebGL 2, ?still, or a failure.
  if (why) console.warn('[hero] showing the still image instead of the live scene: ' + why);
  html.classList.add('still');
  // the layout follows the window's shape, and so does the picture made for it
  const pick = () => { poster.src = TALL.matches ? 'img/hero-still-phone.jpg' : 'img/hero-still.jpg'; };
  pick(); TALL.addEventListener('change', pick);
  poster.addEventListener('error', () => console.error('[hero] the still image is missing: ' + poster.src), { once: true });
  cubeBtn.hidden = turnEl.hidden = true;
  // if this happens after the room had started: the closing section goes back to its still as well, and nothing is asked of the room again
  const rb = $('roomBtn'); if (rb) rb.hidden = true;
  html.classList.remove('finale-on', 'landed'); hero = null;
  dispatchEvent(new CustomEvent('dp:still'));
}
if (html.classList.contains('still')) showStill();
else {
  const seen = html.classList.contains('seen');
  const startedAt = performance.now();
  calm.then(() => import(params.has('src') ? './hero.js' : './dist/hero.js')).then(m => m.mount(canvas, {
    base: new URL('../model/', import.meta.url).href,
    intro: seen || scrollY > innerHeight * .5 ? 'short' : 'full',
    debug: DEBUG,
    lowPower: matchMedia('(max-width:820px)').matches,
    layout: mode => {
      const fin = mode === 'finale', r = document.querySelector(fin ? '#contact .wrap' : '.hero .copy').getBoundingClientRect(), c = canvas.getBoundingClientRect();
      // where the opening's text ends, measured without the opening animation's offsets (tall screens put the sculpture below it)
      const last = document.querySelector('.hero .actions');
      // How far the text reaches towards the sculpture's side: the contact column's edge, or the end of the opening's longest line.
      let text = fin ? document.querySelector('.contact-copy').getBoundingClientRect().right : 0;
      if (!fin) for (const e of document.querySelectorAll('.hero h1,.hero .role,.hero .proof,.hero .actions > *')) {
        const walk = document.createTreeWalker(e, NodeFilter.SHOW_TEXT), g = document.createRange();
        for (let n; (n = walk.nextNode());) if (n.data.trim()) { g.selectNodeContents(n); for (const b of g.getClientRects()) if (b.right > text) text = b.right; }
      }
      // stacked: the text is above the sculpture, not beside it (the same rule the style sheets use)
      return { left: r.left - c.left, right: r.right - c.left, bottom: last.offsetTop + last.offsetHeight, text: text - c.left, stacked: TALL.matches };
    },
    onReady() {
      canvas.classList.add('on'); cubeBtn.hidden = turnEl.hidden = false;
      try { sessionStorage.setItem('dp-opened', '1'); } catch (e) {}
      if (DEBUG) console.info('[hero] first frame after ' + Math.round(performance.now() - startedAt) + ' ms');
    },
    onFail: showStill,
    onCube(x, y, s, at) {
      const btn = at.mode === 'hero' ? cubeBtn : $('roomBtn'), gone = !at.there;
      if (!btn) return; if (btn.hidden !== gone) btn.hidden = gone; if (gone) return;
      const t = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`, size = Math.max(44, s).toFixed(0) + 'px';
      if (btn._t !== t) btn.style.transform = btn._t = t; if (btn._s !== size) btn.style.setProperty('--s', btn._s = size);
    },
    onLand() { html.classList.add('landed'); },
    onLeave() { html.classList.remove('landed'); },
    onHover(name) { heroStage.parentElement.classList.toggle('grab', !!name && name !== 'cube'); $('contact').classList.toggle('grab', !!name && name !== 'cube'); },
    onDrag(on) { html.classList.toggle('grabbing', on); if (on) turnEl.classList.add('used'); },
    onTurn(a) { if (Math.abs(a - turnAt) > .002 || !a) { turnAt = a; turnEl.firstElementChild.nextElementSibling.firstElementChild.style.transform = `translateX(${(a * 34).toFixed(1)}px)`; } },
    onNight(on) { say(on ? 'Lights out. Press the cube to bring them back.' : 'Lights on.'); },
  })).then(api => {
    hero = api; if (!api) return;
    {
      const heroH = () => Math.max(1, heroStage.clientHeight);
      // The room is one canvas. Near the end of the page it is moved behind the contact section and shown from the front;
      // back near the top it returns to the hero. The two places are never on screen together.
      const finale = $('finale'), contactEl = $('contact');
      const place = () => {
        if (!hero) return;
        const want = contactEl.getBoundingClientRect().top < innerHeight * 1.6 && scrollY > heroH() * 1.05 ? 'finale' : 'hero';
        if (want === room) return; room = want;
        cubeBtn.hidden = true; const rb = $('roomBtn'); if (rb) rb.hidden = true;
        (want === 'finale' ? finale : heroStage).prepend(canvas);
        html.classList.toggle('finale-on', want === 'finale'); if (want === 'hero') html.classList.remove('landed');
        api.mode(want); window.dispatchEvent(new CustomEvent('dp:stage'));
      };
      addEventListener('scroll', place, { passive: true }); addEventListener('resize', place); place();
      // the scene is framed around the opening's text, so when that text changes size on its own (the typeface arriving,
      // text-only zoom) the scene is framed again
      if ('ResizeObserver' in window) new ResizeObserver(() => api.reframe()).observe(document.querySelector('.hero .copy'));
    }
    const lane = () => { const x = +html.dataset.lane; if (x) api.exit(x); }; addEventListener('dp:lane', lane); lane();
    if (DEBUG) { window.__hero = api; console.info('[hero] running', api.info()); }
    cubeBtn.addEventListener('click', () => api.pulse());
    // the control under the sculpture does the same as dragging it: with a finger or mouse, or with the arrow keys
    {
      let at = 0, id = null, x0 = 0; const words = d => d ? `Turned ${Math.abs(d)} degrees to the ${d > 0 ? 'right' : 'left'}` : 'Facing front';
      const set = (v, keep) => { at = Math.max(-1, Math.min(1, v)); const d = Math.round(at * 36); turnEl.setAttribute('aria-valuenow', d); turnEl.setAttribute('aria-valuetext', words(d)); if (keep) api.turn(at); };
      turnEl.addEventListener('keydown', e => { const k = { ArrowRight: at + .14, ArrowUp: at + .14, ArrowLeft: at - .14, ArrowDown: at - .14, Home: -1, End: 1, Escape: 0 }[e.key]; if (k === undefined) return; e.preventDefault(); turnEl.classList.add('used'); set(k, true); });
      turnEl.addEventListener('blur', () => { if (at) set(0, true); });
      turnEl.addEventListener('pointerdown', e => { if (e.button || id !== null) return; id = e.pointerId; x0 = e.clientX; turnEl.setPointerCapture(id); turnEl.classList.add('used'); html.classList.add('grabbing'); });
      turnEl.addEventListener('pointermove', e => { if (e.pointerId === id) api.grab((e.clientX - x0) / 70); });
      const up = e => { if (e.pointerId !== id) return; id = null; html.classList.remove('grabbing'); at = 0; set(0); api.release(); }; turnEl.addEventListener('pointerup', up); turnEl.addEventListener('pointercancel', up);
    }
    for (const ev of ['pointerdown', 'pointerup', 'pointerleave', 'pointercancel']) cubeBtn.addEventListener(ev, () => api.held(ev === 'pointerdown'));
    cubeBtn.addEventListener('pointerenter', e => e.pointerType === 'mouse' && api.hoverCube(true));
    cubeBtn.addEventListener('pointerleave', () => api.hoverCube(false));
    cubeBtn.addEventListener('focus', () => cubeBtn.matches(':focus-visible') && api.hoverCube(true));
    cubeBtn.addEventListener('blur', () => api.hoverCube(false));
    const rb = $('roomBtn'); if (rb) { rb.addEventListener('pointerenter', e => e.pointerType === 'mouse' && api.hoverCube(true)); rb.addEventListener('pointerleave', () => api.hoverCube(false)); }
  }).catch(e => { console.error('[hero] the scene module failed to load', e); showStill('module failed to load'); });
}

/* ---------- sections ---------- */
build({ say, pulse: () => hero && hero.pulse() });
sig = mountSignature(() => {});

/* ---------- Developer Mode: fetched the first time it is opened ---------- */
{
  const b = $('devOpen'); let dev = null, wait = null;
  const get = () => wait || (wait = Promise.all([import('./dev.js'), new Promise(ok => { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = new URL('../css/dev.css', import.meta.url).href; l.onload = l.onerror = ok; document.head.append(l); })])
    .then(([m]) => (dev = m.mountDev({ button: b, hero: () => hero, go: id => document.getElementById(id).scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }) }))));
  b.addEventListener('pointerenter', () => get().catch(() => { wait = null; }), { once: true });
  b.addEventListener('click', () => get().then(d => d.toggle()).catch(e => { wait = null; console.error('[dev] did not load', e); }));
  if (DEBUG) window.__dev = get;
}

/* ---------- buttons: light under the cursor, and a slight pull toward it ---------- */
if (fine && !reduce) {
  document.addEventListener('pointermove', e => {
    const b = e.target.closest && e.target.closest('.btn'); if (!b) return;
    const r = b.getBoundingClientRect();
    b.style.setProperty('--mx', (e.clientX - r.left) + 'px'); b.style.setProperty('--my', (e.clientY - r.top) + 'px');
    if (b.dataset.magnetic !== undefined) b.style.translate = `${((e.clientX - r.left) / r.width - .5) * 6}px ${((e.clientY - r.top) / r.height - .5) * 5}px`;
  }, { passive: true });
  document.addEventListener('pointerout', e => { const b = e.target.closest && e.target.closest('.btn[data-magnetic]'); if (b && !b.contains(e.relatedTarget)) b.style.translate = ''; });
}

/* ---------- navigation: where you are ---------- */
const top = $('top'), ink = top.querySelector('.ink'), readLine = $('readLine');
const links = [...top.querySelectorAll('[data-nav]')];
const NAV = { work: ['work', 'david-bot', 'mods'], about: ['about'], contact: ['contact'] };
const chapters = [...document.querySelectorAll('[data-chapter]')];
let current = null, hovered = null;
const inkTo = a => { if (a) { ink.style.opacity = 1; ink.style.transform = `translateX(${a.offsetLeft}px) scaleX(${a.offsetWidth})`; } else ink.style.opacity = 0; };
function setCurrent(key) {
  if (key === current) return; current = key;
  html.dataset.at = key || 'home';
  for (const a of links) { const hit = a.dataset.nav === key; a.toggleAttribute('aria-current', hit); if (hit) a.setAttribute('aria-current', 'true'); }
  if (!hovered) inkTo(links.find(a => a.dataset.nav === key));
}
// the line under the menu goes to the link under the cursor, and back to where you are
if (fine) for (const a of links) { a.addEventListener('pointerenter', () => { hovered = a; ink.classList.add('peek'); inkTo(a); }); a.addEventListener('pointerleave', () => { hovered = null; ink.classList.remove('peek'); inkTo(links.find(l => l.dataset.nav === current)); }); }

/* ---------- the air of the page ----------
   Behind everything is the studio wall, carried on down the page: one still layer for each chapter, lit its own way
   (css/base.css). The scroll position only fades each layer in over the one before, so nothing is repainted as the page moves. */
const airs = Object.fromEntries([...document.querySelectorAll('.air')].map(a => [a.dataset.air, a]));
function air(weights) {
  for (const [id, w] of weights) { const a = airs[id]; if (!a) continue; const v = w.toFixed(3); if (a._w !== v) { a._w = v; a.style.opacity = v; } }
}
let ticking = false, lastChapter;
function onScroll() {
  ticking = false;
  const vh = innerHeight, mid = vh * .5, weights = [];
  top.classList.toggle("solid", scrollY > 24);
  let key = null;
  for (const c of chapters) {
    const r = c.getBoundingClientRect();
    // a chapter's light comes up over the last part of the screen before it; the next chapter's then takes over from it
    const w = Math.min(1, Math.max(0, (vh - r.top) / (vh * .6)));
    weights.push([c.dataset.chapter, w * w * (3 - 2 * w)]);
    if (r.top <= mid && r.bottom > mid) key = Object.keys(NAV).find(k => NAV[k].includes(c.id));
  }
  air(weights); setCurrent(key);
  // the line under the header fills as the page is read, in the colour of the part it is in
  const here = chapters.filter(c => c.getBoundingClientRect().top <= mid).pop(); if (here !== lastChapter) { lastChapter = here; html.style.setProperty('--now', here ? getComputedStyle(here).getPropertyValue('--tint') : '#2DD4BF'); }
  readLine.style.transform = `scaleX(${Math.min(1, scrollY / Math.max(1, html.scrollHeight - vh)).toFixed(4)})`;
}
addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
addEventListener('resize', () => { current = undefined; onScroll(); });
document.fonts && document.fonts.ready.then(() => { current = undefined; onScroll(); });
onScroll();

/* ---------- addresses ----------
   The live site's addresses keep working: #home #work #contact #certifications #goals,
   each mod's id opens that project, and ?ask opens David Bot. */
// the case studies: each address and the case it opens. The app's old name still finds it.
const CASES = { [S.app.id]: S.app.id, 'whats-using-my-pc': S.app.id, 'factory-link': 'factory-link', 'david-bot-project': 'david-bot-project' };
let cases = null, openCase = null, last = location.hash; const loadCases = () => cases || (cases = import('./case/case.js').catch(e => { cases = null; throw e; }));
const ALIAS = { certifications: ['about', 'certificates'], goals: ['about', 'goals'], experience: ['panel-experience'], skills: ['about', 'skills'], 'david-bot-story': ['david-bot'] };
const modIds = new Set(S.mods.map(m => m.id));
async function route(first) {
  const id = decodeURIComponent(location.hash.slice(1)), from = last; last = location.hash;
  if (CASES[id]) {
    // one address for each case: the old one is replaced by the new one
    if (CASES[id] !== id) { history.replaceState(history.state, '', '#' + CASES[id]); last = location.hash; }
    try { openCase = await loadCases(); } catch (e) { console.error('[case] did not load', e); html.classList.remove('case-first'); dispatchEvent(new CustomEvent('dp:cover', { detail: false })); $(CASES[id] === 'factory-link' ? 'mods' : CASES[id] === S.app.id ? 'work' : 'david-bot').scrollIntoView(); return; }
    if (decodeURIComponent(location.hash.slice(1)) === CASES[id]) openCase.openCase(CASES[id], { instant: first, from }); return;
  }
  if (openCase && openCase.isOpen()) return openCase.closeCase({ at: location.hash, land: () => land(id, first) });
  land(id, first);
}
function land(id, first) {
  let target = params.has('ask') && first && (!id || id === 'home') ? 'david-bot' : id, then = null;
  if (ALIAS[id]) { target = ALIAS[id][0]; then = ALIAS[id][1] ? () => window.dispatchEvent(new CustomEvent('dp:tab', { detail: ALIAS[id][1] })) : null; }
  else if (id === 'mods') then = () => window.dispatchEvent(new CustomEvent('dp:mod', { detail: 'factory-link' }));
  else if (modIds.has(id)) { target = 'mods'; then = () => window.dispatchEvent(new CustomEvent('dp:mod', { detail: id })); }
  then && then();
  if (!target || target === 'home') { if (!first) scrollTo({ top: 0 }); return; }
  const el = document.getElementById(target);
  // A reloaded page, or one come back to through history, is put back where it was by the browser: the address then only
  // chooses what is shown (which project, which tab), and does not pull the page to the top of a section again.
  const restored = first && /reload|back_forward/.test((performance.getEntriesByType('navigation')[0] || {}).type || '') && scrollY > 0;
  if (el && !restored) requestAnimationFrame(() => el.scrollIntoView({ behavior: first || reduce ? 'auto' : 'smooth', block: 'start' }));
  if (first && params.has('ask')) window.dispatchEvent(new CustomEvent('dp:ask'));
}
addEventListener('hashchange', () => route(false));
document.addEventListener('click', e => {
  const a = e.target.closest && e.target.closest('a[href^="#"]'); if (!a || e.defaultPrevented) return;
  if (a.getAttribute('href') === location.hash) { e.preventDefault(); route(false); }   // same address again: still go there
});
route(true);

/* ---------- the hero's text is the nearest layer: it shifts a little against the room as the cursor moves ---------- */
if (fine && !reduce) {
  const copy = document.querySelector('.hero .copy'); let tx = 0, ty = 0, x = 0, y = 0, q = 0;
  const step = () => { x += (tx - x) * .07; y += (ty - y) * .07; copy.style.translate = `${(-x * 4).toFixed(2)}px ${(-y * 2).toFixed(2)}px`; q = Math.abs(tx - x) + Math.abs(ty - y) > .003 ? requestAnimationFrame(step) : 0; };
  $('home').addEventListener('pointermove', e => { tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1; if (!q) q = requestAnimationFrame(step); }, { passive: true });
}
