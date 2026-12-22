// David Bot: the chat, and behind it one block for every answer it may give (js/lab/network.js).
import { mountBot } from './bot.js';
import { S, $, esc, reduce, fine, I, h2 } from './ui.js';
import { lab } from './labs.js';

export function bot(el) {
  const B = S.bot, W = S.website, text = B.homeCard.text.split(' ');
  el.innerHTML = `<span class="net-tip" id="netTip" aria-hidden="true"></span>
<div class="wrap bot-grid">
<div class="bot-copy">
  ${h2('botTitle', B.homeCard.title)}
  <p class="bot-say" data-scroll data-words>${text.map(w => `<span>${esc(w)}</span>`).join(' ')}</p>
  <ul class="facts">${W.facts.map(t => `<li>${esc(t)}</li>`).join('')}</ul>
  <a class="link" href="#david-bot-project"><span>${esc(B.homeCard.more)}</span>${I.arrow}</a>
  <p class="net-note">${B.answers.length} blocks, one for each answer I’ve approved. ${fine ? 'Point at one to see its question.' : 'Tap one to ask it.'}</p>
</div>
<div class="lab bot-net" id="botNet" aria-hidden="true"></div>
<div class="bot-stage"><div class="chat" id="chat"></div></div>
</div>`;
  const box = $('chat'), net = $('botNet'), tip = $('netTip');
  let field = null; const on = {}; for (const k of ['typing', 'ask', 'answer', 'none']) on[k] = x => { field && field[k](x); if ((k === 'typing' || k === 'ask') && !(x && x[0] && x[0].tie)) dispatchEvent(new CustomEvent('dp:bot', { detail: { list: x || [], live: k === 'typing' } })); };
  const api = mountBot(box, S, on);
  net.addEventListener('lab:fail', () => { field = null; el.classList.remove('net-on'); el.classList.add('net-gone'); });
  lab('network', net, { input: el, data: { map: api.map(), chat: box, copy: el.querySelector('.bot-copy'), pick: id => api.pick(id) } }).then(a => { field = a; el.classList.add('net-on'); }, () => {});
  // pointing at a block shows which question it answers; pressing it asks that question
  net.addEventListener('lab:hover', e => {
    const d = e.detail; el.classList.toggle('over-block', !!d); tip.classList.toggle('on', !!d); if (!d) return;
    tip.textContent = d.q; const w = tip.offsetWidth, edge = box.getBoundingClientRect().left - net.getBoundingClientRect().left; tip.style.transform = `translate(${Math.round(Math.min((d.x < edge && edge > w + 24 ? edge : net.clientWidth) - w - 12, Math.max(12, d.x - w / 2)))}px,${Math.round(net.getBoundingClientRect().top - el.getBoundingClientRect().top + d.y - d.r - 14)}px) translateY(-100%)`;
  });
  // the light has arrived: the panel takes it for a moment
  net.addEventListener('lab:land', () => { box.classList.add('got'); clearTimeout(box._g); box._g = setTimeout(() => box.classList.remove('got'), 900); });
  // the panel stays square to the reader; only the light on it follows the cursor
  if (fine && !reduce) el.addEventListener('pointermove', e => {
    const r = box.getBoundingClientRect();
    box.style.setProperty('--mx', (e.clientX - r.left) + 'px'); box.style.setProperty('--my', (e.clientY - r.top) + 'px');
  }, { passive: true });
  new IntersectionObserver((e, io) => { if (e[0].isIntersecting) { io.disconnect(); setTimeout(() => api.demo(), 500); } }, { threshold: .55 }).observe(box);
  addEventListener('dp:ask', () => setTimeout(() => api.focus(), 400));
  el.querySelector('#botQ').addEventListener('focus', () => box.classList.add('lit'));
  el.querySelector('#botQ').addEventListener('blur', () => box.classList.remove('lit'));
}
