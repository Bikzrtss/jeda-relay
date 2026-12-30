/* JEDA simulator, port of research/jeda_sim_v2.py.
   Uses the same Mersenne Twister as Python's random.Random, so a given seed
   yields the same trajectory in the browser and in the research script.
   Runs in the page, in a Web Worker and in Node (tests/sim_parity.cjs). */
(function (root) {
  "use strict";

  const POLICIES = ["Usia", "Perubahan", "Bonus6", "Bonus8", "Bonus12", "BonusAsim",
    "JEDA18", "Tutup", "Bebas", "JEDA-P", "JEDA-PK", "JEDA-PA", "Opt-Biaya"];
  const LIFELINE = [0, 1, 2];
  const T = 180;

  /* ---- MT19937 seeded like CPython's Random(int) ---- */
  function Rng(seed) {
    const mt = this.mt = new Uint32Array(624);
    mt[0] = 19650218;
    for (let i = 1; i < 624; i++) {
      const s = mt[i - 1] ^ (mt[i - 1] >>> 30);
      mt[i] = Math.imul(1812433253, s) + i;
    }
    const key = [seed >>> 0];
    let i = 1, j = 0;
    for (let k = 624; k; k--) {
      const s = mt[i - 1] ^ (mt[i - 1] >>> 30);
      mt[i] = (mt[i] ^ Math.imul(s, 1664525)) + key[j] + j;
      i++; j++;
      if (i >= 624) { mt[0] = mt[623]; i = 1; }
      if (j >= key.length) j = 0;
    }
    for (let k = 623; k; k--) {
      const s = mt[i - 1] ^ (mt[i - 1] >>> 30);
      mt[i] = (mt[i] ^ Math.imul(s, 1566083941)) - i;
      i++;
      if (i >= 624) { mt[0] = mt[623]; i = 1; }
    }
    mt[0] = 0x80000000;
    this.idx = 624;
  }
  Rng.prototype.u32 = function () {
    const mt = this.mt;
    if (this.idx >= 624) {
      for (let k = 0; k < 624; k++) {
        const y = (mt[k] & 0x80000000) | (mt[(k + 1) % 624] & 0x7fffffff);
        mt[k] = mt[(k + 397) % 624] ^ (y >>> 1) ^ ((y & 1) ? 0x9908b0df : 0);
      }
      this.idx = 0;
    }
    let y = mt[this.idx++];
    y ^= y >>> 11;
    y ^= (y << 7) & 0x9d2c5680;
    y ^= (y << 15) & 0xefc60000;
    y ^= y >>> 18;
    return y >>> 0;
  };
  Rng.prototype.random = function () {
    const a = this.u32() >>> 5, b = this.u32() >>> 6;
    return (a * 67108864 + b) / 9007199254740992;
  };

  /* Scenario = one of the 12 published cases, optionally with overrides. */
  function scenario(name, over) {
    const c = {
      name, n: name === "Besar" ? 24 : 12, flip: name === "Badai8" ? 0.08 : 0.04,
      p: name === "Kanal50" ? 0.5 : 0.8, outStart: 51, outLen: 20,
      lifeline: name === "KoridorRS"
    };
    return Object.assign(c, over || {});
  }

  function createPath(seed, c) {
    const n = c.n, rng = new Rng(seed), fb = new Rng(seed + 1000000);
    let x = new Uint8Array(n), good = true;
    const path = new Array(T);
    for (let t = 1; t <= T; t++) {
      const nx = new Uint8Array(n);
      for (let i = 0; i < n; i++) nx[i] = x[i] ^ (rng.random() < c.flip ? 1 : 0);
      x = nx;
      if (c.name === "Serentak" && t === 65) for (let i = 0; i < 6; i++) x[i] = 1;
      let p;
      if (c.name === "Gilbert") {
        if (good) { if (rng.random() < 0.08) good = false; }
        else if (rng.random() < 0.18) good = true;
        p = good ? 0.9 : 0.15;
      } else {
        p = c.p;
        if (c.name === "Pulih" && t >= 71) p = Math.min(0.8, 0.2 + 0.01 * (t - 71));
      }
      const link = rng.random() < p && !(t >= c.outStart && t < c.outStart + c.outLen);
      const ack = !((c.name === "ACK20" && fb.random() < 0.2) || (c.name === "ACKblok" && t >= 71 && t <= 85));
      const delay = c.name === "Lambat" && fb.random() < 0.35 ? 3 : 0;
      path[t - 1] = { t, x, link, ack, delay, sample: c.name !== "Jarang" || t % 5 === 0 };
    }
    return path;
  }

  function analyticalTau(n, p, kappa) {
    const q = Math.max(0.35, Math.min(0.95, p));
    return Math.ceil(n / q + kappa * Math.sqrt(n * (1 - q)) / q);
  }

  const mod = (a, n) => ((a % n) + n) % n;

  /* Highest age among idx list; rotated tie-break for the adaptive family. */
  function oldest(list, age, t, n, rotate) {
    let best = list[0];
    for (let k = 1; k < list.length; k++) {
      const i = list[k];
      if (age[i] > age[best] || (rotate && age[i] === age[best] && -mod(i - t, n) > -mod(best - t, n))) best = i;
    }
    return best;
  }

  /* Returns [post, debt, gate]; gate names the branch that decided (for the UI). */
  function pick(mode, t, x, stamp, known, ackver, debt, tau, life, n) {
    const age = new Int32Array(n), cand = [];
    for (let i = 0; i < n; i++) { age[i] = t - ackver[i]; if (stamp > ackver[i]) cand.push(i); }
    if (!cand.length) return [-1, debt, "kosong"];
    const rot = mode === "JEDA-PK" || mode === "JEDA-PA" || mode === "Opt-Biaya";
    const head = oldest(cand, age, t, n, rot);
    if (mode === "Usia") return [head, false, "usia"];

    const byScore = (f) => {
      let b = cand[0], fb = f(b);
      for (let k = 1; k < cand.length; k++) { const v = f(cand[k]); if (v > fb) { b = cand[k]; fb = v; } }
      return b;
    };
    if (mode.startsWith("Bonus")) {
      const asim = mode === "BonusAsim", w = asim ? 6 : +mode.slice(5);
      return [byScore((i) => age[i] + (x[i] !== known[i] ? w + (asim && x[i] === 1 ? 6 : 0) : 0)), false, "skor"];
    }
    const diff = cand.filter((i) => x[i] !== known[i]);
    if (mode === "Perubahan") return [diff.length ? oldest(diff, age, t, n, rot) : head, false, "ubah"];
    if (mode === "Opt-Biaya") {
      const s = (i) => {
        const w = life[i] ? 2 : 1;
        const e = x[i] === 1 && known[i] === 0 ? 4 * w : x[i] === 0 && known[i] === 1 ? w : 0;
        return e + 0.25 * Math.max(0, age[i] - tau + 1);
      };
      let b = cand[0];
      for (const i of cand) {
        const d = s(i) - s(b);
        if (d > 0 || (d === 0 && (age[i] > age[b] || (age[i] === age[b] && -mod(i - t, n) > -mod(b - t, n))))) b = i;
      }
      return [b, false, "skor"];
    }
    const borrow = mode === "JEDA-P" || mode === "JEDA-PK" || mode === "JEDA-PA";
    if (borrow && debt) return [head, false, "lunas"];
    const expired = age[head] >= tau;
    if (expired && !(borrow || mode === "Bebas")) return [head, false, "usia"];
    if (mode !== "JEDA18") {
      if (mode === "JEDA-PK") {
        const crit = diff.filter((i) => x[i] === 1 || life[i]);
        if (crit.length) {
          const closing = crit.filter((i) => x[i] === 1);
          const j = oldest(closing.length ? closing : crit, age, t, n, true);
          return [j, expired && j !== head, "pinjam"];
        }
      } else {
        const closing = diff.filter((i) => x[i] === 1);
        if (closing.length) {
          const j = oldest(closing, age, t, n, rot);
          return [j, borrow && expired && j !== head, "pinjam"];
        }
      }
    }
    if (expired && mode !== "Bebas") return [head, false, "usia"];
    return [diff.length ? oldest(diff, age, t, n, rot) : head, false, diff.length ? "ubah" : "usia"];
  }

  /* B, D, U, W as percentages, exactly as defined in the paper. */
  function run(path, mode, c, trace) {
    const n = c.n;
    const known = new Uint8Array(n), remote = new Uint8Array(n), seen = new Int32Array(n), ackver = new Int32Array(n);
    const stale = new Int32Array(n), life = new Uint8Array(n);
    if (c.lifeline) for (const i of LIFELINE) if (i < n) life[i] = 1;
    let observed = new Uint8Array(n), stamp = 0, debt = false, q = 0.8;
    let a = 0, b = 0, old = 0, aRS = 0, bRS = 0, sent = 0;
    const due = {}, rows = trace ? [] : null;
    for (const s of path) {
      const t = s.t, x = s.x;
      q = 0.2 * (s.link ? 1 : 0) + 0.8 * q;
      const tau = mode === "JEDA-PA" ? Math.max(14, Math.min(36, analyticalTau(n, q, 1.5))) : (c.tau || 18);
      if (s.sample) { observed = x; stamp = t; }
      let chosen = -1, gate = "putus";
      const before = debt;
      if (s.link) {
        [chosen, debt, gate] = pick(mode, t, observed, stamp, known, ackver, debt, tau, life, n);
        if (chosen >= 0) {
          sent++;
          (due[t + s.delay] = due[t + s.delay] || []).push([chosen, stamp, observed[chosen], s.ack]);
        }
      }
      if (due[t]) {
        for (const [j, ver, v, conf] of due[t]) {
          if (ver > seen[j]) { remote[j] = v; seen[j] = ver; }
          if (conf && seen[j] > ackver[j]) { known[j] = remote[j]; ackver[j] = seen[j]; }
        }
        delete due[t];
      }
      let fo = 0, fc = 0;
      for (let i = 0; i < n; i++) {
        if (t - seen[i] >= 18) { old++; stale[i]++; }
        if (x[i] === 1 && remote[i] === 0) { fo++; if (i < 3) aRS++; }
        else if (x[i] === 0 && remote[i] === 1) { fc++; if (i < 3) bRS++; }
      }
      a += fo; b += fc;
      if (rows) rows.push({ t, truth: x, map: remote.slice(), seen: seen.slice(), chosen, debt, before, link: s.link, tau, q, fo, fc, gate });
    }
    const pct = 100 / (n * T);
    let worst = 0;
    for (let i = 0; i < n; i++) if (stale[i] > worst) worst = stale[i];
    const m = { B: a * pct, D: b * pct, U: old * pct, W: 100 * worst / T, BRS: 100 * aRS / (3 * T), DRS: 100 * bRS / (3 * T), sent };
    return rows ? { m, rows } : m;
  }

  function wilson(k, n) {
    if (!n) return [0, 0, 0];
    const z = 1.96, p = k / n, d = 1 + z * z / n;
    const c = (p + z * z / (2 * n)) / d, h = z * Math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / d;
    return [100 * p, 100 * Math.max(0, c - h), 100 * Math.min(1, c + h)];
  }

  root.JedaSim = { POLICIES, T, Rng, scenario, createPath, analyticalTau, pick, run, wilson };
  if (typeof module !== "undefined") module.exports = root.JedaSim;
})(typeof self !== "undefined" ? self : globalThis);
