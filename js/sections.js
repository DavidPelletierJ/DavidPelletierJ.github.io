// Builds every section below the hero from content.js (SITE). The case studies are in js/case.
// No text is written here except control labels; the words are the live site's.
import { S, $, esc, reduce, reveal, I, ext, spec, h2, tabs, follow, queue, track } from './ui.js';
import { pc } from './sec-pc.js';
import { mods } from './sec-mods.js';
import { bot } from './sec-bot.js';
import { mountSetup } from './sec-setup.js';

/* ---------- About ----------
   The career line: what came before, where he is now, and what he has said comes next. A small square marks the place. */
function about(el) {
  const G = S.goals, IP = S.inProgress || [], now = S.experience.findIndex(j => j.now);
  const jobs = [...S.experience].reverse();                       // oldest first, so the line reads left to right
  const stops = [
    ...jobs.map(j => ({ when: j.when, title: j.title, now: !!j.now, body: `<div class="stop-top"><h3>${esc(j.title)}</h3><p>${esc(j.place)}</p><p class="when">${esc(j.when)}</p></div><div>${j.now && G.path[0] ? `<p class="stop-lead">${esc(G.path[0].text)}</p>` : ''}<ul class="points">${j.points.map(p => `<li>${esc(p)}</li>`).join('')}</ul></div>` })),
    ...G.path.slice(now >= 0 ? 1 : 0).map(p => ({ when: p.when, title: p.title, ahead: true, body: `<div class="stop-top"><h3>${esc(p.title)}</h3><p class="when">${esc(p.when)}</p></div><div><p class="stop-lead">${esc(p.text)}</p></div>` })),
  ];
  const at0 = Math.max(0, stops.findIndex(x => x.now));
  const panels = [
    ['skills', S.skills.title, `${spec(S.skills.rows)}<p class="note">${esc(S.skills.note)}</p><div class="learn"><h3>${esc(S.learning.title)}</h3><p>${esc(S.learning.text)}</p><ul class="facts">${S.learning.languages.map(t => `<li>${esc(t)}</li>`).join('')}</ul></div>`],
    ['certificates', 'Courses and certificates', `${IP.length ? `<div class="block"><h3>In progress</h3>${IP.map(p => `<div class="prog"><h4>${esc(p.name)}</h4><div class="of"><span>${esc(p.issuer)}</span><span>${+p.done} of ${+p.total} ${esc(p.unit)} complete</span></div><div class="meter" role="img" aria-label="${+p.done} of ${+p.total} ${esc(p.unit)} complete">${Array.from({ length: +p.total }, (_, n) => `<i${n < p.done ? ' class="on"' : ''}></i>`).join('')}</div>${p.note ? `<p class="note">${esc(p.note)}</p>` : ''}</div>`).join('')}</div>` : ''}
<div class="block"><h3>Completed</h3><ul class="certs">${S.certifications.map(c => `<li><h4>${esc(c.name)}</h4><span>${esc(c.issuer)}</span><span class="when">${esc(c.date)}</span>${/^https?:/.test(c.link || '') ? `<a class="under" href="${esc(c.link)}" target="_blank" rel="noopener" aria-label="Verify ${esc(c.name)}">Verify</a>` : ''}</li>`).join('')}</ul></div>
<div class="pair"><div class="block"><h3>${esc(S.upcomingTitle)}</h3><ul class="facts">${S.upcoming.map(t => `<li>${esc(t)}</li>`).join('')}</ul><p class="note">${esc(S.upcomingNote)}</p></div>
<div class="block"><h3>Education</h3>${S.education.map(e => `<h4>${esc(e.school)}</h4>${[[e.program, e.date].filter(Boolean).join(', '), e.result, e.classes].filter(Boolean).map(t => `<p>${esc(t)}</p>`).join('')}`).join('')}<p class="note">${esc(S.educationNote)}</p></div></div>`],
    ['goals', 'Goals', `<p class="goal">${esc(G.headline)}</p>
<div class="pair"><div class="block"><h3>${esc(G.roles.title)}</h3><ul class="facts">${G.roles.list.map(t => `<li>${esc(t)}</li>`).join('')}</ul><p class="note">${esc(G.roles.note)}</p></div><div class="block"><h3>${esc(G.why.title)}</h3>${G.why.text.map(t => `<p>${esc(t)}</p>`).join('')}</div></div>`],
  ];
  el.innerHTML = `<div class="wrap">
<div class="about-top">
  <div class="portrait" data-scroll><img src="${esc(S.aboutPhoto)}" alt="${esc(S.name)}" loading="lazy" decoding="async"></div>
  <div class="about-copy"><h2 class="h2 rise" id="aboutTitle"><span><b>${esc(S.about[0])}</b></span></h2>${S.about.slice(1).map(p => `<p>${esc(p)}</p>`).join('')}</div>
</div>
<div class="career" id="panel-experience" data-scroll>
  <h3 class="career-h">Experience</h3>
  <div class="line" role="tablist" aria-label="Experience" style="--n:${stops.length};--at:${at0};--upto:${at0}"><i class="track" aria-hidden="true"></i><i class="done" aria-hidden="true"></i><i class="seat" aria-hidden="true"></i>${stops.map((x, i) => `<button type="button" role="tab" id="stop-${i}" class="node${x.now ? ' now' : ''}${x.ahead ? ' ahead' : ''}" aria-controls="stopPanel" aria-selected="${i === at0}" tabindex="${i === at0 ? 0 : -1}"><i class="dot" aria-hidden="true"></i><small>${esc(x.when)}</small><b>${esc(x.title)}</b></button>`).join('')}</div>
  <div class="stop" id="stopPanel" role="tabpanel" aria-labelledby="stop-${at0}" tabindex="0">${stops[at0].body}</div>
</div>
</div>
<div class="setup" id="setup"></div>
<div class="wrap">
<div class="about-tabs" role="tablist" aria-label="${esc(S.name)}">${panels.map((p, i) => `<button type="button" role="tab" id="tab-${p[0]}" aria-controls="panel-${p[0]}" aria-selected="${!i}" tabindex="${i ? -1 : 0}">${esc(p[1])}</button>`).join('')}<i class="ink" aria-hidden="true"></i></div>
<div class="about-panels">${panels.map((p, i) => `<div class="about-panel" id="panel-${p[0]}" role="tabpanel" aria-labelledby="tab-${p[0]}" tabindex="0"${i ? ' hidden' : ''}>${p[2]}</div>`).join('')}</div>
</div>`;
  mountSetup($('setup'));
  // the career line
  const line = el.querySelector('.line'), stop = $('stopPanel'), nodes = [...line.querySelectorAll('.node')];
  let cur = at0;
  // on a narrow screen the line runs down the page and its rows differ in height, so the marker's place is measured
  const seat = () => { const h = Math.max(1, line.offsetHeight - 16), y = n => nodes[n].offsetTop + 6, st = line.style; st.setProperty('--my', y(cur) + 'px'); st.setProperty('--ry', (y(cur) / h).toFixed(4)); st.setProperty('--nowy', y(at0) + 'px'); };
  seat(); addEventListener('resize', seat); document.fonts && document.fonts.ready.then(seat); new ResizeObserver(seat).observe(line);
  tabs(line, (i, t) => {
    cur = i; line.style.setProperty('--at', i); seat();
    stop.classList.remove('in'); stop.innerHTML = stops[i].body; stop.setAttribute('aria-labelledby', t.id); void stop.offsetWidth; stop.classList.add('in');
  });
  // the other three
  const list = el.querySelector('.about-tabs'), ink = list.querySelector('.ink'), ps = [...el.querySelectorAll('.about-panel')];
  const place = t => { ink.style.transform = `translateX(${t.offsetLeft}px) scaleX(${t.offsetWidth})`; };
  const pick = tabs(list, (i, t) => { ps.forEach((p, n) => { p.hidden = n !== i; }); place(t); reveal(list, t); follow(); });
  const fit = () => place(list.querySelector('[aria-selected=true]'));
  addEventListener('resize', fit); document.fonts && document.fonts.ready.then(fit); fit();
  addEventListener('dp:tab', e => { const i = panels.findIndex(p => p[0] === e.detail); if (i >= 0) pick(i); });
}

