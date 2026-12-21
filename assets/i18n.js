/* ============================================================================
   JEDA — BILINGUAL EDITORIAL & INSTRUMENT COPY (ID DEFAULT / EN)
   Retro-Industrial Engineering Workbench · Zero AI Cliches · Verified Data Only
   ============================================================================ */
"use strict";

window.JEDA_I18N = {
  id: {
    skip: "Loncat ke laboratorium data",
    brand_sub: "Satu Giliran",
    nav_story: "Koreografi",
    nav_dilemma: "Dilema 2 Pos",
    nav_cad: "Studio CAD 3D",
    nav_replay: "Jejak 180m",
    nav_evidence: "Bukti 156K",
    nav_bode: "Bode & Bingkai",
    nav_card: "Kartu Lapangan",
    fx_on: "Kuas: Aktif",
    fx_off: "Kuas: Mati",
    corner_foot: "Purwarupa riset komputasional TRL 4 · Tim EgoSpiking · Universitas Brawijaya · 2027",

    tate_1: "AMBANG ANALITIK τ* 18 MNT",
    tate_2: "BINGKAI BUKU UTANG 24 BYTE",
    tate_3: "156.000 SIMULASI BERPASANGAN",

    hero_kicker: "Golden Quill 2027 · Subtema Teknologi, AI & Transformasi Digital",
    hero_h1_line1: "Satu giliran untuk",
    hero_h1_line2: "mengoreksi status jalan",
    hero_h1_line3: "saat jaringan pulih.",
    hero_dek: "Ketika kanal radio posko pascabencana terbuka untuk satu paket singkat, penjadwal JEDA-P dan JEDA-PA meminjam satu giliran bagi laporan penutupan jalan—lalu mengunci pelunasan deterministik agar pos sunyi tak pernah terlantar.",
    cta_scroll: "Mulai Koreografi Gulir ↓",
    cta_lab: "Buka Meja Uji 2 Pos",
    crt_btn: "UJI POSKO",

    emblem_sub: "Satu Giliran",
    emblem_caption: "Protokol Penjadwalan Telemetri Jalan Pascabencana · JEDA-P · JEDA-PK · JEDA-PA",

    beat1_kicker: "01 · BENTURAN DI SLOT PERTAMA",
    beat1_title: "Ketika sinyal kembali, satu slot menentukan jalur penyelamatan.",
    beat1_body: "Pos Utara terakhir melapor 19 menit lalu (jalan tetap aman). Pos Selatan baru 3 menit lalu berubah menjadi jembatan putus. Antrean berbasis umur memaksa Utara maju lebih dulu—membiarkan ambulans melaju menuju jalur tertutup.",
    beat2_kicker: "02 · DELAPAN RAKITAN & BIT UTANG FRAM",
    beat2_title: "Papan JEDA-CORE v2.4 mengunci utang giliran tahan mati daya.",
    beat2_body: "Saat rakitan JEDA-NODE R1 terurai, memori non-volatil FRAM 64Kb bersama ESP32-S3 dan radio Semtech SX1262 menyimpan bit utang dan session epoch. Sekalipun listrik posko padam total, pelunasan ke pos tertua tetap terjamin dalam batas 2N slot.",
    beat3_kicker: "03 · PENAPIS H(z) & KEMANDIRIAN 75 JAM",
    beat3_title: "Adaptif terhadap pudar kanal, mandiri oleh LiFePO4 dan surya 10 Wp.",
    beat3_body: "Fungsi alih EWMA H(z) = 0,2/(1 − 0,8z⁻¹) mengendalikan ambang τ adaptif secara real-time, sementara bingkai 24-byte (ToA 370,7 ms pada LoRa AS923 SF10) dan baterai LiFePO4 6000 mAh menopang 75 jam operasi padat.",

    car_kicker: "ARSIP PENGUJIAN DETERMINISTIK · 156.000 RUN",
    car_prev: "Sebelumnya",
    car_next: "Berikutnya",

    ed_eyebrow: "Ringkasan Temuan Terverifikasi",
    ed_headline: "JEDA lahir dari ketegangan nyata antara kecepatan menutup bahaya dan keadilan kabar pos terpencil.",
    sc1_k: "GALAT SALAH TERBUKA",
    sc1_p: "Rata-rata salah terbuka JEDA-PA pada kondisi dasar (1.000 benih berpasangan).",
    sc2_k: "REDUKSI RELATIF",
    sc2_p: "Penurunan salah terbuka JEDA-PA dibanding JEDA 18 (7,38% → 2,69%; p < 0,001).",
    sc3_k: "SKALA PENGUJIAN",
    sc3_p: "13 kebijakan × 12 skenario stres × 1.000 benih plus 72.000 run sapuan ambang τ.",
    sc4_k: "AUDIT SOKET UDP V2",
    sc4_p: "Datagram 24-byte (CRC-16 + HMAC-SHA256) terverifikasi dengan nol selisih peta.",
    sc5_k: "KETAHANAN REBOOT",
    sc5_p: "Siklus mati-nyala paksa saat bit utang aktif, seluruhnya pulih utuh via FRAM/WAL.",

    sec2_pill: "Meja Uji Keputusan Dua Pos",
    sec2_h2: "Satu celah transmisi, dua tuntutan keselamatan, satu buku utang.",
    sec2_p: "Tentukan sendiri pos mana yang memakai slot pertama saat radio pulih, lalu amati tiga fase deterministik JEDA-P bekerja.",
    step1_tag: "Fase 01 · Benturan Prioritas",
    step1_h: "Dua Laporan Berebut Satu Celah",
    step1_p: "Pos Utara (P-01) berumur 19 menit dengan jalan tetap terbuka (≥ τ = 18 menit). Pos Selatan (P-02) baru berumur 3 menit, tetapi status jalannya berubah tertutup.",
    step2_tag: "Fase 02 · Peminjaman Satu Slot",
    step2_h: "Koreksi Bahaya & Penguncian Utang",
    step2_p: "JEDA-P mengizinkan P-02 mendahului P-01 untuk segera menutup bahaya salah terbuka di peta pusat. Karena P-01 sudah kedaluwarsa, bit utang di FRAM berubah menjadi 1.",
    step3_tag: "Fase 03 · Pelunasan Wajib & Batas 2N",
    step3_h: "Kewajiban Lunas Tanpa Kelaparan",
    step3_p: "Pada slot berikutnya, JEDA-P wajib melayani pos tertua sebelum menerima pinjaman baru—membuktikan Teorema 1 dengan batas tunggu maksimum 2N slot.",
    dilemma_title: "Konsol Simulasi Dua Pos",
    debt_0: "Utang Giliran: 0",
    debt_1: "Utang Aktif: Wajib Lunas",
    debt_2: "Utang Dilunasi ✓",
    north_lbl: "P-01 · Koridor Utara",
    north_st: "Tetap Terbuka (0 → 0)",
    north_age: "Umur laporan: 19 menit (≥ τ)",
    south_lbl: "P-02 · Koridor Selatan",
    south_st: "Baru Tertutup (0 → 1)",
    south_age: "Umur laporan: 3 menit (Koreksi K)",
    receiver_lbl: "Keadaan Peta Pusat",
    btn_send_n: "Kirim P-01 (Utara)",
    btn_send_s: "Kirim P-02 (Selatan · JEDA-P)",
    btn_reset_d: "Atur Ulang",
    fb_init: "Pilih pos yang harus mengirim lebih dulu pada satu slot pertama saat jaringan pulih.",
    fb_n: "Aturan Usia / JEDA 18: P-01 memperbarui kabar rutinnya, tetapi posko induk tetap mengira jalur Selatan terbuka—risiko salah terbuka berlanjut.",
    fb_s: "Aturan JEDA-P: P-02 langsung mengoreksi penutupan di pusat, sementara register utang mengunci slot berikutnya untuk melunasi P-01.",

    sec3_pill: "Inspeksi Perangkat Keras 360°",
    sec3_h2: "JEDA-NODE R1: Bedah bebas delapan rakitan secara interaktif.",
    sec3_p: "Putar 360° sesuka hati, geser pengurai rakitan 0–100%, ubah tampilan ke Rangka Kawat atau Tembus Pandang, dan klik pin bernomor 01–08 untuk memeriksa spesifikasi tekniknya.",
    tab_3d: "Model CAD 3D",
    tab_studio: "Foto Studio PBR",
    mode_studio: "Permukaan PBR",
    mode_wire: "Rangka Kawat",
    mode_xray: "Tembus Pandang",
    btn_autorot_on: "Putar 360°: Aktif",
    btn_autorot_off: "Putar 360°: Jeda",
    btn_explode_all: "Urai Penuh",
    btn_assemble: "Rakit",
    btn_reset_cam: "Sudut Awal",
    lbl_explode: "Jarak Urai",
    insp_title: "Daftar Komponen Bernomor (01–08)",
    spec_mat: "Material & IC",
    spec_mass: "Massa & Daya",
    spec_role: "Peran di JEDA-P",
    spec_mit: "Pengaman Lapangan",
    fig_cap_1: "JEDA-NODE R1 — Rakitan Utuh Studio PBR",
    fig_cap_2: "JEDA-NODE R1 — Susunan Terurai Delapan Lapis",

    sec4_pill: "Laboratorium Jejak 180 Menit",
    sec4_h2: "Dua belas ruas bereaksi menit demi menit usai pemadaman total.",
    sec4_p: "Bandingkan delapan kebijakan pada benih 100 dengan gangguan putus total menit 51–70 yang identik. Amati lonjakan pemulihan menit 71–75.",
    btn_play: "▶ Putar Jejak",
    btn_pause: "Ⅱ Jeda",

    sec5_pill: "Evaluasi 156.000 Pengujian Berpasangan",
    sec5_h2: "Batas keunggulan rasional JEDA-P, JEDA-PK, dan JEDA-PA di bidang Pareto.",
    sec5_p: "Eksplorasi 13 metode pada 12 rezim stres (termasuk pudar beruntun Gilbert-Elliott, koridor rumah sakit, dan badai churn 8%) beserta sapuan ambang analitik τ*.",
    lbl_scenario: "Rezim Pengujian (12 Skenario)",
    lbl_tol: "Batas Toleransi Kabar Tua (U)",
    th_pol: "Metode",
    th_fo: "Salah Buka (B%)",
    th_fc: "Salah Tutup (D%)",
    th_old: "Kabar Tua (U%)",
    th_worst: "Pos Tertinggal%",
    th_jain: "Indeks Jain",
    pareto_title: "Bidang Pareto: Salah Terbuka (B%) vs Kabar Tua (U%)",
    pareto_sub: "Sudut kiri-bawah paling ideal. Garis vertikal adalah batas toleransi U pilihan Anda.",
    tau_title: "Sapuan Ambang τ (6–36 Menit) & Hukum Negative-Binomial",
    tau_sub: "Garis tegak menandai prediksi analitik τ* = ⌈N/p + 1,5√(N(1−p))/p⌉ = 18 menit (N=12, p=0,80).",

    sec6_pill: "Penapis Digital Bode & Protokol 24-Byte",
    sec6_h2: "Dari fungsi alih kanal H(z) ke bingkai kawat tahan korupsi.",
    sec6_p: "Geser koefisien α untuk memantau magnitudo, fase, dan peluruhan putus kanal yang mengendalikan JEDA-PA. Klik setiap segmen bingkai JEDA-WIRE v2.",
    lbl_alpha: "Koefisien EWMA α (Acuan 0,20)",
    bode_k1: "f_c (siklus/mnt)",
    bode_k2: "Fase @ f_c (−3,01 dB)",
    bode_k3: "Tunak 90% · q(4m)=0,41",
    wire_k2: "Batas Redaman",
    wire_k3: "Reboot FRAM Utuh",
    wire_title: "Anatomi Bingkai Biner JEDA-WIRE v2 (24 Byte · Patuh Duty-Cycle 1% LoRa SF10)",
    fig_title: "Lembar Gambar Teknik Standar Publikasi",

    sec7_pill: "Kartu Keputusan Lapangan & Arsip SHA-256",
    sec7_h2: "Panduan ringkas posko dan keterbukaan penuh seluruh bukti uji.",
    sec7_p: "Cetak lembar keputusan luring di bawah untuk simulasi latihan BPBD, atau unduh seluruh berkas verifikasi deterministik beserta checksum SHA-256.",
    card_title: "LEMBAR KEPUTUSAN PENJADWALAN POSKO — PROTOKOL JEDA-P / JEDA-PA",
    card_sub: "Instrumen Acuan Luring (TRL 4) · Mematuhi Teorema Batas 2N & Pemisahan Jalur Darurat SOS",
    btn_print: "Cetak Kartu PDF",
    c_s1_t: "TAHAP 1 · PISAHKAN JALUR DARURAT NYAWA",
    c_s1_b: "Seluruh pesan ancaman jiwa/SOS melewati sakelar merah terpisah (bypass fisik) dan tidak pernah masuk antrean status jalan rutin.",
    c_s2_t: "TAHAP 2 · PERIKSA REGISTER UTANG FRAM",
    c_s2_b: "Jika bit utang = 1, slot tersedia wajib melunasi pos dengan umur konfirmasi tertua saat ini, lalu kembalikan bit utang ke 0.",
    c_s3_t: "TAHAP 3 · EVALUASI KOREKSI PENUTUPAN (K)",
    c_s3_b: "Jika utang = 0 dan terdapat ruas baru tertutup (0→1) atau koridor RS berubah (mode JEDA-PK), berikan satu giliran pinjaman.",
    c_s4_t: "TAHAP 4 · CATAT KEWAJIBAN PELUNASAN",
    c_s4_b: "Apabila peminjaman mendahului pos lain yang usianya telah melampaui ambang τ_t (18 mnt dasar atau adaptif H(z)), kunci bit utang = 1 di FRAM.",
    c_s5_t: "TAHAP 5 · VERIFIKASI BINGKAI 24-BYTE",
    c_s5_b: "Posko induk hanya memperbarui peta jika CRC-16 sah, tag HMAC-SHA256 cocok, dan pasangan (epoch, ver) lebih baru dari catatan terakhir.",

    v1_tag: "Data · 156.000 Run",
    v1_h: "Ringkasan Statistik & IK 95%",
    v1_p: "Agregat 13 kebijakan × 12 skenario × 1.000 benih berpasangan lengkap dengan uji Wilcoxon dan Indeks Jain.",
    v2_tag: "Protokol · 43.381 Datagram",
    v2_h: "Audit UDP v2, LoRa & Daya",
    v2_p: "Log integritas bingkai 24-byte (CRC-16, HMAC, 25/25 reboot FRAM), ToA SX1262, dan neraca surya.",
    v3_tag: "Integritas · SHA-256",
    v3_h: "Manifes Hash & Batas TRL 4",
    v3_p: "Daftar sidik jari SHA-256 seluruh keluaran riset. Validasi lapangan bersama BPBD tetap diperlukan sebelum operasi nyata.",

    footer_col1: "Navigasi",
    footer_col2: "Bukti Komputasional",
    footer_col3: "Identitas Karya",
    footer_note: "Instrumen penelitian komputasional dan purwarupa perangkat lunak/keras konseptual (TRL 4) oleh Tim EgoSpiking Universitas Brawijaya untuk GOLDEN QUILL 2027. Seluruh 156.000 pengujian, 43.381 datagram UDP v2, dan model CAD 3D direproduksi secara deterministik.",
    footer_subtheme: "Subtema 1: Teknologi, AI & Transformasi Digital",
    back_top: "Kembali ke Puncak ↑"
  },
  en: {
    skip: "Jump to data workbench",
    brand_sub: "One Turn",
    nav_story: "Story",
    nav_dilemma: "2-Post Lab",
    nav_cad: "3D CAD",
    nav_replay: "180m Trace",
    nav_evidence: "156K Proof",
    nav_bode: "Bode & Wire",
    nav_card: "Field Card",
    fx_on: "Brush: On",
    fx_off: "Brush: Off",
    corner_foot: "TRL 4 computational engineering prototype · Team EgoSpiking · Universitas Brawijaya · 2027",

    tate_1: "ANALYTICAL THRESHOLD τ* 18 MIN",
    tate_2: "24-BYTE DEBT-SAFE WIRE FRAME",
    tate_3: "156,000 PAIRED SIMULATIONS",

    hero_kicker: "Golden Quill 2027 · Technology, AI & Digital Transformation",
    hero_h1_line1: "One borrowed turn",
    hero_h1_line2: "to correct road closures",
    hero_h1_line3: "when links recover.",
    hero_dek: "When a post-disaster radio channel reopens for a single packet slot, JEDA-P and JEDA-PA grant road-closure alerts one borrowed turn—then latch deterministic repayment so silent remote posts never starve.",
    cta_scroll: "Start Scroll Choreography ↓",
    cta_lab: "Open 2-Post Bench",
    crt_btn: "TEST LINK",

    emblem_sub: "One Turn",
    emblem_caption: "Post-Disaster Road Telemetry Scheduling Protocol · JEDA-P · JEDA-PK · JEDA-PA",

    beat1_kicker: "01 · CONTENTION ON THE FIRST SLOT",
    beat1_title: "When the radio reconnects, one slot decides rescue safety.",
    beat1_body: "North Post checked in 19 minutes ago (road still open). South Post collapsed just 3 minutes ago. Strict age-first queuing sends North first—leaving headquarters routing ambulances toward a broken bridge.",
    beat2_kicker: "02 · EIGHT ASSEMBLIES & FRAM DEBT BIT",
    beat2_title: "JEDA-CORE v2.4 latches turn debt against sudden blackouts.",
    beat2_body: "Exploding JEDA-NODE R1 reveals the 64Kb non-volatile FRAM alongside ESP32-S3 and Semtech SX1262 LoRa. Even across total power loss, the debt bit and session epoch survive—proving a 2N-slot starvation upper bound.",
    beat3_kicker: "03 · H(z) FILTER & 75-HOUR AUTONOMY",
    beat3_title: "Adaptive to channel fading, sustained by LiFePO4 and 10 Wp solar.",
    beat3_body: "The EWMA transfer function H(z) = 0.2/(1 − 0.8z⁻¹) adapts τ dynamically while 24-byte frames (370.7 ms ToA on LoRa AS923 SF10) and a 6000 mAh LiFePO4 pack deliver 75 hours of heavy-load dark autonomy.",

    car_kicker: "DETERMINISTIC PROOF ARCHIVE · 156,000 RUNS",
    car_prev: "Prev",
    car_next: "Next",

    ed_eyebrow: "Verified Experimental Findings",
    ed_headline: "JEDA emerges from the real tension between closing fatal map errors fast and keeping remote posts heard.",
    sc1_k: "FALSE-OPEN RATE",
    sc1_p: "Baseline JEDA-PA false-open rate across 1,000 paired seeds.",
    sc2_k: "RELATIVE REDUCTION",
    sc2_p: "False-open reduction of JEDA-PA over JEDA 18 (7.38% → 2.69%; p < 0.001).",
    sc3_k: "SIMULATION SCALE",
    sc3_p: "13 policies × 12 stress scenarios × 1,000 seeds plus 72,000 τ-sweep runs.",
    sc4_k: "UDP V2 AUDIT",
    sc4_p: "24-byte frames (CRC-16 + HMAC-SHA256) verified with zero map discrepancies.",
    sc5_k: "REBOOT SURVIVAL",
    sc5_p: "Forced power-loss cycles with active debt bit, 100% preserved via FRAM/WAL.",

    sec2_pill: "Interactive Two-Post Bench",
    sec2_h2: "One recovered slot, two competing duties, one auditable debt.",
    sec2_p: "Choose which field post claims the first recovered slot, then trace JEDA-P's three deterministic phases.",
    step1_tag: "Phase 01 · Priority Collision",
    step1_h: "Two Reports Compete for One Slot",
    step1_p: "North Post (P-01) is 19 minutes old and remains open (≥ τ = 18 min). South Post (P-02) is 3 minutes old, yet its road physically closed.",
    step2_tag: "Phase 02 · Single-Slot Borrow",
    step2_h: "Hazard Correction & Debt Latch",
    step2_p: "JEDA-P lets P-02 preempt P-01 to eliminate false-open dispatch risk immediately. Because expired P-01 was bypassed, the FRAM debt bit latches to 1.",
    step3_tag: "Phase 03 · Mandatory Payback & 2N Bound",
    step3_h: "Guaranteed Repayment Without Starvation",
    step3_p: "On the next available slot, JEDA-P must serve the oldest post before allowing another borrow—proving Theorem 1's 2N-slot bound.",
    dilemma_title: "Two-Post Decision Console",
    debt_0: "Turn Debt: 0",
    debt_1: "Debt Active: Repay Next",
    debt_2: "Debt Repaid ✓",
    north_lbl: "P-01 · North Corridor",
    north_st: "Remains Open (0 → 0)",
    north_age: "Confirmed age: 19 min (≥ τ)",
    south_lbl: "P-02 · South Corridor",
    south_st: "Newly Closed (0 → 1)",
    south_age: "Confirmed age: 3 min (Closure K)",
    receiver_lbl: "Command Map State",
    btn_send_n: "Send P-01 (North)",
    btn_send_s: "Send P-02 (South · JEDA-P)",
    btn_reset_d: "Reset",
    fb_init: "Select which post should claim the first packet slot upon channel recovery.",
    fb_n: "Age / JEDA 18 rule: P-01 refreshes routine status while HQ still assumes South is open—false-open danger persists.",
    fb_s: "JEDA-P rule: P-02 closes the hazard on the map immediately while locking the next slot to repay P-01.",

    sec3_pill: "360° Free-Orbit CAD Inspection",
    sec3_h2: "JEDA-NODE R1: Interactive 360° dissection of all eight assemblies.",
    sec3_p: "Orbit freely in 360°, slide explosion span 0–100%, switch PBR / Wireframe / X-Ray modes, and click pins 01–08 to inspect specs.",
    tab_3d: "3D CAD Model",
    tab_studio: "Studio PBR Renders",
    mode_studio: "PBR Surface",
    mode_wire: "Wireframe",
    mode_xray: "X-Ray",
    btn_autorot_on: "Auto-360°: On",
    btn_autorot_off: "Auto-360°: Paused",
    btn_explode_all: "Explode All",
    btn_assemble: "Assemble",
    btn_reset_cam: "Reset View",
    lbl_explode: "Explode Span",
    insp_title: "Numbered Sub-Assemblies (01–08)",
    spec_mat: "Material & IC",
    spec_mass: "Mass & Power",
    spec_role: "Role in JEDA-P",
    spec_mit: "Field Safeguard",
    fig_cap_1: "JEDA-NODE R1 — Assembled Studio PBR View",
    fig_cap_2: "JEDA-NODE R1 — Eight-Layer Exploded Stack",

    sec4_pill: "180-Minute Live Replay Lab",
    sec4_h2: "Twelve corridors reacting minute by minute after total blackout.",
    sec4_p: "Compare eight scheduling policies on seed 100 across an identical 20-minute blackout (min 51–70). Watch slots 71–75.",
    btn_play: "▶ Play Trace",
    btn_pause: "Ⅱ Pause",

    sec5_pill: "156,000 Paired-Seed Evidence",
    sec5_h2: "Where JEDA-P, JEDA-PK, and JEDA-PA dominate the Pareto frontier.",
    sec5_p: "Audit 13 policies across 12 stress regimes (Gilbert-Elliott burst fading, hospital lifelines, 8% aftershock storms) and analytical τ* sweeps.",
    lbl_scenario: "Stress Regime (12 Scenarios)",
    lbl_tol: "Stale-Report Budget (U)",
    th_pol: "Policy",
    th_fo: "False-Open (B%)",
    th_fc: "False-Closed (D%)",
    th_old: "Stale ≥18m (U%)",
    th_worst: "Worst-Node%",
    th_jain: "Jain Index",
    pareto_title: "Pareto Plane: False-Open (B%) vs Stale Information (U%)",
    pareto_sub: "Lower-left is optimal. Vertical dashed line shows your active staleness budget.",
    tau_title: "Threshold τ Sweep (6–36 min) & Negative-Binomial Law",
    tau_sub: "Vertical line marks analytical renewal prediction τ* = ⌈N/p + 1.5√(N(1−p))/p⌉ = 18 min (N=12, p=0.80).",

    sec6_pill: "Bode Digital Filter & 24-Byte Wire",
    sec6_h2: "From channel transfer function H(z) to a tamper-checked wire frame.",
    sec6_p: "Adjust EWMA α to inspect attenuation, phase lag, and step decay driving JEDA-PA. Click each JEDA-WIRE v2 frame segment.",
    lbl_alpha: "EWMA Filter Coefficient α (Default 0.20)",
    bode_k1: "f_c (cycles/min)",
    bode_k2: "Phase @ f_c (−3.01 dB)",
    bode_k3: "90% Settling · q(4m)=0.41",
    wire_k2: "Max Link Margin",
    wire_k3: "FRAM Reboot OK",
    wire_title: "JEDA-WIRE v2 Binary Packet Anatomy (24 Bytes · LoRa SF10 1% Duty-Cycle Safe)",
    fig_title: "Publication-Grade Engineering Plates",

    sec7_pill: "Field Protocol Card & SHA-256 Vault",
    sec7_h2: "Printable post checklist and open cryptographic reproducibility.",
    sec7_p: "Print the offline decision sheet below for disaster agency drills, or download every verified dataset and SHA-256 digest.",
    card_title: "POST SCHEDULING DECISION SHEET — JEDA-P / JEDA-PA PROTOCOL",
    card_sub: "Offline Reference Instrument (TRL 4) · Enforces 2N Starvation Bound & Hardwired SOS Bypass",
    btn_print: "Print PDF Sheet",
    c_s1_t: "STEP 1 · ISOLATE LIFE-SAFETY SOS LANE",
    c_s1_b: "Life-safety SOS alerts use the physical flip-guarded red switch and never enter routine road-status queuing.",
    c_s2_t: "STEP 2 · CHECK NON-VOLATILE FRAM DEBT BIT",
    c_s2_b: "If debt = 1, the available slot must repay the oldest pending post immediately, then reset debt to 0.",
    c_s3_t: "STEP 3 · CHECK CLOSURE OVERRIDE SET (K)",
    c_s3_b: "If debt = 0 and any road newly closed (0→1) or a hospital corridor flipped (JEDA-PK), grant one borrowed turn.",
    c_s4_t: "STEP 4 · LATCH MANDATORY REPAYMENT",
    c_s4_b: "Whenever borrowing bypasses a post aged ≥ τ_t (18 min fixed or H(z)-adaptive), latch debt = 1 into FRAM.",
    c_s5_t: "STEP 5 · VERIFY 24-BYTE WIRE INTEGRITY",
    c_s5_b: "Headquarters updates the map only if CRC-16 passes, HMAC-SHA256 matches, and (epoch, ver) is strictly newer.",

    v1_tag: "Dataset · 156,000 Runs",
    v1_h: "Statistical Summary & 95% CI",
    v1_p: "Aggregated results across 13 policies × 12 scenarios × 1,000 paired seeds with Wilcoxon tests and Jain fairness.",
    v2_tag: "Protocol · 43,381 Datagrams",
    v2_h: "UDP v2 Audit, LoRa & Power",
    v2_p: "24-byte wire verification logs (CRC-16, HMAC, 25/25 FRAM reboots), SX1262 Time-on-Air, and solar autonomy.",
    v3_tag: "Integrity · SHA-256",
    v3_h: "Hash Manifest & TRL 4 Scope",
    v3_p: "Complete SHA-256 checksums for all artifacts. Live disaster agency field trials remain required before deployment.",

    footer_col1: "Navigation",
    footer_col2: "Computational Proof",
    footer_col3: "Project Identity",
    footer_note: "Computational research instrument and conceptual hardware/software prototype (TRL 4) by Team EgoSpiking, Universitas Brawijaya for GOLDEN QUILL 2027. All 156,000 simulations, 43,381 UDP v2 datagrams, and 3D CAD assemblies are deterministically reproducible.",
    footer_subtheme: "Subtheme 1: Technology, AI & Digital Transformation",
    back_top: "Back to Top ↑"
  }
};

