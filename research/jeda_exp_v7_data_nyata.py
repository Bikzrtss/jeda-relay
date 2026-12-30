"""JEDA v7: uji dengan data terbuka dan skenario acak (tanpa data lapangan milik tim).

  A. Putar ulang penutupan jalan nyata: Historical DriveBC Events 2012, Pemerintah British Columbia
     (transisi_jalan_bc2012.csv dibuat oleh siapkan_data_v7.py).
  B. Peluang terima LoRa terukur: Gonzalez-Palacio et al. (2023), empat simpul 2,1-8,2 km.
  C. 2.000 skenario acak: 1.000 untuk memilih aturan bawaan, 1.000 lain untuk menguji pilihan itu.
Keluaran: jeda_exp_v7_results.json. Jalankan: python jeda_exp_v7_data_nyata.py
"""
import csv, json, os
from collections import defaultdict
from concurrent.futures import ProcessPoolExecutor
from datetime import datetime
from random import Random
import numpy as np
import jeda_sim_v2 as S

HERE = os.path.dirname(os.path.abspath(__file__))
PDR = {"2,1 km": .951, "3,4 km": .852, "5,3 km": .816, "8,2 km": .8635}
H = 240


def load():
    ev = defaultdict(list)
    for r in csv.DictReader(open(os.path.join(HERE, "transisi_jalan_bc2012.csv"))):
        if r["status"] in ("0", "1"):
            m = int((datetime.fromisoformat(r["waktu"]) - datetime(2012, 1, 1)).total_seconds() // 60)
            ev[r["id"]].append((m, int(r["status"])))
    return {k: sorted(v) for k, v in ev.items()}


EV = load()
FOCUS = [(i, m, s) for i, v in EV.items() for m, s in v]


def window(k, n, seed, outage):
    """Satu perubahan nyata dan n-1 ruas dengan perubahan nyata terdekat waktunya; status diputar per menit."""
    i0, m0, _ = FOCUS[k]
    rng = Random(seed * 100003 + k)
    near = sorted((min(abs(m - m0) for m, _ in v), i) for i, v in EV.items() if i != i0)[:n - 1]
    ids = [i0] + [i for _, i in near]
    rng.shuffle(ids)
    start = m0 - rng.randint(61, 150)          # perubahan fokus jatuh pada menit 61..150
    p = rng.choice(list(PDR.values()))
    path, ch = [], []
    st = [next((s for m, s in reversed(EV[i]) if m <= start), 0) for i in ids]
    init = list(st)
    for t in range(1, H + 1):
        new = [next((s for m, s in reversed(EV[i]) if m <= start + t), 0) for i in ids]
        ch += [(t, j, new[j]) for j in range(n) if new[j] != st[j]]
        st = new
        path.append((t, st, rng.random() < p and not (outage and 51 <= t <= 70)))
    return init, path, ch


def replay(init, path, ch, mode):
    n = len(init)
    known, remote, ackver, seen, by = list(init), list(init), [0] * n, [0] * n, [0] * n
    debt, q = False, .8
    wait = {(t, j): v for t, j, v in ch}
    dl = []
    for t, x, link in path:
        q = .2 * link + .8 * q
        tau = max(14, min(36, S.analytical_tau(n, q))) if mode == "JEDA-PA" else 18
        if link:
            c, debt = S.pick(mode, t, x, t, known, ackver, debt, tau=tau, n=n)
            known[c] = remote[c] = x[c]
            ackver[c] = seen[c] = t
        for (t0, j), v in list(wait.items()):
            if t0 <= t and (remote[j] == v or x[j] != v):
                dl.append((v, t - t0)); del wait[(t0, j)]
        for j in range(n):
            by[j] += t - seen[j] >= 18
    dl += [(v, H - t0) for (t0, j), v in wait.items()]
    return dl, sum(by) * 100 / (n * H), max(by) * 100 / H


def job_replay(a):
    k, n, outage = a
    out = []
    for seed in range(20):
        w = window(k, n, seed, outage)
        out.append([replay(*w, m) for m in S.POLICIES])
    return out


def scen(i):
    """Skenario acak ke-i. Rentang mencakup nilai terukur di data B dan kondisi yang jauh lebih buruk."""
    r = Random(77_000_000 + i)
    return {"n": r.randint(6, 24), "laju": 10 ** r.uniform(np.log10(.002), np.log10(.08)), "p": r.uniform(.5, .97),
            "putus": r.randint(0, 60), "ack": r.uniform(0, .3)}


def job_scen(i):
    c = scen(i)
    acc = np.zeros((len(S.POLICIES), 5))
    for s in range(10):
        rng, fb = Random(i * 1000 + s), Random(i * 1000 + s + 500_000_007)
        x, path = [0] * c["n"], []
        for t in range(1, 181):
            x = [v ^ int(rng.random() < c["laju"]) for v in x]
            path.append((t, x, rng.random() < c["p"] and not (51 <= t < 51 + c["putus"]), fb.random() >= c["ack"], 0, True))
        for j, m in enumerate(S.POLICIES):
            r = S.run_sim(path, m)
            acc[j] += [r[S.FIELDS.index(k)] for k in ("buka", "tutup", "palingTertinggal", "riskRho3", "riskRho5")]
    return (acc / 10).tolist()


def main():
    res = {"data": {"perubahan": len(FOCUS), "penutupan": sum(s == 1 for *_, s in FOCUS), "peristiwa": len(EV), "pdr": PDR}}
    with ProcessPoolExecutor() as ex:
        res["putar_ulang"] = {}
        for n in (12, 24):
            for outage in (False, True):
                z = [w for r in ex.map(job_replay, [(k, n, outage) for k in range(len(FOCUS))], chunksize=4) for w in r]
                o = {}
                for j, m in enumerate(S.POLICIES):
                    cl = [d for w in z for v, d in w[j][0] if v == 1]
                    op = [d for w in z for v, d in w[j][0] if v == 0]
                    o[m] = {"tutup_rerata": np.mean(cl), "tutup_p95": np.percentile(cl, 95), "tutup_maks": max(cl), "buka_rerata": np.mean(op),
                            "buka_p95": np.percentile(op, 95), "U": np.mean([w[j][1] for w in z]), "W": np.mean([w[j][2] for w in z]), "n": len(cl)}
                res["putar_ulang"][f"{n}|{'putus' if outage else 'normal'}"] = o
        a = np.array(list(ex.map(job_scen, range(2000), chunksize=10)))      # skenario x aturan x ukuran
    np.save("/tmp/v7_scen.npy", a)
    reg = a - a.min(axis=1, keepdims=True)
    o = {}
    for part, sl in (("latih", slice(0, 1000)), ("uji", slice(1000, 2000))):
        o[part] = {m: {name: {"rerata": reg[sl, j, ix].mean(), "p95": np.percentile(reg[sl, j, ix], 95), "maks": reg[sl, j, ix].max(),
                              "nilai": a[sl, j, ix].mean()}
                       for ix, name in enumerate(("B", "D", "W", "L3", "L5"))} for j, m in enumerate(S.POLICIES)}
        for name in ("L3", "L5"):
            o[part][f"pilihan_{name}_p95"] = min(S.POLICIES, key=lambda m: o[part][m][name]["p95"])
            o[part][f"pilihan_{name}_rerata"] = min(S.POLICIES, key=lambda m: o[part][m][name]["rerata"])
    res["skenario_acak"] = o
    json.dump(res, open(os.path.join(HERE, "jeda_exp_v7_results.json"), "w"), indent=1, default=float)


if __name__ == "__main__":
    main()
