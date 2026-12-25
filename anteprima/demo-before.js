// Anteprima su claude.ai: GPS, rete e popup sono bloccati, quindi qui si simula tutto.
// Si carica PRIMA dello script del cruscotto. Non fa parte dell'app vera.
(() => {
  const C = { lat: 45.4642, lon: 9.19 }, DLAT = 0.0025, DLON = 0.0035, N = 4;
  const node = (i, j) => [C.lat + i * DLAT, C.lon + j * DLON];
  const ROWS = { "-4": { name: "Strada Statale 33", ref: "SS33", cls: "primary" }, "-3": "Via Dante", "-2": "Via Roma",
    "-1": "Via Garibaldi", 0: "Corso Italia", 1: "Via Manzoni", 2: "Via Verdi", 3: "Via Mazzini", 4: "Via Cavour" };
  const COLS = { "-4": "Via Torino", "-3": "Via Volta", "-2": "Viale Monza", "-1": "Via Brera", 0: "Corso Como",
    1: "Via Solari", 2: "Via Tortona", 3: "Viale Certosa", 4: { name: "Autostrada A4", ref: "A4", cls: "motorway" } };
  const info = v => typeof v === "string" ? { name: v, cls: "minor" } : v;

  // ---- mondo finto: strade a griglia e luoghi ----
  const roads = [];
  for (let i = -N; i <= N; i++) roads.push(Object.assign({ pts: [node(i, -N), node(i, N)], dir: "row", k: i }, info(ROWS[i])));
  for (let j = -N; j <= N; j++) roads.push(Object.assign({ pts: [node(-N, j), node(N, j)], dir: "col", k: j }, info(COLS[j])));
  const NAMES = { fuel: ["Eni", "Q8", "IP", "Tamoil"], bar: ["Bar Sport", "Tabacchi 12", "Caffè Centrale", "Bar Stella", "Tabaccheria Rossi"],
    food: ["Trattoria da Gino", "Pizzeria Napoli", "Osteria del Ponte", "Sushi Ko"], hotel: ["Hotel Centrale", "Albergo Milano", "B&B Le Rose"] };
  const pois = [];
  let n = 0;
  for (let i = -N; i < N; i++) for (let j = -N; j < N; j++) {
    const cats = Object.keys(NAMES), cat = cats[(i * 7 + j * 3 + 40) % 4];
    if ((i + j + 8) % 2) continue;
    const nm = NAMES[cat][n++ % NAMES[cat].length];
    pois.push({ cat, name: nm, lat: C.lat + (i + .5) * DLAT + DLAT * .45, lon: C.lon + (j + .3) * DLON });
  }
  const style = () => ({ version: 8, sources: {
      roads: { type: "geojson", data: { type: "FeatureCollection", features: roads.map(r => ({ type: "Feature",
        properties: { class: r.cls, name: r.name, ref: r.ref || "" },
        geometry: { type: "LineString", coordinates: r.pts.map(([a, b]) => [b, a]) } })) } },
      bld: { type: "geojson", data: { type: "FeatureCollection", features: (() => {
        // palazzi finti: 4 per isolato, altezze diverse
        const f = [], box = (la, lo, h) => ({ type: "Feature", properties: { render_height: h },
          geometry: { type: "Polygon", coordinates: [[[lo, la], [lo + DLON * .32, la], [lo + DLON * .32, la + DLAT * .3], [lo, la + DLAT * .3], [lo, la]]] } });
        for (let i = -N; i < N; i++) for (let j = -N; j < N; j++) for (const [a, b] of [[.12, .1], [.12, .55], [.58, .1], [.58, .55]])
          f.push(box(C.lat + (i + a) * DLAT, C.lon + (j + b) * DLON, 8 + ((i * 7 + j * 13 + a * 10 + b * 20) % 6) * 7));
        return f; })() } },
      area: { type: "geojson", data: { type: "FeatureCollection", features: [
        { type: "Feature", properties: { k: "water" }, geometry: { type: "Polygon", coordinates: [[[C.lon - 4 * DLON, C.lat + 2.2 * DLAT], [C.lon - 1.2 * DLON, C.lat + 2.2 * DLAT], [C.lon - 1.2 * DLON, C.lat + 3.8 * DLAT], [C.lon - 4 * DLON, C.lat + 3.8 * DLAT], [C.lon - 4 * DLON, C.lat + 2.2 * DLAT]]] } },
        { type: "Feature", properties: { k: "park" }, geometry: { type: "Polygon", coordinates: [[[C.lon + .2 * DLON, C.lat - 2.8 * DLAT], [C.lon + 2.8 * DLON, C.lat - 2.8 * DLAT], [C.lon + 2.8 * DLON, C.lat - 1.2 * DLAT], [C.lon + .2 * DLON, C.lat - 1.2 * DLAT], [C.lon + .2 * DLON, C.lat - 2.8 * DLAT]]] } } ] } },
      pois: { type: "geojson", data: { type: "FeatureCollection", features: pois.map(p => ({ type: "Feature",
        properties: { cat: p.cat, name: p.name }, geometry: { type: "Point", coordinates: [p.lon, p.lat] } })) } } },
    layers: [
      { id: "bg", type: "background", paint: { "background-color": "#16191e" } },
      { id: "water", type: "fill", source: "area", filter: ["==", ["get", "k"], "water"], paint: { "fill-color": "#0f2233" } },
      { id: "park", type: "fill", source: "area", filter: ["==", ["get", "k"], "park"], paint: { "fill-color": "#16261c" } },
      { id: "roads", type: "line", source: "roads", layout: { "line-cap": "round" },
        paint: { "line-color": ["match", ["get", "class"], "motorway", "#3f5a4b", "primary", "#3b4552", "#2b3139"],
          "line-width": ["interpolate", ["linear"], ["zoom"], 12, ["match", ["get", "class"], "minor", 1, 2.5], 17, ["match", ["get", "class"], "minor", 9, 16]] } },
    ] });

  // ---- percorso finto lungo la griglia ----
  const snapNode = (lat, lon) => [Math.max(-N, Math.min(N, Math.round((lat - C.lat) / DLAT))), Math.max(-N, Math.min(N, Math.round((lon - C.lon) / DLON)))];
  function enc6(pts) {
    let out = "", pl = 0, pn = 0;
    const e = v => { v = v < 0 ? ~(v << 1) : v << 1; let s = ""; while (v >= 32) { s += String.fromCharCode((32 | (v & 31)) + 63); v >>= 5; } return s + String.fromCharCode(v + 63); };
    for (const [la, lo] of pts) { const a = Math.round(la * 1e6), b = Math.round(lo * 1e6); out += e(a - pl) + e(b - pn); pl = a; pn = b; }
    return out;
  }
  const m = (a, b) => { const r = Math.PI / 180, x = (b[1] - a[1]) * r * Math.cos((a[0] + b[0]) / 2 * r), y = (b[0] - a[0]) * r; return Math.hypot(x, y) * 6371000; };
  let rotonda = false;   // ultima ricerca con "rotonda" -> percorso con rotatoria
  let uscita = null;     // ricerca con "uscita" (autostrada, cartello verde) o "svincolo" (extraurbana, blu)
  function leg(from, to, last) {
    const [i0, j0] = snapNode(from.lat, from.lon), [i1, j1] = snapNode(to.lat, to.lon);
    // l'auto è su una via orizzontale (riga) o verticale (colonna): prosegue su quella, poi una sola svolta
    const onRow = Math.abs(from.lat - node(i0, 0)[0]) < Math.abs(from.lon - node(0, j0)[1]) * (DLAT / DLON);
    const corner = onRow ? node(i0, j1) : node(i1, j0);
    const pts = [[from.lat, from.lon], corner, node(i1, j1), [to.lat, to.lon]].filter((p, k, a) => !k || m(a[k - 1], p) > 1);
    const first = onRow ? info(ROWS[i0]).name : info(COLS[j0]).name, second = onRow ? info(COLS[j1]).name : info(ROWS[i1]).name;
    const man = [{ type: 1, instruction: `Procedi su ${first}.`, begin_shape_index: 0 }];
    const k = pts.indexOf(pts.find(p => p === corner));
    if (k > 0 && k < pts.length - 1) {
      const d1 = [corner[0] - from.lat, corner[1] - from.lon], d2 = [node(i1, j1)[0] - corner[0], node(i1, j1)[1] - corner[1]];
      const right = d1[1] * d2[0] - d1[0] * d2[1] < 0;   // segno del prodotto vettoriale (x = lon, y = lat)
      const ins = `Svolta a ${right ? "destra" : "sinistra"} in ${second}.`;
      if (rotonda) {   // destinazione cercata con "rotonda": la svolta diventa una rotatoria (Valhalla: 26 ingresso + 27 uscita)
        const n = right ? 1 : 3, b0 = bear(pts[k - 1], corner), b1 = bear(corner, pts[k + 1]);
        const r = `Alla rotatoria prendi la ${n}ª uscita in ${second}.`;
        man.push({ type: 26, instruction: r, verbal_pre_transition_instruction: r, verbal_transition_alert_instruction: r, roundabout_exit_count: n, bearing_before: b0, bearing_after: (b0 + 90) % 360, begin_shape_index: k },
          { type: 27, instruction: `Esci dalla rotatoria in ${second}.`, bearing_before: (b1 + 270) % 360, bearing_after: b1, begin_shape_index: k });
      } else if (uscita) {   // svolta come uscita (Valhalla: 20 uscita a destra, 21 a sinistra) con i dati del cartello
        const A = uscita === "A";
        const sign = A ? { exit_number_elements: [{ text: "12" }], exit_branch_elements: [{ text: "A4" }],
            exit_toward_elements: [{ text: "Bergamo" }, { text: "Brescia" }] }
          : { exit_branch_elements: [{ text: "SS36" }], exit_toward_elements: [{ text: "Monza", consecutive_count: 1 }, { text: "Lecco Valsassina" }] };
        const r = A ? "Prendi l'uscita 12 in direzione A4: Bergamo, Brescia." : "Prendi lo svincolo SS36 in direzione Monza, Lecco Valsassina.";
        man[0].highway = A;
        man.push({ type: right ? 20 : 21, instruction: r, verbal_pre_transition_instruction: r, verbal_transition_alert_instruction: r, sign, begin_shape_index: k });
      } else
      man.push({ type: right ? 10 : 15, instruction: ins, verbal_pre_transition_instruction: ins, verbal_transition_alert_instruction: ins, begin_shape_index: k,
        // corsie nel formato di Valhalla (turn_lanes): maschere di bit, 2 dritto, 8 sinistra, 64 destra
        lanes: right ? [{ directions: 2 }, { directions: 2 | 64, valid: 64 }, { directions: 64, active: 64 }]
                     : [{ directions: 8, active: 8 }, { directions: 8 | 2, valid: 8 }, { directions: 2 }] });
    }
    const end = last ? "Sei arrivato a destinazione." : "Sei arrivato alla tappa.";
    man.push({ type: 4, instruction: end, verbal_pre_transition_instruction: end, begin_shape_index: pts.length - 1 });
    let len = 0; for (let k = 1; k < pts.length; k++) len += m(pts[k - 1], pts[k]);
    return { shape: enc6(pts), maneuvers: man, summary: { time: len / 13.9, length: len / 1000 } };
  }
  // come Valhalla: una gamba tra ogni coppia di punti "break" consecutivi
  function route(locs) {
    const legs = locs.slice(1).map((to, k) => leg(locs[k], to, k === locs.length - 2));
    return { trip: { summary: { time: legs.reduce((t, l) => t + l.summary.time, 0) }, legs } };
  }

  // percorsi alternativi (Valhalla "alternates"): scalette sulla griglia, un po' più lente del principale
  function altTrip(from, to, corners, speed) {
    const pts = [[from.lat, from.lon], ...corners.map(([i, j]) => node(i, j)), [to.lat, to.lon]].filter((p, k, a) => !k || m(a[k - 1], p) > 1);
    const name = (a, b) => Math.abs(a[0] - b[0]) < 1e-9 ? info(ROWS[Math.round((a[0] - C.lat) / DLAT)]).name : info(COLS[Math.round((a[1] - C.lon) / DLON)]).name;
    const man = [{ type: 1, instruction: `Procedi su ${name(pts[0], pts[1] || pts[0])}.`, begin_shape_index: 0 }];
    for (let k = 1; k < pts.length - 1; k++) {
      const d1 = [pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]], d2 = [pts[k + 1][0] - pts[k][0], pts[k + 1][1] - pts[k][1]];
      const x = d1[1] * d2[0] - d1[0] * d2[1];
      if (Math.abs(x) < 1e-12) continue;
      const ins = `Svolta a ${x < 0 ? "destra" : "sinistra"} in ${name(pts[k], pts[k + 1])}.`;
      man.push({ type: x < 0 ? 10 : 15, instruction: ins, verbal_pre_transition_instruction: ins, verbal_transition_alert_instruction: ins, begin_shape_index: k });
    }
    man.push({ type: 4, instruction: "Sei arrivato a destinazione.", verbal_pre_transition_instruction: "Sei arrivato a destinazione.", begin_shape_index: pts.length - 1 });
    let len = 0; for (let k = 1; k < pts.length; k++) len += m(pts[k - 1], pts[k]);
    return { trip: { summary: { time: len / speed }, legs: [{ shape: enc6(pts), maneuvers: man }] } };
  }
  function alternates(from, to, n, main) {
    const [i0, j0] = snapNode(from.lat, from.lon), [i1, j1] = snapNode(to.lat, to.lon);
    const onRow = Math.abs(from.lat - node(i0, 0)[0]) < Math.abs(from.lon - node(0, j0)[1]) * (DLAT / DLON);
    const cl = v => Math.max(-N, Math.min(N, v)), out = [], seen = [main];
    // a metà strada e oltre la destinazione, lungo la via su cui sei
    const [a0, a1] = onRow ? [j0, j1] : [i0, i1], s = Math.sign(a1 - a0) || 1;
    for (const [mid, speed] of [[a0 + Math.round((a1 - a0) / 2), 10.5], [cl(a1 + s), 13.2], [cl(a1 - 2 * s), 11]]) {
      if (out.length >= n) break;
      const c = onRow ? [[i0, mid], [i1, mid], [i1, j1]] : [[mid, j0], [mid, j1], [i1, j1]];
      const t = altTrip(from, to, c, speed), key = t.trip.legs[0].shape;
      if (seen.includes(key)) continue;
      seen.push(key); out.push({ trip: t.trip });
    }
    return out;
  }

  // ---- Spotify finto ----
  const cover = "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><rect width="10" height="10" fill="#1db954"/><circle cx="5" cy="5" r="3" fill="#0b0d10"/></svg>');
  const TRACKS = [["Moto Perpetuo", "I Centauri"], ["Curva Parabolica", "Monza Band"], ["Passo dello Stelvio", "48 Tornanti"]];
  const sp = { t: 0, playing: true };

  // ---- rete finta ----
  const json = (o, s = 200) => Promise.resolve(new Response(s === 204 ? null : JSON.stringify(o), { status: s, headers: { "Content-Type": "application/json" } }));
  const realFetch = window.fetch.bind(window);
  window.fetch = (input, opt = {}) => {
    const url = typeof input === "string" ? input : input.url, method = (opt.method || (input.method) || "GET").toUpperCase();
    if (url.includes("openfreemap.org/styles")) return json(style());
    if (url.includes("open-meteo.com")) {
      const t0 = new Date(); t0.setMinutes(0, 0, 0);
      const time = [], temp = [], rain = [], code = [];
      for (let k = 0; k < 48; k++) { const d = new Date(t0.getTime() + k * 3.6e6);
        time.push(d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0") + "T" + String(d.getHours()).padStart(2, "0") + ":00");
        temp.push(7 + 4 * Math.sin((d.getHours() - 9) / 24 * 2 * Math.PI)); rain.push([0, 10, 40, 70, 20][k % 5]); code.push([3, 2, 61, 63, 1][k % 5]); }
      return json({ current: { temperature_2m: 7.4, apparent_temperature: 4.8, weather_code: 3 },
        hourly: { time, temperature_2m: temp, precipitation_probability: rain, weather_code: code },
        daily: { temperature_2m_min: [3.2], temperature_2m_max: [11.1] } });
    }
    if (url.includes("bigdatacloud.net")) return json({ city: "Milano" });
    if (url.includes("photon.komoot.io")) {
      const q = decodeURIComponent((url.match(/q=([^&]*)/) || [])[1] || "Luogo");
      rotonda = /rotond/i.test(q);
      uscita = /uscita/i.test(q) ? "A" : /svincolo/i.test(q) ? "S" : null;
      const t = q.charAt(0).toUpperCase() + q.slice(1);
      return json({ features: [[3, 3, t, "Milano"], [-3, 2, t + " 2", "Sesto San Giovanni"], [2, -3, "Via " + t, "Monza"]].map(([i, j, name, city]) =>
        ({ geometry: { coordinates: [C.lon + j * DLON + .0004, C.lat + i * DLAT + .0003] }, properties: { name, city, country: "Italia" } })) });
    }
    if (url.includes("trace_attributes")) {
      // limite di velocità finto: strada più vicina all'ultima posizione (Via Brera senza maxspeed, fuori griglia nessuna strada)
      const q = JSON.parse(decodeURIComponent(url.split("json=")[1])), p = q.shape[q.shape.length - 1];
      const LIM = { "Strada Statale 33": 50, "Autostrada A4": 130, "Via Manzoni": 30, "Via Brera": 0 };
      let best = null, bd = 40;
      for (const r of roads) {
        const [a, b] = r.pts, t = r.dir === "row" ? [a[0], Math.max(a[1], Math.min(b[1], p.lon))] : [Math.max(a[0], Math.min(b[0], p.lat)), a[1]];
        const d = m([p.lat, p.lon], t);
        if (d < bd) { bd = d; best = r; }
      }
      if (!best) return json({ error_code: 171, error: "No suitable edges near location" }, 400);
      return json({ units: "kilometers", edges: [{ speed_limit: best.name in LIM ? LIM[best.name] : 50 }] });
    }
    if (url.includes("overpass-api.de")) {   // cerca lungo il percorso: i luoghi finti entro il raggio della linea richiesta
      const q = decodeURIComponent(String(opt.body || "").replace(/^data=/, ""));
      const cat = /fuel/.test(q) ? "fuel" : /restaurant/.test(q) ? "food" : /tourism/.test(q) ? "hotel" : "bar";
      const [, r, nums] = q.match(/around:(\d+),([-\d.,]+)\)/) || [];
      const ln = (nums || "").split(",").map(Number), line = [];
      for (let k = 0; k + 1 < ln.length; k += 2) line.push([ln[k], ln[k + 1]]);
      const near = p => line.some((a, k) => { const b = line[k + 1] || a, kx = Math.cos(a[0] * Math.PI / 180);
        const dx = (b[1] - a[1]) * kx, dy = b[0] - a[0], len = dx * dx + dy * dy;
        const t = len ? Math.max(0, Math.min(1, ((p.lon - a[1]) * kx * dx + (p.lat - a[0]) * dy) / len)) : 0;
        return m([p.lat, p.lon], [a[0] + t * dy, a[1] + t * dx / kx]) <= +r; });
      const tag = { fuel: ["amenity", "fuel"], bar: ["amenity", "bar"], food: ["amenity", "restaurant"], hotel: ["tourism", "hotel"] }[cat];
      // sulla mappa finta ci sono solo benzinai e ristoranti: bar e hotel stanno negli isolati dispari, solo per questa ricerca
      const more = [];
      if (cat === "bar" || cat === "hotel") for (let i = -N; i < N; i++) for (let j = -N; j < N; j++)
        if ((i + j + 8) % 2 && (i + 40) % 2 === (cat === "bar" ? 0 : 1))
          more.push({ cat, name: NAMES[cat][(i * 3 + j + 40) % NAMES[cat].length], lat: C.lat + (i + .5) * DLAT + DLAT * .45, lon: C.lon + (j + .3) * DLON });
      return json({ elements: pois.concat(more).filter(p => p.cat === cat && near(p)).map((p, k) => k % 2
        ? { type: "way", id: 900 + k, center: { lat: p.lat, lon: p.lon }, tags: { [tag[0]]: tag[1], name: p.name } }
        : { type: "node", id: 100 + k, lat: p.lat, lon: p.lon, tags: { [tag[0]]: tag[1], name: p.name, ...(cat === "fuel" ? { brand: p.name } : {}) } }) });
    }
    if (url.includes("valhalla")) {
      const q = JSON.parse(decodeURIComponent(url.split("json=")[1]));
      window.DEMO_VALHALLA = q;
      const r = route(q.locations);
      if (q.alternates && q.locations.length === 2) r.alternates = alternates(q.locations[0], q.locations[1], q.alternates, r.trip.legs[0].shape);
      return json(r);
    }
    if (url.includes("accounts.spotify.com")) return json({ access_token: "demo", expires_in: 3600, refresh_token: "demo" });
    if (url.includes("api.spotify.com")) {
      if (method === "GET") { const [name, artist] = TRACKS[sp.t % TRACKS.length];
        return json({ is_playing: sp.playing, item: { name, artists: [{ name: artist }], album: { images: [{ url: cover }] } } }); }
      if (url.endsWith("/next")) sp.t++; else if (url.endsWith("/previous")) sp.t = Math.max(0, sp.t - 1);
      else if (url.endsWith("/pause")) sp.playing = false; else if (url.endsWith("/play")) sp.playing = true;
      return json(null, 204);
    }
    if (url.startsWith("data:") || url.startsWith("blob:")) return realFetch(input, opt);
    return json({}, 404);
  };

  // ---- GPS finto: un'auto che gira per il quartiere, o segue il percorso ----
  const LOOP = [node(-4, -1), node(-4, 4), node(1, 4), node(1, -1), node(-4, -1)];
  const car = { p: LOOP[0].slice(), path: LOOP, k: 0, navShape: null, stopped: false };
  const bear = (a, b) => { const r = Math.PI / 180, y = Math.sin((b[1] - a[1]) * r) * Math.cos(b[0] * r),
    x = Math.cos(a[0] * r) * Math.sin(b[0] * r) - Math.sin(a[0] * r) * Math.cos(b[0] * r) * Math.cos((b[1] - a[1]) * r);
    return (Math.atan2(y, x) / r + 360) % 360; };
  function step() {
    let nv = null; try { nv = nav; } catch (e) {}
    const shape = nv && nv.shape && nv.shape.length ? nv.shape : null;
    if (shape && shape !== car.navShape) { car.navShape = shape; car.path = shape; car.k = 0; car.p = shape[0].slice(); car.stopped = false; }
    if (!shape && car.navShape) { car.navShape = null; car.path = LOOP; car.k = 0; car.p = LOOP[0].slice(); car.stopped = false; }
    const onA4 = Math.abs(car.p[1] - node(0, 4)[1]) < 1e-5;
    let v = (car.stopped ? 0 : onA4 ? 33 : 14) * (car.boost || 1), left = v;
    let h = car.k < car.path.length - 1 ? bear(car.path[car.k], car.path[car.k + 1]) : 0;
    while (left > 0 && car.k < car.path.length - 1) {
      const nx = car.path[car.k + 1], d = m(car.p, nx);
      h = bear(car.p, nx);
      if (d > left) { const f = left / d; car.p = [car.p[0] + (nx[0] - car.p[0]) * f, car.p[1] + (nx[1] - car.p[1]) * f]; left = 0; }
      else { car.p = nx.slice(); left -= d; car.k++; }
    }
    if (car.k >= car.path.length - 1) { if (car.navShape) car.stopped = true; else { car.k = 0; car.p = LOOP[0].slice(); } }
    // giroscopio finto: a ogni svolta la moto gira per 4 s (Δdirezione / 4 °/s)
    if (car.h != null && v) { const dh = (h - car.h + 540) % 360 - 180; if (Math.abs(dh) > 20) gyro.until = Date.now() + 4000, gyro.rate = dh / 4; }
    car.h = h;
    return { coords: { latitude: car.p[0], longitude: car.p[1], speed: car.stopped ? 0 : v, heading: h, accuracy: 5 }, timestamp: Date.now() };
  }
  // ---- sensori finti: telefono in orizzontale sul manubrio (asse x del telefono = verticale) ----
  const gyro = { until: 0, rate: 0 };
  setInterval(() => {
    if (typeof DeviceMotionEvent === "undefined") return;
    const yaw = Date.now() < gyro.until ? gyro.rate : 0;   // °/s, positivo = verso destra
    // regola della mano destra sull'asse che punta in alto: girare a destra è una rotazione negativa
    window.dispatchEvent(new DeviceMotionEvent("devicemotion", { interval: 50,
      accelerationIncludingGravity: { x: 9.81, y: 0.1, z: 0.2 }, rotationRate: { alpha: 0, beta: -yaw, gamma: 0 } }));
  }, 50);
  const geo = { watchPosition(ok) { ok(step()); return setInterval(() => ok(step()), 1000); },
    getCurrentPosition(ok) { ok(step()); }, clearWatch(id) { clearInterval(id); } };
  try { Object.defineProperty(navigator, "geolocation", { value: geo, configurable: true }); } catch (e) {}

  // ---- popup e memoria ----
  window.prompt = (msg, def) => def || "Palestra";
  window.confirm = () => true;
  try { localStorage.setItem("_t", "1"); localStorage.removeItem("_t"); }
  catch (e) {
    const mem = {};
    Object.defineProperty(window, "localStorage", { value: { getItem: k => k in mem ? mem[k] : null,
      setItem: (k, v) => { mem[k] = String(v); }, removeItem: k => { delete mem[k]; } }, configurable: true });
  }

  // parcheggio di prova (2 ore fa) per far vedere il segnaposto P, se non ce n'è già uno
  if (localStorage.getItem("park") == null) localStorage.setItem("park", JSON.stringify({ lat: node(1, -1)[0], lon: node(1, -1)[1], t: Date.now() - 7200000 }));

  window.DEMO = { roads, m, car, node, gyro };   // car: le prove possono fermare l'auto (DEMO.car.stopped = true)
})();