/* 9 Verified Evidence Cards for the 3D Perspective Carousel in #revealTrack */
window.JEDA_CAROUSEL = [
  {
    code: "BUKTI 01", tag: { id: "KONDISI DASAR", en: "BASELINE" },
    metric: "2,69%", color: "cyan",
    title: { id: "Salah Terbuka JEDA-PA Terendah Layak", en: "Lowest Feasible False-Open (JEDA-PA)" },
    body: {
      id: "Pada N = 12 ruas dan peluang kanal 80%, JEDA-PA menekan salah terbuka dari 7,38% (JEDA 18) menjadi 2,69% sambil menahan kabar tua di bawah batas 14%.",
      en: "At N = 12 corridors and 80% link availability, JEDA-PA cuts false-open error from 7.38% (JEDA 18) down to 2.69% while keeping staleness under 14%."
    },
    footL: "JEDA-PA · N=12", footR: "U = 13,90% · J = 0,9990"
  },
  {
    code: "BUKTI 02", tag: { id: "REDUKSI BAHAYA", en: "RISK DROP" },
    metric: "−63,5%", color: "amber",
    title: { id: "Pemangkasan Galat Kritis vs JEDA 18", en: "Critical Hazard Drop vs JEDA 18" },
    body: {
      id: "Pemulihan 5 menit usai putus total (menit 75): salah terbuka JEDA 18 masih tertahan di 16,12%, sedangkan JEDA-PA turun tajam ke 4,55% (p < 0,001).",
      en: "Five minutes after total blackout recovery (t = 75): JEDA 18 remains stuck at 16.12% false-open, whereas JEDA-PA plunges to 4.55% (p < 0.001)."
    },
    footL: "WILCOXON p < 0,001", footR: "t=75: 16,12% → 4,55%"
  },
  {
    code: "BUKTI 03", tag: { id: "TEOREMA 1", en: "THEOREM 1" },
    metric: "≤ 2N Slot", color: "cobalt",
    title: { id: "Jaminan Deterministik Bebas Kelaparan", en: "Deterministic Starvation Upper Bound" },
    body: {
      id: "Satu bit utang membatasi laju peminjaman ≤ 50% slot tersedia. Setiap pos terpencil pasti terlayani maksimum dalam 2N = 24 slot, memotong pos tertinggal −10,58 pp dibanding Bebas.",
      en: "A single debt bit caps borrowing at ≤ 50% of slots. Every remote post is guaranteed service within 2N = 24 slots, cutting worst-node lag by −10.58 pp vs Free."
    },
    footL: "BUKTI FORMAL", footR: "Laju Pinjam ≤ 50%"
  },
  {
    code: "BUKTI 04", tag: { id: "DERIVASI τ*", en: "TAU LAW" },
    metric: "τ* = 18 m", color: "cyan",
    title: { id: "Hukum Negative-Binomial Ambang 18 Menit", en: "Negative-Binomial Renewal Law (18 Min)" },
    body: {
      id: "Bukan angka tebakan: rumus τ*(N,p) = ⌈N/p + 1,5√(N(1−p))/p⌉ menghasilkan tepat 18 menit (dasar), 32 menit (kanal 50%), dan 35 menit (24 ruas)—cocok dengan sapuan 72.000 run.",
      en: "Not arbitrary: τ*(N,p) = ⌈N/p + 1.5√(N(1−p))/p⌉ predicts 18 min (baseline), 32 min (50% link), and 35 min (24 roads)—validated across 72,000 sweep runs."
    },
    footL: "SAPUAN 72.000 RUN", footR: "τ* = 18 / 32 / 35 mnt"
  },
  {
    code: "BUKTI 05", tag: { id: "KORIDOR RS", en: "HOSPITAL" },
    metric: "−51,7%", color: "vermilion",
    title: { id: "JEDA-PK Lindungi Jalur Ambulans Rumah Sakit", en: "JEDA-PK Protects Hospital Lifelines" },
    body: {
      id: "Dengan menandai 3 koridor vital rumah sakit (bit r_i = 1), salah tertutup pada jalur ambulans anjlok dari 9,76% (JEDA-P) ke 4,71% dengan kompromi salah buka hanya +0,17 pp.",
      en: "Flagging 3 hospital lifelines (r_i = 1) slashes ambulance-corridor false-closed lag from 9.76% to 4.71% with only a +0.17 pp false-open trade-off."
    },
    footL: "SKENARIO KORIDOR RS", footR: "9,76% → 4,71% (−5,05 pp)"
  },
  {
    code: "BUKTI 06", tag: { id: "STRES KANAL", en: "STRESS TEST" },
    metric: "8 / 12", color: "amber",
    title: { id: "JEDA-PA Mengungguli Metode Bebas Saat Stres", en: "JEDA-PA Outperforms Free Under Stress" },
    body: {
      id: "Pada 8 dari 12 rezim berat (Kanal 50%, ACK Hilang 20%, Burst Gilbert-Elliott, 24 Ruas, Badai 8%), JEDA-PA lebih rendah salah bukanya dibanding Bebas sekaligus jauh lebih adil.",
      en: "Across 8 of 12 harsh regimes (50% link, 20% ACK loss, Gilbert-Elliott burst, 24 roads, 8% churn), JEDA-PA beats Free on false-open AND fairness."
    },
    footL: "12 REZIM GANGGUAN", footR: "24 Ruas: 2,92% vs 7,27%"
  },
  {
    code: "BUKTI 07", tag: { id: "BODE H(z)", en: "BODE H(z)" },
    metric: "−38,94°", color: "cobalt",
    title: { id: "Penapis EWMA Stabil BIBO Terkopel JEDA-PA", en: "BIBO-Stable EWMA Coupled to JEDA-PA" },
    body: {
      id: "Kutub tunggal z = 0,80 (α = 0,20) memberi f_c = 0,0357 siklus/mnt (−3,01 dB), menahan derau sesaat (varians 11,1%) dan mendeteksi putus total q(4m) = 0,41.",
      en: "Single pole z = 0.80 (α = 0.20) yields f_c = 0.0357 cpm (−3.01 dB), suppressing transient noise (11.1% variance) while catching blackouts at q(4m) = 0.41."
    },
    footL: "SCIPY FREQZ", footR: "f_c = 0,0357 cpm"
  },
  {
    code: "BUKTI 08", tag: { id: "UDP V2", en: "UDP V2" },
    metric: "43.381", color: "cyan",
    title: { id: "Verifikasi Bingkai 24-Byte & 25/25 Reboot", en: "24-Byte Wire Audit & 25/25 Reboots" },
    body: {
      id: "Uji soket lokal menolak 2.552 paket korup CRC-16, mengkarantina 2.552 paket palsu HMAC-SHA256, menjaga utang lewat 25/25 reboot FRAM/WAL, dan mencatat 0 selisih.",
      en: "Localhost harness rejected 2,552 CRC-corrupted frames, quarantined 2,552 forged HMAC frames, survived 25/25 WAL/FRAM reboots with 0 discrepancies."
    },
    footL: "JEDA-WIRE V2 (24B)", footR: "RTT 246 µs · 0 Galat"
  },
  {
    code: "BUKTI 09", tag: { id: "PERANGKAT", en: "HARDWARE" },
    metric: "75 Jam", color: "vermilion",
    title: { id: "LoRa AS923 SF10 & Otonomi LiFePO4 + Surya", en: "AS923 LoRa SF10 & LiFePO4 Solar Power" },
    body: {
      id: "Muatan 24-byte hanya memakai 370,7 ms Time-on-Air (< 0,62% siklus kerja), margin lintasan 161 dB, otonomi gelap 75 jam, dan surplus surya 2,24× saat cuaca mendung.",
      en: "24-byte payload takes 370.7 ms Time-on-Air (< 0.62% duty cycle), 161 dB path margin, 75 h dark autonomy, and 2.24× overcast solar surplus."
    },
    footL: "JEDA-NODE R1 IP67", footR: "ToA 370,7 ms · 161 dB"
  }
];

