// Anteprima su claude.ai: si carica DOPO lo script del cruscotto e sostituisce le parti che qui non possono funzionare.
(() => {
  const $ = id => document.getElementById(id);

  // Strada su cui sei: dalla griglia finta, non dalla mappa
  window.roadAt = p => {
    let best = null, bd = 40;
    for (const r of DEMO.roads) {
      const [a, b] = r.pts, t = r.dir === "row" ? [a[0], p.lon] : [p.lat, a[1]];
      const d = DEMO.m([p.lat, p.lon], t);
      if (d < bd) { bd = d; best = r; }
    }
    const el = $("road");
    if (!best) { el.hidden = true; return; }
    el.hidden = false;
    el.textContent = best.ref || best.name;
    el.className = best.ref ? (best.cls === "motorway" ? "motorway" : "other") : "name";
  };

  // Mappa di prova: stessi simboli del cruscotto vero, presi dalla sorgente "pois" finta
  window.minimalStyle = () => {
    baseLayers = map.getStyle().layers.filter(l => l.type !== "background");
    addPoiIcons();
    for (const k in POI) addPoiLayer(k, "pois", null, ["==", ["get", "cat"], k]);
    applyPoi();
  };
  // la mappa di prova può essersi già caricata prima di questo file
  if (styleOk && !map.getLayer("poi-fuel")) window.minimalStyle();

  // La mappa di Waze non si può incorporare qui
  window.wazeUpdate = () => {
    if (cfg.mapType !== "waze") return;
    $("waze").srcdoc = '<body style="margin:0;height:100vh;display:flex;align-items:center;justify-content:center;' +
      'background:#33ccff;color:#062033;font:600 18px -apple-system,system-ui;text-align:center;padding:20px">' +
      'Qui sul telefono compare la mappa live di Waze</body>';
  };

  // Spotify: collegamento finto, senza uscire dalla pagina
  window.spLogin = () => {
    localStorage.setItem("sp_tokens", JSON.stringify({ access: "demo", refresh: "demo", exp: Date.now() + 3.6e6 }));
    spUi(); spRefresh();
  };
  $("spConnect2").onclick = window.spLogin;

  // Testo di avvio
  document.querySelector("#start p").textContent =
    "Anteprima con dati simulati: un'auto finta gira su una mappa di prova. Premi Avvia, poi prova il menu col pallino in alto a destra.";

  // Il cruscotto è fatto per un telefono in orizzontale: qui lo mostro sempre così, rimpicciolito se serve
  const W = 932, H = 430, st = document.createElement("style");
  st.textContent = `#rotate{display:none!important}
    html,body{width:100%;height:100%;background:#000;overflow:hidden}
    body{position:relative}
    #stage{position:absolute;left:50%;top:50%;width:${W}px;height:${H}px;transform-origin:center;overflow:hidden;border-radius:28px;background:var(--bg)}
    #stage #app,#stage .overlay,#stage #menu,#stage #dot{position:absolute}`;
  document.head.appendChild(st);
  const stage = document.createElement("div"); stage.id = "stage";
  for (const id of ["app", "dot", "menu", "start"]) stage.appendChild($(id));
  document.body.appendChild(stage);
  const fit = () => {
    const s = Math.min(innerWidth / W, innerHeight / H, 1.6);
    stage.style.transform = `translate(-50%,-50%) scale(${s})`;
    try { map && map.resize(); } catch (e) {}
  };
  addEventListener("resize", fit); fit();
})();
