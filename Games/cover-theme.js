/* Puts each game's own backdrop art (Games/art/bg) behind its page and title/pause screens.
   It never touches a canvas or anything that holds one, so gameplay drawing is unchanged. */
(() => {
  const slug = location.pathname.split("/").pop().replace(/\.html$/, "");
  const base = document.currentScript.src;
  const url = new URL("art/bg/" + slug + ".svg?v=1", base).href;
  const theme = /*themes*/{"off-brand-beat-battle":["Impact,\"Arial Black\",sans-serif","#ffe14a","#15102b",1,"#5f09eb","#5000b7"],"doug-gp":["\"Trebuchet MS\",Arial,sans-serif","#fff","#e0249c",1,"#f40047","#332097"],"tower-defense":["\"Trebuchet MS\",Arial,sans-serif","#fff","#3b1d73",0,"#009ff4","#4d8e29"],"quiz-rush":["Impact,\"Arial Black\",sans-serif","#ffe14a","#15102b",1,"#f40053","#b7003e"],"fix-it-crew":["Impact,\"Arial Black\",sans-serif","#ffe14a","#15102b",1,"#1863dc","#0051b7"],"bundt-bakery":["Georgia,serif","#fff1c2","#3a2008",0,"#f4ab00","#b7002b"],"farm-idle":["Impact,\"Arial Black\",sans-serif","#fff2d0","#5a2316",0,"#00a0f4","#8f6628"],"goose-gig":["Impact,\"Arial Black\",sans-serif","#ffe14a","#15102b",1,"#f49300","#a43113"],"sparkroot":["Georgia,serif","#fff1c2","#3a2008",0,"#2dc7a9","#1f987c"],"dougworld":["\"Trebuchet MS\",Arial,sans-serif","#fff","#3b1d73",0,"#f4aa00","#006db7"],"honk-empire":["Georgia,serif","#fff1c2","#3a2008",0,"#f4ae00","#b78300"],"shadows-of-ashmere":["Georgia,serif","#fff1c2","#3a2008",0,"#9021d3","#8e2874"],"quiet-woods":["Georgia,serif","#fff1c2","#3a2008",0,"#1d41d6","#204796"],"titlebound":["Georgia,serif","#fff1c2","#3a2008",0,"#c82b42","#915e25"],"throne-room":["Georgia,serif","#fff1c2","#3a2008",0,"#de1639","#912561"],"bubble-grove":["\"Trebuchet MS\",Arial,sans-serif","#fff","#3b1d73",0,"#f4bb00","#b70055"],"starfall-run":["\"Trebuchet MS\",Arial,sans-serif","#fff","#e0249c",1,"#f47600","#4a1b9b"],"crystal-breaker":["\"Trebuchet MS\",Arial,sans-serif","#fff","#e0249c",1,"#4f1dd7","#1f5998"],"ocean-drive":["\"Trebuchet MS\",Arial,sans-serif","#fff","#e0249c",1,"#f47600","#9b1c35"],"racing":["Impact,\"Arial Black\",sans-serif","#ffe14a","#15102b",1,"#e31e11","#a01616"],"pig-clicker":["\"Trebuchet MS\",Arial,sans-serif","#fff","#3b1d73",0,"#f40051","#b78f00"],"rebirth-clicker":["\"Trebuchet MS\",Arial,sans-serif","#fff","#e0249c",1,"#f46500","#2f00b7"],"puzzle":["\"Arial Black\",Arial,sans-serif","#fff","#0d1b45",0,"#13e0b9","#14a297"],"sudoku":["Georgia,serif","#fff1c2","#3a2008",0,"#0065f4","#174c9f"],"gem-garden":["\"Trebuchet MS\",Arial,sans-serif","#fff","#3b1d73",0,"#00b6f4","#509423"],"pipe-parade":["Impact,\"Arial Black\",sans-serif","#ffe14a","#15102b",1,"#00a9f4","#1d5f9a"],"rune-decode":["Georgia,serif","#fff1c2","#3a2008",0,"#3795bd","#29468e"],"brick-bounce":["\"Courier New\",monospace","#fff","#15102b",0,"#234ad1","#288f8a"],"beat-tiles":["\"Trebuchet MS\",Arial,sans-serif","#fff","#e0249c",1,"#11c7e3","#4a2096"],"block-town":["\"Arial Black\",Arial,sans-serif","#fff","#0d1b45",0,"#f43b00","#b77400"],"brick-smash":["Impact,\"Arial Black\",sans-serif","#ffe14a","#15102b",1,"#106be4","#114ea6"],"cave-quest":["\"Courier New\",monospace","#fff","#15102b",0,"#bd6a37","#8e4f29"],"coin-smash":["Impact,\"Arial Black\",sans-serif","#ffe14a","#15102b",1,"#f49200","#b78c00"],"crystal-merge":["\"Trebuchet MS\",Arial,sans-serif","#fff","#3b1d73",0,"#00a1f4","#1200b7"],"fighting-fantasy":["Georgia,serif","#fff1c2","#3a2008",0,"#317dc2","#975320"],"grotto-escape":["\"Courier New\",monospace","#fff","#15102b",0,"#1dbed7","#1c9a85"],"lantern-lake":["Georgia,serif","#fff1c2","#3a2008",0,"#2e4ac6","#58298e"],"pond-fisher":["\"Trebuchet MS\",Arial,sans-serif","#fff","#3b1d73",0,"#00baf4","#8e6b29"],"sky-hop":["\"Trebuchet MS\",Arial,sans-serif","#fff","#3b1d73",0,"#00a0f4","#006db7"],"star-salvo":["\"Courier New\",monospace","#fff","#15102b",0,"#1c4dd7","#a3144f"],"drive-pig":["\"Trebuchet MS\",Arial,sans-serif","#fff","#3b1d73",0,"#009cf4","#4f9126"],"drive-pig-racing3d":["\"Trebuchet MS\",Arial,sans-serif","#fff","#e0249c",1,"#7a05ee","#5b2394"],"wordle":["\"Arial Black\",Arial,sans-serif","#fff","#0d1b45",0,"#f45e00","#ab330b"],"obamify":["\"Arial Black\",Arial,sans-serif","#fff","#0d1b45",0,"#ca2a3a","#224a94"]}/*end*/[slug];
  if (theme) {
    const [font, fill, stroke, italic, a, b] = theme;
    const css = document.createElement("style");
    css.textContent = `
      body h1,body .dh-title-art{font-family:${font}!important;font-style:${italic ? "italic" : "normal"}!important;font-weight:900!important;background:none!important;color:${fill}!important;-webkit-text-fill-color:${fill}!important;-webkit-text-stroke:.14em ${stroke};paint-order:stroke fill;text-shadow:0 .08em 0 #0006!important;filter:none}
      body h1 *,body .dh-title-art *{font-family:inherit!important;background:none!important;color:inherit!important;-webkit-text-fill-color:inherit!important}
      body h2,body h3{font-family:${font}!important}
      body [data-dh-art] button,body button[id*="start" i],body button[id*="play" i],body button[class*="start" i],body button[class*="primary" i]{font-family:${font}!important;background:linear-gradient(180deg,${a},${b})!important;color:#fff!important;-webkit-text-fill-color:#fff!important;border:3px solid #fff!important;box-shadow:0 5px 0 ${stroke},0 10px 18px #0005!important;text-shadow:0 2px 0 #0007}
      body canvas{box-shadow:0 0 0 3px ${a},0 0 28px ${a}88}
      .dh-hero-art{display:block;width:auto;max-width:80%;height:clamp(80px,19vh,180px);margin:0 auto 4px;pointer-events:none;flex:none}`;
    document.head.appendChild(css);
  }
  // titles are not always an <h1>, so also find them by the game's name
  function titles() {
    if (!theme) return [];
    const flat = t => t.toLowerCase().replace(/[^a-z0-9]/g, "");
    const words = slug.split("-"), keys = [flat(slug), words.slice(-2).join("")].filter(k => k.length > 4);
    const found = [...document.querySelectorAll("h1,h2,div,span,strong,p")].filter(e => {
      const t = flat(e.textContent || "");
      return t.length < 40 && keys.some(k => t.startsWith(k)) && parseFloat(getComputedStyle(e).fontSize) >= 20;
    });
    found.forEach(e => e.classList.add("dh-title-art"));
    return found;
  }
  // the cover's characters, above the title
  function hero() {
    if (!theme || document.querySelector(".dh-hero-art") || /^(doug-gp|dougworld|fix-it-crew)$/.test(slug)) return;
    const h = [...titles(), ...document.querySelectorAll("h1")].find(e => e.getBoundingClientRect().width && parseFloat(getComputedStyle(e).fontSize) >= 28);
    if (!h || innerHeight < 480 || !/center/.test(getComputedStyle(h).textAlign)) return;
    const img = document.createElement("img");
    img.className = "dh-hero-art"; img.alt = "";
    img.src = new URL("art/hero/" + slug + ".svg?v=1", base).href;
    h.before(img);
  }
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
  const go = () => { run(); titles(); hero(); setTimeout(() => { run(); titles(); hero(); }, 700); };
  document.readyState === "complete" ? go() : addEventListener("load", go);
  addEventListener("click", () => setTimeout(run, 120), true);
})();
