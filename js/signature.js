/* One light, many places.
   The teal cube is a physical thing in the room at the top of the page, and again at the end. Between the two the page
   has no travelling object. Each section owns a small indicator in its own layout: the view selector under the app, David
   Bot's status light, the amber selection in the list of mods, the marker on the career line. Exactly one of them is lit
   at a time, and which one comes from the scroll position alone. So a link into the middle of the page, a refresh halfway
   down, a fast scroll, a scroll back up and a resize all give the same picture, and nothing ever crosses the text. */
const PLACES = [['home', 'home', 0], ['work', 'pc', .3], ['david-bot', 'bot', .5], ['mods', 'mods', .5], ['about', 'about', .5], ['contact', 'contact', .5]];

/** @param {(now:string, before:string)=>void} [onChange] */
export function mountSignature(onChange) {
  const html = document.documentElement;
  const places = PLACES.map(([id, key, line]) => [document.getElementById(id), key, line]).filter(p => p[0]);
  let at = '', queued = false;
  function read() {
    queued = false;
    // the light belongs to the section that holds the middle of the screen: the last one whose top has come up past
    // halfway. The first hand-over is later (the top third), so the cube keeps its light until the room has nearly left.
    // A link into the page puts a section's top at the top of the screen, so it always lands in the right state.
    let key = 'home';
    for (const [el, k, line] of places) if (el.getBoundingClientRect().top <= innerHeight * line) key = k;
    if (key === at) return;
    const before = at; at = key; html.dataset.sig = key;
    onChange && onChange(key, before);
  }
  const ask = () => { if (!queued) { queued = true; requestAnimationFrame(read); } };
  for (const ev of ['scroll', 'resize', 'hashchange', 'popstate', 'pageshow', 'load', 'dp:stage']) addEventListener(ev, ask, { passive: true });
  document.fonts && document.fonts.ready.then(ask);
  read();
  return { get at() { return at; }, read };
}
