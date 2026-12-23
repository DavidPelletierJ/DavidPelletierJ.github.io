import { S, esc, reduce, fine, I, file, h2, tabs, enlarge } from './ui.js';
import { lab } from './labs.js';

/* ---------- Panorama: the showcase ----------
   The display holds the app's own screenshots and nothing else. The range in front of it is an illustration: six minutes of
   made-up readings that tell the same story as the sample readings in the screenshot (74.6% at 6:40:28 PM, settled at 19.5%).
   All of the words, the readings and the views are here; js/lab/panorama.js draws the place they stand in. */
export const PEAK = 30, COLS = 48;
const STEP = 8, PEAK_AT = 18 * 3600 + 40 * 60 + 28;      // a column is 8 seconds
// the app groups, back to front: [name, helpers, what it always uses, humps of [when, rise, fall, how much]]
export const GROUPS = [
  ['Video export', 3, .5, [[30, 3.1, 2.1, 42], [12, 2.6, 2.6, 9]]],
  ['Web browser', 14, 6.4, [[10, 2.4, 3, 12], [29, 5, 4, 6], [41, 2, 2.4, 6]]],
  ['Game launcher', 5, 1.1, [[24, 2.2, 3.4, 11], [4, 1.6, 2, 5]]],
  ['Cloud backup', 1, .8, [[33, 1.8, 2.8, 9], [18, 2, 2, 5]]],
  ['Windows services', 0, 3.4, [[30, 4, 4, 4.4], [15, 2, 3, 2]]],
  ['Chat app', 6, 1.3, [[6, 1.4, 2, 4], [37, 1.2, 1.6, 4]]],
];
export const series = GROUPS.map(([, , base, humps], g) => Array.from({ length: COLS }, (_, c) => Math.round(10 * (base * (1 + .18 * Math.sin(c * 1.7 + g * 2.1)) + humps.reduce((n, [at, up, down, v]) => n + v * Math.exp(-(((c - at) / (c < at ? up : down)) ** 2)), 0))) / 10));
export const total = c => Math.round(10 * series.reduce((n, g) => n + g[c], 0)) / 10;
series[0][PEAK] = Math.round(10 * (series[0][PEAK] + 74.6 - total(PEAK))) / 10; series[1][COLS - 1] = Math.round(10 * (series[1][COLS - 1] + 19.5 - total(COLS - 1))) / 10;
export const clock = (c, sec = true) => { const t = PEAK_AT + (c - PEAK) * STEP, h = t / 3600 | 0, m = t / 60 % 60 | 0, p = n => String(n).padStart(2, '0'); return `${(h + 11) % 12 + 1}:${p(m)}${sec ? ':' + p(t % 60) : ''}${sec ? ' PM' : ''}`; };
export const pct = n => n.toFixed(1) + '%';
export const leaders = c => GROUPS.map(([name, helpers], g) => ({ name, helpers, v: series[g][c] })).sort((a, b) => b.v - a.v);
export const helpers = n => n ? ` with ${n} helper${n === 1 ? '' : 's'}` : '';
let at = PEAK, view = 'dashboard';

/** For Developer Mode: what the range is showing at this moment. */
export function describe() { return { columns: COLS * GROUPS.length * 2, moments: COLS, step: STEP, time: clock(at), total: total(at), view, groups: leaders(at) }; }

