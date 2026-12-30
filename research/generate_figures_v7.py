"""Grafik v7: uji data jalan nyata dan skenario acak (Gambar 4), serta diagram Bode (Gambar B1).
Diagram alir dan diagram urutan dibuat dari jeda_alur_v7.html dan jeda_urutan_v7.puml."""
import json, os
import numpy as np
import matplotlib.pyplot as plt
from scipy.signal import freqz
import generate_figures_v6 as G
from generate_figures_v6 import INK, MUTE, TEAL, ORANGE, GREY, W, koma, save

plt.rcParams["font.family"] = "Liberation Serif"
r7 = G.load("jeda_exp_v7_results.json")
RULE = [("Usia", "Usia"), ("JEDA18", "JEDA 18"), ("Tutup", "Tutup"), ("Opt-Biaya", "Opt-Biaya"), ("Bebas", "Bebas"), ("JEDA-P", "JEDA-P"), ("JEDA-PA", "JEDA-PA")][::-1]


def ketahanan():
    f, ax = plt.subplots(1, 2, figsize=(W, 2.75), sharey=True)
    jalan = r7["putar_ulang"]["24|normal"]; acak = r7["skenario_acak"]["uji"]
    data = ([jalan[k]["tutup_rerata"] for k, _ in RULE], [acak[k]["L5"]["p95"] for k, _ in RULE])
    for a, v, t, xl, d in zip(ax, data, ("(a) 24 ruas, jalan nyata", "(b) 1.000 skenario uji"),
                              ("Menit sampai penutupan sampai di pusat", "Batas kerugian tambahan pada 95% kasus"), (2, 3)):
        a.barh(range(len(v)), v, height=.6, color=[TEAL if k.startswith("JEDA-") else "#AEB9C4" for k, _ in RULE])
        for y, x in enumerate(v):
            a.text(x + max(v) * .025, y, f"{x:.{d}f}".replace(".", ","), va="center", fontsize=9.5)
        a.set_title(t, loc="left"); a.set_xlabel(xl); a.set_xlim(0, max(v) * 1.2); a.grid(axis="y", visible=False); a.xaxis.set_major_formatter(koma)
    ax[0].set_yticks(range(len(RULE)), [n for _, n in RULE])
    f.tight_layout(w_pad=1.2); save(f, "fig_v7_ketahanan.png")


def bode():
    al = [.05, .10, .20, .35, .50]; col = ["#257DE0", "#F47230", "#007A5E", "#EE7FAC", "#6A4CE2"]; sty = [":", "--", "-", "-.", (0, (7, 2))]
    f = plt.figure(figsize=(W, 5.75)); gs = f.add_gridspec(3, 2, height_ratios=(1.35, 1.15, 1.05))
    mg, ph = f.add_subplot(gs[0, :]), f.add_subplot(gs[1, :])
    w = 2 * np.pi * np.logspace(-3, np.log10(.5), 600); x = w / 2 / np.pi
    for a, c, s in zip(al, col, sty):
        _, h = freqz([a], [1, -(1 - a)], worN=w); lw = 2.8 if a == .2 else 1.6; lab = f"α = {a:.2f}".replace(".", ",")
        mg.semilogx(x, 20 * np.log10(abs(h)), color=c, ls=s, lw=lw, label=lab); ph.semilogx(x, np.degrees(np.angle(h)), color=c, ls=s, lw=lw)
    b = .8; fc = np.arccos((1 + b * b - 2 * .04) / (2 * b)) / 2 / np.pi
    p = np.degrees(np.angle(.2 / (1 - b * np.exp(-2j * np.pi * fc))))
    for a in (mg, ph):
        a.set_xlim(1e-3, .5); a.axvspan(1e-3, fc, color=TEAL, alpha=.08, lw=0); a.axvline(fc, color=TEAL, lw=1, ls=(0, (4, 3)))
        a.set_xticks([1e-3, 1e-2, 1e-1, .5], ["0,001", "0,01", "0,1", "0,5"]); a.grid(which="minor", axis="x", lw=.35); a.yaxis.set_major_formatter(koma)
    mg.axhline(-3.01, color=MUTE, lw=1, ls=":")
    mg.plot(fc, -3.01, "o", ms=6.5, color=TEAL, mec="white"); ph.plot(fc, p, "o", ms=6.5, color=TEAL, mec="white")
    mg.annotate("Titik potong −3 dB (α = 0,20)\n0,036 siklus/menit ≈ sekali per 28 menit", (fc, -3.01), (.0012, -21), fontsize=9.5, arrowprops=dict(arrowstyle="->", color=INK, lw=.9))
    ph.annotate("Fase −39° pada titik potong", (fc, p), (.0012, -62), fontsize=9.5, arrowprops=dict(arrowstyle="->", color=INK, lw=.9))
    mg.set_ylabel("Penguatan (dB)"); mg.set_title("(a) Magnitudo: perubahan cepat diredam", loc="left"); mg.set_ylim(-34, 3)
    ph.set_ylabel("Fase (derajat)"); ph.set_title("(b) Fase: taksiran tertinggal dari keadaan kanal", loc="left"); ph.set_ylim(-78, 6); ph.set_xlabel("Frekuensi perubahan kanal (siklus per menit)")
    st, u = f.add_subplot(gs[2, 0]), f.add_subplot(gs[2, 1])
    t = np.arange(31)
    for a, c, s in zip(al, col, sty):
        st.plot(t, .8 * (1 - a) ** t, color=c, ls=s, lw=2.6 if a == .2 else 1.5)
    st.axhline(.08, color=MUTE, lw=.9, ls=":"); st.text(30, .1, "turun 90%", ha="right", fontsize=9)
    st.set_title("(c) Taksiran q saat kanal putus", loc="left"); st.set_xlabel("Menit sejak putus"); st.yaxis.set_major_formatter(koma); st.set_ylim(0); st.set_xlim(0, 30)
    e = G.r5["exp9b_oos_alpha_validation"]
    u.plot(range(5), [G.U_MAIN[a] for a in al], "o-", color=TEAL, lw=1.7, ms=5.5, label="Benih utama")
    u.plot(range(5), [e[str(a)]["oos_Dasar_U"] for a in al], "D--", color=ORANGE, lw=1.7, ms=5, label="Benih baru")
    u.axhline(14, color=INK, lw=1, ls=(0, (4, 3))); u.text(4.1, 14.06, "batas 14%", ha="right", fontsize=9)
    u.set_xticks(range(5), ["0,05", "0,10", "0,20", "0,35", "0,50"]); u.set_title("(d) Rerata U (%)", loc="left"); u.set_xlabel("Koefisien α"); u.yaxis.set_major_formatter(koma)
    u.legend(frameon=False, fontsize=9, loc="lower left")
    h, l = mg.get_legend_handles_labels(); f.legend(h, l, loc="upper center", ncol=5, frameon=False, fontsize=9.5, handlelength=2.3, columnspacing=1.2)
    f.tight_layout(rect=(0, 0, 1, .965), h_pad=.7, w_pad=1.4); save(f, "fig_v7_bode.png")


if __name__ == "__main__":
    ketahanan(); bode()
