/* The case studies ("How it was made"): opening, closing, moving from one to the next, and what the pages share.
   The words are in content-cases.js, each project's page in its own file here, and the look in css/case.css.
   A case opens over the homepage, which stays where it was. Each one has an address, so Back, Forward and a refresh work. */
import { S, $, esc, reduce, players, zoomed } from '../ui.js';
import { CASES } from '../../content-cases.js';
import * as panorama from './panorama.js';
import * as factory from './factory.js';
import * as bot from './bot.js';
import { NEXT, picture } from './parts.js';

const PAGES = { panorama, 'factory-link': factory, 'david-bot-project': bot };
const ORDER = ['panorama', 'factory-link', 'david-bot-project'], step = (id, n) => ORDER[(ORDER.indexOf(id) + n + ORDER.length) % ORDER.length];
// where the project lives on the homepage, for anyone who came straight to its case study
const HOME = { panorama: 'work', 'factory-link': 'mods', 'david-bot-project': 'david-bot' };

const sheet = $('sheet'), body = $('sheetBody'), bar = sheet.querySelector('.sheet-bar'), where = $('sheetAt'), line = $('sheetRead');
const behind = () => [$('main'), $('top'), document.querySelector('.foot'), document.querySelector('.skip'), $('dev')].filter(Boolean);
let open = null, opener = null, page = null, homeY = 0, homeAt = null;
let deep = 0;               // how many steps back the homepage is; 0 when the visitor came straight to a case
const kept = new Map();      // how far each case had been read, for Back and Forward
try { const k = JSON.parse(sessionStorage.getItem('dp-case')); if (k) kept.set(k.id, k.y); } catch (e) {}
addEventListener('pagehide', () => { try { open ? sessionStorage.setItem('dp-case', JSON.stringify({ id: open, y: sheet.scrollTop })) : sessionStorage.removeItem('dp-case'); } catch (e) {} });

/* ---------- the shared frame ---------- */
function build(id) {
  const C = CASES[id], n = step(id, 1), p = step(id, -1), N = NEXT[n];
  return `<article class="case case-${id}" data-case="${id}">
<div class="world" aria-hidden="true"><div class="world-in">${PAGES[id].world.map(w => picture(w, `class="w" data-w="${w}"${w === PAGES[id].world[0] ? ' fetchpriority="high"' : ''}`)).join('')}<i class="veil"></i></div></div>
${PAGES[id].html(C, S).replace(/ersion 1\.0/g, "ersion\u00a01.0")}
<nav class="onward" aria-label="More projects">
  <a class="next" href="#${n}" data-next="${n}">
    <span class="next-pic" aria-hidden="true">${picture(N.rest, 'class="a" loading="lazy"')}${picture(N.lit, 'class="b" loading="lazy"')}</span>
    <span class="wrap"><span class="next-in"><small>Next project</small><b class="next-title">${esc(CASES[n].title)}</b><span class="next-line">${esc(CASES[n].next)}</span></span><i class="go" aria-hidden="true"><svg viewBox="0 0 40 40"><path d="M7 20h25M21.5 9.5 32 20 21.5 30.5"/></svg></i></span>
  </a>
  <div class="wrap other"><a class="link" href="#${p}"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M17 10H4M9 4.5 3.5 10 9 15.5"/></svg><span>Previous project: ${esc(CASES[p].title)}</span></a><a class="link quiet" href="#${HOME[id]}" data-home><span>Back to the homepage</span></a></div>
</nav></article>`;
}

