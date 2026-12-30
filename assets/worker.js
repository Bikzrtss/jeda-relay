/* Runs the simulator off the main thread. */
importScripts("sim.js?v=8");
const S = self.JedaSim;
let token = 0;
const yieldNow = () => new Promise((r) => setTimeout(r, 0));

self.onmessage = async (ev) => {
  const d = ev.data;
  if (d.type === "stop") { token++; return; }
  const my = ++token;
  if (d.type === "lab") {
    const c = S.scenario(d.name || "Dasar", d.over), acc = {};
    for (const p of S.POLICIES) acc[p] = { n: 0, B: 0, B2: 0, D: 0, U: 0, W: 0, BRS: 0, DRS: 0, vU: d.uGrid.map(() => 0), vW: d.wGrid.map(() => 0), xU: 0, xW: 0 };
    for (let s = 0; s < d.runs; s++) {
      const path = S.createPath(100 + s, c);
      for (const p of S.POLICIES) {
        const m = S.run(path, p, c), a = acc[p];
        a.n++; a.B += m.B; a.B2 += m.B * m.B; a.D += m.D; a.U += m.U; a.W += m.W; a.BRS += m.BRS; a.DRS += m.DRS;
        d.uGrid.forEach((g, i) => { if (m.U > g + 1e-9) a.vU[i]++; });
        d.wGrid.forEach((g, i) => { if (m.W > g + 1e-9) a.vW[i]++; });
        if (m.U > d.U + 1e-9) a.xU++; if (m.W > d.W + 1e-9) a.xW++;
      }
      if (s % 100 === 99 || s === d.runs - 1) { postMessage({ type: "lab", id: d.id, done: s + 1, total: d.runs, acc }); await yieldNow(); if (my !== token) return; }
    }
  } else if (d.type === "semua") {
    const t0 = performance.now(); let evals = 0;
    for (const name of d.names) {
      const c = S.scenario(name), sum = {};
      for (const p of S.POLICIES) sum[p] = { B: 0, D: 0, U: 0, W: 0, BRS: 0, DRS: 0 };
      for (let s = 100; s < 1100; s++) {
        const path = S.createPath(s, c);
        for (const p of S.POLICIES) { const m = S.run(path, p, c); evals++; for (const k in sum[p]) sum[p][k] += m[k]; }
        if (s % 100 === 99) { postMessage({ type: "maju", id: d.id, evals }); await yieldNow(); if (my !== token) return; }
      }
      for (const p of S.POLICIES) for (const k in sum[p]) sum[p][k] /= 1000;
      postMessage({ type: "kondisi", id: d.id, name, sum, evals, detik: (performance.now() - t0) / 1000 });
    }
    postMessage({ type: "selesai", id: d.id, evals, detik: (performance.now() - t0) / 1000 });
  }
};
