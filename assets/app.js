(function () {
"use strict";
const S = window.JedaSim, DATA = window.JEDA_DATA, V = "12";
const $ = (q, r) => (r || document).querySelector(q), $$ = (q, r) => Array.from((r || document).querySelectorAll(q));
const qs = new URLSearchParams(location.search);
const store = { get: (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* private mode */ } } };
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
let lang = (qs.get("lang") || store.get("jedaBahasa")) === "en" ? "en" : "id";
const L = (id, en) => (lang === "en" ? en : id);
const nf = (x, d) => Number(x).toLocaleString(lang === "en" ? "en-US" : "id-ID", { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0 });
const pc = (x, d) => nf(x, d === undefined ? 2 : d) + "%";
const rp = (x) => "Rp" + Math.round(x).toLocaleString("id-ID");
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
const css = (n) => getComputedStyle(document.documentElement).getPropertyValue("--" + n).trim();
const redraw = [];                    /* everything that depends on language or theme */

/* ---------- sound ---------- */
let actx = null, soundOn = false;
function tick(f) {
  if (!soundOn) return;
  actx = actx || new (window.AudioContext || window.webkitAudioContext)();
  const o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime;
  o.frequency.value = f || 620; o.type = "triangle"; g.gain.setValueAtTime(0.06, t); g.gain.exponentialRampToValueAtTime(0.0005, t + 0.08);
  o.connect(g).connect(actx.destination); o.start(t); o.stop(t + 0.09);
}
$("#btnSuara").onclick = (e) => { soundOn = !soundOn; e.currentTarget.setAttribute("aria-pressed", soundOn); tick(880); };
document.addEventListener("click", (e) => { if (e.target.closest("button") && e.target.id !== "btnSuara") tick(); });

/* ---------- parts ---------- */
const PARTS = [
  { w: "#2af5c8", n: ["Antena fiberglass", "Fiberglass antenna"], s: ["Memancarkan kabar jalan", "Sends the road news"],
    d: ["Batang putih tegak dengan pangkal kuningan. Dari sinilah laporan 24 bita dipancarkan.", "The white upright rod with a brass base. It radiates each 24-byte report."],
    a: ["Penguatan 5 dBi membantu relai menangkap sinyal lemah. Daya pancar radio disetel 17 dBm agar tetap di bawah batas 20 dBm EIRP.", "A 5 dBi gain helps the relay hear weak signals. The radio is set to 17 dBm to stay within the 20 dBm EIRP limit."],
    t: ["Relai tetap menghitung, tetapi tidak ada kabar yang keluar.", "The relay keeps computing, but no news leaves it."], k: ["5 dBi, pita 920–923 MHz, konektor SMA", "5 dBi, 920–923 MHz band, SMA connector"] },
  { w: "#9db0c3", n: ["Penutup atas", "Top cover"], s: ["Menahan air dan debu", "Keeps water and dust out"],
    d: ["Pelat dengan jendela layar, lubang tombol, dan karet merah di sekeliling tepinya.", "The plate with a display window, a button hole and a red gasket around its edge."],
    a: ["Karet silikon dan empat baut menutup rapat celah antara penutup dan sasis.", "The silicone gasket and four bolts seal the gap between cover and case."],
    t: ["Embun dan lumpur dapat mencapai papan sirkuit.", "Condensation and mud can reach the circuit board."], k: ["Sasaran IP67, gasket silikon, 4 baut", "IP67 target, silicone gasket, 4 bolts"] },
  { w: "#eaf1f7", n: ["Layar E-Ink", "E-Ink display"], s: ["Menampilkan utang giliran", "Shows the turn debt"],
    d: ["Lembar putih yang menampilkan utang giliran dan 12 kotak status pos.", "The white panel showing the turn debt and twelve post-status squares."],
    a: ["Gambarnya tetap terbaca tanpa daya dan jelas di bawah matahari.", "Its image stays readable without power and in direct sunlight."],
    t: ["Petugas tidak bisa memeriksa alasan sebuah pos didahulukan.", "Crew cannot check why a post was served first."], k: ["2,13 inci, bistabil", "2.13 inch, bistable"] },
  { w: "#ff5232", n: ["Tombol SOS", "SOS button"], s: ["Jalur khusus darurat jiwa", "Separate life-safety path"],
    d: ["Tombol merah besar dengan cincin kuning dan dua palang pelindung.", "The big red button with a yellow ring and two guard bars."],
    a: ["Panggilan darurat jiwa dipisahkan dari antrean kabar jalan.", "Life-safety calls are kept out of the road-status queue."],
    t: ["Pesan SOS bisa ikut menunggu pelunasan utang giliran.", "An SOS message could end up waiting behind a debt repayment."], k: ["Sakelar fisik dengan pelindung ganda", "Physical switch with a double guard"] },
  { w: "#f5b73b", n: ["Radio LoRa SX1262", "SX1262 LoRa radio"], s: ["Mengirim pesan jarak jauh", "Long-range messaging"],
    d: ["Modul biru dengan pelindung logam dan konektor antena kuningan di sudutnya.", "The blue module with a metal shield and a brass antenna connector in its corner."],
    a: ["Satu laporan hanya memakan waktu pancar 370,69 milidetik pada SF10.", "One report takes only 370.69 milliseconds of airtime at SF10."],
    t: ["Posko bergantung pada menara seluler yang mungkin ikut padam.", "The post depends on cell towers that may be down too."], k: ["921,5 MHz, SF10, 125 kHz, 17 dBm. Jangkauan model saat terhalang: sekitar 11 km", "921.5 MHz, SF10, 125 kHz, 17 dBm. Modelled range when obstructed: about 11 km"] },
  { w: "#2af5c8", n: ["Pengendali ESP32-S3", "ESP32-S3 controller"], s: ["Memilih giliran berikutnya", "Chooses the next turn"],
    d: ["Modul hitam berpelindung logam dengan jalur antena berkelok berwarna emas.", "The black module with a metal shield and a gold zigzag antenna trace."],
    a: ["Aturan JEDA hanya butuh perbandingan umur dan satu bit utang, jadi cukup dijalankan di mikrokontroler.", "JEDA needs only age comparisons and one debt bit, so a microcontroller is enough."],
    t: ["Tidak ada yang memutuskan pos mana yang dikirim lebih dulu.", "Nothing decides which post goes first."], k: ["Menjalankan enam gerbang keputusan dan penapis kanal", "Runs six decision gates and the channel filter"] },
  { w: "#f5b73b", n: ["Memori FRAM", "FRAM memory"], s: ["Mengingat utang saat daya mati", "Remembers debt without power"],
    d: ["Cip hitam berkaki delapan dengan tulisan kuning. Ukurannya paling kecil, tetapi perannya paling menentukan.", "The black eight-legged chip with yellow print. The smallest part with the most decisive job."],
    a: ["FRAM menyimpan data tanpa daya dan tahan ditulis berulang kali.", "FRAM keeps data without power and tolerates constant rewriting."],
    t: ["Saat listrik padam, relai lupa siapa yang harus dilayani berikutnya.", "After a power cut the relay forgets who is owed the next turn."], k: ["32 KB, antarmuka SPI. Simulasi putus daya: 25 dari 25 utang pulih", "32 KB, SPI. Simulated power cuts: 25 of 25 debts recovered"] },
  { w: "#6fb0ff", n: ["Cip kunci dan jam", "Key chip and clock"], s: ["Memastikan pengirim dan waktunya", "Verifies sender and time"],
    d: ["Dua cip kecil berdampingan dengan baterai koin.", "Two small chips next to a coin cell."],
    a: ["Tanda tangan digital menolak laporan palsu, sedangkan jam menjaga umur kabar tetap benar.", "A digital signature rejects forged reports, while the clock keeps report ages correct."],
    t: ["Laporan palsu atau kabar lama dapat mengubah peta posko.", "Forged or outdated reports could change the command map."], k: ["ATECC608B dan DS3231. 2.552 paket palsu ditolak pada uji lokal", "ATECC608B and DS3231. 2,552 forged packets rejected in the local test"] },
  { w: "#1fb795", n: ["Papan induk JEDA-CORE", "JEDA-CORE main board"], s: ["Menghubungkan semua cip", "Connects every chip"],
    d: ["Papan hijau dengan jalur emas. Garis putih menandai tempat duduk setiap cip.", "The green board with gold traces. White outlines mark where each chip sits."],
    a: ["Semua cip berada di satu papan, sehingga tidak ada kabel lepas yang mudah kendur.", "All chips share one board, so there are no loose wires to shake free."],
    t: ["Sambungan kabel mudah lepas karena guncangan.", "Wired joints can shake loose."], k: ["4 lapis, dipasang pada empat tiang kuningan", "4 layers, mounted on four brass posts"] },
  { w: "#3b8bf5", n: ["Baterai LiFePO4", "LiFePO4 battery"], s: ["Bertahan tiga hari tanpa surya", "Three days without sun"],
    d: ["Dua sel biru dengan papan pengisi daya di ujungnya.", "Two blue cells with a charging board at one end."],
    a: ["Kimia besi-fosfat stabil terhadap panas dan cocok untuk pengisian harian.", "Iron-phosphate chemistry is thermally stable and suits daily charging."],
    t: ["Relai mati bersama jaringan listrik.", "The relay dies with the power grid."], k: ["3,2 V, 6.000 mAh, 19,2 Wh. Hitungan: 75 jam pada beban penuh", "3.2 V, 6,000 mAh, 19.2 Wh. Calculated: 75 hours at full load"] },
  { w: "#8fa9c4", n: ["Sasis bawah", "Bottom case"], s: ["Melindungi semua isi", "Protects everything inside"],
    d: ["Kotak terbuka dengan empat tiang kuningan dan colokan bundar di sisinya.", "The open box with four brass posts and a round socket on its side."],
    a: ["Colokan GX16 dikunci dengan ulir sehingga tidak mudah tercabut.", "The GX16 socket screws tight so the plug does not slip out."],
    t: ["Baterai dan papan terpapar benturan dan air.", "Battery and board are exposed to impact and water."], k: ["Aluminium/ABS, sasaran IP67, colokan GX16", "Aluminium/ABS, IP67 target, GX16 socket"] },
  { w: "#3b8bf5", n: ["Panel surya lipat", "Folding solar panel"], s: ["Mengisi ulang setiap hari", "Recharges every day"],
    d: ["Dua panel biru yang dihubungkan engsel kuningan dan ditopang kaki di belakang.", "Two blue panels joined by brass hinges with a stand behind."],
    a: ["Saat mendung pun hitungannya masih menghasilkan 2,24 kali kebutuhan beban penuh.", "Even under cloud the calculation yields 2.24 times the full-load need."],
    t: ["Relai berhenti setelah baterai habis.", "The relay stops when the battery runs out."], k: ["10 Wp. Hitungan: 11,7 Wh per hari saat mendung", "10 Wp. Calculated: 11.7 Wh per overcast day"] }
];
const GROUPS = [
  { t: ["Otak dan ingatan", "Brain and memory"], p: ["Tempat keputusan dibuat dan utang disimpan.", "Where decisions are made and debts are kept."], i: [5, 6, 7] },
  { t: ["Suara dan mata", "Voice and eyes"], p: ["Mengirim kabar keluar dan memperlihatkannya kepada petugas.", "Sends news out and shows it to the crew."], i: [4, 0, 2] },
  { t: ["Daya dan sambungan", "Power and wiring"], p: ["Menjaga relai tetap hidup ketika listrik padam.", "Keeps the relay alive when the grid is down."], i: [9, 11, 8] },
  { t: ["Pelindung dan darurat", "Protection and SOS"], p: ["Menahan cuaca dan membuka jalur darurat jiwa.", "Withstands weather and opens the life-safety path."], i: [10, 1, 3] }
];
const two = (i) => String(i + 1).padStart(2, "0");

/* ---------- 3D stage ---------- */
const stage = $("#stage"), slUrai = $("#slUrai");
let dev = null, active = -1, lensOn = innerWidth > 1100, live = null, liveM = 70;
const pills = PARTS.map((p, i) => {
  const b = document.createElement("button"); b.type = "button"; b.className = "pil-komponen"; b.style.setProperty("--w", p.w);
  b.onclick = () => select(active === i ? -1 : i); b.onpointerenter = () => hover(i); b.onpointerleave = () => hover(-1);
  $("#labelLapis").append(b); return b;
});
const NS = "http://www.w3.org/2000/svg";
const lines = PARTS.map(() => { const g = document.createElementNS(NS, "g"); g.innerHTML = '<path/><circle r="5"/>'; $("#garis").append(g); return g; });
function hover(i) { pills.forEach((b, k) => b.classList.toggle("kena", k === i)); lines.forEach((g, k) => g.classList.toggle("kena", k === i)); }
function setExplode(v, jump) {
  slUrai.value = v; $("#outUrai").textContent = Math.round(v) + "%"; stage.classList.toggle("terurai", v >= 30); stage.classList.toggle("siap", v >= 55);
  pills.forEach((b) => (b.tabIndex = v >= 55 ? 0 : -1));
  if (dev) { dev.st.target = v / 100; if (jump) dev.st.explode = v / 100; }
  if (v < 55 && active >= 0) select(-1);
  if (v < 55) follow(false);
}
function select(i, quiet) {
  if (i >= 0) follow(false);
  active = i; if (dev) dev.st.active = i;
  pills.forEach((b, k) => { b.classList.toggle("aktif", k === i); b.setAttribute("aria-pressed", k === i); });
  stage.classList.toggle("fokus", i >= 0); $("#spes").hidden = i < 0;
  if (i < 0) return;
  if (+slUrai.value < 55) setExplode(100);
  const p = PARTS[i], k = lang === "en" ? 1 : 0;
  $("#spes").style.setProperty("--w", p.w); $("#spKode").textContent = L("Komponen ", "Component ") + two(i) + L(" dari 12", " of 12");
  $("#spNama").textContent = p.n[k]; $("#spIsi").textContent = p.d[k]; $("#spAlasan").textContent = p.a[k]; $("#spTanpa").textContent = p.t[k]; $("#spSpek").textContent = p.k[k];
  $("#spes").scrollTop = 0;
  if (innerWidth <= 900 && !quiet) pills[i].parentElement.scrollTo({ left: pills[i].offsetLeft - innerWidth / 2 + 100, behavior: "smooth" });
}
/* The stage is pinned while the page scrolls through it; scrolling takes the device apart. */
const alat = $("#alat"), jalur = () => Math.max(1, $("#jalurAlat").offsetHeight - innerHeight), BUKA = 0.6; let gulirV = 0;
function goExplode(v) { setExplode(v); gulirV = v; scrollTo({ top: alat.offsetTop + (v >= 100 ? 0.8 : v / 100 * BUKA) * jalur(), behavior: "instant" }); }
function scrollExplode() { const v = Math.round(clamp((scrollY - alat.offsetTop) / jalur() / BUKA, 0, 1) * 100); if (v !== gulirV) { gulirV = v; setExplode(v); } }
slUrai.oninput = () => goExplode(+slUrai.value);
$("#btnUrai").onclick = () => goExplode(100);
/* follow one 24-byte report through the parts it really passes */
const PESAN = [
  [0, ["Laporan tiba", "A report arrives"], ["Laporan 24 bita dari sebuah pos ditangkap antena.", "The antenna picks up a 24-byte report from a post."]],
  [4, ["Radio membacanya", "The radio reads it"], ["Pada SF10, satu laporan memakan waktu 370,69 milidetik di udara.", "At SF10, one report takes 370.69 milliseconds of airtime."]],
  [7, ["Pengirim diperiksa", "The sender is checked"], ["Cip kunci menolak laporan palsu. Jam mencatat umur kabarnya.", "The key chip rejects forgeries. The clock tracks the age of the news."]],
  [5, ["Giliran diputuskan", "The turn is decided"], ["Pengendali menjalankan enam gerbang, lalu memilih satu pos.", "The controller runs six gates, then picks one post."]],
  [6, ["Utang dicatat", "The debt is recorded"], ["Bila pos lama dilangkahi, satu bit utang ditulis di FRAM.", "If a waiting post is passed over, one debt bit goes into FRAM."]],
  [2, ["Petugas melihatnya", "The crew can see it"], ["Layar menunjukkan pos mana yang harus dilunasi.", "The display shows which post must be repaid."]],
  [4, ["Laporan diteruskan", "The report moves on"], ["Radio mengirim laporan terpilih ke pusat komando.", "The radio sends the chosen report to the command centre."]],
  [0, ["Menunggu konfirmasi", "Waiting for confirmation"], ["Kabar baru dianggap sampai setelah pusat mengonfirmasi.", "News counts as delivered only after the centre confirms."]]
];
let ikut = false, psT = 0, psN = -1; const PS = 2.6;
function follow(on) {
  if (on === ikut) return; if (on && !dev) return; ikut = on; psT = 0; psN = -1;
  if (on) { if (active >= 0) select(-1); if (+slUrai.value < 100) goExplode(100); }
  stage.classList.toggle("ikut", on); dev.st.lift = on ? 1 : 0; $("#pesan").hidden = !on; $("#btnPesan").setAttribute("aria-pressed", on); if (!on) { if (dev) dev.st.beat = -1; hover(-1); }
}
function drawPesan() {
  if (psN < 0) return; const k = lang === "en" ? 1 : 0, [i, a, b] = PESAN[psN];
  $("#psKode").textContent = `${psN + 1} / ${PESAN.length} · ${PARTS[i].n[k]}`; $("#psJudul").textContent = a[k]; $("#psIsi").textContent = b[k]; $("#psSegmen").innerHTML = PESAN.map((_, j) => `<i class="${j <= psN ? "ya" : ""}"></i>`).join("");
}
redraw.push(drawPesan);
function flowStep(dt) {
  if (dev.st.explode > 0.96) psT = (psT + dt) % (PS * PESAN.length);
  const n = Math.floor(psT / PS); if (n !== psN) { psN = n; drawPesan(); dev.st.beat = PESAN[n][0]; hover(PESAN[n][0]); }
  const pts = PESAN.map((p) => dev.center(p[0])), seg = (a, b, s) => { const dx = b[0] - a[0], dy = b[1] - a[1], m = 0.16 * s; return [(a[0] + b[0]) / 2 - dy * m, (a[1] + b[1]) / 2 + dx * m]; };
  const f = (x) => x.toFixed(1), curve = (j) => { const c = seg(pts[j], pts[j + 1], j % 2 ? 1 : -1); return [c, `Q${f(c[0])} ${f(c[1])} ${f(pts[j + 1][0])} ${f(pts[j + 1][1])}`]; };
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`; const head = d; for (let j = 0; j < pts.length - 1; j++) d += curve(j)[1];
  /* rest on the part, then travel to the next one during the last third of the step */
  const w = clamp((psT / PS - n - 0.62) / 0.38, 0, 1), u = w * w * (3 - 2 * w); let q = pts[n], tail = head;
  const from = Math.max(0, n - 1); tail = `M${f(pts[from][0])} ${f(pts[from][1])}`; if (n > 0) tail += curve(n - 1)[1];
  if (n < pts.length - 1 && u > 0) { const a = pts[n], b = pts[n + 1], c = curve(n)[0], m1 = [lerp(a[0], c[0], u), lerp(a[1], c[1], u)], m2 = [lerp(c[0], b[0], u), lerp(c[1], b[1], u)]; q = [lerp(m1[0], m2[0], u), lerp(m1[1], m2[1], u)]; tail += `Q${f(m1[0])} ${f(m1[1])} ${f(q[0])} ${f(q[1])}`; }
  const el = $("#arus").children; el[0].setAttribute("d", d); el[1].setAttribute("d", tail); el[2].setAttribute("transform", `translate(${f(q[0])},${f(q[1])}) scale(${f(1 + 0.18 * Math.sin(psT * 6))})`);
}
$("#btnPesan").onclick = () => follow(!ikut);
$("#spTutup").onclick = () => select(-1);
$("#spSebelum").onclick = () => select((active + 11) % 12); $("#spSesudah").onclick = () => select((active + 1) % 12);
$("#btnPutar").onclick = (e) => { if (!dev) return; dev.st.spin = !dev.st.spin; e.currentTarget.setAttribute("aria-pressed", dev.st.spin); };
$("#btnLensa").onclick = (e) => { lensOn = !lensOn; e.currentTarget.setAttribute("aria-pressed", lensOn); if (lensOn && +slUrai.value > 30) goExplode(0); };
$("#btnLensa").setAttribute("aria-pressed", lensOn);
let zoomTo = 1;
$("#btnDekat").onclick = () => (zoomTo = Math.min(2.4, zoomTo * 1.18)); $("#btnJauh").onclick = () => (zoomTo = Math.max(0.6, zoomTo / 1.18));
$("#btnUlang").onclick = () => { if (dev) { zoomTo = 1; Object.assign(dev.st, { dYaw: 0, dPitch: 0 }); } follow(false); select(-1); goExplode(0); };
addEventListener("keydown", (e) => {
  if (e.key === "Escape") { if (active >= 0) select(-1); $("#nav").classList.remove("buka"); }
  if (active >= 0 && !/INPUT|SELECT/.test(e.target.tagName)) { if (e.key === "ArrowRight") select((active + 1) % 12); if (e.key === "ArrowLeft") select((active + 11) % 12); }
});

function drawPills() {
  const k = lang === "en" ? 1 : 0;
  pills.forEach((b, i) => { b.innerHTML = `<i>${i + 1}</i><b>${PARTS[i].n[k]}</b><small>${PARTS[i].s[k]}</small>`; });
  if (active >= 0) select(active, true);
}
redraw.push(drawPills);

const ORDER = [2, 1, 5, 0, 6, 10, 3, 4, 7, 8, 11, 9];   /* fixed order, so labels never swap while the model sways */
const pos = pills.map(() => ({ y: null }));
function layoutPills(dt) {
  const w = dev.st.w, h = dev.st.h, top = 108, bot = h - 108, pts = pills.map((_, i) => dev.project(i)), pw = pills[0].offsetWidth || 232, ph = pills[0].offsetHeight || 50;
  const mx = Math.max(18, Math.min(68, w * 0.045));
  ["L", "R"].forEach((side) => {
    const arr = pts.map((p, i) => ({ i, x: p[0], y: p[1] })).filter((o) => dev.sides[o.i] === side).sort((a, b) => ORDER.indexOf(a.i) - ORDER.indexOf(b.i));
    const gap = (bot - top - ph) / (arr.length - 1);
    arr.forEach((o, k) => {
      const ty = top + ph / 2 + gap * k, s = pos[o.i]; s.y = s.y === null || reduced ? ty : s.y + (ty - s.y) * (1 - Math.exp(-7 * dt));
      const x = side === "L" ? mx : w - mx - pw, b = pills[o.i];
      b.style.transform = `translate(${x}px,${(s.y - ph / 2).toFixed(1)}px)`; b.style.visibility = side === "R" && active >= 0 ? "hidden" : "";
      const x0 = side === "L" ? x + pw : x, x1 = side === "L" ? Math.min(o.x - 14, x0 + 34) : Math.max(o.x + 14, x0 - 34);
      const g = lines[o.i]; g.firstChild.setAttribute("d", `M${x0} ${s.y.toFixed(1)}L${x1.toFixed(1)} ${s.y.toFixed(1)}L${o.x.toFixed(1)} ${o.y.toFixed(1)}`);
      g.lastChild.setAttribute("cx", o.x.toFixed(1)); g.lastChild.setAttribute("cy", o.y.toFixed(1));
    });
  });
}

/* the diorama replays a real simulated operation, minute by minute */
const say = (r, mode) => {
  const p = L("Pos ", "Post ") + two(r.chosen);
  if (!r.link) return r.debt ? L("Kanal putus, utang tetap tersimpan", "Channel down, debt is kept") : L("Kanal putus, semua menunggu", "Channel down, everyone waits");
  if (r.chosen < 0) return L("Tidak ada laporan baru", "No new report");
  return { pinjam: r.debt ? p + L(" menyalip, utang dicatat", " jumps ahead, debt recorded") : p + L(" mengabarkan jalan tertutup", " reports a closed road"),
    lunas: L("Utang dilunasi kepada ", "Debt repaid to ") + p.toLowerCase(), usia: p + L(" dilayani karena paling lama menunggu", " is served for waiting longest"),
    ubah: p + L(" mengabarkan jalan terbuka lagi", " reports a reopened road"), skor: p + L(" punya skor tertinggi", " has the highest score") }[r.gate];
};
const livePath = S.createPath(100, S.scenario("Dasar")), liveRows = S.run(livePath, "JEDA-PA", S.scenario("Dasar"), true).rows;
function drawLive() {
  live = liveRows[liveM - 1];
  $("#siaran").innerHTML = `<span>${L("Siaran simulasi, menit ", "Simulation feed, minute ")}${live.t}</span><b>${say(live)}</b>
  <div class="legenda"><span><i class="titik" style="background:var(--mint)"></i>${L("terbuka", "open")}</span><span><i class="titik" style="background:var(--amber)"></i>${L("tertutup", "closed")}</span><span><i class="titik" style="background:var(--verm)"></i>${L("tertutup, peta belum tahu", "closed, map unaware")}</span></div>`;
}
redraw.push(drawLive);

async function boot3d() {
  try {
    dev = await window.JedaDevice.create({ stage, canvas: $("#kanvas3d"), lens: $("#kanvasLensa"), reduced });
  } catch (err) {
    console.warn("3D tidak tersedia:", err && err.message);
    const im = new Image(); im.src = "assets/panggung.jpg"; im.alt = ""; im.className = "cadangan3d"; $("#kanvas3d").replaceWith(im); $("#jalurAlat").classList.add("tanpa-gl"); $("#lensa").remove(); $(".kendali-bawah").hidden = true; $("#btnUrai").hidden = true; return;
  }
  dev.st.lens.r = 120; dev.resize(); drawGroups(); setExplode(+slUrai.value, true);
  if (!dev.st.spin) $("#btnPutar").setAttribute("aria-pressed", "false");
  const cv = $("#kanvas3d"), ptr = { x: 0, y: 0, at: -1e9 }; let drag = null;
  cv.onpointerdown = (e) => { drag = { x: e.clientX, y: e.clientY, a: dev.st.dYaw, b: dev.st.dPitch, moved: false }; cv.setPointerCapture(e.pointerId); };
  cv.onpointermove = (e) => {
    const r = cv.getBoundingClientRect(); ptr.x = e.clientX - r.left; ptr.y = e.clientY - r.top; ptr.at = performance.now();
    if (drag) { const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (Math.hypot(dx, dy) > 5) { drag.moved = true; cv.classList.add("seret"); } if (drag.moved) { dev.st.dYaw = drag.a + dx * 0.008; if (e.pointerType === "mouse") dev.st.dPitch = clamp(drag.b + dy * 0.005, -0.42, 0.7); } }
    else if (stage.classList.contains("siap") && active < 0 && e.pointerType === "mouse") { const h = dev.hit(ptr.x, ptr.y); hover(h); cv.classList.toggle("kena", h >= 0); }
  };
  cv.onpointerup = (e) => { if (drag && !drag.moved) { const h = dev.hit(ptr.x, ptr.y); if (h >= 0) { tick(740); select(h); } else if (active >= 0) select(-1); } drag = null; cv.classList.remove("seret"); };
  cv.onpointercancel = () => { drag = null; cv.classList.remove("seret"); };

  let seen = true, last = performance.now(), beat = 0;
  new IntersectionObserver((en) => { seen = en[0].isIntersecting; }).observe(stage);
  dev.setNet(live, false);
  const lx = { x: innerWidth * 0.64, y: innerHeight * 0.5 };
  let manual = false;                 /* recorders switch this on and advance time themselves */
  const loop = (now) => { requestAnimationFrame(loop); const dt = Math.min(0.06, (now - last) / 1000); last = now; if (!manual && seen && !document.hidden) step(dt, now); };
  const step = (dt, now) => {
    if (!reduced && (beat += dt) > 1.5 && dev.st.explode < 0.3) { beat = 0; liveM = liveM >= 110 ? 66 : liveM + 1; drawLive(); dev.setNet(live, live.gate === "pinjam"); }
    const on = lensOn && dev.st.explode < 0.3 && dev.st.target < 0.3 && active < 0 && dev.st.w > 900, st = dev.st;
    if (on) {
      const fresh = now - ptr.at < 2500 && ptr.x > st.w * 0.36, c = dev.project(8);
      const tx = fresh ? ptr.x : c[0] - 40 + Math.sin(st.t * 0.7) * 130, ty = fresh ? ptr.y : c[1] - 10 + Math.sin(st.t * 0.9) * 34;
      lx.x += (tx - lx.x) * (1 - Math.exp(-6 * dt)); lx.y += (ty - lx.y) * (1 - Math.exp(-6 * dt));
      st.lens.x = lx.x; st.lens.y = lx.y; $("#lensa").style.transform = `translate(${lx.x - 120}px,${lx.y - 120}px)`;
      let b = 0, bd = 1e9; for (let i = 0; i < 12; i++) { const q = dev.project(i), d = Math.hypot(q[0] - lx.x, q[1] - lx.y); if (d < bd) { bd = d; b = i; } }
      const tag = $("#lencanaLensa"), txt = PARTS[b].n[lang === "en" ? 1 : 0]; if (tag.textContent !== txt) tag.textContent = txt; tag.style.transform = `translate(calc(${lx.x}px - 50%),${lx.y + 108}px)`;
    }
    st.lens.on = on; $("#lensa").classList.toggle("ya", on); $("#lencanaLensa").classList.toggle("ya", on);
    st.zoom += (zoomTo - st.zoom) * (1 - Math.exp(-8 * dt)); dev.frame(dt); if (ikut) flowStep(dt);
    if ((st.explode > 0.4 || st.target > 0.4) && st.w > 900) layoutPills(dt);
  };
  requestAnimationFrame(loop);
  window.__jeda = { dev, select, setExplode, follow, manual: (on) => { manual = on; }, step: (dt) => step(dt, performance.now()) };
}

/* ---------- component cards ---------- */
function drawGroups() {
  const k = lang === "en" ? 1 : 0;
  $("#kelompok").innerHTML = GROUPS.map((g) => `<div class="kelompok"><div><h3>${g.t[k]}</h3><p>${g.p[k]}</p></div><div class="grid-tiga">${g.i.map((i) => {
    const p = PARTS[i], src = dev ? dev.thumbs[i] : "";
    return `<button type="button" class="kartu-rinci" data-i="${i}" style="--w:${p.w}"><span class="foto">${src ? `<img src="${src}" alt="${p.n[k]}" width="420" height="300">` : ""}</span><span class="kode">${two(i)}</span><h4>${p.n[k]}</h4><p>${p.a[k]}</p></button>`;
  }).join("")}</div></div>`).join("");
}
$("#kelompok").onclick = (e) => { const b = e.target.closest("[data-i]"); if (!b) return; goExplode(100); select(+b.dataset.i); };
redraw.push(drawGroups);

/* ---------- JEDA lettering: same drawing as the previous site ---------- */
const fly = $("#flyLettersCanvas"), fctx = fly.getContext("2d");
function sizeFly() { const d = Math.min(devicePixelRatio || 1, 2); fly.width = innerWidth * d; fly.height = innerHeight * d; fctx.setTransform(d, 0, 0, d, 0, 0); }
sizeFly(); addEventListener("resize", () => { sizeFly(); scrolled(); });
function drawFly(u) {
  const w = innerWidth, h = innerHeight; fctx.clearRect(0, 0, w, h); if (u <= 0 || u >= 1) return;
  fctx.fillStyle = "#070b10"; fctx.fillRect(0, 0, w, h);
  const rg = fctx.createRadialGradient(w * 0.5, h * 0.5, 40, w * 0.5, h * 0.5, Math.max(w, h) * 0.65);
  rg.addColorStop(0, "rgba(22,46,68,.45)"); rg.addColorStop(1, "rgba(7,11,16,.96)"); fctx.fillStyle = rg; fctx.fillRect(0, 0, w, h);
  const text = "J E D A", fs = Math.max(150, Math.min(w * 0.34, 460)), sc = lerp(0.82, 1.38, Math.sin(u * Math.PI));
  fctx.save(); fctx.globalAlpha = clamp(u < 0.12 ? u / 0.12 : u > 0.85 ? (1 - u) / 0.15 : 1, 0, 1);
  fctx.translate(lerp(w * 0.95, -w * 0.65, u), h * 0.56); fctx.scale(sc, sc);
  fctx.font = `700 ${fs}px Syne, Georgia, serif`; fctx.textAlign = "center"; fctx.textBaseline = "middle";
  fctx.lineWidth = 2.2; fctx.strokeStyle = "rgba(42,245,200,.55)"; fctx.strokeText(text, -56, 36); fctx.strokeStyle = "rgba(59,139,245,.48)"; fctx.strokeText(text, 34, -22);
  for (let s = 26; s >= 1; s--) { const c = Math.round(lerp(18, 92, 1 - s / 26)); fctx.fillStyle = `rgb(${c},${c + 14},${c + 28})`; fctx.fillText(text, -s * 2.1, s * 2.3); }
  const fg = fctx.createLinearGradient(0, -fs * 0.5, 0, fs * 0.5); fg.addColorStop(0, "#fff"); fg.addColorStop(0.45, "#d6e6f2"); fg.addColorStop(0.55, "#9bb6cb"); fg.addColorStop(1, "#eaf5fb");
  fctx.fillStyle = fg; fctx.fillText(text, 0, 0); fctx.lineWidth = 1.6; fctx.strokeStyle = "rgba(42,245,200,.85)"; fctx.strokeText(text, 0, 0); fctx.restore();
}
const track = $("#transisi"), emb = $("#emblemLayer"), lock = $("#emblemLockup"), stripes = $("#stageStripes"), navA = $$("#nav a");
const GELAP = $$("#transisi, .kontras, .kaki"); let raf = 0;
function scrolled() {
  raf = 0; scrollExplode(); const vh = innerHeight, max = document.documentElement.scrollHeight - vh;
  $(".kemajuan").style.setProperty("--gulir", max > 0 ? scrollY / max : 0);
  const r = track.getBoundingClientRect();
  if (r.top < vh && r.bottom > 0) {
    if (reduced) { emb.style.opacity = 1; stripes.style.transform = "none"; }
    else {
      const lead = clamp(1 - r.top / vh, 0, 1), p = clamp(-r.top / Math.max(1, r.height - vh), 0, 1) * 0.36;
      drawFly(r.top > 0 ? 0.13 * lead : lerp(0.13, 1, p / 0.22));
      emb.style.opacity = p < 0.19 ? 0 : clamp((p - 0.19) / 0.05, 0, 1);
      lock.style.transform = `scale(${lerp(0.92, 1.12, clamp((p - 0.19) / 0.16, 0, 1)).toFixed(3)})`;
      const k = clamp((p - 0.25) / 0.09, 0, 1); stripes.style.transform = `translateY(${(105 * Math.pow(1 - k, 3)).toFixed(1)}%)`;
    }
  }
  $(".atas").classList.toggle("gelap", GELAP.some((s) => { const q = s.getBoundingClientRect(); return q.top < 30 && q.bottom > 40; }));
  let cur = navA[0]; navA.forEach((a) => { const t = $(a.getAttribute("href")); if (t.getBoundingClientRect().top < vh * 0.4) cur = a; });
  navA.forEach((a) => a.classList.toggle("aktif", a === cur));
}
addEventListener("scroll", () => { if (!raf) raf = requestAnimationFrame(scrolled); }, { passive: true });
$("#revealStage").onpointermove = (e) => { lock.style.setProperty("--gx", (e.clientX / innerWidth - 0.5) * 26 + "px"); lock.style.setProperty("--gy", (e.clientY / innerHeight - 0.5) * 18 + "px"); };
document.fonts && document.fonts.load("700 200px Syne").then(scrolled).catch(() => {});

/* ---------- five moments ---------- */
const TAHAP = [
  [["Jaringan putus", "The network drops"], ["Pos-pos tetap mencatat. Relai menyimpan laporan dan menunggu kanal terbuka.", "Posts keep recording. The relay stores reports and waits for a channel."]],
  [["Satu celah terbuka", "One slot opens"], ["Pos Utara menunggu 19 menit, jalannya tetap terbuka. Kabar Pos Selatan baru 3 menit, tetapi jembatannya putus.", "Post North has waited 19 minutes and its road is still open. Post South's news is 3 minutes old, but its bridge is gone."]],
  [["Giliran dipinjam", "The turn is borrowed"], ["Pos Selatan menyalip. Peta posko langsung menandai jalan itu tertutup.", "Post South jumps ahead. The command map marks that road closed at once."]],
  [["Utang dicatat", "The debt is recorded"], ["Pos Utara sudah melewati batas 18 menit, jadi relai menulis satu utang di memori FRAM.", "Post North is past the 18-minute limit, so the relay writes one debt into FRAM."]],
  [["Utang dilunasi", "The debt is repaid"], ["Pada celah berikutnya Pos Utara wajib dilayani. Setelah itu barulah relai boleh meminjam lagi.", "Post North must be served in the next slot. Only then may the relay borrow again."]]
];
/* scroll-told 3D valley: the page position is the only clock of the plot */
let story = null; const cerita = $("#alur"), ceritaP = () => { const r = cerita.getBoundingClientRect(), u = innerHeight; return clamp(-r.top / u / 1.1, 0, 5.999); };
function drawScene() {
  const k = lang === "en" ? 1 : 0;
  $("#tahap").innerHTML = TAHAP.map((t, i) => `<article data-s="${i + 1}"><i>${i + 1} / 5</i><h3>${t[0][k]}</h3><p>${t[1][k]}</p></article>`).join("");
  $("#titikCerita").innerHTML = TAHAP.map((t, i) => `<button type="button" data-s="${i + 1}" aria-label="${t[0][k]}"></button>`).join("");
  if (story) { story.theme(); story.refresh(); } ceritaLast = -1;
}
let ceritaLast = -1;
function caption(p) {   /* one card at a time, in step with the scene */
  const n = Math.floor(p); if (n === ceritaLast) return; ceritaLast = n; $("#bukaCerita").classList.toggle("ya", n === 0);
  $$("#tahap article").forEach((a, i) => { a.classList.toggle("ya", i + 1 === n); a.classList.toggle("lalu", i + 1 < n); a.setAttribute("aria-hidden", i + 1 !== n); });
  $$("#titikCerita button").forEach((b, i) => b.setAttribute("aria-current", i + 1 === n));
}
function goStory(s, smooth) { scrollTo({ top: cerita.offsetTop + (s + 0.36) * innerHeight * 1.1, behavior: smooth && !reduced ? "smooth" : "instant" }); }
$("#titikCerita").onclick = (e) => { const b = e.target.closest("[data-s]"); if (b) goStory(+b.dataset.s, true); };
async function bootStory() {
  try { story = await window.JedaStory.create({ stage: $("#panggungCerita"), canvas: $("#kanvasCerita"), chips: $("#chipCerita"), text: L, light: () => document.documentElement.classList.contains("light"), reduced }); }
  catch (err) { console.warn("Cerita 3D tidak tersedia:", err && err.message); cerita.classList.add("datar"); return; }
  let last = performance.now(), sp = ceritaP(), manual = false;
  const step = (dt) => { const g = ceritaP(); sp = reduced ? g : sp + (g - sp) * (1 - Math.exp(-7 * dt)); story.frame(dt, sp); caption(sp); };
  const loop = (now) => { requestAnimationFrame(loop); const dt = Math.min(0.06, (now - last) / 1000); last = now; const r = cerita.getBoundingClientRect(); if (!manual && !document.hidden && r.top < innerHeight && r.bottom > 0) step(dt); };
  requestAnimationFrame(loop);
  window.__cerita = { story, manual: (on) => { manual = on; }, frame: (dt, p) => { story.frame(dt, p); caption(p); }, go: goStory };
}
redraw.push(drawScene);

/* ---------- two maps, one operation ---------- */
const base = S.scenario("Dasar"); let mapSeed = 100, mapA, mapB, playing = null;
function loadMaps() { const p = S.createPath(mapSeed, base); mapA = S.run(p, "JEDA18", base, true); mapB = S.run(p, "JEDA-PA", base, true); }
loadMaps();
function drawMap(el, row) {
  let s = ""; const cx = 320, cy = 246;
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * Math.PI * 2 + Math.PI / 12, x = cx + Math.cos(a) * 236, y = cy + Math.sin(a) * 146, t = row.truth[i], m = row.map[i], bad = t && !m;
    const c = bad ? "#ff6a4d" : t ? "#f5b73b" : m ? "#5ea2ff" : "#2af5c8", mx = (cx + x) / 2, my = (cy + y) / 2;
    s += `<path d="M${cx} ${cy}L${x} ${y}" stroke="${c}" stroke-width="${bad ? 9 : 4}" stroke-linecap="round" opacity="${bad ? 1 : 0.75}"${m && !t ? ' stroke-dasharray="4 10"' : ""}/>`;
    if (t) s += `<circle cx="${mx}" cy="${my}" r="12" fill="#080c11" stroke="${c}" stroke-width="2.5"/><path d="M${mx - 5} ${my - 5}l10 10M${mx + 5} ${my - 5}l-10 10" stroke="${c}" stroke-width="3" stroke-linecap="round"/>`;
    s += `<circle cx="${x}" cy="${y}" r="${bad ? 22 : 18}" fill="${bad ? "#ff6a4d" : "#0c1a22"}" stroke="${c}" stroke-width="3"/><text x="${x}" y="${y + 5.5}" text-anchor="middle" font-size="15" font-weight="800" fill="${bad ? "#200b05" : "#fff"}">${two(i)}</text>`;
    if (row.chosen === i) s += `<circle cx="${x}" cy="${y}" r="29" fill="none" stroke="#fff" stroke-width="2.5" stroke-dasharray="5 5"/>`;
  }
  el.innerHTML = s + `<rect x="${cx - 34}" y="${cy - 22}" width="68" height="44" rx="11" fill="#eaf1f7"/><text x="${cx}" y="${cy + 6}" text-anchor="middle" font-size="16" font-weight="800" fill="#080c11">${L("Relai", "Relay")}</text>`;
}
function drawMaps() {
  const m = +$("#slMenit").value, a = mapA.rows[m - 1], b = mapB.rows[m - 1]; drawMap($("#petaA"), a); drawMap($("#petaB"), b);
  const t = (r) => r.fo ? nf(r.fo) + L(" jalan tertutup tampak aman", r.fo > 1 ? " closed roads look safe" : " closed road looks safe") : L("tidak ada jalan tertutup yang tampak aman", "no closed road looks safe");
  $("#capA").textContent = t(a); $("#capB").textContent = t(b);
  $("#lblMenit").textContent = L("Menit ", "Minute ") + m + (m >= 51 && m <= 70 ? L(", jaringan putus", ", network down") : "");
  $("#ringkasTirai").textContent = L(`Pada menit ${m}, relai kiri: ${say(a).toLowerCase()}. Relai kanan: ${say(b).toLowerCase()}.`, `At minute ${m}, left relay: ${say(a).toLowerCase()}. Right relay: ${say(b).toLowerCase()}.`);
  const B = DATA.base.Dasar;
  $("#rerataTirai").innerHTML = L(`Operasi ini (benih ${mapSeed}): B ${pc(mapA.m.B)} berbanding ${pc(mapB.m.B)}. <b>Rerata 1.000 operasi: ${pc(B.JEDA18.B)} berbanding ${pc(B["JEDA-PA"].B)}.</b>`, `This operation (seed ${mapSeed}): B ${pc(mapA.m.B)} versus ${pc(mapB.m.B)}. <b>Mean of 1,000 operations: ${pc(B.JEDA18.B)} versus ${pc(B["JEDA-PA"].B)}.</b>`);
}
$("#slTirai").oninput = (e) => $("#tirai").style.setProperty("--b", e.target.value + "%");
$("#slMenit").oninput = drawMaps;
$("#btnOperasi").onclick = () => { mapSeed = 100 + Math.floor(Math.random() * 1000); loadMaps(); drawMaps(); };
function playLabel() { $("#btnMainPeta").textContent = playing ? L("Jeda", "Pause") : L("Putar", "Play"); }
$("#btnMainPeta").onclick = () => { if (playing) { clearInterval(playing); playing = null; } else playing = setInterval(() => { const s = $("#slMenit"); s.value = +s.value >= 180 ? 1 : +s.value + 1; drawMaps(); }, 420); playLabel(); };
redraw.push(drawMaps, playLabel);

