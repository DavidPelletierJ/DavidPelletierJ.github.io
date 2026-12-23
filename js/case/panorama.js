// Panorama's case study: one night on the lake from the homepage. Dusk for the problem, night for Scout and the slowdown, and
// first light for the results.
import { esc, I, ext, file, img } from '../ui.js';
import { PEAK, COLS, GROUPS, series, total, clock, pct, helpers, leaders } from '../sec-pc.js';
import { picture, title, facts, rows, ch, crop, enlarge, lead } from './parts.js';

export const world = ['dusk', 'night', 'first'];

/* the recorded readings as six ridges, one for each app group, the busiest at the back */
const W = 1200, H = 430, INK = [['#8a78ff', '#241a66'], ['#6f76ff', '#1b2166'], ['#4f86ee', '#142a5c'], ['#2f9fd0', '#0f3350'], ['#2bbcc0', '#0c3a45'], ['#54e0c6', '#0b3f40']];
const X = c => c / (COLS - 1) * W, base = g => 236 + g * 37, Y = (g, v) => base(g) - v * (g ? 4.4 : 4.1);
function ridge(g) {   // a smooth line through every reading
  const p = series[g].map((v, c) => [X(c), Y(g, v)]); let d = `M${p[0][0]} ${p[0][1].toFixed(1)}`;
  for (let i = 0; i < p.length - 1; i++) { const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], e = p[Math.min(p.length - 1, i + 2)], k = .16; d += `C${(b[0] + (c[0] - a[0]) * k).toFixed(1)} ${(b[1] + (c[1] - a[1]) * k).toFixed(1)} ${(c[0] - (e[0] - b[0]) * k).toFixed(1)} ${(c[1] - (e[1] - b[1]) * k).toFixed(1)} ${c[0].toFixed(1)} ${c[1].toFixed(1)}`; }
  return d;
}
const ridges = () => `<svg class="ridges" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true"><defs>${INK.map(([a, b], g) => `<linearGradient id="rg${g}" x1="0" y1="${g ? .1 : 0}" x2="0" y2="1"><stop stop-color="${a}" stop-opacity=".92"/><stop offset=".55" stop-color="${b}"/><stop offset="1" stop-color="#070b16"/></linearGradient>`).join('')}</defs>${INK.map(([a], g) => { const d = ridge(g); return `<g><path fill="url(#rg${g})" d="${d}V${H}H0z"/><path class="edge" stroke="${a}" d="${d}"/></g>`; }).join('')}</svg>`;

