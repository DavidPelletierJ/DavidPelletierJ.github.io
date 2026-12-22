// The PC David built, in 3D: whole, or taken apart to look at each part.
// The words are all here as normal HTML: a list that chooses a part, and a card for every part. The picture (js/lab/computer.js)
// follows them. On a narrow screen the list and the cards are one strip that swipes, and the card in view chooses the part.
// Without WebGL a still picture stands in, and every card is shown at once.
import { esc, I, reduce } from './ui.js';
import { lab } from './labs.js';

// id (the order is the scene's), part, model, what it does, published specs
const PARTS = [
  ['processor', 'Processor', 'AMD Ryzen 9 7900X', 'Runs every program’s instructions.', [['Cores', '12'], ['Threads', '24'], ['Base speed', '4.7 GHz'], ['Boost speed', 'Up to 5.6 GHz']]],
  ['graphics', 'Graphics card', 'NVIDIA GeForce RTX 5070 Ti', 'Draws everything on the screen. Also used for 3D work.', [['Memory', '16 GB GDDR7'], ['CUDA cores', '8,960']]],
  ['motherboard', 'Motherboard', 'MSI MAG B850 Tomahawk Max WiFi', 'Connects every part.', [['Socket', 'AM5'], ['Memory', 'DDR5'], ['Graphics slot', 'PCIe 5.0'], ['Wireless', 'Wi-Fi 7'], ['Wired network', '5 Gbps']]],
  ['memory', 'Memory', '64 GB DDR5-6000', 'Holds what is open right now.', [['Size', '64 GB'], ['Sticks', 'Two, 32 GB each'], ['Type', 'DDR5-6000']]],
  ['storage', 'Storage', 'WD_BLACK SN850X', 'Keeps files and programs when the power is off.', [['Size', '2 TB'], ['Type', 'NVMe SSD'], ['Connection', 'PCIe 4.0'], ['Read speed', 'Up to 7,300 MB/s']]],
  ['cooling', 'Cooling', 'Corsair liquid cooler', 'Carries heat from the processor to the radiator, where fans blow it away.', []],
  ['power', 'Power supply', 'Seasonic PRIME TX-1000', 'Turns wall power into the steady voltages the parts need.', [['Output', '1,000 W'], ['Rating', '80 PLUS Titanium']]],
  ['case', 'Case', 'Vetroo AL700', 'Holds all the parts.', [['Size', 'Mid tower'], ['Panels', 'Tempered glass'], ['Radiator', 'Room for 360 mm on top']]],
];
const N = PARTS.length, back = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M17 10H4M9 4.5 3.5 10 9 15.5"/></svg>';
let api = null, chosen = -1, apart = 0;