/* ---------- black and white decision gates ---------- */
const GATE = [
  [["Ada celah dan laporan baru?", "Slot open, new report?"], ["Kanal harus terbuka dan setidaknya satu pos punya laporan yang belum dikonfirmasi pusat. Jika tidak, relai menunggu dan utang tetap tersimpan.", "The channel must be open and at least one post must have a report the centre has not confirmed. Otherwise the relay waits and keeps the debt."], ["Tanpa celah, tidak ada utang yang dihapus.", "Without a slot, no debt is erased."], ["Tunggu", "Wait"]],
  [["Masih ada utang?", "Any debt left?"], ["Utang selalu diperiksa sebelum pinjaman baru. Bila ada, pos dengan umur konfirmasi tertua langsung dilayani.", "Debt is always checked before a new loan. If there is one, the post with the oldest confirmation is served straight away."], ["Dua pinjaman berturut-turut tidak pernah terjadi selama utang belum lunas.", "The relay never borrows twice while a debt is open."], ["Lunasi pos tertua", "Repay the oldest"]],
  [["Ada jalan baru tertutup?", "Any newly closed road?"], ["Laporan jalan tertutup yang belum diketahui pusat boleh menyalip. Bila penyalipan itu melewati pos yang sudah melampaui batas umur, satu utang dicatat.", "A closed road the centre does not know about may jump ahead. If it passes a post beyond the age limit, one debt is recorded."], ["Utang hanya muncul bila ada pos yang benar-benar dilangkahi.", "Debt appears only when a post is actually passed over."], ["Pinjam, catat utang", "Borrow, record debt"]],
  [["Kabar tertua lewat batas?", "Oldest news past limit?"], ["Batasnya 18 menit pada JEDA-P. Pada JEDA-PA batas itu bergerak antara 14 dan 36 menit mengikuti kondisi kanal.", "The limit is 18 minutes in JEDA-P. In JEDA-PA it moves between 14 and 36 minutes with channel quality."], ["Pos yang jalannya tidak berubah pun tetap mendapat giliran.", "Posts whose roads never change still get their turn."], ["Layani pos tertua", "Serve the oldest"]],
  [["Ada perubahan lain?", "Any other change?"], ["Jalan yang terbuka kembali dikirim di sini. Bila tidak ada perubahan sama sekali, giliran jatuh kepada pos tertua.", "Reopened roads are sent here. If nothing changed at all, the turn goes to the oldest post."], ["Celah yang tersedia tidak pernah dibiarkan kosong.", "An available slot is never left empty."], ["Kirim perubahan", "Send the change"]],
  [["Konfirmasi diterima?", "Confirmation received?"], ["Catatan relai baru diperbarui setelah pusat mengonfirmasi laporan. Kiriman yang hilang tidak dianggap sampai.", "The relay updates its record only after the centre confirms. A lost report is never counted as delivered."], ["Hanya laporan terkonfirmasi yang mengubah umur kabar.", "Only confirmed reports change the age of news."], ["Kirim ulang nanti", "Retry later"]]
];
let gate = 2;
function drawFlow() {
  const k = lang === "en" ? 1 : 0, H = 96; let s = `<defs><marker id="pn" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z"/></marker></defs>`;
  GATE.forEach((g, i) => {
    const y = 54 + i * H, on = i === gate, yes = i === 0 || i === 5 ? [L("Ya", "Yes"), L("Tidak", "No")] : [L("Tidak", "No"), L("Ya", "Yes")];
    s += `<g data-g="${i}"><path d="M210 ${y - 40}L400 ${y}L210 ${y + 40}L20 ${y}Z" fill="${on ? "#000" : "#fff"}" stroke="#000" stroke-width="2"/><text x="210" y="${y + 5}" text-anchor="middle" font-size="15" font-weight="800" fill="${on ? "#fff" : "#000"}">${g[0][k]}</text>
    <path d="M400 ${y}H478" stroke="#000" stroke-width="2" marker-end="url(#pn)"/><text x="436" y="${y - 8}" text-anchor="middle" font-size="14" font-weight="700">${yes[1]}</text>
    <rect x="480" y="${y - 24}" width="196" height="48" fill="#fff" stroke="#000" stroke-width="${on ? 4 : 2}"/><text x="578" y="${y + 5}" text-anchor="middle" font-size="15" font-weight="600">${g[3][k]}</text></g>`;
    if (i < 5) s += `<path d="M210 ${y + 40}V${y + H - 42}" stroke="#000" stroke-width="2" marker-end="url(#pn)"/><text x="222" y="${y + 53}" font-size="13" font-weight="700">${yes[0]}</text>`;
  });
  s += `<path d="M210 574V604" stroke="#000" stroke-width="2" marker-end="url(#pn)"/><text x="222" y="592" font-size="13" font-weight="700">${L("Ya", "Yes")}</text><rect x="90" y="606" width="240" height="44" rx="22" fill="#fff" stroke="#000" stroke-width="2"/><text x="210" y="633" text-anchor="middle" font-size="15" font-weight="800">${L("Peta posko diperbarui", "Command map updated")}</text>`;
  $("#bagan").innerHTML = `<svg viewBox="0 0 696 660" role="img" aria-label="${L("Bagan enam gerbang keputusan", "Six decision gates")}">${s}</svg>`;
  $("#gerbang").innerHTML = GATE.map((g, i) => `<button type="button" data-g="${i}" class="${i === gate ? "aktif" : ""}" aria-pressed="${i === gate}">${i + 1}</button>`).join("");
  $("#gJudul").textContent = GATE[gate][0][k]; $("#gIsi").textContent = GATE[gate][1][k]; $("#gAturan").textContent = GATE[gate][2][k];
}
$(".hp").onclick = (e) => { const g = e.target.closest("[data-g]"); if (g) { gate = +g.dataset.g; drawFlow(); } };
redraw.push(drawFlow);

