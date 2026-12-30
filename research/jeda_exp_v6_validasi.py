"""JEDA v6: uji validasi tambahan untuk naskah GOLDEN QUILL 2027 (simulasi, bukan data lapangan).

  1. Validasi luar-sampel pilihan kebijakan Tabel 4 (13 kebijakan, benih 2000..2999).
  2. Sapuan laju perubahan status 0,4%..8% per menit (benih 100..1099).
  3. Pencatatan utang saat memilih vs saat ACK diterima pada ACK20 (benih 100..1099).
  4. Kehilangan laporan ke relai 0..50% dengan pengumpulan yang SAMA untuk semua aturan:
     tanpa ulang, dan dengan pengiriman saat status berubah + ulang lokal (benih 2000..2999).
  5. Batas EIRP 20 dBm pada model tautan dan otonomi baterai saat penerima selalu aktif.
Keluaran: jeda_exp_v6_results.json. Jalankan: python jeda_exp_v6_validasi.py
"""
import json, os, sys
from concurrent.futures import ProcessPoolExecutor
from random import Random
from statistics import mean
import jeda_sim_v2 as S
from jeda_exp_v3 import holm_adjust
from jeda_exp_v4 import paired_stats, wilson_ci

HERE = os.path.dirname(os.path.abspath(__file__))
IB, ID, IU, IW = (S.FIELDS.index(k) for k in ("buka", "tutup", "tua", "palingTertinggal"))
PROFILES = [("14/20/5", 14, 20, 5), ("14/20/10", 14, 20, 10), ("14/20/20", 14, 20, 20),
            ("14/25/40", 14, 25, 40), ("16/25/10", 16, 25, 10), ("16/25/20", 16, 25, 20)]


def path_rate(seed, rate):
    """Lintasan Dasar dengan laju perubahan status `rate`; identik dengan create_path saat rate=0,04."""
    rng, x, out = Random(seed), [0] * 12, []
    for t in range(1, 181):
        x = [v ^ int(rng.random() < rate) for v in x]
        link = (rng.random() < 0.80) and not (51 <= t <= 70)
        out.append((t, x, link, True, 0, True))
    return out


def job_rate(a):
    seed, rate = a
    p = path_rate(seed, rate)
    return [[m[i] for i in (IB, ID, IU, IW)] for m in (S.run_sim(p, k) for k in S.POLICIES)]


def summarise(rows):
    out = {}
    for j, k in enumerate(S.POLICIES):
        B, D, U, W = zip(*[r[j] for r in rows])
        n = len(B)
        o = {"B": mean(B), "D": mean(D), "U": mean(U), "W": mean(W)}
        for name, xs, lim in (("U14", U, 14), ("U16", U, 16), ("W20", W, 20), ("W25", W, 25)):
            c = sum(v > lim for v in xs)
            o[name] = {"k": c, "wilson": wilson_ci(c, n)}
        o["U14_or_W20"] = sum(u > 14 or w > 20 for u, w in zip(U, W))
        out[k] = o
    return out


def choose(s):
    res = {}
    for name, u, w, eps in PROFILES:
        for tag, ix in (("titik", 0), ("wilson", 2)):
            ok = [k for k in S.POLICIES if s[k][f"U{u}"]["wilson"][ix] <= eps and s[k][f"W{w}"]["wilson"][ix] <= eps]
            res[f"{name}_{tag}"] = min(ok, key=lambda k: s[k]["B"]) if ok else None
    return res


def job_ack(seed):
    """JEDA-P pada ACK20: utang dicatat saat memilih, atau hanya saat ACK diterima."""
    path = S.create_path(seed, "ACK20")
    out = []
    for on_ack in (False, True):
        n = 12
        known, ackver, remote, seen, by = ([0] * n for _ in range(5))
        debt, b = False, 0
        for t, truth, link, ack, _, _ in path:
            if link:
                j, nd = S.pick("JEDA-P", t, truth, t, known, ackver, debt)
                if not on_ack or ack:
                    debt = nd
                remote[j], seen[j] = truth[j], t
                if ack:
                    known[j], ackver[j] = truth[j], t
            for i, v in enumerate(truth):
                by[i] += t - seen[i] >= 18
                b += v == 1 and remote[i] == 0
        out.append((b * 100 / (n * 180), max(by) * 100 / 180))
    return out


ING = [("JEDA18", "ulang"), ("JEDA18", "rutin"), ("JEDA-P", "rutin"), ("JEDA-PA", "rutin"), ("Bebas", "rutin"),
       ("JEDA-P", "ulang"), ("JEDA-PA", "ulang"), ("Bebas", "ulang")]


