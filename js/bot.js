// David Bot. The matching below is the live site's, unchanged: it finds the approved answer that
// fits a question and shows it word for word. It never writes an answer of its own.
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const MARK = '<svg viewBox="0 0 765 734" aria-hidden="true"><path d="M0 0H325C454.787 0 560 119.54 560 267C560 414.46 454.787 534 325 534H282V428H325C396.245 428 454 355.917 454 267C454 178.083 396.245 106 325 106H106V428H152V534H0Z"/><path d="M330 200C238.322 200 164 274.322 164 366L164 734L270 734L270 366C270 332.863 296.863 306 330 306L437.81 306C440.46 293.549 442 280.517 442 267C442 242.874 437.394 220.161 429.398 200ZM564.781 200C569.468 221.469 572 243.897 572 267C572 280.321 571.12 293.405 569.521 306.229C619.322 308.603 659 349.611 659 400C659 451.915 616.915 494 565 494L468.516 494C428.057 526.695 378.54 546 325 546L282 546L282 600L565 600C675.457 600 765 510.457 765 400C765 289.543 675.457 200 565 200Z"/><rect x="600" y="654" width="80" height="80"/></svg>';

// on: what the 3D blocks behind the chat listen to. typing(scores), ask(scores), answer(id), none(). The chat never waits for them.
export function mountBot(box, S, on = {}) {
  const tell = (what, x) => { try { on[what] && on[what](x); } catch (e) { console.error('[bot] ' + what, e); } };
  const scores = t => rank(t).map(r => ({ id: r.x.id, q: r.x.q, s: r.s }));
  const B = S.bot, reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
  box.innerHTML = `<div class="chat-head"><span class="av">${MARK}</span><div><b>${esc(S.website.title)}<i class="st" aria-hidden="true"></i></b><small id="botMode">${esc(B.modeBasic)}</small></div></div>
<div class="log" id="botLog" role="log" aria-live="polite" aria-label="Conversation with ${esc(S.website.title)}" tabindex="0"><div class="a first"><span class="av">${MARK}</span>${esc(B.intro)}</div><div class="chips" id="botChips"></div></div>
<form id="botForm"><label for="botQ" class="vh">Your question</label><input id="botQ" maxlength="300" autocomplete="off" enterkeyhint="send" placeholder="Ask about David’s work or goals"><button class="btn" id="botGo" type="submit"><span>Ask</span><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 10h13M11 4.5 16.5 10 11 15.5"/></svg></button></form>`;
  const $ = id => box.querySelector('#' + id);
  const log = $('botLog'), q = $('botQ'), chips = $('botChips'), go = $('botGo');

  // ---- from the live site, unchanged ----
  const and = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
  const fill = { count: ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'][S.certifications.length] || S.certifications.length, certifications: and(S.certifications.map(c => c.name + ' (' + c.issuer + ')')), next: and([...(S.inProgress || []).map(p => 'the ' + p.name + ' (' + p.done + ' of ' + p.total + ' ' + p.unit + ' complete)'), ...S.upcoming]), mods: S.mods.length + ': ' + and(S.mods.map(m => m.name)) };
  const answers = B.answers.map(x => ({ ...x, a: x.a.replace(/\{(\w+)\}/g, (m, k) => fill[k] ?? m) }));
  const byId = id => answers.find(x => x.id === id);
  let busy = false;
  const stop = new Set('a an the is are was were do does did can could would will i you he his him david davids what whats how when which to of in on for with and or about be has have it its this that me my your there any tell know can get good like really much many use uses using up s t re ve ll d m'.split(' '));
  const words = s => String(s).replace(/\bIT\b/g, ' infotech ').toLowerCase().replace(/[^a-z0-9+#]+/g, ' ').split(' ').filter(w => w && !stop.has(w)).map(w => w.length > 4 ? w.replace(/(ing|ed|es|s)$/, '') : w);
  const index = answers.map(x => { const ph = [x.q, ...(x.also || [])].map(p => new Set(words(p))); return { x, ph, key: new Set(ph.flatMap(p => [...p])), body: new Set(words(x.a)) }; });
  const rank = t => { const w = [...new Set(words(t))]; return index.map(i => { let k = 0, b = 0; for (const v of w) { if (i.key.has(v)) k++; else if (i.body.has(v)) b++; }
    const j = Math.max(0, ...i.ph.map(p => { let n = 0; for (const v of w) if (p.has(v)) n++; return n / ((p.size + w.length - n) || 1); }));
    return { x: i.x, k, j, s: k * 2 + b * .5 }; }).filter(r => r.s >= 1).sort((a, b) => b.k - a.k || b.j - a.j || b.s - a.s); };
  const search = t => rank(t).filter(r => r.s >= 2).map(r => r.x);
  const off = new Set(words(B.offLimitsWords.join(' ')));
  const isOff = t => { const w = words(t); return w.some(v => off.has(v)) || (w.includes('addres') && !['ip', 'mac', 'email'].some(v => w.includes(v))); };
  // "What is a ...?" asks what a thing is, so only an answer that explains that thing may match it, never one about David.
  const aboutThing = s => /^\s*(what(['’]s| is| does| do| makes) an? |define )/i.test(s) && !/\b(he|his|him|david|you|your)\b/i.test(s);
  const explains = (x, t) => { const w = new Set(words(t)); return [x.q, ...(x.also || [])].some(p => {
    if (/\b(he|his|him|david)\b/i.test(p)) return false;
    const s = new Set(words(p)), n = [...w].filter(v => s.has(v)).length; return n / ((s.size + w.size - n) || 1) >= .5; }); };
  const plain = s => String(s).toLowerCase().replace(/[^a-z0-9+#]+/g, ' ').trim();
  // ---- end of the live site's matching ----

  // The log follows the conversation, but never past the question just asked: a long answer is read from its first line.
  let asked = null;
  const toEnd = () => {
    const max = log.scrollHeight - log.clientHeight;
    const top = asked && asked.isConnected ? Math.min(max, asked.getBoundingClientRect().top - log.getBoundingClientRect().top + log.scrollTop - 14) : max;
    log.scrollTo({ top: Math.max(0, top), behavior: reduce ? 'auto' : 'smooth' });
  };
  const chipsFor = list => { chips.innerHTML = list.filter(Boolean).map(x => `<button type="button" data-id="${esc(x.id)}">${esc(x.q)}</button>`).join(''); toEnd(); };
  const suggested = () => chipsFor(B.suggested.map(byId));
  const add = (cls, text, from) => {
    const d = document.createElement('div'); d.className = cls; d.textContent = text;
    // an answer arrives word by word; the words themselves are exactly the approved text
    if (cls === 'a' && !reduce) { const w = text.split(' '), step = Math.min(22, 620 / w.length); d.textContent = ''; w.forEach((t, i) => { const sp = document.createElement('span'); sp.className = 'wd'; sp.style.animationDelay = Math.round(i * step) + 'ms'; sp.textContent = t; d.append(sp, i < w.length - 1 ? ' ' : ''); }); }
    if (/^a\b/.test(cls)) { const s = document.createElement('span'); s.className = 'av'; s.innerHTML = MARK; d.prepend(s); }
    if (from) { const s = document.createElement('small'); s.textContent = from; if (cls === 'a' && !reduce) { s.className = 'wd'; s.style.animationDelay = '660ms'; } d.append(s); }   // the source line follows the words
    if (cls === 'q') { chips.innerHTML = ''; box.classList.add('deep'); asked = d; }
    log.insertBefore(d, chips); toEnd(); return d;
  };
  const answer = x => { tell('answer', x.id); return add('a', x.a, 'Answered from: ' + x.q); };
  const waiting = () => { const d = add('a wait', 'Finding the right answer'), s = document.createElement('span'); s.className = 'dots'; s.setAttribute('aria-hidden', 'true'); s.innerHTML = '<i></i><i></i><i></i>'; d.append(s); toEnd(); return d; };
  const think = fn => { busy = true; go.disabled = true; box.classList.add('thinking'); const wait = waiting(); setTimeout(() => { wait.remove(); box.classList.remove('thinking'); try { fn(); } finally { busy = false; go.disabled = false; } }, reduce ? 0 : 240); };
  const unsure = list => {
    tell('ask', list.map(x => ({ id: x.id, q: x.q, s: 1, tie: true })));
    const d = add('a', B.unsure), p = document.createElement('div'); p.className = 'picks';
    p.innerHTML = list.map(x => `<button type="button" data-id="${esc(x.id)}">${esc(x.q)}</button>`).join('');
    d.append(p); suggested();
  };
  const basic = t => {
    const same = answers.find(x => [x.q, ...(x.also || [])].some(p => plain(p) === plain(t)));
    if (same) { answer(same); chipsFor(search(t).filter(h => h !== same).slice(0, 3)); return; }
    const r = rank(t).filter(i => !aboutThing(t) || explains(i.x, t)), top = r[0], next = r[1];
    if (top && top.k > 0 && (!next || top.k > next.k || (top.j >= .5 && top.j > next.j))) { answer(top.x); chipsFor(search(t).filter(h => h !== top.x).slice(0, 3)); }
    else if (r.length) unsure(r.slice(0, 3).map(i => i.x));
    else { tell('none'); add('a', B.noMatch); suggested(); }
  };
  let lastQ = '';
  const ask = t => {
    t = String(t).trim().slice(0, 300);
    if (!t || busy) return;
    lastQ = t; q.value = ''; add('q', t);
    if (isOff(t)) return think(() => { tell('none'); add('a', B.offLimits); suggested(); });
    tell('ask', scores(t)); think(() => basic(t));
  };
  const pickId = id => { const x = byId(id); if (x && !busy) { add('q', x.q); tell('ask', scores(x.q)); think(() => { answer(x); chipsFor(search(x.q).filter(h => h !== x).slice(0, 3)); }); } };
  log.addEventListener('click', e => { const b = e.target.closest('button[data-id]'); if (b) pickId(b.dataset.id); });
  $('botForm').addEventListener('submit', e => { e.preventDefault(); ask(q.value); });
  // Up brings back the last question; Escape clears the box.
  q.addEventListener('keydown', e => {
    if (e.key === 'ArrowUp' && !q.value && lastQ) { e.preventDefault(); q.value = lastQ; }
    else if (e.key === 'Escape' && q.value) { e.preventDefault(); q.value = ''; q.dispatchEvent(new Event('input')); }
  });
  // the same scoring that finds the answer, run on what is in the box so far
  let typeT = 0;
  q.addEventListener('input', () => { clearTimeout(typeT); typeT = setTimeout(() => { if (!busy) tell('typing', q.value.trim() && !isOff(q.value) ? scores(q.value) : null); }, 40); });
  suggested(); log.scrollTop = 0;

  let demoed = false;
  try { demoed = !!sessionStorage.getItem('dp-demo'); } catch (e) {}
  return {
    // The first time the chat comes on screen, it answers one question by itself to show how it works.
    demo() { if (demoed || busy || box.classList.contains('deep')) return; demoed = true; try { sessionStorage.setItem('dp-demo', '1'); } catch (e) {} pickId(B.homeCard.demo); },
    pick: pickId,
    // every approved answer: its question, its length, and what the bot would suggest after it
    map: () => answers.map(x => ({ id: x.id, q: x.q, words: x.a.split(' ').length, near: search(x.q).filter(h => h !== x).slice(0, 3).map(h => h.id) })),
    focus() { (matchMedia('(pointer:coarse)').matches ? log : q).focus({ preventScroll: true }); },
  };
}