export function pc(el) {
  const P = S.app, R = P.release, V = P.views;
  // the parts of the real screenshot a view points at, in the screenshot's own pixels
  const hole = (x, y, w, h, r) => `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1-${r} ${r}h-${w - 2 * r}a${r} ${r} 0 0 1-${r}-${r}v-${h - 2 * r}a${r} ${r} 0 0 1 ${r}-${r}z`;
  const spots = { activity: [[227, 320, 197, 107, 11], [14, 453, 192, 81, 9], [227, 437, 403, 95, 11]], scout: [[227, 151, 817, 159, 15]] };
  const mask = k => `<svg class="d-spot" data-for="${k}" viewBox="0 0 1070 720" preserveAspectRatio="none" aria-hidden="true"><path fill-rule="evenodd" d="M0 0H1070V720H0z${spots[k].map(a => hole(...a)).join('')}"/><path class="ring" d="${spots[k].map(a => hole(...a)).join('')}"/></svg>`;
  const shot = (k, cls) => { const s = P.shots[k]; return `<button type="button" class="zoomable d-shot ${cls}" data-shot="${k}" data-caption="${esc(s.caption)}" aria-label="Enlarge: ${esc(s.caption)}"${k === 'dashboard' ? '' : ' hidden'}><img src="${esc(s.src)}" alt="${esc(s.alt)}" width="${s.w}" height="${s.h}" loading="lazy" decoding="async">${k === 'dashboard' ? mask('activity') + mask('scout') : ''}</button>`; };
  el.innerHTML = `<div class="pc-show"><i class="pc-sky" aria-hidden="true"></i><div class="wrap pc-grid">
<div class="pc-copy">
  ${h2('pcTitle', P.title)}
  <p class="pc-sub">${esc(P.sub)}</p>
  <p class="lede">${esc(P.text)}</p>
  <div class="actions">${file(R.download, 'Download for Windows', 'btn')}<a class="btn${R.download ? ' ghost' : ''}" href="#${esc(P.id)}" data-magnetic><span>Explore Panorama</span>${I.arrow}</a>${R.download ? '' : '<button type="button" class="btn ghost" data-dash>View the dashboard</button>'}</div>
  <p class="note pc-status"><i aria-hidden="true"></i><span><b>${esc(R.status)}.</b> ${esc(R.note).replace("64-bit Windows", "<span class=\"nb\">64-bit</span> Windows")}</span></p>
</div>
<div class="pc-room lab" id="pcRoom"><div class="pc-tip" aria-hidden="true"><b></b><span></span></div></div>
<div class="pc-app" id="pcPanel" role="tabpanel" aria-labelledby="pcTab0">${shot('dashboard', 'full')}${shot('tour', 'set')}${shot('setup', 'set tall')}</div>
<div class="pc-time">
  <div class="pc-ticks" aria-hidden="true">${[37, 38, 39, 40, 41, 42].map(m => `<i style="left:${(((18 * 3600 + m * 60 - PEAK_AT) / STEP + PEAK + .5) / COLS * 100).toFixed(2)}%">6:${m}</i>`).join('')}<b style="left:${((PEAK + .5) / COLS * 100).toFixed(2)}%"></b></div>
  <input type="range" id="pcTime" min="0" max="${COLS - 1}" value="${PEAK}" step="1" aria-label="Move through six minutes of sample readings">
</div>
<div class="pc-views">
  <div class="pc-rail" role="tablist" aria-label="Views of ${esc(P.title)}">${V.map((v, i) => `<button type="button" role="tab" id="pcTab${i}" aria-controls="pcPanel" aria-selected="${!i}" tabindex="${i ? -1 : 0}">${esc(v.name)}</button>`).join('')}</div>
  <p class="pc-cap" aria-live="polite"></p>
</div>
<button type="button" class="pc-perch" tabindex="-1" aria-hidden="true"><img src="${esc(P.owl)}" alt="" width="768" height="768" loading="lazy"></button>
<div class="pc-read" aria-hidden="true"><p class="t"><b></b><span></span></p><ul>${[0, 1, 2].map(() => '<li><span></span><b></b><i><i></i></i></li>').join('')}</ul></div>
</div></div>`;
  const $ = s => el.querySelector(s), $$ = s => [...el.querySelectorAll(s)];
  const show = $('.pc-show'), room = $('.pc-room'), app = $('.pc-app'), tip = $('.pc-tip'), cap = $('.pc-cap'), read = $('.pc-read'), time = $('.pc-time'), range = $('#pcTime'), perch = $('.pc-perch'), shots = $$('.d-shot');
  el.style.setProperty('--tint', '#80EFDC'); let api = null;

  /* ---------- the moment ---------- */
  const rows = $$('.pc-read li').map(li => ({ n: li.querySelector('span'), v: li.querySelector('b'), bar: li.querySelector('i i') }));
  function moment(c, say = true) {
    at = c; range.value = c; const top = leaders(c), now = `${clock(c)}, ${pct(total(c))} of the processor in use`;
    read.querySelector('.t b').textContent = pct(total(c)); read.querySelector('.t span').textContent = clock(c) + (c === PEAK ? ', the recorded peak' : '');
    rows.forEach((r, i) => { r.n.textContent = top[i].name + helpers(top[i].helpers); r.v.textContent = pct(top[i].v); r.bar.style.transform = `scaleX(${(top[i].v / 50).toFixed(3)})`; });
    range.setAttribute('aria-valuetext', `${now}. ${top.slice(0, 3).map(t => `${t.name}${helpers(t.helpers)} ${pct(t.v)}`).join(', ')}.`); time.style.setProperty('--at', ((c + .5) / COLS * 100).toFixed(2) + '%');
    if (api && say) api.head(view === 'activity' ? c : null);
  }
  range.addEventListener('input', () => { if (view !== 'activity') pick('activity'); moment(+range.value); });

  /* ---------- the views ---------- */
  const set = tabs($('.pc-rail'), i => go(V[i].key));
  const pick = k => { const i = V.findIndex(v => v.key === k); $$('.pc-rail [role=tab]').forEach((t, n) => { t.setAttribute('aria-selected', n === i); t.tabIndex = n === i ? 0 : -1; }); go(k); };
  function go(k) {
    if (k === view) return; view = k; const i = V.findIndex(v => v.key === k), s = V[i].shot;
    show.dataset.view = k; for (const b of shots) b.hidden = b.dataset.shot !== s; app.setAttribute('aria-labelledby', 'pcTab' + i); read.setAttribute('aria-hidden', k !== 'activity'); cap.textContent = V[i].text; clear(); face();
    if (api) { api.view(k); api.head(k === 'activity' ? at : null); }
  }
  // Scout stands on the shore at a height of its own, but never so high that it covers the caption, however long that is
  const words = document.createRange(); function clear() { words.selectNodeContents(cap); show.style.setProperty('--low', Math.ceil(words.getBoundingClientRect().bottom - show.getBoundingClientRect().top + 14) + 'px'); }
  new ResizeObserver(clear).observe(show.querySelector('.pc-grid')); document.fonts && document.fonts.ready.then(clear);
  show.dataset.view = view; cap.textContent = V[0].text; clear(); moment(PEAK);
  perch.addEventListener('click', () => pick('scout'));
  const dash = $('[data-dash]'); if (dash) dash.addEventListener('click', () => { const s = P.shots.dashboard; enlarge(s.src, s.alt, s.caption); });

  /* ---------- the display turns to whoever is using it ---------- */
  let near = false, inside = false; const face = () => api && api.turn(near || inside || view !== 'dashboard' ? 1 : 0);
  show.addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; const r = app.getBoundingClientRect(), v = e.clientX > r.left - 40 && e.clientX < r.right + 40 && e.clientY > r.top - 40 && e.clientY < r.bottom + 4; if (v !== near) { near = v; face(); } }, { passive: true });
  show.addEventListener('pointerleave', () => { if (near) { near = false; face(); } });
  app.addEventListener('focusin', () => { inside = true; face(); }); app.addEventListener('focusout', e => { inside = app.contains(e.relatedTarget); face(); });

  /* ---------- pointing at the range ---------- */
  room.addEventListener('lab:over', e => {
    const { col, x, y } = e.detail, on = col >= 0; show.classList.toggle('aim', on); tip.classList.toggle('on', on); if (api) api.head(on ? col : view === 'activity' ? at : null); if (!on) return;
    const [a] = leaders(col); tip.querySelector('b').textContent = `${clock(col)}, ${pct(total(col))}`; tip.querySelector('span').textContent = `${a.name} ${pct(a.v)}`;
    const half = tip.offsetWidth / 2 + 12; tip.style.transform = `translate(${Math.max(half, Math.min(room.clientWidth - half, x)).toFixed(1)}px,${(y - 10).toFixed(1)}px) translate(-50%,-100%)`;
  });
  room.addEventListener('lab:pick', e => { pick('activity'); moment(e.detail.col); });

  // no 3D: the mountains are a picture, the readings a flat chart, and Scout a plain picture
  const plain = () => {
    api = null; if (show.classList.contains('plain')) return; show.classList.add('plain'); app.style.transform = '';
    const top = Array.from({ length: COLS }, () => 0), x = c => (c / (COLS - 1) * 480).toFixed(1), y = v => (100 - v * 1.2).toFixed(1);
    const area = g => { const low = top.slice(); g.forEach((v, c) => { top[c] += v; }); return `M${top.map((v, c) => `${x(c)} ${y(v)}`).join('L')}L${low.map((v, c) => [c, v]).reverse().map(([c, v]) => `${x(c)} ${y(v)}`).join('L')}z`; };
    time.insertAdjacentHTML('beforebegin', `<svg class="pc-flat" viewBox="0 0 480 100" preserveAspectRatio="none" aria-hidden="true">${['#7862fa', '#38dcc6', '#5a68e8', '#2fa9c4', '#4a4bb0', '#80efdc'].map((c, i) => `<path fill="${c}" d="${area(series[i])}"/>`).join('')}</svg>`);
  };

  /* ---------- the cubes arrive ---------- */
  const narrow = () => matchMedia('(max-width:999px),(max-aspect-ratio:1/1)').matches;
  const rect = () => ({ narrow: narrow(), x: app.offsetLeft, y: app.offsetTop, w: app.offsetWidth, h: app.offsetHeight, end: app.offsetTop + app.offsetHeight * (1 + parseFloat(getComputedStyle(show).getPropertyValue('--drop'))) });
  // The hero drops its cube's blocks down the gap between the display and the words (site.js passes the place on), and these
  // start only when those are leaving, so it reads as one stream.
  let enter = .72, spot = rect();
  const lane = () => {
    const w = document.documentElement.clientWidth; if (spot.narrow || !w) enter = .72; else { const a = show.getBoundingClientRect().left + spot.x + spot.w, b = $('.pc-copy').getBoundingClientRect().left; enter = Math.min(.8, Math.max(.4, (a + b) / 2 / w)); }
    window.dispatchEvent(new CustomEvent('dp:lane', { detail: document.documentElement.dataset.lane = enter.toFixed(3) }));
  };
  // 0 while the range is still under the bottom of the screen, 1 when it has come into view
  const arrival = () => {
    if (!room.clientHeight) return 1; const top = room.getBoundingClientRect().top, vh = innerHeight, lie = spot.end - (spot.end - spot.y - spot.h) * .5;
    if (spot.narrow) { const from = spot.y - 40; return Math.min(1, Math.max(0, (vh - top - from) / Math.min(vh * .8, lie - from + 60))); }
    return Math.max(0, (Math.min(1, Math.max(0, (vh - top) / Math.max(vh * .45, Math.min(lie, vh * .86)))) - .46) / .54);
  };
  // As in the hero (js/hero.js, flight): the cubes move with the page, turn back only when the page does, and when it stops
  // halfway they finish the way by themselves. Both look at the same distance, so the cubes are always in one place or the other.
  let queued = false, sent = 0, went = 0, lastY = scrollY, resting = 0; const home = document.getElementById('home');
  const send = (v, now) => { sent = v; if (api) api.arrive(v, enter, now); };
  const gone = () => !home || (scrollY / home.offsetHeight - .03) / .52 > (went >= 0 ? .25 : .75);
  const stream = now => {
    queued = false; const c = arrival(), y = scrollY; if (y !== lastY) went = Math.sign(y - lastY); lastY = y;
    send(now || c >= 1 ? c : went > 0 ? Math.max(sent, c) : Math.min(sent, c), now);
    clearTimeout(resting); if (sent < 1) resting = setTimeout(() => send(gone() && room.getBoundingClientRect().top + (spot.narrow ? spot.y : 0) < innerHeight ? 1 : 0), went < 0 ? 260 : 660);
  };
  const ask = () => { if (!queued) { queued = true; requestAnimationFrame(() => stream()); } };
  addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask, { passive: true });

  const pics = Object.fromEntries(shots.map(b => [b.dataset.shot, b.querySelector('img')]));
  // what the floor mirrors: the same picture the display shows
  function screen(x, k, w, h) {
    const s = V.find(v => v.key === k).shot, i = pics[s]; x.fillStyle = '#0f2c40'; x.fillRect(0, 0, w, h);
    if (!i.complete || !i.naturalWidth) { i.loading = 'eager'; i.addEventListener('load', () => api && view === k && api.view(k), { once: true }); return; }
    if (s === 'dashboard') return x.drawImage(i, 0, 0, w, h); const r = i.offsetWidth / app.offsetWidth || .56, iw = w * r, ih = iw * i.naturalHeight / i.naturalWidth; x.drawImage(i, (w - iw) / 2, (h - ih) / 2, iw, ih);
  }
  lab('panorama', room, { input: show, data: {
    series, peak: PEAK, range: P.range, scout: P.owl, screen, rect: () => (spot = rect()),
    pose: m => { if (!show.classList.contains('plain')) app.style.transform = m; },
    perch: () => { const a = perch.getBoundingClientRect(), b = room.getBoundingClientRect(); return { x: a.left - b.left, y: a.top - b.top, w: a.width, h: a.height }; },
    axis: a => { for (const k in a) time.style.setProperty('--' + (k === 'w' ? 'tw' : k), a[k].toFixed(1) + 'px'); time.classList.add('set'); },
  } }).then(a => {
    api = a; new ResizeObserver(() => { if (!api) return; api.place(); lane(); ask(); }).observe(app); new ResizeObserver(() => api && api.place()).observe($('.pc-views'));
    lane(); api.view(view); api.head(view === 'activity' ? at : null); stream(true); face(); show.classList.add('lit');
  }, plain);
  room.addEventListener('lab:fail', plain);
}
