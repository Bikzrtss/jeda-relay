"""Grafik naskah (Gambar 2, 3, B1) dari berkas JSON hasil. Jalankan: python generate_figures_v6.py"""
import json, os
import numpy as np
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.ticker import FuncFormatter
from scipy.signal import freqz

H = os.path.dirname(os.path.abspath(__file__))
load = lambda n: json.load(open(os.path.join(H, n), encoding="utf-8"))
r3, r5, r6 = load("jeda_exp_v3_results.json"), load("jeda_exp_v5_results.json"), load("jeda_exp_v6_results.json")
INK, MUTE, GRID = "#1A2E35", "#51606B", "#DDE3E6"
TEAL, ORANGE, GREY = "#007A6E", "#C2570C", "#6B7F99"
plt.rcParams.update({"font.family": ["Liberation Serif", "Times New Roman"], "mathtext.fontset": "stix", "font.size": 9.5,
    "axes.titlesize": 10, "axes.titleweight": "bold", "axes.labelsize": 9.5, "axes.edgecolor": MUTE, "axes.linewidth": .7,
    "text.color": INK, "axes.labelcolor": INK, "xtick.color": INK, "ytick.color": INK, "xtick.labelsize": 9, "ytick.labelsize": 9,
    "axes.spines.top": False, "axes.spines.right": False, "axes.grid": True, "grid.color": GRID, "grid.linewidth": .6, "axes.axisbelow": True})
koma = FuncFormatter(lambda v, _: f"{v:g}".replace(".", ",").replace("-", "−"))
W = 5.51  # lebar kolom teks 14 cm


def save(f, n):
    f.savefig(os.path.join(H, n), dpi=330); plt.close(f)


def kapasitas():
    e, caps = r3["exp3_capacity"], ["0.5", "1.0", "2.0", "4.0", "8.0"]
    f, ax = plt.subplots(1, 2, figsize=(W, 2.45))
    for a, k, t in ((ax[0], "buka", "(a) Salah terbuka, B (%)"), (ax[1], "W", "(b) Pos paling tertinggal, W (%)")):
        for m, lab, c, mk, ls in (("JEDA18", "JEDA 18", GREY, "o", "--"), ("Bebas", "Bebas", ORANGE, "s", "-"), ("JEDA-P", "JEDA-P", TEAL, "^", "-")):
            a.plot(range(5), [e[x][m][k][0] for x in caps], marker=mk, ls=ls, color=c, lw=1.7, ms=5.5, mec="white", mew=.6, label=lab)
        a.set_xticks(range(5), ["0,5", "1", "2", "4", "8"]); a.set_title(t, loc="left"); a.set_ylim(0); a.grid(axis="x", visible=False)
        a.set_xlabel("Kesempatan kirim per menit")
    h, l = ax[0].get_legend_handles_labels()
    f.legend(h, l, loc="upper center", ncol=3, frameon=False, fontsize=9.5)
    f.tight_layout(rect=(0, 0, 1, .91), w_pad=1.6); save(f, "fig_v6_kapasitas.png")


def risiko():
    a0, a1 = r6["pilihan"]["benih_utama"]["kebijakan"], r6["pilihan"]["luar_sampel"]["kebijakan"]
    nm = {"JEDA18": "JEDA 18", "Bonus6": "Bonus 6", "Bonus8": "Bonus 8", "Bonus12": "Bonus 12", "BonusAsim": "Asimetris"}
    ks = sorted(a0, key=lambda k: -a0[k]["U14"]["k"])
    f, ax = plt.subplots(figsize=(W, 3.05))
    for x in (5, 10, 20):
        ax.axvline(x, color=MUTE, lw=.9, ls=(0, (4, 3))); ax.text(x, len(ks) - .35, f"{x}%", ha="center", fontsize=9, color=INK)
    for y, k in enumerate(ks):
        p, lo, hi = a0[k]["U14"]["wilson"]
        ax.barh(y, p, height=.58, color=TEAL if k.startswith("JEDA-") else "#B4C0CB", lw=0)
        ax.plot([lo, hi], [y, y], color=INK, lw=1.1)
        q = a1[k]["U14"]["wilson"][0]
        ax.plot(q, y, "D", ms=4.3, color="white", mec=INK, mew=1)
        ax.text((hi if hi > 25 else 21.5) + 2, y, str(a0[k]["U14"]["k"]), va="center", fontsize=9)
    ax.set_yticks(range(len(ks)), [nm.get(k, k) for k in ks]); ax.set_ylim(-.6, len(ks) + .2); ax.set_xlim(0, 107); ax.grid(axis="y", visible=False)
    ax.set_xlabel("Operasi dengan U > 14% (%). Angka di kanan ialah jumlah per 1.000 operasi.")
    ax.plot([], [], "D", ms=4.3, color="white", mec=INK, label="Hasil 1.000 benih baru")
    ax.plot([], [], color=INK, lw=1.1, label="Interval Wilson 95%")
    ax.barh([0], [0], color=TEAL, label="Varian JEDA"); ax.barh([0], [0], color="#B4C0CB", label="Aturan pembanding")
    ax.legend(loc="upper right", bbox_to_anchor=(1, .97), frameon=True, edgecolor="none", fontsize=9)
    f.tight_layout(); save(f, "fig_v6_risiko.png")


