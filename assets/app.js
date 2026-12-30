/* ============================================================================
   JEDA — CINEMATIC RETRO-INDUSTRIAL SCROLL CHOREOGRAPHY & WORKBENCH CONTROLLER
   1. 000% -> 100% Instrument Preloader + 35mm Tactile Grain Overlay
   2. 4D Volumetric Neon-Ghost Mouse Parallax (--gx, --gy)
   3. Nothin' Multi-Bristle Phosphor Brush + Per-Character Displacement Physics
   4. Mini Retro Oscilloscope CRT Live Monitor Canvas
   5. Pinned 680svh Virtual Scroll Track (#revealTrack):
      - Act 1: 3D Extruded Machined Titanium + 4D Neon-Ghost Fly-Through "JEDA"
      - Act 2: Monumental 4D Ghost Emblem + Rising 4-Band Instrument Stripes
      - Act 3: Full-Viewport Scroll-Driven 3D JEDA-NODE R1 Exploding Prototype + 3 Blur-Dissolve Beats
      - Act 4: Retro-Industrial Tile Mosaic Shader Wipe
      - Act 5: Giant "156.000" 5-Card 3D Perspective Evidence Carousel (9 Verified Proofs)
   6. ContentArchitecture Scramble-Decode Pills + Full Engineering Workbench Labs
   ============================================================================ */
"use strict";

