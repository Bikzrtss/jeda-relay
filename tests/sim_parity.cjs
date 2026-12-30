/* The browser simulator must reproduce research/ringkas_v2.json.
   node tests/sim_parity.cjs [seeds]   default 1000 = full 156,000 evaluations */
const S = require("../assets/sim.js"), ref = require("../research/ringkas_v2.json"), v4 = require("../research/jeda_exp_v4_results.json");
const n = +process.argv[2] || 1000, map = { B: "buka", D: "tutup", U: "tua", W: "palingTertinggal", BRS: "bukaRS", DRS: "tutupRS" };
let checks = 0, worst = 0, evals = 0; const t0 = Date.now();
for (const name of Object.keys(ref)) {
  const c = S.scenario(name), sum = {}, viol = {};
  for (let s = 100; s < 100 + n; s++) {
    const path = S.createPath(s, c);
    for (const p of S.POLICIES) {
      const m = S.run(path, p, c); evals++;
      for (const k in map) (sum[p] = sum[p] || {})[k] = (sum[p][k] || 0) + m[k];
      const v = viol[p] = viol[p] || [0, 0]; v[0] += m.U > 14 + 1e-9; v[1] += m.W > 20 + 1e-9;
    }
  }
  if (n !== 1000) continue;
  for (const p of S.POLICIES) for (const k in map) {
    const d = Math.abs(sum[p][k] / n - ref[name][p][map[k]][0]); checks++; worst = Math.max(worst, d);
    if (d > 1e-4) { console.error("BEDA", name, p, k, sum[p][k] / n, ref[name][p][map[k]][0]); process.exitCode = 1; }
  }
  const cc = v4.exp8a_chance_constrained[name];
  if (cc) for (const p of S.POLICIES) [["viol_U14", 0], ["viol_W20", 1]].forEach(([k, i]) => {
    checks++; if (cc.policies[p][k].k !== viol[p][i]) { console.error("BEDA", name, p, k, viol[p][i], cc.policies[p][k].k); process.exitCode = 1; }
  });
}
console.log({ evals, checks, selisihTerbesar: worst, detik: (Date.now() - t0) / 1000 });
