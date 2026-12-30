/* JEDA-NODE R1 as twelve separately modelled parts on a twelve-post diorama.
   One scene graph: layer 0 = surfaces, layer 1 = X-ray edges seen by the lens. */
window.JedaDevice = (function () {
  "use strict";

  let lib = null;
  const loadThree = () => (lib = lib || unpackThree());
  async function unpackThree() {
    const bin = window.TB_THREE_BINARIES;
    const url = (b64, dep) => {
      let src = atob(b64);
      if (dep) src = src.replace(/from\s+['"]three['"]/g, `from '${dep}'`);
      return URL.createObjectURL(new Blob([Uint8Array.from(src, (c) => c.charCodeAt(0))], { type: "text/javascript" }));
    };
    const main = url(bin.three);
    const [THREE, round, room] = await Promise.all([import(main), import(url(bin.Round, main)), import(url(bin.Room, main))]);
    return { THREE, RoundedBoxGeometry: round.RoundedBoxGeometry, RoomEnvironment: room.RoomEnvironment };
  }

  const MINT = 0x2af5c8, COBALT = 0x3b8bf5, AMBER = 0xf5b73b, VERM = 0xff5232;

  /* offset = exploded position added to the assembled one; grow = exploded scale
     (chips are enlarged so their print stays legible); focus = scale when isolated. */
  /* order in which parts leave the case, outermost first */
  const LEAVE = [1.5, 1.2, 0, 0.5, 3, 3.6, 4.2, 4.8, 6, 7, 7.6, 2.2], SPAN = 0.52;
  const LAYOUT = [
    { off: [-2.75, -1.3, 0.1], grow: 1, focus: 1.35, anchor: [0, 0.75, 0], side: "L", view: [0.25, 0] },
    { off: [0, 1.62, 0], grow: 1, focus: 1.1, anchor: [-1.45, 0.05, 0.6], side: "L", view: [0.75, -0.5] },
    { off: [-0.35, 2.72, 0], grow: 1.15, focus: 2.4, anchor: [-0.7, 0.05, 0.2], side: "L", view: [1.0, -0.35] },
    { off: [0.75, 2.62, 0], grow: 1.25, focus: 3.6, anchor: [0.3, 0.2, 0], side: "R", view: [0.6, -0.6] },
    { off: [1.45, 0.72, -0.1], grow: 1.75, focus: 4.6, anchor: [0.3, 0.08, 0], side: "R", view: [0.85, -0.45] },
    { off: [-1.6, 0.72, 0.1], grow: 1.75, focus: 4.2, anchor: [-0.35, 0.08, 0], side: "L", view: [0.85, -0.45] },
    { off: [-0.38, 0.72, 0.62], grow: 2.1, focus: 7.5, anchor: [-0.15, 0.06, 0.1], side: "L", view: [0.85, -0.45] },
    { off: [0.72, 0.72, 0.72], grow: 2.1, focus: 4, anchor: [0.3, 0.06, 0], side: "R", view: [0.85, -0.45] },
    { off: [0, -0.55, 0], grow: 1, focus: 1.15, anchor: [1.45, 0.03, 0.3], side: "R", view: [0.8, -0.45] },
    { off: [0, -1.5, 0], grow: 1, focus: 1.35, anchor: [1.35, 0.1, 0.2], side: "R", view: [0.6, -0.5] },
    { off: [0, -2.95, 0], grow: 1, focus: 1.2, anchor: [-1.65, 0.3, 0.7], side: "L", view: [0.62, -0.55] },
    { off: [0.36, -1.25, 0.1], grow: 0.86, focus: 1.05, anchor: [1.0, 0.4, 0], side: "R", view: [0.35, -0.5] }
  ];

  function tex(THREE, w, h, draw) {
    const c = document.createElement("canvas"); c.width = w; c.height = h;
    draw(c.getContext("2d"), w, h);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    return t;
  }

  function build(THREE, RBox) {
    const root = new THREE.Group(), parts = [];
    const M = (color, rough, metal, extra) => new THREE.MeshStandardMaterial(Object.assign({ color, roughness: rough, metalness: metal }, extra));
    const box = (w, h, d, r) => r ? new RBox(w, h, d, 4, r) : new THREE.BoxGeometry(w, h, d);
    const cyl = (a, b, h, s) => new THREE.CylinderGeometry(a, b, h, s || 40);
    let g;
    const start = (x, y, z) => { g = new THREE.Group(); g.position.set(x, y, z); root.add(g); parts.push({ group: g, base: g.position.clone() }); };
    const add = (geo, mat, x, y, z, rx, ry, rz) => {
      const m = new THREE.Mesh(geo, mat); m.position.set(x || 0, y || 0, z || 0); m.rotation.set(rx || 0, ry || 0, rz || 0); g.add(m); return m;
    };
    const label = (w, d, x, y, z, draw, res) => {
      const s = res || 420;
      const m = add(new THREE.PlaneGeometry(w, d), new THREE.MeshStandardMaterial({ map: tex(THREE, Math.round(w * s), Math.round(d * s), draw), roughness: 0.55, metalness: 0.05, transparent: true }), x, y, z, -Math.PI / 2);
      m.userData.flat = true; return m;
    };
    const plate = (w, d, r) => {
      const s = new THREE.Shape(), x = w / 2, y = d / 2;
      s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, -y + r); s.lineTo(x, y - r); s.quadraticCurveTo(x, y, x - r, y);
      s.lineTo(-x + r, y); s.quadraticCurveTo(-x, y, -x, y - r); s.lineTo(-x, -y + r); s.quadraticCurveTo(-x, -y, -x + r, -y); return s;
    };
    const rectHole = (cx, cy, w, h) => { const p = new THREE.Path(); p.moveTo(cx - w / 2, cy - h / 2); p.lineTo(cx - w / 2, cy + h / 2); p.lineTo(cx + w / 2, cy + h / 2); p.lineTo(cx + w / 2, cy - h / 2); p.closePath(); return p; };
    const extr = (s, h, bevel) => new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: !!bevel, bevelThickness: 0.025, bevelSize: 0.025, bevelSegments: 3, curveSegments: 10 }).rotateX(-Math.PI / 2);
    const font = (px, w) => `${w || 800} ${px}px Man, system-ui, sans-serif`;

    const brass = () => M(0xe3b34c, 0.26, 0.95), chrome = () => M(0xdfe8f0, 0.18, 1), steel = () => M(0xb9c6d2, 0.3, 0.95), black = () => M(0x10161d, 0.45, 0.25);

    /* 1. Antenna */
    start(-1.35, 1.12, -0.72);
    add(cyl(0.17, 0.17, 0.16, 6), brass(), 0, 0.02, 0);
    add(cyl(0.12, 0.12, 0.26), brass(), 0, 0.2, 0);
    for (let k = 0; k < 4; k++) add(new THREE.TorusGeometry(0.123, 0.012, 8, 32), brass(), 0, 0.12 + k * 0.055, 0, Math.PI / 2);
    add(cyl(0.13, 0.15, 0.34), black(), 0, 0.5, 0);
    add(cyl(0.075, 0.1, 2.15), M(0xf1f4f2, 0.42, 0.05), 0, 1.72, 0);
    add(cyl(0.102, 0.102, 0.1), M(MINT, 0.4, 0.1), 0, 0.86, 0);
    add(cyl(0.088, 0.088, 0.07), M(MINT, 0.4, 0.1), 0, 2.2, 0);
    add(new THREE.SphereGeometry(0.076, 24, 16), black(), 0, 2.8, 0);

    /* 2. Lid with window, SOS cut-out, gasket and bolts */
    start(0, 0.92, 0);
    {
      const s = plate(3.4, 2.1, 0.26);
      s.holes.push(rectHole(-0.42, 0.06, 1.5, 0.84));
      const h = new THREE.Path(); h.absarc(1.12, 0.02, 0.27, 0, Math.PI * 2, true); s.holes.push(h);
      add(extr(s, 0.16, true), M(0x2b3d50, 0.46, 0.5), 0, 0, 0);
      const f = plate(1.66, 1.0, 0.08); f.holes.push(rectHole(0, 0, 1.5, 0.84));
      add(extr(f, 0.035), M(0x0c1218, 0.5, 0.3), -0.42, 0.185, -0.06);
      const r = plate(3.22, 1.92, 0.2); r.holes.push(new THREE.Path(plate(3.06, 1.76, 0.16).getPoints(10)));
      add(extr(r, 0.07), M(VERM, 0.6, 0.02), 0, -0.1, 0);
      [[-1.5, -0.86], [1.5, -0.86], [-1.5, 0.86], [1.5, 0.86]].forEach(([x, z]) => {
        add(cyl(0.085, 0.085, 0.06, 32), chrome(), x, 0.21, z); add(cyl(0.045, 0.045, 0.062, 6), black(), x, 0.215, z);
      });
      label(1.5, 0.22, -0.42, 0.192, 0.72, (c, w, h) => { c.fillStyle = "#2af5c8"; c.font = font(h * 0.62); c.textBaseline = "middle"; c.fillText("JEDA-NODE R1", 6, h / 2); });
    }

    /* 3. E-Ink display */
    start(-0.42, 1.06, -0.06);
    add(box(1.5, 0.05, 0.84, 0.02), M(0xc9cfcc, 0.6, 0.1), 0, 0, 0);
    label(1.4, 0.74, 0, 0.027, 0, (c, w, h) => {
      c.fillStyle = "#f3f1e8"; c.fillRect(0, 0, w, h); c.fillStyle = "#101820"; c.textBaseline = "alphabetic";
      c.font = font(h * 0.15); c.fillText("UTANG GILIRAN", w * 0.05, h * 0.2);
      c.font = font(h * 0.52); c.fillText("1", w * 0.06, h * 0.7);
      c.font = font(h * 0.13); c.fillText("lunasi pos 07", w * 0.05, h * 0.9);
      c.fillRect(w * 0.47, h * 0.08, 3, h * 0.84);
      for (let i = 0; i < 12; i++) { const x = w * 0.53 + (i % 4) * w * 0.112, y = h * 0.1 + Math.floor(i / 4) * h * 0.29; c.lineWidth = 3; c.strokeStyle = "#101820"; c.strokeRect(x, y, w * 0.09, h * 0.22); if (i === 2 || i === 9) c.fillRect(x, y, w * 0.09, h * 0.22); }
    }, 520);
    add(box(0.5, 0.012, 0.22), M(0xd98a2b, 0.5, 0.2), 0.2, -0.012, 0.52);
    for (let k = 0; k < 9; k++) add(box(0.022, 0.014, 0.1), brass(), 0.02 + k * 0.045, -0.01, 0.58);

    /* 4. SOS switch */
    start(1.12, 1.08, -0.02);
    add(cyl(0.3, 0.3, 0.07), M(AMBER, 0.45, 0.1), 0, 0, 0);
    add(cyl(0.17, 0.17, 0.2), steel(), 0, 0.1, 0);
    add(cyl(0.24, 0.21, 0.13), M(0xe92a34, 0.32, 0.05, { emissive: 0x5a0308, emissiveIntensity: 0.5 }), 0, 0.24, 0);
    { const m = add(new THREE.SphereGeometry(0.24, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2), M(0xe92a34, 0.3, 0.05, { emissive: 0x5a0308, emissiveIntensity: 0.5 }), 0, 0.3, 0); m.scale.y = 0.3; }
    label(0.34, 0.15, 0, 0.376, 0, (c, w, h) => { c.fillStyle = "#fff"; c.font = font(h * 0.95, 900); c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("SOS", w / 2, h / 2 + 2); });
    [-1, 1].forEach((s) => add(new THREE.TorusGeometry(0.33, 0.028, 10, 32, Math.PI), chrome(), s * 0.2, 0.03, 0, 0, Math.PI / 2, 0).scale.set(0.85, 1.25, 1));
    add(cyl(0.11, 0.11, 0.24), black(), 0, -0.14, 0);

    /* 5. LoRa radio */
    start(0.95, 0.66, -0.42);
    add(box(0.72, 0.03, 0.56), M(0x123a5e, 0.5, 0.2), 0, 0, 0);
    add(box(0.54, 0.09, 0.44, 0.02), steel(), -0.05, 0.06, 0);
    label(0.5, 0.4, -0.05, 0.107, 0, (c, w, h) => { c.fillStyle = "#101820"; c.textAlign = "center"; c.font = font(h * 0.24, 900); c.fillText("SX1262", w / 2, h * 0.36); c.font = font(h * 0.17); c.fillText("LoRa", w / 2, h * 0.6); c.fillText("921,5 MHz", w / 2, h * 0.84); }, 640);
    add(cyl(0.045, 0.045, 0.05), brass(), 0.29, 0.04, -0.17); add(cyl(0.02, 0.02, 0.07), chrome(), 0.29, 0.045, -0.17);
    for (let k = 0; k < 8; k++) { add(box(0.05, 0.032, 0.04), brass(), -0.3 + k * 0.085, 0, 0.275); add(box(0.05, 0.032, 0.04), brass(), -0.3 + k * 0.085, 0, -0.275); }

    /* 6. MCU */
    start(-0.95, 0.66, -0.3);
    add(box(0.68, 0.03, 0.9), M(0x0d1015, 0.55, 0.2), 0, 0, 0);
    add(box(0.6, 0.09, 0.62, 0.02), steel(), 0, 0.06, 0.1);
    label(0.56, 0.56, 0, 0.107, 0.1, (c, w, h) => { c.fillStyle = "#101820"; c.textAlign = "center"; c.font = font(h * 0.18, 900); c.fillText("ESP32-S3", w / 2, h * 0.42); c.font = font(h * 0.12); c.fillText("penjadwal JEDA", w / 2, h * 0.62); c.strokeStyle = "#101820"; c.lineWidth = 3; c.strokeRect(w * 0.06, h * 0.08, w * 0.88, h * 0.84); }, 620);
    for (let k = 0; k < 5; k++) { add(box(0.02, 0.012, 0.15), brass(), -0.24 + k * 0.12, 0.022, -0.34); if (k < 4) add(box(0.12, 0.012, 0.02), brass(), -0.18 + k * 0.12, 0.022, k % 2 ? -0.27 : -0.41); }
    for (let k = 0; k < 9; k++) [-1, 1].forEach((s) => add(box(0.05, 0.032, 0.045), brass(), s * 0.335, 0, -0.2 + k * 0.075));

    /* 7. FRAM, 8-pin SOIC */
    const soic = (x, z, w, d, name, sub, col) => {
      add(box(w, 0.1, d, 0.015), M(0x161c24, 0.5, 0.15), x, 0.03, z);
      add(cyl(0.018, 0.018, 0.005, 16), M(0x5d6b79, 0.6, 0.1), x - w * 0.38, 0.082, z + d * 0.3);
      label(w * 0.94, d * 0.86, x, 0.0825, z, (c, W, H) => { c.fillStyle = col; c.textAlign = "center"; c.font = font(H * 0.36, 900); c.fillText(name, W / 2, H * 0.45); c.fillStyle = "#eaf1f7"; c.font = font(H * 0.24); c.fillText(sub, W / 2, H * 0.82); }, 1100);
      for (let k = 0; k < 4; k++) [-1, 1].forEach((s) => { const px = x - w * 0.36 + k * w * 0.24; add(box(0.03, 0.02, 0.07), chrome(), px, -0.012, z + s * (d / 2 + 0.03)); add(box(0.03, 0.05, 0.012), chrome(), px, 0.01, z + s * (d / 2 + 0.002)); });
    };
    start(0.02, 0.66, 0.42);
    soic(0, 0, 0.42, 0.26, "FRAM", "bit utang", "#f5b73b");

    /* 8. Crypto and RTC with coin cell */
    start(0.8, 0.66, 0.42);
    soic(-0.24, 0, 0.3, 0.2, "ATECC", "kunci", "#2af5c8");
    soic(0.12, -0.15, 0.3, 0.2, "DS3231", "jam", "#6fb0ff");
    add(cyl(0.17, 0.17, 0.03), black(), 0.42, 0.0, 0.08); add(cyl(0.145, 0.145, 0.05), chrome(), 0.42, 0.03, 0.08);
    label(0.2, 0.12, 0.42, 0.057, 0.08, (c, w, h) => { c.fillStyle = "#26323d"; c.textAlign = "center"; c.font = font(h * 0.55); c.fillText("+ 3V", w / 2, h * 0.7); }, 900);

    /* 9. Main board */
    start(0, 0.6, 0);
    add(box(3.0, 0.06, 1.72, 0.02), M(0x0c5a50, 0.5, 0.15), 0, 0, 0);
    label(2.96, 1.68, 0, 0.033, 0, (c, w, h) => {
      c.strokeStyle = "rgba(245,200,81,.85)"; c.lineWidth = 4;
      for (let i = 0; i < 15; i++) { const y = h * 0.1 + i * h * 0.056, k = w * (0.3 + (i % 5) * 0.045); c.beginPath(); c.moveTo(w * 0.05, y); c.lineTo(k, y); c.lineTo(k + h * 0.028, y + h * 0.028); c.lineTo(w * 0.95, y + h * 0.028); c.stroke(); }
      c.fillStyle = "#0c5a50"; [[0.18, 0.32, 0.25, 0.56], [0.815, 0.25, 0.27, 0.36], [0.5, 0.75, 0.17, 0.22], [0.78, 0.76, 0.32, 0.26]].forEach(([x, y, a, b]) => { c.fillRect((x - a / 2) * w, (y - b / 2) * h, a * w, b * h); c.strokeStyle = "#eaf1f7"; c.lineWidth = 3; c.strokeRect((x - a / 2) * w, (y - b / 2) * h, a * w, b * h); });
      c.fillStyle = "#f5c851"; for (let i = 0; i < 26; i++) { c.beginPath(); c.arc(w * (0.05 + i * 0.036), h * 0.955, 6, 0, 7); c.fill(); }
      c.fillStyle = "#eaf1f7"; c.font = font(h * 0.075); c.fillText("JEDA-CORE", w * 0.34, h * 0.33); c.font = font(h * 0.05); c.fillText("papan 4 lapis", w * 0.34, h * 0.41);
    }, 360);
    [[-1.38, -0.74], [1.38, -0.74], [-1.38, 0.74], [1.38, 0.74]].forEach(([x, z]) => add(new THREE.TorusGeometry(0.06, 0.022, 10, 28), brass(), x, 0.036, z, Math.PI / 2));
    add(box(0.26, 0.12, 0.2, 0.02), steel(), -1.42, 0.08, 0.35);
    for (let k = 0; k < 6; k++) add(box(0.07, 0.05, 0.04), M(k % 2 ? 0x8a5a2b : 0x1b1f26, 0.5, 0.1), -0.25 + k * 0.12, 0.055, -0.1);
    const led = add(new THREE.SphereGeometry(0.035, 16, 12), new THREE.MeshStandardMaterial({ color: MINT, emissive: MINT, emissiveIntensity: 2 }), 1.4, 0.06, 0.5);

    /* 10. Battery and charger */
    start(0, 0.3, 0);
    [-0.32, 0.32].forEach((z, i) => {
      add(cyl(0.27, 0.27, 1.9, 48), M(0x1f6fe0, 0.42, 0.15), -0.35, 0, z, 0, 0, Math.PI / 2);
      add(cyl(0.272, 0.272, 0.12, 48), M(0xf4f7f9, 0.5, 0.05), 0.42, 0, z, 0, 0, Math.PI / 2);
      add(cyl(0.255, 0.255, 0.05, 48), chrome(), 0.625, 0, z, 0, 0, Math.PI / 2);
      add(cyl(0.09, 0.09, 0.06, 32), chrome(), 0.67, 0, z, 0, 0, Math.PI / 2);
      label(1.36, 0.27, -0.46, 0.2745, z, (c, w, h) => { c.fillStyle = "#fff"; c.font = font(h * 0.6, 900); c.textBaseline = "middle"; c.fillText(i ? "6.000 mAh" : "LiFePO4 3,2 V", 8, h / 2); });
    });
    [-1.2, 0.3].forEach((x) => add(box(0.07, 0.6, 1.26, 0.03), black(), x, -0.02, 0));
    add(box(0.52, 0.05, 1.2), M(0x0c5a50, 0.5, 0.15), 1.12, 0, 0);
    add(box(0.26, 0.17, 0.3, 0.02), M(0x2a2f36, 0.5, 0.3), 1.1, 0.11, 0.3); add(cyl(0.09, 0.09, 0.2), steel(), 1.02, 0.12, -0.12); add(cyl(0.09, 0.09, 0.2), steel(), 1.24, 0.12, -0.12);
    label(0.46, 0.18, 1.12, 0.027, -0.42, (c, w, h) => { c.fillStyle = "#eaf1f7"; c.font = font(h * 0.7); c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("MPPT", w / 2, h / 2); }, 640);
    add(cyl(0.022, 0.022, 0.62, 12), M(0xe92a34, 0.5, 0), 0.86, 0.02, 0.4, 0, 0.3, Math.PI / 2); add(cyl(0.022, 0.022, 0.62, 12), black(), 0.86, 0.02, -0.4, 0, -0.3, Math.PI / 2);

    /* 11. Case: open tray */
    start(0, -0.04, 0);
    {
      const shell = M(0x34485c, 0.5, 0.5), wall = plate(3.4, 2.1, 0.26);
      wall.holes.push(new THREE.Path(plate(3.14, 1.84, 0.18).getPoints(10)));
      add(extr(plate(3.4, 2.1, 0.26), 0.1), shell, 0, 0, 0);
      add(extr(wall, 0.84), shell, 0, 0.05, 0);
      [[-1.38, -0.74], [1.38, -0.74], [-1.38, 0.74], [1.38, 0.74]].forEach(([x, z]) => add(cyl(0.08, 0.08, 0.5), brass(), x, 0.34, z));
      [-1.15, -0.8, 0.8, 1.15].forEach((x) => [-1, 1].forEach((s) => add(box(0.12, 0.66, 0.06, 0.02), M(0x22303d, 0.6, 0.3), x, 0.46, s * 1.07)));
      add(cyl(0.2, 0.2, 0.1, 6), steel(), 1.74, 0.42, 0.35, 0, 0, Math.PI / 2); add(cyl(0.15, 0.15, 0.26), chrome(), 1.84, 0.42, 0.35, 0, 0, Math.PI / 2);
      for (let k = 0; k < 4; k++) add(cyl(0.018, 0.018, 0.02, 10), brass(), 1.975, 0.42 + Math.sin(k * 1.57) * 0.07, 0.35 + Math.cos(k * 1.57) * 0.07, 0, 0, Math.PI / 2);
      [-1, 1].forEach((s) => { add(box(0.3, 0.07, 0.5, 0.03), shell, s * 1.8, 0.05, -0.62); });
      const p = add(new THREE.PlaneGeometry(1.1, 0.3), new THREE.MeshStandardMaterial({ transparent: true, roughness: 0.6, map: tex(THREE, 660, 180, (c, w, h) => { c.fillStyle = "#f5b73b"; c.font = font(h * 0.62, 900); c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("sasis IP67", w / 2, h / 2); }) }), 0, 0.46, 1.056);
      p.userData.flat = true;
    }

    /* 12. Folding solar panel */
    start(3.15, 0.62, 0.35);
    {
      const cell = () => new THREE.MeshStandardMaterial({ roughness: 0.22, metalness: 0.35, map: tex(THREE, 512, 640, (c, w, h) => {
        c.fillStyle = "#0b2f66"; c.fillRect(0, 0, w, h);
        for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++) { const x = i * w / 4 + 6, y = j * h / 5 + 6, a = w / 4 - 12, b = h / 5 - 12; const gr = c.createLinearGradient(x, y, x + a, y + b); gr.addColorStop(0, "#1f63c4"); gr.addColorStop(1, "#123f86"); c.fillStyle = gr; c.fillRect(x, y, a, b); c.strokeStyle = "rgba(234,241,247,.75)"; c.lineWidth = 3; for (let k = 1; k < 3; k++) { c.beginPath(); c.moveTo(x + a * k / 3, y); c.lineTo(x + a * k / 3, y + b); c.stroke(); } }
      }) });
      const tilt = new THREE.Group(); tilt.rotation.set(0.62, 0, 0); g.add(tilt); const keep = g; g = tilt;
      [-0.62, 0.62].forEach((x) => { add(box(1.16, 0.07, 1.6, 0.02), M(0xc5d0da, 0.35, 0.8), x, 0, 0); const m = add(new THREE.PlaneGeometry(1.06, 1.5), cell(), x, 0.037, 0, -Math.PI / 2); m.userData.flat = true; });
      [-0.55, 0, 0.55].forEach((z) => add(cyl(0.05, 0.05, 0.28, 20), brass(), 0, 0, z, Math.PI / 2));
      g = keep;
      [-0.9, 0.9].forEach((x) => add(cyl(0.03, 0.03, 1.15, 12), steel(), x, -0.12, -0.56, -0.12));
      add(box(2.0, 0.05, 0.07), steel(), 0, -0.68, -0.5);
    }

    parts.forEach((p, i) => {
      Object.assign(p, LAYOUT[i], { exp: new THREE.Vector3(...LAYOUT[i].off), vis: 1, foc: 0, mats: new Set(), meshes: [] });
      const xcol = [MINT, COBALT, 0xeaf1f7, VERM, AMBER, MINT, AMBER, COBALT, MINT, COBALT, 0x8ca0b5, AMBER][i];
      const line = new THREE.LineBasicMaterial({ color: xcol, transparent: true, opacity: 0.95 });
      const ghost = new THREE.MeshBasicMaterial({ color: xcol, transparent: true, opacity: 0.1, depthWrite: false, blending: THREE.AdditiveBlending });
      const list = []; p.group.traverse((o) => o.isMesh && list.push(o));
      list.forEach((o) => {
        o.userData.part = i; p.mats.add(o.material); p.meshes.push(o); o.material.userData.t = o.material.transparent;
        if (o.userData.flat) return;
        const e = new THREE.LineSegments(new THREE.EdgesGeometry(o.geometry, 28), line); e.layers.set(1); o.add(e);
        const gh = new THREE.Mesh(o.geometry, ghost); gh.layers.set(1); o.add(gh);
      });
      const bb = new THREE.Box3().setFromObject(p.group); p.mid = p.group.worldToLocal(bb.getCenter(new THREE.Vector3()));
      p.radius = bb.getSize(new THREE.Vector3()).length() / 2;
    });
    return { root, parts, led };
  }

  /* Diorama: relay at the centre, twelve posts, twelve roads. */
  function diorama(THREE, RBox) {
    const grp = new THREE.Group(), std = (c, r, m, e) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: r, metalness: m, transparent: true }, e));
    const add = (geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); grp.add(m); return m; };
    add(new THREE.CylinderGeometry(5.1, 5.3, 0.34, 120), std(0x16273a, 0.7, 0.3), 0, -0.3, 0);
    add(new THREE.CylinderGeometry(4.95, 4.95, 0.03, 120), std(0x0f1d2b, 0.85, 0.1), 0, -0.12, 0);
    const ring = (r, t, c) => { const m = add(new THREE.TorusGeometry(r, t, 12, 160), std(c, 0.4, 0.3), 0, -0.11, 0); m.rotation.x = Math.PI / 2; };
    ring(5.08, 0.055, AMBER); ring(2.55, 0.03, COBALT);
    const tick = new THREE.InstancedMesh(new THREE.BoxGeometry(0.03, 0.16, 0.05), std(0x8ca0b5, 0.5, 0.4), 180), mx = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0);
    for (let k = 0; k < 180; k++) { const a = k / 180 * Math.PI * 2; q.setFromAxisAngle(up, -a); mx.compose(new THREE.Vector3(Math.cos(a) * 5.24, -0.28, Math.sin(a) * 5.24), q, new THREE.Vector3(1, k % 15 ? 1 : 1.7, 1)); tick.setMatrixAt(k, mx); }
    grp.add(tick);
    const posts = [];
    for (let i = 0; i < 12; i++) {
      const a = i / 12 * Math.PI * 2 + Math.PI / 12, dir = new THREE.Vector3(Math.cos(a), 0, Math.sin(a)), roads = [];
      const road = std(0x2af5c8, 0.6, 0, { emissive: 0x2af5c8, emissiveIntensity: 0.25 });
      for (const [from, len] of [[2.62, 0.62], [3.52, 0.6]]) { const m = add(new THREE.BoxGeometry(len, 0.05, 0.17), road, dir.x * (from + len / 2), -0.08, dir.z * (from + len / 2)); m.rotation.y = -a; roads.push(m); }
      const bridge = add(new THREE.BoxGeometry(0.3, 0.05, 0.17), road, dir.x * 3.38, -0.08, dir.z * 3.38); bridge.rotation.y = -a;
      const bar = add(new RBox(0.07, 0.2, 0.42, 2, 0.02), std(VERM, 0.5, 0, { emissive: VERM, emissiveIntensity: 0.5 }), dir.x * 3.16, 0.03, dir.z * 3.16); bar.rotation.y = -a;
      add(new THREE.CylinderGeometry(0.16, 0.2, 0.22, 28), std(0x37506a, 0.5, 0.4), dir.x * 4.4, 0, dir.z * 4.4);
      add(new THREE.CylinderGeometry(0.028, 0.028, 0.62, 12), std(0xdfe8f0, 0.3, 0.8), dir.x * 4.4, 0.4, dir.z * 4.4);
      const lamp = add(new THREE.SphereGeometry(0.095, 24, 16), std(MINT, 0.4, 0, { emissive: MINT, emissiveIntensity: 1.2 }), dir.x * 4.4, 0.76, dir.z * 4.4);
      posts.push({ dir, road, bridge, bar, lamp, by: -0.08 });
    }
    const packet = add(new THREE.SphereGeometry(0.11, 24, 16), std(AMBER, 0.3, 0, { emissive: AMBER, emissiveIntensity: 2 }), 0, 0, 0); packet.visible = false;
    const mats = new Set(); grp.traverse((o) => o.material && mats.add(o.material));
    const rings = [0, 1].map(() => { const r = new THREE.Mesh(new THREE.TorusGeometry(1, 0.022, 8, 72), new THREE.MeshBasicMaterial({ color: MINT, transparent: true, depthWrite: false })); r.rotation.x = Math.PI / 2; r.position.set(-1.35, 4.3, -0.72); r.visible = false; grp.add(r); return r; });
    return { grp, posts, packet, mats, rings };
  }

  async function create(opts) {
    const { stage, canvas, lens, reduced } = opts;
    await Promise.all(["900 40px Man", "800 40px Man"].map((f) => document.fonts.load(f))).catch(() => {});
    const { THREE, RoundedBoxGeometry, RoomEnvironment } = await loadThree();
    const mk = (c) => { const r = new THREE.WebGLRenderer({ canvas: c, antialias: true, alpha: true, powerPreference: "high-performance" }); r.toneMapping = THREE.NeutralToneMapping; r.toneMappingExposure = 0.95; return r; };
    const R = mk(canvas), L = mk(lens), scene = new THREE.Scene();
    const pm = new THREE.PMREMGenerator(R); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.55;
    const key = new THREE.DirectionalLight(0xffffff, 1.9); key.position.set(4, 9, 6); const rim = new THREE.DirectionalLight(MINT, 0.9); rim.position.set(-7, 3, -5); const fill = new THREE.DirectionalLight(0x9cc4ff, 0.7); fill.position.set(6, 1, -4);
    scene.add(key, rim, fill);
    const dev = build(THREE, RoundedBoxGeometry), dio = diorama(THREE, RoundedBoxGeometry);
    const world = new THREE.Group(); world.add(dio.grp, dev.root); scene.add(world);
    const cam = new THREE.OrthographicCamera(-5, 5, 4, -4, 0.1, 80); cam.position.set(0, 0, 30);

    /* Card pictures are rendered from the very same parts. */
    const thumbs = [];
    function makeThumbs() {
      const W = 420, H = 300, tc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 80);
      const T2 = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); T2.toneMapping = THREE.NeutralToneMapping; T2.toneMappingExposure = 0.95; T2.setSize(W, H, false);
      const s2 = new THREE.Scene(), pm2 = new THREE.PMREMGenerator(T2); s2.environment = pm2.fromScene(new RoomEnvironment(), 0.04).texture; s2.environmentIntensity = 0.55; s2.add(key.clone(), rim.clone());
      dev.parts.forEach((p, i) => {
        const c = p.group.clone(true), h = new THREE.Group(); c.position.copy(p.mid).multiplyScalar(-1); c.scale.setScalar(1); h.add(c); h.rotation.set(p.view[0], p.view[1], i ? 0 : 0.9); s2.add(h);
        const bb = new THREE.Box3().setFromObject(h), sz = bb.getSize(new THREE.Vector3()), ct = bb.getCenter(new THREE.Vector3());
        const hh = Math.max(sz.y, sz.x * H / W) * 0.54; tc.left = -hh * W / H; tc.right = -tc.left; tc.top = hh; tc.bottom = -hh; tc.position.set(ct.x, ct.y, 30); tc.updateProjectionMatrix();
        T2.render(s2, tc); thumbs.push(T2.domElement.toDataURL("image/webp", 0.9)); s2.remove(h);
      });
      T2.dispose(); T2.forceContextLoss();
    }
    makeThumbs();

    const st = { explode: 0, target: 0, yaw: -0.52, pitch: 0.5, dYaw: 0, dPitch: 0, zoom: 1, active: -1, beat: -1, lift: 0, spin: !reduced, t: 0, lens: { x: 0, y: 0, on: false, r: 120 }, w: 0, h: 0, drawn: false };
    const UP = new THREE.Vector3(0, 1, 0), v = new THREE.Vector3(), white = new THREE.Color();
    function resize() {
      st.w = stage.clientWidth; st.h = stage.clientHeight; const d = Math.min(2, devicePixelRatio || 1);
      R.setPixelRatio(d); R.setSize(st.w, st.h, false); L.setPixelRatio(d); L.setSize(st.lens.r * 2, st.lens.r * 2, false); st.drawn = false;
    }
    addEventListener("resize", resize); resize();

    let net = null, netT = 9, sent = -1, vel = 0, float = 0, lift = 0;
    function setNet(row, borrow) {
      net = row; netT = 0; sent = row.link ? row.chosen : -1;
      dio.posts.forEach((p, i) => {
        const closed = row.truth[i], shown = row.map[i], bad = closed && !shown;
        const col = bad ? VERM : closed ? AMBER : MINT;
        p.road.color.set(col); p.road.emissive.set(col); p.lamp.material.color.set(col); p.lamp.material.emissive.set(col); p.lamp.material.emissiveIntensity = bad ? 2.4 : 1.1;
        p.bridge.visible = !closed; p.bar.visible = !!closed;
      });
      dio.packet.material.color.set(borrow ? VERM : AMBER); dio.packet.material.emissive.set(borrow ? VERM : AMBER);
    }

    const ease = (x) => x * x * (3 - 2 * x), damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
    function frame(dt) {
      st.t += dt; const wide = st.w > 900, narrow = st.w <= 900;
      /* critically damped spring: no sudden start, no overshoot, same result at any frame rate */
      if (st.explode === st.target) vel = 0;
      else {
        const k = 3.4, d = st.explode - st.target, q = (vel + k * d) * dt, x = Math.exp(-k * dt);
        vel = (vel - k * q) * x; st.explode = st.target + (d + q) * x;
        if (Math.abs(st.explode - st.target) < 0.0004 && Math.abs(vel) < 0.002) { st.explode = st.target; vel = 0; }
      }
      const e = ease(st.explode), any = st.active >= 0;
      st.focusMix = damp(st.focusMix || 0, any ? 1 : 0, 6, dt);
      const sway = st.spin ? Math.sin(st.t * 0.35) * 0.16 : 0;
      if (Math.abs(st.target - st.explode) > 0.02) { st.dYaw = damp(Math.atan2(Math.sin(st.dYaw), Math.cos(st.dYaw)), 0, 3, dt); st.dPitch = damp(st.dPitch, 0, 3, dt); }   /* return to the front view while the parts travel */
      float = damp(float, !reduced && st.explode > 0.98 ? 1 : 0, 1.5, dt);
      const spinYaw = st.spin ? (st.t * 0.16) % (Math.PI * 2) : 0, wrap = spinYaw > Math.PI ? spinYaw - Math.PI * 2 : spinYaw;
      world.rotation.set(st.pitch * (1 - e) + 0.44 * e + st.dPitch, st.yaw + st.dYaw + sway * e + wrap * (1 - e), 0);
      const hh = (narrow ? 4.4 / Math.min(1, st.w / st.h * 1.05) * 0.9 : Math.max(5.6, 8.95 * st.h / st.w)) * (1 - e) + (narrow ? Math.max(4.6, 4.3 * st.h / st.w) : Math.max(4.55, (st.w < 1240 ? 7.2 : 6.3) * st.h / st.w)) * e;
      lift = damp(lift, st.lift, 3, dt);   /* room for the message card */
      const half = hh / st.zoom * (1 + 0.2 * lift * e), asp = st.w / Math.max(1, st.h);
      cam.left = -half * asp; cam.right = half * asp; cam.top = half; cam.bottom = -half; cam.updateProjectionMatrix();
      world.position.set((1 - e) * (wide ? half * asp * 0.4 : 0), (1 - e) * (narrow ? -half * 0.43 : -0.55) + e * ((narrow ? 0.7 : -0.15) + lift * 0.62), 0);
      const inv = world.quaternion.clone().invert();

      dev.parts.forEach((p, i) => {
        p.foc = damp(p.foc, st.active === i ? 1 : 0, 6, dt); const f = ease(p.foc);
        const u = Math.min(1, Math.max(0, (st.explode - LEAVE[i] / 7.6 * (1 - SPAN)) / SPAN)), ei = ease(u);   /* own share of the travel */
        const grow = 1 + (p.grow - 1) * ei;
        const fit = p.focus * (narrow ? 1.12 : 1);
        p.beat = damp(p.beat || 0, st.beat === i ? 1 : 0, 7, dt);
        const s = (grow + (fit - grow) * f) * (1 + 0.13 * p.beat * (1 - f));
        v.copy(p.base).addScaledVector(p.exp, ei); v.y += Math.sin(st.t * 1.1 + i * 1.7) * 0.035 * float * (1 - f);
        p.group.rotation.y = f * Math.sin(st.t * 0.7) * (reduced ? 0 : 0.42);
        if (f > 0.001) {
          const c = new THREE.Vector3(wide ? -half * asp * 0.2 : 0, narrow ? half * 0.47 : 0.3, 6).sub(world.position).applyQuaternion(inv);
          const o = p.mid.clone().multiplyScalar(-s).applyAxisAngle(UP, p.group.rotation.y); v.lerp(c.add(o), f);
        }
        p.group.position.copy(v); p.group.scale.setScalar(s);
        const want = any && st.active !== i ? (narrow ? 0.04 : 0.09) : 1; p.vis = damp(p.vis, want, 8, dt);
        const op = p.vis > 0.985 ? 1 : p.vis;
        if (op !== p.op) { p.op = op; p.mats.forEach((m) => { const tr = m.userData.t || op < 1; if (m.transparent !== tr) { m.transparent = tr; m.needsUpdate = true; } m.opacity = op; m.depthWrite = op > 0.5; }); }
      });
      dev.led.material.emissiveIntensity = 1 + Math.sin(st.t * 5) * 0.9;

      const dop = Math.max(0, 1 - st.explode * 2.6); dio.grp.visible = dop > 0.01; dio.grp.position.y = -e * 3;
      if (dio.grp.visible) dio.mats.forEach((m) => { m.opacity = dop; });
      netT += dt; const u = netT / 0.75;
      dio.rings.forEach((r, k) => {   /* the relay sends on: rings leave the antenna tip */
        const a = (netT - 0.7 - k * 0.22) / 0.9; r.visible = sent >= 0 && a > 0 && a < 1 && dop > 0.4;
        if (r.visible) { r.scale.setScalar(0.3 + a * 2.1); r.material.opacity = (1 - a) * 0.75 * dop; }
      });
      dio.packet.visible = sent >= 0 && u < 1 && dop > 0.4;
      if (dio.packet.visible) { const d = dio.posts[sent].dir, r = 4.4 + (0.3 - 4.4) * u; dio.packet.position.set(d.x * r, 0.8 + Math.sin(u * Math.PI) * 1.5, d.z * r); }
      if (net) dio.posts.forEach((p, i) => { p.lamp.scale.setScalar(net.truth[i] && !net.map[i] ? 1.25 + Math.sin(st.t * 7) * 0.35 : i === sent && u < 1 ? 1.5 : 1); });

      R.render(scene, cam);
      const ln = st.lens;
      if (ln.on) {
        cam.layers.set(1); cam.setViewOffset(st.w, st.h, ln.x - ln.r, ln.y - ln.r, ln.r * 2, ln.r * 2);
        L.render(scene, cam); cam.clearViewOffset(); cam.layers.set(0);
      }
      st.drawn = true;
    }

    function project(i) {
      const p = dev.parts[i]; v.set(...p.anchor); p.group.localToWorld(v); v.project(cam);
      return [(v.x * 0.5 + 0.5) * st.w, (-v.y * 0.5 + 0.5) * st.h];
    }
    /* screen position of a part's middle, for the message path */
    function center(i) {
      const p = dev.parts[i]; v.copy(p.mid); p.group.localToWorld(v); v.project(cam);
      return [(v.x * 0.5 + 0.5) * st.w, (-v.y * 0.5 + 0.5) * st.h];
    }
    const ray = new THREE.Raycaster(), pt = new THREE.Vector2();
    function hit(x, y) {
      pt.set(x / st.w * 2 - 1, -(y / st.h) * 2 + 1); ray.setFromCamera(pt, cam);
      const list = []; dev.parts.forEach((p) => { if (p.vis > 0.5) list.push(...p.meshes); });
      const h = ray.intersectObjects(list, false)[0]; return h ? h.object.userData.part : -1;
    }
    return { st, frame, project, center, hit, setNet, thumbs, resize, sides: LAYOUT.map((l) => l.side) };
  }

  return { create, loadThree };
})();