(function () {
  const $ = (id) => document.getElementById(id);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const params = new URLSearchParams(window.location.search);

  let lang = params.get("lang") === "en" ? "en" : "id";
  let theme = params.get("theme") === "light" ? "light" : "dark";
  let fxEnabled = !reduceMotion && window.matchMedia("(pointer: fine)").matches;

  const DATA = window.JEDA_DATA || {};
  const STATS = DATA.stats || {};
  const TRACES = DATA.traces || {};
  const TRAJ = DATA.traj || {};
  const SWEEP = DATA.tauSweep || {};
  const UDP = DATA.udp || {};

  let hero3d = null;
  let proto3d = null;
  let cad3d = null;
  let activePartId = "04";

  const fmt = (n, d = 2) => {
    if (n === undefined || n === null || Number.isNaN(n)) return "—";
    return Number(n).toLocaleString(lang === "id" ? "id-ID" : "en-US", {
      minimumFractionDigits: d,
      maximumFractionDigits: d
    });
  };
  const clamp01 = (v) => Math.max(0, Math.min(1, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const easeOutCubic = (t) => 1 - Math.pow(1 - clamp01(t), 3);

  /* ==========================================================================
     1. CINEMATIC 000% -> 100% INSTRUMENT PRELOADER (FAST & SMOOTH)
     ========================================================================== */
  (function runPreloader() {
    const pre = $("preloader");
    const pctEl = $("prePct");
    if (!pre) return;
    if (reduceMotion || params.get("instant") === "1" || window.location.hash) {
      pre.classList.add("done");
      return;
    }
    let val = 0;
    const t0 = performance.now();
    function step(now) {
      const p = clamp01((now - t0) / 560);
      val = Math.round(easeOutCubic(p) * 100);
      if (pctEl) pctEl.innerHTML = String(val).padStart(3, "0") + "<em>%</em>";
      if (p < 1) requestAnimationFrame(step);
      else setTimeout(() => pre.classList.add("done"), 120);
    }
    requestAnimationFrame(step);
  })();

  /* ==========================================================================
     2. PERSISTENT 35MM TACTILE INSTRUMENT GRAIN OVERLAY
     ========================================================================== */
  (function initGrain() {
    const gcv = $("grainOverlay");
    if (!gcv || reduceMotion) return;
    const ctx = gcv.getContext("2d");
    const size = 360;
    gcv.width = size;
    gcv.height = size;
    gcv.style.imageRendering = "pixelated";
    const img = ctx.createImageData(size, size);
    const d = img.data;
    function renderNoise() {
      for (let i = 0; i < d.length; i += 4) {
        const v = (Math.random() * 255) | 0;
        d[i] = v; d[i + 1] = v; d[i + 2] = v; d[i + 3] = 255;
      }
      ctx.putImageData(img, 0, 0);
    }
    renderNoise();
    setInterval(renderNoise, 110);
  })();

  /* ==========================================================================
     3. MINI RETRO OSCILLOSCOPE CRT MONITOR CANVAS (HERO BOTTOM-RIGHT)
     ========================================================================== */
  (function initMiniCRT() {
    const cv = $("crtCanvas");
    if (!cv) return;
    const g = cv.getContext("2d");
    const w = cv.width, h = cv.height;
    let frame = 0;
    function drawCRT() {
      requestAnimationFrame(drawCRT);
      frame++;
      if (window.scrollY > window.innerHeight * 1.1) return;
      g.fillStyle = "#061114";
      g.fillRect(0, 0, w, h);

      // Subtle CRT oscilloscope graticule grid
      g.strokeStyle = "rgba(42, 245, 200, 0.12)";
      g.lineWidth = 1;
      for (let x = 20; x < w; x += 40) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
      for (let y = 20; y < h; y += 40) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }

      // Cycling status every ~3.2s
      const phase = Math.floor(frame / 190) % 2;
      g.font = "bold 16px 'JetBrains Mono', monospace";
      g.fillStyle = "#f5b73b";
      g.fillText("OSKILOSKOP JEDA-PA · AS923", 18, 30);

      // Live dual phosphor trace (channel EWMA + AoI pulse)
      g.strokeStyle = "#2af5c8";
      g.lineWidth = 2.4;
      g.beginPath();
      for (let x = 16; x < w - 16; x += 3) {
        const u = (x + frame * 2.2) * 0.045;
        const y = 104 + Math.sin(u) * 20 + Math.sin(u * 2.7) * 9 * (phase ? 0.45 : 1.0);
        if (x === 16) g.moveTo(x, y); else g.lineTo(x, y);
      }
      g.stroke();

      g.strokeStyle = "#ff5232";
      g.lineWidth = 1.6;
      g.beginPath();
      for (let x = 16; x < w - 16; x += 4) {
        const u = (x - frame * 1.6) * 0.035;
        const y = 112 + Math.cos(u) * 14;
        if (x === 16) g.moveTo(x, y); else g.lineTo(x, y);
      }
      g.stroke();

      if (phase === 0) {
        g.fillStyle = "#ff5232";
        g.font = "bold 20px 'JetBrains Mono', monospace";
        g.fillText("P-02 TUTUP! (AoI 3m)", 18, 184);
        g.fillStyle = "#eaf1f7";
        g.font = "15px 'JetBrains Mono', monospace";
        g.fillText("P-01 tunggu 19m -> PINJAM 1 SLOT", 18, 214);
      } else {
        g.fillStyle = "#2af5c8";
        g.font = "bold 20px 'JetBrains Mono', monospace";
        g.fillText("UTANG = 1 -> LUNAS P-01", 18, 184);
        g.fillStyle = "#eaf1f7";
        g.font = "15px 'JetBrains Mono', monospace";
        g.fillText("Salah Buka 2,69% · Klik uji ->", 18, 214);
      }
      g.fillStyle = "rgba(42, 245, 200, 0.55)";
      g.font = "13px 'JetBrains Mono', monospace";
      g.fillText("H(z) = 0.2/(1-0.8z^-1)  24B CRC:OK", 18, 256);
    }
    drawCRT();
  })();

  /* ==========================================================================
     4. NOTHIN' TACTILE PHOSPHOR BRUSH + PER-CHARACTER PHYSICS + 4D GHOST PARALLAX
     ========================================================================== */
  let charNodes = [];
  function splitNothinTypography() {
    charNodes = [];
    $$(".nothin-touch").forEach((el) => {
      const raw = el.textContent || "";
      if (el.classList.contains("ghost-4d")) el.setAttribute("data-text", raw);
      const tokens = raw.split(/(\s+)/);
      el.innerHTML = tokens.map((tok) => {
        if (/^\s+$/.test(tok)) return tok;
        const chars = Array.from(tok).map((ch) => {
          const safe = ch === "&" ? "&amp;" : ch === "<" ? "&lt;" : ch === ">" ? "&gt;" : ch;
          return `<span class="nc">${safe}</span>`;
        }).join("");
        return `<span style="display:inline-block;white-space:nowrap">${chars}</span>`;
      }).join("");
      el.querySelectorAll(".nc").forEach((span) => {
        charNodes.push({ el: span, docX: 0, docY: 0, dx: 0, dy: 0, sk: 0, active: false });
      });
    });
    cacheCharCenters();
  }

  function cacheCharCenters() {
    const sy = window.scrollY || 0, sx = window.scrollX || 0;
    for (let i = 0; i < charNodes.length; i++) {
      const r = charNodes[i].el.getBoundingClientRect();
      charNodes[i].docX = r.left + sx + r.width * 0.5;
      charNodes[i].docY = r.top + sy + r.height * 0.5;
    }
  }
  window.addEventListener("resize", () => setTimeout(cacheCharCenters, 140));

  const cCanvas = $("cursorCanvas");
  const cCtx = cCanvas ? cCanvas.getContext("2d") : null;
  const brushStrokes = [];
  let ptrX = -300, ptrY = -300, prevPtrX = -300, prevPtrY = -300;
  let ptrOverBrush = false, targetGx = 0, targetGy = 0, gx = 0, gy = 0;

  function resizeCursor() {
    if (!cCanvas || !cCtx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    cCanvas.width = window.innerWidth * dpr;
    cCanvas.height = window.innerHeight * dpr;
    cCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resizeCursor();
  window.addEventListener("resize", resizeCursor);

  const BRISTLES = [
    { off: -5.2, w: 2.0, op: 0.38 },
    { off: -2.0, w: 3.6, op: 0.72 },
    { off: 0.4,  w: 4.4, op: 0.90 },
    { off: 3.0,  w: 2.8, op: 0.62 },
    { off: 5.8,  w: 1.5, op: 0.32 }
  ];

  window.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse") return;
    prevPtrX = ptrX < -100 ? e.clientX : ptrX;
    prevPtrY = ptrY < -100 ? e.clientY : ptrY;
    ptrX = e.clientX;
    ptrY = e.clientY;
    targetGx = (ptrX / Math.max(1, window.innerWidth) - 0.5) * 6.5;
    targetGy = (ptrY / Math.max(1, window.innerHeight) - 0.5) * 4.5;

    const target = document.elementFromPoint(ptrX, ptrY);
    ptrOverBrush = !!(target && target.closest(".brush-zone, .nothin-touch, .ghost-4d"));

    if (fxEnabled) {
      const vx = ptrX - prevPtrX, vy = ptrY - prevPtrY, speed = Math.hypot(vx, vy);
      if (speed > 0.4) {
        brushStrokes.push({
          x0: prevPtrX, y0: prevPtrY, x1: ptrX, y1: ptrY,
          nx: -vy / speed, ny: vx / speed,
          speed: Math.min(40, speed), heavy: ptrOverBrush, life: 1.0
        });
        if (brushStrokes.length > 40) brushStrokes.shift();
      }
    }
  }, { passive: true });

  function updateBrushAndGhost() {
    // 4D Volumetric Neon-Ghost Parallax CSS variables
    gx += (targetGx - gx) * 0.1;
    gy += (targetGy - gy) * 0.1;
    document.documentElement.style.setProperty("--gx", gx.toFixed(2) + "px");
    document.documentElement.style.setProperty("--gy", gy.toFixed(2) + "px");

    if (cCtx) {
      cCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      if (fxEnabled) {
        cCtx.save();
        cCtx.globalCompositeOperation = theme === "dark" ? "screen" : "multiply";
        for (let i = 0; i < brushStrokes.length; i++) {
          const s = brushStrokes[i];
          s.life *= s.heavy ? 0.92 : 0.86;
          const rgb = s.heavy
            ? (theme === "dark" ? "42, 245, 200" : "214, 59, 30")
            : (theme === "dark" ? "245, 183, 59" : "30, 90, 168");
          const scale = s.heavy ? (1.1 + s.speed * 0.03) : 0.44;
          for (let b = 0; b < BRISTLES.length; b++) {
            if (!s.heavy && (b === 0 || b === 4)) continue;
            const br = BRISTLES[b];
            const spread = br.off * (s.heavy ? 1.3 : 0.5);
            const alpha = s.life * br.op * (s.heavy ? (theme === "dark" ? 0.46 : 0.34) : 0.18);
            if (alpha < 0.01) continue;
            cCtx.strokeStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`;
            cCtx.lineWidth = br.w * scale * s.life;
            cCtx.lineCap = "round";
            cCtx.beginPath();
            cCtx.moveTo(s.x0 + s.nx * spread, s.y0 + s.ny * spread);
            cCtx.lineTo(s.x1 + s.nx * spread, s.y1 + s.ny * spread);
            cCtx.stroke();
          }
        }
        cCtx.restore();
        while (brushStrokes.length && brushStrokes[0].life < 0.035) brushStrokes.shift();

        if (ptrX > 0 && ptrY > 0) {
          const r = ptrOverBrush ? 20 : 8;
          cCtx.strokeStyle = ptrOverBrush
            ? (theme === "dark" ? "rgba(42, 245, 200, 0.78)" : "rgba(214, 59, 30, 0.75)")
            : (theme === "dark" ? "rgba(245, 183, 59, 0.45)" : "rgba(14, 26, 38, 0.38)");
          cCtx.lineWidth = 1;
          cCtx.beginPath();
          cCtx.arc(ptrX, ptrY, r, 0, Math.PI * 2);
          cCtx.stroke();
        }
      }
    }

    // Per-character reactive morphing on .nothin-touch
    if (fxEnabled && ptrX > -50) {
      const docPtrX = ptrX + (window.scrollX || 0);
      const docPtrY = ptrY + (window.scrollY || 0);
      const RADIUS = 104, vx = ptrX - prevPtrX;
      for (let i = 0; i < charNodes.length; i++) {
        const cn = charNodes[i];
        const ddx = cn.docX - docPtrX, ddy = cn.docY - docPtrY;
        if (Math.abs(ddx) > RADIUS || Math.abs(ddy) > RADIUS) {
          if (cn.active) {
            cn.dx *= 0.8; cn.dy *= 0.8; cn.sk *= 0.8;
            if (Math.abs(cn.dx) < 0.08 && Math.abs(cn.dy) < 0.08) {
              cn.dx = cn.dy = cn.sk = 0; cn.active = false;
              cn.el.style.transform = ""; cn.el.classList.remove("touched");
            } else {
              cn.el.style.transform = `translate3d(${cn.dx.toFixed(2)}px, ${cn.dy.toFixed(2)}px, 0) skewX(${cn.sk.toFixed(2)}deg)`;
            }
          }
          continue;
        }
        const dist = Math.hypot(ddx, ddy);
        if (dist < RADIUS) {
          const pull = Math.pow(1 - dist / RADIUS, 1.65);
          const ang = Math.atan2(ddy, ddx);
          cn.dx += (Math.cos(ang) * pull * 5.2 + vx * pull * 0.15 - cn.dx) * 0.25;
          cn.dy += (Math.sin(ang) * pull * 4.2 - pull * 3.0 - cn.dy) * 0.25;
          cn.sk += (Math.max(-13, Math.min(13, -vx * pull * 0.7 - (ddx / RADIUS) * pull * 8)) - cn.sk) * 0.25;
          cn.active = true;
          cn.el.style.transform = `translate3d(${cn.dx.toFixed(2)}px, ${cn.dy.toFixed(2)}px, 0) skewX(${cn.sk.toFixed(2)}deg) scale(${(1 + pull * 0.06).toFixed(3)})`;
          cn.el.classList.toggle("touched", pull > 0.28);
        }
      }
    }
  }

  /* ==========================================================================
     5. PINNED 680svh VIRTUAL SCROLL CHOREOGRAPHY (EXACT KAS ESOK ARCHITECTURE)
     ========================================================================== */
  const flyCanvas = $("flyLettersCanvas");
  const flyCtx = flyCanvas ? flyCanvas.getContext("2d") : null;
  const mosCanvas = $("mosaicShaderCanvas");
  const mosCtx = mosCanvas ? mosCanvas.getContext("2d") : null;

  function resizeStageCanvases() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth, h = window.innerHeight;
    if (flyCanvas && flyCtx) { flyCanvas.width = w * dpr; flyCanvas.height = h * dpr; flyCtx.setTransform(dpr, 0, 0, dpr, 0, 0); }
    if (mosCanvas && mosCtx) { mosCanvas.width = w * dpr; mosCanvas.height = h * dpr; mosCtx.setTransform(dpr, 0, 0, dpr, 0, 0); }
  }
  resizeStageCanvases();
  window.addEventListener("resize", resizeStageCanvases);

  // ACT 1: 3D Extruded Machined Titanium + 4D Neon-Ghost Fly-Through "J E D A"
  function drawFlyLetters(u) {
    if (!flyCtx) return;
    const w = window.innerWidth, h = window.innerHeight;
    flyCtx.clearRect(0, 0, w, h);
    if (u <= 0 || u >= 1) return;

    flyCtx.fillStyle = "#070b10";
    flyCtx.fillRect(0, 0, w, h);

    // Subtle oscilloscope radial vignette
    const rg = flyCtx.createRadialGradient(w * 0.5, h * 0.5, 40, w * 0.5, h * 0.5, Math.max(w, h) * 0.65);
    rg.addColorStop(0, "rgba(22, 46, 68, 0.45)");
    rg.addColorStop(1, "rgba(7, 11, 16, 0.96)");
    flyCtx.fillStyle = rg;
    flyCtx.fillRect(0, 0, w, h);

    // Horizontal fly-across + volumetric scale zoom matching orbitill-kas-esok step_16_shot_2!
    const text = "J E D A";
    const fontSize = Math.max(150, Math.min(w * 0.34, 460));
    const travelX = lerp(w * 0.95, -w * 0.65, u);
    const centerY = h * 0.56;
    const scale = lerp(0.82, 1.38, Math.sin(u * Math.PI));
    const alpha = u < 0.12 ? u / 0.12 : (u > 0.85 ? (1 - u) / 0.15 : 1);

    flyCtx.save();
    flyCtx.globalAlpha = clamp01(alpha);
    flyCtx.translate(travelX, centerY);
    flyCtx.scale(scale, scale);
    flyCtx.font = `700 ${fontSize}px 'Syne', Georgia, serif`;
    flyCtx.textAlign = "center";
    flyCtx.textBaseline = "middle";

    // 4D Chromatic Neon-Ghost trailing hyperplane (Phosphor Mint & Cobalt Wireframe Echo)
    flyCtx.lineWidth = 2.2;
    flyCtx.strokeStyle = "rgba(42, 245, 200, 0.55)";
    flyCtx.strokeText(text, -56, 36);
    flyCtx.strokeStyle = "rgba(59, 139, 245, 0.48)";
    flyCtx.strokeText(text, 34, -22);

    // 3D Deep Volumetric Metallic Extrusion (26 machined titanium depth steps)
    const steps = 26;
    for (let s = steps; s >= 1; s--) {
      const k = s / steps;
      const shade = Math.round(lerp(18, 92, 1 - k));
      flyCtx.fillStyle = `rgb(${shade}, ${Math.min(255, shade + 14)}, ${Math.min(255, shade + 28)})`;
      flyCtx.fillText(text, -s * 2.1, s * 2.3);
    }

    // Specular Machined Titanium Front Face
    const fg = flyCtx.createLinearGradient(0, -fontSize * 0.5, 0, fontSize * 0.5);
    fg.addColorStop(0, "#ffffff");
    fg.addColorStop(0.45, "#d6e6f2");
    fg.addColorStop(0.55, "#9bb6cb");
    fg.addColorStop(1, "#eaf5fb");
    flyCtx.fillStyle = fg;
    flyCtx.fillText(text, 0, 0);

    // Crisp Phosphor Rim Edge
    flyCtx.lineWidth = 1.6;
    flyCtx.strokeStyle = "rgba(42, 245, 200, 0.85)";
    flyCtx.strokeText(text, 0, 0);
    flyCtx.restore();
  }

  // ACT 4: Retro-Industrial Tile Mosaic Wipe (orbitill-kas-esok step_16_shot_7 homage!)
  const MOSAIC_PALETTE = ["#2af5c8", "#3b8bf5", "#f5b73b", "#ff5232", "#0d1a28", "#eaf1f7", "#1a2f44"];
  function drawMosaicWipe(u) {
    if (!mosCtx || !mosCanvas) return;
    if (u <= 0.001 || u >= 0.999) {
      mosCanvas.style.opacity = "0";
      return;
    }
    mosCanvas.style.opacity = "1";
    const w = window.innerWidth, h = window.innerHeight;
    mosCtx.clearRect(0, 0, w, h);
    const cols = 12, rows = 7;
    const tw = Math.ceil(w / cols), th = Math.ceil(h / rows);
    // Triangular envelope: fills in 0->0.5, clears out 0.5->1.0
    const fillPhase = u < 0.5 ? u * 2 : (1 - u) * 2;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const hash = ((r * 73 + c * 37 + (r ^ c) * 19) % 100) / 100;
        const show = u < 0.5 ? (fillPhase > hash * 0.72) : (fillPhase > (1 - hash) * 0.72);
        if (!show) continue;
        mosCtx.fillStyle = MOSAIC_PALETTE[(r * 3 + c * 2) % MOSAIC_PALETTE.length];
        mosCtx.fillRect(c * tw, r * th, tw + 1, th + 1);
      }
    }
  }

  // ACT 5: 5-Card 3D Perspective Evidence Carousel (9 Verified Proofs)
  let carIndex = 0;
  function buildCarousel() {
    const stage = $("carouselStage");
    if (!stage || !window.JEDA_CAROUSEL) return;
    stage.innerHTML = window.JEDA_CAROUSEL.map((c, idx) => `
      <article class="car-card" data-cidx="${idx}">
        <div>
          <div class="car-head"><span>${c.code}</span><span>${c.tag[lang]}</span></div>
          <div class="car-metric c-${c.color}">${c.metric}</div>
          <h4>${c.title[lang]}</h4>
          <p>${c.body[lang]}</p>
        </div>
        <div class="car-foot"><span>${c.footL}</span><span>${c.footR}</span></div>
      </article>
    `).join("");
    $$(".car-card").forEach((card) => {
      card.onclick = () => {
        carIndex = Number(card.dataset.cidx);
        layoutCarousel();
      };
    });
    layoutCarousel();
  }

  function layoutCarousel() {
    const cards = $$(".car-card");
    const n = cards.length;
    if (!n) return;
    cards.forEach((card, i) => {
      let diff = i - carIndex;
      if (diff > n / 2) diff -= n;
      if (diff < -n / 2) diff += n;
      const absD = Math.abs(diff);
      card.classList.toggle("active", diff === 0);
      if (absD > 2) {
        card.style.opacity = "0";
        card.style.pointerEvents = "none";
        card.style.transform = `translate3d(${diff * 260}px, 30px, -420px) scale(0.7)`;
      } else {
        const tx = diff * 238;
        const ty = absD * 14;
        const tz = -absD * 130;
        const ry = -diff * 15;
        const sc = diff === 0 ? 1.06 : (absD === 1 ? 0.90 : 0.78);
        card.style.opacity = diff === 0 ? "1" : (absD === 1 ? "0.86" : "0.52");
        card.style.pointerEvents = "auto";
        card.style.zIndex = String(10 - absD);
        card.style.transform = `translate3d(${tx}px, ${ty}px, ${tz}px) rotateY(${ry}deg) scale(${sc})`;
      }
    });
    if ($("carStatus")) {
      const k = window.JEDA_I18N[lang].car_kicker;
      $("carStatus").textContent = `${k} · ${lang === "id" ? "KARTU" : "CARD"} ${carIndex + 1} / ${n}`;
    }
  }
  if ($("carPrev")) $("carPrev").onclick = () => { carIndex = (carIndex - 1 + window.JEDA_CAROUSEL.length) % window.JEDA_CAROUSEL.length; layoutCarousel(); };
  if ($("carNext")) $("carNext").onclick = () => { carIndex = (carIndex + 1) % window.JEDA_CAROUSEL.length; layoutCarousel(); };

  // Blur-dissolve helper for Beat 01..03
  function applyBeat(el, p, pIn, pPeak1, pPeak2, pOut) {
    if (!el) return;
    let op = 0;
    if (p > pIn && p < pPeak1) op = (p - pIn) / (pPeak1 - pIn);
    else if (p >= pPeak1 && p <= pPeak2) op = 1;
    else if (p > pPeak2 && p < pOut) op = 1 - (p - pPeak2) / (pOut - pPeak2);
    op = clamp01(op);
    el.style.opacity = op.toFixed(3);
    const blur = (1 - op) * 8;
    el.style.filter = blur > 0.2 ? `blur(${blur.toFixed(1)}px)` : "none";
    el.style.transform = `translate3d(0, ${((1 - op) * 18).toFixed(1)}px, 0)`;
  }

  /* ==========================================================================
     6. CONTENTARCHITECTURE SCRAMBLE-DECODE PILLS
     ========================================================================== */
  const SCRAMBLE_CHARS = "0123456789ABCDEF%#∑∆τ";
  const scrambleItems = [];
  function setupScrambles() {
    scrambleItems.length = 0;
    $$("[data-scramble]").forEach((el, idx) => {
      const target = el.textContent.trim();
      el.dataset.target = target;
      scrambleItems.push({ el, target, p: 1, active: false, seed: idx * 23 });
    });
    const obs = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting || reduceMotion) return;
        const item = scrambleItems.find((x) => x.el === e.target);
        if (item) { item.p = 0; item.active = true; }
      });
    }, { threshold: 0.35 });
    scrambleItems.forEach((x) => obs.observe(x.el));
  }

  /* ==========================================================================
     7. MASTER 60FPS ANIMATION & SCROLL CHOREOGRAPHY ENGINE
     ========================================================================== */
  let smoothScroll = window.scrollY || 0;
  function masterFrame() {
    requestAnimationFrame(masterFrame);

    updateBrushAndGhost();

    // Update Scramble-Decode Pills
    const tick = Math.floor(performance.now() / 38);
    for (let i = 0; i < scrambleItems.length; i++) {
      const it = scrambleItems[i];
      if (!it.active) continue;
      it.p = Math.min(1, it.p + 0.045);
      if (it.p >= 1) { it.el.textContent = it.target; it.active = false; continue; }
      const chars = Array.from(it.target);
      const lock = Math.floor(it.p * chars.length);
      it.el.textContent = chars.map((c, idx) => (c === " " || idx < lock) ? c : SCRAMBLE_CHARS[(idx * 13 + tick * 7 + it.seed) % SCRAMBLE_CHARS.length]).join("");
    }

    // Smooth Scroll Tracking + Right-Edge Contrast Scroll Thumb
    const rawY = window.scrollY || 0;
    smoothScroll += (rawY - smoothScroll) * 0.18;
    const vh = Math.max(1, window.innerHeight);
    const maxS = Math.max(1, document.documentElement.scrollHeight - vh);
    const globalP = clamp01(smoothScroll / maxS);
    if ($("edgeScrollThumb")) {
      $("edgeScrollThumb").style.transform = `translate3d(0, ${(globalP * (vh - 76)).toFixed(1)}px, 0)`;
    }

    // Drive Pinned #revealTrack Acts 1..5
    const track = $("revealTrack");
    if (track) {
      const rect = track.getBoundingClientRect();
      const span = Math.max(1, rect.height - vh);
      const p = clamp01(-rect.top / span);
      const insideTrack = rect.top <= 10 && rect.bottom >= vh - 10;

      document.body.classList.toggle("in-workbench", rect.bottom < vh * 0.65);

      // Act 1 (0.00 -> 0.22): 3D Extruded + 4D Neon-Ghost Fly-Through "J E D A"
      drawFlyLetters(clamp01(p / 0.22));

      // Act 2 (0.19 -> 0.34): Monumental 4D Ghost Emblem + Rising Stripes
      const emb = $("emblemLayer"), lock = $("emblemLockup");
      if (emb && lock) {
        const embOp = p < 0.19 ? 0 : (p < 0.24 ? (p - 0.19) / 0.05 : (p < 0.31 ? 1 : clamp01(1 - (p - 0.31) / 0.05)));
        emb.style.opacity = embOp.toFixed(3);
        const embSc = lerp(0.92, 1.12, clamp01((p - 0.19) / 0.16));
        lock.style.transform = `scale(${embSc.toFixed(3)})`;
      }

      // 4-Band Instrument Stripes wipe (rises 0.25->0.34, settles out 0.42->0.48)
      const stripes = $("stageStripes");
      if (stripes) {
        let sy = 105;
        if (p >= 0.25 && p < 0.34) sy = lerp(105, 0, easeOutCubic((p - 0.25) / 0.09));
        else if (p >= 0.34 && p < 0.44) sy = 0;
        else if (p >= 0.44 && p < 0.52) sy = lerp(0, 105, (p - 0.44) / 0.08);
        stripes.style.transform = `translateY(${sy.toFixed(1)}%)`;
      }

      // Act 3 (0.31 -> 0.75): Scroll-Driven 3D JEDA-NODE R1 Hardware Choreography
      const protoLayer = $("protoStageLayer");
      const protoP = clamp01((p - 0.31) / 0.43);
      const protoOp = p < 0.31 ? 0 : (p < 0.36 ? (p - 0.31) / 0.05 : (p < 0.72 ? 1 : clamp01(1 - (p - 0.72) / 0.06)));
      if (protoLayer) protoLayer.style.opacity = protoOp.toFixed(3);
      if (proto3d) proto3d.setProgress(protoP, insideTrack && protoOp > 0.02);

      // Update floating HUD telemetry readout on prototype
      const expPct = Math.round(clamp01((protoP - 0.24) / 0.42) * 100);
      const orbDeg = Math.round(protoP * 124);
      if ($("protoExplodePct")) $("protoExplodePct").textContent = String(expPct).padStart(2, "0") + "%";
      if ($("protoOrbitDeg")) $("protoOrbitDeg").textContent = String(orbDeg).padStart(3, "0") + "°";

      // 3 Narrative Blur-Dissolve Beats
      applyBeat($("beat1"), p, 0.34, 0.38, 0.45, 0.49);
      applyBeat($("beat2"), p, 0.48, 0.52, 0.60, 0.64);
      applyBeat($("beat3"), p, 0.62, 0.66, 0.72, 0.76);

      // Act 4 (0.71 -> 0.85): Retro-Industrial Mosaic Tile Wipe
      drawMosaicWipe(clamp01((p - 0.71) / 0.14));

      // Act 5 (0.80 -> 1.00): 5-Card 3D Perspective Evidence Carousel
      const carLayer = $("carouselLayer");
      const carOp = clamp01((p - 0.79) / 0.06);
      if (carLayer) {
        carLayer.style.opacity = carOp.toFixed(3);
        carLayer.classList.toggle("interactive", carOp > 0.65);
      }

      // Adaptive Corner Chrome Contrast
      const forceDarkStage = insideTrack && (p < 0.33 || p > 0.76 || theme === "dark");
      const forceLightStage = insideTrack && theme === "light" && p >= 0.33 && p <= 0.76;
      document.body.classList.toggle("stage-force-dark", forceDarkStage);
      document.body.classList.toggle("stage-force-light", forceLightStage);
    }
  }

  /* ==========================================================================
     8. THEME (DARK DEFAULT / LIGHT) & BILINGUAL (ID DEFAULT / EN)
     ========================================================================== */
  function applyTheme(t) {
    theme = t;
    document.documentElement.setAttribute("data-theme", theme);
    $$("[data-theme-btn]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.themeBtn === theme)));
    if (hero3d) hero3d.setTheme(theme);
    if (proto3d) proto3d.setTheme(theme);
    if (cad3d) cad3d.setTheme(theme);
    drawReplayChart();
    drawPareto();
    drawTauSweep();
    drawBode();
  }

  function applyLang(l) {
    lang = l;
    document.documentElement.lang = lang;
    const dict = window.JEDA_I18N[lang];
    $$("[data-lang]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lang === lang)));
    $$("[data-i18n]").forEach((el) => {
      const k = el.dataset.i18n;
      if (dict[k]) el.textContent = dict[k];
    });
    if ($("fxToggle")) $("fxToggle").textContent = dict[fxEnabled ? "fx_on" : "fx_off"];
    splitNothinTypography();
    setupScrambles();
    buildCarousel();
    renderPartList();
    renderPartDetail(activePartId);
    populateCases();
    renderEvidence();
    renderReplay();
    renderWireInspector(activeWireIdx);
    drawPareto();
    drawTauSweep();
    drawBode();
  }

  $$("[data-theme-btn]").forEach((b) => (b.onclick = () => applyTheme(b.dataset.themeBtn)));
  $$("[data-lang]").forEach((b) => (b.onclick = () => applyLang(b.dataset.lang)));
  if ($("navBurger")) $("navBurger").onclick = () => $("navLinks").classList.toggle("open");
  if ($("fxToggle")) {
    $("fxToggle").setAttribute("aria-pressed", String(fxEnabled));
    $("fxToggle").onclick = () => {
      fxEnabled = !fxEnabled;
      $("fxToggle").setAttribute("aria-pressed", String(fxEnabled));
      $("fxToggle").textContent = window.JEDA_I18N[lang][fxEnabled ? "fx_on" : "fx_off"];
      if (!fxEnabled) charNodes.forEach((cn) => { cn.el.style.transform = ""; cn.el.classList.remove("touched"); });
    };
  }

  /* ==========================================================================
     9. REVEALS + 3D ENGINE BOOTSTRAP + VERIFIED KPI SYNC
     ========================================================================== */
  function checkReveals() {
    const vh = window.innerHeight || 900;
    $$(".reveal:not(.in)").forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.top < vh + 120 && r.bottom > -120) el.classList.add("in");
    });
  }
  window.addEventListener("scroll", checkReveals, { passive: true });
  window.addEventListener("hashchange", () => setTimeout(() => { checkReveals(); cacheCharCenters(); }, 60));
  const revObs = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) e.target.classList.add("in"); }), { threshold: 0.01, rootMargin: "120px 0px" });
  $$(".reveal").forEach((el) => revObs.observe(el));
  setTimeout(() => { checkReveals(); cacheCharCenters(); }, 300);

  if ($("hero4dCanvas") && window.JEDA_3D) {
    window.JEDA_3D.initHero4D($("hero4dCanvas")).then((api) => { hero3d = api; hero3d.setTheme(theme); }).catch((e) => console.warn(e));
  }
  if ($("protoScrollCanvas") && window.JEDA_3D) {
    window.JEDA_3D.initScrollPrototype($("protoScrollCanvas")).then((api) => { proto3d = api; proto3d.setTheme(theme); }).catch((e) => console.warn(e));
  }
  if ($("cadCanvas") && window.JEDA_3D) {
    window.JEDA_3D.initCadStudio($("cadCanvas"), $("cadPinsLayer"), (id) => {
      activePartId = id; renderPartList(); renderPartDetail(id);
    }).then((api) => { cad3d = api; window.JEDA_CAD_API = api; cad3d.setTheme(theme); }).catch((e) => console.warn(e));
  }

  if (STATS.Dasar && STATS.Dasar["JEDA-PA"] && STATS.Dasar["JEDA18"]) {
    const paB = STATS.Dasar["JEDA-PA"].buka[0], j18B = STATS.Dasar["JEDA18"].buka[0];
    const dropPct = ((paB - j18B) / j18B) * 100;
    if ($("scFo")) $("scFo").textContent = fmt(paB, 2) + "%";
    if ($("scDrop")) $("scDrop").textContent = fmt(dropPct, 1) + "%";
  }
  if (UDP.datagrams_sent && $("scUdp")) $("scUdp").textContent = Number(UDP.datagrams_sent).toLocaleString("id-ID");

  /* ==========================================================================
     10. TWO-POST DILEMMA + CAD CONTROLS + 180M REPLAY + 156K PARETO + BODE
     ========================================================================== */
  function setDilemmaPhase(idx) {
    $$(".step-card").forEach((c) => c.classList.toggle("active", Number(c.dataset.phase) === idx));
    const badge = $("debtBadge"), pipe = $("pipeFill"), cs = $("centerState"), dict = window.JEDA_I18N[lang];
    if (!badge || !pipe || !cs) return;
    badge.className = "debt-badge";
    if (idx === 0) {
      badge.textContent = dict.debt_0; pipe.style.width = "10%";
      $("boxNorth").classList.remove("selected"); $("boxSouth").classList.add("danger");
      cs.textContent = lang === "id" ? "P-01: BUKA · P-02: BUKA (SALAH!)" : "P-01: OPEN · P-02: OPEN (FALSE-OPEN!)";
      cs.style.color = "var(--vermilion)";
    } else if (idx === 1) {
      badge.textContent = dict.debt_1; badge.classList.add("owed"); pipe.style.width = "55%";
      $("boxNorth").classList.remove("selected"); $("boxSouth").classList.add("selected");
      cs.textContent = lang === "id" ? "P-02 TERKOREKSI TUTUP · UTANG KE P-01" : "P-02 CORRECTED CLOSED · OWED TO P-01";
      cs.style.color = "var(--amber)";
    } else {
      badge.textContent = dict.debt_2; badge.classList.add("repaid"); pipe.style.width = "100%";
      $("boxNorth").classList.add("selected"); $("boxSouth").classList.remove("danger");
      cs.textContent = lang === "id" ? "P-01 DILUNASI (SEGAR) · P-02 TUTUP ✓" : "P-01 REPAID (FRESH) · P-02 CLOSED ✓";
      cs.style.color = "var(--mint)";
    }
  }
  $$(".step-card").forEach((c) => (c.onclick = () => setDilemmaPhase(Number(c.dataset.phase))));
  if ($("btnSendN")) $("btnSendN").onclick = () => { setDilemmaPhase(0); $("boxNorth").classList.add("selected"); $("dilemmaFb").textContent = window.JEDA_I18N[lang].fb_n; };
  if ($("btnSendS")) $("btnSendS").onclick = () => { setDilemmaPhase(1); $("dilemmaFb").textContent = window.JEDA_I18N[lang].fb_s; setTimeout(() => setDilemmaPhase(2), 1800); };
  if ($("btnResetD")) $("btnResetD").onclick = () => { setDilemmaPhase(0); $("dilemmaFb").textContent = window.JEDA_I18N[lang].fb_init; };

  function renderPartList() {
    const list = $("partList"); if (!list) return;
    list.innerHTML = window.JEDA_PARTS.map((p) => `<button type="button" class="part-btn ${p.id === activePartId ? "active" : ""}" data-part="${p.id}"><span class="part-num">${p.id}</span><span class="part-name">${p.name[lang]}</span></button>`).join("");
    $$(".part-btn").forEach((b) => (b.onclick = () => { activePartId = b.dataset.part; if (cad3d) cad3d.selectPart(activePartId, true); renderPartList(); renderPartDetail(activePartId); }));
  }
  function renderPartDetail(id) {
    const p = window.JEDA_PARTS.find((x) => x.id === id) || window.JEDA_PARTS[3];
    if ($("pdTitle")) $("pdTitle").textContent = `${p.id} — ${p.name[lang]}`;
    if ($("pdDesc")) $("pdDesc").textContent = p.desc[lang];
    if ($("pdMat")) $("pdMat").textContent = p.mat[lang];
    if ($("pdMass")) $("pdMass").textContent = p.mass[lang];
    if ($("pdRole")) $("pdRole").textContent = p.role[lang];
    if ($("pdMit")) $("pdMit").textContent = p.mit[lang];
  }
  let autoRotOn = true;
  if ($("btnAutoRot")) $("btnAutoRot").onclick = () => { autoRotOn = !autoRotOn; if (cad3d) cad3d.setAutoRotate(autoRotOn); $("btnAutoRot").setAttribute("aria-pressed", String(autoRotOn)); $("btnAutoRot").textContent = window.JEDA_I18N[lang][autoRotOn ? "btn_autorot_on" : "btn_autorot_off"]; };
  if ($("explodeSlider")) $("explodeSlider").oninput = (e) => { const v = Number(e.target.value); $("explodeOut").textContent = v + "%"; if (cad3d) cad3d.setExplode(v / 100); };
  if ($("btnExplodeFull")) $("btnExplodeFull").onclick = () => { $("explodeSlider").value = 100; $("explodeOut").textContent = "100%"; if (cad3d) cad3d.setExplode(1); };
  if ($("btnAssemble")) $("btnAssemble").onclick = () => { $("explodeSlider").value = 0; $("explodeOut").textContent = "0%"; if (cad3d) cad3d.setExplode(0); };
  if ($("btnResetCam")) $("btnResetCam").onclick = () => { if (cad3d) cad3d.resetView(); };
  $$("#cadRenderModes button").forEach((b) => (b.onclick = () => { $$("#cadRenderModes button").forEach((x) => x.setAttribute("aria-pressed", String(x === b))); if (cad3d) cad3d.setViewMode(b.dataset.view); }));
  if ($("cadTab3d") && $("cadTabStudio")) {
    $("cadTab3d").onclick = () => { $("cadTab3d").setAttribute("aria-pressed", "true"); $("cadTabStudio").setAttribute("aria-pressed", "false"); $("cadStudioGallery").classList.remove("active"); };
    $("cadTabStudio").onclick = () => { $("cadTab3d").setAttribute("aria-pressed", "false"); $("cadTabStudio").setAttribute("aria-pressed", "true"); $("cadStudioGallery").classList.add("active"); };
  }

  // 180-Min Replay Lab
  const replayPolicies = ["Usia", "JEDA18", "Tutup", "Bebas", "JEDA-P", "JEDA-PK", "JEDA-PA", "Opt-Biaya"];
  let repMode = "JEDA-PA", repTimer = null;
  if ($("replayPolicies")) {
    $("replayPolicies").innerHTML = replayPolicies.map((k) => `<button type="button" class="policy-pill" data-rep="${k}" aria-pressed="${k === repMode}">${k.replace("JEDA18", "JEDA 18")}</button>`).join("");
    $$("[data-rep]").forEach((b) => (b.onclick = () => { repMode = b.dataset.rep; $$("[data-rep]").forEach((x) => x.setAttribute("aria-pressed", String(x === b))); renderReplay(); drawReplayChart(); }));
  }
  function renderReplay() {
    const tr = TRACES[repMode]; if (!tr || !tr.length) return;
    const tIdx = Math.max(0, Math.min(tr.length - 1, Number($("repSlider").value) - 1));
    const [t, truth, remote, seen, chosen, debt, link, errs, qEwma, tauNow] = tr[tIdx];
    $("repMin").textContent = t;
    $("repLinkBadge").textContent = link ? (lang === "id" ? "KANAL TERSEDIA" : "LINK SLOT OPEN") : (t >= 51 && t <= 70 ? (lang === "id" ? "PUTUS TOTAL (51–70)" : "BLACKOUT (51–70)") : (lang === "id" ? "TIDAK ADA SLOT" : "NO SLOT"));
    $("repLinkBadge").style.borderColor = link ? "var(--mint)" : "var(--vermilion)";
    $("repEwmaBadge").textContent = `q_t = ${fmt(qEwma, 2)} · τ_eff = ${tauNow} mnt`;
    $("repErrBadge").textContent = `${errs} / 12 ${lang === "id" ? "STATUS KELIRU" : "MISMATCHES"}`;
    $("corridorGrid").innerHTML = truth.map((v, i) => {
      const fo = v === 1 && remote[i] === 0, fc = v === 0 && remote[i] === 1, age = t - seen[i];
      const cls = (fo ? "fo " : (fc ? "fc " : "")) + (chosen === i ? "sent" : "");
      const stTxt = fo ? (lang === "id" ? "SALAH TERBUKA !" : "FALSE-OPEN !") : fc ? (lang === "id" ? "SALAH TERTUTUP" : "FALSE-CLOSED") : v ? (lang === "id" ? "Tertutup ✓" : "Closed ✓") : (lang === "id" ? "Terbuka ✓" : "Open ✓");
      const subTxt = chosen === i ? (lang === "id" ? "▶ Terkirim slot ini" : "▶ Sent this slot") : (fo || fc) ? (lang === "id" ? `Fisik: ${v ? "Tutup" : "Buka"}` : `Truth: ${v ? "Closed" : "Open"}`) : (lang === "id" ? "Selaras pusat" : "Synced HQ");
      return `<div class="corr-cell ${cls}"><div class="corr-top"><span>P-${String(i + 1).padStart(2, "0")}${i < 3 ? " ★" : ""}</span><span>${age}m</span></div><div class="corr-state">${stTxt}</div><div class="corr-sub">${subTxt}</div></div>`;
    }).join("");
    const sentTxt = chosen === null ? (lang === "id" ? "Tidak ada paket terkirim pada menit ini." : "No packet transmitted on this minute.") : (lang === "id" ? `P-${String(chosen + 1).padStart(2, "0")} dipilih oleh ${repMode}.` : `P-${String(chosen + 1).padStart(2, "0")} selected by ${repMode}.`);
    const debtTxt = debt ? (lang === "id" ? " — Utang aktif: slot berikutnya dikunci bagi pos tertua." : " — Debt latched: next slot reserved for oldest post.") : "";
    $("repExplain").textContent = sentTxt + debtTxt;
    drawReplayChart();
  }
  function drawReplayChart() {
    const cv = $("replayChart"); if (!cv || !TRAJ.Dasar_JEDA18_buka) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2), w = cv.clientWidth || 700, h = cv.clientHeight || 155;
    cv.width = w * dpr; cv.height = h * dpr; const g = cv.getContext("2d"); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h);
    const pad = { l: 38, r: 16, t: 20, b: 22 }, pw = w - pad.l - pad.r, ph = h - pad.t - pad.b;
    const xOf = (m) => pad.l + ((m - 1) / 179) * pw, yOf = (val) => pad.t + ph - (Math.min(35, val) / 35) * ph;
    g.fillStyle = theme === "dark" ? "rgba(255,82,50,0.14)" : "rgba(214,59,30,0.12)";
    g.fillRect(xOf(51), pad.t, xOf(70) - xOf(51), ph);
    g.strokeStyle = theme === "dark" ? "rgba(234,241,247,0.08)" : "rgba(14,26,38,0.09)";
    g.font = "10px 'JetBrains Mono', monospace"; g.fillStyle = theme === "dark" ? "#8ca0b5" : "#435568";
    [0, 10, 20, 30].forEach((v) => { const y = yOf(v); g.beginPath(); g.moveTo(pad.l, y); g.lineTo(w - pad.r, y); g.stroke(); g.fillText(v + "%", 4, y + 3); });
    const plot = (arr, col, dash = []) => { if (!arr) return; g.save(); g.strokeStyle = col; g.lineWidth = 2; g.setLineDash(dash); g.beginPath(); arr.forEach((v, i) => { const x = xOf(i + 1), y = yOf(v); if (i === 0) g.moveTo(x, y); else g.lineTo(x, y); }); g.stroke(); g.restore(); };
    plot(TRAJ.Dasar_JEDA18_buka, theme === "dark" ? "#8ca0b5" : "#738496", [5, 4]);
    plot(TRAJ.Dasar_JEDA_P_buka, theme === "dark" ? "#f5b73b" : "#b8740a");
    plot(TRAJ.Dasar_JEDA_PA_buka, theme === "dark" ? "#2af5c8" : "#0b8a72");
    const curT = Number($("repSlider").value);
    g.strokeStyle = theme === "dark" ? "#ff5232" : "#d63b1e"; g.lineWidth = 1.5;
    g.beginPath(); g.moveTo(xOf(curT), pad.t); g.lineTo(xOf(curT), pad.t + ph); g.stroke();
    g.fillStyle = theme === "dark" ? "#eaf1f7" : "#0e1a26";
    g.fillText("1000-seed False-Open(%):  --- JEDA 18   — JEDA-P (amber)   — JEDA-PA (phosphor)", pad.l + 4, 13);
  }
  function stopReplay() { clearInterval(repTimer); repTimer = null; if ($("playBtn")) $("playBtn").textContent = window.JEDA_I18N[lang].btn_play; }
  if ($("playBtn")) $("playBtn").onclick = () => { if (repTimer) return stopReplay(); if (Number($("repSlider").value) >= 180) $("repSlider").value = 1; $("playBtn").textContent = window.JEDA_I18N[lang].btn_pause; repTimer = setInterval(() => { const v = Number($("repSlider").value); if (v >= 180) return stopReplay(); $("repSlider").value = v + 1; renderReplay(); }, Number($("speedSel").value)); };
  if ($("repSlider")) $("repSlider").oninput = () => { stopReplay(); renderReplay(); };
  $$("[data-jump]").forEach((b) => (b.onclick = () => { stopReplay(); $("repSlider").value = b.dataset.jump; renderReplay(); }));

  // 156K Evidence + Pareto + Tau Sweep
  const caseNames = {
    Dasar: { id: "01. Dasar (N = 12, p = 80%)", en: "01. Baseline (N = 12, p = 80%)" },
    Kanal50: { id: "02. Peluang Kanal 50%", en: "02. Link 50% Degraded" },
    ACK20: { id: "03. Balasan (ACK) Hilang 20%", en: "03. 20% ACK Loss" },
    ACKblok: { id: "04. Balasan Putus 15 Menit", en: "04. 15-Min ACK Blackout" },
    Lambat: { id: "05. Pesan Terlambat (35% +3m)", en: "05. Delayed Delivery (35% +3m)" },
    Serentak: { id: "06. Enam Ruas Tutup Serentak", en: "06. 6 Simultaneous Closures" },
    Jarang: { id: "07. Laporan Tiap 5 Menit", en: "07. 5-Min Sparse Sampling" },
    Pulih: { id: "08. Pemulihan Bertahap (20→80%)", en: "08. Gradual Recovery (20→80%)" },
    Besar: { id: "09. Skalabilitas 24 Ruas", en: "09. Scale-Up 24 Corridors" },
    Gilbert: { id: "10. Kanal Burst Gilbert-Elliott", en: "10. Gilbert-Elliott Burst Channel" },
    KoridorRS: { id: "11. Koridor Kritis RS (3 Jalur)", en: "11. Hospital Lifeline Corridors (3)" },
    Badai8: { id: "12. Badai Susulan Churn 8%/mnt", en: "12. 8%/min Aftershock Storm" }
  };
  function populateCases() {
    const sel = $("caseSelect"); if (!sel) return;
    const prev = sel.value || "Dasar";
    sel.innerHTML = Object.keys(STATS).map((k) => `<option value="${k}">${(caseNames[k] && caseNames[k][lang]) || k}</option>`).join("");
    sel.value = STATS[prev] ? prev : "Dasar";
  }
  function renderEvidence() {
    const sel = $("caseSelect"); if (!sel || !STATS[sel.value]) return;
    const caseData = STATS[sel.value], tol = Number($("tolSlider").value);
    $("tolOut").textContent = fmt(tol, 1) + "%";
    const rows = Object.entries(caseData);
    const best = rows.filter(([, m]) => m.tua[0] <= tol).sort((a, b) => a[1].buka[0] - b[1].buka[0])[0];
    const wb = $("winnerBanner");
    if (best) {
      wb.className = "winner-banner";
      wb.innerHTML = `<span>${lang === "id" ? "Titik Optimal Pareto:" : "Pareto-Optimal Choice:"} <strong>${best[0].replace("JEDA18", "JEDA 18")}</strong></span><span class="font-mono" style="font-size:0.82rem">B = ${fmt(best[1].buka[0])}% · U = ${fmt(best[1].tua[0])}% · Jain = ${fmt(best[1].jainFresh[0], 4)}</span>`;
    } else {
      wb.className = "winner-banner none";
      wb.textContent = lang === "id" ? `Tidak ada metode memenuhi batas kabar tua ≤ ${fmt(tol, 1)}% pada rezim ini.` : `No policy satisfies staleness budget ≤ ${fmt(tol, 1)}% under this regime.`;
    }
    $("evidenceTbody").innerHTML = rows.map(([k, m]) => {
      const isBest = best && best[0] === k, isInf = m.tua[0] > tol;
      return `<tr class="${isBest ? "is-best" : ""} ${isInf ? "is-infeasible" : ""}"><td><strong>${k.replace("JEDA18", "JEDA 18")}</strong></td><td>${fmt(m.buka[0])}%<span class="mini-bar"><i style="width:${Math.min(100, m.buka[0] * 5)}%"></i></span></td><td>${fmt(m.tutup[0])}%</td><td>${fmt(m.tua[0])}%</td><td>${fmt(m.palingTertinggal[0])}%</td><td>${fmt(m.jainFresh[0], 4)}</td></tr>`;
    }).join("");
    drawPareto();
  }
  function drawPareto() {
    const cv = $("paretoCanvas"), sel = $("caseSelect"); if (!cv || !sel || !STATS[sel.value]) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2), w = cv.clientWidth || 460, h = cv.clientHeight || 260;
    cv.width = w * dpr; cv.height = h * dpr; const g = cv.getContext("2d"); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h);
    const pts = Object.entries(STATS[sel.value]).map(([k, m]) => ({ k, u: m.tua[0], b: m.buka[0] }));
    const maxU = Math.max(22, ...pts.map((p) => p.u)) * 1.08, maxB = Math.max(15, ...pts.map((p) => p.b)) * 1.12;
    const pad = { l: 42, r: 20, t: 22, b: 34 }, pw = w - pad.l - pad.r, ph = h - pad.t - pad.b;
    const xOf = (u) => pad.l + (u / maxU) * pw, yOf = (b) => pad.t + ph - (b / maxB) * ph;
    const tol = Number($("tolSlider").value);
    if (tol <= maxU) {
      g.fillStyle = theme === "dark" ? "rgba(42,245,200,0.06)" : "rgba(11,138,114,0.06)";
      g.fillRect(pad.l, pad.t, xOf(tol) - pad.l, ph);
      g.save(); g.strokeStyle = theme === "dark" ? "#2af5c8" : "#0b8a72"; g.setLineDash([5, 4]);
      g.beginPath(); g.moveTo(xOf(tol), pad.t); g.lineTo(xOf(tol), pad.t + ph); g.stroke(); g.restore();
    }
    g.strokeStyle = theme === "dark" ? "rgba(234,241,247,0.22)" : "rgba(14,26,38,0.22)";
    g.beginPath(); g.moveTo(pad.l, pad.t); g.lineTo(pad.l, pad.t + ph); g.lineTo(w - pad.r, pad.t + ph); g.stroke();
    g.font = "10px 'JetBrains Mono', monospace"; g.fillStyle = theme === "dark" ? "#8ca0b5" : "#435568";
    g.fillText("U% (Kabar Tua) →", w / 2 - 44, h - 8); g.fillText("B%", 8, pad.t + 8);
    const hi = { "JEDA-PA": "#2af5c8", "JEDA-P": "#f5b73b", "JEDA-PK": "#3b8bf5", "Bebas": "#ff5232", "Opt-Biaya": "#a78bfa", "JEDA18": "#8ca0b5" };
    const off = { "JEDA18": [8, -6], "JEDA-P": [-44, -10], "JEDA-PA": [-52, 14], "Opt-Biaya": [-14, -14], "Bebas": [-14, 16] };
    pts.forEach((p) => {
      const col = hi[p.k] || "#52677d", x = xOf(p.u), y = yOf(p.b);
      g.fillStyle = col; g.beginPath(); g.arc(x, y, hi[p.k] ? 5.6 : 3.4, 0, Math.PI * 2); g.fill();
      if (off[p.k]) { g.fillStyle = theme === "dark" ? "#eaf1f7" : "#0e1a26"; g.fillText(p.k.replace("JEDA18", "JEDA 18"), x + off[p.k][0], y + off[p.k][1]); }
    });
  }
  function drawTauSweep() {
    const cv = $("tauCanvas"), sel = $("tauCaseSel"); if (!cv || !sel || !SWEEP[sel.value]) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2), w = cv.clientWidth || 460, h = cv.clientHeight || 260;
    cv.width = w * dpr; cv.height = h * dpr; const g = cv.getContext("2d"); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h);
    const cs = SWEEP[sel.value], taus = Object.keys(cs).map(Number).sort((a, b) => a - b);
    const bs = taus.map((t) => cs[t]["JEDA-P"].buka[0]), us = taus.map((t) => cs[t]["JEDA-P"].tua[0]);
    const maxY = Math.max(...bs, ...us) * 1.15, pad = { l: 42, r: 20, t: 24, b: 34 }, pw = w - pad.l - pad.r, ph = h - pad.t - pad.b;
    const xOf = (t) => pad.l + ((t - 6) / 30) * pw, yOf = (v) => pad.t + ph - (v / maxY) * ph;
    const tauStar = sel.value === "Dasar" ? 18 : (sel.value === "Kanal50" ? 32 : 35);
    g.save(); g.strokeStyle = theme === "dark" ? "#2af5c8" : "#0b8a72"; g.setLineDash([5, 4]); g.lineWidth = 1.6;
    g.beginPath(); g.moveTo(xOf(tauStar), pad.t); g.lineTo(xOf(tauStar), pad.t + ph); g.stroke(); g.restore();
    g.strokeStyle = theme === "dark" ? "rgba(234,241,247,0.2)" : "rgba(14,26,38,0.2)";
    g.beginPath(); g.moveTo(pad.l, pad.t); g.lineTo(pad.l, pad.t + ph); g.lineTo(w - pad.r, pad.t + ph); g.stroke();
    const curve = (vals, col) => { g.strokeStyle = col; g.lineWidth = 2.3; g.beginPath(); taus.forEach((t, i) => { const x = xOf(t), y = yOf(vals[i]); if (i === 0) g.moveTo(x, y); else g.lineTo(x, y); }); g.stroke(); taus.forEach((t, i) => { g.fillStyle = col; g.beginPath(); g.arc(xOf(t), yOf(vals[i]), 3.4, 0, Math.PI * 2); g.fill(); }); };
    curve(bs, theme === "dark" ? "#ff5232" : "#d63b1e");
    curve(us, theme === "dark" ? "#3b8bf5" : "#1e5aa8");
    g.font = "10px 'JetBrains Mono', monospace"; g.fillStyle = theme === "dark" ? "#eaf1f7" : "#0e1a26";
    g.fillText(`— B% (vermilion)   — U% (cobalt)   | τ* = ${tauStar}m`, pad.l + 4, 14);
    g.fillStyle = theme === "dark" ? "#8ca0b5" : "#435568";
    [6, 12, 18, 24, 30, 36].forEach((t) => g.fillText(t + "m", xOf(t) - 8, h - 10));
  }
  if ($("caseSelect")) $("caseSelect").onchange = renderEvidence;
  if ($("tolSlider")) $("tolSlider").oninput = renderEvidence;
  if ($("tauCaseSel")) $("tauCaseSel").onchange = drawTauSweep;

  // Interactive Digital Bode Filter + 24-Byte Wire
  function drawBode() {
    const cv = $("bodeCanvas"), sv = $("stepCanvas"); if (!cv || !sv || !$("alphaSlider")) return;
    const alpha = Number($("alphaSlider").value), beta = 1 - alpha;
    const cosWc = Math.max(-1, Math.min(1, (1 + beta * beta - 2 * alpha * alpha) / (2 * beta)));
    const fc = Math.acos(cosWc) / (2 * Math.PI), wFc = 2 * Math.PI * fc;
    const phFc = -Math.atan2(beta * Math.sin(wFc), 1 - beta * Math.cos(wFc)) * (180 / Math.PI);
    const t90 = Math.ceil(Math.log(0.1) / Math.log(beta)), q4 = Math.pow(beta, 4);
    $("alphaOut").textContent = `α = ${fmt(alpha, 2)} · z = ${fmt(beta, 2)}`;
    $("bodeFc").textContent = fmt(fc, 4); $("bodePhase").textContent = fmt(phFc, 2) + "°"; $("bodeT90").textContent = `${t90} mnt · q(4m)=${fmt(q4, 2)}`;

    const dpr = Math.min(window.devicePixelRatio || 1, 2), w = cv.clientWidth || 460, h = cv.clientHeight || 240;
    cv.width = w * dpr; cv.height = h * dpr; const g = cv.getContext("2d"); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h);
    const pad = { l: 42, r: 42, t: 20, b: 26 }, pw = w - pad.l - pad.r, ph = h - pad.t - pad.b;
    const logMin = Math.log10(0.002), logMax = Math.log10(0.5);
    const xOf = (f) => pad.l + ((Math.log10(f) - logMin) / (logMax - logMin)) * pw;
    const yMag = (db) => pad.t + ((-db) / 24) * ph, yPh = (deg) => pad.t + ((-deg) / 70) * ph;
    g.strokeStyle = theme === "dark" ? "rgba(234,241,247,0.08)" : "rgba(14,26,38,0.09)";
    g.font = "10px 'JetBrains Mono', monospace"; g.fillStyle = theme === "dark" ? "#8ca0b5" : "#435568";
    [0, -6, -12, -18, -24].forEach((db) => { const y = yMag(db); g.beginPath(); g.moveTo(pad.l, y); g.lineTo(w - pad.r, y); g.stroke(); g.fillText(db + "dB", 2, y + 3); });
    if (fc >= 0.002 && fc <= 0.5) { g.save(); g.strokeStyle = theme === "dark" ? "#f5b73b" : "#b8740a"; g.setLineDash([4, 4]); g.beginPath(); g.moveTo(xOf(fc), pad.t); g.lineTo(xOf(fc), pad.t + ph); g.stroke(); g.restore(); }
    g.strokeStyle = theme === "dark" ? "#2af5c8" : "#0b8a72"; g.lineWidth = 2.4; g.beginPath();
    for (let i = 0; i <= 160; i++) { const f = Math.pow(10, logMin + (i / 160) * (logMax - logMin)), om = 2 * Math.PI * f; const db = 20 * Math.log10(alpha / Math.hypot(1 - beta * Math.cos(om), beta * Math.sin(om))); if (i === 0) g.moveTo(xOf(f), yMag(db)); else g.lineTo(xOf(f), yMag(db)); }
    g.stroke();
    g.strokeStyle = theme === "dark" ? "#ff5232" : "#d63b1e"; g.lineWidth = 2; g.beginPath();
    for (let i = 0; i <= 160; i++) { const f = Math.pow(10, logMin + (i / 160) * (logMax - logMin)), om = 2 * Math.PI * f; const deg = -Math.atan2(beta * Math.sin(om), 1 - beta * Math.cos(om)) * (180 / Math.PI); if (i === 0) g.moveTo(xOf(f), yPh(deg)); else g.lineTo(xOf(f), yPh(deg)); }
    g.stroke();
    g.fillStyle = theme === "dark" ? "#eaf1f7" : "#0e1a26"; g.fillText("— |H(e^jω)| (dB)    — ∠H(e^jω) (°)    | f_c (-3,01 dB)", pad.l + 4, 12);
    g.fillStyle = theme === "dark" ? "#8ca0b5" : "#435568"; [0.003, 0.01, 0.03, 0.1, 0.3, 0.5].forEach((f) => g.fillText(String(f), xOf(f) - 10, h - 6));

    const sw = sv.clientWidth || 460, sh = sv.clientHeight || 150; sv.width = sw * dpr; sv.height = sh * dpr;
    const sg = sv.getContext("2d"); sg.setTransform(dpr, 0, 0, dpr, 0, 0); sg.clearRect(0, 0, sw, sh);
    const sp = { l: 38, r: 16, t: 20, b: 22 }, spw = sw - sp.l - sp.r, sph = sh - sp.t - sp.b;
    sg.strokeStyle = theme === "dark" ? "rgba(234,241,247,0.14)" : "rgba(14,26,38,0.14)";
    sg.beginPath(); sg.moveTo(sp.l, sp.t); sg.lineTo(sp.l, sp.t + sph); sg.lineTo(sw - sp.r, sp.t + sph); sg.stroke();
    sg.strokeStyle = theme === "dark" ? "#3b8bf5" : "#1e5aa8"; sg.lineWidth = 2.4; sg.beginPath();
    for (let k = 0; k <= 24; k++) { const x = sp.l + (k / 24) * spw, y = sp.t + (1 - Math.pow(beta, k)) * sph; if (k === 0) sg.moveTo(x, y); else sg.lineTo(x, y); }
    sg.stroke();
    sg.font = "10px 'JetBrains Mono', monospace"; sg.fillStyle = theme === "dark" ? "#eaf1f7" : "#0e1a26";
    sg.fillText(`Step Decay q[k] = (1−α)^k saat kanal padam (q[4] = ${fmt(q4, 4)})`, sp.l + 4, 13);
    sg.fillStyle = theme === "dark" ? "#8ca0b5" : "#435568"; [0, 6, 12, 18, 24].forEach((k) => sg.fillText(k + "m", sp.l + (k / 24) * spw - 6, sh - 6));
  }
  if ($("alphaSlider")) $("alphaSlider").oninput = drawBode;

  let activeWireIdx = 1;
  function renderWireInspector(idx) {
    activeWireIdx = idx; const bar = $("wireBar"); if (!bar) return;
    bar.innerHTML = window.JEDA_WIRE_FIELDS.map((f, i) => `<button type="button" class="wire-seg ${i === idx ? "active" : ""}" data-wire="${i}"><strong>${f.key}</strong><span>${f.bytes}</span></button>`).join("");
    $$("[data-wire]").forEach((b) => (b.onclick = () => renderWireInspector(Number(b.dataset.wire))));
    const f = window.JEDA_WIRE_FIELDS[idx];
    if ($("wireDetail")) $("wireDetail").innerHTML = `<strong style="color:var(--mint)">${f.key} (${f.bytes} · ${f.hex})</strong> — ${f[lang]}`;
  }
  $$("#figTabs button").forEach((b) => (b.onclick = () => { $$("#figTabs button").forEach((x) => x.setAttribute("aria-pressed", String(x === b))); if ($("figPreview")) $("figPreview").src = b.dataset.fig; }));

  function tickClock() {
    if (!$("liveClock")) return;
    const d = new Date(), wib = new Date(d.getTime() + (7 * 60 + d.getTimezoneOffset()) * 60000);
    $("liveClock").textContent = "WIB " + wib.toTimeString().slice(0, 8);
  }
  tickClock(); setInterval(tickClock, 1000);

  // Chance-Constrained Command Post Decision Lab (Powered by verified jeda_exp_v4_results.json!)
  let V4_CC_DATA = null;
  function renderDecisionLab() {
    const out = $("ccResult"), badge = $("ccDataBadge");
    if (!out || !V4_CC_DATA) return;
    const reg = $("ccRegime").value, uKey = $("ccUmax").value, wKey = $("ccWmax").value;
    const eps = Number($("ccEps").value), needRs = $("ccRs").value === "yes", auth = $("ccAuth").value;
    if ($("ccEpsOut")) $("ccEpsOut").textContent = eps + "%";

    if (auth === "bitmap") {
      badge.textContent = lang === "id" ? "Data Terukur · Exp 8E (24B Tanpa Prov.)" : "Measured · Exp 8E (24B No-Prov.)";
      out.className = "winner-banner";
      out.innerHTML = lang === "id"
        ? `<strong>Rekomendasi Arsitektur: Bitmap-12 Relai (24 Bita)</strong> — Salah terbuka B = 2,03%, kedaluwarsa U = 1,96% (anggaran waktu pancar identik 0,55%). <em>Konsekuensi:</em> seluruh jejak autentikasi kriptografi per pelapor (HMAC individu, versi 32-bit, dan RTC sumber) hilang sehingga hanya cocok jika posko mengizinkan agregasi tanpa audit per pos.`
        : `<strong>Architecture Recommendation: Relay Bitmap-12 (24 Bytes)</strong> — False-open B = 2.03%, stale U = 1.96% (equal 0.55% TX duty). <em>Trade-off:</em> sacrifices per-post cryptographic HMAC, 32-bit version, and source RTC provenance.`;
      return;
    }
    if (needRs && reg === "Dasar") {
      badge.textContent = lang === "id" ? "Data Terukur · Skenario KoridorRS (1.000 Benih)" : "Measured · KoridorRS (1,000 Seeds)";
      out.className = "winner-banner";
      out.innerHTML = lang === "id"
        ? `<strong>Rekomendasi Koridor RS: JEDA-PK</strong> — Menekan kesalahan status tertutup 3 koridor RS sebesar <strong>51,75%</strong> (9,76% → 4,71%; d_z = −1,618; p_Holm &lt; 0,001). <em>Konsekuensi terukur:</em> kesalahan status terbuka lokal RS naik +0,48 pp (2,85% → 3,33%; d_z = +0,353), sehingga penerapan memerlukan persetujuan atas batas risiko lokal tersebut.`
        : `<strong>Hospital Lifeline Recommendation: JEDA-PK</strong> — Cuts false-closed on 3 hospital corridors by <strong>51.75%</strong> (9.76% → 4.71%; d_z = −1.618; p_Holm &lt; 0.001). <em>Measured trade-off:</em> raises local hospital false-open by +0.48 pp (2.85% → 3.33%).`;
      return;
    }

    const pols = V4_CC_DATA[reg] && V4_CC_DATA[reg].policies;
    if (!pols) return;
    const entries = Object.entries(pols);
    const feasPt = entries.filter(([, v]) => v[uKey].wilson[0] <= eps && v[wKey].wilson[0] <= eps).sort((a, b) => a[1].B_mean - b[1].B_mean);
    const feasHi = entries.filter(([, v]) => v[uKey].wilson[2] <= eps && v[wKey].wilson[2] <= eps).sort((a, b) => a[1].B_mean - b[1].B_mean);

    badge.textContent = needRs
      ? (lang === "id" ? "Rekomendasi Bersyarat (Kombinasi RS + Degradasi Belum Diuji Terpisah)" : "Conditional (RS + Degraded Not Jointly Tested)")
      : (lang === "id" ? `Data Terukur · ${reg} (1.000 Benih · IK Wilson 95%)` : `Measured · ${reg} (1,000 Seeds · 95% Wilson CI)`);

    if (!feasPt.length) {
      out.className = "winner-banner none";
      out.innerHTML = lang === "id"
        ? `<strong>Tidak ada kebijakan dari 13 metode yang memenuhi batas seketat ini pada rezim ${reg}.</strong> Pertimbangkan melonggarkan U_max/W_max, menaikkan toleransi ε, atau beralih ke ekstensi hibrida <strong>JEDA-Bundle-2 (40 Bita)</strong> (menurunkan U ke 8,66%–9,25% dan W ke 11,13%–11,95% pada Dasar).`
        : `<strong>No policy among the 13 methods satisfies these strict constraints under ${reg}.</strong> Relax U_max/W_max, raise ε, or adopt hybrid <strong>JEDA-Bundle-2 (40B)</strong>.`;
      return;
    }
    const [bestK, bestV] = feasPt[0];
    const [ciK, ciV] = feasHi[0] || [null, null];
    const cleanName = (k) => k.replace("JEDA18", "JEDA 18").replace("BonusAsim", "Bonus Asimetris");
    const uW = bestV[uKey].wilson, wW = bestV[wKey].wilson;
    out.className = "winner-banner";
    out.innerHTML = lang === "id"
      ? `<div><strong>Pilihan Optimal (Titik Empiris): ${cleanName(bestK)}</strong> — E[B] = <strong>${fmt(bestV.B_mean)}%</strong>, E[D] = ${fmt(bestV.D_mean)}%, E[U] = ${fmt(bestV.U_mean)}%, W_P95 = ${fmt(bestV.W_p95)}%.</div>
         <div class="font-mono" style="font-size:0.76rem">Pelanggaran: P(U&gt;batas) = ${fmt(uW[0], 1)}% (IK 95%: ${fmt(uW[1], 1)}–${fmt(uW[2], 1)}%) · P(W&gt;batas) = ${fmt(wW[0], 1)}% (IK 95%: ${fmt(wW[1], 1)}–${fmt(wW[2], 1)}%). ${ciK ? `Pilihan konservatif (batas atas IK Wilson 95% ≤ ${eps}%): <strong>${cleanName(ciK)}</strong> (E[B] = ${fmt(ciV.B_mean)}%).` : `Belum ada metode yang batas atas IK 95%-nya ≤ ${eps}%.`}</div>`
      : `<div><strong>Optimal Policy (Empirical Point): ${cleanName(bestK)}</strong> — E[B] = <strong>${fmt(bestV.B_mean)}%</strong>, E[D] = ${fmt(bestV.D_mean)}%, E[U] = ${fmt(bestV.U_mean)}%, W_P95 = ${fmt(bestV.W_p95)}%.</div>
         <div class="font-mono" style="font-size:0.76rem">Violations: P(U&gt;cap) = ${fmt(uW[0], 1)}% (95% CI ${fmt(uW[1], 1)}–${fmt(uW[2], 1)}%) · P(W&gt;cap) = ${fmt(wW[0], 1)}%. ${ciK ? `Conservative (95% Wilson upper bound ≤ ${eps}%): <strong>${cleanName(ciK)}</strong> (E[B] = ${fmt(ciV.B_mean)}%).` : `No method's 95% CI upper bound ≤ ${eps}%.`}</div>`;
  }
  fetch("assets/jeda_exp_v4_results.json").then((r) => r.json()).then((d) => {
    V4_CC_DATA = d.exp8a_chance_constrained;
    renderDecisionLab();
  }).catch(() => {});
  ["ccRegime", "ccUmax", "ccWmax", "ccEps", "ccRs", "ccAuth"].forEach((id) => {
    if ($(id)) $(id).addEventListener(id === "ccEps" ? "input" : "change", renderDecisionLab);
  });

  // Boot Everything
  populateCases();
  applyTheme(theme);
  applyLang(lang);
  setDilemmaPhase(0);
  masterFrame();
})();
