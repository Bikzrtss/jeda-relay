/* Cerita 3D: satu giliran dipinjam, dicatat, lalu dilunasi.
   Everything visible is a function of the scroll position p (0..6), so the scene
   can be scrubbed in both directions. Idle motion (water, trees, waves) uses time. */
window.JedaStory = (function () {
  "use strict";
  const MINT = 0x2af5c8, AMBER = 0xf5b73b, VERM = 0xff5232, COBALT = 0x3b8bf5;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

  /* camera [position, target] at p = 0..5; phones use the same view from further away */
  const VIEW = [
    [[4, 17, 29], [0.6, 0, 0]],
    [[0.6, 8, 18], [-0.7, 1.5, 1.4]],
    [[2.6, 8.6, 16.5], [-1.6, 1.5, 0.8]],
    [[7.6, 8.6, 19], [2.9, 1.7, 0.8]],
    [[3, 5.4, 9.4], [0.1, 2.9, 0]],
    [[-0.4, 13.5, 24], [0.2, 0.2, -0.2]]
  ];

  async function create(o) {
    const { THREE, RoundedBoxGeometry: RBox, RoomEnvironment } = await window.JedaDevice.loadThree();
    const { stage, canvas, chips, text, light, reduced } = o;
    const R = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    R.toneMapping = THREE.NeutralToneMapping; R.toneMappingExposure = 1; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
    const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(32, 1, 0.5, 120), pm = new THREE.PMREMGenerator(R);
    scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.45;
    const hemi = new THREE.HemisphereLight(0xcfe6ff, 0x16303a, 0.9), sun = new THREE.DirectionalLight(0xfff1d8, 2.1); scene.add(hemi, sun);
    sun.position.set(-8, 15, 9); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 5; sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03;
    Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 13, bottom: -13, near: 1, far: 45 });

    const M = (c, r, m, e) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: r === undefined ? 0.85 : r, metalness: m || 0 }, e));
    const glow = (c, i) => M(c, 0.5, 0, { emissive: c, emissiveIntensity: i === undefined ? 0.6 : i });
    const box = (w, h, d, r) => (r ? new RBox(w, h, d, 3, r) : new THREE.BoxGeometry(w, h, d)), cyl = (a, b, h, s) => new THREE.CylinderGeometry(a, b, h, s || 24);
    const put = (geo, mat, x, y, z, par, noShadow) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = !noShadow; m.receiveShadow = true; (par || scene).add(m); return m; };
    const V = (x, y, z) => new THREE.Vector3(x, y, z);

    /* ground, hills */
    const mGround = M(0x17303a, 0.95), mSide = M(0x0d1c25, 0.95), mRoad = M(0x3b4d5c, 0.9), mWater = M(0x1c5fae, 0.25, 0.1, { transparent: true, opacity: 0.95 }), mHill = M(0x1f4348, 0.95, 0, { flatShading: true }), mLeaf = M(0x1fa884, 0.9, 0, { flatShading: true }), mTrunk = M(0x6b4a2f, 0.9);
    put(cyl(12.6, 12.6, 0.5, 96), mGround, 0, -0.25, 0); put(cyl(12.6, 12.0, 0.7, 96), mSide, 0, -0.85, 0, null, true);
    const riverX = (z) => -2.4 + Math.sin(z * 0.42) * 0.55;
    const river = (() => {   /* ribbon following riverX, clipped to the disc */
      const n = 70, pos = [], uv = [], idx = [];
      for (let i = 0; i <= n; i++) { const z = -12.3 + i / n * 24.6, w = 0.78, lim = Math.sqrt(Math.max(0, 12.5 ** 2 - z * z)), x = riverX(z); pos.push(Math.max(-lim, x - w), 0.02, z, Math.min(lim, x + w), 0.02, z); uv.push(0, i / 7, 1, i / 7); if (i < n) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } }
      const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
      const c = document.createElement("canvas"); c.width = 128; c.height = 256; const x = c.getContext("2d"); x.fillStyle = "#cfe3ff"; x.fillRect(0, 0, 128, 256); x.strokeStyle = "#ffffff"; x.lineWidth = 5; x.lineCap = "round";
      for (const [a, b, l] of [[24, 30, 34], [82, 84, 26], [44, 132, 40], [98, 176, 22], [18, 214, 28]]) { x.beginPath(); x.moveTo(a, b); x.lineTo(a, b + l); x.stroke(); }
      const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; mWater.map = t; const m = new THREE.Mesh(g, mWater); m.receiveShadow = true; scene.add(m); return t;
    })();
    [[-8.4, -8, 2.4, 2.6], [-5.6, -9.6, 1.9, 2], [4.4, -9.6, 2.6, 3], [7.6, -8, 2, 2.1], [1.6, -10.6, 1.8, 1.8], [-10.4, -5, 1.6, 1.7]].forEach(([x, z, r, h], i) => { const m = put(new THREE.ConeGeometry(r, h, 7), mHill, x, h / 2 - 0.02, z); m.rotation.y = i; });
    const trees = [[-9.6, 2.8], [-8.9, 5.4], [-7.4, 8], [-4.4, 8.6], [0.6, 8.4], [3.6, 9.2], [7.4, 7.8], [9.9, 4.8], [10.7, 0.4], [9.8, -4], [3, -6.6], [-0.4, -7.2], [-7.8, -4.4], [0.4, -4.9], [-6.4, 1.7], [-4.3, -1.6], [2.6, 5.9], [8.8, -5.6], [-10.6, -1.8], [-4.6, 1.2]].map(([x, z], i) => {
      const g = new THREE.Group(), s = 0.8 + (i * 7 % 5) * 0.12; g.position.set(x, 0, z); g.scale.setScalar(s); scene.add(g); put(cyl(0.07, 0.09, 0.5, 8), mTrunk, 0, 0.25, 0, g); put(new THREE.ConeGeometry(0.46, 0.95, 7), mLeaf, 0, 0.9, 0, g); put(new THREE.ConeGeometry(0.34, 0.75, 7), mLeaf, 0, 1.4, 0, g); return g;
    });

    /* roads: flat ribbons along a curve */
    const curve = (pts) => new THREE.CatmullRomCurve3(pts.map((q) => V(q[0], 0, q[1])), false, "centripetal");
    function ribbon(cv, w, a, b) {
      const n = 60, pos = [], idx = [], up = V(0, 1, 0);
      for (let i = 0; i <= n; i++) { const u = a + (b - a) * i / n, q = cv.getPointAt(u), t = cv.getTangentAt(u), s = t.clone().cross(up).normalize().multiplyScalar(w / 2); pos.push(q.x - s.x, 0.035, q.z - s.z, q.x + s.x, 0.035, q.z + s.z); if (i < n && Math.abs(q.x - riverX(q.z)) > 0.95) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } }
      const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); const m = new THREE.Mesh(g, mRoad); m.receiveShadow = true; scene.add(m);
    }
    const south = curve([[8.4, 1.7], [7, 3.4], [5, 4.1], [2.2, 4.1], [0, 4], [-4.6, 4], [-6.6, 3], [-8, 1]]), north = curve([[2.2, 4.1], [2.7, 1.4], [2.2, -1.8], [0.4, -3.2], [-4.6, -3.2], [-6.6, -2.4], [-8, -0.4]]);
    ribbon(south, 0.72, 0, 1); ribbon(north, 0.72, 0.02, 1);

    /* bridges over the river at z = 4 and z = -3.2 */
    const mDeck = M(0xb9c8d6, 0.7), mRail = M(0xeaf1f7, 0.5, 0.2);
    function bridge(z, planks) {
      const g = new THREE.Group(); g.position.set(riverX(z), 0, z); scene.add(g); const out = [];
      for (let i = 0; i < planks; i++) { const x = -1.05 + (i + 0.5) * 2.1 / planks, q = new THREE.Group(); q.position.set(x, 0.16, 0); g.add(q); put(box(2.1 / planks - 0.03, 0.12, 0.92, 0.02), mDeck, 0, 0, 0, q); [-0.44, 0.44].forEach((k) => put(box(2.1 / planks - 0.03, 0.06, 0.05), mRail, 0, 0.27, k, q)); [-0.44, 0.44].forEach((k) => put(box(0.05, 0.24, 0.05), mRail, 0, 0.14, k, q)); out.push(q); }
      [-1.12, 1.12].forEach((x) => put(box(0.22, 0.34, 1.1, 0.03), M(0x6d8296, 0.8), x, 0.13, 0, g)); return out;
    }
    const deckS = bridge(4, 6); bridge(-3.2, 6);

    /* two posts */
    function post(x, z, col, ry) {
      const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g);
      put(box(1.5, 0.9, 1.2, 0.05), M(0xe6edf3, 0.8), 0, 0.45, 0, g); const roof = put(new THREE.CylinderGeometry(0.02, 1.16, 0.62, 4), M(col, 0.7, 0, { flatShading: true }), 0, 1.2, 0, g); roof.rotation.y = Math.PI / 4;
      put(box(0.34, 0.56, 0.04), M(0x24384a), 0.32, 0.29, 0.61, g); put(box(0.38, 0.28, 0.04), glow(AMBER, 0.7), -0.34, 0.52, 0.61, g);
      put(cyl(0.03, 0.03, 2.5, 10), M(0xdfe8f0, 0.4, 0.6), 0.98, 1.25, 0.2, g); return put(new THREE.SphereGeometry(0.13, 20, 14), glow(col, 1.2), 0.98, 2.58, 0.2, g);
    }
    const pN = V(-5.9, 0, -5.2), pS = V(-5.6, 0, 6); const lampN = post(pN.x, pN.z, COBALT, 0.35), lampS = post(pS.x, pS.z, VERM, 0.2);
    const topN = V(), topS = V(); scene.updateMatrixWorld(true); lampN.getWorldPosition(topN); lampS.getWorldPosition(topS);

    /* village the truck has to reach */
    [[-9.4, -0.3, 0x3f7d8c], [-10.2, 1.1, 0x5a6f9a], [-9.1, 1.6, 0x4a8a78]].forEach(([x, z, c], i) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = i * 0.5 + 0.7; scene.add(g); put(box(0.95, 0.65, 0.8, 0.03), M(0xf0e9da), 0, 0.33, 0, g); const r = put(new THREE.CylinderGeometry(0.02, 0.78, 0.45, 4), M(c, 0.8, 0, { flatShading: true }), 0, 0.87, 0, g); r.rotation.y = Math.PI / 4; });

    /* relay on its hill: the same device as in the first section, simplified */
    const relay = new THREE.Group(); relay.position.set(0, 0, 0); scene.add(relay);
    put(cyl(1.5, 2.3, 1.3, 9), M(0x24515a, 0.95, 0, { flatShading: true }), 0, 0.62, 0, relay); put(cyl(0.95, 1.05, 0.16, 32), M(0x6d8296, 0.7), 0, 1.34, 0, relay);
    const dev = new THREE.Group(); dev.position.set(0, 1.42, 0); dev.rotation.y = 0.32; relay.add(dev);
    put(box(1.9, 1.24, 0.86, 0.09), M(0x24384c, 0.5, 0.3), 0, 0.62, 0, dev); put(box(1.96, 0.07, 0.92, 0.03), glow(MINT, 0.35), 0, 1.16, 0, dev);
    put(cyl(0.09, 0.09, 0.2, 16), M(0xe3b34c, 0.3, 0.9), -0.66, 1.32, 0, dev); put(cyl(0.045, 0.06, 1.7, 16), M(0xf1f5f8, 0.5), -0.66, 2.2, 0, dev); const tipO = put(new THREE.SphereGeometry(0.09, 18, 12), glow(MINT, 1.4), -0.66, 3.08, 0, dev);
    put(cyl(0.16, 0.18, 0.14, 24), M(0xff3b22, 0.4), 0.6, 1.26, 0, dev);
    const scr = document.createElement("canvas"); scr.width = 640; scr.height = 380; const sx = scr.getContext("2d"), sT = new THREE.CanvasTexture(scr); sT.colorSpace = THREE.SRGBColorSpace; sT.anisotropy = 8;
    put(box(1.5, 0.94, 0.05, 0.02), M(0x0b1118, 0.5), 0, 0.62, 0.43, dev); put(new THREE.PlaneGeometry(1.4, 0.84), new THREE.MeshBasicMaterial({ map: sT, toneMapped: false }), 0, 0.62, 0.462, dev, true).receiveShadow = false;
    const tip = V(); scene.updateMatrixWorld(true); tipO.getWorldPosition(tip);

    /* command post: tent and the road map board */
    const camp = new THREE.Group(); camp.position.set(7.4, 0, -0.4); scene.add(camp);
    const tent = put(new THREE.CylinderGeometry(0.02, 1.7, 1.5, 4), M(0xe07a2c, 0.85, 0, { flatShading: true, side: THREE.DoubleSide }), 1.5, 0.98, -1.2, camp); tent.rotation.y = Math.PI / 4; put(box(2.2, 0.3, 2.2, 0.02), M(0xc96a22, 0.9), 1.5, 0.15, -1.2, camp);
    put(cyl(0.035, 0.035, 3.1, 10), M(0xdfe8f0, 0.4, 0.6), 1.5, 1.6, -1.2, camp); const lampC = put(new THREE.SphereGeometry(0.13, 20, 14), glow(MINT, 1.3), 1.5, 3.2, -1.2, camp);
    const board = new THREE.Group(); board.position.set(-0.7, 0, 1.1); board.rotation.y = 0.42; camp.add(board);
    [-1.45, 1.45].forEach((x) => put(cyl(0.06, 0.06, 1.2, 10), M(0x8fa3b5, 0.5, 0.5), x, 0.6, -0.06, board)); put(box(3.4, 2.2, 0.12, 0.06), M(0x0d1822, 0.6), 0, 2, 0, board);
    const bc = document.createElement("canvas"); bc.width = 1024; bc.height = 640; const bx = bc.getContext("2d"), bT = new THREE.CanvasTexture(bc); bT.colorSpace = THREE.SRGBColorSpace; bT.anisotropy = 8;
    put(new THREE.PlaneGeometry(3.24, 2.03), new THREE.MeshBasicMaterial({ map: bT, toneMapped: false }), 0, 2, 0.068, board, true).receiveShadow = false;
    const topC = V(), boardTop = V(); scene.updateMatrixWorld(true); lampC.getWorldPosition(topC); board.localToWorld(boardTop.set(0, 3.2, 0));

    /* rescue truck */
    const truck = new THREE.Group(); scene.add(truck); put(box(0.92, 0.42, 0.5, 0.05), M(0xf4f6f8, 0.5), -0.16, 0.42, 0, truck); put(box(0.4, 0.36, 0.48, 0.06), M(0xff5232, 0.5), 0.46, 0.36, 0, truck); put(box(0.94, 0.09, 0.52, 0.02), M(0xff5232, 0.5), -0.16, 0.37, 0, truck); put(box(0.05, 0.16, 0.4), M(0x1c2c3b, 0.2, 0.4), 0.65, 0.43, 0, truck);
    const wheels = []; [-0.42, 0.4].forEach((x) => [-0.24, 0.24].forEach((z) => { const w = put(cyl(0.12, 0.12, 0.1, 16), M(0x10161d, 0.9), x, 0.14, z, truck); w.rotation.x = Math.PI / 2; wheels.push(w); })); const beacon = put(box(0.12, 0.08, 0.3, 0.02), glow(AMBER, 1.5), 0.42, 0.58, 0, truck);

    /* radio links and the letters that travel on them */
    const arc = (a, b, h) => new THREE.QuadraticBezierCurve3(a.clone(), a.clone().add(b).multiplyScalar(0.5).add(V(0, h, 0)), b.clone());
    const link = (cv, n) => { const mat = new THREE.MeshBasicMaterial({ color: 0x9db0c3, transparent: true, opacity: 0.8 }), im = new THREE.InstancedMesh(new THREE.SphereGeometry(0.042, 10, 8), mat, n), d = new THREE.Object3D(); scene.add(im); return { mat, set(t) { for (let i = 0; i < n; i++) { cv.getPointAt(((i + t) / n) % 1, d.position); d.updateMatrix(); im.setMatrixAt(i, d.matrix); } im.instanceMatrix.needsUpdate = true; }, cv }; };
    const lN = link(arc(topN, tip, 1.6), 26), lS = link(arc(topS, tip, 1.6), 26), lC = link(arc(tip, topC, 1.7), 30);
    const letter = (col) => { const g = new THREE.Group(); scene.add(g); put(box(0.74, 0.48, 0.07, 0.03), M(0xfaf7ec, 0.6, 0, { emissive: 0xfaf7ec, emissiveIntensity: 0.25 }), 0, 0, 0, g); [-1, 1].forEach((s) => { const e = put(box(0.44, 0.03, 0.02), M(0x7b8ea0), s * 0.17, 0.09, 0.045, g, true); e.rotation.z = s * 0.52; }); put(cyl(0.09, 0.09, 0.03, 20), glow(col, 0.9), 0, -0.03, 0.05, g, true).rotation.x = Math.PI / 2; return g; };
    const eN = letter(COBALT), eS = letter(VERM);
    const wave = [topN, topS, tip].map((q, i) => [0, 1].map((k) => { const m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.02, 6, 48), new THREE.MeshBasicMaterial({ color: [COBALT, VERM, MINT][i], transparent: true, depthWrite: false })); m.rotation.x = Math.PI / 2; m.position.copy(q); m.userData.k = k * 0.5 + i * 0.21; scene.add(m); return m; })).flat();
    /* debt token: an amber coin that lands on the relay when a loan is written */
    const coin = put(cyl(0.34, 0.34, 0.1, 40), glow(AMBER, 0.45), 0, 0, 0); coin.rotation.x = Math.PI / 2 - 0.2;
    const cross = [-1, 1].map((s) => { const m = put(box(0.95, 0.16, 0.12, 0.03), glow(VERM, 0.9), riverX(4), 1.35, 4, null, true); m.rotation.z = s * 0.78; return m; });

    /* ---- HTML captions pinned to 3D points; a: first p, b: last p ---- */
    const NOTES = [
      { at: V(pN.x, 2.1, pN.z), a: -1, b: 9, c: "", t: ["Pos Utara", "Post North"], hide: [2, 5] }, { at: V(pS.x, 2.1, pS.z), a: -1, b: 9, c: "", t: ["Pos Selatan", "Post South"] },
      { at: V(-9.5, 1.6, 0.8), a: -1, b: 1, c: "", t: ["Desa terdampak", "Affected village"] }, { at: V(-9.5, 1.6, 0.8), a: 4.9, b: 9, c: "mint", t: ["Desa tercapai", "Village reached"], from: 5.9, alt: ["Desa terdampak", "Affected village"] },
      { at: V(0.4, 3.1, 0.6), a: -1, b: 1.02, c: "gelap", t: ["Relai JEDA", "JEDA relay"] }, { at: boardTop, a: -1, b: 9, c: "", t: ["Peta posko", "Command map"] },
      { at: V(riverX(4), 1.9, 4), a: 1.3, b: 3.9, c: "verm", t: ["Jembatan putus", "Bridge is out"] },
      { at: V(3.6, 5.4, 0), a: 1.02, b: 1.98, c: "verm", t: ["Jaringan putus", "Network down"] },
      { at: eN.position, dy: 0.62, a: 2.05, b: 2.98, c: "", t: ["Menunggu <b>19 menit</b>, tetap terbuka", "Waited <b>19 min</b>, still open"] }, { at: eS.position, dy: 0.62, a: 2.05, b: 2.98, c: "verm", t: ["Baru <b>3 menit</b>, jembatan putus", "Only <b>3 min</b> old, bridge out"] },
      { at: eS.position, dy: 0.62, a: 3.02, b: 3.72, c: "verm", t: ["Selatan menyalip", "South jumps ahead"] }, { at: truck.position, dy: 1.15, a: 3.76, b: 4.4, c: "amber", t: ["Truk berbalik arah", "Truck turns around"] },
      { at: V(0.5, 5.3, 0.4), a: 4.05, b: 4.98, c: "amber", t: ["<b>1 utang</b> ditulis di FRAM", "<b>1 debt</b> written to FRAM"] }, { at: eN.position, dy: 0.62, a: 5.03, b: 5.68, c: "mint", t: ["Giliran Utara dilunasi", "North gets its turn back"] }
    ].map((n) => { const el = document.createElement("span"); el.className = "chip3d " + n.c; chips.append(el); return Object.assign(n, { el }); });

    const st = { w: 0, h: 0, narrow: false, t: 0 }; let key = "", lg = 0;
    const F = (w, px) => `${w} ${px}px Man, system-ui, sans-serif`;
    function screen(debt, wait) {
      sx.fillStyle = "#f3f1e8"; sx.fillRect(0, 0, 640, 380); sx.fillStyle = "#101820"; sx.textAlign = "left"; sx.font = F(800, 58); sx.fillText(text("UTANG GILIRAN", "TURN DEBT"), 36, 82);
      sx.font = F(800, 210); sx.fillText(debt ? "1" : "0", 40, 280); sx.font = F(700, 46); sx.fillText(debt ? text("lunasi Utara", "repay North") : wait ? text("menunggu kanal", "waiting for channel") : text("tidak ada utang", "no debt"), 36, 346);
      if (debt) { sx.fillStyle = "#101820"; for (let i = 0; i < 12; i++) sx.fillRect(330 + i % 4 * 66, 120 + (i / 4 | 0) * 56, 48, 40); sx.fillStyle = "#f3f1e8"; for (let i = 1; i < 12; i++) sx.fillRect(334 + i % 4 * 66, 124 + (i / 4 | 0) * 56, 40, 32); } sT.needsUpdate = true;
    }
    function map(down, southKnown, northFresh) {
      const c = bx; c.fillStyle = "#0c1722"; c.fillRect(0, 0, 1024, 640); c.lineCap = "round"; c.lineJoin = "round"; c.strokeStyle = "#1f4c86"; c.lineWidth = 44; c.beginPath(); c.moveTo(380, 0); c.bezierCurveTo(330, 200, 440, 420, 380, 640); c.stroke();
      const road = (y, col, dash) => { c.setLineDash(dash || []); c.strokeStyle = col; c.lineWidth = 26; c.beginPath(); c.moveTo(860, 330); c.lineTo(700, y); c.lineTo(230, y); c.lineTo(120, 330); c.stroke(); c.setLineDash([]); };
      road(170, "#2af5c8"); road(480, southKnown ? "#f5b73b" : "#2af5c8", southKnown ? [4, 44] : null);
      c.fillStyle = "#eaf1f7"; c.textAlign = "center"; c.font = F(800, 54); c.fillText(text("Utara", "North"), 560, 110); c.fillText(text("Selatan", "South"), 560, 580);
      c.font = F(700, 42); c.fillStyle = "#2af5c8"; c.fillText(northFresh ? text("terbuka, baru", "open, fresh") : text("terbuka, 19 menit", "open, 19 min"), 560, 246); c.fillStyle = southKnown ? "#f5b73b" : "#2af5c8"; c.fillText(southKnown ? text("tertutup", "closed") : text("terbuka", "open"), 560, 420);
      if (southKnown) { c.strokeStyle = "#ff5232"; c.lineWidth = 20; c.beginPath(); c.moveTo(345, 445); c.lineTo(415, 515); c.moveTo(415, 445); c.lineTo(345, 515); c.stroke(); }
      [[120, 330, "#eaf1f7"], [860, 330, "#ff8a3c"]].forEach(([x, y, k]) => { c.fillStyle = k; c.beginPath(); c.arc(x, y, 34, 0, 7); c.fill(); });
      if (down) { c.fillStyle = "rgba(255,82,50,.95)"; c.fillRect(0, 0, 1024, 58); c.fillStyle = "#1a0703"; c.font = F(800, 38); c.fillText(text("DATA LAMA, JARINGAN PUTUS", "OLD DATA, NETWORK DOWN"), 512, 43); } bT.needsUpdate = true;
    }
    function theme() {
      const L = light(); mGround.color.set(L ? 0xb9d3c4 : 0x17303a); mSide.color.set(L ? 0x8fae9f : 0x0d1c25); mRoad.color.set(L ? 0x6f7f8c : 0x3b4d5c); mHill.color.set(L ? 0x86b39f : 0x1f4348); mWater.color.set(L ? 0x5b9df0 : 0x1c5fae); mLeaf.color.set(L ? 0x1c8d70 : 0x1fa884); hemi.intensity = L ? 1.5 : 0.9; sun.intensity = L ? 2.4 : 2.1; key = "";
    }
    function resize() { st.w = stage.clientWidth; st.h = stage.clientHeight; st.narrow = st.w <= 900; R.setPixelRatio(Math.min(st.narrow ? 1.75 : 2, devicePixelRatio || 1)); R.setSize(st.w, st.h, false); cam.aspect = st.w / st.h; cam.fov = st.narrow ? 46 : 32;
      if (st.narrow) cam.setViewOffset(st.w, st.h, 0, st.h * 0.14, st.w, st.h); else cam.setViewOffset(st.w, st.h, -st.w * 0.12, 0, st.w, st.h); }
    addEventListener("resize", resize); resize(); theme();

    const ca = V(), cb = V(), ta = V(), tb = V(), q = V(), q2 = V();
    function frame(dt, p) {
      st.t += reduced ? 0 : dt; const t = st.t;
      /* camera: rest on every step, travel between them */
      const i = clamp(Math.floor(p), 0, 5), j = Math.min(5, i + 1), u = ss(0.62, 1.08, p - i), k = st.narrow ? 1.42 + 0.3 * (i === 0 ? 1 - u : i === 4 ? u : i === 5 ? 1 : 0) : Math.max(1, 1.5 / cam.aspect);
      const o = clamp((p - 0.55) / 0.5, 0, 1), e = o * o * (3 - 2 * o);   /* the opening leaves room for its text */
      if (st.narrow) cam.setViewOffset(st.w, st.h, 0, st.h * (-0.12 + 0.26 * e), st.w, st.h); else cam.setViewOffset(st.w, st.h, -st.w * (0.2 - 0.09 * e), 0, st.w, st.h);
      ca.set(...VIEW[i][0]).lerp(cb.set(...VIEW[j][0]), u); ta.set(...VIEW[i][1]).lerp(tb.set(...VIEW[j][1]), u);
      ca.sub(ta).multiplyScalar(k); const sw = reduced ? 0 : Math.sin(t * 0.23) * 0.035; ca.applyAxisAngle(q.set(0, 1, 0), sw).add(ta); cam.position.copy(ca); cam.lookAt(ta); cam.updateProjectionMatrix();

      const up = p >= 2, down = p >= 1 && !up, debt = p >= 3.42 && p < 5.4, southKnown = p >= 3.74, fresh = p >= 5.7;
      const nk = [down, southKnown, fresh, debt, text("i", "e")].join(); if (nk !== key) { key = nk; screen(debt, down); map(down, southKnown, fresh); }

      /* bridge gives way during the first step */
      deckS.forEach((d, n) => { const f = n === 0 || n === 5 ? 0 : ss(1.08 + Math.abs(n - 2.5) * 0.05, 1.42 + Math.abs(n - 2.5) * 0.05, p); d.position.y = 0.16 - f * 1.5 + f * Math.sin(t * 1.3 + n) * 0.02; d.rotation.set(f * (n % 2 ? 0.7 : -0.55), 0, f * (n - 2.5) * 0.32); });
      const cs = ss(1.3, 1.5, p) * (1 + Math.sin(t * 3) * 0.05); cross.forEach((m) => { m.visible = cs > 0.01; m.scale.setScalar(Math.max(0.001, cs)); });

      /* links */
      const live = (l, c, o2, sp) => { l.mat.color.set(c); l.mat.opacity = o2; l.set((t * sp) % 1); };
      live(lN, 0x5ea2ff, p >= 5 ? 0.95 : 0.4, p >= 5 ? 0.9 : 0.25); live(lS, p >= 1.4 && p < 4 ? VERM : 0x9db0c3, p >= 3 && p < 4 ? 0.95 : 0.4, p >= 3 && p < 4 ? 0.9 : 0.25); live(lC, down ? VERM : MINT, down ? 0.35 + 0.3 * Math.sin(t * 5) ** 2 : 0.85, down ? 0 : 0.6);
      wave.forEach((m, n) => { const a = (t * 0.55 + m.userData.k) % 1, src = n >> 1, on = src === 2 ? up || p < 1 : true; m.visible = on && !reduced; m.scale.setScalar(0.15 + a * 1.1); m.material.opacity = (1 - a) * 0.7; });

      /* letters wait at the relay, travel, then disappear into the map */
      const seatN = q.set(-1.5, 3.5, 0.9), bob = (n) => Math.sin(t * 1.8 + n) * 0.06;
      const go = (e, from, seat, s0) => {
        const inn = ss(1.55, 1.95, p); let sc = inn;
        if (p < s0) { from.cv.getPointAt(clamp(inn, 0, 1), e.position); e.position.lerp(seat, ss(1.75, 2, p)); e.position.y += bob(s0) * inn; }
        else { const a = ss(s0, s0 + 0.3, p), b = ss(s0 + 0.36, s0 + 0.72, p); e.position.copy(seat).lerp(tip, a); if (b > 0) lC.cv.getPointAt(b, e.position); sc = 1 - ss(s0 + 0.68, s0 + 0.76, p); }
        e.visible = sc > 0.01; e.scale.setScalar(Math.max(0.001, sc)); e.quaternion.copy(cam.quaternion);
      };
      go(eN, lN, seatN, 5.03); go(eS, lS, q2.set(-1.35, 2.35, 1.9), 3.03);
      const cn = ss(3.42, 3.7, p) * (1 - ss(5.3, 5.5, p)); coin.visible = cn > 0.01; coin.position.set(1.25, 2.3 + (1 - cn) * 1.6 + 0.9 + bob(3) * 0.8, 0.5); coin.rotation.z = Math.sin(t * 1.3) * 0.55 + (1 - cn) * 6; coin.scale.setScalar(Math.max(0.001, cn));

      /* truck: heads for the south bridge, turns back once the map is right, crosses in the north */
      const stop = 0.545, jn = 0.428; let cv = south, s, dir = 1;
      if (p < 3.78) s = 0.02 + (stop - 0.02) * ss(0.1, 2.9, p) ; else if (p < 4.5) { s = stop + (jn - stop) * ss(3.86, 4.5, p); dir = -1; } else { cv = north; s = 0.03 + 0.93 * ss(4.55, 5.92, p); }
      cv.getPointAt(clamp(s, 0, 1), q2); const tg = cv.getTangentAt(clamp(s, 0, 1), cb); let ang = Math.atan2(-tg.z, tg.x); if (cv === south && p > 3.76) ang += Math.PI * ss(3.76, 3.9, p); else if (dir < 0) ang += Math.PI;
      const onDeck = Math.max(0, 1 - Math.abs(q2.x - riverX(q2.z)) / 1.35); truck.position.set(q2.x, 0.04 + ss(0, 0.3, onDeck) * 0.17, q2.z); truck.rotation.y = ang; wheels.forEach((w) => { w.rotation.y = s * 60; }); beacon.material.emissiveIntensity = 1 + Math.sin(t * 8) * 0.9;

      river.offset.y = -t * 0.12; trees.forEach((g, n) => { g.rotation.z = Math.sin(t * 1.1 + n * 1.3) * 0.022; });
      [lampN, lampS, lampC].forEach((m, n) => { m.material.emissiveIntensity = 1.1 + Math.sin(t * 3 + n * 2) * 0.5; }); lampC.material.color.set(down ? VERM : MINT); lampC.material.emissive.set(down ? VERM : MINT);
      R.render(scene, cam);

      NOTES.forEach((n) => {
        const on = p >= n.a && p <= n.b && !(st.narrow && p < 0.75) && !(n.hide && p > n.hide[0] && p < n.hide[1]), el = n.el; if (!on) { if (n.on !== false) { n.on = false; el.classList.remove("ya"); } return; }
        const use = n.from !== undefined && p < n.from ? n.alt : n.t, html = text(use[0], use[1]); if (n.html !== html) { n.html = html; el.innerHTML = html; }
        q.copy(n.at); q.y += n.dy || 0; q.project(cam); const x = (q.x * 0.5 + 0.5) * st.w, y = (-q.y * 0.5 + 0.5) * st.h, hw = el.offsetWidth / 2;
        const inside = q.z < 1 && x > hw * 0.4 && x < st.w - hw * 0.4 && y > 86 && y < st.h - 30; if (n.on !== inside) { n.on = inside; el.classList.toggle("ya", inside); }
        el.style.transform = `translate(${(clamp(x, hw + 8, st.w - hw - 8) - hw).toFixed(1)}px,${Math.max(st.narrow ? 66 : 78, y - el.offsetHeight).toFixed(1)}px)`;
      });
    }
    return { st, frame, theme, resize, refresh: () => { key = ""; NOTES.forEach((n) => { n.html = null; }); } };
  }
  return { create };
})();