export function mountSetup(el) {
  el.innerHTML = `<div class="wrap setup-in">
<div class="setup-head"><h3 class="setup-h rise"><span><b>My setup</b></span></h3><p>I built this computer, and I work on it.</p></div>
<div class="lab setup-lab"><span class="setup-tag" aria-hidden="true"></span></div>
<div class="setup-ctl">
  <button type="button" class="btn ghost setup-go"><span class="on">Take it apart</span><span aria-hidden="true">Put it back together</span></button>
  <button type="button" class="btn ghost setup-go setup-power"><span class="on">Switch it on</span><span aria-hidden="true">Switch it off</span></button>
  <label class="setup-range"><span>Assembly</span><input type="range" min="0" max="100" step="1" value="0" aria-valuetext="Whole"></label>
</div>
<div class="setup-strip">
  <ul class="setup-index">${PARTS.map((p, i) => `<li><button type="button" id="part-b-${p[0]}" aria-expanded="false" aria-controls="part-${p[0]}" data-i="${i}"><b>${esc(p[1])}</b><span>${esc(p[2])}</span></button></li>`).join('')}</ul>
  <ul class="setup-cards">${PARTS.map((p, i) => `<li class="setup-card" id="part-${p[0]}"><h4>${esc(p[1])}</h4><p class="model">${esc(p[2])}</p><p class="does">${esc(p[3])}</p>${p[4].length ? `<dl>${p[4].map(r => `<div><dt>${esc(r[0])}</dt><dd>${esc(r[1])}</dd></div>`).join('')}</dl>` : ''}<p class="setup-nav"><button type="button" data-step="-1" aria-label="Previous part">${back}</button><button type="button" data-step="1" aria-label="Next part">${I.arrow}</button><span aria-hidden="true">${i + 1} of ${N}</span><button type="button" class="link" data-step="0">Show all</button></p></li>`).join('')}</ul>
</div>
<p class="note setup-note">Drawn from original, simplified shapes. Not exact product models.</p>
</div>`;
  const q = s => el.querySelector(s), stage = q('.setup-lab'), go = q('.setup-go'), range = q('input'), strip = q('.setup-strip'), index = [...el.querySelectorAll('.setup-index button')], cards = [...el.querySelectorAll('.setup-card')], tag = q('.setup-tag');
  const small = matchMedia('(max-width:900px),(max-aspect-ratio:1/1)');

  /* where the picture may put things, in pixels of its own box */
  function rects() {
    { const a = q('.setup-index').getBoundingClientRect(), b = stage.getBoundingClientRect(); stage.style.setProperty('--edge', Math.round(a.right - b.left) + 'px'); }   // where the picture has to have faded out by
    const s = stage.getBoundingClientRect(), W = s.width, H = s.height;
    if (small.matches) return { whole: [W * .1, H * .05, W * .9, H * .88], all: [W * .04, H * .05, W * .96, H * .9], one: [W * .08, H * .06, W * .92, H - 72], mark: [W - (innerHeight < 480 && innerWidth > innerHeight ? 54 : 34), H - 34, 15] };
    const side = q('.setup-ctl').getBoundingClientRect().right - s.left, r = q('.setup-in').getBoundingClientRect().right - s.left, c = q('.setup-cards').getBoundingClientRect(), x = c.left - s.left, top = 76;
    return { whole: [side + (r - side) * .1, H * .11, r - (r - side) * .14, H * .84], all: [side + 34, H * .07, Math.min(W - 24, r + (W - r) * .4), H * .91], one: [side + 44, top + 20, x - 66, H * .93], mark: [x - 32, c.top - s.top + 17, 17] };
  }

  /* ---- one part, or all of them ---- */
  function show(i, from) {
    if (i === chosen) return; const was = chosen; chosen = i;
    index.forEach((b, n) => b.setAttribute('aria-expanded', n === i)); cards.forEach((c, n) => c.classList.toggle('on', n === i)); el.classList.toggle('picked', i >= 0);
    if (i >= 0) tag.textContent = PARTS[i][1]; tag.classList.toggle('on', i >= 0);
    if (api) { api.choose(i); if (i >= 0) state(true); }
    if (small.matches && from !== 'swipe') slide(i + 1);
    if (i < 0 && was >= 0 && from === 'panel') index[was].focus({ preventScroll: true });
  }
  const step = d => { const to = (chosen + d + N) % N, b = document.activeElement && document.activeElement.dataset.step; show(to, 'panel'); if (b) { const n = cards[to].querySelector(`[data-step="${b}"]`); n && n.focus({ preventScroll: true }); } };
  el.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.i) { const i = +b.dataset.i; show(i === chosen && !small.matches ? -1 : i); }
    else if (b.dataset.step) { if (b.dataset.step === '0') show(-1, 'panel'); else step(+b.dataset.step); }
  });
  q('.setup-index').addEventListener('keydown', e => { const i = index.indexOf(document.activeElement), n = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: N - 1 }[e.key]; if (i < 0 || n === undefined) return; e.preventDefault(); index[(n + N) % N].focus({ preventScroll: true }); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && chosen >= 0 && !document.querySelector('dialog[open],.sheet.open')) show(-1, el.querySelector('.setup-cards').contains(document.activeElement) ? 'panel' : ''); });

  /* ---- taking apart: the button and the slider hold the same number ---- */
  let open = false, early = null;      // early: what was asked for before the picture had arrived
  const swap = (btn, on) => { const [a, b] = btn.children; a.classList.toggle('on', !on); b.classList.toggle('on', on); a.setAttribute('aria-hidden', on); b.setAttribute('aria-hidden', !on); }, state = on => { open = on; swap(go, on); };
  const mark = v => { apart = v; const n = Math.round(v * 100); range.value = n; range.style.setProperty('--v', v); range.setAttribute('aria-valuetext', n === 0 ? 'Whole' : n === 100 ? 'Taken apart' : `${n}% apart`); };
  go.addEventListener('click', () => { const on = !open; if (!on) show(-1); state(on); if (api) api.open(on); else { mark(on ? 1 : 0); early = a => a.open(on); } });
  range.addEventListener('input', () => { const v = range.value / 100; if (v < .999) show(-1); range.style.setProperty('--v', v); state(v > .5); if (api) api.scrub(v); else { mark(v); early = a => a.scrub(v); } });

  // the arrow keys move it in steps that can be seen
  range.addEventListener('keydown', e => { const d = { ArrowRight: 5, ArrowUp: 5, ArrowLeft: -5, ArrowDown: -5 }[e.key]; if (!d) return; e.preventDefault(); range.value = +range.value + d; range.dispatchEvent(new Event('input')); });

  /* ---- the strip on a narrow screen ---- */
  let aim = -1, wait = 0;
  const places = () => [q('.setup-index'), ...cards], centre = c => c.offsetLeft + c.offsetWidth / 2 - strip.clientWidth / 2;
  function slide(n) { const c = places()[n]; aim = n; clearTimeout(wait); wait = setTimeout(() => { aim = -1; }, 700); strip.scrollTo({ left: centre(c), behavior: reduce ? 'auto' : 'smooth' }); }
  strip.addEventListener('scroll', () => {
    if (!small.matches) return; const x = strip.scrollLeft, list = places(); let n = 0, best = 1e9; list.forEach((c, i) => { const d = Math.abs(Math.max(0, Math.min(centre(c), strip.scrollWidth - strip.clientWidth)) - x); if (d < best) { best = d; n = i; } });
    if (aim >= 0) { if (n === aim && best < 4) aim = -1; return; }      // on its way to a chosen card: the ones it passes are not chosen
    show(n - 1, 'swipe');
  }, { passive: true });
  small.addEventListener('change', () => { strip.scrollLeft = 0; if (small.matches && chosen >= 0) slide(chosen + 1); });

  /* ---- the picture ---- */
  const flat = () => { el.classList.add('flat'); api = null; const s = matchMedia('(max-width:900px)').matches ? ['img/setup-still-phone.jpg', 1080, 1120] : ['img/setup-still.jpg', 2000, 1125];
    if (!q('.setup-still')) { const i = new Image(s[1], s[2]); i.className = 'setup-still'; i.alt = 'The computer taken apart: case, motherboard, processor, memory, storage, graphics card, cooler and power supply.'; i.loading = 'lazy'; i.decoding = 'async'; i.src = s[0]; stage.after(i); } };
  stage.addEventListener('lab:fail', flat);
  stage.addEventListener('lab:apart', e => mark(e.detail));
  stage.addEventListener('lab:pick', e => show(e.detail === chosen ? -1 : e.detail));
  stage.addEventListener('lab:hover', e => { stage.classList.toggle('over', e.detail >= 0); index.forEach((b, i) => b.classList.toggle('near', i === e.detail)); });
  index.forEach((b, i) => { b.addEventListener('pointerenter', e => { if (api && e.pointerType === 'mouse') api.hover(i); }); b.addEventListener('pointerleave', () => api && api.hover(-1)); });
  const pw = q('.setup-power'); pw.addEventListener('click', () => { if (api) api.power(); else { early = (was => a => { was && was(a); a.power(); })(early); } }); stage.addEventListener('lab:power', e => { swap(pw, e.detail); }); stage.addEventListener('lab:cube', e => stage.classList.toggle('over', e.detail));
  lab('computer', stage, { data: { rects } }).then(a => { api = a; el.classList.add('live'); if (early) early(a); if (chosen >= 0) { a.choose(chosen); state(true); } document.fonts && document.fonts.ready.then(() => a.reframe()); }, flat);
}

/** What the picture is showing, for the developer panel. Triangles are counted from the parts' own geometry. */
export function describe() {
  const parts = (api ? api.parts() : []).map(p => ({ ...p, name: (PARTS.find(q => q[0] === p.id) || [0, p.id])[1] }));
  return { parts, triangles: parts.reduce((s, p) => s + p.triangles, 0), apart, chosen: chosen >= 0 ? PARTS[chosen][0] : null };
}
