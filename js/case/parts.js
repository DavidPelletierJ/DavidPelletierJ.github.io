// Pieces more than one case study uses. No words here except control labels.
import { esc, moving, figure } from '../ui.js';

// Every rendered picture comes twice: the whole view, and one framed for a phone held upright.
const SIZE = { dusk: [2200, 1496, 900, 1607], night: [2200, 1496, 900, 1607], first: [2200, 1496, 900, 1607], 'factory-all': [2200, 1238, 840, 1355], 'factory-trouble': [2200, 1238, 840, 1355], 'gap-dark': [2000, 880, 900, 900], 'gap-lit': [2000, 880, 900, 900], 'answers-dark': [2000, 1125, 900, 1440], 'answers-lit': [2000, 1125, 900, 1440] };
export const picture = (n, attrs = '', alt = '') => { const [w, h, pw, ph] = SIZE[n]; return `<picture ${attrs.replace(/ ?(loading|fetchpriority)="\w+"/g, '')}><source media="(max-aspect-ratio:3/4)" srcset="img/world/${n}-phone.webp" width="${pw}" height="${ph}"><img src="img/world/${n}.webp" alt="${esc(alt)}" width="${w}" height="${h}" decoding="async"${/loading/.test(attrs) ? ' loading="lazy"' : ''}${/fetchpriority/.test(attrs) ? ' fetchpriority="high"' : ''}></picture>`; };
// the next project's place, as it rests and as it answers the pointer
export const NEXT = { panorama: { rest: 'dusk', lit: 'night' }, 'factory-link': { rest: 'factory-trouble', lit: 'factory-all' }, 'david-bot-project': { rest: 'answers-dark', lit: 'answers-lit' } };

export const title = (t, cls = 'h2') => `<h2 class="${cls} rise"><span><b>${esc(t)}</b></span></h2>`;
export const lines = (t, cls) => `<h2 class="${cls}">${esc(t)}</h2>`;
export const facts = list => `<ul class="open-facts">${list.map(f => `<li>${esc(f)}</li>`).join('')}</ul>`;
export const rows = (list, cls) => `<dl class="${cls}">${list.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl>`;
// a chapter: its name for the bar, the place behind it, and how far that place is dimmed for reading
export const ch = (cls, { name = '', world, veil = .78 }, inside) => `<section class="ch ${cls}" data-veil="${veil}"${name ? ` data-name="${esc(name)}"` : ''}${world ? ` data-world="${world}"` : ''}>${inside}</section>`;
// a piece of a real screenshot, at its own size: x, y, width and height in the screenshot's pixels, and a narrower piece for phones
const box = ([x, y, w, h]) => `--x:${x};--y:${y};--w:${w};--h:${h}`, small = ([x, y, w, h]) => `--px:${x};--py:${y};--pw:${w};--ph:${h}`;
export const crop = (shot, at, phone, alt, cls = '') => `<span class="crop ${cls}" role="img" aria-label="${esc(alt)}" style="${box(at)};${small(phone)};--iw:${shot.w};--ih:${shot.h}"><img src="${esc(shot.src)}" alt="" width="${shot.w}" height="${shot.h}" loading="lazy" decoding="async"></span>`;
export const enlarge = (s, inner, cls = '') => `<button type="button" class="zoomable ${cls}" data-caption="${esc(s.caption)}" aria-label="Enlarge: ${esc(s.caption)}">${inner}</button>`;
// the project's own picture, waiting under the opening
export const lead = s => ch('shot-ch', { veil: .3 }, `<div class="wrap"><figure class="open-shot">${enlarge(s, `<img src="${esc(s.src)}" alt="${esc(s.alt)}" width="${s.w}" height="${s.h}">`)}<figcaption>${esc(s.caption)}</figcaption></figure></div>`);
export const film = s => figure(s, moving(s) ? 'reel' : 'reel still');
