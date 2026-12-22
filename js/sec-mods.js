import { S, $, esc, reduce, reveal, fine, I, ext, spec, h2, img, figure, players, tabs, followers, follow, track } from './ui.js';
import { lab } from './labs.js';

/* ---------- Satisfactory mods ---------- */
const count = m => `${m.downloads.toLocaleString('en-US')} downloads`;
const acc = (id, title, body, open) => `<div class="acc${open ? ' open' : ''}"><h4><button type="button" aria-expanded="${!!open}" aria-controls="${id}"><span>${title}</span>${I.chev}</button></h4><div class="acc-body" id="${id}"><div${open ? '' : ' inert'}>${body}</div></div></div>`;
function modMedia(m) {
  return (m.shots || []).map(row => {
    const pair = row.length === 2 && !row.some(s => s.video) && row.every(s => s.caption.includes(':')) && row[0].size.join() === row[1].size.join();
    if (!pair) return `<div class="shots${row.length > 1 ? '' : ' one'}">${row.map(s => figure(s)).join('')}</div>`;
    const [a, b] = row, tag = s => esc(s.caption.split(':')[0]);
    return `<figure class="cmp-fig"><div class="cmp" style="aspect-ratio:${a.size[0]}/${a.size[1]}">${img(b)}${img(a, ' class="cmp-a"')}<span class="cmp-tag l" aria-hidden="true">${tag(a)}</span><span class="cmp-tag r" aria-hidden="true">${tag(b)}</span><i class="cmp-bar" aria-hidden="true"></i><input type="range" min="0" max="100" value="50" step="1" aria-label="${tag(a)} and ${tag(b).toLowerCase()}: drag to compare"></div><figcaption><span>${esc(a.caption)}</span><span>${esc(b.caption)}</span></figcaption></figure>`;
  }).join('');
}
const CASED = new Set(['factory-link']);      // has a case study of its own, at its own address (js/case)
function modPanel(m) {
  const v = m.versions[0];
  return `<div class="mod-media" data-scroll>${modMedia(m)}</div>
<div class="mod-info">
  <div class="mod-name"><img src="${esc(m.icon)}" alt="" width="72" height="72" loading="lazy"><h3>${esc(m.name)}</h3></div>
  <p class="lede">${esc(m.lead)}</p>
  <div class="actions">${CASED.has(m.id) ? `<a class="btn" href="#${esc(m.id)}"><span>How it was made</span>${I.arrow}</a>${ext(m.page, 'Download on ficsit.app', 'btn ghost', I.down)}` : ext(m.page, 'Download on ficsit.app', 'btn', I.down)}${ext(m.link, 'View the code on GitHub', 'btn ghost')}</div>
  <dl class="now4">${[['Downloads, ' + S.modsCounted, m.downloads.toLocaleString('en-US')], ['Version', v[0]], ['Last update', v[1]], ['Multiplayer', m.multiplayer]].map(f => `<div><dt>${esc(f[0])}</dt><dd>${esc(f[1])}</dd></div>`).join('')}</dl>
</div>
<div class="accs">
  ${acc('acc-how', 'How it works', `<ol class="flow">${m.how.map(h => `<li><h5>${esc(h.title)}</h5><p>${esc(h.text)}</p>${h.shot ? figure(h.shot) : ''}</li>`).join('')}</ol>`, !matchMedia('(max-width:600px)').matches)}
  ${acc('acc-hard', 'The tricky part', `<h5>${esc(m.hard.title)}</h5><p>${esc(m.hard.text)}</p>`)}
  ${acc('acc-facts', 'At a glance', `${spec(m.facts)}<p class="note">Built with ${esc(S.modsBuiltWith)}.</p>${m.limits ? `<p class="note">${esc(m.limits)}</p>` : ''}${m.credit ? `<p class="note">${esc(m.credit.before)}<a class="under" href="${esc(m.credit.link)}" target="_blank" rel="noopener">${esc(m.credit.name)}</a>${esc(m.credit.after)}</p>` : ''}`)}
  ${acc('acc-past', 'Version history', `<ol class="past">${m.versions.map(x => `<li><b>${esc(x[0])}</b><span>${esc(x[1])}</span><p>${esc(x[2])}</p></li>`).join('')}</ol>`)}
</div>`;
}