/* ---------- decision lab ---------- */
const NAMES = { Usia: ["Usia", "Age"], Perubahan: ["Perubahan", "Change"], Bonus6: ["Bonus 6", "Bonus 6"], Bonus8: ["Bonus 8", "Bonus 8"], Bonus12: ["Bonus 12", "Bonus 12"], BonusAsim: ["Bonus asimetris", "Asymmetric bonus"], JEDA18: ["JEDA 18", "JEDA 18"], Tutup: ["Tutup", "Closure"], Bebas: ["Bebas", "Unrestricted"], "JEDA-P": ["JEDA-P", "JEDA-P"], "JEDA-PK": ["JEDA-PK", "JEDA-PK"], "JEDA-PA": ["JEDA-PA", "JEDA-PA"], "Opt-Biaya": ["Biaya minimum", "Minimum cost"] };
const WHY = {
  Usia: ["Selalu melayani kabar tertua.", "Always serves the oldest news."], Perubahan: ["Mendahulukan setiap perubahan, apa pun arahnya.", "Puts any change first, whatever its direction."],
  Bonus6: ["Umur kabar ditambah bonus 6 menit bila ada perubahan.", "Adds a 6-minute bonus to changed news."], Bonus8: ["Umur kabar ditambah bonus 8 menit bila ada perubahan.", "Adds an 8-minute bonus to changed news."], Bonus12: ["Umur kabar ditambah bonus 12 menit bila ada perubahan.", "Adds a 12-minute bonus to changed news."],
  BonusAsim: ["Jalan tertutup mendapat bonus lebih besar daripada jalan yang dibuka lagi.", "Closed roads earn a larger bonus than reopened ones."], JEDA18: ["Mendahulukan perubahan sampai ada kabar yang berumur 18 menit.", "Puts changes first until some news turns 18 minutes old."],
  Tutup: ["Mendahulukan jalan tertutup, tetapi berhenti begitu ada kabar yang lewat batas umur.", "Puts closed roads first, but stops once any news is past the age limit."], Bebas: ["Jalan tertutup selalu boleh menyalip, tanpa kewajiban melunasi.", "Closed roads may always jump ahead, with nothing to repay."],
  "JEDA-P": ["Jalan tertutup boleh menyalip satu kali, lalu utangnya harus dilunasi.", "A closed road may jump ahead once, then the debt must be repaid."], "JEDA-PK": ["Seperti JEDA-P, dan ruas rumah sakit yang dibuka lagi ikut didahulukan.", "Like JEDA-P, and reopened hospital roads get priority too."], "JEDA-PA": ["Seperti JEDA-P, dengan batas umur yang mengikuti kondisi kanal.", "Like JEDA-P, with an age limit that follows channel quality."],
  "Opt-Biaya": ["Menimbang biaya kesalahan dan umur kabar pada setiap menit.", "Weighs error cost and age every minute."] };