window.JEDA_PARTS = [
  {
    id: "01",
    name: { id: "Antena Whip LoRa AS923 & Konektor SMA", en: "AS923 LoRa Whip Antenna & SMA Bulkhead" },
    desc: {
      id: "Antena omnidirectional fiberglass 5 dBi pita 920–923 MHz (AS923 Indonesia) dengan konektor SMA kuningan beralur dan proteksi surja petir, memberi margin 161 dB pada SF10.",
      en: "5 dBi fiberglass omnidirectional whip tuned for 920–923 MHz (Indonesia AS923) with knurled brass SMA bulkhead and surge arrestor, delivering 161 dB link margin at SF10."
    },
    mat: { id: "Fiberglass FRP · Kuningan SMA", en: "FRP Fiberglass · Brass SMA" },
    mass: { id: "65 g · Penguatan +5 dBi", en: "65 g · +5 dBi Gain" },
    role: { id: "Memancarkan bingkai 24B (ToA 370,7 ms)", en: "Radiates 24B frames (370.7 ms ToA)" },
    mit: { id: "Ulir tahan getaran & segel cuaca", en: "Threaded lock & O-ring weather seal" }
  },
  {
    id: "02",
    name: { id: "Penutup Atas IP67, Layar E-Ink & Segel Silikon", en: "IP67 Top Bezel, E-Ink Window & Gasket" },
    desc: {
      id: "Tutup polikarbonat-aluminium berusuk dengan layar E-Ink 2,7 inci terbaca di bawah terik matahari—menampilkan kondisi kanal aktual berdampingan tren EWMA q_t dan bit utang.",
      en: "Ribbed polycarbonate-aluminum bezel housing a sunlight-readable 2.7-inch E-Ink window displaying live link status, EWMA trend q_t, and turn-debt flag."
    },
    mat: { id: "PC-ABS · Silikon Vermilion IP67", en: "PC-ABS · Vermilion Silicone IP67" },
    mass: { id: "145 g · 0 mW statis", en: "145 g · 0 mW static hold" },
    role: { id: "Audit visual antrean & status utang", en: "Operator visual audit of queue & debt" },
    mit: { id: "Paking O-ring tekan 4 baut hex M4", en: "4-bolt M4 compressed silicone gasket" }
  },
  {
    id: "03",
    name: { id: "Pelat Sakelar Pelindung Ganda & Jalur SOS", en: "Dual-Guard Control Plate & SOS Bypass" },
    desc: {
      id: "Memisahkan fisik sakelar rutin TUTUP/BUKA (berpagar baja) dari tombol merah darurat bertutup engsel, memastikan sinyal bahaya nyawa tidak pernah tertahan antrean rutin.",
      en: "Mechanically isolates routine OPEN/CLOSED guarded toggle from flip-covered SOS bypass switch so life-safety alerts never enter routine queues."
    },
    mat: { id: "Baja 304 · Sakelar IP67", en: "304 Stainless · IP67 Switch" },
    mass: { id: "90 g · Cincin LED Fosfor", en: "90 g · Phosphor ACK Halo" },
    role: { id: "Input status jalan & pintas SOS", en: "Corridor input & hardwired SOS lane" },
    mit: { id: "Pelindung engsel cegah salah tekan", en: "Flip cover prevents accidental press" }
  },
  {
    id: "04",
    name: { id: "Papan Utama JEDA-CORE v2.4 (ESP32-S3, SX1262 & FRAM)", en: "JEDA-CORE v2.4 PCB (ESP32-S3, SX1262 & FRAM)" },
    desc: {
      id: "Papan FR-4 lapis emas ENIG berisi ESP32-S3, radio Semtech SX1262 berpelindung EMI, memori FRAM 64Kb non-volatil (menyimpan bit utang & epoch tahan mati listrik), kripto ATECC608B, dan RTC DS3231.",
      en: "ENIG gold FR-4 board unifying ESP32-S3, shielded Semtech SX1262 LoRa, 64Kb non-volatile FRAM persisting debt & epoch across brownouts, ATECC608B HMAC, and DS3231 RTC."
    },
    mat: { id: "FR-4 ENIG · ESP32-S3 & SX1262", en: "FR-4 ENIG · ESP32-S3 & SX1262" },
    mass: { id: "58 g · Rerata 8,7 mW (LP)", en: "58 g · 8.7 mW avg low-power" },
    role: { id: "Eksekusi JEDA-P/PA, H(z) & HMAC", en: "Runs JEDA-P/PA, H(z) filter & HMAC" },
    mit: { id: "FRAM 10^14 siklus tulis anti lupa utang", en: "FRAM 10^14 endurance across reboots" }
  },
  {
    id: "05",
    name: { id: "Rangka Tengah Aluminium CNC & Perisai EMI", en: "CNC Aluminum Mid-Frame & EMI Spreader" },
    desc: {
      id: "Dek struktural aluminium 6061-T6 hasil permesinan CNC dengan empat standoff kuningan untuk menyebarkan panas TX 20 dBm, meredam EMI, dan menjaga kekakuan bodi.",
      en: "CNC-milled 6061-T6 aluminum structural deck with brass standoffs spreading 20 dBm RF heat, shielding EMI noise, and absorbing field shock."
    },
    mat: { id: "Aluminium 6061-T6 Anodisasi", en: "Anodized 6061-T6 Aluminum" },
    mass: { id: "130 g · Termal pasif", en: "130 g · Passive thermal" },
    role: { id: "Stabilitas osilator TCXO & RF", en: "Stabilizes TCXO clock & RF front-end" },
    mit: { id: "Peredam elastomer pada 4 sudut", en: "Elastomer shock mounts at 4 posts" }
  },
  {
    id: "06",
    name: { id: "Baterai LiFePO4 6000 mAh & Pengendali MPPT", en: "LiFePO4 6000 mAh Battery & MPPT Board" },
    desc: {
      id: "Sel LiFePO4 3,2 V 6000 mAh (16,32 Wh efektif 85% DoD) stabil suhu tropis dengan pengendali pengisian surya MPPT. Menopang 75 jam beban tinggi atau >78 hari mode hemat.",
      en: "Tropically stable 3.2V 6000 mAh LiFePO4 cells (16.32 Wh usable @ 85% DoD) paired with solar MPPT charger for 75 h heavy load or >78 days standby."
    },
    mat: { id: "Sel LiFePO4 32700 · MPPT", en: "LiFePO4 32700 · MPPT PCB" },
    mass: { id: "290 g · 16,32 Wh bersih", en: "290 g · 16.32 Wh usable" },
    role: { id: "Menopang posko saat listrik padam", en: "Powers node during multi-day blackouts" },
    mit: { id: "Kimia bebas pelarian termal + BMS", en: "Non-flammable chemistry + BMS guard" }
  },
  {
    id: "07",
    name: { id: "Cangkang Bawah IP67 & Port Aviasi GX16", en: "IP67 Bottom Chassis & GX16 Aviation Port" },
    desc: {
      id: "Bak pelindung bawah berusuk penguat dengan kuping pengikat tiang posko serta konektor logam kedap air GX16 untuk masukan panel surya atau aki kendaraan 12 V.",
      en: "Structurally ribbed lower housing with pole-mount lugs and sealed metallic GX16 aviation port for solar wing or 12V vehicle battery feed."
    },
    mat: { id: "Polikarbonat GF20 · GX16", en: "Glass-Filled PC · IP68 GX16" },
    mass: { id: "210 g · Kedap hujan deras", en: "210 g · Monsoon ingress sealed" },
    role: { id: "Proteksi mekanis & gerbang daya", en: "Mechanical shell & field power entry" },
    mit: { id: "Kunci ulir GX16 anti lepas", en: "Threaded GX16 lock resists pull-out" }
  },
  {
    id: "08",
    name: { id: "Sayap Surya Lipat Monokristalin 10 Wp", en: "10 Wp Folding Monocrystalline Solar Wing" },
    desc: {
      id: "Panel surya lipat berlapis ETFE dengan penyangga aluminium. Pada cuaca mendung berat (1,8 PSH) tetap memanen 11,7 Wh/hari—surplus 2,24× di atas kebutuhan beban tinggi.",
      en: "ETFE-laminated dual-fold monocrystalline wing with kickstand harvesting 11.7 Wh/day even in heavy overcast skies—2.24× high-load demand."
    },
    mat: { id: "Sel Monokristalin ETFE · Alu", en: "ETFE Mono Cells · Alu Stand" },
    mass: { id: "340 g · 11,7 Wh/hari mendung", en: "340 g · 11.7 Wh/day overcast" },
    role: { id: "Operasi mandiri pascabencana panjang", en: "Indefinite off-grid field operation" },
    mit: { id: "Laminasi ETFE & dioda bypass teduh", en: "Scratch-proof ETFE & bypass diodes" }
  }
];

