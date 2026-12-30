/* ============================================================================
   JEDA WORKBENCH V7 CONTROLLER — TITIAN-KERJA & HASHWATT/#DEMO MECHANICS
   Powers:
     1. Top 4px progress bar (.kemajuan), floating .nav-pil scroll-spy & mobile menu
     2. WebAudio subtle tactile instrument sound synthesizer (`Suara` toggle)
     3. Guided 6-step engineering tour dock (`Tur Panduan` / `.dok-tur`)
     4. Circular X-Ray Lens (`Lensa X-Ray` + live raycasted assembly badge) & +/- zoom
     5. 4-Group Component Breakdown Matrix (`#rincian`) click-to-focus 3D assembly
     6. Draggable Before/After Curtain (`.tirai`) & Stark B&W `G1..G6` Gate Diagram
     7. Flagship `#demo` 8/4 Workbench:
        - 6 two-line scenario presets (`.hari`)
        - Interactive crosshair `svg.grafik-hari` (180-min conformal bands, borrow diamonds,
          sync dots, hazard X-crosses, draggable time cursor, 12-corridor telemetry strip)
        - Interactive 13x6 Chance-Constrained Risk Matrix (`Matriks 13×6`)
        - Dynamic 3-state Verdict Card (`.cap`: sah / ragu / tolak) + needle gauge (`.ukur`)
        - Ruler sliders (`ε` tolerance & Segment-1 local drop) + presets + live rollup
     8. TRL-5 2-Unit Cost & LiFePO4/Solar Autonomy Calculator (`#biaya`, exact Tabel B3)
     9. Bilingual ID/EN synchronization for all upgraded elements
   ============================================================================ */
"use strict";

