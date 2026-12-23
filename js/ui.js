// Small helpers every section uses: safe text, icons, pictures and films, tabs, and the scroll follower.
export const S = SITE;   // from content.js
export const $ = id => document.getElementById(id);
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
export const reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
// bring a tab into view inside its own strip, never by scrolling the page
export const reveal = (box, t) => { if (box.scrollWidth <= box.clientWidth + 1) return; const b = box.getBoundingClientRect(), r = t.getBoundingClientRect(); box.scrollTo({ left: box.scrollLeft + r.left - b.left - (b.width - r.width) / 2, behavior: reduce ? 'auto' : 'smooth' }); };
export const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
export const I = {
  arrow: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 10h13M11 4.5 16.5 10 11 15.5"/></svg>',
  out: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M6 14 14 6M7.5 6H14v6.5"/></svg>',
  down: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 3v10M5.5 9 10 13.5 14.5 9M4 17h12"/></svg>',
  chev: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 7.5 10 12.5 15 7.5"/></svg>',
  copy: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M7.5 7.5h8.5V16H7.5zM4 12.5V4h8.5"/></svg>',
  play: 'M3 1l10 6-10 6z', pause: 'M2 1h3.5v12H2zM8.5 1H12v12H8.5z',
};
/** a file the site itself offers */
export const file = (u, t, cls = '') => u ? `<a class="${cls}" href="${esc(u)}" download><span>${t}</span>${I.down}</a>` : '';
export const ext = (u, t, cls = '', icon = I.out) => /^https?:\/\//i.test(u || '') ? `<a class="${cls}" href="${esc(u)}" target="_blank" rel="noopener"><span>${t}</span>${icon}</a>` : '';
export const spec = rows => `<dl class="spec">${rows.map(r => `<div><dt>${esc(r[0])}</dt><dd>${esc(r[1])}</dd></div>`).join('')}</dl>`;
export const tags = list => `<ul class="tags">${list.map(t => `<li>${esc(t)}</li>`).join('')}</ul>`;
// a section's title rises out of its line once, the way the name does in the hero
export const h2 = (id, text) => `<h2 class="h2 rise" id="${id}"><span><b>${esc(text)}</b></span></h2>`;
export const img = (s, extra = '') => `<img loading="lazy" decoding="async" src="${esc(s.src)}" alt="${esc(s.alt)}" width="${+s.size[0]}" height="${+s.size[1]}"${extra}>`;
export const moving = s => s.video && !reduce;
// a video with a file of its own for phones and tablets, some of which can't play 120 frames a second
const reel = s => s.touch && matchMedia('(pointer:coarse)').matches ? s.touch : s.video;
// A picture or a short preview video, with its caption. Pictures open larger when selected.
export const figure = (s, cls = '') => moving(s)
  ? `<figure class="${cls}"><div class="film" style="aspect-ratio:${s.size[0]}/${s.size[1]}"><video src="${esc(reel(s))}" poster="${esc(s.poster)}" aria-label="${esc(s.alt)}" muted loop playsinline preload="none"></video><button type="button" class="hold"></button></div><figcaption>${esc(s.caption)}</figcaption></figure>`
  : `<figure class="${cls}" style="flex-grow:${s.size[0] / s.size[1]}"><button type="button" class="zoomable" aria-label="Enlarge: ${esc(s.fullCaption || s.caption)}" data-caption="${esc(s.fullCaption || s.caption)}"${s.full ? ` data-full="${esc(s.full)}"` : ''}>${img(s)}</button><figcaption>${esc(s.caption)}</figcaption></figure>`;

/* ---------- preview videos: play only while on screen, and stay paused once paused ---------- */
export function player(v, hold) {
  let held = false, seen = false;
  const label = () => { hold.setAttribute('aria-label', v.paused ? 'Play the preview' : 'Pause the preview'); hold.innerHTML = `<svg viewBox="0 0 14 14" aria-hidden="true"><path d="${v.paused ? I.play : I.pause}"/></svg>`; };
  const set = () => { if (seen && !held) v.play().then(label, label); else v.pause(); label(); };
  v.defaultMuted = v.muted = true; v.onplay = v.onpause = label; label();
  hold.onclick = () => { held = !v.paused; seen = true; set(); };
  new IntersectionObserver(e => { seen = e[e.length - 1].isIntersecting; if (v.isConnected) set(); }, { threshold: .3 }).observe(v);
}
export const players = root => { for (const f of root.querySelectorAll('.film')) player(f.querySelector('video'), f.querySelector('.hold')); };

/* ---------- a larger view of any picture ---------- */
let zoom;
export function enlarge(src, alt, caption) {
  if (!zoom) {
    zoom = document.createElement('dialog'); zoom.className = 'zoom';
    zoom.innerHTML = '<button type="button" class="x">Close</button><div class="zoom-pic"><img alt=""></div><p id="zoomCap"></p>'; zoom.setAttribute('aria-labelledby', 'zoomCap');
    document.body.append(zoom);
    zoom.addEventListener('click', e => { if (e.target === zoom || e.target.closest('.x')) zoom.close(); });
  }
  const i = zoom.querySelector('img'); i.src = src; i.alt = alt || '';
  zoom.querySelector('p').textContent = caption || '';
  zoom.showModal();
}
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('.zoomable'); if (!b) return;
  const i = b.querySelector('img.on') || b.querySelector('img');
  enlarge(b.dataset.full || i.currentSrc || i.src, i.alt, b.dataset.caption);
});

/* ---------- tabs: click, arrow keys, Home and End ---------- */
export function tabs(list, onPick) {
  const items = [...list.querySelectorAll('[role=tab]')];
  const pick = (i, focus) => {
    items.forEach((t, n) => { t.setAttribute('aria-selected', n === i); t.tabIndex = n === i ? 0 : -1; });
    if (focus) items[i].focus({ preventScroll: true });
    onPick(i, items[i]);
  };
  list.addEventListener('click', e => { const t = e.target.closest('[role=tab]'); if (t) pick(items.indexOf(t)); });
  list.addEventListener('keydown', e => {
    const i = items.indexOf(document.activeElement); if (i < 0) return;
    const n = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: items.length - 1 }[e.key];
    if (n === undefined) return;
    e.preventDefault(); pick((n + items.length) % items.length, true);
  });
  return pick;
}

/* ---------- things that follow the scroll: each [data-scroll] gets --q from 0 (entering) to 1 (settled) ---------- */
export const followers = [];
export function follow() {
  const vh = innerHeight;
  for (const el of followers) {
    const r = el.getBoundingClientRect();
    if (r.bottom < -200 || r.top > vh + 200) continue;
    const q = reduce ? 1 : Math.min(1, Math.max(0, (vh * .96 - r.top) / (vh * .74)));
    const v = q.toFixed(4); if (el._q === v) continue; el._q = v;
    // a paragraph whose words light up one by one: only the words that change are touched
    if (el._words) { el._words.forEach((w, i) => { const o = Math.min(1, Math.max(.58, (q * el._words.length * 2.4 - i) * .5 + .5)).toFixed(2); if (w._o !== o) w.style.opacity = w._o = o; }); continue; }
    el.style.setProperty('--q', v);
  }
}
let queued = false;
export const queue = () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; follow(); }); } };
export function track(el) { if (!followers.includes(el)) { if (el.hasAttribute('data-words')) el._words = [...el.children]; followers.push(el); } }
/** The dialog that shows a picture larger, while it is open. */
export const zoomed = () => !!(zoom && zoom.open);