/* ---------- scrolling: the place behind the page, the bar, and whatever a chapter shows ---------- */
const ease = t => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };
function read() {
  if (!page) return; const vh = sheet.clientHeight, y = sheet.scrollTop, { layers, veil, parts } = page; let now = null, name = '';
  for (const p of parts) {
    const r = p.el.getBoundingClientRect(), w = now ? ease((vh * .92 - r.top) / (vh * .62)) : 1; if (r.top < vh * .5) name = p.name || name;
    now = now ? { on: layers.map((_, i) => now.on[i] + ((p.world === i ? 1 : 0) - now.on[i]) * w), veil: now.veil + (p.veil - now.veil) * w } : { on: layers.map((_, i) => p.world === i ? 1 : 0), veil: p.veil };
    if (p.follow && r.top < vh && r.bottom > 0) p.follow(Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - vh))), Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height))));
  }
  // each layer lies over the ones before it, so only its share of what is still visible matters
  let left = 1; for (let i = layers.length; i--;) { const v = i ? Math.min(1, now.on[i] / Math.max(.0001, left)) : 1; left *= 1 - v; const s = v.toFixed(3); if (layers[i]._v !== s) { layers[i]._v = s; layers[i].style.opacity = s; layers[i].style.visibility = v > .002 ? '' : 'hidden'; } }
  const s = now.veil.toFixed(3); if (veil._v !== s) { veil._v = s; veil.style.opacity = s; }
  bar.classList.toggle('solid', y > vh * .5); const t = name ? `<span>${CASES[open].title}</span><i></i>${esc(name)}` : ''; if (where._t !== t) { where._t = t; if (t) where.innerHTML = t; where.classList.toggle('on', !!t); }
  line.style.transform = `scaleX(${Math.min(1, y / Math.max(1, sheet.scrollHeight - vh)).toFixed(4)})`;
}
let queued = false; const ask = () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; read(); }); } };
sheet.addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask);

function fill(id, y) {
  if (page) page.off(); body.innerHTML = build(id); sheet.dataset.case = id; open = id; document.title = `${CASES[id].title}, ${S.name}`; where._t = ''; where.classList.remove('on');
  const root = body.firstElementChild, worlds = PAGES[id].world, stop = new AbortController(), layers = [...root.querySelectorAll('.world .w')];
  page = { layers, veil: root.querySelector('.veil'), parts: [...root.querySelectorAll('[data-veil]')].map(el => ({ el, name: el.dataset.name, world: Math.max(0, worlds.indexOf(el.dataset.world)), veil: +el.dataset.veil })), off: () => { stop.abort(); io.disconnect(); page.done && page.done(); } };
  const follow = (el, f) => { const p = page.parts.find(p => p.el === el); if (p) p.follow = f; };
  // things that arrive: only the first time they are seen, and never held back from someone who has asked for less motion
  const io = new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }, { root: sheet, rootMargin: '0px 0px -10% 0px' });
  for (const e of root.querySelectorAll('.rise,.unveil')) io.observe(e);
  players(root); page.done = PAGES[id].mount(root, { C: CASES[id], S, follow, sheet, reduce, signal: stop.signal, ask });
  const h = root.querySelector('h1'); h.id = 'sheetTitle'; h.tabIndex = -1; sheet.scrollTop = y || 0; read(); h.focus({ preventScroll: true });
}

/* ---------- moving between them ----------
   A transition carries what both sides have in common: Panorama's display from the homepage into its case, or the next
   project's picture and title from the foot of one case to the opening of the next. Where the browser can't do that, or the
   visitor has asked for less motion, the pages simply change. */
const named = (el, n) => { if (el) el.style.viewTransitionName = n; return el; };
const seen = el => { if (!el) return false; const r = el.getBoundingClientRect(); return r.width > 0 && r.bottom > 60 && r.top < innerHeight - 40; };
async function change(kind, before, after, swap) {
  if (reduce || !document.startViewTransition || document.hidden) { swap(); return; }
  const was = before(); for (const [el, n] of was) named(el, n); document.documentElement.dataset.move = kind;
  const t = document.startViewTransition(() => { for (const [el] of was) named(el, ''); swap(); t.now = after(); for (const [el, n] of t.now) named(el, n); });
  try { await t.finished; } catch (e) { /* a second click skipped it: the page is already right */ }
  for (const [el] of t.now || []) named(el, ''); if (document.documentElement.dataset.move === kind) delete document.documentElement.dataset.move;
}
const homeShot = () => document.querySelector('.pc-show:not([data-view=tour]):not([data-view=setup]) .d-shot[data-shot=dashboard] img');
const ready = (id, ms) => { const src = matchMedia('(max-aspect-ratio:3/4)').matches ? `img/world/${PAGES[id].world[0]}-phone.webp` : `img/world/${PAGES[id].world[0]}.webp`, i = new Image(); i.src = src; return Promise.race([i.decode().catch(() => {}), new Promise(ok => setTimeout(ok, ms))]); };