export function html(C, S) {
  const P = S.app, R = P.release, D = P.shots.dashboard, G = C.gap, E = C.evidence, T = C.today;
  return `<header class="opening" data-world="dusk" data-veil="0">
  <div class="wrap open-in"><h1 class="open-title">${esc(C.title)}</h1><p class="open-sub">${esc(C.sub)}</p><p class="open-line">${esc(C.line)}</p>${facts(C.facts)}</div>
</header>
${lead(D)}
${ch('problem', { name: C.problem.name, world: 'dusk', veil: .56 }, `<div class="wrap"><h2 class="big">${esc(C.problem.big)}</h2><p>${esc(C.problem.text)}</p></div>`)}
${ch('gap', { name: G.name, world: 'dusk', veil: .84 }, `<div class="pin"><div class="gap-pic" role="img" aria-label="${esc(G.alt)}">${picture('gap-dark', 'class="dark" loading="lazy"')}${picture('gap-lit', 'class="lit" loading="lazy"')}</div>
<div class="wrap"><ol class="steps">${G.steps.map(([a, b]) => `<li><b>${esc(a)}</b><p>${esc(b)}</p></li>`).join('')}</ol><p class="note">${esc(G.note)}</p></div></div>`)}
${ch('look', { name: C.look.name, world: 'dusk', veil: .68 }, `<div class="wrap split"><div class="stay">${title(C.look.title)}<p>${esc(C.look.text)}</p></div>${rows(C.look.rows, 'wide-rows')}</div>`)}
${ch('evidence', { name: E.name, world: 'dusk', veil: .76 }, `<div class="wrap"><div class="ev-head">${title(E.title)}<p>${esc(E.text)}</p></div>
<div class="prints">${E.shots.map((s, i) => `<figure class="p${i} unveil"><button type="button" class="zoomable" aria-label="Enlarge: ${esc(s.title)}" data-caption="${esc(s.title)}. ${esc(s.caption)}">${img(s)}</button><figcaption><b>${esc(s.title)}</b>${esc(s.caption)}</figcaption></figure>`).join('')}</div>
<p class="note ev-note">${esc(E.label)}</p>${ext(E.link[0], esc(E.link[1]), 'link')}</div>`)}
${ch('beyond', { name: C.beyond.name, world: 'dusk', veil: .74 }, `<div class="wrap"><div class="by-head">${title(C.beyond.title)}<p>${esc(C.beyond.text)}</p></div>
<ol class="strips">${C.beyond.strips.map(s => `<li>${crop(D, s.at, s.phone, s.alt)}<div><h3>${esc(s.title)}</h3><p>${esc(s.text)}</p></div></li>`).join('')}</ol><p class="also">${esc(C.beyond.also)}</p><p class="note">${esc(C.beyond.note)}</p></div>`)}
${ch('scout', { name: C.scout.name, world: 'night', veil: .1 }, `<div class="wrap"><div class="sc-say">${title(C.scout.title)}<p>${esc(C.scout.text)}</p><p>${esc(C.scout.more)}</p></div>
<div class="sc-owl" aria-hidden="true"><img src="${esc(P.scout)}" alt="" width="512" height="512" loading="lazy"><img class="mirror" src="${esc(P.scout)}" alt="" width="512" height="512" loading="lazy"></div>
<figure class="sc-words">${crop(D, C.scout.at, C.scout.phone, C.scout.alt)}<figcaption>${esc(C.scout.note)}</figcaption></figure></div>`)}
${ch('peak', { name: C.peak.name, world: 'first', veil: .82 }, `<div class="wrap pk-head">${title(C.peak.title)}<p>${esc(C.peak.text)}</p></div>
<div class="pk"><div class="pk-draw">${ridges()}<i class="pk-now" aria-hidden="true"></i><span class="pk-mark" aria-hidden="true" style="left:${(PEAK / (COLS - 1) * 100).toFixed(2)}%"><b>${pct(total(PEAK))}</b>${clock(PEAK)}</span>
<input type="range" id="pkTime" min="0" max="${COLS - 1}" value="${PEAK}" step="1" aria-label="Move through six minutes of sample readings"></div>
<div class="wrap pk-read"><p class="pk-total"><b></b><span></span></p><ul>${GROUPS.map(() => '<li><span></span><b></b><i><i></i></i></li>').join('')}</ul></div></div>
<div class="wrap"><p class="note">${esc(C.peak.note)}</p></div>`)}
${ch('keeps', { name: C.keeps.name, world: 'first', veil: .76 }, `<div class="wrap"><div class="kp-head">${title(C.keeps.title)}<p>${esc(C.keeps.text)}</p></div>${rows(C.keeps.rows, 'ledger')}</div>`)}
${ch('tested', { name: C.tested.name, world: 'first', veil: .34 }, `<div class="wrap"><div class="ts-head">${title(C.tested.title)}<p>${esc(C.tested.text)}</p></div><p class="ts-big">${esc(C.tested.big)}</p><p class="ts-said">${esc(C.tested.said)}</p><p class="note">${esc(C.tested.note)}</p></div>`)}
${ch('today', { name: C.today.name, world: 'first', veil: .74 }, `<div class="wrap split"><div>${title(T.title)}<p>${esc(T.text)}</p>${rows([...T.rows, ['Version', `${R.version}. ${R.status}.`]], 'spec')}${R.download ? `<div class="actions">${file(R.download, 'Download for Windows', 'btn')}<a class="link" href="${esc(R.notes)}">Release notes</a><a class="link" href="${esc(R.sums)}">SHA-256 checksum</a></div>` : ''}</div>
<figure class="unveil">${enlarge(P.shots.setup, `<img src="${esc(P.shots.setup.src)}" alt="${esc(P.shots.setup.alt)}" width="${P.shots.setup.w}" height="${P.shots.setup.h}" loading="lazy">`)}<figcaption>${esc(P.shots.setup.caption)}</figcaption></figure></div>`)}`;
}

export function mount(root, { follow, reduce, signal }) {
  const $ = s => root.querySelector(s);
  // the missing space: three moments while the picture stays in place. The scroll only decides which one is showing.
  const gap = $('.gap'), lit = $('.gap .lit'), li = [...root.querySelectorAll('.steps li')]; let was = -1;
  if (reduce) gap.classList.add('flat'); else follow(gap, p => {
    const t = Math.min(1, Math.max(0, (p - .42) / .36)), i = p < .3 ? 0 : p < .64 ? 1 : 2; lit.style.opacity = (t * t * (3 - 2 * t)).toFixed(3); if (i !== was) { was = i; li.forEach((e, n) => { e.classList.toggle('on', n === i); e.classList.toggle('gone', n < i); }); }
  });
  // the slowdown: the same readings as on the homepage
  const pk = $('.pk'), range = $('#pkTime'), sum = $('.pk-total b'), when = $('.pk-total span'), list = [...root.querySelectorAll('.pk-read li')].map(e => ({ n: e.querySelector('span'), v: e.querySelector('b'), bar: e.querySelector('i i') }));
  const show = c => {
    const top = leaders(c); pk.style.setProperty('--at', (c / (COLS - 1) * 100).toFixed(2) + '%'); pk.classList.toggle('at-peak', c === PEAK); sum.textContent = pct(total(c)); when.textContent = `of the processor in use at ${clock(c)}`;
    list.forEach((r, i) => { r.n.textContent = top[i].name + helpers(top[i].helpers); r.v.textContent = pct(top[i].v); r.bar.style.transform = `scaleX(${(top[i].v / 50).toFixed(3)})`; });
    range.setAttribute('aria-valuetext', `${clock(c)}, ${pct(total(c))} of the processor in use. ${top.slice(0, 3).map(t => `${t.name}${helpers(t.helpers)} ${pct(t.v)}`).join(', ')}.`);
  };
  range.addEventListener('input', () => show(+range.value), { signal }); show(PEAK);
}
