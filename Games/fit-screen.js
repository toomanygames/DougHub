/* DougHub: make a game page fit the screen height on small laptops.
   If the page is taller than the window, it is zoomed out (never below 60%) so the whole game shows. */
(function () {
  "use strict";
  var busy = false;
  function fit() {
    if (busy) return; busy = true;
    var d = document.documentElement, b = document.body;
    if (b) {
      b.style.zoom = "";
      var h = Math.max(d.scrollHeight, b.scrollHeight), vh = window.innerHeight;
      if (h > vh + 2) b.style.zoom = String(Math.max(.6, Math.floor(vh / h * 100) / 100));
    }
    busy = false;
  }
  var t; function soon(ms) { clearTimeout(t); t = setTimeout(fit, ms); }
  window.addEventListener("load", function () { fit(); setTimeout(fit, 600); setTimeout(fit, 2000); });
  window.addEventListener("resize", function () { soon(150); });
  document.addEventListener("DOMContentLoaded", fit);
})();