const nm = (p) => NAMES[p][lang === "en" ? 1 : 0], why = (p) => WHY[p][lang === "en" ? 1 : 0];
const CTRL = [
  { k: "n", id: "Jumlah pos", en: "Number of posts", min: 4, max: 24, step: 1, f: (v) => nf(v) }, { k: "p", id: "Peluang kanal tersedia", en: "Channel availability", min: 40, max: 95, step: 5, f: (v) => v + "%" },
  { k: "out", id: "Lama jaringan putus", en: "Blackout length", min: 0, max: 60, step: 5, f: (v) => v + L(" menit", " min") }, { k: "flip", id: "Peluang status jalan berubah per menit", en: "Chance a road changes per minute", min: 0.5, max: 8, step: 0.5, f: (v) => pc(v, 1) },
  { k: "U", id: "Batas kabar basi (U)", en: "Stale news limit (U)", min: 8, max: 70, step: 1, f: (v) => v + "%" }, { k: "W", id: "Batas pos tertinggal (W)", en: "Neglected post limit (W)", min: 10, max: 80, step: 1, f: (v) => v + "%" },
  { k: "eps", id: "Toleransi pelanggaran", en: "Violation tolerance", min: 1, max: 40, step: 1, f: (v) => v + "%" }];
const PRE = { longgar: { t: ["Longgar", "Relaxed"], v: { n: 12, p: 80, out: 20, flip: 4, U: 16, W: 25, eps: 20 } }, ketat: { t: ["Ketat", "Strict"], v: { n: 12, p: 80, out: 20, flip: 4, U: 14, W: 20, eps: 5 } },
  lemah: { t: ["Kanal lemah", "Weak channel"], v: { n: 12, p: 50, out: 20, flip: 4, U: 40, W: 55, eps: 20 } }, besar: { t: ["24 pos", "24 posts"], v: { n: 24, p: 80, out: 20, flip: 4, U: 50, W: 60, eps: 20 } } };
