// Factory Link's case study: a factory at night, steel and amber. The lights answer the mod's own switch.
import { esc, ext } from '../ui.js';
import { picture, title, facts, rows, ch, film } from './parts.js';

export const world = ['factory-all', 'factory-trouble'];
const num = n => n.toLocaleString('en-US');

export function html(C, S) {
  const m = S.mods.find(m => m.id === 'factory-link'), P = C.problem, T = C.trouble, L = C.list, Q = C.quick;
  return `<header class="opening" data-world="factory-all" data-veil="0">
  <div class="wrap open-in"><h1 class="open-title">${esc(C.title)}</h1><p class="open-sub">${esc(C.sub)}</p><p class="open-line">${esc(C.line)}</p>${facts([`Version ${m.versions[0][0]}`, `${num(m.downloads)} downloads`, m.facts[3][1]])}</div>
</header>
${ch('problem', { name: P.name, world: 'factory-all', veil: .72 }, `<div class="wrap"><h2 class="big">${esc(P.big)}</h2><p>${esc(m.lead.replace(/^[^.]*\.\s*/, ''))}</p></div>`)}
${ch('panel', { name: m.how[0].title, world: 'factory-all', veil: .8 }, `<div class="wrap"><div class="pn-head">${title(m.how[0].title)}<p>${esc(m.how[0].text)}</p></div>${film(m.shots[0][0])}<div class="pn-foot"><h3>${esc(m.how[1].title)}</h3><p>${esc(m.how[1].text)}</p></div></div>`)}
${ch('trouble', { name: T.name, world: 'factory-all', veil: .8 }, `<div class="floor" role="img" aria-label="${esc(T.alt)}">${picture('factory-all', 'class="all" loading="lazy"')}${picture('factory-trouble', 'class="bad" loading="lazy"')}</div>
<div class="wrap"><div class="tr-say">${title(T.title)}<p>${esc(T.text)}</p><button type="button" class="switch" role="switch" aria-checked="false"><i aria-hidden="true"></i><span>${esc(T.label)}</span></button></div><p class="note">${esc(T.note)}</p></div>`)}
${ch('reach', { name: C.reach.name, world: 'factory-trouble', veil: .74 }, `<div class="wrap split"><div class="stay">${title(C.reach.title)}</div><ul class="verbs">${C.reach.verbs.map(v => `<li>${esc(v)}</li>`).join('')}</ul></div>`)}
${ch('list', { name: L.name, world: 'factory-trouble', veil: .8 }, `<div class="wrap split"><div>${title(L.title)}<p>${esc(L.text)}</p>
<div class="len" role="group" aria-label="How long the list is">${L.lengths.map((n, i) => `<button type="button" data-n="${n}" aria-pressed="${i === 1}">${num(n)}</button>`).join('')}</div>
<dl class="counts"><div><dt>${esc(L.inList)}</dt><dd data-all></dd></div><div class="lit"><dt>${esc(L.drawn)}</dt><dd data-now></dd></div></dl><p class="note">${esc(L.note)}</p></div>
<div class="vl"><div class="vl-box" tabindex="0" role="region" aria-label="A list of made-up containers"><div class="vl-all"></div></div></div></div>`)}
${ch('quick', { name: Q.name, world: 'factory-trouble', veil: .78 }, `<div class="wrap"><div class="qk-head">${title(Q.title)}<p>${esc(Q.text)}</p></div><div class="frame" role="img" aria-label="${esc(Q.read)}. ${esc(Q.frame)}."><i class="ms unveil"></i><span class="r">${esc(Q.read)}</span><span class="f">${esc(Q.frame)}</span></div></div>`)}
${ch('versions', { name: C.versions.name, world: 'factory-all', veil: .84 }, `<div class="wrap">${title(C.versions.title)}<ol class="vers">${[...m.versions].reverse().map(([v, d, t]) => `<li><b>${esc(v)}</b><time>${esc(d)}</time><p>${esc(t)}</p></li>`).join('')}</ol></div>`)}
${ch('stand', { name: C.stand.name, world: 'factory-all', veil: .78 }, `<div class="wrap split"><div class="stay">${title(C.stand.title)}<p>${esc(m.limits)}</p><div class="actions">${ext(m.page, 'Get it on ficsit.app', 'btn')}${ext(m.link, 'View the code on GitHub', 'btn ghost')}</div></div>${rows([['Tested on', m.facts[1][1]], ['Built with', S.modsBuiltWith], [m.facts[3][0], m.facts[3][1]], [C.stand.how, S.learning.text]], 'spec')}</div>`)}`;
}

export function mount(root, { signal }) {
  const $ = s => root.querySelector(s);
  // the switch from the mod: everything that is working goes dark
  const sw = $('.switch'), part = $('.trouble');
  sw.addEventListener('click', () => { const on = sw.getAttribute('aria-checked') !== 'true'; sw.setAttribute('aria-checked', on); part.classList.toggle('only-bad', on); }, { signal });

  // a list that only ever holds the rows that can be seen, plus one above and one below
  const boxEl = $('.vl-box'), all = $('.vl-all'), now = $('[data-now]'), sum = $('[data-all]'), ROW = 52, HOLDS = ['Iron plates', 'Copper wire', 'Concrete', 'Screws', 'Steel beams', 'Plastic', 'Rubber', 'Cable', 'Quartz', 'Motors'];
  let n = 500, first = -1, last = -1; const pool = [];
  const row = i => { const h = HOLDS[(i * 7 + (i / 9 | 0)) % HOLDS.length], v = (i * 2654435761 >>> 0) % 101; return `<b>Container ${num(i + 1)}</b><span>${h}</span><i><i style="transform:scaleX(${v / 100})"></i></i><em>${v}%</em>`; };
  function draw(force) {
    const a = Math.max(0, Math.floor(boxEl.scrollTop / ROW) - 1), b = Math.min(n - 1, Math.ceil((boxEl.scrollTop + boxEl.clientHeight) / ROW)); if (!force && a === first && b === last) return; first = a; last = b;
    while (pool.length > b - a + 1) pool.pop().remove(); while (pool.length < b - a + 1) { const e = document.createElement('div'); e.className = 'vl-row'; all.append(e); pool.push(e); e._i = -1; }
    for (let i = a; i <= b; i++) { const e = pool[i % pool.length]; if (e._i === i && !force) continue; e._i = i; e.innerHTML = row(i); e.style.transform = `translateY(${i * ROW}px)`; }
    now.textContent = all.childElementCount;
  }
  const set = v => { n = v; all.style.height = n * ROW + 'px'; sum.textContent = num(n); for (const b of root.querySelectorAll('.len button')) b.setAttribute('aria-pressed', +b.dataset.n === n); if (boxEl.scrollTop > n * ROW - boxEl.clientHeight) boxEl.scrollTop = 0; draw(true); };
  boxEl.addEventListener('scroll', () => draw(), { passive: true, signal }); $('.len').addEventListener('click', e => { const b = e.target.closest('button'); if (b) set(+b.dataset.n); }, { signal });
  const ro = new ResizeObserver(() => draw(true)); ro.observe(boxEl); set(n); return () => ro.disconnect();
}
