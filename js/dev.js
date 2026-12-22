// Developer Mode: a tray along the bottom of the window, like the title block of a drawing, and measurements drawn over the
// page itself. It is fetched the first time someone opens it. It only shows what the page already knows about itself, every
// number in it is measured or counted by the page itself, and it changes nothing that cannot be put back.
import { SECTIONS, HONEST, NOTIMER, STILL, TITLE } from './dev-notes.js';
import { stageModule } from './labs.js';
import { describe as panoramaNow } from './sec-pc.js';
import { describe as machineNow } from './sec-mods.js';
import { describe as computerNow } from './sec-setup.js';
const html = document.documentElement, $ = id => document.getElementById(id);
const reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const num = n => Math.round(n).toLocaleString('en-US');
const ORDER = ['home', 'work', 'david-bot', 'mods', 'about', 'contact'];
const LAB = { work: 'panorama', 'david-bot': 'network', mods: 'machines', about: 'computer' };
// what is measured on the page in each section: [selector, name]
const MARKS = {
  home: [['.hero h1', 'Name', true]],
  work: [['#work .pc-show', 'Display'], ['#work .pc-copy', 'Text']],
  'david-bot': [['#chat', 'Chat'], ['.bot-copy', 'Text']],
  mods: [['#mods .mx-stage', 'Machine'], ['#mods .mx-list', 'Mods']],
  about: [['#setup .setup-lab', 'Computer'], ['#panel-experience', 'Experience']],
  contact: [['.contact-copy', 'Text']],
};
// points of the room that are named on the picture: [place in the scene, what it is, which way the label stands]
const POINTS = [
  [['D', -.62, 2.72, .2], 'D strand', [-1, -1]], [['P', 1.6, 1.3, .15], 'P strand', [1, -1]], [null, 'Cube, 27 blocks', [1, .5]],
  [[.2, 0, 1.25], 'Mirror image, drawn live', [-1, 1]], [[2.9, 2.6, -2.4], 'Concrete, light from Blender', [1, -1]],
];
const SLIDERS = [['key', 'Window', 0, 2], ['fill', 'Room', 0, 2.4], ['cube', 'Cube', 0, 2.4], ['gloss', 'Polish', 0, 1.8], ['air', 'Haze', 0, 3]];
const LAYERS = [[0, 'Everything'], [2, 'Window'], [3, 'Room'], [4, 'Shade']];

