/* Keeps the 3D games smooth on cheap school laptops.
   - On weak graphics chips it starts with 1x resolution, simpler smaller shadows and no antialiasing.
   - On any computer, if the frame rate stays low it lowers the 3D resolution a step at a time,
     and raises it again once there is room. Menus and text stay sharp.
   Add ?quality=low or ?quality=high to a game's address to force it. */
(() => {
  function weakChip() {
    try {
      const gl = document.createElement("canvas").getContext("webgl");
      if (!gl) return true;
      const info = gl.getExtension("WEBGL_debug_renderer_info");
      const name = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
      gl.getExtension("WEBGL_lose_context")?.loseContext();
      return /Intel(?!.*\b(Arc|Iris)\b)|SwiftShader|llvmpipe|Basic Render|Mali|PowerVR|Adreno \(TM\) [3-5]|Radeon(\(TM\))? (R[2-7]|Vega [3-8]\b)/i.test(name);
    } catch (e) { return false; }
  }
  const forced = new URLSearchParams(location.search).get("quality");
  const low = forced ? forced === "low" : weakChip() || (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 4;
  const tuned = [];

  function tune(renderer, onScale) {
    const item = { renderer, onScale, scale: 1, wanted: Math.min(devicePixelRatio || 1, 2), drew: false, raises: 0 };
    const setRatio = renderer.setPixelRatio.bind(renderer);
    const render = renderer.render.bind(renderer);
    const apply = () => {
      const ratio = Math.min(item.wanted, low ? 1 : 1.5) * item.scale;
      setRatio(ratio);
      item.onScale?.(ratio);
    };
    item.apply = apply;
    renderer.setPixelRatio = (value) => { item.wanted = value; apply(); };
    let scanned = 0;
    renderer.render = (scene, camera) => {
      item.drew = true;
      // shadows are set up by the game after the renderer is made, so trim them as scenes appear
      if (low && renderer.shadowMap.enabled && scanned++ % 240 === 0) {
        renderer.shadowMap.type = 1; // PCFShadowMap
        scene.traverse?.((o) => {
          if (o.isLight && o.castShadow && o.shadow.mapSize.x > 1024) {
            o.shadow.mapSize.set(1024, 1024);
            o.shadow.map?.dispose();
            o.shadow.map = null;
          }
        });
      }
      return render(scene, camera);
    };
    tuned.push(item);
    apply();
    if (tuned.length === 1) watch();
    return renderer;
  }

  function watch() {
    let last = performance.now(), total = 0, frames = 0;
    (function tick(now) {
      requestAnimationFrame(tick);
      const gap = now - last;
      last = now;
      const busy = tuned.filter((t) => t.drew);
      busy.forEach((t) => { t.drew = false; });
      // pauses, tab switches and loading are not slowness
      if (!busy.length || document.hidden || gap > 250) return;
      total += gap;
      if (++frames < 90) return;
      const average = total / frames;
      total = frames = 0;
      for (const t of busy) {
        if (average > 25 && t.scale > 0.6) { t.scale = Math.max(0.6, t.scale - 0.1); t.apply(); }
        else if (average < 17.5 && t.scale < 1 && t.raises < 3) { t.scale = Math.min(1, t.scale + 0.1); t.raises++; t.apply(); }
      }
    })(last);
  }

  window.DHPerf = { low, tune };
})();