def ewma():
    al = [.05, .10, .20, .35, .50]; col = ["#9DB7C9", "#6B93B5", TEAL, "#D98A3D", "#A33B1F"]; sty = [":", "--", "-", "-.", (0, (6, 2))]
    f, ax = plt.subplots(2, 2, figsize=(W, 3.95)); ax = ax.ravel()
    w = 2 * np.pi * np.logspace(-3, np.log10(.4999), 500)
    for a, c, s in zip(al, col, sty):
        _, h = freqz([a], [1, -(1 - a)], worN=w); lw = 2.3 if a == .2 else 1.3; lab = f"α = {a:.2f}".replace(".", ",")
        ax[0].semilogx(w / 2 / np.pi, 20 * np.log10(abs(h)), color=c, ls=s, lw=lw, label=lab)
        ax[1].semilogx(w / 2 / np.pi, np.degrees(np.angle(h)), color=c, ls=s, lw=lw)
        t = np.arange(31); ax[2].plot(t, .8 * (1 - a) ** t, color=c, ls=s, lw=lw)
    ax[0].axhline(-3.01, color=MUTE, lw=.8, ls=":"); ax[0].text(.00105, -5.6, "−3 dB", fontsize=9)
    ax[0].set_title("(a) Magnitudo (dB)", loc="left"); ax[1].set_title("(b) Fase (derajat)", loc="left")
    for a in ax[:2]: a.set_xlabel("Siklus per menit"); a.yaxis.set_major_formatter(koma)
    ax[2].set_title("(c) Taksiran q saat kanal putus", loc="left"); ax[2].set_xlabel("Menit sejak putus"); ax[2].yaxis.set_major_formatter(koma)
    ax[2].axhline(.08, color=MUTE, lw=.8, ls=":"); ax[2].text(30, .1, "respons 90%", ha="right", fontsize=9)
    e = r5["exp9b_oos_alpha_validation"]
    main = [U_MAIN[a] for a in al]
    ax[3].plot(range(5), main, "o-", color=TEAL, lw=1.6, ms=5, label="Benih utama")
    ax[3].plot(range(5), [e[str(a)]["oos_Dasar_U"] for a in al], "D--", color=ORANGE, lw=1.6, ms=4.5, label="Benih baru")
    ax[3].axhline(14, color=INK, lw=.9, ls=(0, (4, 3))); ax[3].set_xticks(range(5), ["0,05", "0,10", "0,20", "0,35", "0,50"])
    ax[3].text(4.1, 14.05, "batas 14%", ha="right", fontsize=9)
    ax[3].set_title("(d) Rerata U (%)", loc="left"); ax[3].set_xlabel("Koefisien α"); ax[3].yaxis.set_major_formatter(koma); ax[3].legend(frameon=False, fontsize=9, loc="lower left")
    h, l = ax[0].get_legend_handles_labels()
    f.legend(h, l, loc="upper center", ncol=5, frameon=False, fontsize=9.2, handlelength=2.1, columnspacing=1.1)
    f.tight_layout(rect=(0, 0, 1, .945), w_pad=1.4, h_pad=.8); save(f, "fig_v6_ewma.png")


sw = r3["exp6_alpha_sweep"]
U_MAIN = {float(k): v["tua"][0] for k, v in sw["operational"]["Dasar"].items()}
if __name__ == "__main__":
    kapasitas(); risiko(); ewma()
