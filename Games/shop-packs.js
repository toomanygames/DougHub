/* Pack opening and the daily spin. Prices, odds and rewards are decided by the server. */
(function () {
  var hero = document.querySelector("main .hero");
  if (!hero || !window.supabase) return;
  var db = window.supabase.createClient("https://agsqdqcsmsppcdqxlppj.supabase.co", "sb_publishable_Oq1WvEHgoHcjmCBGbEnoYQ_BqYA1p52");
  var art = "https://raw.githubusercontent.com/shorepine/kenney/main/2d/";
  var animal = art + "Animal%20Pack%20Remastered/Round%20%28outline%29/";
  var PACKS = [
    ["snack", "Snack Pack", "characters/snack/churro.svg", "#ff8a3d", "#c2367a", "NEW"],
    ["monster", "Monster Pack", "characters/monster/prism.svg", "#7b4dff", "#1b8f7a", "NEW"],
    ["woodland", "Woodland", animal + "bear.png", "#2f9e5f", "#14505a"],
    ["ocean", "Ocean", animal + "whale.png", "#2a8fd0", "#1c3f8a"],
    ["cosmic", "Wild World", animal + "zebra.png", "#9457e0", "#3f2f86"],
    ["space", "Space", art + "Alien%20UFO%20Pack/shipBlue_manned.png", "#2f93b8", "#332c78"]
  ];
  var COLORS = { common: "#b9c4e8", uncommon: "#4be39a", rare: "#4fb4ff", epic: "#c37bff", legendary: "#ffd23f" };
  var css = document.createElement("style");
  css.textContent = ".sp-open{margin-top:22px}.sp-open h2{margin:0 0 4px;font-size:25px}.sp-open>p{margin:0 0 12px;color:#aab2d6;font-size:13px}" +
    ".sp-row{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:12px}" +
    ".sp-pack{display:flex;flex-direction:column;align-items:center;gap:6px;padding:16px 10px 12px;border:3px solid #ffffff40;border-radius:20px;color:#fff;cursor:pointer;font:900 15px inherit;box-shadow:0 7px 0 #0006;transition:transform .15s;position:relative}" +
    ".sp-pack:hover{transform:translateY(-4px) rotate(-1deg)}.sp-pack:active{transform:translateY(3px);box-shadow:0 2px 0 #0006}.sp-pack img{width:86px;height:86px;object-fit:contain}.sp-pack span{padding:5px 14px;border-radius:99px;background:#0005;font-size:12px}.sp-pack em{position:absolute;top:-9px;right:-6px;padding:3px 9px;border-radius:99px;background:#ffd23f;color:#3a2400;font:900 11px Inter,Arial}" +
    ".sp-spin{display:flex;flex-wrap:wrap;align-items:center;gap:14px;margin-top:18px;padding:14px 18px;border-radius:20px;background:linear-gradient(120deg,#5b33b8,#b83280);border:3px solid #ffffff30}.sp-spin b{font-size:19px}.sp-spin p{margin:2px 0 0;font-size:12px;color:#f3dfff}.sp-spin button{margin-left:auto;padding:12px 24px;border:0;border-radius:14px;background:#ffd23f;color:#3a2400;font-weight:950;cursor:pointer;box-shadow:0 5px 0 #a97800}.sp-spin button:disabled{opacity:.6}.sp-wheel{font-size:44px;line-height:1}.sp-wheel.go{animation:spw 1.2s cubic-bezier(.2,.8,.3,1)}@keyframes spw{to{transform:rotate(1440deg)}}" +
    ".sp-ov{position:fixed;inset:0;z-index:2000;display:grid;place-items:center;background:#05030ff0;text-align:center;color:#fff}.sp-box{width:min(340px,90vw)}.sp-box img{width:200px;height:200px;object-fit:contain}.sp-shake{animation:spk .18s linear infinite}@keyframes spk{0%,100%{transform:rotate(-5deg)}50%{transform:rotate(5deg) scale(1.06)}}" +
    ".sp-glow{border-radius:50%;animation:spp .5s cubic-bezier(.2,1.7,.4,1);box-shadow:0 0 80px 20px var(--c);background:radial-gradient(circle,var(--c),transparent 70%)}@keyframes spp{from{transform:scale(.1) rotate(-90deg)}}" +
    ".sp-box h3{margin:22px 0 4px;font-size:30px}.sp-box .r{font-weight:950;letter-spacing:.2em;color:var(--c)}.sp-box button{margin:16px 5px 0;padding:12px 24px;border:0;border-radius:14px;font-weight:950;cursor:pointer;background:#fff;color:#241a4d}";
  document.head.appendChild(css);
  var sec = document.createElement("section");
  sec.className = "sp-open"; sec.id = "openPacks";
  sec.innerHTML = '<div class="sp-spin"><span class="sp-wheel" id="spWheel">🎡</span><div><b>Daily spin</b><p id="spMsg">Free once a day: win 10 to 75 credits.</p></div><button type="button" id="spBtn">SPIN</button></div>' +
    '<h2 style="margin-top:22px">Open a pack</h2><p>100 credits for one surprise character. Rarer ones are much harder to pull.</p><div class="sp-row">' +
    PACKS.map(function (p) { return '<button type="button" class="sp-pack" data-open="' + p[0] + '" style="background:linear-gradient(160deg,' + p[3] + "," + p[4] + ')">' + (p[5] ? "<em>" + p[5] + "</em>" : "") + '<img src="' + p[2] + '" alt="">' + p[1] + "<span>100 credits</span></button>"; }).join("") + "</div>";
  hero.after(sec);
  function signedIn() {
    return db.auth.getSession().then(function (r) { if (!r.data.session) { location.href = "../log-in.html"; return false; } return true; });
  }
  function balance(n) { var b = document.getElementById("creditBalance"); if (b && n != null) b.textContent = Number(n).toLocaleString(); }
  function reload() { if (window.dhShopReload) window.dhShopReload(); }
  var busy = false;
  function open(p) {
    if (busy) return; busy = true;
    signedIn().then(function (ok) {
      if (!ok) return;
      var ov = document.createElement("div"); ov.className = "sp-ov";
      ov.innerHTML = '<div class="sp-box"><img class="sp-shake" src="' + p[2] + '" alt=""><h3>Opening…</h3></div>';
      document.body.appendChild(ov);
      var wait = new Promise(function (r) { setTimeout(r, 1400); });
      return Promise.all([db.rpc("dh_open_character_pack", { p_pack: p[0] }), wait]).then(function (r) {
        var box = ov.firstChild;
        if (r[0].error) {
          box.innerHTML = "<h3></h3><button>Close</button>";
          box.querySelector("h3").textContent = r[0].error.message;
          box.querySelector("button").onclick = function () { ov.remove(); };
          return;
        }
        var c = r[0].data;
        box.style.setProperty("--c", COLORS[c.rarity] || "#fff");
        box.innerHTML = '<img class="sp-glow" alt=""><h3></h3><div class="r"></div><button data-again>Open another</button><button data-done>Done</button>';
        box.querySelector("img").src = c.art_path;
        box.querySelector("h3").textContent = c.character_name;
        box.querySelector(".r").textContent = c.rarity.toUpperCase();
        balance(c.credits_remaining); reload();
        box.querySelector("[data-done]").onclick = function () { ov.remove(); };
        box.querySelector("[data-again]").onclick = function () { ov.remove(); open(p); };
      });
    }).catch(function (e) { alert(e.message || "Could not open that pack."); }).then(function () { busy = false; });
  }
  sec.addEventListener("click", function (e) {
    var b = e.target.closest("[data-open]");
    if (b) open(PACKS.filter(function (p) { return p[0] === b.dataset.open; })[0]);
  });
  var spin = document.getElementById("spBtn");
  spin.onclick = function () {
    spin.disabled = true;
    signedIn().then(function (ok) {
      if (!ok) return;
      var w = document.getElementById("spWheel"); w.classList.remove("go"); void w.offsetWidth; w.classList.add("go");
      return Promise.all([db.rpc("dh_claim_daily_game", { p_game: "spin" }), new Promise(function (r) { setTimeout(r, 1200); })]).then(function (r) {
        if (r[0].error) throw r[0].error;
        var d = r[0].data;
        document.getElementById("spMsg").textContent = d.claimed ? "You won " + d.credits_awarded + " credits! Come back tomorrow." : "Already spun today. Come back tomorrow.";
        reload();
      });
    }).catch(function (e) { document.getElementById("spMsg").textContent = e.message; spin.disabled = false; });
  };
})();