const lab = Object.assign({ rs: false, auth: true }, PRE.longgar.v), UG = [12, 14, 16], WG = [15, 20, 25];
let tab = "lab", acc = null, accInfo = { done: 0, total: 1000 }, verdict = null, wk = null, wkId = 0;
function worker() { if (!wk) { wk = new Worker("assets/worker.js?v=" + V); wk.onmessage = onLab; wk.onerror = (e) => { $("#asalLab").textContent = L("Simulator gagal dimuat. Muat ulang halaman ini.", "The simulator failed to load. Please reload."); console.error(e.message); }; } return wk; }
function runLab() {
  const id = ++wkId; $("#bilahLab").style.width = "0";
  worker().postMessage({ type: "lab", id, name: "Dasar", runs: 1000, U: lab.U, W: lab.W, uGrid: UG, wGrid: WG, over: { n: lab.n, p: lab.p / 100, flip: lab.flip / 100, outStart: 51, outLen: lab.out, lifeline: lab.rs } });
}
let labT = 0; const runSoon = () => { clearTimeout(labT); labT = setTimeout(runLab, 160); };
function onLab(e) { const d = e.data; if (d.type !== "lab" || d.id !== wkId) return; acc = d.acc; accInfo = d; $("#bilahLab").style.width = 100 * d.done / d.total + "%"; drawLab(); }
function judge() {
  const rows = S.POLICIES.map((p) => { const a = acc[p], u = S.wilson(a.xU, a.n), w = S.wilson(a.xW, a.n), B = a.B / a.n; return { p, B, D: a.D / a.n, U: a.U / a.n, W: a.W / a.n, BRS: a.BRS / a.n, DRS: a.DRS / a.n, u, w, risk: Math.max(u[0], w[0]), hi: Math.max(u[2], w[2]), se: 1.96 * Math.sqrt(Math.max(0, a.B2 / a.n - B * B) / a.n) }; });
  rows.forEach((r) => (r.ok = r.hi <= lab.eps)); rows.sort((a, b) => b.ok - a.ok || (a.ok ? a.B - b.B : a.hi - b.hi || a.B - b.B));
  return { rows, win: rows[0].ok ? rows[0] : null, low: rows.reduce((a, b) => (b.B < a.B ? b : a)) };
}
const published = () => lab.flip === 4 && lab.out === 20 && !lab.rs && ((lab.n === 12 && (lab.p === 80 || lab.p === 50)) || (lab.n === 24 && lab.p === 80));
const pubName = () => (lab.n === 24 ? "Besar" : lab.p === 50 ? "Kanal50" : "Dasar");
function drawLab() {
  if (!acc) return; verdict = judge(); const { rows, win } = verdict, X = (v) => 168 + v / 100 * 440, ink = css("tinta"), dim = css("redup"), grid = css("garis"), H = 60 + rows.length * 31;
  let s = [0, 25, 50, 75, 100].map((v) => `<path d="M${X(v)} 40V${H - 12}" stroke="${grid}"/><text x="${X(v)}" y="30" text-anchor="middle" font-size="13" fill="${dim}">${v}%</text>`).join("");
  s += `<text x="168" y="12" font-size="13" font-weight="700" fill="${dim}">${L("Peluang melanggar batas U atau W", "Chance of breaking the U or W limit")}</text><text x="806" y="30" text-anchor="end" font-size="13" font-weight="700" fill="${dim}">${L("Rerata B", "Mean B")}</text>`;
  rows.forEach((r, i) => { const y = 46 + i * 31, w = win && r.p === win.p, c = r.ok ? css("mint") : css("verm");
    s += `<g opacity="${r.ok ? 1 : 0.72}">${w ? `<rect x="2" y="${y - 2}" width="814" height="29" rx="8" fill="${c}" opacity=".16"/>` : ""}<text x="10" y="${y + 17}" font-size="15" font-weight="${w ? 800 : 700}" fill="${ink}">${nm(r.p)}</text><rect x="${X(0)}" y="${y + 5}" width="${Math.max(2, X(r.risk) - X(0))}" height="15" rx="4" fill="${c}"/><path d="M${X(r.risk)} ${y + 12.5}H${X(r.hi)}M${X(r.hi)} ${y + 7}v11" stroke="${ink}" stroke-width="2"/><text x="806" y="${y + 17}" text-anchor="end" font-size="15" font-weight="800" fill="${ink}">${pc(r.B)}</text><title>${nm(r.p)}: U ${pc(r.u[0], 1)}, W ${pc(r.w[0], 1)}</title></g>`; });
  s += `<path d="M${X(lab.eps)} 36V${H - 10}" stroke="${css("amber")}" stroke-width="3" stroke-dasharray="7 5"/><text x="${X(lab.eps) + 6}" y="${H + 4}" font-size="13" font-weight="800" fill="${css("amber")}">${L("toleransi ", "tolerance ")}${lab.eps}%</text>`;
  $("#grafikLab").innerHTML = `<svg class="lebar-min" viewBox="0 0 820 ${H + 10}" role="img" aria-label="${L("Risiko pelanggaran 13 aturan", "Violation risk of 13 rules")}">${s}</svg>`;
  const pub = published(), done = accInfo.done, as = $("#asalLab"); as.classList.toggle("baru", !pub);
  let match = ""; if (pub && done === 1000) { const ref = DATA.base[pubName()], d = Math.max(...rows.map((r) => Math.abs(r.B - ref[r.p].B))); match = d < 1e-4 ? L("<b>Cocok dengan berkas penelitian.</b>", "<b>Matches the research file.</b>") : L("<b>Berbeda dari berkas penelitian.</b>", "<b>Differs from the research file.</b>"); }
  as.innerHTML = L(`${nf(done * 13)} evaluasi dihitung di perangkat Anda. `, `${nf(done * 13)} evaluations computed on your device. `) + (pub ? match : L("<b>Simulasi baru.</b> Kombinasi ini berada di luar 12 kondisi naskah.", "<b>New simulation.</b> This combination is outside the paper's 12 conditions."));
  drawMatrix(rows); if (tab !== "jejak") drawVerdict();
}
function drawMatrix(rows) {
  const heads = UG.map((g) => "U > " + g + "%").concat(WG.map((g) => "W > " + g + "%")), c1 = css("verm"), c0 = css("mint");
  $("#matriksLab").innerHTML = `<div class="matriks"><span class="nm">${L("Peluang melanggar", "Chance of breaking")}</span>${heads.map((h) => `<span>${h}</span>`).join("")}${S.POLICIES.map((p) => { const a = acc[p]; return `<span class="nm">${nm(p)}</span>` + a.vU.map((v, i) => [v, "U", UG[i]]).concat(a.vW.map((v, i) => [v, "W", WG[i]])).map(([v, k, g]) => { const q = 100 * v / a.n; return `<button type="button" data-k="${k}" data-v="${g}" class="${lab[k] === g ? "pilih-sel" : ""}" style="background:color-mix(in srgb,${c1} ${Math.round(q * 0.62)}%,color-mix(in srgb,${c0} 26%,var(--kertas)))" aria-label="${nm(p)}, ${k} > ${g}%">${pc(q, q > 0 && q < 10 ? 1 : 0)}</button>`; }).join(""); }).join("")}</div><p class="asal" style="margin-top:10px">${L("Klik sel untuk memakai batas itu.", "Click a cell to use that limit.")}</p>`;
}
$("#matriksLab").onclick = (e) => { const b = e.target.closest("[data-k]"); if (b) { lab[b.dataset.k] = +b.dataset.v; syncCtrl(); runLab(); } };
const valRow = (a, b) => `<div class="baris-nilai"><span>${a}</span><b>${b}</b></div>`;
function drawVerdict() {
  if (!verdict) return; const { rows, win, low } = verdict, v = $("#putusan"), best = win || rows[0]; v.className = "putusan" + (win ? "" : " tolak");
  let t;
  if (win) { t = why(win.p) + " "; t += low.p !== win.p ? L(`Aturan ${nm(low.p)} punya B lebih rendah (${pc(low.B)}), tetapi peluangnya melanggar batas Anda mencapai ${pc(low.risk, 1)}.`, `${nm(low.p)} has a lower B (${pc(low.B)}) but breaks your limits ${pc(low.risk, 1)} of the time.`) : L("Aturan ini juga yang rata-rata B-nya paling rendah dari semua aturan.", "It also has the lowest mean B of all rules."); }
  else t = L(`Yang paling mendekati adalah ${nm(best.p)}, dengan peluang pelanggaran sampai ${pc(best.hi, 1)}. Longgarkan batas atau tambah kapasitas kirim.`, `The closest is ${nm(best.p)}, which may break a limit up to ${pc(best.hi, 1)} of the time. Relax a limit or add sending capacity.`);
  v.innerHTML = `<div class="sub">${win ? L("Aturan yang disarankan", "Suggested rule") : L("Tidak ada aturan yang lolos", "No rule passes")}</div><h3>${win ? nm(win.p) : L("Batas ini belum bisa dipenuhi", "These limits cannot be met")}</h3><div class="angka">${pc(best.B)}</div><div class="sub">${L("rerata salah terbuka", "mean wrongly open")}</div><p>${t}</p><div class="ukur" style="--e:${lab.eps}%;--j:${clamp(best.hi, 1, 99)}%"><i></i></div><div class="kaki-ukur"><span>${L("risiko sampai ", "risk up to ")}${pc(best.hi, 1)}</span><span>${L("toleransi ", "tolerance ")}${lab.eps}%</span></div>`;
  let r = valRow(L("Kabar basi (U)", "Stale news (U)"), pc(best.U, 1)) + valRow(L("Pos paling tertinggal (W)", "Most neglected post (W)"), pc(best.W, 1)) + valRow(L("Salah tertutup (D)", "Wrongly closed (D)"), pc(best.D, 1)) + valRow(L("Aturan yang lolos", "Rules that pass"), nf(rows.filter((x) => x.ok).length) + L(" dari 13", " of 13"));
  if (lab.rs) { const k = rows.find((x) => x.p === "JEDA-PK"), q = rows.find((x) => x.p === "JEDA-P"); r += valRow(L("Ruas RS salah tertutup, JEDA-P ke PK", "Hospital roads wrongly closed, JEDA-P to PK"), pc(q.DRS) + " → " + pc(k.DRS)) + valRow(L("Ruas RS salah terbuka, JEDA-P ke PK", "Hospital roads wrongly open, JEDA-P to PK"), pc(q.BRS) + " → " + pc(k.BRS)); }
  if (!lab.auth) { const b = DATA.paket.Bitmap12_NoProv_24B; r += `<p class="asal" style="margin-top:10px">${L(`Tanpa bukti per pelapor, satu paket peta 12 pos mencapai B ${pc(b.B)} pada kondisi dasar penelitian. Kelemahannya, asal setiap laporan tidak bisa dibuktikan satu per satu.`, `Without per-reporter proof, one 12-post bitmap packet reaches B ${pc(b.B)} in the study's base condition. The catch: no single report can be traced to its sender.`)}</p>`; }
  $("#rincianPutusan").innerHTML = r;
}
function buildCtrl() {
  $("#kontrolLab").innerHTML = CTRL.map((c) => `<label class="geser"><span><span>${L(c.id, c.en)}</span><output data-o="${c.k}"></output></span><input type="range" class="penggaris" data-c="${c.k}" min="${c.min}" max="${c.max}" step="${c.step}"></label>`).join("") +
    `<label class="saklar"><input type="checkbox" data-t="rs"><span>${L("Utamakan 3 ruas rumah sakit", "Prioritise 3 hospital roads")}<small>${L("Memengaruhi JEDA-PK dan Biaya minimum", "Affects JEDA-PK and Minimum cost")}</small></span></label><label class="saklar"><input type="checkbox" data-t="auth"><span>${L("Setiap pelapor harus bisa dibuktikan", "Every reporter must be provable")}<small>${L("Matikan untuk melihat pilihan satu paket", "Turn off to see the single-packet option")}</small></span></label>`;
  $("#presetLab").innerHTML = Object.entries(PRE).map(([k, p]) => `<button type="button" class="tombol" data-p="${k}">${p.t[lang === "en" ? 1 : 0]}</button>`).join(""); syncCtrl();
}
function syncCtrl() {
  CTRL.forEach((c) => { $(`[data-c="${c.k}"]`).value = lab[c.k]; $(`[data-o="${c.k}"]`).textContent = c.f(lab[c.k]); }); $$("[data-t]").forEach((x) => (x.checked = lab[x.dataset.t]));
  $$("#presetLab button").forEach((b) => { const v = PRE[b.dataset.p].v; b.classList.toggle("aktif", !lab.rs && Object.keys(v).every((k) => v[k] === lab[k])); });
}
$("#kontrolLab").oninput = (e) => { const k = e.target.dataset.c, t = e.target.dataset.t; if (k) lab[k] = +e.target.value; else if (t) lab[t] = e.target.checked; syncCtrl(); if (t === "auth") drawVerdict(); else runSoon(); };
$("#presetLab").onclick = (e) => { const b = e.target.closest("[data-p]"); if (b) { Object.assign(lab, PRE[b.dataset.p].v, { rs: false }); syncCtrl(); runLab(); } };
function setTab(t) {
  tab = t; $$("#tabMeja button").forEach((b) => b.setAttribute("aria-selected", b.dataset.tab === t)); $("#paneLab").hidden = t === "jejak"; $("#paneJejak").hidden = t !== "jejak"; $("#presetLab").hidden = t === "jejak";
  $("#grafikLab").hidden = t !== "lab"; $("#matriksLab").hidden = t !== "matriks"; $("#btnUnduh").hidden = t === "jejak"; if (t === "jejak") drawTrace(); else drawVerdict();
}
$("#tabMeja").onclick = (e) => { const b = e.target.closest("[data-tab]"); if (b) setTab(b.dataset.tab); };
redraw.push(buildCtrl, drawLab);

/* 180-minute trace */
const KOND = { Dasar: ["Dasar", "Base"], Kanal50: ["Kanal 50%", "50% channel"], ACK20: ["Konfirmasi hilang 20%", "20% confirmations lost"], ACKblok: ["Konfirmasi mati 15 menit", "Confirmations down 15 min"], Lambat: ["Sebagian kiriman terlambat", "Some deliveries late"], Serentak: ["Enam ruas putus serentak", "Six roads cut at once"], Jarang: ["Pengamatan tiap 5 menit", "Observed every 5 min"], Pulih: ["Kanal pulih perlahan", "Slow channel recovery"], Besar: ["24 pos", "24 posts"], Gilbert: ["Gangguan beruntun", "Bursty channel"], KoridorRS: ["Prioritas rumah sakit", "Hospital priority"], Badai8: ["Perubahan 8% per menit", "8% changes per min"] };
const tr = { c: "Dasar", p: "JEDA-PA", s: 100 }; let tA, tB;
function runTrace() { const c = S.scenario(tr.c), p = S.createPath(tr.s, c); tA = S.run(p, "JEDA18", c, true); tB = S.run(p, tr.p, c, true); }
function drawTrace() {
  if (!tB) runTrace(); const m = +$("#slJ").value, ink = css("tinta"), dim = css("redup"), g = css("garis"), n = tB.rows[0].truth.length;
  const mx = Math.max(3, ...tA.rows.map((r) => r.fo), ...tB.rows.map((r) => r.fo)), X = (t) => 46 + (t - 1) / 179 * 760, Y = (v) => 262 - v / mx * 214;
  const line = (rows) => rows.map((r, i) => (i ? `H${X(r.t).toFixed(1)}V${Y(r.fo).toFixed(1)}` : `M${X(1)} ${Y(r.fo)}`)).join("");
  let s = `<rect x="${X(51)}" y="40" width="${X(71) - X(51)}" height="222" fill="${css("verm")}" opacity=".13"/><text x="${(X(51) + X(71)) / 2}" y="34" text-anchor="middle" font-size="13" font-weight="700" fill="${css("verm")}">${L("jaringan putus", "network down")}</text>`;
  for (let v = 0; v <= mx; v += Math.ceil(mx / 5)) s += `<path d="M46 ${Y(v)}H806" stroke="${g}"/><text x="36" y="${Y(v) + 5}" text-anchor="end" font-size="13" fill="${dim}">${v}</text>`;
  [1, 30, 60, 90, 120, 150, 180].forEach((t) => (s += `<text x="${X(t)}" y="284" text-anchor="middle" font-size="13" fill="${dim}">${t}</text>`));
  s += `<path d="${line(tA.rows)}" fill="none" stroke="${dim}" stroke-width="2" stroke-dasharray="5 4"/><path d="${line(tB.rows)}V262H46Z" fill="${css("mint")}" opacity=".16"/><path d="${line(tB.rows)}" fill="none" stroke="${css("mint")}" stroke-width="3"/>`;
  tB.rows.forEach((r) => { if (r.gate === "pinjam" && r.debt) s += `<path d="M${X(r.t)} 292l5 6-5 6-5-6z" fill="${css("amber")}"/>`; if (r.gate === "lunas") s += `<circle cx="${X(r.t)}" cy="314" r="3.4" fill="${css("cobalt")}"/>`; });
  s += `<path d="M${X(m)} 40V322" stroke="${ink}" stroke-width="2"/><circle cx="${X(m)}" cy="${Y(tB.rows[m - 1].fo)}" r="6" fill="${css("mint")}" stroke="${css("kertas")}" stroke-width="2"/>
  <g font-size="13" font-weight="700" fill="${ink}"><text x="46" y="16">${L("Jalan tertutup yang tampak terbuka", "Closed roads shown as open")}</text><path d="M330 12h24" stroke="${css("mint")}" stroke-width="3"/><text x="360" y="16">${nm(tr.p)}</text><path d="M500 12h24" stroke="${dim}" stroke-width="2" stroke-dasharray="5 4"/><text x="530" y="16">JEDA 18</text><path d="M620 6l5 6-5 6-5-6z" fill="${css("amber")}"/><text x="630" y="16">${L("pinjam", "borrow")}</text><circle cx="700" cy="12" r="4" fill="${css("cobalt")}"/><text x="710" y="16">${L("lunas", "repay")}</text></g>`;
  $("#grafikJejak").innerHTML = `<svg class="lebar-min" viewBox="0 0 820 326" role="img" aria-label="${L("Jejak satu operasi", "Trace of one operation")}">${s}</svg>`;
  const r = tB.rows[m - 1]; $("#outJ").textContent = m; $("#selJejak").innerHTML = Array.from({ length: n }, (_, i) => { const t = r.truth[i], q = r.map[i]; return `<div class="${t && !q ? "bo" : t ? "tt" : q ? "bc" : ""}${r.chosen === i ? " kirim" : ""}">${two(i)}<small>${m - r.seen[i]} ${L("mnt", "min")}</small></div>`; }).join("");
  const v = $("#putusan"); v.className = "putusan" + (!r.link ? " tolak" : r.debt ? " ragu" : "");
  v.innerHTML = `<div class="sub">${L("Keputusan menit ", "Decision at minute ")}${m}</div><h3>${say(r)}</h3><p>${r.gate === "pinjam" && r.debt ? L("Pos yang dilangkahi sudah melewati batas umur, jadi giliran berikutnya wajib untuk pos tertua.", "The post it passed was already beyond the age limit, so the next turn must go to the oldest post.") : r.gate === "lunas" ? L("Relai tidak boleh meminjam lagi sebelum giliran ini selesai.", "The relay may not borrow again before this turn is done.") : !r.link ? L("Tidak ada celah kirim. Semua laporan disimpan di relai.", "No sending slot. All reports stay in the relay.") : why(tr.p)}</p>`;
  $("#rincianPutusan").innerHTML = valRow(L("Peta yang keliru saat ini", "Map errors right now"), nf(r.fo + r.fc) + L(" dari ", " of ") + n) + valRow(L("Batas umur kabar", "Age limit"), r.tau + L(" menit", " min")) + valRow(L("Utang giliran", "Turn debt"), r.debt ? 1 : 0) + valRow(L("B satu operasi ini", "B for this operation"), pc(tB.m.B)) + valRow("B JEDA 18", pc(tA.m.B)) + valRow(L("W satu operasi ini", "W for this operation"), pc(tB.m.W, 1));
}
function buildTrace() {
  const k = lang === "en" ? 1 : 0; $("#jKondisi").innerHTML = Object.keys(KOND).map((c) => `<option value="${c}"${c === tr.c ? " selected" : ""}>${KOND[c][k]}</option>`).join(""); $("#jAturan").innerHTML = S.POLICIES.map((p) => `<option value="${p}"${p === tr.p ? " selected" : ""}>${nm(p)}</option>`).join(""); if (tab === "jejak") drawTrace();
}
$("#jKondisi").onchange = (e) => { tr.c = e.target.value; runTrace(); drawTrace(); }; $("#jAturan").onchange = (e) => { tr.p = e.target.value; runTrace(); drawTrace(); };
$("#jBenih").oninput = (e) => { tr.s = clamp(Math.floor(+e.target.value || 0), 0, 999999); runTrace(); drawTrace(); }; $("#slJ").oninput = drawTrace;
redraw.push(buildTrace);

$("#btnUnduh").onclick = () => {
  if (!verdict) return; const { rows, win } = verdict, now = new Date().toLocaleString(lang === "en" ? "en-GB" : "id-ID");
  const html = `<!doctype html><html lang="${lang}"><meta charset="utf-8"><title>${L("Lembar keputusan JEDA", "JEDA decision sheet")}</title><style>body{font:15px/1.55 system-ui,sans-serif;max-width:760px;margin:40px auto;padding:0 20px;color:#0e1a26}h1{font-size:26px}h2{font-size:18px;margin-top:28px}table{border-collapse:collapse;width:100%}td,th{border-bottom:1px solid #bbb;padding:7px 8px;text-align:left}td:nth-child(n+2),th:nth-child(n+2){text-align:right}.w{font-weight:800;background:#dff5ee}</style>
  <h1>${L("Lembar keputusan penjadwalan posko", "Command post scheduling sheet")}</h1><p>${now}. ${published() ? L("Kondisi ini termasuk dalam naskah penelitian.", "This condition is part of the study.") : L("Simulasi baru di luar 12 kondisi naskah.", "New simulation outside the study's 12 conditions.")}</p><h2>${L("Kondisi dan batas", "Conditions and limits")}</h2><table>${CTRL.map((c) => `<tr><td>${L(c.id, c.en)}</td><td>${c.f(lab[c.k])}</td></tr>`).join("")}<tr><td>${L("Prioritas ruas rumah sakit", "Hospital road priority")}</td><td>${lab.rs ? L("Ya", "Yes") : L("Tidak", "No")}</td></tr></table>
  <h2>${win ? L("Aturan yang disarankan: ", "Suggested rule: ") + nm(win.p) : L("Tidak ada aturan yang memenuhi batas ini", "No rule meets these limits")}</h2><p>${win ? why(win.p) : ""}</p><table><tr><th>${L("Aturan", "Rule")}</th><th>B</th><th>U</th><th>W</th><th>${L("Risiko, batas atas", "Risk, upper bound")}</th><th></th></tr>${rows.map((r) => `<tr class="${win && r.p === win.p ? "w" : ""}"><td>${nm(r.p)}</td><td>${pc(r.B)}</td><td>${pc(r.U)}</td><td>${pc(r.W)}</td><td>${pc(r.hi, 1)}</td><td>${r.ok ? L("lolos", "pass") : L("gugur", "fail")}</td></tr>`).join("")}</table>
  <h2>${L("Cara memakai di posko", "How to use it at the post")}</h2><ol><li>${L("Kirim pesan SOS lewat jalur terpisah.", "Send SOS messages on the separate path.")}</li><li>${L("Bila masih ada utang, layani pos dengan kabar tertua.", "If a debt is open, serve the post with the oldest news.")}</li><li>${L("Bila tidak ada utang dan ada jalan baru tertutup, dahulukan kabar itu.", "If there is no debt and a road has just closed, send that first.")}</li><li>${L("Catat utang bila pos yang dilangkahi sudah melewati batas umur.", "Record a debt if the post you passed was beyond the age limit.")}</li></ol><p>${L(`Hasil ${nf(accInfo.done)} operasi simulasi. Belum diuji di lapangan (TRL 4).`, `Based on ${nf(accInfo.done)} simulated operations. Not field tested (TRL 4).`)}</p></html>`;
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([html], { type: "text/html" })); a.download = L("lembar-keputusan-jeda.html", "jeda-decision-sheet.html"); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
};

