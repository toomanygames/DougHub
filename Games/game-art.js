/* Puts each game's own backdrop art (Games/art/bg) behind its page and title/pause screens.
   It never touches a canvas or anything that holds one, so gameplay drawing is unchanged. */
(() => {
  const slug = location.pathname.split("/").pop().replace(/\.html$/, "");
  const url = new URL("art/bg/" + slug + ".svg?v=1", document.currentScript.src).href;
  const light = c => { const m = c.match(/[\d.]+/g); return m ? (0.299 * m[0] + 0.587 * m[1] + 0.114 * m[2]) > 150 : false; };
  function paint(el) {
    if (el.dataset.dhArt) return;
    // Text sitting on its own card can't clash with the art, so just dim it.
    // Otherwise match the text: darken behind light text, wash out behind dark text.
    const text = el.querySelector("h1,h2,p") || el;
    let carded = false;
    for (let n = text; n && n !== el; n = n.parentElement) {
      const bg = getComputedStyle(n).backgroundColor.match(/[\d.]+/g);
      if (bg && (bg.length < 4 || +bg[3] > .5)) carded = true;
    }
    const tint = carded ? "rgba(9,8,26,.3)" : light(getComputedStyle(text).color) ? "rgba(9,8,26,.58)" : "rgba(255,255,255,.82)";
    el.style.setProperty("background-image", `linear-gradient(${tint},${tint}),url("${url}")`, "important");
    el.style.setProperty("background-size", "cover", "important");
    el.style.setProperty("background-position", "center", "important");
    if (el === document.body) el.style.setProperty("background-attachment", "fixed", "important");
    el.dataset.dhArt = "1";
  }
  function run() {
    paint(document.body);
    document.querySelectorAll('[id*="overlay" i],[class*="overlay" i],[id*="start" i],[class*="start-screen" i],[id*="menu" i],[class*="screen" i],[id*="screen" i],[id*="intro" i],[id*="title" i],[class*="splash" i]').forEach(el => {
      if (el.querySelector("canvas") || el.matches("canvas,button,a,input,h1,h2,h3,p,span,svg,img")) return;
      const r = el.getBoundingClientRect();
      if (r.width < innerWidth * .28 || r.height < innerHeight * .5) return;
      paint(el);
    });
  }
  const go = () => { run(); setTimeout(run, 700); };
  document.readyState === "complete" ? go() : addEventListener("load", go);
  addEventListener("click", () => setTimeout(run, 120), true);
})();