window.JEDA_WIRE_FIELDS = [
  { key: "MAGIC", bytes: "2 B", hex: "0x4A44", id: "Penanda awal bingkai 'JD' untuk memisahkan lalu lintas JEDA dari paket LoRa atau UDP lain.", en: "Frame sync signature 'JD' isolating JEDA telemetry from unrelated LoRa or UDP traffic." },
  { key: "EPOCH", bytes: "4 B", hex: "uint32", id: "Penghitung sesi non-volatil di FRAM yang selalu naik (+1) tiap reboot, mencegah pemutaran balik versi.", en: "Non-volatile FRAM session counter incremented on every boot to block version rollback." },
  { key: "NODE", bytes: "1 B", hex: "0..255", id: "Identitas koridor lapangan yang mendukung hingga 256 ruas jalan per zona komando posko.", en: "Corridor/post ID supporting up to 256 monitored road segments per command sector." },
  { key: "FLAGS", bytes: "1 B", hex: "bitmask", id: "Bit0=status (0 buka, 1 tutup); Bit1=koridor RS (JEDA-PK); Bit2=utang aktif; Bit3=giliran pelunasan.", en: "Bit0=state (0 open, 1 closed); Bit1=hospital lifeline; Bit2=debt active; Bit3=repayment turn." },
  { key: "VER", bytes: "4 B", hex: "uint32", id: "Nomor urut pengamatan 32-bit monotonik. Posko induk otomatis menolak pasangan (epoch, ver) usang.", en: "32-bit monotonic sequence number. Headquarters strictly rejects stale (epoch, ver) frames." },
  { key: "TS", bytes: "4 B", hex: "uint32", id: "Cap waktu pengamatan dari jam presisi DS3231 TCXO untuk audit umur informasi (AoI) sejati.", en: "Observation timestamp from DS3231 TCXO clock for exact Age of Information audit." },
  { key: "HMAC", bytes: "6 B", hex: "SHA256-48", id: "Tag autentikasi 48-bit HMAC-SHA256 dari ATECC608B (mengkarantina 2.552/2.552 paket palsu di uji UDP v2).", en: "48-bit truncated HMAC-SHA256 tag via ATECC608B (quarantined 2,552/2,552 forged frames)." },
  { key: "CRC16", bytes: "2 B", hex: "CCITT", id: "Pemeriksa integritas CRC-16/CCITT-FALSE atas 22 byte pertama terhadap galat bit radio (2.552/2.552 rusak ditolak).", en: "CRC-16/CCITT-FALSE checksum over preceding 22 bytes against RF bit-flips (2,552/2,552 rejected)." }
];