/* ---------- evidence ---------- */
function drawAdu() {
  const b = DATA.base.Dasar;
  $("#adu").innerHTML = ["Usia", "JEDA18", "Bebas", "JEDA-P", "JEDA-PA"].map((p) => `<div class="baris-adu${p === "JEDA-PA" ? " kami" : ""}"><div><b>${nm(p)}</b><small>${why(p)}</small></div>${[["B", L("Salah terbuka", "Wrongly open"), 13, "verm"], ["W", L("Pos paling tertinggal", "Most neglected post"), 28, "cobalt"]].map(([k, t, m, c]) => `<div class="batang"><span><span>${t}</span><span>${pc(b[p][k])}</span></span><div class="rel"><i style="--l:${100 * b[p][k] / m}%;background:var(--${c})"></i></div></div>`).join("")}</div>`).join("");
}
redraw.push(drawAdu);
function bars(labels, series, fmt) {
  const ink = css("tinta"), dim = css("redup"), mx = Math.max(...series.flatMap((s) => s.v)) * 1.15, W = 780, gw = W / labels.length, bw = Math.min(46, (gw - 18) / series.length); let s = "", lx = 20;
  series.forEach((q) => { s += `<rect x="${lx}" y="4" width="14" height="14" rx="4" fill="${q.c}"/><text x="${lx + 20}" y="16" font-size="15" font-weight="700" fill="${ink}">${q.n}</text>`; lx += 50 + q.n.length * 9; });
  labels.forEach((l, i) => { const x0 = 20 + i * gw + (gw - bw * series.length) / 2;
    series.forEach((q, j) => { const h = q.v[i] / mx * 230; s += `<rect x="${x0 + j * bw + 2}" y="${290 - h}" width="${bw - 4}" height="${h}" rx="5" fill="${q.c}"/><text x="${x0 + j * bw + bw / 2}" y="${283 - h}" text-anchor="middle" font-size="${bw < 40 ? 12 : 13.5}" font-weight="700" fill="${ink}">${fmt(q.v[i])}</text>`; });
    l.split("|").forEach((t, r) => (s += `<text x="${20 + i * gw + gw / 2}" y="${312 + r * 17}" text-anchor="middle" font-size="14" font-weight="600" fill="${dim}">${t}</text>`)); });
  return `<svg class="lebar-min" viewBox="0 0 820 336" role="img"><path d="M20 290H800" stroke="${css("garis-kuat")}" stroke-width="2"/>${s}</svg>`;
}
function curves(xs, xl, series, fmt, xt, y0) {
  const ink = css("tinta"), dim = css("redup"), all = series.flatMap((s) => s.v), mx = Math.max(...all) * 1.06, mn = y0 === undefined ? Math.min(...all) : y0, X = (i) => 64 + i / (xs.length - 1) * 730, Y = (v) => 280 - (v - mn) / (mx - mn) * 220; let s = "", lx = 64;
  for (let k = 0; k <= 4; k++) { const v = mn + (mx - mn) * k / 4; s += `<path d="M64 ${Y(v)}H794" stroke="${css("garis")}"/><text x="56" y="${Y(v) + 5}" text-anchor="end" font-size="13" fill="${dim}">${fmt(v)}</text>`; }
  xs.forEach((x, i) => { if (xl(x, i)) s += `<text x="${X(i)}" y="302" text-anchor="middle" font-size="14" fill="${dim}">${xl(x, i)}</text>`; });
  series.forEach((q) => { s += `<path d="${q.v.map((v, i) => (i ? "L" : "M") + X(i).toFixed(1) + " " + Y(v).toFixed(1)).join("")}" fill="none" stroke="${q.c}" stroke-width="3.2" stroke-linejoin="round"${q.d ? ` stroke-dasharray="${q.d}"` : ""}/>`; if (xs.length < 9) q.v.forEach((v, i) => (s += `<circle cx="${X(i)}" cy="${Y(v)}" r="4.5" fill="${q.c}"/>`)); s += `<path d="M${lx} 13h22" stroke="${q.c}" stroke-width="4"${q.d ? ` stroke-dasharray="${q.d}"` : ""}/><text x="${lx + 28}" y="18" font-size="15" font-weight="700" fill="${ink}">${q.n}</text>`; lx += 62 + q.n.length * 9; });
  return `<svg class="lebar-min" viewBox="0 0 820 336" role="img">${s}<text x="794" y="326" text-anchor="end" font-size="13.5" font-weight="600" fill="${dim}">${xt}</text></svg>`;
}
const PROFIL = ["14/20/5", "14/20/10", "14/20/20", "14/25/40", "16/25/10", "16/25/20"];
const TABS = [
  [["Data jalan nyata", "Real road data"], () => { const T = DATA.nyata.tunda, ks = ["12|normal", "12|putus", "24|normal", "24|putus"], a = T["24|normal"], d = (p, i) => nf(a[p][i], 1);
    return [bars(L("12 ruas|kanal lancar,12 ruas|putus 20 menit,24 ruas|kanal lancar,24 ruas|putus 20 menit", "12 roads|channel up,12 roads|20-minute outage,24 roads|channel up,24 roads|20-minute outage").split(","), [["JEDA18", "redup"], ["JEDA-P", "amber"], ["JEDA-PA", "mint"], ["Bebas", "cobalt"]].map(([p, c]) => ({ n: nm(p), c: css(c), v: ks.map((k) => T[k][p][0]) })), (v) => nf(v, 1)),
      L(`Rata-rata menit sampai kabar jalan tertutup tiba. Kami memutar ulang ${nf(DATA.nyata.data.perubahan)} perubahan status jalan nyata di British Columbia tahun 2012, dengan peluang terima LoRa hasil pengukuran peneliti lain di Medellín. Pada 24 ruas, JEDA-P dan JEDA-PA mengabarkannya dalam ${d("JEDA-PA", 0)} menit, sedangkan JEDA 18 butuh ${d("JEDA18", 0)} menit. Aturan Bebas sama cepatnya. Harganya, kabar jalan dibuka lagi datang lebih lambat: ${d("JEDA-P", 1)} menit dengan JEDA-P dan ${d("JEDA-PA", 1)} menit dengan JEDA-PA. Ini simulasi dengan data nyata, bukan uji lapangan. Memuat informasi berlisensi Open Government Licence – British Columbia.`,
        `Mean minutes until a closure report arrives. We replayed ${nf(DATA.nyata.data.perubahan)} real road status changes from British Columbia in 2012, with LoRa delivery rates that other researchers measured in Medellín. On 24 roads, JEDA-P and JEDA-PA deliver it in ${d("JEDA-PA", 0)} minutes, while JEDA 18 needs ${d("JEDA18", 0)}. The Unrestricted rule is just as fast. The price is slower news of reopened roads: ${d("JEDA-P", 1)} minutes with JEDA-P and ${d("JEDA-PA", 1)} with JEDA-PA. This is a simulation on real data, not a field test. Contains information licensed under the Open Government Licence – British Columbia.`)]; }],
  [["Skenario acak", "Random scenarios"], () => { const A = DATA.acak, f = (k, p) => nf(A[k][p], 3);
    return [bars(L("Salah terbuka|dinilai 5 kali lebih berat,Salah terbuka|dinilai 3 kali lebih berat", "Wrongly open|weighted 5 times,Wrongly open|weighted 3 times").split(","), [["JEDA-PA", "mint"], ["Opt-Biaya", "amber"], ["Bebas", "cobalt"], ["Tutup", "redup"]].map(([p, c]) => ({ n: nm(p), c: css(c), v: ["L5", "L3"].map((k) => A[k][p]) })), (v) => nf(v, 3)),
      L(`Seberapa jauh sebuah aturan tertinggal dari aturan terbaik pada 1.000 skenario baru yang diacak. Angkanya persentil ke-95, jadi hanya 5% skenario yang lebih buruk, dan makin kecil makin aman. Jika salah terbuka dinilai 5 kali lebih berat, JEDA-PA paling aman (${f("L5", "JEDA-PA")}, sedangkan Bebas ${f("L5", "Bebas")}). Jika bobotnya 3 kali, ${nm("Opt-Biaya")} lebih aman (${f("L3", "Opt-Biaya")}, sedangkan JEDA-PA ${f("L3", "JEDA-PA")}).`,
        `How far a rule falls behind the best rule across 1,000 new random scenarios. Values are 95th percentiles, so only 5% of scenarios are worse, and smaller is safer. When a wrongly open road counts 5 times, JEDA-PA is the safest (${f("L5", "JEDA-PA")}, against ${f("L5", "Bebas")} for Unrestricted). When it counts 3 times, ${nm("Opt-Biaya")} is safer (${f("L3", "Opt-Biaya")}, against ${f("L3", "JEDA-PA")} for JEDA-PA).`)]; }],
  [["Kapan JEDA dipilih", "When JEDA is chosen"], () => {
    const P = DATA.peta, rates = Object.keys(P.laju), isJ = (p) => p.startsWith("JEDA-"), all = rates.flatMap((r) => PROFIL.map((q) => P.laju[r][q])), ink = css("tinta"), dim = css("redup");
    let s = `<text x="14" y="22" font-size="14" font-weight="700" fill="${dim}">${L("Batas U / W / toleransi (%)", "Limits U / W / tolerance (%)")}</text><text x="806" y="22" text-anchor="end" font-size="14" font-weight="700" fill="${dim}">${L("Peluang jalan berubah per menit", "Chance a road changes per minute")}</text>`;
    rates.forEach((r, j) => { s += `<text x="${186 + j * 126 + 60}" y="50" text-anchor="middle" font-size="14" font-weight="700" fill="${ink}">${pc(r * 100, 1)}</text>`; });
    PROFIL.forEach((q, i) => { const y = 60 + i * 44; s += `<text x="14" y="${y + 25}" font-size="15" font-weight="700" fill="${ink}">${q.replaceAll("/", " / ")}</text>`;
      rates.forEach((r, j) => { const p = P.laju[r][q], on = isJ(p); s += `<rect x="${186 + j * 126}" y="${y}" width="120" height="38" rx="8" fill="${on ? css("mint") : css("garis")}"/><text x="${186 + j * 126 + 60}" y="${y + 24}" text-anchor="middle" font-size="12.5" font-weight="800" fill="${on ? css("kertas") : ink}">${nm(p)}</text>`; }); });
    return [`<svg class="lebar-min" viewBox="0 0 820 330" role="img" aria-label="${L("Aturan terpilih pada 30 kombinasi", "Chosen rule in 30 combinations")}">${s}</svg>`,
      L(`Setiap kotak adalah aturan dengan B terendah yang masih memenuhi batas. Aturan JEDA terpilih pada ${all.filter(isJ).length} dari ${all.length} kombinasi, terutama ketika jalan berubah 2% per menit. Saat jalan jarang berubah, aturan Bebas sudah cukup. Saat jalan sering berubah dan batasnya ketat, aturan Tutup lebih tepat. Pada 1.000 operasi baru, pilihan untuk batas 16 / 25 / 20 bergeser dari JEDA-PA ke ${P.benihBaru["16/25/20"]}.`,
        `Each cell is the rule with the lowest B that still meets the limits. A JEDA rule is chosen in ${all.filter(isJ).length} of ${all.length} combinations, mostly when roads change 2% per minute. When roads rarely change, the Unrestricted rule is enough. When roads change often and limits are strict, the Closure rule fits better. On 1,000 new operations the choice for limits 16 / 25 / 20 moved from JEDA-PA to ${P.benihBaru["16/25/20"]}.`)]; }],
  [["Gangguan antar-pos", "Coordination faults"], () => {
    const k = Object.keys(DATA.koordinasi), q = DATA.koordinasi, c = q.C_LossyIng20;
    return [bars(L("Ideal|,Terlambat|2 menit,Laporan hilang|20%,Kapasitas|dibagi,Kirim saat|berubah saja", "Ideal|,2-minute|delay,20% of reports|lost,Shared|capacity,Send only|on change").split(","), [["JEDA-P", "amber"], ["JEDA-PA", "mint"], ["Bebas", "cobalt"]].map(([p, c2]) => ({ n: nm(p), c: css(c2), v: k.map((x) => q[x].B[p]) })), (v) => nf(v, 2)),
      L(`Angka B dalam persen. Pada kondisi ideal, aturan Bebas sedikit lebih baik daripada JEDA-PA. JEDA-PA unggul saat laporan terlambat, kapasitas dibagi, atau pos hanya mengirim perubahan. Ketika 20% laporan hilang, selisih JEDA-PA dan Bebas hanya ${nf(Math.abs(c.PA.mean_diff), 3)} poin dan tidak bermakna secara statistik, sedangkan JEDA-P kalah ${nf(c.P.mean_diff, 2)} poin.`,
        `B in percent. In the ideal case the Unrestricted rule is slightly better than JEDA-PA. JEDA-PA wins when reports are late, capacity is shared, or posts send changes only. With 20% of reports lost, the gap between JEDA-PA and Unrestricted is just ${nf(Math.abs(c.PA.mean_diff), 3)} points and not statistically significant, while JEDA-P loses by ${nf(c.P.mean_diff, 2)} points.`)]; }],
  [["Kapasitas kirim", "Sending capacity"], () => { const ks = Object.keys(DATA.kapasitas);
    return [curves(ks, (x) => nf(+x, +x < 1 ? 1 : 0), [["JEDA18", "redup", "6 5"], ["JEDA-P", "amber"], ["JEDA-PA", "mint"], ["Bebas", "cobalt", "3 4"]].map(([p, c, d]) => ({ n: nm(p), c: css(c), d, v: ks.map((k) => DATA.kapasitas[k][p].B) })), (v) => pc(v, 0), L("kesempatan kirim per menit", "sending slots per minute"), 0),
      L(`Meminjam giliran paling berguna ketika kanal sempit. Pada satu kesempatan per menit, B turun dari ${pc(DATA.kapasitas["1.0"].JEDA18.B)} menjadi ${pc(DATA.kapasitas["1.0"]["JEDA-PA"].B)}. Pada empat kesempatan per menit, semua aturan hampir sama.`, `Borrowing helps most when the channel is tight. At one slot per minute B falls from ${pc(DATA.kapasitas["1.0"].JEDA18.B)} to ${pc(DATA.kapasitas["1.0"]["JEDA-PA"].B)}. At four slots per minute all rules are nearly equal.`)]; }],
  [["Ruas rumah sakit", "Hospital roads"], () => { const r = DATA.rs;
    return [bars(L("Salah terbuka,Salah tertutup,Salah terbuka|ruas RS,Salah tertutup|ruas RS", "Wrongly open,Wrongly closed,Wrongly open|hospital roads,Wrongly closed|hospital roads").split(","), [{ n: "JEDA-P", c: css("amber"), v: r.map((x) => x.mean_P) }, { n: "JEDA-PK", c: css("cobalt"), v: r.map((x) => x.mean_PK) }], (v) => pc(v)),
      L(`JEDA-PK lebih cepat mengabarkan ruas rumah sakit yang sudah dibuka, sehingga salah tertutupnya turun dari ${pc(r[3].mean_P)} ke ${pc(r[3].mean_PK)}. Harganya, salah terbuka di ruas yang sama naik dari ${pc(r[2].mean_P)} ke ${pc(r[2].mean_PK)}. Posko perlu menyetujui pertukaran ini lebih dulu.`, `JEDA-PK reports reopened hospital roads sooner, so wrongly closed time falls from ${pc(r[3].mean_P)} to ${pc(r[3].mean_PK)}. The price: wrongly open time on those roads rises from ${pc(r[2].mean_P)} to ${pc(r[2].mean_PK)}. The command post must accept that trade first.`)]; }],
  [["Gabung paket", "Bundling"], () => { const o = DATA.paket, ks = ["Single_JEDA-P_24B", "Bundle2_JEDA-P_40B", "Bundle4_Age_64B", "Bitmap12_NoProv_24B"];
    return [bars(L("JEDA-P|satu laporan,JEDA-P|dua laporan,Usia|empat laporan,Peta 12 pos|tanpa bukti", "JEDA-P|one report,JEDA-P|two reports,Age|four reports,12-post bitmap|no proof").split(","), [["B", "verm", L("Salah terbuka", "Wrongly open")], ["W", "cobalt", L("Pos tertinggal", "Neglected post")]].map(([k, c, n]) => ({ n, c: css(c), v: ks.map((x) => o[x][k]) })), (v) => pc(v, 1)),
      L("Semua pilihan memakai jatah waktu pancar yang sama. Menggabungkan laporan membuat pos lebih merata, tetapi salah terbuka naik. Peta 12 pos dalam satu paket paling baik pada kedua ukuran, dengan syarat posko rela kehilangan bukti asal setiap laporan.", "All options use the same airtime budget. Bundling serves posts more evenly but raises wrongly open time. A 12-post bitmap in one packet is best on both, provided the command post gives up proof of who sent each report.")]; }],
  [["Penapis kanal", "Channel filter"], () => { const per = Array.from({ length: 80 }, (_, i) => 2 * Math.pow(120, i / 79)), mag = (a, T) => { const w = 2 * Math.PI / T; return 20 * Math.log10(a / Math.sqrt(1 - 2 * (1 - a) * Math.cos(w) + (1 - a) ** 2)); }, mark = {}; [2, 5, 10, 30, 60, 120, 240].forEach((t) => { let b = 0; per.forEach((p, i) => { if (Math.abs(p - t) < Math.abs(per[b] - t)) b = i; }); mark[b] = t; });
    return [curves(per, (_, i) => mark[i] || "", [[0.1, "cobalt"], [0.2, "mint"], [0.35, "amber"]].map(([a, c]) => ({ n: "α = " + nf(a, 2), c: css(c), v: per.map((T) => mag(a, T)) })), (v) => nf(Math.round(v) || 0, 0) + " dB", L("periode gangguan (menit)", "disturbance period (minutes)")),
      L("JEDA-PA menilai kondisi kanal dengan penapis ini. Gangguan singkat diredam supaya batas umur tidak ikut bergoyang, sementara perubahan yang lama tetap terbaca. Dengan α = 0,20, penapis mencapai 90% nilai baru dalam 11 menit. Nilai ini kompromi, bukan yang terbaik untuk semua batas.", "JEDA-PA judges the channel with this filter. Short disturbances are damped so the age limit does not wobble, while lasting changes still register. With α = 0.20 it reaches 90% of a new level in 11 minutes. That value is a compromise, not the best for every limit.")]; }]
];
let ev = 0;
function drawEvidence() {
  $("#tabBukti").innerHTML = TABS.map((t, i) => `<button type="button" class="tombol" role="tab" data-e="${i}" aria-selected="${i === ev}">${t[0][lang === "en" ? 1 : 0]}</button>`).join("");
  const [svg, txt] = TABS[ev][1](); $("#grafikBukti").innerHTML = svg; $("#temuan").textContent = txt;
  const e = DATA.enumerasi, st = Object.values(e).reduce((a, x) => a + x.total_full_states_analyzed, 0);
  $("#buktiLain").innerHTML = valRow(L("Pesan uji jaringan lokal, tanpa selisih peta", "Local network messages, zero map mismatch"), nf(DATA.udp.datagrams_sent)) + valRow(L("Utang pulih setelah daya diputus (simulasi)", "Debts restored after a simulated power cut"), nf(DATA.udp.debt_preserved_across_reboot) + L(" dari ", " of ") + nf(DATA.udp.reboot_cycles_tested)) + valRow(L("Keadaan diperiksa satu per satu (2 sampai 4 pos)", "States checked one by one (2 to 4 posts)"), nf(st)) + valRow(L("Lintasan pada program audit terpisah", "Paths in a separate audit program"), nf(DATA.ruangBersih.cleanroom_trajectories_verified))
    + valRow(L("Umur baterai menurut lembar data, 90% hitungan", "Battery life from datasheets, 90% of runs"), nf(DATA.batas.baterai.p5) + L("\u00a0sampai\u00a0", "\u00a0to\u00a0") + nf(DATA.batas.baterai.p95) + L("\u00a0hari", "\u00a0days")) + valRow(L("Memori flash biasa aus bila ditulis tiap menit, jadi utang disimpan di FRAM", "Ordinary flash wears out if written every minute, so debt is kept in FRAM"), nf(DATA.batas.flashHari) + L("\u00a0hari", "\u00a0days"));
}
$("#tabBukti").onclick = (e) => { const b = e.target.closest("[data-e]"); if (b) { ev = +b.dataset.e; drawEvidence(); } };
redraw.push(drawEvidence);

