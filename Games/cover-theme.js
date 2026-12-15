/* A backdrop behind the page and title screen, only for the games it clearly helps.
   It changes no fonts, buttons or canvases. */
(() => {
  const slug = location.pathname.split("/").pop().replace(/\.html$/, "");
  if (!/^(lantern-lake|pond-fisher)$/.test(slug)) return;
  const url = new URL("art/bg/" + slug + ".svg?v=1", document.currentScript.src).href;
  function paint(el) {
    if (el.dataset.dhArt || el.querySelector("canvas") || el.matches("canvas,button,a,input,h1,h2,h3,p,span,svg,img")) return;
    const r = el.getBoundingClientRect();
    if (r.width < innerWidth * .28 || r.height < innerHeight * .5) return;
    el.style.setProperty("background-image", `linear-gradient(rgba(9,8,26,.45),rgba(9,8,26,.45)),url("${url}")`, "important");
    el.style.setProperty("background-size", "cover", "important");
    el.style.setProperty("background-position", "center", "important");
    el.dataset.dhArt = "1";
  }
  addEventListener("load", () => document.querySelectorAll('[id*="overlay" i],[class*="overlay" i],[class*="start-screen" i],[id*="screen" i]').forEach(paint));
})();