export function mountDev({ button, hero, go }) {
  let open = false, raf = 0, at = 'home', note = 0, wired = false, layer = 0, compare = false, pane = 'notes';
  const mine = { key: 1, fill: 1, cube: 1, gloss: 1, air: 1 };

  /* ---------- the tray ---------- */
  const tray = document.createElement('aside'); tray.className = 'dev'; tray.id = 'dev'; tray.setAttribute('aria-label', TITLE); tray.hidden = true;
  const seg = (name, list) => `<div class="dev-seg" role="group" aria-label="${name}">${list.map(([v, t], i) => `<button type="button" data-${name.toLowerCase()}="${v}" aria-pressed="${!i}">${t}</button>`).join('')}</div>`;
  tray.innerHTML = `<div class="dev-in">
<div class="dev-top"><b class="dev-t">${TITLE}</b><div class="dev-go" role="group" aria-label="Sections">${ORDER.map(k => `<button type="button" data-go="${k}">${esc(SECTIONS[k].name)}</button>`).join('')}</div>
<button type="button" class="dev-b" id="devReset">Reset</button><button type="button" class="dev-b" id="devClose">Close</button></div>
<div class="dev-panes" role="group" aria-label="Show">${[['notes', 'Notes'], ['controls', 'Controls'], ['numbers', 'Numbers']].map(([v, t], i) => `<button type="button" data-pane="${v}" aria-pressed="${!i}">${t}</button>`).join('')}</div>
<div class="dev-body">
<section class="dev-c" data-c="notes"><h2 id="devName"></h2><h3 id="devNote"></h3><p id="devText"></p><div class="dev-pager" id="devPager"><button type="button" class="dev-b" data-step="-1" aria-label="Previous note">${arrow(1)}</button><span id="devOf"></span><button type="button" class="dev-b" data-step="1" aria-label="Next note">${arrow()}</button></div></section>
<section class="dev-c" data-c="controls"><h3 class="vh">Controls</h3>
  <div class="dev-row"><span>Surface</span>${seg('Surface', [['0', 'Finished'], ['1', 'Wireframe']])}</div>
  <div class="dev-room"><div class="dev-row"><span>Light</span>${seg('Light', LAYERS)}</div>
  <div class="dev-sl">${SLIDERS.map(([k, t, a, b]) => `<label><span>${t}</span><input type="range" min="${a}" max="${b}" step=".02" value="1" data-k="${k}"><b aria-hidden="true">100%</b></label>`).join('')}<label><span>Turn</span><input type="range" min="-1" max="1" step=".02" value="0" id="devTurn"><b aria-hidden="true">0°</b></label></div>
  <button type="button" class="dev-b wide" id="devCmp" aria-pressed="false">Show the original light</button></div>
  <div class="dev-facts" id="devFacts"></div><p class="dev-still" id="devStill" hidden>${esc(STILL)}</p></section>
<section class="dev-c" data-c="numbers"><h3 class="vh">Numbers</h3><dl id="devNums"></dl><p class="dev-fine">${esc(HONEST)}</p></section>
</div></div>`;
  function arrow(back) { return `<svg viewBox="0 0 20 20" aria-hidden="true"><path d="${back ? 'M12.5 4.5 7 10l5.5 5.5' : 'M7.5 4.5 13 10l-5.5 5.5'}"/></svg>`; }
  document.querySelector('.top').after(tray);
  const ROWS = [['fps', 'Frames a second'], ['gap', 'Time per frame'], ['ms', 'Processor time'], ['gpu', 'Graphics card'], ['size', 'Picture'], ['dpr', 'Pixels per point'], ['calls', 'Draw calls'], ['tris', 'Triangles'], ['level', 'Quality'], ['refl', 'Reflection']];
  const nums = $('devNums') || tray.querySelector('#devNums'); nums.innerHTML = ROWS.map(([k, t]) => `<div><dt>${t}</dt><dd data-n="${k}">–</dd></div>`).join('');
  const cell = Object.fromEntries(ROWS.map(([k]) => [k, nums.querySelector(`[data-n=${k}]`)])), q = s => tray.querySelector(s);
  const put = (k, v) => { if (cell[k]._v !== v) { cell[k]._v = v; cell[k].textContent = v; } };

  /* ---------- the measurements over the page ---------- */
  const layerEl = document.createElement('div'); layerEl.className = 'dev-marks'; layerEl.setAttribute('aria-hidden', 'true'); layerEl.hidden = true;
  layerEl.innerHTML = '<i class="g h"></i><i class="g h"></i><i class="g v"></i><i class="g v"></i>' + '<div class="dm"><s></s><span></span></div>'.repeat(3) + `<svg>${POINTS.map(() => '<path/><circle r="2.6"/>').join('')}</svg>` + POINTS.map(p => `<b class="dp">${p[1]}</b>`).join('');
  document.body.append(layerEl);
  const guides = [...layerEl.querySelectorAll('.g')], boxes = [...layerEl.querySelectorAll('.dm')], paths = [...layerEl.querySelectorAll('path')], dots = [...layerEl.querySelectorAll('circle')], tagsEl = [...layerEl.querySelectorAll('.dp')];
  // the box around a heading's words, not around its whole line
  const e0 = m => document.querySelector(m[0]), range = document.createRange();
  const words = e => { range.selectNodeContents(e); let a = 1e9, b = -1e9, t = 1e9, u = -1e9; for (const r of range.getClientRects()) if (r.width && r.height) { if (r.width < e.clientWidth * .98) { a = Math.min(a, r.left); b = Math.max(b, r.right); t = Math.min(t, r.top); u = Math.max(u, r.bottom); } } return b < a ? e.getBoundingClientRect() : { left: a, right: b, top: t, bottom: u, width: b - a, height: u - t }; };
  const style = (e, k, v) => { if (e['_' + k] !== v) { e['_' + k] = v; e.style[k] = v; } };
  function marks() {
    const list = MARKS[at] || []; let main = null;
    boxes.forEach((b, i) => {
      const m = list[i], e = m && !(m[2] && document.querySelector('.hero .copy').offsetWidth && getComputedStyle(e0(m)).visibility === 'hidden') && document.querySelector(m[0]), r = e && (m[2] ? words(e) : e.getBoundingClientRect()), show = !!r && r.width > 0 && r.bottom > 70 && r.top < innerHeight; style(b, 'display', show ? 'block' : 'none'); if (!show) return;
      style(b, 'transform', `translate(${r.left.toFixed(1)}px,${r.top.toFixed(1)}px)`); style(b, 'width', r.width.toFixed(1) + 'px'); style(b, 'height', r.height.toFixed(1) + 'px');
      const t = `${m[1]}  ${num(r.width)} × ${num(r.height)}`; if (b._t !== t) { b._t = t; b.lastChild.textContent = t; } b.classList.toggle('low', r.top < 100); if (!i) main = r;
    });
    // the first part's edges are carried across the whole window, the way a drawing carries them
    const g = main ? [`translateY(${main.top.toFixed(1)}px)`, `translateY(${main.bottom.toFixed(1)}px)`, `translateX(${main.left.toFixed(1)}px)`, `translateX(${main.right.toFixed(1)}px)`] : []; guides.forEach((e, i) => { style(e, 'visibility', main ? 'visible' : 'hidden'); if (main) style(e, 'transform', g[i]); });
    const h = hero(), room = h && (at === 'home' || at === 'contact') ? $('scene').getBoundingClientRect() : null, small = innerWidth < 760;
    const cube = h && h.cubePlace ? h.cubePlace() : null, st = h && h.state();
    const P = room ? h.project(POINTS.map(p => p[0] ? p[0].length > 3 ? h.onStrand(p[0][0], p[0].slice(1)) : p[0] : cube || [0, 0, 0])) : null;
    POINTS.forEach((p, i) => {
      const x = P ? P[i][0] + room.left : 0, y = P ? P[i][1] + room.top : 0, on = !!P && !(small && (i === 3 || i === 4)) && !(i === 2 && st.fly > .05) && x > 20 && x < innerWidth - 20 && y > 80 && y < innerHeight - tray.offsetHeight + 10 && (st.mode === 'finale') === (at === 'contact') && !(at === 'contact' && i === 4);
      style(tagsEl[i], 'display', on ? 'block' : 'none'); style(paths[i], 'display', on ? '' : 'none'); style(dots[i], 'display', on ? '' : 'none'); if (!on) return;
      const k = small ? .5 : 1, w = tagsEl[i]._w || (tagsEl[i]._w = tagsEl[i].offsetWidth); let sx = p[2][0], ex = x + 46 * k * sx, ey = y + 40 * k * p[2][1], lx = ex + sx * 26 * k; if (sx > 0 && lx + w > innerWidth - 12) { sx = -1; ex = x - 46 * k; lx = ex - 26 * k; } if (sx < 0 && lx - w < 12) { sx = 1; ex = x + 46 * k; lx = ex + 26 * k; }
      paths[i].setAttribute('d', `M${x.toFixed(1)} ${y.toFixed(1)}L${ex.toFixed(1)} ${ey.toFixed(1)}H${lx.toFixed(1)}`); dots[i].setAttribute('cx', x.toFixed(1)); dots[i].setAttribute('cy', y.toFixed(1));
      style(tagsEl[i], 'transform', `translate(${(sx > 0 ? lx + 8 : lx - 8 - w).toFixed(1)}px,${(ey - 11).toFixed(1)}px)`);
    });
  }

  /* ---------- numbers ---------- */
  let stage = null; const gaps = []; let last = 0, wrote = 0;
  const withStage = f => { const p = stageModule(); if (p) p.then(m => { stage = m; f && f(m); }, () => {}); };
  const fine = t => { const e = q('.dev-fine'); t = t || HONEST; if (e.textContent !== t) e.textContent = t; };
  function numbers(now) {
    if (now - wrote < 400) return; wrote = now;
    const pace = on => { if (!on) { gaps.length = 0; put('fps', 'At rest'); put('gap', 'At rest'); return; } if (gaps.length < 20) return; const g = gaps.slice().sort((a, b) => a - b)[gaps.length >> 1], mean = gaps.reduce((a, b) => a + b) / gaps.length; put('fps', String(Math.round(1000 / mean))); put('gap', g.toFixed(1) + ' ms'); };
    const h = hero(), lab = LAB[at];
    if (!lab) {
      if (!h) { for (const k in cell) put(k, '–'); fine('This device is showing a finished picture, so nothing is being drawn.'); return; } fine();
      const i = h.info(); pace(i.drawing); put('ms', i.drawing ? i.ms.toFixed(1) + ' ms' : 'At rest'); put('gpu', i.gpu >= 0 ? i.gpu.toFixed(1) + ' ms' : '–'); put('size', `${num(i.canvas[0])} × ${num(i.canvas[1])}`); put('dpr', String(+i.dpr.toFixed(2))); put('calls', num(i.calls)); put('tris', num(i.triangles)); { const e = cell.tris.previousElementSibling; if (e.textContent !== 'Triangles') e.textContent = 'Triangles'; } put('level', `Level ${i.level + 1} of 5`); put('refl', i.mirror ? `${num(i.mirror[0])} × ${num(i.mirror[1])}` : 'Off');
      fine(i.gpu >= 0 ? '' : NOTIMER); return;
    }
    if (!stage) { withStage(); }
    const all = stage && stage.stats(), s = all && all.scenes.find(x => x.name === lab);
    if (!s) { for (const k in cell) put(k, '–'); fine(html.classList.contains('nogl') || $(at).querySelector('.lab-off') ? 'This 3D picture is not running on this device.' : 'This 3D picture has not loaded yet.'); return; } fine(s.gpu >= 0 ? '' : NOTIMER);
    pace(s.busy); put('ms', s.busy ? s.ms.toFixed(1) + ' ms' : 'At rest'); put('gpu', s.gpu >= 0 ? s.gpu.toFixed(1) + ' ms' : '–'); put('size', `${num(s.w)} × ${num(s.h)}`); put('dpr', String(+s.dpr.toFixed(2))); put('calls', num(s.calls)); { const lines = s.lines > s.triangles; put('tris', num(lines ? s.lines : s.triangles)); const t = lines ? 'Lines' : 'Triangles', e = cell.tris.previousElementSibling; if (e.textContent !== t) e.textContent = t; } put('level', `Level ${s.level + 1} of 4`); put('refl', s.mirror ? `${num(s.mirror[0])} × ${num(s.mirror[1])}` : 'None here');
  }
  function loop(now) { raf = 0; if (!open) return; if (last) { gaps.push(now - last); if (gaps.length > 120) gaps.shift(); } last = now; follow(); marks(); numbers(now); if (NOW[at] && now - factsAt > 200) { factsAt = now; facts(); } raf = requestAnimationFrame(loop); }

  document.addEventListener('visibilitychange', () => { last = 0; gaps.length = 0; });      // time spent on another tab is not a slow frame

  /* ---------- what the tray says depends on where the page is ---------- */
  function follow() {
    const mid = (innerHeight - tray.offsetHeight) * .55 + 40; let k = 'home'; for (const id of ORDER) { const e = $(id); if (e && e.getBoundingClientRect().top <= mid) k = id; }
    if (k !== at) { at = k; note = 0; section(); }
  }
  let scores = null, factsAt = 0;
  addEventListener('dp:bot', e => { scores = e.detail; if (open && at === 'david-bot') facts(); });
  // what each demonstration says about itself, in words a visitor can read
  const NOW = {
    work() { const d = panoramaNow(); return { head: `The sample at ${d.time}`, rows: [['Processor in use', d.total.toFixed(1) + '%'], ['Moments', num(d.moments)], ['Seconds between them', num(d.step)], ['Columns drawn', num(d.columns)]], bars: d.groups.map(g => [g.name, g.v]), unit: '%' }; },
    mods() { const d = machineNow(); return { head: d.project, rows: [['Control', d.control], ['Value', typeof d.value === 'number' ? num(d.value) : d.value]], note: d.note }; },
    about() { const d = computerNow(); return d.parts.length ? { head: 'Triangles in each part', rows: [], bars: d.parts.map(p => [p.name, p.triangles]).sort((a, b) => b[1] - a[1]), unit: '', foot: [['Whole model', num(d.triangles)], ['Apart', Math.round(d.apart * 100) + '%']] } : null; },
  };
  const describe = () => { try { return NOW[at] ? NOW[at]() : null; } catch (e) { return null; } };
  function facts() {
    const box = q('#devFacts'), d = LAB[at] && describe(); let out = '';
    if (at === 'david-bot') out = scores && scores.list && scores.list.length ? `<h4>${scores.live ? 'Scores for what you are typing' : 'Scores for the last question'}</h4><ol>${scores.list.slice(0, 4).map(r => `<li><span>${esc(r.q)}</span><b>${r.s}</b><i style="--v:${(r.s / Math.max(...scores.list.slice(0, 4).map(x => x.s))).toFixed(3)}"></i></li>`).join('')}</ol>` : scores && !scores.list.length && scores.live ? '<p>Nothing matches those words yet.</p>' : '<p>Type a question and its scores show here as you type.</p>';
    else if (d) { const dl = l => l && l.length ? `<dl>${l.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>` : '', top = d.bars ? Math.max(...d.bars.map(b => b[1]), 1) : 1;
      out = `<h4>${esc(d.head)}</h4>${dl(d.foot)}${dl(d.rows)}${d.bars ? `<ol class="two">${d.bars.map(([k, v]) => `<li><span>${esc(k)}</span><b>${d.unit === '%' ? v.toFixed(1) : num(v)}${d.unit}</b><i style="--v:${(v / top).toFixed(3)}"></i></li>`).join('')}</ol>` : ''}${d.note ? `<p>${esc(d.note[0].toUpperCase() + d.note.slice(1))}</p>` : ''}`; }
    if (box._h !== out) { box._h = out; box.innerHTML = out; }
  }
  function section() {
    const s = SECTIONS[at], n = s.notes[note];
    q('#devName').textContent = s.name; q('#devNote').textContent = n[0]; q('#devText').textContent = n[1].replace(/\{(\w+)\}/g, (m, k) => k === 'blocks' ? SITE.bot.answers.length : '');
    q('#devPager').hidden = s.notes.length < 2; q('#devOf').textContent = `${note + 1} of ${s.notes.length}`;
    for (const b of tray.querySelectorAll('[data-go]')) { const on = b.dataset.go === at; b.toggleAttribute('aria-current', on); if (on) { b.setAttribute('aria-current', 'true'); const p = b.parentElement; if (p.scrollWidth > p.clientWidth) p.scrollTo({ left: b.offsetLeft - p.clientWidth / 2 + b.offsetWidth / 2, behavior: reduce ? 'auto' : 'smooth' }); } }
    const room = !LAB[at], h = hero(); q('.dev-room').hidden = !room || !h; q('#devStill').hidden = !room || !!h; tray.classList.toggle('no-room', !room);
    withStage(() => facts()); facts();
  }

  /* ---------- controls ---------- */
  const press = (attr, v) => { for (const b of tray.querySelectorAll(`[data-${attr}]`)) b.setAttribute('aria-pressed', b.dataset[attr] === String(v)); };
  const wire = on => { wired = on; press('surface', on ? 1 : 0); const h = hero(); h && h.wire(on); withStage(m => m.wire(on)); };
  document.addEventListener('lab:ready', () => { if (open && wired) withStage(m => m.wire(true)); if (open) section(); }, true);   // an exhibit that arrives later joins in
  const light = n => { layer = n; press('light', n); const h = hero(); h && h.layer(n); };
  const show = () => { const h = hero(); for (const [k] of SLIDERS) { h && h.adjust(k, compare ? 1 : mine[k]); const i = q(`[data-k=${k}]`); i.value = mine[k]; i.nextElementSibling.textContent = Math.round(mine[k] * 100) + '%'; i.setAttribute('aria-valuetext', Math.round(mine[k] * 100) + '%'); i.style.setProperty('--p', ((mine[k] - i.min) / (i.max - i.min) * 100).toFixed(1) + '%'); } q('#devCmp').setAttribute('aria-pressed', compare); q('#devCmp').textContent = compare ? 'Back to your light' : 'Show the original light'; };
  const turn = v => { const i = q('#devTurn'), h = hero(); i.value = v; i.style.setProperty('--p', ((+v + 1) * 50).toFixed(1) + '%'); const deg = h ? h.turn(+v) : 0; i.nextElementSibling.textContent = deg + '°'; i.setAttribute('aria-valuetext', deg + ' degrees'); };
  const reset = () => { compare = false; for (const k in mine) mine[k] = 1; show(); wire(false); light(0); turn(0); const h = hero(); h && h.night(0); };
  const setPane = p => { pane = p; press('pane', p); tray.dataset.pane = p; };
  tray.addEventListener('input', e => { const k = e.target.dataset.k; if (k) { mine[k] = +e.target.value; compare = false; show(); } else if (e.target.id === 'devTurn') turn(e.target.value); });
  tray.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
    if (d.go) visit(d.go); else if (d.pane) setPane(d.pane); else if (d.surface) wire(d.surface === '1'); else if (d.light) light(+d.light);
    else if (d.step) { const n = SECTIONS[at].notes.length; note = (note + +d.step + n) % n; section(); }
    else if (b.id === 'devCmp') { compare = !compare; show(); } else if (b.id === 'devReset') reset(); else if (b.id === 'devClose') set(false);
  });
  tray.addEventListener('keydown', e => { if (e.key === 'Escape') { e.stopPropagation(); set(false); } });

  // The tray covers the lower part of the window, so a section is brought to where its picture can be seen above it
  const AIM = { work: '#work .pc-time', mods: '#mods .mx-slot', about: '#setup .setup-lab' };
  function visit(k) {
    const e = AIM[k] && document.querySelector(AIM[k]), r = e && e.getBoundingClientRect(); if (!r || !r.height) return go(k);
    const head = document.querySelector('.top').offsetHeight, end = innerHeight - tray.offsetHeight, free = end - head;
    scrollTo({ top: scrollY + (r.height <= free ? r.bottom - end + Math.min(18, (free - r.height) / 2) : r.top + r.height / 2 - head - free / 2), behavior: reduce ? 'auto' : 'smooth' });
  }

  let hideT = 0;
  function set(on, focus = true) {
    if (on === open) return; open = on; clearTimeout(hideT); button.setAttribute('aria-expanded', on);
    if (on) {
      tray.hidden = layerEl.hidden = false; at = ''; setPane(pane); show(); turn(0); withStage(); void tray.offsetHeight; html.classList.add('dev-on'); size(); last = 0; gaps.length = 0; follow(); raf = requestAnimationFrame(loop);
      if (focus) q('#devClose').focus({ preventScroll: true });
    } else { cancelAnimationFrame(raf); raf = 0; reset(); room(); html.classList.remove('dev-on'); if (tray.contains(document.activeElement)) button.focus({ preventScroll: true }); hideT = setTimeout(() => { tray.hidden = layerEl.hidden = true; }, reduce ? 0 : 420); }
  }
  // the sculpture moves into the part of the window the tray leaves free
  const room = () => { const h = hero(); if (!h || !h.inset) return; if (!open) return h.inset(null); const c = $('scene').parentElement, w = c.clientWidth, end = h.state().mode === 'finale', tall = end ? innerWidth < 900 : matchMedia('(max-aspect-ratio:23/20)').matches; if (end && tall) return h.inset(null); const t = document.querySelector(end ? '.contact-copy' : '.hero .proof').getBoundingClientRect().right; h.inset(tall ? [18, 84, w - 18, innerHeight - tray.offsetHeight - 14] : [t + 40, 92, w - Math.max(40, w * .06), innerHeight - tray.offsetHeight - 22]); };
  addEventListener('resize', () => open && requestAnimationFrame(room)); addEventListener('dp:stage', () => open && room());
  const size = () => { html.style.setProperty('--dev-h', tray.offsetHeight + 'px'); room(); }; new ResizeObserver(() => open && size()).observe(tray);
  return { toggle() { set(!open); }, set, get open() { return open; } };
}