/* rerun everything */
const CASES = Object.keys(DATA.base), kisi = $("#kisi"); kisi.innerHTML = "<i></i>".repeat(156); let rerun = null, rr = { evals: 0, ok: 0, bad: 0, worst: 0, sec: 0, state: "siap" };
function drawRerun() {
  const h = $("#hasilUlang"); h.classList.toggle("baru", rr.bad > 0);
  h.innerHTML = rr.state === "siap" ? "" : rr.state === "jalan" ? L(`${nf(rr.evals)} dari 156.000 evaluasi. ${nf(rr.ok)} angka cocok.`, `${nf(rr.evals)} of 156,000 evaluations. ${nf(rr.ok)} figures match.`) : (rr.bad ? L(`<b>${nf(rr.bad)} angka berbeda.</b> `, `<b>${nf(rr.bad)} figures differ.</b> `) : L(`<b>Semua ${nf(rr.ok)} angka cocok.</b> `, `<b>All ${nf(rr.ok)} figures match.</b> `)) + L(`Selisih terbesar ${nf(rr.worst, 6)} poin, akibat pembulatan berkas. Selesai dalam ${nf(rr.sec, 1)} detik.`, `Largest gap ${nf(rr.worst, 6)} points, from rounding in the file. Finished in ${nf(rr.sec, 1)} seconds.`);
}
$("#btnUlangSemua").onclick = (e) => {
  const b = e.currentTarget; if (rerun) return; $$("i", kisi).forEach((x) => (x.className = "")); rr = { evals: 0, ok: 0, bad: 0, worst: 0, sec: 0, state: "jalan" }; b.disabled = true; drawRerun(); rerun = new Worker("assets/worker.js?v=" + V);
  rerun.onmessage = (m) => { const d = m.data; rr.evals = d.evals; if (d.detik) rr.sec = d.detik;
    if (d.type === "kondisi") { const c = CASES.indexOf(d.name); S.POLICIES.forEach((p, i) => { let good = true; for (const k in d.sum[p]) { const g = Math.abs(d.sum[p][k] - DATA.base[d.name][p][k]); rr.worst = Math.max(rr.worst, g); if (g < 1e-4) rr.ok++; else { rr.bad++; good = false; } } kisi.children[c * 13 + i].className = good ? "ok" : "beda"; }); }
    if (d.type === "selesai") { rr.state = "selesai"; rerun.terminate(); rerun = null; b.disabled = false; tick(990); } drawRerun(); };
  rerun.postMessage({ type: "semua", id: 1, names: CASES });
};
redraw.push(drawRerun);