/** o.instant: the page is only now loading, so it opens on this case. o.from: the address of the homepage it was opened from. */
export async function openCase(id, o = {}) {
  if (id === open) return; const st = history.state, old = st && st.deep !== undefined;
  deep = old ? st.deep : o.instant ? 0 : open ? deep && deep + 1 : 1; if (!old) history.replaceState({ deep }, '');
  const back = old ? kept.get(id) : 0;
  if (open) {   // from one case to another
    kept.set(open, sheet.scrollTop); const link = body.querySelector(`.next[data-next="${id}"]`), carry = !old && seen(link); await ready(id, 700);
    const pair = r => [[r.querySelector('.world-in'), 'case-world'], [r.querySelector('.opening'), 'case-words'], [r.querySelector('.open-title'), 'case-title'], [bar, 'case-bar']];
    return change(carry ? 'onward' : 'swap', () => carry ? [[link.querySelector('.next-pic'), 'case-world'], [link.querySelector('.next-title'), 'case-title']] : [], () => carry ? pair(body) : [], () => fill(id, back));
  }
  opener = document.activeElement; homeAt = o.instant ? null : o.from; homeY = scrollY; const show = () => {
    sheet.hidden = false; sheet.classList.add('open'); document.body.classList.add('sheet-on'); for (const r of behind()) r.inert = true; fill(id, back); dispatchEvent(new CustomEvent('dp:cover', { detail: true }));
  };
  if (o.instant) { show(); document.documentElement.classList.remove('case-first'); return; }
  await ready(id, 500); const shot = id === 'panorama' && seen(homeShot());
  return change('into', () => shot ? [[homeShot(), 'case-shot']] : [], () => shot ? [[body.querySelector('.open-shot .zoomable'), 'case-shot']] : [], show);
}
/** o.at: the address now. o.land: takes the homepage to it, unless the visitor is only going back to where they were. */
export async function closeCase(o = {}) {
  if (!open) return; const id = open; kept.set(id, sheet.scrollTop); const shot = id === 'panorama' && seen(body.querySelector('.open-shot .zoomable'));
  const hide = () => {
    sheet.classList.remove('open'); sheet.hidden = true; document.body.classList.remove('sheet-on'); for (const r of behind()) r.inert = false; if (page) page.off(); page = null; open = null; body.innerHTML = ''; document.title = S.name; document.documentElement.classList.remove('case-first');
    dispatchEvent(new CustomEvent('dp:cover', { detail: false })); if (homeAt !== null && homeAt === o.at) scrollTo({ top: homeY, behavior: 'instant' }); else if (o.land) o.land();
    if (opener && opener.isConnected && opener !== document.body) opener.focus({ preventScroll: true }); opener = null;
  };
  await change('out', () => shot ? [[body.querySelector('.open-shot .zoomable'), 'case-shot']] : [], () => shot && seen(homeShot()) ? [[homeShot(), 'case-shot']] : [], hide);
}
export const isOpen = () => open;

/* ---------- leaving ---------- */
const leave = () => { if (!open) return; if (deep) history.go(-deep); else location.hash = '#' + HOME[open]; };
$('sheetBack').addEventListener('click', leave);
body.addEventListener('click', e => { const a = e.target.closest && e.target.closest('a[data-home]'); if (a) { e.preventDefault(); leave(); } });
addEventListener('keydown', e => { if (e.key === 'Escape' && open && !zoomed()) leave(); });