def job_ing(a):
    """Dua segmen. 'rutin': tiap pos melapor tiap menit. 'ulang': melapor saat berubah atau
    10 menit sekali dan mengulang tiap menit sampai relai mengonfirmasi (skema benih = v5)."""
    seed, drop = a
    n, rng, r1, r2 = 12, Random(seed), Random(seed + 500000), Random(seed + 900000)
    x, truth, links, conf, hb = [0] * n, [], [], [0] * n, [0] * n
    rq = {"rutin": {}, "ulang": {}}
    for t in range(1, 181):
        x = [v ^ int(rng.random() < 0.04) for v in x]
        truth.append(x)
        links.append((rng.random() < 0.80) and not (51 <= t <= 70))
        for i in range(n):
            if r1.random() >= drop:
                rq["rutin"].setdefault(t, []).append((i, x[i], t))
            if (x[i] != conf[i] or t - hb[i] >= 10) and r2.random() >= drop:
                conf[i], hb[i] = x[i], t
                rq["ulang"].setdefault(t, []).append((i, x[i], t))
    out = []
    for mode, col in ING:
        known, ackver, remote, seen, by, rv, rs = ([0] * n for _ in range(7))
        debt, q, b = False, 0.80, 0
        borrow, adaptive = mode in ("JEDA-P", "JEDA-PA"), mode == "JEDA-PA"
        for t in range(1, 181):
            for i, v, s in rq[col].get(t, []):
                rv[i], rs[i] = v, s
            link = links[t - 1]
            q = 0.2 * link + 0.8 * q
            tau = max(14, min(36, S.analytical_tau(n, q))) if adaptive else 18
            cand = [i for i in range(n) if rs[i] > ackver[i]] if link else []
            if cand:
                key = (lambda i: (t - ackver[i], -((i - t) % n))) if adaptive else (lambda i: t - ackver[i])
                head = max(cand, key=key)
                diff = [i for i in cand if rv[i] != known[i]]
                clos = [i for i in diff if rv[i] == 1] if mode != "JEDA18" else []
                exp = t - ackver[head] >= tau
                nd = False
                if borrow and debt:
                    c = head
                elif exp and mode == "JEDA18":
                    c = head
                elif clos:
                    c = max(clos, key=key)
                    nd = borrow and exp and c != head
                elif exp and mode != "Bebas":
                    c = head
                else:
                    c = max(diff, key=key) if diff else head
                debt = nd
                remote[c] = known[c] = rv[c]
                seen[c] = ackver[c] = rs[c]
            for i, v in enumerate(truth[t - 1]):
                by[i] += t - seen[i] >= 18
                b += v == 1 and remote[i] == 0
        out.append((b * 100 / (n * 180), max(by) * 100 / 180))
    return out


def main():
    res = {}
    with ProcessPoolExecutor() as ex:
        oos = summarise(list(ex.map(job_rate, [(s, .04) for s in range(2000, 3000)], chunksize=25)))
        ins = summarise(list(ex.map(job_rate, [(s, .04) for s in range(100, 1100)], chunksize=25)))
        res["pilihan"] = {"benih_utama": {"kebijakan": ins, "pilihan": choose(ins)},
                          "luar_sampel": {"kebijakan": oos, "pilihan": choose(oos)}}
        res["laju"] = {}
        for r in (.004, .01, .02, .04, .08):
            s = summarise(list(ex.map(job_rate, [(q, r) for q in range(100, 1100)], chunksize=25)))
            res["laju"][str(r)] = {"kebijakan": s, "pilihan": choose(s)}
        a = list(ex.map(job_ack, range(100, 1100), chunksize=25))
        res["utang_ack"] = {k: {"B": mean(r[j][0] for r in a), "W": mean(r[j][1] for r in a)}
                            for j, k in enumerate(("saat_memilih", "saat_ack"))}
        res["segmen1"], tests = {}, []
        for d in (0, .10, .15, .20, .35, .50):
            z = list(ex.map(job_ing, [(q, d) for q in range(2000, 3000)], chunksize=25))
            col = {f"{m}|{c}": ([r[j][0] for r in z], [r[j][1] for r in z]) for j, (m, c) in enumerate(ING)}
            o = {"rerata": {k: [mean(v[0]), mean(v[1])] for k, v in col.items()}, "uji": {}}
            for c in ("rutin", "ulang"):
                for m in ("JEDA-P", "JEDA-PA"):
                    for ix, met in ((0, "B"), (1, "W")):
                        st = paired_stats(col[f"{m}|{c}"][ix], col[f"Bebas|{c}"][ix])
                        o["uji"][f"{m}-Bebas|{c}|{met}"] = st
                        tests.append(st)
            res["segmen1"][f"{d:.2f}"] = o
        for st, p in zip(tests, holm_adjust([s["p_raw"] for s in tests])):
            st["p_holm"] = p
    # EIRP = daya radio + antena 5 dBi - rugi kabel 2 dB; model jarak-log n = 3 sama dengan lora_budget.py
    link = {}
    for name, tx in (("rancangan_awal", 20.0), ("patuh_perangkat_ujung", 17.0)):
        pl = tx + 5.0 + 5.0 - 2.0 + 133.0
        link[name] = {"tx_dbm": tx, "eirp_dbm": tx + 3.0, "rugi_lintasan_maks_db": pl,
                      "jangkauan_terhalang_km": 0.1 * 10 ** ((pl - 25.0 - 71.8) / 30.0)}
    i_sleep = (0.371 * 118.0 + 0.500 * 12.0 + 0.150 * 45.0 + 58.979 * 1.8) / 60.0
    res["perangkat"] = {"tautan_sf10": link, "otonomi_hari": {
        k: 16.32 / (i * 3.2 * 24 / 1000) for k, i in
        (("penerima_terjadwal", i_sleep), ("penerima_selalu_aktif_5,3mA", i_sleep + 5.3))}}
    json.dump(res, open(os.path.join(HERE, "jeda_exp_v6_results.json"), "w"), indent=1)


if __name__ == "__main__":
    main()
