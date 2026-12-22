// David Bot's case study: one block for each approved answer, in the dark, until a question finds the one that fits.
import { esc, I, moving } from '../ui.js';
import { title, facts, ch, film, lead } from './parts.js';

export const world = ['answers-lit', 'answers-dark'];

export function html(C, S) {
  const W = S.website, B = S.bot, row = n => S.story.rows.find(r => r[0] === n)[1], M = C.match, pairs = M.pairs.map(([id, i]) => { const a = B.answers.find(x => x.id === id); return { ask: a.also[i], a: a.a.replace('{mods}', String(S.mods.length)) }; });
  return `<header class="opening" data-world="answers-lit" data-veil="0">
  <div class="wrap open-in"><h1 class="open-title">${esc(C.title)}</h1><p class="open-sub">${esc(C.sub)}</p><p class="open-line">${esc(S.story.lead[2])}</p>${facts(W.facts)}</div>
</header>
${lead(W.still)}
${ch('problem', { name: C.problem.name, world: 'answers-dark', veil: .6 }, `<div class="wrap"><h2 class="big mid">${esc(C.problem.big)}</h2><p>${esc(C.problem.text)}</p></div>`)}
${ch('match', { name: M.name, world: 'answers-dark', veil: .84 }, `<div class="wrap"><div class="mt-head">${title(M.title)}<p>${esc(M.text)}</p></div>
<div class="mt"><div class="mt-ask" role="group" aria-label="${esc(M.ask)}"><small>${esc(M.ask)}</small>${pairs.map((p, i) => `<button type="button" aria-pressed="${!i}">${esc(p.ask)}</button>`).join('')}</div><div class="mt-got" aria-live="polite"><small>${esc(M.found)}</small>${pairs.map((p, i) => `<p${i ? ' hidden' : ''}>${esc(p.a)}</p>`).join('')}</div></div></div>`)}
${ch('rounds', { name: C.rounds.name, world: 'answers-lit', veil: .5 }, `<div class="wrap"><p class="ts-big">${esc(C.rounds.big)}</p><p class="ts-said">${esc(C.rounds.text)}</p><p class="rd"><b>${B.answers.length}</b> ${esc(C.rounds.count)}</p></div>`)}
${ch('ends', { name: C.wrong.name, world: 'answers-dark', veil: .8 }, `<div class="wrap">${film(moving(W.shot) ? W.shot : { ...W.shot, ...W.shot.paused })}</div>
<div class="wrap split"><div>${title(C.wrong.title)}<p>${esc(row('What went wrong'))}</p></div><div>${title(C.where.title)}<p>${esc(row('Where it could go'))}</p></div></div>
<div class="wrap"><p class="credit">${esc(W.credit)}</p><div class="actions"><a class="btn" href="#david-bot"><span>${esc(C.ask)}</span>${I.arrow}</a></div></div>`)}`;
}

export function mount(root, { signal }) {
  const asks = [...root.querySelectorAll('.mt-ask button')], got = [...root.querySelectorAll('.mt-got p')];
  root.querySelector('.mt-ask').addEventListener('click', e => { const i = asks.indexOf(e.target.closest('button')); if (i < 0) return; asks.forEach((b, n) => b.setAttribute('aria-pressed', n === i)); got.forEach((p, n) => { p.hidden = n !== i; }); }, { signal });
}