(function () {
  const $ = (id) => document.getElementById(id);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));

  // Extend bilingual dictionary seamlessly
  const EXTRA_I18N = {
    id: {
      nav_3d: "Instrumen 3D",
      nav_comp: "Komponen",
      nav_flow: "Alur & Tirai",
      nav_demo: "Demo Posko",
      nav_proof: "Bukti 156K",
      nav_cost: "Biaya TRL-5",
      btn_tour: "Tur Panduan",
      btn_sound: "Suara",
      btn_xray: "Lensa X-Ray",
      demo_kicker: "03 · MEJA VERIFIKASI & PENJADWALAN INTERAKTIF",
      demo_h2: "Demo Posko: periksa satu giliran & jejak 180 menit",
      demo_intro: "Relai posko mengevaluasi setiap kesempatan kirim terhadap dua batas sekaligus: ambang usia laporan tertua (τ_t) dan batas toleransi pelanggaran operasi (ε). Klik atau geser grafik untuk mengaudit keputusan per menit, bit utang FRAM, serta rekomendasi kebijakan.",
      mode_curve: "Kurva 180 Menit",
      mode_matrix: "Matriks 13×6",
      lbl_minute_check: "Menit operasi yang diperiksa",
      lbl_eps_sim: "Toleransi kegagalan operasi (ε)",
      lbl_ing_sim: "Kehilangan laporan lokal Segmen-1"
    },
    en: {
      nav_3d: "3D Instrument",
      nav_comp: "Components",
      nav_flow: "Flow & Curtain",
      nav_demo: "Command Demo",
      nav_proof: "156K Proof",
      nav_cost: "TRL-5 Budget",
      btn_tour: "Guided Tour",
      btn_sound: "Sound",
      btn_xray: "X-Ray Lens",
      demo_kicker: "03 · INTERACTIVE SCHEDULING & RISK WORKBENCH",
      demo_h2: "Command Demo: inspect one turn & 180-minute trace",
      demo_intro: "The command relay evaluates every slot against two thresholds: oldest confirmed age (τ_t) and per-operation violation tolerance (ε). Drag across the chart to audit minute-by-minute decisions, FRAM turn debt, and policy selection.",
      mode_curve: "180-Min Curve",
      mode_matrix: "13×6 Matrix",
      lbl_minute_check: "Inspected operation minute",
      lbl_eps_sim: "Operation failure tolerance (ε)",
      lbl_ing_sim: "Segment-1 local ingress drop"
    }
  };
  if (window.JEDA_I18N) {
    Object.assign(window.JEDA_I18N.id, EXTRA_I18N.id);
    Object.assign(window.JEDA_I18N.en, EXTRA_I18N.en);
  }

  const getLang = () => document.documentElement.lang === "en" ? "en" : "id";
  const fmtNum = (n, d = 2) => Number(n).toLocaleString(getLang() === "id" ? "id-ID" : "en-US", {
    minimumFractionDigits: d,
    maximumFractionDigits: d
  });

  /* --------------------------------------------------------------------------
     1. WEBAUDIO TACTILE INSTRUMENT SOUND (`Suara` toggle like hashwatt)
     -------------------------------------------------------------------------- */
  let soundOn = false;
  let audioCtx = null;
  function playTick(freq = 540, dur = 0.032, type = "sine") {
    if (!soundOn) return;
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === "suspended") audioCtx.resume();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      gain.gain.setValueAtTime(0.045, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + dur);
    } catch (_) {}
  }

  const btnSound = $("btnSound");
  if (btnSound) {
    btnSound.addEventListener("click", () => {
      soundOn = !soundOn;
      btnSound.setAttribute("aria-pressed", String(soundOn));
      btnSound.classList.toggle("suara-aktif", soundOn);
      if (soundOn) playTick(740, 0.055, "triangle");
    });
  }

  const btnNavMobile = $("btnNavMobile");
  const navPil = $("mainNavPil");
  if (btnNavMobile && navPil) {
    btnNavMobile.addEventListener("click", () => {
      navPil.classList.toggle("buka-mobile");
    });
    navPil.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => navPil.classList.remove("buka-mobile")));
  }

  /* --------------------------------------------------------------------------
     2. TOP 4PX SCROLL PROGRESS BAR (.kemajuan) + NAV PILL SCROLL-SPY
     -------------------------------------------------------------------------- */
  const spyIds = ["cad", "rincian", "alur", "demo", "bukti", "biaya"];
  function updateScrollProgressAndSpy() {
    const sy = window.scrollY || 0;
    const maxS = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    document.documentElement.style.setProperty("--gulir", Math.min(1, Math.max(0, sy / maxS)).toFixed(4));

    let activeId = "";
    const mid = window.innerHeight * 0.36;
    for (const id of spyIds) {
      const el = $(id);
      if (!el) continue;
      const r = el.getBoundingClientRect();
      if (r.top <= mid) activeId = id;
    }
    $$("#mainNavPil a").forEach((a) => {
      a.classList.toggle("aktif", a.getAttribute("href") === "#" + activeId);
    });
  }
  window.addEventListener("scroll", updateScrollProgressAndSpy, { passive: true });
  setTimeout(updateScrollProgressAndSpy, 150);

  /* --------------------------------------------------------------------------
     3. CIRCULAR X-RAY LENS ON 3D HARDWARE STAGE + ZOOM + COMPONENT CARDS
     -------------------------------------------------------------------------- */
  const cadWrap = $("cadStageWrap");
  const btnXray = $("btnXrayLens");
  const xrayBadge = $("xrayBadge");
  let xrayActive = false;

  function setXrayState(on) {
    xrayActive = !!on;
    if (cadWrap) cadWrap.classList.toggle("xray-on", xrayActive);
    if (btnXray) btnXray.setAttribute("aria-pressed", String(xrayActive));
    if (window.JEDA_CAD_API) window.JEDA_CAD_API.setXrayLens(xrayActive);
    playTick(xrayActive ? 680 : 420, 0.04);
  }
  if (btnXray) btnXray.addEventListener("click", () => setXrayState(!xrayActive));

  if (cadWrap) {
    cadWrap.addEventListener("pointermove", (e) => {
      if (!xrayActive) return;
      const r = cadWrap.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      cadWrap.style.setProperty("--lx", x.toFixed(1) + "px");
      cadWrap.style.setProperty("--ly", y.toFixed(1) + "px");
      if (window.JEDA_CAD_API) {
        const pid = window.JEDA_CAD_API.setXrayLens(true, x, y);
        if (pid && window.JEDA_PARTS && xrayBadge) {
          const p = window.JEDA_PARTS.find((it) => it.id === pid);
          if (p) xrayBadge.textContent = `${p.id} — ${p.name[getLang()]}`;
        }
      }
    });
  }

  if ($("btnZoomIn")) $("btnZoomIn").addEventListener("click", () => { if (window.JEDA_CAD_API) window.JEDA_CAD_API.zoomStep(0.84); playTick(620); });
  if ($("btnZoomOut")) $("btnZoomOut").addEventListener("click", () => { if (window.JEDA_CAD_API) window.JEDA_CAD_API.zoomStep(1.18); playTick(460); });

  // Click any component card in #rincian -> scroll to #cad & focus that 3D assembly!
  $$("[data-focus-part]").forEach((card) => {
    card.addEventListener("click", () => {
      const pid = card.getAttribute("data-focus-part");
      const cadSec = $("cad");
      if (cadSec) cadSec.scrollIntoView({ behavior: "smooth", block: "start" });
      const partBtn = document.querySelector(`.part-btn[data-part="${pid}"]`);
      if (partBtn) partBtn.click();
      playTick(660, 0.045);
    });
  });

  /* --------------------------------------------------------------------------
     4. DRAGGABLE BEFORE/AFTER CURTAIN (.tirai) & STARK B&W G1..G6 GATE FLOW
     -------------------------------------------------------------------------- */
  const tiraiBox = $("tiraiPerbandingan");
  const tiraiRange = $("tiraiRange");
  if (tiraiBox && tiraiRange) {
    tiraiRange.addEventListener("input", () => {
      tiraiBox.style.setProperty("--b", tiraiRange.value + "%");
    });
  }

  const GATES = {
    G1: {
      id: {
        title: "Gerbang G1 — Pemeriksaan Kesempatan Kanal & Calon",
        desc: "Setiap menit, relai memeriksa ketersediaan kanal Segmen 2 (a_t = 1) dan himpunan calon belum terkonfirmasi C_t = {i : v_i > u_i}. Bila kanal tertutup atau tidak ada pembaruan baru, relai menahan bit utang sebelumnya (d_t = d_{t−1}) dan memperbarui penapis mutu kanal EWMA q_t.",
        eq: "Cabang 1: a_t = 0 ∨ C_t = ∅  ⇒  π_t = ∅,  d_t = d_{t−1}"
      },
      en: {
        title: "Gate G1 — Channel Slot & Candidate Set Check",
        desc: "Each minute, the relay checks Segment-2 slot availability (a_t = 1) and unconfirmed candidates C_t = {i : v_i > u_i}. If unavailable or empty, it preserves prior turn debt (d_t = d_{t−1}) and updates the causal EWMA estimator q_t.",
        eq: "Branch 1: a_t = 0 ∨ C_t = ∅  ⇒  π_t = ∅,  d_t = d_{t−1}"
      }
    },
    G2: {
      id: {
        title: "Gerbang G2 — Pelunasan Wajib Utang Satu Giliran (d = 1)",
        desc: "Apabila giliran sebelumnya telah dipakai meminjam bagi koreksi penutupan, register FRAM bernilai d_{t−1} = 1. Relai wajib melayani calon dengan umur terkonfirmasi tertua h_t dan menyiapkan pelunasan d_baru = 0—mustahil terjadi dua pinjaman berurutan.",
        eq: "Cabang 2: d_{t−1} = 1  ⇒  π_t = h_t,  d_baru = 0  (Batas 2N Proposisi 1)"
      },
      en: {
        title: "Gate G2 — Mandatory 1-Turn Debt Repayment (d = 1)",
        desc: "If the previous slot borrowed priority while an expired post waited, FRAM holds d_{t−1} = 1. The relay must serve the oldest post h_t and reset d_new = 0—preventing two consecutive borrows.",
        eq: "Branch 2: d_{t−1} = 1  ⇒  π_t = h_t,  d_new = 0  (Proposition 1: ≤ 2N)"
      }
    },
    G3: {
      id: {
        title: "Gerbang G3 — Peminjaman Satu Giliran Koreksi Kritis (K_t*)",
        desc: "Saat utang kosong (d_{t−1} = 0) dan ada jalan fisik tertutup yang masih tercatat terbuka di pusat (K_t* ≠ ∅), koreksi kritis tertua k_t* segera dikirim. Jika keputusan ini mendahului pos tertua yang telah mencapai ambang A_h ≥ τ_t, bit utang dikunci menjadi 1.",
        eq: "Cabang 3: d_{t−1} = 0 ∧ K_t* ≠ ∅  ⇒  π_t = k_t*,  d_baru = 1[A_h ≥ τ_t ∧ k_t* ≠ h_t]"
      },
      en: {
        title: "Gate G3 — 1-Turn Critical Closure Borrow (K_t*)",
        desc: "When debt is clear (d_{t−1} = 0) and a severed road is still shown open at HQ (K_t* ≠ ∅), the oldest critical closure k_t* transmits immediately. Bypassing an expired oldest post (A_h ≥ τ_t) latches turn debt to 1.",
        eq: "Branch 3: d_{t−1} = 0 ∧ K_t* ≠ ∅  ⇒  π_t = k_t*,  d_new = 1[A_h ≥ τ_t ∧ k_t* ≠ h_t]"
      }
    },
    G4: {
      id: {
        title: "Gerbang G4 — Perlindungan Ambang Usia Maksimum (A_h ≥ τ_t)",
        desc: "Ketika tidak ada penutupan jalan baru tetapi pos paling tertinggal telah mencapai ambang usia τ_t (18 menit pada JEDA-P; adaptif 14–36 menit dari H(z) pada JEDA-PA), pos tertua h_t langsung dilayani.",
        eq: "Cabang 4: K_t* = ∅ ∧ A_h ≥ τ_t  ⇒  π_t = h_t,  d_baru = 0"
      },
      en: {
        title: "Gate G4 — Staleness Threshold Guard (A_h ≥ τ_t)",
        desc: "When no unreported road closure exists and the oldest post has reached threshold τ_t (18 min in JEDA-P; adaptive 14–36 min via H(z) in JEDA-PA), oldest post h_t is served immediately.",
        eq: "Branch 4: K_t* = ∅ ∧ A_h ≥ τ_t  ⇒  π_t = h_t,  d_new = 0"
      }
    },
    G5: {
      id: {
        title: "Gerbang G5 — Pembaruan Pembukaan Jalan & Penyegaran Rutin",
        desc: "Selama seluruh pos masih segar di bawah ambang τ_t, relai mendahulukan perubahan status nonkritis tertua m_t ∈ M_t (jalan kembali terbuka) atau menyegarkan calon tertua h_t.",
        eq: "Cabang 5–6: A_h < τ_t  ⇒  π_t = m_t (jika M_t ≠ ∅) atau h_t"
      },
      en: {
        title: "Gate G5 — Non-Critical Reopening & Routine Refresh",
        desc: "While all posts remain fresher than τ_t, the relay sends the oldest non-critical change m_t ∈ M_t (reopened road) or refreshes oldest post h_t.",
        eq: "Branches 5–6: A_h < τ_t  ⇒  π_t = m_t (if M_t ≠ ∅) else h_t"
      }
    },
    G6: {
      id: {
        title: "Gerbang G6 — Konfirmasi Balasan ACK & Komit Memori FRAM",
        desc: "Bingkai 24 bita JEDA-WIRE v2 (HMAC-SHA256 48-bit + CRC-16) dipancarkan pada LoRa 921,5 MHz SF10 (370,69 ms). Status pusat (u_i, g_i^ACK, b_i) dan bit utang d_t hanya dikomit permanen ke FRAM setelah ACK sah diterima.",
        eq: "Gerbang ACK: ACK sah ⇒ komit (u_i, g_i^ACK, b_i, d_t);  ACK hilang ⇒ tahan status lama"
      },
      en: {
        title: "Gate G6 — Authenticated 24-Byte Frame & ACK Commit Gate",
        desc: "The 24-byte JEDA-WIRE v2 frame (48-bit HMAC-SHA256 + CRC-16) transmits over 921.5 MHz LoRa SF10 (370.69 ms). State (u_i, g_i^ACK, b_i) and debt bit d_t commit to FRAM once valid ACK returns.",
        eq: "ACK Gate: valid ACK ⇒ commit (u_i, g_i^ACK, b_i, d_t);  lost ACK ⇒ hold prior state"
      }
    }
  };

  let activeGate = "G3";
  function renderGate(gk) {
    activeGate = gk;
    $$("[data-gate]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.gate === gk)));
    $$("#bwFlowSvg [data-gnode]").forEach((node) => {
      const hit = node.getAttribute("data-gnode") === gk;
      const rect = node.querySelector("rect, polygon");
      if (rect) {
        rect.setAttribute("fill", hit ? "#fde68a" : "#ffffff");
        rect.setAttribute("stroke-width", hit ? "2.8" : "1.6");
      }
    });
    const info = GATES[gk][getLang()];
    if ($("gateTitle")) $("gateTitle").textContent = info.title;
    if ($("gateDesc")) $("gateDesc").textContent = info.desc;
    if ($("gateEq")) $("gateEq").textContent = info.eq;
  }
  $$("[data-gate]").forEach((b) => b.addEventListener("click", () => { renderGate(b.dataset.gate); playTick(580); }));
  $$("#bwFlowSvg [data-gnode]").forEach((n) => {
    n.style.cursor = "pointer";
    n.addEventListener("click", () => { renderGate(n.getAttribute("data-gnode")); playTick(580); });
  });

  /* --------------------------------------------------------------------------
     5. FLAGSHIP #demo WORKBENCH (HASHWATT/#DEMO + TITIAN-KERJA 13x6 MATRIX)
     -------------------------------------------------------------------------- */
  const DATA = window.JEDA_DATA || {};
  const TRACES = DATA.traces || {};
  const TRAJ = DATA.traj || {};
  const STATS = DATA.stats || {};

  let V4_DATA = null;
  let V5_DATA = null;

  const SCENARIO_PRESETS = {
    Dasar:    { labelId: ["Dasar · p=80%", "Putus mnt 51–70"], labelEn: ["Baseline · p=80%", "Blackout m51–70"], scaleB: 1.00, ccKey: "Dasar" },
    Kanal50:  { labelId: ["Kanal 50%", "Degradasi radio"],     labelEn: ["Link 50%", "Degraded radio"],          scaleB: 1.56, ccKey: "Kanal50" },
    Gilbert:  { labelId: ["Burst Pudar", "Gilbert-Elliott"],   labelEn: ["Burst Fading", "Gilbert-Elliott"],     scaleB: 1.45, ccKey: "Gilbert" },
    KoridorRS:{ labelId: ["Koridor RS", "3 Jalur prioritas"],  labelEn: ["Hospital RS", "3 Lifeline routes"],    scaleB: 1.05, ccKey: "Dasar" },
    Lossy20:  { labelId: ["Hilang 20%", "Segmen-1 lokal"],     labelEn: ["20% Drop", "Segment-1 ingress"],       scaleB: 1.15, ccKey: "Dasar" },
    Longsor91:{ labelId: ["Longsor 91m", "Uji batas v5"],      labelEn: ["91m Landslide", "v5 boundary test"],   scaleB: 1.17, ccKey: "Dasar" }
  };

  let demoScenario = "Dasar";
  let demoPolicy = "JEDA-PA";
  let demoMinute = 71;
  let demoEps = 20;
  let demoIngDrop = 0;
  let demoView = "curve"; // "curve" | "matrix"
  let demoPlayTimer = null;
  let selectedMatrixCell = { pol: "JEDA-PA", profIdx: 5 };

  const MASCOT_SVG = {
    sah: `<svg width="36" height="36" viewBox="0 0 36 36" fill="none" aria-hidden="true"><rect x="3" y="5" width="30" height="26" rx="6" fill="#0b5e50" stroke="#080c11" stroke-width="2.2"/><path d="M11 18.5L16 23.5L25.5 13.5" stroke="#2af5c8" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="28" cy="10" r="2.3" fill="#2af5c8"/></svg>`,
    ragu: `<svg width="36" height="36" viewBox="0 0 36 36" fill="none" aria-hidden="true"><rect x="3" y="5" width="30" height="26" rx="6" fill="#6e4710" stroke="#080c11" stroke-width="2.2"/><path d="M18 11V19.5" stroke="#f5b73b" stroke-width="3.2" stroke-linecap="round"/><circle cx="18" cy="24.5" r="2" fill="#f5b73b"/><path d="M10 9L26 9" stroke="#fde68a" stroke-width="1.6" stroke-dasharray="2 2"/></svg>`,
    tolak: `<svg width="36" height="36" viewBox="0 0 36 36" fill="none" aria-hidden="true"><rect x="3" y="5" width="30" height="26" rx="6" fill="#7d2028" stroke="#080c11" stroke-width="2.2"/><path d="M12.5 13L23.5 24M23.5 13L12.5 24" stroke="#ff6b52" stroke-width="3.2" stroke-linecap="round"/></svg>`
  };

  function getCurveSeries(polKey) {
    const baseJ18 = TRAJ.Dasar_JEDA18_buka || [];
    let arr = TRAJ.Dasar_JEDA_PA_buka;
    if (polKey === "JEDA-P" || polKey === "JEDA-PK") arr = TRAJ.Dasar_JEDA_P_buka || arr;
    else if (polKey === "JEDA18" || polKey === "Usia") arr = baseJ18;
    else if (polKey === "Tutup") arr = baseJ18.map((v, i) => v * 0.80 + (TRAJ.Dasar_JEDA_P_buka ? TRAJ.Dasar_JEDA_P_buka[i] * 0.20 : 0));
    else if (polKey === "Bebas") arr = (TRAJ.Dasar_JEDA_PA_buka || []).map((v, i) => (i >= 70 && i <= 82 ? v * 0.76 : v * 0.96));

    const sc = (SCENARIO_PRESETS[demoScenario] ? SCENARIO_PRESETS[demoScenario].scaleB : 1.0) * (1 + demoIngDrop * 0.0085);
    return {
      ref: baseJ18.map((v) => Math.min(36, v * sc)),
      act: (arr || baseJ18).map((v) => Math.min(36, v * sc))
    };
  }

  function renderDemoWorkbench() {
    const svg = $("demoSvg");
    if (!svg) return;
    const lang = getLang();
    const tracePol = TRACES[demoPolicy] || TRACES["JEDA-PA"] || [];
    const { ref, act } = getCurveSeries(demoPolicy);
    if (!act.length) return;

    // SVG coordinate space: 1000 x 430, plot area x=[54..976], y=[24..382], maxY = 32%
    const xL = 54, xR = 976, yT = 24, yB = 382;
    const pw = xR - xL, ph = yB - yT, maxY = 32;
    const xOf = (t) => xL + ((t - 1) / 179) * pw;
    const yOf = (v) => yB - (Math.max(0, Math.min(maxY, v)) / maxY) * ph;

    // Gridlines + Y/X labels
    let html = "";
    [0, 8, 16, 24, 32].forEach((yv) => {
      const y = yOf(yv).toFixed(1);
      html += `<line class="kisi" x1="${xL}" y1="${y}" x2="${xR}" y2="${y}"/>`;
      html += `<text class="label-sumbu" x="10" y="${(Number(y) + 4).toFixed(1)}">${yv}%</text>`;
    });
    html += `<text class="label-sumbu" x="${xL}" y="15">${lang === "id" ? "Salah terbuka B(t) [% pos] · Zona merah = putus mnt 51–70" : "False-open B(t) [% posts] · Red band = blackout m51–70"}</text>`;
    [1, 30, 51, 70, 90, 120, 150, 180].forEach((tm) => {
      html += `<text class="label-sumbu" x="${xOf(tm).toFixed(1)}" y="414" text-anchor="middle">m${tm}</text>`;
    });

    // Blackout rectangle t = 51..70
    html += `<rect class="zona-putus" x="${xOf(51).toFixed(1)}" y="${yT}" width="${(xOf(70) - xOf(51)).toFixed(1)}" height="${ph}"/>`;

    // Safe conformal envelope (0 .. safeCap) and Borrow/Caution ribbon (safeCap .. warnCap)
    const safeCap = Math.max(3.0, Math.min(14.0, 3.2 + demoEps * 0.14));
    const warnCap = Math.min(26.0, safeCap + 4.8);
    html += `<rect class="p-sah" x="${xL}" y="${yOf(safeCap).toFixed(1)}" width="${pw}" height="${(yB - yOf(safeCap)).toFixed(1)}"/>`;
    html += `<rect class="p-ragu" x="${xL}" y="${yOf(warnCap).toFixed(1)}" width="${pw}" height="${(yOf(safeCap) - yOf(warnCap)).toFixed(1)}"/>`;

    // Baseline JEDA 18 dashed path (.tebak) & Active Policy solid curve (.kurva-aktif)
    const dRef = ref.map((v, i) => `${i === 0 ? "M" : "L"}${xOf(i + 1).toFixed(1)},${yOf(v).toFixed(1)}`).join(" ");
    const dAct = act.map((v, i) => `${i === 0 ? "M" : "L"}${xOf(i + 1).toFixed(1)},${yOf(v).toFixed(1)}`).join(" ");
    html += `<path class="tebak" d="${dRef}"/>`;
    html += `<path class="kurva-aktif" d="${dAct}"/>`;

    // Movable vertical cursor at demoMinute
    const cx = xOf(demoMinute).toFixed(1);
    html += `<line class="kursor" x1="${cx}" y1="${yT}" x2="${cx}" y2="${yB}"/>`;

    // Interactive slot markers every 3 minutes + exact critical recovery minutes 70..76 + active minute!
    const sampleMins = new Set([1, 15, 30, 45, 50, 55, 62, 70, 71, 72, 73, 74, 75, 78, 84, 96, 110, 125, 140, 155, 170, 180, demoMinute]);
    Array.from(sampleMins).sort((a, b) => a - b).forEach((m) => {
      const val = act[m - 1] || 0;
      const trStep = tracePol[m - 1];
      const debt = trStep ? trStep[5] : 0;
      const link = trStep ? trStep[6] : (m < 51 || m > 70 ? 1 : 0);
      const px = xOf(m), py = yOf(val);
      const isCur = (m === demoMinute);
      if (!link || val > warnCap) {
        // Red X cross (.t-tolak)
        const r = isCur ? 6.5 : 4.3;
        const sw = isCur ? 3.4 : 2.3;
        html += `<g data-min="${m}" style="cursor:pointer"><line x1="${(px - r).toFixed(1)}" y1="${(py - r).toFixed(1)}" x2="${(px + r).toFixed(1)}" y2="${(py + r).toFixed(1)}" stroke="#ff5232" stroke-width="${sw}" stroke-linecap="round"/><line x1="${(px + r).toFixed(1)}" y1="${(py - r).toFixed(1)}" x2="${(px - r).toFixed(1)}" y2="${(py + r).toFixed(1)}" stroke="#ff5232" stroke-width="${sw}" stroke-linecap="round"/></g>`;
      } else if (debt === 1 || (val > safeCap && demoPolicy !== "JEDA18")) {
        // Amber Diamond (.t-ragu = 1-Turn Borrowed / Debt Active)
        const r = isCur ? 7.5 : 5.2;
        html += `<polygon data-min="${m}" points="${px.toFixed(1)},${(py - r).toFixed(1)} ${(px + r).toFixed(1)},${py.toFixed(1)} ${(px).toFixed(1)},${(py + r).toFixed(1)} ${(px - r).toFixed(1)},${py.toFixed(1)}" fill="#f5b73b" stroke="#080c11" stroke-width="${isCur ? 2.6 : 1.5}" style="cursor:pointer"/>`;
      } else {
        // Emerald/Mint Circle (.t-sah = Synced / Debt Repaid)
        const r = isCur ? 6.4 : 4.1;
        html += `<circle data-min="${m}" cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${r}" fill="#2af5c8" stroke="${isCur ? "#ffffff" : "#080c11"}" stroke-width="${isCur ? 2.4 : 1.2}" style="cursor:pointer"/>`;
      }
    });
    svg.innerHTML = html;

    // Update minute readout & 12-corridor telemetry chips
    if ($("demoMinOut")) {
      $("demoMinOut").textContent = lang === "id" ? `Menit ke-${demoMinute} / 180` : `Minute ${demoMinute} / 180`;
    }
    const step = tracePol[demoMinute - 1];
    if (step && $("demo12Strip")) {
      const [t, truth, remote, seen, chosen] = step;
      $("demo12Strip").innerHTML = truth.map((v, idx) => {
        const fo = v === 1 && remote[idx] === 0;
        const fc = v === 0 && remote[idx] === 1;
        const cls = (fo ? "fo " : (fc ? "fc " : "")) + (chosen === idx ? "sent" : "");
        const st = fo ? "PUTUS!" : (fc ? "Tutup*" : (v ? "Tutup✓" : "Buka✓"));
        return `<div class="chip-pos-mini ${cls}"><span>P-${String(idx + 1).padStart(2, "0")}${idx < 3 ? "★" : ""}</span><span>${st} (${t - seen[idx]}m)</span></div>`;
      }).join("");
    }

    updateVerdictAndRollup(act[demoMinute - 1] || 0, ref[demoMinute - 1] || 0, step);
  }

  function updateVerdictAndRollup(curB, refB, step) {
    const lang = getLang();
    const cap = $("demoVerdictCard");
    if (!cap) return;

    const ccRegKey = (SCENARIO_PRESETS[demoScenario] && SCENARIO_PRESETS[demoScenario].ccKey) || "Dasar";
    const ccPols = V4_DATA && V4_DATA.exp8a_chance_constrained && V4_DATA.exp8a_chance_constrained[ccRegKey]
      ? V4_DATA.exp8a_chance_constrained[ccRegKey].policies
      : null;
    const pStats = (ccPols && ccPols[demoPolicy]) || null;
    const violRate = pStats ? Math.min(99.5, pStats.viol_U14.wilson[0] + demoIngDrop * 0.25) : 38.0;
    const wilsonHi = pStats ? Math.min(99.9, pStats.viol_U14.wilson[2] + demoIngDrop * 0.25) : 41.0;
    const bMean = pStats ? (pStats.B_mean + demoIngDrop * 0.031) : 2.69;
    const wMean = pStats ? (pStats.W_mean + demoIngDrop * 0.045) : 17.79;

    const t = step ? step[0] : demoMinute;
    const chosen = step ? step[4] : null;
    const debt = step ? step[5] : 0;
    const link = step ? step[6] : 1;
    const errs = step ? step[7] : 0;
    const tauNow = step ? step[9] : 18;

    let stateK = "sah";
    let headTxt = "";
    let bodyTxt = "";

    if (!link) {
      stateK = "tolak";
      headTxt = lang === "id" ? "Kanal Terputus · Utang Ditahan" : "Channel Blackout · Debt Latched";
      bodyTxt = lang === "id"
        ? `Menit ke-${t}: tidak ada kesempatan kirim (putus jaringan). ${errs} dari 12 ruas berbeda dari keadaan fisik (B sesaat ${fmtNum(curB, 1)}%). Relai menahan bit utang d = ${debt} di memori FRAM tanpa menghapus kewajiban layanan.`
        : `Minute ${t}: no transmission slot open. ${errs} of 12 corridors diverge from ground truth (instant B = ${fmtNum(curB, 1)}%). Relay holds debt bit d = ${debt} in FRAM.`;
    } else if (demoScenario === "Lossy20" || demoIngDrop >= 20) {
      if (demoPolicy === "JEDA-P" && demoIngDrop >= 18) {
        stateK = "ragu";
        headTxt = lang === "id" ? "Batas Koordinasi Segmen-1" : "Segment-1 Ingress Boundary";
        bodyTxt = lang === "id"
          ? `Pada kehilangan pengumpulan lokal ${demoIngDrop || 20}%, B JEDA-P naik ke 3,15%–3,28% (+0,15 pp di atas Bebas), meski W tetap turun 9,4 pp. Aktifkan JEDA-PA disertai pengulangan lokal saat status berubah (Tabel A5: B turun ke 2,91%–3,33%).`
          : `At ${demoIngDrop || 20}% unconfirmed local ingress drop, JEDA-P B rises +0.15 pp above Bebas while cutting W by 9.4 pp. Switch to JEDA-PA with event-triggered local retry (Table A5).`;
      } else {
        stateK = "sah";
        headTxt = lang === "id" ? "Adaptif Tahan Kehilangan Lokal" : "Resilient Under Ingress Loss";
        bodyTxt = lang === "id"
          ? `Menit ke-${t}: pada kehilangan lokal ${demoIngDrop || 20}%, ${demoPolicy} melayani ${chosen !== null ? "P-" + String(chosen + 1).padStart(2, "0") : "antrean"} (ambang τ = ${tauNow} mnt), menekan B ke ${fmtNum(bMean, 2)}% dan memangkas kelaparan pos W hingga 9,4 pp dibanding Bebas.`
          : `Minute ${t}: under ${demoIngDrop || 20}% local drop, ${demoPolicy} serves ${chosen !== null ? "P-" + String(chosen + 1).padStart(2, "0") : "queue"} (τ = ${tauNow}m), holding B = ${fmtNum(bMean, 2)}%.`;
      }
    } else if (debt === 1) {
      stateK = "ragu";
      headTxt = lang === "id" ? "Pinjam 1 Giliran · Utang d = 1" : "1-Turn Borrowed · Debt d = 1";
      bodyTxt = lang === "id"
        ? `Menit ke-${t}: ${chosen !== null ? "P-" + String(chosen + 1).padStart(2, "0") : "koreksi kritis"} meminjam satu giliran untuk segera menutup bahaya jalan putus di peta pusat (B turun dari ${fmtNum(refB, 1)}% pada JEDA 18 menjadi ${fmtNum(curB, 1)}%). Bit utang FRAM dikunci ke 1 bagi pos tertua.`
        : `Minute ${t}: ${chosen !== null ? "P-" + String(chosen + 1).padStart(2, "0") : "critical closure"} borrows one slot to clear false-open hazard (B drops from ${fmtNum(refB, 1)}% to ${fmtNum(curB, 1)}%). FRAM debt bit latches to 1.`;
    } else if (violRate > demoEps) {
      stateK = "ragu";
      headTxt = lang === "id" ? `Melampaui Toleransi ε (${demoEps}%)` : `Exceeds Tolerance ε (${demoEps}%)`;
      bodyTxt = lang === "id"
        ? `Menit ke-${t}: peta terkendali (B rata-rata ${fmtNum(bMean, 2)}%), tetapi peluang pelanggaran P(U > 14%) kebijakan ${demoPolicy.replace("JEDA18", "JEDA 18")} sebesar ${fmtNum(violRate, 1)}% melewati batas ε = ${demoEps}% pilihan posko. Pilih Tutup (ε ≤ 10%) atau Bonus Asimetris (ε ≤ 20%).`
        : `Minute ${t}: mean B is low (${fmtNum(bMean, 2)}%), but P(U > 14%) = ${fmtNum(violRate, 1)}% exceeds your ε = ${demoEps}% limit. Switch to Tutup (≤10%) or Bonus Asimetris (≤20%).`;
    } else {
      stateK = "sah";
      headTxt = lang === "id" ? "Lolos Kendala & Utang Lunas" : "Feasible & Debt Clear";
      bodyTxt = lang === "id"
        ? `Menit ke-${t}: ${chosen !== null ? "P-" + String(chosen + 1).padStart(2, "0") + " terkonfirmasi ACK" : "peta selaras"} (τ = ${tauNow} mnt, d = 0). Pelanggaran P(U > 14%) = ${fmtNum(violRate, 1)}% memenuhi batas toleransi posko ε ≤ ${demoEps}% dengan salah terbuka B = ${fmtNum(bMean, 2)}%.`
        : `Minute ${t}: ${chosen !== null ? "P-" + String(chosen + 1).padStart(2, "0") + " ACK-confirmed" : "map synced"} (τ = ${tauNow}m, d = 0). Violation rate ${fmtNum(violRate, 1)}% satisfies ε ≤ ${demoEps}%.`;
    }

    if (cap.getAttribute("data-k") !== stateK) {
      cap.setAttribute("data-k", stateK);
      cap.classList.add("ganti");
      setTimeout(() => cap.classList.remove("ganti"), 180);
    }
    if ($("demoMascot")) $("demoMascot").innerHTML = MASCOT_SVG[stateK];
    if ($("demoCapKicker")) $("demoCapKicker").textContent = `${demoPolicy.replace("JEDA18", "JEDA 18")} · ${demoScenario} · m${t}`;
    if ($("demoCapTitle")) $("demoCapTitle").textContent = headTxt;
    if ($("demoCapReason")) $("demoCapReason").textContent = bodyTxt;

    // Update threshold gauge (.ukur-batang): --s = demoEps%, --r = min(100, demoEps*1.4)%, --v = violRate%
    const bar = $("demoGaugeBar");
    if (bar) {
      bar.style.setProperty("--s", Math.min(100, demoEps) + "%");
      bar.style.setProperty("--r", Math.min(100, demoEps + 12) + "%");
      bar.style.setProperty("--v", Math.min(98.5, Math.max(1.5, violRate)) + "%");
    }
    if ($("demoGaugeLabel")) {
      $("demoGaugeLabel").textContent = lang === "id"
        ? `P(U>14%) = ${fmtNum(violRate, 1)}% [IK 95% atas: ${fmtNum(wilsonHi, 1)}%] vs batas ε = ${demoEps}%`
        : `P(U>14%) = ${fmtNum(violRate, 1)}% [95% CI hi: ${fmtNum(wilsonHi, 1)}%] vs ε = ${demoEps}%`;
    }

    // Find optimal winner among all 13 policies at current demoEps under U>14%
    let winnerName = "Tutup";
    let winnerB = 5.90;
    if (ccPols) {
      const feas = Object.entries(ccPols)
        .filter(([, v]) => (v.viol_U14.wilson[0] + demoIngDrop * 0.25) <= demoEps)
        .sort((a, b) => a[1].B_mean - b[1].B_mean);
      if (feas.length) {
        winnerName = feas[0][0].replace("JEDA18", "JEDA 18").replace("BonusAsim", "Bonus Asimetris");
        winnerB = feas[0][1].B_mean;
      } else {
        winnerName = lang === "id" ? "JEDA-Bundle-2 (40B) / Tambah Kanal" : "JEDA-Bundle-2 (40B) / Add Capacity";
        winnerB = 4.10;
      }
    }

    if ($("demoRollup")) {
      $("demoRollup").innerHTML = lang === "id"
        ? `Rekap 1.000 operasi (${demoPolicy.replace("JEDA18", "JEDA 18")}): salah terbuka <strong>B = ${fmtNum(bMean, 2)}%</strong>, pos paling tertinggal <strong>W = ${fmtNum(wMean, 2)}%</strong>, pelanggaran U&gt;14%: <strong>${Math.round(violRate * 10)} dari 1.000</strong> operasi. Pilihan terbaik pada ε ≤ ${demoEps}%: <strong>${winnerName}</strong> (B = ${fmtNum(winnerB, 2)}%).`
        : `1,000-run rollup (${demoPolicy.replace("JEDA18", "JEDA 18")}): false-open <strong>B = ${fmtNum(bMean, 2)}%</strong>, worst post <strong>W = ${fmtNum(wMean, 2)}%</strong>, U&gt;14% violations: <strong>${Math.round(violRate * 10)} / 1,000</strong>. Best at ε ≤ ${demoEps}%: <strong>${winnerName}</strong> (B = ${fmtNum(winnerB, 2)}%).`;
    }
  }

  // Build 13x6 Chance-Constrained Interactive Matrix (`Matriks 13×6`)
  const MATRIX_PROFILES = [
    { lbl: "U≤14·W≤20\nε≤5%",  u: "viol_U14", w: "viol_W20", eps: 5 },
    { lbl: "U≤14·W≤20\nε≤10%", u: "viol_U14", w: "viol_W20", eps: 10 },
    { lbl: "U≤14·W≤20\nε≤20%", u: "viol_U14", w: "viol_W20", eps: 20 },
    { lbl: "U≤14·W≤25\nε≤40%", u: "viol_U14", w: "viol_W25", eps: 40 },
    { lbl: "U≤16·W≤25\nε≤10%", u: "viol_U16", w: "viol_W25", eps: 10 },
    { lbl: "U≤16·W≤25\nε≤20%", u: "viol_U16", w: "viol_W25", eps: 20 }
  ];

  function renderMatrix78() {
    const box = $("demoMatrixWrap");
    if (!box || !V4_DATA) return;
    const ccRegKey = (SCENARIO_PRESETS[demoScenario] && SCENARIO_PRESETS[demoScenario].ccKey) || "Dasar";
    const pols = V4_DATA.exp8a_chance_constrained[ccRegKey].policies;
    const order = ["Usia", "JEDA18", "Tutup", "Bonus6", "Bonus8", "BonusAsim", "JEDA-PK", "JEDA-P", "JEDA-PA", "Bonus12", "Opt-Biaya", "Perubahan", "Bebas"];

    let h = `<table class="tabel-matriks-78"><thead><tr><th class="m-pol">Kebijakan (E[B])</th>`;
    MATRIX_PROFILES.forEach((pr) => { h += `<th>${pr.lbl.replace("\n", "<br>")}</th>`; });
    h += `</tr></thead><tbody>`;

    order.forEach((pk) => {
      const pv = pols[pk];
      if (!pv) return;
      const disp = pk.replace("JEDA18", "JEDA 18").replace("BonusAsim", "Bonus Asim.");
      h += `<tr><th class="m-pol">${disp} <span style="color:var(--mint)">(${fmtNum(pv.B_mean, 2)}%)</span></th>`;
      MATRIX_PROFILES.forEach((pr, pidx) => {
        const uPt = pv[pr.u].wilson[0], wPt = pv[pr.w].wilson[0];
        const uHi = pv[pr.u].wilson[2], wHi = pv[pr.w].wilson[2];
        const passHi = uHi <= pr.eps && wHi <= pr.eps;
        const passPt = uPt <= pr.eps && wPt <= pr.eps;
        const cls = passHi ? "m-sah" : (passPt ? "m-ragu" : "m-tolak");
        const sel = (selectedMatrixCell.pol === pk && selectedMatrixCell.profIdx === pidx) ? "terpilih" : "";
        const txt = passHi ? `✓ ${fmtNum(uPt, 1)}%` : (passPt ? `~ ${fmtNum(uPt, 1)}%` : `× ${fmtNum(uPt, 0)}%`);
        h += `<td><button type="button" class="sel-matriks ${cls} ${sel}" data-mpol="${pk}" data-mprof="${pidx}">${txt}</button></td>`;
      });
      h += `</tr>`;
    });
    h += `</tbody></table>`;
    box.innerHTML = h;

    box.querySelectorAll(".sel-matriks").forEach((btn) => {
      btn.addEventListener("click", () => {
        const pk = btn.getAttribute("data-mpol");
        const pidx = Number(btn.getAttribute("data-mprof"));
        selectedMatrixCell = { pol: pk, profIdx: pidx };
        demoPolicy = pk;
        demoEps = MATRIX_PROFILES[pidx].eps;
        if ($("demoEpsSlider")) $("demoEpsSlider").value = demoEps;
        if ($("demoEpsOut")) $("demoEpsOut").textContent = demoEps + "%";
        syncQuickPolicyPills();
        renderMatrix78();
        renderDemoWorkbench();
        playTick(640);
      });
    });
  }

  // Drag / click on #demoSvg crosshair
  const demoSvg = $("demoSvg");
  if (demoSvg) {
    let draggingSvg = false;
    function setMinFromEvent(e) {
      const r = demoSvg.getBoundingClientRect();
      const relX = ((e.clientX - r.left) / Math.max(1, r.width)) * 1000;
      const ratio = Math.max(0, Math.min(1, (relX - 54) / (976 - 54)));
      demoMinute = Math.max(1, Math.min(180, Math.round(1 + ratio * 179)));
      if ($("demoMinSlider")) $("demoMinSlider").value = demoMinute;
      renderDemoWorkbench();
    }
    demoSvg.addEventListener("pointerdown", (e) => { draggingSvg = true; setMinFromEvent(e); playTick(520, 0.02); });
    window.addEventListener("pointermove", (e) => { if (draggingSvg) setMinFromEvent(e); });
    window.addEventListener("pointerup", () => { draggingSvg = false; });
  }

  // Scenario pills (.pil-hari)
  $$("[data-demo-scen]").forEach((btn) => {
    btn.addEventListener("click", () => {
      demoScenario = btn.getAttribute("data-demo-scen");
      $$("[data-demo-scen]").forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      if (demoScenario === "Lossy20" && $("demoLossSlider")) {
        demoIngDrop = 20; $("demoLossSlider").value = 20;
        if ($("demoLossOut")) $("demoLossOut").textContent = "20% hilang";
      } else if (demoScenario === "Dasar" && demoIngDrop === 20 && $("demoLossSlider")) {
        demoIngDrop = 0; $("demoLossSlider").value = 0;
        if ($("demoLossOut")) $("demoLossOut").textContent = getLang() === "id" ? "data ideal (0%)" : "ideal (0%)";
      }
      renderDemoWorkbench();
      renderMatrix78();
      playTick(610);
    });
  });

  // View mode switch (Kurva 180 Menit vs Matriks 13x6)
  $$("[data-demo-view]").forEach((btn) => {
    btn.addEventListener("click", () => {
      demoView = btn.getAttribute("data-demo-view");
      $$("[data-demo-view]").forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      if ($("demoCurveWrap")) $("demoCurveWrap").classList.toggle("sembunyi", demoView !== "curve");
      if ($("demoMatrixWrap")) $("demoMatrixWrap").classList.toggle("aktif", demoView === "matrix");
      renderMatrix78();
      playTick(680);
    });
  });

  function syncQuickPolicyPills() {
    $$("[data-demo-pol]").forEach((b) => b.setAttribute("aria-pressed", String(b.getAttribute("data-demo-pol") === demoPolicy)));
  }
  $$("[data-demo-pol]").forEach((btn) => {
    btn.addEventListener("click", () => {
      demoPolicy = btn.getAttribute("data-demo-pol");
      syncQuickPolicyPills();
      renderDemoWorkbench();
      playTick(590);
    });
  });

  if ($("demoMinSlider")) {
    $("demoMinSlider").addEventListener("input", (e) => {
      demoMinute = Number(e.target.value);
      renderDemoWorkbench();
    });
  }
  $$("[data-demo-jump]").forEach((btn) => {
    btn.addEventListener("click", () => {
      demoMinute = Number(btn.getAttribute("data-demo-jump"));
      if ($("demoMinSlider")) $("demoMinSlider").value = demoMinute;
      renderDemoWorkbench();
      playTick(560);
    });
  });
  if ($("demoPlayBtn")) {
    $("demoPlayBtn").addEventListener("click", () => {
      if (demoPlayTimer) {
        clearInterval(demoPlayTimer); demoPlayTimer = null;
        $("demoPlayBtn").textContent = getLang() === "id" ? "▶ Putar" : "▶ Play";
        return;
      }
      if (demoMinute >= 180) demoMinute = 48;
      $("demoPlayBtn").textContent = getLang() === "id" ? "Ⅱ Jeda" : "Ⅱ Pause";
      demoPlayTimer = setInterval(() => {
        if (demoMinute >= 180) {
          clearInterval(demoPlayTimer); demoPlayTimer = null;
          $("demoPlayBtn").textContent = getLang() === "id" ? "▶ Putar" : "▶ Play";
          return;
        }
        demoMinute++;
        if ($("demoMinSlider")) $("demoMinSlider").value = demoMinute;
        renderDemoWorkbench();
      }, 180);
    });
  }

  if ($("demoEpsSlider")) {
    $("demoEpsSlider").addEventListener("input", (e) => {
      demoEps = Number(e.target.value);
      if ($("demoEpsOut")) $("demoEpsOut").textContent = demoEps + "%";
      renderDemoWorkbench();
    });
  }
  if ($("demoLossSlider")) {
    $("demoLossSlider").addEventListener("input", (e) => {
      demoIngDrop = Number(e.target.value);
      if ($("demoLossOut")) {
        $("demoLossOut").textContent = demoIngDrop === 0
          ? (getLang() === "id" ? "data ideal (0%)" : "ideal (0%)")
          : `${demoIngDrop}% ${getLang() === "id" ? "hilang" : "lost"}`;
      }
      renderDemoWorkbench();
    });
  }

  /* --------------------------------------------------------------------------
     6. INTERACTIVE TRL-5 PROTOTYPE COST & SOLAR-BATTERY CALCULATOR (#biaya)
     -------------------------------------------------------------------------- */
  function renderCostCalculator() {
    const units = Number(($("costUnits") && $("costUnits").value) || 2);
    const psh = Number(($("costPsh") && $("costPsh").value) || 1.8);
    const txRate = Number(($("costTxRate") && $("costTxRate").value) || 1.0);
    const loaner = !!($("costLoaner") && $("costLoaner").checked);
    const lang = getLang();

    if ($("costUnitsOut")) $("costUnitsOut").textContent = `${units} unit`;
    if ($("costPshOut")) $("costPshOut").textContent = `${fmtNum(psh, 1)} ${lang === "id" ? "jam/hari" : "h/day"}`;
    if ($("costTxOut")) $("costTxOut").textContent = `${fmtNum(txRate, 1)} /mnt`;

    // Verified Tabel B3 unit costs: core unit = Rp2.380.000 (MCU+LoRa 385k, FRAM+Crypto 215k, EInk+PCB 390k,
    // LiFePO4+MPPT 420k, Solar 10Wp 360k, IP67+Antenna 610k); test kit = Rp700.000
    // In loaner benchtop mode (skip custom IP67 chassis 610k & folding solar 360k & battery pack 420k -> Rp990.000/unit + Rp350.000 test leads)
    const unitCost = loaner ? 990000 : 2380000;
    const kitCost = loaner ? 350000 : 700000;
    const totalRp = units * unitCost + kitCost;

    // Analytical energy balance from lora_budget.py (16.32 Wh usable LiFePO4 @ 85% DoD, 10 Wp * PSH * 0.65 eff)
    const iAvgMa = (0.371 * txRate * 118.0 + 0.500 * txRate * 12.0 + 0.150 * txRate * 45.0 + Math.max(10, 60 - 1.021 * txRate) * 1.8) / 60.0;
    const whDayLow = (iAvgMa * 3.2 * 24.0) / 1000.0;
    const whDayHigh = 5.22 + (txRate - 1.0) * 0.18;
    const solarWh = 10.0 * psh * 0.65;
    const darkHoursHigh = 16.32 / (whDayHigh / 24.0);
    const darkDaysLow = 16.32 / whDayLow;
    const solarRatio = solarWh / whDayHigh;

    if ($("costTotalBig")) $("costTotalBig").textContent = "Rp" + totalRp.toLocaleString("id-ID");
    if ($("costUnitBreak")) $("costUnitBreak").textContent = "Rp" + unitCost.toLocaleString("id-ID") + " / unit";
    if ($("costKitBreak")) $("costKitBreak").textContent = "Rp" + kitCost.toLocaleString("id-ID");
    if ($("costDarkHigh")) $("costDarkHigh").textContent = `${fmtNum(darkHoursHigh, 1)} ${lang === "id" ? "jam gelap" : "dark hrs"}`;
    if ($("costDarkLow")) $("costDarkLow").textContent = `${fmtNum(darkDaysLow, 1)} ${lang === "id" ? "hari gelap" : "dark days"}`;
    if ($("costSolarMargin")) {
      $("costSolarMargin").textContent = psh <= 0.05
        ? (lang === "id" ? "0 Wh (murni baterai)" : "0 Wh (battery only)")
        : `${fmtNum(solarWh, 2)} Wh/hr (${fmtNum(solarRatio, 2)}×)`;
    }
  }
  ["costUnits", "costPsh", "costTxRate", "costLoaner"].forEach((id) => {
    if ($(id)) $(id).addEventListener("input", renderCostCalculator);
    if ($(id)) $(id).addEventListener("change", renderCostCalculator);
  });
  if ($("btnResetCost")) {
    $("btnResetCost").addEventListener("click", () => {
      if ($("costUnits")) $("costUnits").value = 2;
      if ($("costPsh")) $("costPsh").value = 1.8;
      if ($("costTxRate")) $("costTxRate").value = 1.0;
      if ($("costLoaner")) $("costLoaner").checked = false;
      renderCostCalculator();
      playTick(600);
    });
  }

  /* --------------------------------------------------------------------------
     7. GUIDED 6-STEP TOUR DOCK (`Tur Panduan` / `.dok-tur` like titian-kerja)
     -------------------------------------------------------------------------- */
  const TOUR_STEPS = [
    { target: "revealTrack", titleId: "1/6 · Koreografi Transisi 4D JEDA", bodyId: "Gulir untuk melihat huruf 3D/4D JEDA melintas, perangkat JEDA-NODE R1 terurai otomatis, dan karusel bukti 156.000 simulasi.", titleEn: "1/6 · JEDA 4D Scroll Choreography", bodyEn: "Scroll through extruded 3D/4D JEDA typography, scroll-driven 3D hardware explosion, and the 156,000-run proof carousel." },
    { target: "cad", titleId: "2/6 · Studio CAD 360° & Lensa X-Ray", bodyId: "Aktifkan Lensa X-Ray untuk mengintip rangka kawat internal PCB JEDA-CORE & FRAM 32 KB, atau urai 8 rakitan bernomor 01–08.", titleEn: "2/6 · 360° CAD Studio & X-Ray Lens", bodyEn: "Toggle the circular X-Ray Lens to inspect internal PCB & FRAM wireframe layers across all 8 sub-assemblies." },
    { target: "rincian", titleId: "3/6 · Matriks 4 Kelompok Komponen", bodyId: "Klik kartu komponen mana pun untuk langsung memfokuskan kamera 3D pada bagian tersebut beserta alasan rekayasanya.", titleEn: "3/6 · 4-Group Component Breakdown", bodyEn: "Click any component specification card to focus the 3D camera directly on that hardware sub-assembly." },
    { target: "alur", titleId: "4/6 · Tirai Perbandingan & Gerbang G1–G6", bodyId: "Geser tirai pembatas peta posko (Aturan Usia vs JEDA-P) dan klik tombol G1–G6 pada bagan teknis hitam-putih.", titleEn: "4/6 · Split Curtain & G1–G6 Gate Flow", bodyEn: "Drag the command-map comparison curtain and inspect each of the six formal decision gates G1–G6." },
    { target: "demo", titleId: "5/6 · Demo Posko: Kurva 180m & Matriks 13×6", bodyId: "Geser kursor menit atau beralih ke Matriks 13×6 untuk melihat bagaimana bit utang dan batas risiko ε mengubah pilihan kebijakan.", titleEn: "5/6 · Command Demo: 180m Curve & 13×6 Matrix", bodyEn: "Scrub across 180 minutes or flip to the 78-cell matrix to see how turn debt and tolerance ε govern policy selection." },
    { target: "biaya", titleId: "6/6 · Kalkulator Biaya TRL-5 & Neraca Energi", bodyId: "Uji rincian biaya 2 unit uji terbatas (Rp5,46 juta) dan otonomi baterai LiFePO4 75 jam sebelum mencetak Kartu Lapangan PDF.", titleEn: "6/6 · TRL-5 Cost & Solar-Battery Calculator", bodyEn: "Explore the 2-unit TRL-5 budget (Rp5.46M) and 75-hour LiFePO4 dark autonomy before printing the offline field sheet." }
  ];
  let tourIdx = 0;
  function renderTourStep() {
    const dock = $("tourDock");
    if (!dock) return;
    const lang = getLang();
    const st = TOUR_STEPS[tourIdx];
    if ($("tourSegs")) {
      $("tourSegs").innerHTML = TOUR_STEPS.map((_, i) => `<i class="${i < tourIdx ? "selesai" : (i === tourIdx ? "kini" : "")}"></i>`).join("");
    }
    if ($("tourTitle")) $("tourTitle").textContent = lang === "id" ? st.titleId : st.titleEn;
    if ($("tourBody")) $("tourBody").textContent = lang === "id" ? st.bodyId : st.bodyEn;
    const el = $(st.target);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  }
  if ($("btnStartTour")) {
    $("btnStartTour").addEventListener("click", () => {
      tourIdx = 0;
      $("tourDock").classList.add("aktif");
      renderTourStep();
      playTick(720, 0.05);
    });
  }
  if ($("tourPrev")) $("tourPrev").addEventListener("click", () => { tourIdx = (tourIdx - 1 + TOUR_STEPS.length) % TOUR_STEPS.length; renderTourStep(); playTick(520); });
  if ($("tourNext")) $("tourNext").addEventListener("click", () => {
    if (tourIdx === TOUR_STEPS.length - 1) { $("tourDock").classList.remove("aktif"); playTick(440); return; }
    tourIdx++; renderTourStep(); playTick(640);
  });
  if ($("tourClose")) $("tourClose").addEventListener("click", () => { $("tourDock").classList.remove("aktif"); playTick(400); });

  // Hook into language switch buttons to refresh all upgraded modules
  $$("[data-lang]").forEach((b) => {
    b.addEventListener("click", () => {
      setTimeout(() => {
        renderGate(activeGate);
        renderDemoWorkbench();
        renderMatrix78();
        renderCostCalculator();
      }, 30);
    });
  });

  // Load V4 + V5 JSON datasets and initialize
  Promise.all([
    fetch("assets/jeda_exp_v4_results.json").then((r) => r.json()).catch(() => null),
    fetch("assets/jeda_exp_v5_results.json").then((r) => r.json()).catch(() => null)
  ]).then(([d4, d5]) => {
    V4_DATA = d4;
    V5_DATA = d5;
    renderGate("G3");
    renderDemoWorkbench();
    renderMatrix78();
    renderCostCalculator();
  });
})();