/* ---------- cost ---------- */
const unitCost = DATA.bom.slice(0, 6).reduce((a, x) => a + x.satuan_rp, 0), kit = DATA.bom[6].total_rp;
function drawCost() {
  const u = +$("#sUnit").value, r = +$("#sLaju").value, sf = +$("#sSf").value, f = +$("#sPadat").value / 100, sun = +$("#sSurya").value, E = DATA.energi;
  const toa = DATA.lora.find((x) => x.sf === sf), duty = toa.toa_tx_ms * r / 600, load = E.low_power_wh_per_day * (1 - f) + E.high_load_wh_per_day * f, h = 16.32 / load * 24, solar = 10 * sun * 0.65;
  $("#oUnit").textContent = nf(u); $("#oLaju").textContent = nf(r, 1); $("#oSf").textContent = "SF" + sf; $("#oPadat").textContent = nf(f * 100) + "%"; $("#oSurya").textContent = nf(sun, 1) + L(" jam", " h");
  $("#totalBiaya").textContent = rp(u * unitCost + kit); const over = duty > 1;
  $("#rincianBiaya").innerHTML = valRow(L("Komponen per unit", "Components per unit"), rp(unitCost)) + valRow(L("Alat ukur dan cadangan, satu paket", "Test gear and spares, one kit"), rp(kit)) + valRow(L("Waktu pancar satu laporan", "Airtime per report"), nf(toa.toa_tx_ms, 1) + " ms") + valRow(L("Porsi waktu pancar, batas 1%", "Share of airtime, limit 1%"), `<span style="color:var(--${over ? "verm" : "mint"})">${pc(duty)} ${over ? L("melebihi batas", "over the limit") : L("aman", "within limit")}</span>`) + valRow(L("Laju tertinggi yang diizinkan", "Highest allowed rate"), nf(600 / toa.toa_tx_ms, 2) + L(" pesan/menit", " messages/min")) + valRow(L("Bertahan tanpa matahari", "Runs without sun"), h > 96 ? nf(h / 24, 1) + L(" hari", " days") : nf(h, 1) + L(" jam", " hours")) + valRow(L("Panen surya dibanding kebutuhan", "Solar yield versus need"), nf(solar, 1) + " / " + nf(load, 1) + " Wh") + `<p class="asal" style="margin-top:12px">${L("Angka daya berasal dari hitungan komponen dan harus diukur ulang pada perangkat fisik. Masa pakai pada porsi 0% mengandaikan penerima tidur terjadwal. Bila penerima selalu menyala, baterai bertahan sekitar 26 hari.", "Power figures are calculated from components and must be measured again on hardware. Runtime at 0% assumes the receiver sleeps on a schedule. With the receiver always on, the battery lasts about 26 days.")}</p>`;
}
$$("#biaya input").forEach((i) => (i.oninput = drawCost)); redraw.push(drawCost);

/* ---------- guided tour ---------- */
let turJam = 0, turAuto = false;
const TUR = [
  ["#alat", ["Lihat ke dalam relai", "Look inside the relay"], ["Lensa X-ray bergerak di atas perangkat. Arahkan penunjuk untuk memindahkannya.", "The X-ray lens drifts over the device. Move the pointer to steer it."], () => { select(-1); goExplode(0); }],
  ["#alat", ["Urai semuanya", "Take it all apart"], ["Dua belas bagian terpisah, masing-masing dengan nama dan tugasnya.", "Twelve separate parts, each with its name and job."], () => { follow(false); select(-1); goExplode(100); }],
  ["#alat", ["Ikuti satu pesan", "Follow one message"], ["Satu laporan melewati antena, radio, cip kunci, pengendali, memori, lalu layar.", "One report passes the antenna, radio, key chip, controller, memory and display."], () => { select(-1); goExplode(100); follow(true); }],
  ["#alat", ["Bagian terkecil yang menentukan", "The small part that decides"], ["Memori FRAM mengingat siapa yang harus dilayani berikutnya, bahkan setelah daya mati.", "FRAM remembers who is owed the next turn, even after a power cut."], () => { goExplode(100); select(6); }],
  ["#alur", ["Pinjam, catat, lunasi", "Borrow, record, repay"], ["Pos Selatan boleh menyalip karena jembatannya putus. Giliran berikutnya wajib untuk Pos Utara.", "Post South may jump ahead because its bridge is gone. The next turn must go to Post North."], () => {}],
  ["#tirai", ["Bandingkan dua peta", "Compare two maps"], ["Merah berarti jalan tertutup yang masih tampak aman. Geser pembatasnya.", "Red marks a closed road that still looks safe. Drag the divider."], () => { if (!playing && !reduced) $("#btnMainPeta").click(); }],
  ["#demo .meja", ["Coba batas yang ketat", "Try a strict limit"], ["Dengan toleransi 5%, JEDA-PA gugur dan aturan Tutup yang disarankan.", "At a 5% tolerance JEDA-PA fails and the Closure rule is suggested."], () => { setTab("lab"); Object.assign(lab, PRE.ketat.v, { rs: false }); syncCtrl(); runLab(); }],
  ["#bukti .dua-kartu", ["Ulangi penelitiannya", "Repeat the study"], ["Tekan tombol hijau untuk menghitung ulang 156.000 evaluasi di perangkat Anda.", "Press the green button to recompute 156,000 evaluations on your device."], () => {}]
];
let tur = -1;
function showTur(i) {
  clearTimeout(turJam); if (tur === 5 && playing) $("#btnMainPeta").click();
  tur = i; const on = i >= 0 && i < TUR.length; $("#tur").hidden = !on; document.body.classList.toggle("tur", on); if (!on) { tur = -1; return; }
  const [q, , , fn] = TUR[i]; fn(); labelTur(); if (turAuto && i < TUR.length - 1) turJam = setTimeout(() => showTur(tur + 1), i === 2 ? 22000 : 8000); if (q === "#alat") return; if (q === "#alur") { goStory(4, true); return; } const el = $(q), r = el.getBoundingClientRect(); scrollTo({ top: Math.max(0, scrollY + r.top - (q === "#alat" ? 0 : 90)), behavior: reduced ? "auto" : "smooth" });
}
function labelTur() { if (tur < 0) return; const k = lang === "en" ? 1 : 0; $("#turJudul").textContent = `${tur + 1}. ${TUR[tur][1][k]}`; $("#turIsi").textContent = TUR[tur][2][k]; $("#turSegmen").innerHTML = TUR.map((_, i) => `<i class="${i <= tur ? "ya" : ""}"></i>`).join(""); $("#turMundur").disabled = tur === 0; $("#turMaju").textContent = tur === TUR.length - 1 ? L("Selesai", "Finish") : L("Lanjut", "Next"); }
$("#btnTur").onclick = () => showTur(0); $("#turOtomatis").onclick = (e) => { turAuto = !turAuto; e.currentTarget.setAttribute("aria-pressed", turAuto); clearTimeout(turJam); if (turAuto) showTur(tur < TUR.length - 1 ? tur + 1 : 0); }; $("#turMaju").onclick = () => showTur(tur + 1); $("#turMundur").onclick = () => showTur(tur - 1); $("#turTutup").onclick = () => showTur(-1);

/* ---------- language, theme, menu ---------- */
function applyTheme() { const l = document.documentElement.classList.contains("light"); $("#btnTema").textContent = l ? L("Gelap", "Dark") : L("Terang", "Light"); $('meta[name="theme-color"]').content = l ? "#f3f1e8" : "#080c11"; }
function applyAll() {
  document.documentElement.lang = lang; document.title = L("JEDA: satu giliran untuk mengoreksi status jalan", "JEDA: one turn to correct road status");
  $$("[data-en]").forEach((el) => { if (el.dataset.id === undefined) el.dataset.id = el.textContent; el.textContent = lang === "en" ? el.dataset.en : el.dataset.id; });
  $("#btnBahasa").textContent = lang === "en" ? "ID" : "EN"; $("#btnBahasa").setAttribute("aria-label", lang === "en" ? "Ganti ke bahasa Indonesia" : "Switch to English"); applyTheme(); redraw.forEach((f) => f()); labelTur();
}
$("#btnBahasa").onclick = () => { lang = lang === "en" ? "id" : "en"; store.set("jedaBahasa", lang); applyAll(); };
$("#btnTema").onclick = () => { const l = document.documentElement.classList.toggle("light"); store.set("jedaTema", l ? "light" : "dark"); applyAll(); };
$("#btnMenu").onclick = (e) => { const o = $("#nav").classList.toggle("buka"); e.currentTarget.setAttribute("aria-expanded", o); };
$("#nav").onclick = () => { $("#nav").classList.remove("buka"); $("#btnMenu").setAttribute("aria-expanded", "false"); };

applyAll(); setExplode(0); scrolled();
const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("ya"); io.unobserve(e.target); } }), { threshold: 0.08 });
$$(".muncul").forEach((x) => io.observe(x));
const labIo = new IntersectionObserver((e) => { if (e[0].isIntersecting) { labIo.disconnect(); runLab(); } }, { rootMargin: "800px" }); labIo.observe($("#demo"));
boot3d().then(bootStory);
})();