/* ---------- the machine table: what can be tried for each mod. The machines themselves are in js/lab/machines.js ---------- */
const n = v => (+v).toLocaleString('en-US');
// What the visitor has set. It stays while they look at other projects.
const set = {
  'conveyor-overdrive': { rate: 1200 }, 'fluid-overdrive': { flow: 600, lift: 120 }, 'flora-regrowth': { keep: 20 }, 'slug-regrowth': { minutes: 60 },
  'artifact-respawn': { loop: true, sphere: true }, exosuit: { slots: 4 }, 'exosuit-cheap': { cheap: false },
};
const factory = [...[1, 2, 3, 4, 5, 6].map(i => ({ name: 'Machine ' + i, kind: 'machine', idle: i === 4, paused: false })), { name: 'Generator 1', kind: 'generator', paused: false }, { name: 'Container 1', kind: 'container', paused: false }];
const stateOf = { running: !reduce, picked: -1, status: factory.map(m => m.kind === 'container' ? 'box' : m.idle ? 'idle' : 'run'), slug: {}, artifact: {}, plants: null, suit: { energy: 100, fly: false, ready: true } };
const STATUS = { run: 'Running', idle: 'Idle', off: 'No power', stop: 'Paused', box: 'Storage' };
const range = (k, label, min, max, step, value, ends) => `<div class="mx-range"><label for="mx-${k}">${label}</label><b id="mx-${k}-v" aria-hidden="true"></b><input type="range" id="mx-${k}" data-k="${k}" min="${min}" max="${max}" step="${step}" value="${value}"><div class="ends" aria-hidden="true"><span>${ends[0]}</span><span>${ends[1]}</span></div></div>`;
const running = what => `<button type="button" class="mx-btn" data-run="${what}"></button>`;
const pick2 = (m, names) => names.map(k => m.facts.find(f => f[0] === k)).filter(Boolean);
// say: how a value reads.  html: the controls.  facts: which of the mod's own figures stand beside them.  note: what is not to scale
const DEMO = {
  'factory-link': { facts: ['Tabs', 'Tested on', 'Time to read the factory'], note: 'An example factory. Any name can be changed. “Show me” moves the player there, like the mod’s teleport.',
    html: () => `<ul class="mx-list" aria-label="Every machine">${factory.map((m, i) => `<li data-i="${i}"><i class="dot" aria-hidden="true"></i><span class="who"><input type="text" value="${esc(m.name)}" maxlength="16" spellcheck="false" autocomplete="off" aria-label="Name"><small></small></span>${m.kind === 'container' ? '' : '<button type="button" data-pause></button>'}<button type="button" data-show>Show me</button></li>`).join('')}</ul>` },
  exosuit: { facts: ['Modules', 'Research upgrades', 'Module slots'], note: 'Shown sped up. Flight cuts out while a small reserve remains, so there is energy left to soften the landing.',
    html: () => `<div class="mx-two"><div class="mx-energy"><span class="lab-l" id="mxEn">Energy</span><b data-energy aria-hidden="true"></b><div class="meter" role="meter" aria-labelledby="mxEn" aria-valuemin="0" aria-valuemax="100"><i></i><u aria-hidden="true"></u></div><div class="ends" aria-hidden="true"><span>Reserve</span></div><button type="button" class="mx-btn on" data-fly></button></div>${range('slots', 'Module slots', 4, 24, 1, set.exosuit.slots, ['4', '24'])}</div>`, say: { slots: v => [v, v + ' slots'] } },
  'exosuit-cheap': { facts: ['Suit unlocks at', 'Flight unlocks at'], more: [['Cost', 'About a quarter']], note: 'Four blocks stand for the normal cost. One block is about a quarter of it.',
    html: () => `<fieldset class="mx-pick"><legend>Unlocks and cost</legend>${[['', 'Normal'], ['1', 'With the addon']].map(([v, t]) => `<label><input type="radio" name="mxCheap" value="${v}"${!!v === set['exosuit-cheap'].cheap ? ' checked' : ''}><span>${t}</span></label>`).join('')}</fieldset><p class="mx-line" data-tiers></p>` },
  'conveyor-overdrive': { facts: ['Normal top speed', 'Top speed', 'Items delivered in testing'], note: 'Shown 28 times slower. The ratio between speeds is real.',
    html: () => range('rate', 'Belt speed', 1200, 10000, 100, set['conveyor-overdrive'].rate, ['1,200, the normal top speed', '10,000']) + running('belt'), say: { rate: v => [n(v) + ' <small>items per minute</small>', n(v) + ' items per minute'] } },
  'fluid-overdrive': { facts: ['Fastest normal pipe', 'Mk.3 pipe flow', 'Mk.3 pump lift'], note: 'Shown slowed down. Speed and fill together match the real ratio.',
    html: () => `<div class="mx-two">${range('flow', 'Pipe flow', 600, 6000, 300, set['fluid-overdrive'].flow, ['600, fastest normal pipe', '6,000'])}${range('lift', 'Pump lift', 60, 300, 10, set['fluid-overdrive'].lift, ['60 m', '300 m'])}</div>` + running('flow'), say: { flow: v => [n(v) + ' <small>m³ per minute</small>', n(v) + ' cubic metres per minute'], lift: v => [v + ' <small>m</small>', v + ' metres'] } },
  'flora-regrowth': { facts: ['Distance from buildings', 'Regrowth time', 'Plants per check'], note: 'Shown sped up. The spots nearest the player come back first. The distance counts when plants grow back.',
    html: () => range('keep', 'Distance from buildings', 0, 50, 1, set['flora-regrowth'].keep, ['0 m', '50 m']) + '<div class="mx-row"><button type="button" class="mx-btn on" data-clear>Clear the patch</button><p class="mx-line" data-plants></p></div>', say: { keep: v => [v + ' <small>m</small>', v + ' metres'] } },
  'slug-regrowth': { facts: ['Regrowth time', 'Default', 'Slug colors'], note: 'Shown sped up: one hour takes two seconds.',
    html: () => range('minutes', 'Regrowth time', 1, 600, 1, set['slug-regrowth'].minutes, ['1 minute', '600 minutes']) + `<div class="mx-row three">${['Blue', 'Yellow', 'Purple'].map(c => `<button type="button" class="mx-btn slug" data-slug="${c.toLowerCase()}"><i aria-hidden="true"></i><span>${c}</span><small></small></button>`).join('')}</div>`, say: { minutes: v => [n(v) + ` <small>minute${+v === 1 ? '' : 's'}</small>`, v + (+v === 1 ? ' minute' : ' minutes')] } },
  'artifact-respawn': { facts: ['Respawn time', 'Default', 'Switches'], note: 'Shown sped up: one hour takes two seconds. While a switch is off, collected items of that kind stay gone.',
    html: () => `<ul class="mx-kinds">${[['loop', 'Somersloop'], ['sphere', 'Mercer Sphere']].map(([k, t]) => `<li data-kind="${k}"><b>${t}</b><small></small><button type="button" class="mx-btn" data-collect="${k}" aria-label="Collect the ${t}">Collect</button><button type="button" class="mx-switch" role="switch" data-switch="${k}" aria-label="Bring back the ${t}"><i aria-hidden="true"></i></button></li>`).join('')}</ul>` },
};
// The desk opens on the suit, the one machine that says what it is at a glance. The list keeps its own order.
const FIRST = Math.max(0, S.mods.findIndex(m => m.id === 'exosuit'));
let current = FIRST, scene = null;
/** What the machine table is doing right now, for the developer panel. */
export function describe() {
  const m = S.mods[current], d = scene && scene.now();
  return d && d.project === m.id ? { project: m.name, control: d.control, value: d.value, note: d.note } : { project: m.name, control: 'not available', value: 'not available', note: 'the 3D table is not running' };
}
function bench(el, onFail) {
  const slot = el.querySelector('.mx-slot'), stage = el.querySelector('.mx-stage'), desk = el.querySelector('.mx-desk'), told = el.querySelector('[data-told]');
  let m = S.mods[FIRST]; const q = s => desk.querySelector(s), all = s => [...desk.querySelectorAll(s)], tell = t => { told.textContent = t; };
  const go = (k, v, id = m.id) => { if (scene) scene.set(id, k, v); };
  // every readable value on the desk is written here, from what is set and what the scene reports
  const value = input => { const k = input.dataset.k, [seen, heard] = DEMO[m.id].say[k](input.value); q(`#mx-${k}-v`).innerHTML = seen; input.setAttribute('aria-valuetext', heard); input.style.setProperty('--f', (input.value - input.min) / (input.max - input.min)); };
  const paint = () => {
    all('input[type=range]').forEach(value);
    all('[data-run]').forEach(b => { const w = b.dataset.run; b.innerHTML = `<svg viewBox="0 0 14 14" aria-hidden="true"><path d="${stateOf.running ? I.pause : I.play}"/></svg><span>${stateOf.running ? 'Pause' : 'Run'} the ${w}</span>`; });
    all('.mx-list li').forEach((li, i) => { const s = stateOf.status[i], p = li.querySelector('[data-pause]'), w = li.querySelector('[data-show]'); li.dataset.s = s; li.classList.toggle('picked', stateOf.picked === i); li.querySelector('small').textContent = STATUS[s]; if (p) { p.textContent = factory[i].paused ? 'Resume' : 'Pause'; p.setAttribute('aria-label', p.textContent + ' ' + factory[i].name); } w.setAttribute('aria-label', 'Show me ' + factory[i].name); w.setAttribute('aria-pressed', stateOf.picked === i); });
    if (q('[data-energy]')) { const s = stateOf.suit, f = q('[data-fly]'); q('[data-energy]').textContent = s.energy + '%'; const r = q('.meter'); r.style.setProperty('--e', s.energy / 100); r.setAttribute('aria-valuenow', s.energy); r.setAttribute('aria-valuetext', s.energy + ' percent'); f.textContent = s.fly ? 'Land' : s.ready ? 'Take off' : 'Recharging'; f.setAttribute('aria-disabled', !s.fly && !s.ready); }
    if (q('[data-tiers]')) q('[data-tiers]').textContent = set['exosuit-cheap'].cheap ? 'Suit at Tier 1, flight at Tier 5' : 'Suit at Tier 2, flight at Tier 7';
    if (q('[data-plants]')) q('[data-plants]').textContent = stateOf.plants ? `${stateOf.plants.up} of ${stateOf.plants.all} plants standing` : '';
    all('[data-slug]').forEach(b => { const left = stateOf.slug[b.dataset.slug] || 0; b.classList.toggle('gone', left > 0); b.querySelector('small').textContent = left > 0 ? `Back in ${n(left)} min` : 'Collect'; b.setAttribute('aria-disabled', left > 0); });
    all('[data-kind]').forEach(li => { const k = li.dataset.kind, s = stateOf.artifact[k] || { gone: false }, on = set['artifact-respawn'][k], c = li.querySelector('[data-collect]'); li.querySelector('small').textContent = !s.gone ? 'On its stand' : s.due ? 'Time is up' : `Back in ${s.left} min`; if (s.gone && !on) li.querySelector('small').textContent = 'Stays gone while off'; c.setAttribute('aria-disabled', !!s.gone); li.querySelector('[role=switch]').setAttribute('aria-checked', on); });
  };
  desk.addEventListener('input', e => {
    const t = e.target; if (t.type === 'range') { set[m.id][t.dataset.k] = +t.value; value(t); go(t.dataset.k, +t.value); }
    else if (t.type === 'radio') { set['exosuit-cheap'].cheap = !!t.value; go('cheap', !!t.value); paint(); }
    else if (t.type === 'text') { const i = +t.closest('li').dataset.i; factory[i].name = t.value.trim() || t.defaultValue; go('names', factory.map(f => f.name)); paint(); }
  });
  desk.addEventListener('focusout', e => { if (e.target.type === 'text' && !e.target.value.trim()) e.target.value = e.target.defaultValue; });
  const show = i => { stateOf.picked = stateOf.picked === i ? -1 : i; go('pick', stateOf.picked, 'factory-link'); paint(); };
  desk.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || b.getAttribute('aria-disabled') === 'true') return; const d = b.dataset, li = b.closest('li');
    if ('run' in d) { stateOf.running = !stateOf.running; if (scene) scene.run(stateOf.running); paint(); }
    else if ('pause' in d) { const i = +li.dataset.i; factory[i].paused = !factory[i].paused; go('paused', factory.map(f => f.paused)); paint(); }
    else if ('show' in d) show(+li.dataset.i);
    else if ('fly' in d) scene && scene.act('fly', !stateOf.suit.fly);
    else if ('clear' in d) scene && scene.act('clear');
    else if (d.slug) scene && scene.act('collect', d.slug);
    else if (d.collect) scene && scene.act('collect', d.collect);
    else if (d.switch) { const v = !set['artifact-respawn'][d.switch]; set['artifact-respawn'][d.switch] = v; go(d.switch, v); paint(); }
  });
  const on = (t, f) => stage.addEventListener('lab:' + t, e => { f(e.detail); paint(); });
  on('factory', d => { stateOf.status = d.status; }); on('pick', d => show(d.i));
  on('plants', d => { const was = stateOf.plants; stateOf.plants = d; if (d.done && was && was.busy) tell('The plants have grown back.'); });
  on('slug', d => { stateOf.slug[d.id] = d.back ? 0 : d.left; if (d.back) tell(`The ${d.id} slug is back.`); });
  on('artifact', d => { const was = stateOf.artifact[d.id]; stateOf.artifact[d.id] = d; if (was && was.gone && !d.gone) tell(d.id === 'loop' ? 'The Somersloop is back.' : 'The Mercer Sphere is back.'); });
  on('suit', d => { if (d.cut && stateOf.suit.fly) tell('Flight cut out at the reserve.'); stateOf.suit = d; });
  stage.addEventListener('lab:fail', onFail);
  lab('machines', stage, { input: slot, data: { slot, factory, first: S.mods[current].id, paused: !stateOf.running } }).then(api => {
    scene = api; for (const id in set) for (const k in set[id]) api.set(id, k, set[id][k]); if (factory.some(f => f.paused)) api.set('factory-link', 'paused', factory.map(f => f.paused)); if (stateOf.picked >= 0) api.set('factory-link', 'pick', stateOf.picked);
    api.run(stateOf.running); api.show(m.id); paint();
  }, onFail);
  return i => {
    m = S.mods[i]; const d = DEMO[m.id]; current = i; desk.setAttribute('aria-labelledby', 'tab-' + m.id); desk.dataset.mod = m.id;
    desk.innerHTML = `<div class="mx-ctl">${d.html()}<p class="note">${esc(d.note)}</p></div><dl class="mx-figs">${[...pick2(m, d.facts), ...(d.more || [])].map(f => `<div><dt>${esc(f[0])}</dt><dd>${esc(f[1])}</dd></div>`).join('')}</dl>`;
    paint(); if (scene) scene.show(m.id);
  };
}
export function mods(el) {
  el.innerHTML = `<div class="mx"><div class="wrap mx-grid">
<div class="mx-side">
  <div class="mods-head">${h2('modsTitle', 'Side projects')}<div><p class="tally">${esc(S.sideLine)}</p><p class="lede">${esc(S.sideIntro)}</p></div></div>
  <div class="rail" role="tablist" aria-label="Side projects"><i class="pick" aria-hidden="true"></i>${S.mods.map((m, i) => `<button type="button" role="tab" id="tab-${esc(m.id)}" aria-controls="modDesk modPanel" aria-selected="${i === FIRST}" tabindex="${i === FIRST ? 0 : -1}"><img src="${esc(m.icon)}" alt="" width="48" height="48" loading="lazy"><span><b>${esc(m.name)}</b><small>${count(m)}</small></span></button>`).join('')}</div>
</div>
<div class="mx-main"><div class="mx-slot"><div class="lab mx-stage"></div></div><div class="mx-desk" id="modDesk" role="group"></div><p class="vh" role="status" data-told></p></div>
</div></div>
<div class="wrap mods-body"><div class="mod" id="modPanel" role="tabpanel" tabindex="-1"></div></div>`;
  const panel = $('modPanel'), rail = el.querySelector('.rail'), pickEl = rail.querySelector('.pick'), rows = [...rail.querySelectorAll('[role=tab]')];
  // the strip is a column beside the panel on wide screens and a row above it on narrow ones
  const strip = matchMedia('(max-width:900px)'), orient = () => rail.setAttribute('aria-orientation', strip.matches ? 'horizontal' : 'vertical'); orient(); strip.addEventListener('change', orient);
  // with no 3D there is nothing for the desk to run: the table and its controls go, and the list spreads out over the panel
  const flat = () => { el.classList.add('mx-flat'); scene = null; orient(); placePick(); }; if (document.documentElement.classList.contains('nogl')) el.classList.add('mx-flat');
  let on = -1, swapT; const table = bench(el, flat);
  // the amber selection is one piece: it slides to whichever project is chosen, and is lit while this section holds the page's light
  const placePick = () => { const t = rows[Math.max(0, on)], st = pickEl.style; st.setProperty('--px', t.offsetLeft + 'px'); st.setProperty('--py', t.offsetTop + 'px'); st.width = t.offsetWidth + 'px'; st.height = t.offsetHeight + 'px'; };
  const show = (i, push) => {
    if (i === on) return; const first = on < 0; on = i;
    const m = S.mods[i], fill = () => {
      for (let n = followers.length; n--;) if (!followers[n].isConnected) followers.splice(n, 1);
      panel.innerHTML = modPanel(m); panel.setAttribute('aria-labelledby', 'tab-' + m.id);
      players(panel); for (const f of panel.querySelectorAll('[data-scroll]')) track(f);
      const cmp = panel.querySelector('.cmp');
      if (cmp) { const set = () => cmp.style.setProperty('--x', cmp.querySelector('input').value + '%'); cmp.querySelector('input').addEventListener('input', () => { cmp.classList.add('held'); set(); }); set(); }
      panel.classList.remove('out'); follow();
      const media = panel.querySelector('.mod-media'); if (!first && !reduce) { media.classList.add('wipe'); media.addEventListener('animationend', () => media.classList.remove('wipe'), { once: true }); }
    };
    table(i);
    clearTimeout(swapT);
    if (first || reduce) fill(); else { panel.classList.add('out'); swapT = setTimeout(fill, 160); }
    if (push) history.pushState(null, '', '#' + (CASED.has(m.id) ? 'mods' : m.id));      // that address is the case study's
    placePick(); if (!first) reveal(rail, rows[i]);   // at first the strip starts at its beginning, where the chosen one is in view anyway
  };
  const pick = tabs(rail, i => show(i, true));
  show(FIRST);
  addEventListener('resize', placePick); document.fonts && document.fonts.ready.then(placePick);
  new ResizeObserver(placePick).observe(rail);
  panel.addEventListener('click', e => {
    const b = e.target.closest('.acc button'); if (!b) return;
    const a = b.closest('.acc'), open = !a.classList.contains('open');
    a.classList.toggle('open', open); b.setAttribute('aria-expanded', open); a.querySelector('.acc-body > div').inert = !open;
  });
  // looking closer: the picture under the cursor shifts a little the other way, as if seen through its frame
  if (fine && !reduce) panel.addEventListener('pointermove', e => {
    const f = e.target.closest && e.target.closest('.zoomable,.film'); if (!f) return;
    const r = f.getBoundingClientRect(); f.style.setProperty('--px', ((e.clientX - r.left) / r.width - .5).toFixed(3)); f.style.setProperty('--py', ((e.clientY - r.top) / r.height - .5).toFixed(3));
  }, { passive: true });
  addEventListener('dp:mod', e => { const i = S.mods.findIndex(m => m.id === e.detail); if (i >= 0 && i !== on) { rows.forEach((t, n) => { t.setAttribute('aria-selected', n === i); t.tabIndex = n === i ? 0 : -1; }); show(i); } });
}
