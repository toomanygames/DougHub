/* DougHub Progress: streaks, XP levels, daily quests, daily chest, stickers, badges.
   Saved on this device (localStorage). No sound. Safe to load on any page. */
(function () {
  if (window.__dhEngage) return;
  var KEY = "dh_engage_v1";
  var path = location.pathname.toLowerCase();
  var file = path.split("/").pop() || "index.html";
  var inGames = /\/games\//.test(path);
  var NON_GAME = /^(shop|character-editor|daily-arcade|journey|index|dougworld)\.html$/;
  var isGamePage = inGames && /\.html$/.test(file) && !NON_GAME.test(file);
  var qs = location.search;
  if (/mute=1/.test(qs) && /audit=1/.test(qs)) return;

  function today(d) { d = d || new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  function daysBetween(a, b) { return Math.round((new Date(b + "T12:00:00") - new Date(a + "T12:00:00")) / 864e5); }
  function load() {
    try { var s = JSON.parse(localStorage.getItem(KEY) || "null"); if (s && s.v === 1) return s; } catch (e) {}
    return { v: 1, xp: 0, streak: 0, best: 0, last: "", days: [], games: [], pages: {}, minutes: 0, stickers: [], badges: [], chests: 0, questDays: 0, day: null };
  }
  var S = load();
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }

  var STICKERS = ["🐷", "🦆", "🦊", "🐙", "🦄", "🐸", "🐼", "🦖", "🚀", "🎮", "🍩", "🍕", "🌈", "⚡", "💎", "👑", "🔥", "🎧", "🧀", "🛸", "🏆", "🪐", "🎈", "🍀"];
  var TITLES = ["Newcomer", "Explorer", "Regular", "Player", "Gamer", "Tinkerer", "Creator", "Veteran", "Champion", "Legend"];
  function titleFor(l) { return TITLES[Math.min(TITLES.length - 1, Math.floor((l - 1) / 3))]; }
  function need(l) { return 80 + 40 * l; }
  function levelInfo() {
    var l = 1, xp = S.xp;
    while (xp >= need(l)) { xp -= need(l); l++; }
    return { level: l, into: xp, need: need(l) };
  }

  var QUESTS = [
    { id: "play1", text: "Play a game", goal: 1, xp: 30, key: "g" },
    { id: "play2", text: "Play 2 different games", goal: 2, xp: 60, key: "g" },
    { id: "fresh", text: "Try a game you've never played", goal: 1, xp: 60, key: "f" },
    { id: "time5", text: "Spend 5 minutes on DougHub", goal: 5, xp: 40, key: "m" },
    { id: "time15", text: "Spend 15 minutes on DougHub", goal: 15, xp: 80, key: "m" },
    { id: "pages4", text: "Visit 4 different pages", goal: 4, xp: 40, key: "p" },
    { id: "make", text: "Open DougCode, Video Editor or Music Maker", goal: 1, xp: 50, key: "c" },
    { id: "social", text: "Check chat, the forum or DMail", goal: 1, xp: 40, key: "s" }
  ];
  function seed(str) { var h = 2166136261; for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function rng(n) { return function () { n = (Math.imul(n, 1664525) + 1013904223) >>> 0; return n / 4294967296; }; }
  function pickQuests(day) {
    var r = rng(seed(day)), pool = QUESTS.slice();
    for (var i = pool.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)); var t = pool[i]; pool[i] = pool[j]; pool[j] = t; }
    var out = [], keys = {};
    for (var k = 0; k < pool.length && out.length < 3; k++) {
      if (keys[pool[k].key]) continue;
      keys[pool[k].key] = 1; out.push(pool[k].id);
    }
    return out;
  }

  var BADGES = [
    { id: "first", icon: "🎮", name: "First game", test: function () { return S.games.length >= 1; } },
    { id: "g10", icon: "🕹️", name: "10 games tried", test: function () { return S.games.length >= 10; } },
    { id: "g25", icon: "🏟️", name: "25 games tried", test: function () { return S.games.length >= 25; } },
    { id: "s3", icon: "🔥", name: "3-day streak", test: function () { return S.streak >= 3; } },
    { id: "s7", icon: "☄️", name: "7-day streak", test: function () { return S.streak >= 7; } },
    { id: "s30", icon: "🌋", name: "30-day streak", test: function () { return S.streak >= 30; } },
    { id: "l5", icon: "⭐", name: "Reach level 5", test: function () { return levelInfo().level >= 5; } },
    { id: "l10", icon: "🌟", name: "Reach level 10", test: function () { return levelInfo().level >= 10; } },
    { id: "t60", icon: "⏱️", name: "1 hour on DougHub", test: function () { return S.minutes >= 60; } },
    { id: "q3", icon: "📜", name: "3 days of quests", test: function () { return S.questDays >= 3; } },
    { id: "st12", icon: "🃏", name: "12 stickers", test: function () { return S.stickers.length >= 12; } },
    { id: "st24", icon: "💠", name: "All stickers", test: function () { return S.stickers.length >= STICKERS.length; } }
  ];

  /* ---------- state changes ---------- */
  function dayState() {
    var t = today();
    if (!S.day || S.day.date !== t) {
      S.day = { date: t, ids: pickQuests(t), prog: {}, done: {}, games: [], pages: [], mins: 0, secs: 0, timeXp: 0, chest: false };
    }
    return S.day;
  }
  function addXp(n, why, quiet) {
    var before = levelInfo().level;
    S.xp += n; save();
    var after = levelInfo().level;
    if (!quiet) toast("+" + n + " XP", why || "");
    if (after > before) { confetti(36); toast("Level " + after + "!", "You are now a " + titleFor(after), true); }
    checkBadges();
    refresh();
  }
  function checkBadges() {
    BADGES.forEach(function (b) {
      if (S.badges.indexOf(b.id) < 0 && b.test()) {
        S.badges.push(b.id); save();
        setTimeout(function () { toast(b.icon + " Badge: " + b.name, "+40 XP", true); confetti(18); S.xp += 40; save(); refresh(); }, 600);
      }
    });
  }
  function questProgress(q) {
    var d = dayState();
    if (q.key === "g") return Math.min(q.goal, d.games.length);
    if (q.key === "f") return Math.min(q.goal, d.fresh || 0);
    if (q.key === "m") return Math.min(q.goal, d.mins);
    if (q.key === "p") return Math.min(q.goal, d.pages.length);
    if (q.key === "c") return Math.min(q.goal, d.made || 0);
    if (q.key === "s") return Math.min(q.goal, d.social || 0);
    return 0;
  }
  function evalQuests() {
    var d = dayState(), all = true;
    d.ids.forEach(function (id) {
      var q = QUESTS.filter(function (x) { return x.id === id; })[0];
      if (!q) return;
      if (!d.done[id] && questProgress(q) >= q.goal) { d.done[id] = true; save(); addXp(q.xp, "Quest: " + q.text); }
      if (!d.done[id]) all = false;
    });
    if (all && !d.chest && !d.chestReady) { d.chestReady = true; S.questDays++; save(); toast("🎁 Daily chest ready!", "Open it from your progress panel", true); confetti(24); checkBadges(); }
  }
  function track(kind, id) {
    var d = dayState();
    if (kind === "game") {
      id = String(id || file);
      if (d.games.indexOf(id) < 0) d.games.push(id);
      if (S.games.indexOf(id) < 0) { S.games.push(id); d.fresh = (d.fresh || 0) + 1; addXp(15, "New game tried!"); }
      else addXp(5, "Game played", true);
    } else if (kind === "page") {
      if (d.pages.indexOf(id) < 0) { d.pages.push(id); S.pages[id] = 1; }
    } else if (kind === "make") d.made = 1;
    else if (kind === "social") d.social = 1;
    save(); evalQuests(); refresh();
  }

  function dailyVisit() {
    var t = today();
    if (S.last === t) return;
    var gap = S.last ? daysBetween(S.last, t) : 99;
    S.streak = gap === 1 ? S.streak + 1 : 1;
    if (S.streak > S.best) S.best = S.streak;
    S.last = t;
    S.days = (S.days || []).concat([t]).slice(-14);
    save();
    var bonus = 20 + Math.min(S.streak, 10) * 5;
    setTimeout(function () {
      addXp(bonus, S.streak > 1 ? "🔥 " + S.streak + "-day streak!" : "Welcome back!");
      if (S.streak > 1) confetti(14);
    }, 900);
  }

  var idle = Date.now();
  ["mousemove", "keydown", "pointerdown", "touchstart", "scroll"].forEach(function (e) { addEventListener(e, function () { idle = Date.now(); }, { passive: true }); });
  setInterval(function () {
    if (document.visibilityState !== "visible" || Date.now() - idle > 90000) return;
    var d = dayState();
    d.secs += 15; S.secsTotal = (S.secsTotal || 0) + 15;
    if (d.secs >= 60) {
      d.secs -= 60; d.mins++; S.minutes++;
      if (d.timeXp < 300) { d.timeXp += 3; S.xp += 3; }
      save(); evalQuests(); checkBadges(); refresh();
    } else save();
  }, 15000);

  /* ---------- play credits: playing a game earns shop credits (server limits it) ---------- */
  var PLAY_URL = "https://agsqdqcsmsppcdqxlppj.supabase.co", PLAY_KEY = "sb_publishable_Oq1WvEHgoHcjmCBGbEnoYQ_BqYA1p52";
  var playSecs = 0, playTried = false, playSlug = file.replace(/\.html$/, "").toLowerCase();
  function playToken() {
    try {
      var t = JSON.parse(localStorage.getItem("sb-agsqdqcsmsppcdqxlppj-auth-token") || "null");
      if (!t || !t.access_token) return null;
      if (t.expires_at && t.expires_at * 1000 < Date.now()) return null;
      return t.access_token;
    } catch (e) { return null; }
  }
  function claimPlayCredits() {
    playTried = true;
    var token = playToken();
    if (!token) return; // not signed in: no credits, no nag
    var stamp = "dh_play_credit_" + today() + "_" + playSlug;
    try { if (localStorage.getItem(stamp)) return; } catch (e) {}
    fetch(PLAY_URL + "/rest/v1/rpc/dh_claim_play_credits", {
      method: "POST",
      headers: { apikey: PLAY_KEY, Authorization: "Bearer " + token, "Content-Type": "application/json" },
      body: JSON.stringify({ p_game: playSlug, p_seconds: playSecs })
    }).then(function (r) { return r.ok ? r.json() : null; }).then(function (res) {
      if (!res) return;
      try { localStorage.setItem(stamp, "1"); } catch (e) {}
      if (res.claimed) { toast("🪙 +" + res.credits_awarded + " credits", "Thanks for playing! Spend them in the Shop.", true); }
    }).catch(function () {});
  }
  if (isGamePage) {
    setInterval(function () {
      if (playTried || document.visibilityState !== "visible" || Date.now() - idle > 90000) return;
      playSecs += 5;
      if (playSecs >= 90) claimPlayCredits();
    }, 5000);
  }

  /* ---------- chest ---------- */
  function openChest() {
    var d = dayState();
    if (!d.chestReady || d.chest) return;
    d.chest = true;
    var free = STICKERS.filter(function (s) { return S.stickers.indexOf(s) < 0; });
    var got = free.length ? free[Math.floor(Math.random() * free.length)] : STICKERS[Math.floor(Math.random() * STICKERS.length)];
    var fresh = S.stickers.indexOf(got) < 0;
    if (fresh) S.stickers.push(got);
    S.chests++; save();
    var m = document.getElementById("dhe-chest");
    if (m) m.remove();
    m = document.createElement("div"); m.id = "dhe-chest"; m.className = "dhe-modal";
    m.innerHTML = '<div class="dhe-chest-card"><div class="dhe-chest-emoji">' + got + '</div><h3>' + (fresh ? "New sticker!" : "Duplicate sticker") + '</h3><p>' + S.stickers.length + " of " + STICKERS.length + ' collected · +100 XP</p><button type="button">Nice!</button></div>';
    m.onclick = function (e) { if (e.target === m || e.target.tagName === "BUTTON") m.remove(); };
    document.body.appendChild(m);
    confetti(60);
    addXp(100, "Daily chest", true);
    evalQuests(); refresh();
  }

  /* ---------- UI ---------- */
  var CSS = "" +
    ".dhe-pill{position:fixed;right:14px;bottom:14px;z-index:9000;display:flex;align-items:center;gap:8px;padding:7px 11px 7px 9px;border:1px solid #ffffff2e;border-radius:999px;background:linear-gradient(120deg,#1c1f45f2,#2a1d55f2);color:#fff;font:800 12px Inter,Arial,sans-serif;cursor:pointer;box-shadow:0 8px 26px #0007;backdrop-filter:blur(10px)}" +
    ".dhe-pill:hover{border-color:#b5a4ff}.dhe-pill .f{font-size:14px}.dhe-lv{min-width:22px;height:22px;display:grid;place-items:center;border-radius:50%;background:linear-gradient(135deg,#8a70ff,#d06ae0);font-size:11px}" +
    ".dhe-bar{width:54px;height:6px;border-radius:9px;background:#ffffff22;overflow:hidden}.dhe-bar i{display:block;height:100%;background:linear-gradient(90deg,#ffd36a,#ff8a5c);border-radius:9px;transition:width .5s}" +
    ".dhe-dot{position:absolute;right:6px;top:3px;width:9px;height:9px;border-radius:50%;background:#ff5c7a;box-shadow:0 0 0 2px #1c1f45}" +
    ".dhe-panel{position:fixed;right:14px;bottom:62px;z-index:9001;width:min(340px,calc(100vw - 28px));max-height:calc(100dvh - 90px);overflow:auto;padding:15px;border:1px solid #ffffff2b;border-radius:18px;background:linear-gradient(150deg,#1c1f45,#10132b);color:#fff;font:600 12px Inter,Arial,sans-serif;box-shadow:0 22px 60px #000a}" +
    ".dhe-panel[hidden]{display:none}.dhe-panel h4{margin:14px 0 7px;font-size:10px;letter-spacing:.14em;color:#aaa4ff;font-weight:900;text-transform:uppercase}" +
    ".dhe-top{display:flex;align-items:center;gap:11px}.dhe-top .dhe-lv{width:42px;height:42px;font-size:19px}.dhe-top b{display:block;font-size:15px}.dhe-top small{color:#aab0d0;font-size:10px}" +
    ".dhe-xp{height:9px;margin-top:10px;border-radius:9px;background:#ffffff1e;overflow:hidden}.dhe-xp i{display:block;height:100%;background:linear-gradient(90deg,#ffd36a,#ff8a5c);transition:width .5s}.dhe-xpt{display:flex;justify-content:space-between;margin-top:4px;color:#9aa2c6;font-size:10px}" +
    ".dhe-week{display:flex;gap:5px;margin-top:6px}.dhe-week span{flex:1;height:26px;display:grid;place-items:center;border-radius:8px;background:#ffffff10;color:#7d86ad;font-size:9px;font-weight:900}.dhe-week span.on{background:linear-gradient(135deg,#ff9a4d,#ff5c7a);color:#fff}" +
    ".dhe-q{display:flex;align-items:center;gap:9px;margin-bottom:7px;padding:9px 10px;border-radius:11px;background:#ffffff0d}.dhe-q.done{background:#1e8e6830}.dhe-q .t{flex:1;min-width:0}.dhe-q .t div{font-size:11px}.dhe-q .t em{display:block;height:5px;margin-top:5px;border-radius:9px;background:#ffffff1c;overflow:hidden}.dhe-q .t em i{display:block;height:100%;background:#7c6cff}.dhe-q.done .t em i{background:#3ddc97}.dhe-q b{font-size:10px;color:#ffd98a;white-space:nowrap}" +
    ".dhe-chestbtn{width:100%;padding:11px;border:0;border-radius:11px;background:linear-gradient(120deg,#8a70ff,#d06ae0);color:#fff;font:900 12px Inter,Arial,sans-serif;cursor:pointer}.dhe-chestbtn:disabled{background:#ffffff14;color:#8e97bd;cursor:default}.dhe-chestbtn.ready{animation:dhe-wob 1.2s infinite}" +
    "@keyframes dhe-wob{0%,100%{transform:rotate(0)}20%{transform:rotate(-2deg) scale(1.02)}40%{transform:rotate(2deg) scale(1.02)}60%{transform:rotate(0)}}" +
    ".dhe-grid{display:grid;grid-template-columns:repeat(6,1fr);gap:5px}.dhe-grid span{aspect-ratio:1;display:grid;place-items:center;border-radius:9px;background:#ffffff0e;font-size:18px}.dhe-grid span.off{filter:grayscale(1) brightness(.3);opacity:.7}" +
    ".dhe-toasts{position:fixed;left:50%;top:76px;transform:translateX(-50%);z-index:9500;display:flex;flex-direction:column;align-items:center;gap:7px;pointer-events:none}" +
    ".dhe-toast{padding:9px 15px;border:1px solid #ffffff30;border-radius:13px;background:linear-gradient(120deg,#2b2466f5,#17204aF5);color:#fff;font:800 13px Inter,Arial,sans-serif;box-shadow:0 12px 34px #0008;animation:dhe-in .35s ease-out,dhe-out .4s 2.6s forwards;text-align:center}.dhe-toast small{display:block;color:#c3c8ee;font-weight:600;font-size:11px;margin-top:1px}.dhe-toast.big{background:linear-gradient(120deg,#6a3fd0f5,#c0508af5);font-size:16px}" +
    "@keyframes dhe-in{from{opacity:0;transform:translateY(-12px) scale(.94)}}@keyframes dhe-out{to{opacity:0;transform:translateY(-8px)}}" +
    ".dhe-c{position:fixed;top:-12px;z-index:9600;width:8px;height:12px;pointer-events:none;animation:dhe-fall linear forwards}@keyframes dhe-fall{to{transform:translate3d(var(--dx),105vh,0) rotate(var(--r));opacity:.9}}" +
    ".dhe-modal{position:fixed;inset:0;z-index:9700;display:grid;place-items:center;background:#03040bc8;backdrop-filter:blur(8px)}.dhe-chest-card{width:min(280px,86vw);padding:26px 22px;border:1px solid #c5a4ff80;border-radius:22px;background:radial-gradient(circle at 50% 0,#8b62e65c,transparent 60%),linear-gradient(150deg,#252452,#11152b);color:#fff;text-align:center;font-family:Inter,Arial,sans-serif;animation:dhe-pop .45s cubic-bezier(.2,1.6,.4,1)}.dhe-chest-emoji{font-size:84px;line-height:1.1;filter:drop-shadow(0 10px 18px #0009)}.dhe-chest-card h3{margin:8px 0 4px;font-size:21px}.dhe-chest-card p{margin:0 0 15px;color:#c0c7e3;font-size:12px}.dhe-chest-card button{width:100%;padding:11px;border:0;border-radius:11px;background:linear-gradient(120deg,#8a70ff,#d06ae0);color:#fff;font:900 12px Inter,Arial,sans-serif;cursor:pointer}@keyframes dhe-pop{from{transform:scale(.4);opacity:0}}" +
    "@media(max-width:600px){.dhe-pill{right:8px;bottom:8px;padding:6px 9px}.dhe-bar{width:36px}.dhe-panel{right:8px;bottom:54px}}" +
    "@media(prefers-reduced-motion:reduce){.dhe-chestbtn.ready,.dhe-c{animation:none}.dhe-c{display:none}}";

  var pill, panel, tbox;
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function toast(title, sub, big) {
    if (!tbox) return;
    var t = el("div", "dhe-toast" + (big ? " big" : ""), title + (sub ? "<small>" + sub + "</small>" : ""));
    tbox.appendChild(t);
    while (tbox.children.length > 3) tbox.firstChild.remove();
    setTimeout(function () { t.remove(); }, 3100);
  }
  function confetti(n) {
    var cols = ["#ffd36a", "#ff8a5c", "#7c6cff", "#3ddc97", "#ff5c7a", "#5cc8ff"];
    for (var i = 0; i < n; i++) {
      var c = el("i", "dhe-c");
      c.style.left = Math.random() * 100 + "vw";
      c.style.background = cols[i % cols.length];
      c.style.setProperty("--dx", (Math.random() * 160 - 80) + "px");
      c.style.setProperty("--r", (Math.random() * 720 - 360) + "deg");
      c.style.animationDuration = (1.4 + Math.random() * 1.4) + "s";
      c.style.animationDelay = Math.random() * .3 + "s";
      document.body.appendChild(c);
      setTimeout(function (x) { x.remove(); }, 3400, c);
    }
  }
  function refresh() {
    if (!pill) return;
    var L = levelInfo(), d = dayState();
    var ready = d.chestReady && !d.chest;
    pill.innerHTML = '<span class="f">🔥</span><span>' + S.streak + '</span><span class="dhe-lv">' + L.level + '</span><span class="dhe-bar"><i style="width:' + Math.round(L.into / L.need * 100) + '%"></i></span>' + (ready ? '<span class="dhe-dot"></span>' : "");
    if (panel.hidden) return;
    var wk = "";
    for (var i = 6; i >= 0; i--) {
      var dt = new Date(); dt.setDate(dt.getDate() - i);
      var k = today(dt);
      wk += '<span class="' + (S.days.indexOf(k) >= 0 ? "on" : "") + '">' + "SMTWTFS".charAt(dt.getDay()) + "</span>";
    }
    var qh = d.ids.map(function (id) {
      var q = QUESTS.filter(function (x) { return x.id === id; })[0], p = questProgress(q), ok = d.done[id];
      return '<div class="dhe-q ' + (ok ? "done" : "") + '"><span>' + (ok ? "✅" : "🎯") + '</span><div class="t"><div>' + q.text + '</div><em><i style="width:' + Math.round(p / q.goal * 100) + '%"></i></em></div><b>+' + q.xp + "</b></div>";
    }).join("");
    var chest = d.chest ? '<button class="dhe-chestbtn" disabled>Chest opened today ✔ Come back tomorrow</button>'
      : ready ? '<button class="dhe-chestbtn ready" id="dheOpen">🎁 Open your daily chest!</button>'
      : '<button class="dhe-chestbtn" disabled>🔒 Finish all 3 quests for a chest</button>';
    var sg = STICKERS.map(function (s) { return '<span class="' + (S.stickers.indexOf(s) >= 0 ? "" : "off") + '">' + s + "</span>"; }).join("");
    var bg = BADGES.map(function (b) { var has = S.badges.indexOf(b.id) >= 0; return '<span class="' + (has ? "" : "off") + '" title="' + b.name + '">' + b.icon + "</span>"; }).join("");
    panel.innerHTML =
      '<div class="dhe-top"><span class="dhe-lv">' + L.level + '</span><div><b>' + titleFor(L.level) + '</b><small>🔥 ' + S.streak + "-day streak · best " + S.best + '</small></div></div>' +
      '<div class="dhe-xp"><i style="width:' + Math.round(L.into / L.need * 100) + '%"></i></div><div class="dhe-xpt"><span>' + L.into + " / " + L.need + ' XP</span><span>Level ' + (L.level + 1) + '</span></div>' +
      '<div class="dhe-week">' + wk + '</div>' +
      "<h4>Today's quests</h4>" + qh + chest +
      "<h4>Stickers " + S.stickers.length + "/" + STICKERS.length + '</h4><div class="dhe-grid">' + sg + "</div>" +
      "<h4>Badges " + S.badges.length + "/" + BADGES.length + '</h4><div class="dhe-grid">' + bg + "</div>" +
      '<div class="dhe-xpt" style="margin-top:10px"><span>Saved on this device</span></div>';
    var ob = panel.querySelector("#dheOpen"); if (ob) ob.onclick = openChest;
  }

  function build() {
    var st = el("style"); st.textContent = CSS; document.head.appendChild(st);
    tbox = el("div", "dhe-toasts"); document.body.appendChild(tbox);
    if (isGamePage) return; // game pages: toasts only, no corner widget
    pill = el("button", "dhe-pill"); pill.type = "button"; pill.setAttribute("aria-label", "Your DougHub progress");
    panel = el("div", "dhe-panel"); panel.hidden = true;
    pill.onclick = function (e) { e.stopPropagation(); panel.hidden = !panel.hidden; refresh(); };
    document.addEventListener("click", function (e) { if (!panel.hidden && !panel.contains(e.target) && e.target !== pill) panel.hidden = true; });
    document.body.appendChild(panel); document.body.appendChild(pill);
    refresh();
  }

  function start() {
    dayState();
    build();
    dailyVisit();
    var key = file.replace(/\.html$/, "") || "home";
    if (isGamePage) track("game", key);
    else {
      track("page", key);
      if (/^(video-editor|music-maker)$/.test(key) || /\/scripting\//.test(path)) track("make");
      if (/^(chat|dougforum|dmail|inbox|chat-calls)$/.test(key)) track("social");
    }
    evalQuests(); checkBadges(); refresh();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();

  window.__dhEngage = { track: track, addXp: addXp, state: function () { return S; } };
  window.dhEngage = { game: function (id) { track("game", id); }, make: function () { track("make"); }, social: function () { track("social"); } };
})();