/* ---------- Contact ---------- */
function contact(el, ctx) {
  const C = S.contact, bare = u => u.replace(/^https?:\/\/(www\.)?|\/$/g, ''), brk = t => esc(t).replace(/[@/]/g, '$&<wbr>');   // where a long address may wrap
  el.innerHTML = `<div class="finale" id="finale"><img class="fin-still" id="finStill" alt="" decoding="async"><button class="cube-btn" id="roomBtn" type="button" data-hero-cube aria-label="Send a pulse of light through the room" hidden></button></div>
<div class="wrap contact-grid">
<div class="contact-copy">
  ${h2('contactTitle', C.headline)}
  <p class="lede">${esc(C.text)}</p>
  <ul class="ways">
    <li><a href="mailto:${esc(C.email)}"><b>Email</b><span>${brk(C.email)}</span>${I.arrow}</a><button type="button" class="copy-btn" id="copyMail" aria-label="Copy the email address">${I.copy}<span>Copy</span></button></li>
    <li><a href="${esc(S.linkedin)}" target="_blank" rel="noopener"><b>LinkedIn</b><span>${brk(bare(S.linkedin))}</span>${I.out}</a></li>
    <li><a href="${esc(S.github)}" target="_blank" rel="noopener"><b>GitHub</b><span>${brk(bare(S.github))}</span>${I.out}</a></li>
    <li><a href="connect/"><b>Digital card</b><span>davidpelletierj.com/connect</span>${I.arrow}</a></li>
    <li><a href="${esc(C.resume)}" download="David-Pelletier-Resume.pdf"><b>Résumé</b><span>Download PDF</span>${I.down}</a></li>
  </ul>
  <p class="closing">Let’s build something interesting.</p>
</div>
</div>`;
  $('copyMail').addEventListener('click', async e => {
    const b = e.currentTarget;
    try { await navigator.clipboard.writeText(C.email); b.classList.add('done'); b.querySelector('span').textContent = 'Copied'; ctx.say('Email address copied'); }
    catch (err) { ctx.say('Couldn’t copy. The address is ' + C.email); }
    clearTimeout(b._t); b._t = setTimeout(() => { b.classList.remove('done'); b.querySelector('span').textContent = 'Copy'; }, 1800);
  });
  $('roomBtn').addEventListener('click', () => ctx.pulse());
  // Without the live room (reduced motion, no WebGL 2, or a failure later on) a finished picture of the same view stands here,
  // in the shape that fits the window.
  const fin = $('finStill'), tall = matchMedia('(max-aspect-ratio:23/20)');
  const still = () => { if (document.documentElement.classList.contains('still')) fin.src = tall.matches ? 'img/finale-still-phone.jpg' : 'img/finale-still.jpg'; };
  still(); tall.addEventListener('change', still); addEventListener('dp:still', still);
}

export function build(ctx) {
  pc($('work')); bot($('david-bot')); mods($('mods')); about($('about')); contact($('contact'), ctx);
  $('foot').innerHTML = `<span class="grow">${esc(S.name)}, ${new Date().getFullYear()}</span><a class="link quiet" href="connect/">Connect</a>${ext(S.linkedin, 'LinkedIn', 'link quiet', '')}${ext(S.github, 'GitHub', 'link quiet', '')}`;
  for (const el of document.querySelectorAll('[data-scroll]')) track(el);
  addEventListener('scroll', queue, { passive: true }); addEventListener('resize', queue); follow();
  const io = new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }, { rootMargin: '0px 0px -12% 0px' });
  for (const h of document.querySelectorAll('.rise')) io.observe(h);
}
