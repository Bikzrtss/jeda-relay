/* ============================================================================
   JEDA — WEBGL2 4D SPATIOTEMPORAL HERO + SCROLL-DRIVEN 3D PROTOTYPE REVEAL
          + 360° FREE-ORBIT CAD STUDIO (JEDA-NODE R1 · 8 ASSEMBLIES 01..08)
   Palette: Tektronix 1984 / Apollo Avionics Retro-Industrial Engineering
            Phosphor Mint #2AF5C8 · Avionics Cobalt #3B8BF5 · Nixie Amber #F5B73B · Vermilion #FF5232
   ============================================================================ */
"use strict";

window.JEDA_3D = (function () {
  let THREE = null;
  let OrbitControls = null;
  let RoundedBoxGeometry = null;
  let RoomEnvironment = null;

  async function loadThree() {
    if (THREE) return { THREE, OrbitControls, RoundedBoxGeometry, RoomEnvironment };
    const binaries = window.TB_THREE_BINARIES;
    if (binaries && binaries.three) {
      const makeUrl = (b64, replace = null) => {
        let src = atob(b64);
        if (replace) src = src.replace(/from\s+['"]three['"]/g, "from '" + replace + "'");
        const bytes = Uint8Array.from(src, (c) => c.charCodeAt(0));
        return URL.createObjectURL(new Blob([bytes], { type: "text/javascript" }));
      };
      const mainUrl = makeUrl(binaries.three);
      const [mThree, mOrbit, mRound, mRoom] = await Promise.all([
        import(mainUrl),
        import(makeUrl(binaries.Orbit, mainUrl)),
        import(makeUrl(binaries.Round, mainUrl)),
        import(makeUrl(binaries.Room, mainUrl))
      ]);
      THREE = mThree;
      OrbitControls = mOrbit.OrbitControls;
      RoundedBoxGeometry = mRound.RoundedBoxGeometry;
      RoomEnvironment = mRoom.RoomEnvironment;
      return { THREE, OrbitControls, RoundedBoxGeometry, RoomEnvironment };
    }
    const [mThree, mOrbit, mRound, mRoom] = await Promise.all([
      import("three"),
      import("three/addons/controls/OrbitControls.js"),
      import("three/addons/geometries/RoundedBoxGeometry.js"),
      import("three/addons/environments/RoomEnvironment.js")
    ]);
    THREE = mThree;
    OrbitControls = mOrbit.OrbitControls;
    RoundedBoxGeometry = mRound.RoundedBoxGeometry;
    RoomEnvironment = mRoom.RoomEnvironment;
    return { THREE, OrbitControls, RoundedBoxGeometry, RoomEnvironment };
  }

  /* ==========================================================================
     SHARED PROCEDURAL TEXTURES & 8-ASSEMBLY JEDA-NODE R1 HARDWARE BUILDER
     ========================================================================== */
  function buildJedaNodeR1(THREE, RoundedBoxGeometry) {
    function makePcbTexture() {
      const c = document.createElement("canvas");
      c.width = 512; c.height = 512;
      const g = c.getContext("2d");
      g.fillStyle = "#0b1a1d";
      g.fillRect(0, 0, 512, 512);
      g.strokeStyle = "#e0b34c";
      g.lineWidth = 2.2;
      for (let i = 0; i < 24; i++) {
        const y = 26 + i * 20;
        g.beginPath();
        g.moveTo(24, y);
        g.lineTo(140 + (i % 5) * 28, y);
        g.lineTo(165 + (i % 5) * 28, y + 18);
        g.lineTo(486, y + 18);
        g.stroke();
      }
      g.fillStyle = "#f5c851";
      for (let x = 40; x < 480; x += 48) {
        for (let y = 40; y < 480; y += 48) {
          g.beginPath(); g.arc(x, y, 4.2, 0, Math.PI * 2); g.fill();
        }
      }
      g.strokeStyle = "#2af5c8";
      g.lineWidth = 2;
      g.strokeRect(16, 16, 480, 480);
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      return tex;
    }

    function makeScreenTexture() {
      const c = document.createElement("canvas");
      c.width = 512; c.height = 256;
      const g = c.getContext("2d");
      g.fillStyle = "#071316";
      g.fillRect(0, 0, 512, 256);
      g.strokeStyle = "#2af5c8";
      g.lineWidth = 3;
      g.strokeRect(10, 10, 492, 236);
      g.fillStyle = "#2af5c8";
      g.font = "bold 23px monospace";
      g.fillText("JEDA-PA  LINK q=0.80", 28, 52);
      for (let i = 0; i < 5; i++) {
        g.fillStyle = i < 4 ? "#2af5c8" : "#1d2e38";
        g.fillRect(365 + i * 22, 62 - i * 8, 14, 14 + i * 8);
      }
      g.fillStyle = "#ff5232";
      g.fillRect(28, 86, 215, 62);
      g.fillStyle = "#ffffff";
      g.font = "bold 20px monospace";
      g.fillText("P-02 TUTUP !", 44, 124);
      g.fillStyle = "#102230";
      g.fillRect(262, 86, 220, 62);
      g.fillStyle = "#f5b73b";
      g.fillText("UTANG: 1 -> P-01", 272, 124);
      g.fillStyle = "#8ca0b5";
      g.font = "18px monospace";
      g.fillText("EPOCH:0012  FRAME:24B  CRC:OK", 28, 206);
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      return tex;
    }

    function makeSolarTexture() {
      const c = document.createElement("canvas");
      c.width = 512; c.height = 512;
      const g = c.getContext("2d");
      g.fillStyle = "#0a1c33";
      g.fillRect(0, 0, 512, 512);
      g.strokeStyle = "#3b8bf5";
      g.lineWidth = 2;
      for (let x = 0; x <= 512; x += 64) {
        g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 512); g.stroke();
      }
      for (let y = 0; y <= 512; y += 32) {
        g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke();
      }
      g.strokeStyle = "rgba(42, 245, 200, 0.25)";
      g.lineWidth = 1;
      for (let x = 32; x < 512; x += 64) {
        g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 512); g.stroke();
      }
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      return tex;
    }

    const matObsidian = new THREE.MeshStandardMaterial({ color: 0x1c2836, roughness: 0.38, metalness: 0.62 });
    const matDarkPoly = new THREE.MeshStandardMaterial({ color: 0x111923, roughness: 0.52, metalness: 0.32 });
    const matAnodAlu  = new THREE.MeshStandardMaterial({ color: 0xa6b7c8, roughness: 0.26, metalness: 0.90 });
    const matBrass    = new THREE.MeshStandardMaterial({ color: 0xe3b34c, roughness: 0.24, metalness: 0.92 });
    const matVermilion = new THREE.MeshStandardMaterial({ color: 0xff5232, roughness: 0.42, metalness: 0.14, emissive: 0x4a1004, emissiveIntensity: 0.3 });
    const matPhosphor = new THREE.MeshStandardMaterial({ color: 0x2af5c8, emissive: 0x2af5c8, emissiveIntensity: 1.5, roughness: 0.2 });
    const matRedBtn   = new THREE.MeshStandardMaterial({ color: 0xe82a3b, roughness: 0.32, metalness: 0.22, emissive: 0x5c050d, emissiveIntensity: 0.4 });
    const matPcb      = new THREE.MeshStandardMaterial({ map: makePcbTexture(), roughness: 0.42, metalness: 0.38 });
    const matScreen   = new THREE.MeshStandardMaterial({ map: makeScreenTexture(), roughness: 0.16, metalness: 0.12, emissive: 0x092b28, emissiveIntensity: 0.65 });
    const matBattery  = new THREE.MeshStandardMaterial({ color: 0x16688a, roughness: 0.34, metalness: 0.48 });
    const matSolar    = new THREE.MeshStandardMaterial({ map: makeSolarTexture(), roughness: 0.20, metalness: 0.68 });
    const matChrome   = new THREE.MeshStandardMaterial({ color: 0xd9e4ef, roughness: 0.14, metalness: 0.96 });

    const root = new THREE.Group();
    const assemblies = {};
    const allMeshes = [];

    function registerAssembly(id, group, basePos, explodeVec, pinOffset) {
      group.position.copy(basePos);
      root.add(group);
      group.traverse((obj) => {
        if (obj.isMesh) {
          obj.castShadow = true;
          obj.receiveShadow = true;
          obj.userData.partId = id;
          obj.userData.origMat = obj.material;
          allMeshes.push(obj);
        }
      });
      assemblies[id] = { id, group, basePos, explodeVec, pinOffset };
    }

    // 01: LoRa AS923 Whip Antenna & SMA Bulkhead
    const g01 = new THREE.Group();
    const smaHex = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.22, 6), matBrass); smaHex.position.y = 0.08;
    const smaKnurl = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.24, 24), matBrass); smaKnurl.position.y = 0.28;
    const antBase = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 0.38, 20), matDarkPoly); antBase.position.y = 0.56;
    const antWhip = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.09, 1.95, 20), matDarkPoly); antWhip.position.y = 1.65;
    const antTip = new THREE.Mesh(new THREE.SphereGeometry(0.065, 16, 16), matObsidian); antTip.position.y = 2.62;
    g01.add(smaHex, smaKnurl, antBase, antWhip, antTip);
    registerAssembly("01", g01, new THREE.Vector3(-0.75, 0.62, -0.35), new THREE.Vector3(0, 1.78, 0), new THREE.Vector3(0, 1.50, 0));

    // 02: IP67 Top Bezel + E-Ink Window + Vermilion Silicone Gasket
    const g02 = new THREE.Group();
    const topLid = new THREE.Mesh(new RoundedBoxGeometry(2.55, 0.36, 1.75, 4, 0.12), matObsidian);
    const screenBezel = new THREE.Mesh(new RoundedBoxGeometry(1.42, 0.08, 0.78, 2, 0.03), matDarkPoly); screenBezel.position.set(-0.32, 0.18, -0.18);
    const screenGlass = new THREE.Mesh(new THREE.BoxGeometry(1.30, 0.04, 0.66), matScreen); screenGlass.position.set(-0.32, 0.21, -0.18);
    const oRingShape = new THREE.Shape();
    oRingShape.moveTo(-1.18, -0.78); oRingShape.lineTo(1.18, -0.78); oRingShape.lineTo(1.18, 0.78); oRingShape.lineTo(-1.18, 0.78); oRingShape.closePath();
    const oHole = new THREE.Path();
    oHole.moveTo(-1.10, -0.70); oHole.lineTo(1.10, -0.70); oHole.lineTo(1.10, 0.70); oHole.lineTo(-1.10, 0.70); oHole.closePath();
    oRingShape.holes.push(oHole);
    const oRing = new THREE.Mesh(new THREE.ExtrudeGeometry(oRingShape, { depth: 0.06, bevelEnabled: false }), matVermilion);
    oRing.rotation.x = Math.PI / 2; oRing.position.y = -0.16;
    [[-1.08, -0.68], [1.08, -0.68], [-1.08, 0.68], [1.08, 0.68]].forEach(([sx, sz]) => {
      const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.08, 6), matChrome);
      bolt.position.set(sx, 0.18, sz); g02.add(bolt);
    });
    g02.add(topLid, screenBezel, screenGlass, oRing);
    registerAssembly("02", g02, new THREE.Vector3(0, 0.44, 0), new THREE.Vector3(0, 1.22, 0), new THREE.Vector3(-0.3, 0.28, -0.2));

    // 03: Dual-Guard Control Plate + SOS Bypass
    const g03 = new THREE.Group();
    const ctrlPlate = new THREE.Mesh(new RoundedBoxGeometry(2.26, 0.08, 0.56, 2, 0.03), matDarkPoly);
    const togBase = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.1, 16), matChrome); togBase.position.set(-0.55, 0.08, 0);
    const togBat = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 0.34, 12), matChrome); togBat.position.set(-0.55, 0.24, 0.05); togBat.rotation.x = 0.35;
    [-0.76, -0.34].forEach((gx) => {
      const guard = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.022, 8, 20, Math.PI), matChrome);
      guard.position.set(gx, 0.06, 0); guard.rotation.y = Math.PI / 2; g03.add(guard);
    });
    const ledRing = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.025, 12, 32), matPhosphor);
    ledRing.rotation.x = Math.PI / 2; ledRing.position.set(0.55, 0.06, 0);
    const redBtn = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.14, 0.12, 24), matRedBtn); redBtn.position.set(0.55, 0.10, 0);
    const flipGuard = new THREE.Mesh(new RoundedBoxGeometry(0.32, 0.04, 0.34, 2, 0.015), matAnodAlu);
    flipGuard.position.set(0.55, 0.26, -0.14); flipGuard.rotation.x = -0.95;
    g03.add(ctrlPlate, togBase, togBat, ledRing, redBtn, flipGuard);
    registerAssembly("03", g03, new THREE.Vector3(0, 0.62, 0.44), new THREE.Vector3(0, 0.90, 0.72), new THREE.Vector3(0.55, 0.24, 0));

    // 04: JEDA-CORE v2.4 Main PCB
    const g04 = new THREE.Group();
    const pcbBoard = new THREE.Mesh(new THREE.BoxGeometry(2.18, 0.07, 1.44), matPcb);
    const espModule = new THREE.Mesh(new RoundedBoxGeometry(0.62, 0.11, 0.56, 2, 0.02), matAnodAlu); espModule.position.set(-0.58, 0.09, -0.18);
    const sx1262Can = new THREE.Mesh(new RoundedBoxGeometry(0.54, 0.10, 0.48, 2, 0.02), matChrome); sx1262Can.position.set(0.45, 0.085, -0.22);
    const framChip = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.06, 0.18), matDarkPoly); framChip.position.set(-0.08, 0.065, 0.34);
    const cryptoChip = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.06, 0.18), matDarkPoly); cryptoChip.position.set(0.38, 0.065, 0.34);
    const rtcCrystal = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.12, 16), matBrass); rtcCrystal.position.set(-0.62, 0.09, 0.38);
    const statusLed = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 12), matPhosphor); statusLed.position.set(0.88, 0.07, 0.44);
    g04.add(pcbBoard, espModule, sx1262Can, framChip, cryptoChip, rtcCrystal, statusLed);
    registerAssembly("04", g04, new THREE.Vector3(0, 0.16, 0), new THREE.Vector3(0, 0.42, 0), new THREE.Vector3(0.45, 0.15, -0.15));

    // 05: CNC Aluminum Mid-Frame
    const g05 = new THREE.Group();
    const midFrame = new THREE.Mesh(new RoundedBoxGeometry(2.30, 0.14, 1.54, 2, 0.04), matAnodAlu);
    [[-0.95, -0.58], [0.95, -0.58], [-0.95, 0.58], [0.95, 0.58]].forEach(([sx, sz]) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.30, 12), matBrass);
      post.position.set(sx, 0.16, sz); g05.add(post);
    });
    g05.add(midFrame);
    registerAssembly("05", g05, new THREE.Vector3(0, -0.02, 0), new THREE.Vector3(0, -0.14, 0), new THREE.Vector3(-0.9, 0.12, 0.55));

    // 06: LiFePO4 6000 mAh Pack + MPPT
    const g06 = new THREE.Group();
    [-0.28, 0.28].forEach((bz) => {
      const cell = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 1.65, 24), matBattery);
      cell.rotation.z = Math.PI / 2; cell.position.set(-0.18, 0, bz);
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.245, 0.245, 0.08, 24), matChrome);
      cap.rotation.z = Math.PI / 2; cap.position.set(0.65, 0, bz);
      g06.add(cell, cap);
    });
    const mpptBoard = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.08, 0.96), matPcb); mpptBoard.position.set(0.86, 0.02, 0);
    g06.add(mpptBoard);
    registerAssembly("06", g06, new THREE.Vector3(0, -0.34, 0), new THREE.Vector3(0, -0.78, 0), new THREE.Vector3(-0.2, 0.24, 0.28));

    // 07: IP67 Rugged Bottom Chassis + GX16 Aviation Port
    const g07 = new THREE.Group();
    const botShell = new THREE.Mesh(new RoundedBoxGeometry(2.58, 0.58, 1.78, 4, 0.12), matObsidian);
    [-0.95, 0, 0.95].forEach((rx) => {
      const rib = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.50, 1.84), matDarkPoly); rib.position.x = rx; g07.add(rib);
    });
    const gxPort = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.34, 20), matChrome); gxPort.rotation.z = Math.PI / 2; gxPort.position.set(1.38, 0.04, 0);
    const gxNut = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.20, 0.10, 6), matAnodAlu); gxNut.rotation.z = Math.PI / 2; gxNut.position.set(1.28, 0.04, 0);
    g07.add(botShell, gxPort, gxNut);
    registerAssembly("07", g07, new THREE.Vector3(0, -0.58, 0), new THREE.Vector3(0, -1.40, 0), new THREE.Vector3(1.25, -0.1, 0.45));

    // 08: 10 Wp Folding Monocrystalline Solar Wing
    const g08 = new THREE.Group();
    const panelLeft = new THREE.Mesh(new RoundedBoxGeometry(1.12, 0.08, 1.65, 2, 0.03), matDarkPoly); panelLeft.position.set(-0.58, 0, 0);
    const cellLeft = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.09, 1.50), matSolar); cellLeft.position.set(-0.58, 0.01, 0);
    const panelRight = new THREE.Mesh(new RoundedBoxGeometry(1.12, 0.08, 1.65, 2, 0.03), matDarkPoly); panelRight.position.set(0.58, 0, 0);
    const cellRight = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.09, 1.50), matSolar); cellRight.position.set(0.58, 0.01, 0);
    const hinge = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.55, 12), matChrome); hinge.rotation.x = Math.PI / 2;
    const kick = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.05, 0.9), matAnodAlu); kick.position.set(0, -0.42, -0.32); kick.rotation.x = 0.85;
    g08.add(panelLeft, cellLeft, panelRight, cellRight, hinge, kick);
    g08.rotation.set(0.68, -0.32, 0);
    registerAssembly("08", g08, new THREE.Vector3(2.85, -0.22, -0.12), new THREE.Vector3(0.95, 0.08, -0.18), new THREE.Vector3(0.2, 0.65, 0.1));

    const guideMat = new THREE.LineDashedMaterial({ color: 0x2af5c8, dashSize: 0.14, gapSize: 0.1, transparent: true, opacity: 0 });
    const guideGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, -2.0, 0), new THREE.Vector3(0, 3.8, 0)]);
    const guideLine = new THREE.Line(guideGeo, guideMat);
    guideLine.computeLineDistances();
    root.add(guideLine);

    return { root, assemblies, allMeshes, guideMat };
  }

  /* ==========================================================================
     PART A: 4D SPATIOTEMPORAL RADAR TOPOGRAPHY + 4D TESSERACT HERO
     ========================================================================== */
  async function initHero4D(canvas) {
    const { THREE } = await loadThree();
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(44, 1, 0.1, 140);
    camera.position.set(0.6, 5.9, 11.2);
    camera.lookAt(0.5, 0.25, 0);

    const segX = 76, segZ = 76;
    const planeGeo = new THREE.PlaneGeometry(19, 19, segX, segZ);
    planeGeo.rotateX(-Math.PI / 2);
    const basePos = Float32Array.from(planeGeo.attributes.position.array);
    const colors = new Float32Array(planeGeo.attributes.position.count * 3);
    planeGeo.setAttribute("color", new THREE.BufferAttribute(colors, 3));

    const terrainWireMat = new THREE.MeshBasicMaterial({ vertexColors: true, wireframe: true, transparent: true, opacity: 0.38 });
    const terrainSolidMat = new THREE.MeshStandardMaterial({
      color: 0x09131d, roughness: 0.86, metalness: 0.22, transparent: true, opacity: 0.85,
      polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1
    });

    const terrainGroup = new THREE.Group();
    terrainGroup.position.set(1.2, -1.65, -1.0);
    terrainGroup.add(new THREE.Mesh(planeGeo, terrainSolidMat), new THREE.Mesh(planeGeo, terrainWireMat));
    scene.add(terrainGroup);

    const amb = new THREE.AmbientLight(0x9ac4e2, 0.68);
    const dir = new THREE.DirectionalLight(0x2af5c8, 1.35); dir.position.set(6, 10, 6);
    const rim = new THREE.DirectionalLight(0xf5b73b, 1.05); rim.position.set(-8, 6, -6);
    scene.add(amb, dir, rim);

    const nodeCoords = [
      { id: "P-01", x: -4.2, z: 2.2, col: 0x2af5c8 },
      { id: "P-02", x: 1.8, z: 3.9, col: 0xff5232 },
      { id: "P-03", x: 4.9, z: -1.8, col: 0x3b8bf5 },
      { id: "PUSAT", x: -0.2, z: -1.9, col: 0xf5b73b }
    ];

    function elev(x, z, t4d) {
      const g1 = 1.65 * Math.exp(-0.08 * ((x + 3.8) ** 2 + (z - 1.8) ** 2));
      const g2 = 1.85 * Math.exp(-0.09 * ((x - 4.0) ** 2 + (z + 1.5) ** 2));
      const g3 = 1.35 * Math.exp(-0.11 * ((x - 1.2) ** 2 + (z - 3.6) ** 2));
      const g4 = 0.95 * Math.exp(-0.16 * ((x + 0.2) ** 2 + (z + 1.9) ** 2));
      const r = Math.hypot(x + 0.2, z + 1.9);
      const wWave = 0.24 * Math.sin(r * 1.15 - t4d * 1.4) * Math.exp(-r * 0.08);
      const micro = 0.14 * Math.sin(x * 0.9 + t4d * 0.45) * Math.cos(z * 0.85 - t4d * 0.35);
      return g1 + g2 + g3 + g4 + wWave + micro;
    }

    const nodeBeacons = [], arcs = [], packets = [];
    const centerNode = nodeCoords[3];
    nodeCoords.forEach((n, idx) => {
      const g = new THREE.Group();
      const core = new THREE.Mesh(new THREE.OctahedronGeometry(idx === 3 ? 0.25 : 0.17, 0), new THREE.MeshBasicMaterial({ color: n.col }));
      const ring = new THREE.Mesh(new THREE.RingGeometry(0.28, 0.34, 32), new THREE.MeshBasicMaterial({ color: n.col, side: THREE.DoubleSide, transparent: true, opacity: 0.72 }));
      ring.rotation.x = -Math.PI / 2;
      g.add(core, ring);
      terrainGroup.add(g);
      nodeBeacons.push({ group: g, ring, core, data: n });

      if (idx < 3) {
        const pts = Array.from({ length: 41 }, () => new THREE.Vector3());
        const arcLine = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: n.col, transparent: true, opacity: 0.72 }));
        terrainGroup.add(arcLine);
        arcs.push({ line: arcLine, fromIdx: idx });
        const pkt = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 14), new THREE.MeshBasicMaterial({ color: 0xeaf1f7 }));
        terrainGroup.add(pkt);
        packets.push({ mesh: pkt, fromIdx: idx, phase: idx * 0.33 });
      }
    });

    // 4D Rotating Tesseract Hypercube (Status, Age, Debt, Channel)
    const tessVerts4D = [];
    for (let i = 0; i < 16; i++) tessVerts4D.push([(i & 1) ? 1 : -1, (i & 2) ? 1 : -1, (i & 4) ? 1 : -1, (i & 8) ? 1 : -1]);
    const tessEdges = [];
    for (let i = 0; i < 16; i++) for (let bit = 0; bit < 4; bit++) { const j = i ^ (1 << bit); if (j > i) tessEdges.push([i, j]); }
    const tessGeo = new THREE.BufferGeometry();
    tessGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(tessEdges.length * 6), 3));
    const tessMat = new THREE.LineBasicMaterial({ color: 0x2af5c8, transparent: true, opacity: 0.85 });
    const tesseract = new THREE.LineSegments(tessGeo, tessMat);
    tesseract.position.set(centerNode.x, 3.0, centerNode.z);
    terrainGroup.add(tesseract);

    let isDark = true, mx = 0, my = 0, running = true;
    function resize() {
      const w = canvas.clientWidth || window.innerWidth, h = canvas.clientHeight || window.innerHeight;
      renderer.setSize(w, h, false); camera.aspect = w / Math.max(1, h); camera.updateProjectionMatrix();
    }
    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", (e) => { mx = (e.clientX / window.innerWidth - 0.5) * 2; my = (e.clientY / window.innerHeight - 0.5) * 2; }, { passive: true });
    new IntersectionObserver((entries) => { running = entries[0].isIntersecting; }, { threshold: 0.02 }).observe(canvas);

    function project4D(v, aXW, aZW, aYW) {
      let [x, y, z, w] = v;
      let c = Math.cos(aXW), s = Math.sin(aXW); [x, w] = [x * c - w * s, x * s + w * c];
      c = Math.cos(aZW); s = Math.sin(aZW); [z, w] = [z * c - w * s, z * s + w * c];
      c = Math.cos(aYW); s = Math.sin(aYW); [y, w] = [y * c - w * s, y * s + w * c];
      const d = 2.85 / (3.2 - w);
      return [x * d * 0.96, y * d * 0.96, z * d * 0.96];
    }

    const clock = new THREE.Clock();
    function animate() {
      requestAnimationFrame(animate);
      if (!running) return;
      const t = clock.getElapsedTime();
      const posAttr = planeGeo.attributes.position, colAttr = planeGeo.attributes.color;
      for (let i = 0; i < posAttr.count; i++) {
        const bx = basePos[i * 3], bz = basePos[i * 3 + 2];
        const y = elev(bx, bz, t);
        posAttr.setY(i, y);
        const norm = Math.max(0, Math.min(1, y / 2.4));
        if (isDark) {
          // Deep Avionics Cobalt -> Tektronix Phosphor Mint -> Nixie Amber ridges
          colAttr.setXYZ(i, 0.10 + norm * 0.85, 0.38 + norm * 0.55 - norm * norm * 0.25, 0.65 + (1 - norm) * 0.25 - norm * 0.42);
        } else {
          colAttr.setXYZ(i, 0.08 + norm * 0.65, 0.34 + norm * 0.22, 0.58 - norm * 0.35);
        }
      }
      posAttr.needsUpdate = true; colAttr.needsUpdate = true;

      const cy = elev(centerNode.x, centerNode.z, t) + 0.16;
      nodeBeacons.forEach((b, idx) => {
        const ny = elev(b.data.x, b.data.z, t) + 0.16;
        b.group.position.set(b.data.x, ny, b.data.z);
        b.core.rotation.y = t * 1.4 + idx;
        const pulse = 1 + 0.6 * ((t * 0.6 + idx * 0.25) % 1);
        b.ring.scale.set(pulse, pulse, 1);
        b.ring.material.opacity = Math.max(0, 1 - ((t * 0.6 + idx * 0.25) % 1));
      });
      arcs.forEach((a, k) => {
        const n = nodeCoords[a.fromIdx];
        const ny = elev(n.x, n.z, t) + 0.22;
        const pArr = a.line.geometry.attributes.position;
        const midX = (n.x + centerNode.x) * 0.5, midZ = (n.z + centerNode.z) * 0.5, apexY = Math.max(ny, cy) + 2.3;
        for (let s = 0; s <= 40; s++) {
          const u = s / 40;
          pArr.setXYZ(s, (1 - u) ** 2 * n.x + 2 * (1 - u) * u * midX + u * u * centerNode.x, (1 - u) ** 2 * ny + 2 * (1 - u) * u * apexY + u * u * cy, (1 - u) ** 2 * n.z + 2 * (1 - u) * u * midZ + u * u * centerNode.z);
        }
        pArr.needsUpdate = true;
        const pkt = packets[k];
        const u = (t * 0.42 + pkt.phase) % 1;
        pkt.mesh.position.set((1 - u) ** 2 * n.x + 2 * (1 - u) * u * midX + u * u * centerNode.x, (1 - u) ** 2 * ny + 2 * (1 - u) * u * apexY + u * u * cy, (1 - u) ** 2 * n.z + 2 * (1 - u) * u * midZ + u * u * centerNode.z);
      });

      const projected = tessVerts4D.map((v) => project4D(v, t * 0.62, t * 0.40, t * 0.26));
      const tPos = tessGeo.attributes.position;
      tessEdges.forEach(([i, j], eIdx) => {
        tPos.setXYZ(eIdx * 2, projected[i][0], projected[i][1], projected[i][2]);
        tPos.setXYZ(eIdx * 2 + 1, projected[j][0], projected[j][1], projected[j][2]);
      });
      tPos.needsUpdate = true;
      tesseract.position.y = cy + 2.65 + Math.sin(t * 1.4) * 0.14;
      tessMat.color.setHex(isDark ? 0x2af5c8 : 0x1e5aa8);

      terrainGroup.rotation.y = -0.24 + mx * 0.16;
      camera.position.x = 0.6 + mx * 0.7;
      camera.position.y = 5.9 - my * 0.45;
      camera.lookAt(0.5, 0.2, -0.4);
      renderer.render(scene, camera);
    }
    animate();

    return {
      setTheme(theme) {
        isDark = theme !== "light";
        terrainSolidMat.color.setHex(isDark ? 0x09131d : 0xe9e6dc);
        terrainSolidMat.opacity = isDark ? 0.86 : 0.72;
        terrainWireMat.opacity = isDark ? 0.38 : 0.46;
      }
    };
  }

  /* ==========================================================================
     PART B: CINEMATIC SCROLL-DRIVEN 3D PROTOTYPE STAGE (INSPIRED BY KAS ESOK)
     Inside sticky #revealStage: JEDA-NODE R1 rises assembled -> explodes 8 layers -> orbits
     ========================================================================== */
  async function initScrollPrototype(canvas) {
    const { THREE, RoundedBoxGeometry, RoomEnvironment } = await loadThree();
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.24;

    const scene = new THREE.Scene();
    try {
      const gl = renderer.getContext();
      const dbg = gl && gl.getExtension("WEBGL_debug_renderer_info");
      const rName = dbg ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL)) : "";
      if (!/SwiftShader|llvmpipe|Software/i.test(rName)) {
        const pmrem = new THREE.PMREMGenerator(renderer);
        scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
      }
    } catch (_) {}

    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
    camera.position.set(0, 2.2, 8.2);

    const hemi = new THREE.HemisphereLight(0xdff6ff, 0x0a131c, 0.95);
    const keyLight = new THREE.DirectionalLight(0xffffff, 2.35); keyLight.position.set(6, 10, 7);
    const mintRim = new THREE.DirectionalLight(0x2af5c8, 1.55); mintRim.position.set(-7, 5, -5);
    const amberFill = new THREE.DirectionalLight(0xf5b73b, 1.15); amberFill.position.set(6, -2, -5);
    scene.add(hemi, keyLight, mintRim, amberFill);

    const grid = new THREE.GridHelper(16, 32, 0x2af5c8, 0x1e3247);
    grid.position.y = -1.65;
    grid.material.transparent = true;
    grid.material.opacity = 0.25;
    scene.add(grid);

    const model = buildJedaNodeR1(THREE, RoundedBoxGeometry);
    model.root.position.set(-0.65, 0.1, 0);
    scene.add(model.root);

    let scrollP = 0; // 0..1 across Act 3
    let smoothP = 0;
    let active = false;
    let isDark = true;

    function resize() {
      const w = canvas.clientWidth || window.innerWidth, h = canvas.clientHeight || window.innerHeight;
      renderer.setSize(w, h, false); camera.aspect = w / Math.max(1, h); camera.updateProjectionMatrix();
    }
    resize();
    window.addEventListener("resize", resize);

    const clock = new THREE.Clock();
    function renderLoop() {
      requestAnimationFrame(renderLoop);
      if (!active) return;
      const t = clock.getElapsedTime();
      smoothP += (scrollP - smoothP) * 0.14;

      // Phase 1 (0..0.28): Assembled rise; Phase 2 (0.28..0.72): Full 8-layer explode; Phase 3 (0.72..1.0): Orbit inspect
      const explodeVal = Math.max(0, Math.min(1, (smoothP - 0.24) / 0.42));
      Object.values(model.assemblies).forEach((a) => {
        a.group.position.copy(a.basePos).addScaledVector(a.explodeVec, explodeVal);
      });
      model.guideMat.opacity = Math.min(0.62, explodeVal * 0.65);

      // Gentle alive hover + scroll-choreographed 360° turntable & camera push
      const yaw = -0.52 + smoothP * 2.15 + Math.sin(t * 0.6) * 0.04;
      model.root.rotation.y = yaw;
      model.root.position.y = -0.35 + Math.min(0.45, smoothP * 1.4) + Math.sin(t * 1.1) * 0.05;

      const camDist = 7.4 + explodeVal * 1.65 - Math.max(0, smoothP - 0.72) * 1.4;
      const camY = 2.1 + explodeVal * 1.65 + Math.max(0, smoothP - 0.72) * 0.8;
      camera.position.set(Math.sin(smoothP * 0.6) * 1.2, camY, camDist);
      camera.lookAt(0.15, 0.25 + explodeVal * 0.15, 0);

      grid.material.opacity = isDark ? 0.26 : 0.18;
      renderer.render(scene, camera);
    }
    renderLoop();

    return {
      setProgress(p, isVisible) {
        scrollP = Math.max(0, Math.min(1, p));
        active = !!isVisible;
      },
      setTheme(theme) {
        isDark = theme !== "light";
        renderer.toneMappingExposure = isDark ? 1.24 : 1.12;
      }
    };
  }

  /* ==========================================================================
     PART C: 360° FREE-ORBIT CAD STUDIO WORKBENCH (#cad)
     ========================================================================== */
  async function initCadStudio(canvas, pinsContainer, onSelectPart) {
    const { THREE, OrbitControls, RoundedBoxGeometry, RoomEnvironment } = await loadThree();
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.22;

    const scene = new THREE.Scene();
    try {
      const gl = renderer.getContext();
      const dbg = gl && gl.getExtension("WEBGL_debug_renderer_info");
      const rName = dbg ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL)) : "";
      if (!/SwiftShader|llvmpipe|Software/i.test(rName)) {
        const pmrem = new THREE.PMREMGenerator(renderer);
        scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
      }
    } catch (_) {}

    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100);
    camera.position.set(6.7, 4.3, 7.8);

    const controls = new OrbitControls(camera, canvas);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.minDistance = 3.0;
    controls.maxDistance = 16.0;
    controls.target.set(0.35, 0.25, 0);
    controls.autoRotate = true;
    controls.autoRotateSpeed = 1.3;

    const hemi = new THREE.HemisphereLight(0xdff6ff, 0x0a131c, 0.95);
    const keyLight = new THREE.DirectionalLight(0xffffff, 2.3); keyLight.position.set(6, 9, 6);
    const mintRim = new THREE.DirectionalLight(0x2af5c8, 1.45); mintRim.position.set(-6, 4, -5);
    const amberFill = new THREE.DirectionalLight(0xf5b73b, 1.0); amberFill.position.set(5, -2, -5);
    scene.add(hemi, keyLight, mintRim, amberFill);

    const gridHelper = new THREE.GridHelper(14, 28, 0x2af5c8, 0x1e3247);
    gridHelper.position.y = -1.35;
    gridHelper.material.transparent = true;
    gridHelper.material.opacity = 0.28;
    scene.add(gridHelper);

    const model = buildJedaNodeR1(THREE, RoundedBoxGeometry);
    model.root.position.set(-0.65, 0.1, 0);
    scene.add(model.root);

    const pinEls = {};
    pinsContainer.innerHTML = "";
    Object.keys(model.assemblies).sort().forEach((id) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "cad-pin" + (id === "04" ? " active" : "");
      btn.textContent = id;
      btn.setAttribute("aria-label", "Komponen " + id);
      btn.onclick = () => selectPart(id);
      pinsContainer.appendChild(btn);
      pinEls[id] = btn;
    });

    let targetExplode = 0.72, currentExplode = 0.72, activePart = "04", viewMode = "studio";
    let targetCamPos = null, targetLookAt = null, running = true;
    let xrayLensOn = false, lensX = 360, lensY = 260;
    const xrayCanvas = document.getElementById("cadXrayCanvas");
    const xrayCtx = xrayCanvas ? xrayCanvas.getContext("2d") : null;
    const svgLines = document.getElementById("cadSvgLines");
    const wireMatActive = new THREE.MeshBasicMaterial({ color: 0xf5b73b, wireframe: true });
    const wireMatIdle = new THREE.MeshBasicMaterial({ color: 0x2af5c8, wireframe: true, transparent: true, opacity: 0.72 });

    function applyViewMode(mode) {
      viewMode = mode;
      model.allMeshes.forEach((m) => {
        if (mode === "studio") m.material = m.userData.origMat;
        else if (mode === "wire") m.material = new THREE.MeshBasicMaterial({ color: m.userData.partId === activePart ? 0xff5232 : 0x2af5c8, wireframe: true });
        else if (mode === "xray") m.material = new THREE.MeshPhysicalMaterial({
          color: m.userData.partId === activePart ? 0xf5b73b : 0x3b8bf5, transparent: true,
          opacity: m.userData.partId === activePart ? 0.68 : 0.24, roughness: 0.15, depthWrite: false
        });
      });
    }

    function selectPart(id, focusCam = true) {
      activePart = id;
      Object.entries(pinEls).forEach(([k, el]) => el.classList.toggle("active", k === id));
      if (viewMode !== "studio") applyViewMode(viewMode);
      if (onSelectPart) onSelectPart(id);
      if (focusCam && model.assemblies[id]) {
        const wp = new THREE.Vector3();
        model.assemblies[id].group.getWorldPosition(wp);
        targetLookAt = wp.clone();
        targetCamPos = wp.clone().add(new THREE.Vector3(3.6, 2.0, 4.1));
      }
    }

    const raycaster = new THREE.Raycaster(), pointer = new THREE.Vector2();
    let downXY = [0, 0];
    canvas.addEventListener("pointerdown", (e) => { downXY = [e.clientX, e.clientY]; targetCamPos = null; targetLookAt = null; });
    canvas.addEventListener("pointerup", (e) => {
      if (Math.hypot(e.clientX - downXY[0], e.clientY - downXY[1]) > 5) return;
      const rect = canvas.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(model.allMeshes, false);
      if (hits.length > 0 && hits[0].object.userData.partId) selectPart(hits[0].object.userData.partId, false);
    });

    function resize() {
      const w = canvas.clientWidth || 720, h = canvas.clientHeight || 540;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      renderer.setSize(w, h, false);
      if (xrayCanvas) { xrayCanvas.width = w * dpr; xrayCanvas.height = h * dpr; }
      camera.aspect = w / Math.max(1, h);
      camera.updateProjectionMatrix();
    }
    resize();
    window.addEventListener("resize", resize);
    new IntersectionObserver((entries) => { running = entries[0].isIntersecting; }, { threshold: 0.02 }).observe(canvas);

    const tmpVec = new THREE.Vector3();
    const baseVec = new THREE.Vector3();
    function tick() {
      requestAnimationFrame(tick);
      if (!running) return;
      currentExplode += (targetExplode - currentExplode) * 0.1;
      Object.values(model.assemblies).forEach((a) => a.group.position.copy(a.basePos).addScaledVector(a.explodeVec, currentExplode));
      model.guideMat.opacity = Math.min(0.48, currentExplode * 0.55);

      if (targetCamPos && targetLookAt) {
        camera.position.lerp(targetCamPos, 0.08);
        controls.target.lerp(targetLookAt, 0.08);
        if (camera.position.distanceTo(targetCamPos) < 0.06) { targetCamPos = null; targetLookAt = null; }
      }
      controls.update();

      // Optional X-Ray Lens Wireframe Pass copied into #cadXrayCanvas before PBR pass
      if (xrayLensOn && xrayCanvas && xrayCtx) {
        model.allMeshes.forEach((m) => { m.material = (m.userData.partId === activePart) ? wireMatActive : wireMatIdle; });
        renderer.render(scene, camera);
        xrayCtx.clearRect(0, 0, xrayCanvas.width, xrayCanvas.height);
        xrayCtx.fillStyle = "#061119";
        xrayCtx.fillRect(0, 0, xrayCanvas.width, xrayCanvas.height);
        xrayCtx.drawImage(canvas, 0, 0, xrayCanvas.width, xrayCanvas.height);
        applyViewMode(viewMode);
      }

      renderer.render(scene, camera);

      const cw = canvas.clientWidth, ch = canvas.clientHeight;
      let lineHtml = "";
      Object.values(model.assemblies).forEach((a) => {
        tmpVec.copy(a.pinOffset);
        a.group.localToWorld(tmpVec);
        tmpVec.project(camera);

        baseVec.set(0, 0, 0);
        a.group.localToWorld(baseVec);
        baseVec.project(camera);

        const el = pinEls[a.id];
        if (tmpVec.z > 1) el.style.display = "none";
        else {
          const px = (tmpVec.x * 0.5 + 0.5) * cw;
          const py = (-tmpVec.y * 0.5 + 0.5) * ch;
          const bx = (baseVec.x * 0.5 + 0.5) * cw;
          const by = (-baseVec.y * 0.5 + 0.5) * ch;
          el.style.display = "grid";
          el.style.left = px + "px";
          el.style.top = py + "px";
          if (currentExplode > 0.12 && svgLines) {
            const col = a.id === activePart ? "#f5b73b" : "rgba(42,245,200,0.42)";
            const sw = a.id === activePart ? "1.8" : "1.1";
            lineHtml += `<line x1="${bx.toFixed(1)}" y1="${by.toFixed(1)}" x2="${px.toFixed(1)}" y2="${py.toFixed(1)}" stroke="${col}" stroke-width="${sw}" stroke-dasharray="${a.id === activePart ? "none" : "3 3"}"/>` +
                        `<circle cx="${bx.toFixed(1)}" cy="${by.toFixed(1)}" r="2.6" fill="${col}"/>`;
          }
        }
      });
      if (svgLines) svgLines.innerHTML = lineHtml;
    }
    tick();

    return {
      setExplode(v) { targetExplode = Math.max(0, Math.min(1, v)); },
      setAutoRotate(on) { controls.autoRotate = !!on; },
      setViewMode: applyViewMode,
      selectPart,
      setXrayLens(on, x, y) {
        xrayLensOn = !!on;
        if (typeof x === "number") lensX = x;
        if (typeof y === "number") lensY = y;
        if (on && canvas.clientWidth > 0) {
          pointer.x = (lensX / canvas.clientWidth) * 2 - 1;
          pointer.y = -(lensY / canvas.clientHeight) * 2 + 1;
          raycaster.setFromCamera(pointer, camera);
          const hits = raycaster.intersectObjects(model.allMeshes, false);
          if (hits.length > 0 && hits[0].object.userData.partId) return hits[0].object.userData.partId;
        }
        return activePart;
      },
      zoomStep(factor) {
        const dir = camera.position.clone().sub(controls.target);
        const len = Math.max(3.2, Math.min(14.5, dir.length() * factor));
        dir.setLength(len);
        targetLookAt = controls.target.clone();
        targetCamPos = controls.target.clone().add(dir);
      },
      resetView() { targetLookAt = new THREE.Vector3(0.35, 0.25, 0); targetCamPos = new THREE.Vector3(6.7, 4.3, 7.8); },
      setTheme(theme) {
        const isDark = theme !== "light";
        gridHelper.material.opacity = isDark ? 0.28 : 0.18;
        renderer.toneMappingExposure = isDark ? 1.22 : 1.10;
      }
    };
  }

  return { initHero4D, initScrollPrototype, initCadStudio };
})();
