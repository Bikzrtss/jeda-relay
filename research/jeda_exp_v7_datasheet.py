"""JEDA v7: ketelitian alat menurut lembar data, dan uji kanal dengan peluang terima terukur.

Tidak ada pengukuran milik tim di sini. Batas galat berasal dari lembar data pabrikan; rentang yang
diasumsikan tim ditandai ASUMSI. Keluaran: jeda_exp_v7_datasheet.json.
"""
import json, os
from concurrent.futures import ProcessPoolExecutor
from random import Random
import numpy as np
import jeda_sim_v2 as S

HERE = os.path.dirname(os.path.abspath(__file__))
PDR = {"2,1 km": .951, "3,4 km": .852, "5,3 km": .816, "8,2 km": .8635}   # Gonzalez-Palacio et al. (2023)
KEYS = ("buka", "tutup", "tua", "palingTertinggal")


def job(a):
    seed, p = a
    rng, x, path = Random(seed), [0] * 12, []
    for t in range(1, 181):
        x = [v ^ int(rng.random() < .04) for v in x]
        path.append((t, x, rng.random() < p and not 51 <= t <= 70, True, 0, True))
    return [[S.run_sim(path, m)[S.FIELDS.index(k)] for k in KEYS] for m in S.POLICIES]


def kanal():
    out = {}
    with ProcessPoolExecutor() as ex:
        for name, p in PDR.items():
            z = np.array(list(ex.map(job, [(s, p) for s in range(3000, 4000)], chunksize=20)))
            out[name] = {m: dict(zip("BDUW", z[:, j].mean(0))) for j, m in enumerate(S.POLICIES)}
            out[name]["p"] = p
    return out


def alat(n=200_000):
    g = np.random.default_rng(2027)
    r = {}
    # DS3231: +-3,5 ppm (-40..85 C) dan penuaan +-1 ppm pada tahun pertama
    ppm = 3.5 + 1.0
    r["jam"] = {"ppm": ppm, "galat_180menit_s": ppm * 1e-6 * 10800, "galat_30hari_s": ppm * 1e-6 * 30 * 86400,
                "hari_sampai_beda_30s": 30 / (2 * ppm * 1e-6) / 86400}
    # INA226: galat penguatan 0,1%, offset 10 uV; resistor pirau 1% (ASUMSI)
    r["arus"] = {f"{R} ohm": {f"{i} mA": 100 * (.011 + 10e-6 / R / (i * 1e-3)) for i in (1.8, 2.71, 118)} for R in (.01, .1)}
    # E-Ink 1.000.000 penyegaran, jeda anjuran >= 180 s; F-RAM 1e14; flash NOR 1e5 siklus per sektor
    y = 365.25 * 1440
    r["layar_tahun"] = {"tiap 1 menit": 1e6 / y, "tiap 3 menit": 3e6 / y}
    r["memori"] = {"flash_hari_1_tulis_per_menit": 1e5 / 1440, "fram_tahun": 1e14 / y}
    # Baterai: rata-rata arus dengan rentang ASUMSI pada arus tidur dan kapasitas pakai
    tx, tid, cap = g.uniform(.9, 1.1, n) * 118, g.uniform(1.4, 2.6, n), g.uniform(.70, .90, n) * 6000
    pub = g.integers(0, 3, n)                                     # 0-2 kiriman ulang per menit
    i = (.371 * tx * (1 + pub) + .5 * 12 * (1 + pub) + .15 * 45 + (58.979 - .871 * pub) * tid) / 60
    h = cap / i / 24
    r["baterai_hari"] = dict(zip(("p5", "p50", "p95"), np.percentile(h, [5, 50, 95])))
    c = {"arus_tidur": tid, "kiriman_ulang": pub, "kapasitas": cap, "arus_pancar": tx}
    r["baterai_korelasi"] = {k: float(np.corrcoef(v, h)[0, 1]) for k, v in c.items()}
    # Radio: rugi lintasan model tim (n=3) dan hasil ukur gamma=2,739, K=1,75, RMSE 2,46 dB (Medellin)
    r["radio"] = {f"{d} km": {"model_tim": 71.8 + 30 * np.log10(d / .1), "ukur": 1.75 + 27.39 * np.log10(d * 1000)} for d in (2.1, 5.3, 8.2)}
    return r


if __name__ == "__main__":
    res = {"alat": alat(), "kanal_terukur": kanal()}
    json.dump(res, open(os.path.join(HERE, "jeda_exp_v7_datasheet.json"), "w"), indent=1, default=float)
    print(json.dumps(res["alat"], indent=1, default=float))
    for k, v in res["kanal_terukur"].items():
        print(k, {m: {a: round(b, 2) for a, b in v[m].items()} for m in ("JEDA18", "Tutup", "Bebas", "JEDA-P", "JEDA-PA")})
