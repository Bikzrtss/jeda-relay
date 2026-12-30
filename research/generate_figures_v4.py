r"""
Generates all upgraded V4 publication-grade 300-DPI scientific figures from verified v3 + v4 data:
  1. fig_chance_constrained_v4.png  (NEW #1 Chairman-requested visual!):
     - Left: Horizontal bar chart of all 13 policies' violations per 1,000 runs P(U > 14%) with
       vertical tolerance guides at 5%, 10%, 20% and exact Wilson 95% CI whiskers!
     - Right: Chance-Constrained Frontier E[B] vs P(U > 14%) showing exact optimal winners
       at each tolerance tier (Tutup <=5-10%, Bonus Asim <=20%, JEDA-P <=40%, JEDA-PA at U<=16%).
  2. fig_bode_upgraded_v4.png (Upgraded 4-panel Bode Plot):
     - (a) Bode Magnitude |H(e^{j\omega})|, (b) Bode Phase + linear-vs-nonlinear scope note,
     - (c) Blackout Step Decay + Z-Plane stability inset,
     - (d) Operational alpha-Sweep WITH explicit 3-criteria engineering acceptance box
           (t90% <= 15 mnt, Reduksi Derau >= 85%, U <= 14%) proving why alpha=0.20 is the sole pass!
  3. fig_v4_master_proof.png (Upgraded 4-panel Engineering Proof):
     - (a) Two-Segment Coordination Cost (A..E) WITH honest Regime C annotation,
     - (b) True Orthogonal 2^3 = 8 Factorial Ablation (M1..M8 + Uncapped Bebas Ref) + Main Effects,
     - (c) Strictly Equal Physical TX Airtime Bundling (Cond A: No Penalty vs Cond B: Symbol-PER),
     - (d) Service Capacity Sensitivity (0.5..8 slots/min) + Identical t=70 Recovery highlight.
"""
import json, pathlib
import numpy as np
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from scipy.signal import freqz

ROOT = pathlib.Path(r"C:\Users\ASUS\.gemini\antigravity\scratch\jeda-v2")
RES = ROOT / "research"
FIG = ROOT / "figures"
ART = pathlib.Path(r"C:\Users\ASUS\.gemini\antigravity\brain\7230050b-f930-43a9-91f6-103b7a64013e")

d3 = json.loads((RES / "jeda_exp_v3_results.json").read_text(encoding="utf-8"))
d4 = json.loads((RES / "jeda_exp_v4_results.json").read_text(encoding="utf-8"))

plt.rcParams.update({
    "font.family": "DejaVu Sans",
    "font.size": 9.3,
    "axes.titlesize": 10.3,
    "axes.titleweight": "bold",
    "axes.labelsize": 9.3,
    "axes.edgecolor": "#334155",
    "axes.linewidth": 0.9,
    "grid.color": "#CBD5E1",
    "grid.linestyle": "--",
    "grid.linewidth": 0.6,
    "figure.facecolor": "#FFFFFF",
    "axes.facecolor": "#FFFFFF",
})

NAME_MAP = {
    "Bonus6": "Bonus 6", "Bonus8": "Bonus 8", "Bonus12": "Bonus 12",
    "BonusAsim": "Bonus Asimetris", "JEDA18": "JEDA 18"
}

# =============================================================================
# FIGURE 1: CHANCE-CONSTRAINED VIOLATION RISK (ALL 13 POLICIES)
# =============================================================================
def make_chance_constrained_figure():
    cc = d4["exp8a_chance_constrained"]["Dasar"]["policies"]
    order = sorted(cc.keys(), key=lambda p: cc[p]["viol_U14"]["k"])

    fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(12.6, 5.8), dpi=300, gridspec_kw={"width_ratios": [1.18, 1.0]})
    fig.subplots_adjust(wspace=0.25, top=0.86, bottom=0.12, left=0.13, right=0.97)
    fig.suptitle(
        "Pemilihan Kebijakan Berbasis Probabilitas Kegagalan (13 Metode · 1.000 Percobaan Kondisi Dasar)",
        fontsize=12.0, fontweight="bold", color="#0F172A", y=0.955
    )

    # Panel (a): Horizontal Bar Chart of Violations per 1,000 Runs + Wilson 95% CI + Tolerance Lines 5%, 10%, 20%
    y = np.arange(len(order))
    rates = [cc[p]["viol_U14"]["wilson"][0] for p in order]
    lo_err = [cc[p]["viol_U14"]["wilson"][0] - cc[p]["viol_U14"]["wilson"][1] for p in order]
    hi_err = [cc[p]["viol_U14"]["wilson"][2] - cc[p]["viol_U14"]["wilson"][0] for p in order]
    ks = [cc[p]["viol_U14"]["k"] for p in order]
    labels = [NAME_MAP.get(p, p) for p in order]

    colors = []
    for p in order:
        if p in ("JEDA-P", "JEDA-PK", "JEDA-PA"):
            colors.append("#0F766E")
        elif p in ("Tutup", "BonusAsim"):
            colors.append("#2563EB")
        elif p in ("Bebas", "Perubahan", "Opt-Biaya"):
            colors.append("#DC2626")
        else:
            colors.append("#64748B")

    ax1.barh(y, rates, xerr=[lo_err, hi_err], color=colors, alpha=0.88, height=0.68,
             error_kw=dict(ecolor="#0F172A", lw=0.9, capsize=2.2))
    for yi, r, he, k in zip(y, rates, hi_err, ks):
        ax1.text(min(r + he + 1.8, 102.0), yi, f"{k}/1.000 ({r:.1f}%)", va="center", ha="left",
                 fontsize=7.6, fontweight="bold" if order[yi] in ("Tutup", "BonusAsim", "JEDA-P", "JEDA-PA", "Bebas") else "normal",
                 color="#0F172A")

    for thr, col, lbl, ypos in [
        (5.0,  "#059669", "5%",  -0.78),
        (10.0, "#D97706", "10%", -0.78),
        (20.0, "#7C3AED", "20%", -0.78),
    ]:
        ax1.axvline(thr, color=col, ls="--", lw=1.15, zorder=2)
        ax1.text(thr, ypos, lbl, fontsize=7.2, fontweight="bold", color=col, ha="center", va="bottom",
                 bbox=dict(boxstyle="round,pad=0.14", fc="white", ec=col, alpha=0.96), clip_on=False)

    ax1.set_yticks(y); ax1.set_yticklabels(labels, fontsize=8.6)
    ax1.invert_yaxis()
    ax1.set_xlim(0, 130)
    ax1.set_xlabel("Probabilitas Melampaui Batas Informasi Kedaluwarsa P(U > 14%) [%]")
    ax1.set_title("(a) Pelanggaran U > 14% per 1.000 Operasi (+ IK Wilson 95%)", fontsize=9.6, pad=16)
    ax1.grid(True, axis="x", alpha=0.55)

    # Panel (b): Chance-Constrained Decision Frontier: E[B] vs P(U > 14%)
    ax2.axvspan(0, 5, color="#ECFDF5", alpha=0.85, zorder=0)
    ax2.axvspan(5, 20, color="#EFF6FF", alpha=0.70, zorder=0)
    ax2.axvspan(20, 50, color="#FEFCE8", alpha=0.65, zorder=0)
    ax2.axvspan(50, 105, color="#FEF2F2", alpha=0.55, zorder=0)
    for thr, col in [(5.0, "#059669"), (20.0, "#2563EB"), (50.0, "#D97706")]:
        ax2.axvline(thr, color=col, ls="--", lw=0.85, alpha=0.55, zorder=1)

    offsets = {
        "Usia": (3.2, -0.30), "Bonus6": (3.2, 0.28), "JEDA18": (3.2, -0.58),
        "Tutup": (3.6, -0.42), "Bonus8": (3.4, 0.36), "BonusAsim": (3.2, -0.48),
        "JEDA-P": (-19.5, -0.78), "JEDA-PK": (-19.5, 0.48), "JEDA-PA": (3.2, -0.58),
        "Bonus12": (3.0, 0.32), "Opt-Biaya": (-21.0, 0.58), "Perubahan": (-23.5, 0.42), "Bebas": (-18.5, -0.72),
    }
    for p in order:
        px = cc[p]["viol_U14"]["wilson"][0]
        py = cc[p]["B_mean"]
        c = "#0F766E" if p in ("JEDA-P", "JEDA-PK", "JEDA-PA") else ("#2563EB" if p in ("Tutup", "BonusAsim") else ("#DC2626" if p in ("Bebas", "Perubahan", "Opt-Biaya") else "#64748B"))
        mk = "D" if p in ("JEDA-P", "JEDA-PA") else ("s" if p in ("Tutup", "BonusAsim") else "o")
        sz = 62 if p in ("Tutup", "BonusAsim", "JEDA-P", "JEDA-PA", "Bebas") else 38
        ax2.scatter([px], [py], color=c, marker=mk, s=sz, zorder=5, edgecolor="white", lw=0.9)
        dx, dy = offsets.get(p, (2, 0.25))
        ax2.text(px + dx, py + dy, NAME_MAP.get(p, p), fontsize=7.4,
                 fontweight="bold" if p in ("Tutup", "BonusAsim", "JEDA-P", "JEDA-PA", "Bebas") else "normal",
                 color="#0F172A")

    # Connect Pareto-efficient chance-constrained frontier
    front = ["Usia", "JEDA18", "Tutup", "BonusAsim", "JEDA-P", "JEDA-PA", "Bebas"]
    ax2.plot([cc[p]["viol_U14"]["wilson"][0] for p in front],
             [cc[p]["B_mean"] for p in front], color="#0F172A", ls=":", lw=1.1, zorder=3)

    ax2.text(2.5, 13.45, "≤5%\nTutup", ha="center", fontsize=6.8, fontweight="bold", color="#065F46")
    ax2.text(12.8, 13.45, "5–20%\nBonus Asim.", ha="center", fontsize=6.8, fontweight="bold", color="#1E40AF")
    ax2.text(35.0, 13.45, "20–50%\nJEDA-P / PA", ha="center", fontsize=6.9, fontweight="bold", color="#92400E")
    ax2.text(77.5, 13.45, ">50% Pelanggaran\n(Risiko Kelaparan Tinggi)", ha="center", fontsize=6.9, fontweight="bold", color="#991B1B")

    ax2.set_xlim(-2, 105); ax2.set_ylim(1.4, 14.55)
    ax2.set_xlabel("Probabilitas Pelanggaran P(U > 14%) [%]")
    ax2.set_ylabel("Rerata Kesalahan Status Terbuka E[B] (%)")
    ax2.set_title("(b) Batas Keputusan Toleransi Kegagalan (E[B] vs P)", fontsize=9.6, pad=16)
    ax2.grid(True, alpha=0.55)

    out_p = FIG / "fig_chance_constrained_v4.png"
    fig.savefig(out_p, dpi=300)
    (ART / "fig_chance_constrained_v4.png").write_bytes(out_p.read_bytes())
    plt.close(fig)
    print("SAVED:", out_p)

# =============================================================================
# FIGURE 2: UPGRADED 4-PANEL BODE PLOT WITH EXPLICIT 3-CRITERIA DESIGN GATE
# =============================================================================
def make_upgraded_bode_v4():
    fig, axes = plt.subplots(2, 2, figsize=(12.2, 8.6), dpi=300)
    fig.subplots_adjust(hspace=0.36, wspace=0.28, top=0.90, bottom=0.08, left=0.07, right=0.95)
    fig.suptitle(
        "Karakterisasi Respons Frekuensi Penapis Digital EWMA H(z) dan Seleksi Multikriteria Koefisien α",
        fontsize=12.2, fontweight="bold", color="#0F172A", y=0.965
    )

    alphas = [0.05, 0.10, 0.20, 0.35, 0.50]
    colors = {0.05: "#94A3B8", 0.10: "#3B82F6", 0.20: "#0F766E", 0.35: "#D97706", 0.50: "#DC2626"}
    lws    = {0.05: 1.5,       0.10: 1.8,       0.20: 2.8,       0.35: 1.8,       0.50: 1.5}
    w_rad = np.logspace(np.log10(2*np.pi*1e-3), np.log10(np.pi), 600)
    f_cpm = w_rad / (2 * np.pi)

    # (a) Magnitude
    ax = axes[0, 0]
    ax.axvspan(1e-3, 0.0357, color="#ECFDF5", alpha=0.75, zorder=0)
    ax.axvspan(0.0357, 0.5, color="#FEF2F2", alpha=0.55, zorder=0)
    for al in alphas:
        _, h = freqz([al], [1.0, -(1.0 - al)], worN=w_rad)
        mag_db = 20 * np.log10(np.maximum(np.abs(h), 1e-6))
        lbl = f"α={al:.2f} (kutub {1-al:.2f})" + (" ★ Lolos 3 Kriteria" if al == 0.20 else "")
        ax.semilogx(f_cpm, mag_db, color=colors[al], lw=lws[al], label=lbl)
    ax.axhline(-3.01, color="#475569", ls=":", lw=1.0)
    ax.axvline(0.03566, color="#0F766E", ls="--", lw=1.2)
    ax.scatter([0.03566], [-3.01], color="#0F766E", s=46, zorder=6, edgecolor="white", lw=1.0)
    ax.annotate("fc = 0,0357 /mnt\n(−3,01 dB · T ≈ 28 mnt)", xy=(0.03566, -3.01),
                xytext=(0.0042, -10.5), fontsize=8.4, fontweight="bold", color="#0F766E",
                arrowprops=dict(arrowstyle="->", color="#0F766E", lw=1.1),
                bbox=dict(boxstyle="round,pad=0.3", fc="white", ec="#0F766E", alpha=0.95))
    ax.text(0.00125, -5.8, "Tren kanal lambat\n(diteruskan)", fontsize=8, color="#065F46", style="italic")
    ax.text(0.125, -2.2, "Derau cepat\n(diredam)", fontsize=8, color="#991B1B", style="italic")
    ax.set_title(r"(a) Respons Magnitudo $|H(e^{j\omega})|$ (dB)")
    ax.set_xlabel("Frekuensi f (siklus/menit, skala log; Nyquist = 0,5)")
    ax.set_ylabel("Penguatan (dB)")
    ax.set_ylim(-26, 1.5); ax.set_xlim(1e-3, 0.5)
    ax.grid(True, which="both", alpha=0.6)
    ax.legend(fontsize=7.6, loc="lower left", framealpha=0.94)

    # (b) Phase + explicit linear scope
    ax = axes[0, 1]
    for al in alphas:
        _, h = freqz([al], [1.0, -(1.0 - al)], worN=w_rad)
        ph_deg = np.degrees(np.angle(h))
        ax.semilogx(f_cpm, ph_deg, color=colors[al], lw=lws[al])
    ax.axvline(0.03566, color="#0F766E", ls="--", lw=1.2)
    ax.scatter([0.03566], [-38.94], color="#0F766E", s=46, zorder=6, edgecolor="white", lw=1.0)
    ax.annotate("Fase @ fc = −38,94°", xy=(0.03566, -38.94), xytext=(0.0022, -49),
                fontsize=8.4, fontweight="bold", color="#0F766E",
                arrowprops=dict(arrowstyle="->", color="#0F766E", lw=1.1),
                bbox=dict(boxstyle="round,pad=0.25", fc="white", ec="#0F766E", alpha=0.95))
    ax.text(
        0.00125, -72.5,
        "Batas cakupan: Analisis Bode berlaku khusus bagi tahap penapis linear EWMA H(z)\n"
        "sebelum blok non-linear (pembatasan q̂_t, pembulatan τ_t, dan logika bit utang).",
        fontsize=7.7, color="#334155",
        bbox=dict(boxstyle="round,pad=0.35", fc="#F8FAFC", ec="#94A3B8", lw=0.9)
    )
    ax.set_title(r"(b) Pergeseran Fase $\angle H(e^{j\omega})$")
    ax.set_xlabel("Frekuensi f (siklus/menit, skala log)")
    ax.set_ylabel("Fase (derajat)")
    ax.set_ylim(-78, 4); ax.set_xlim(1e-3, 0.5)
    ax.grid(True, which="both", alpha=0.6)

    # (c) Step decay + Z-plane inset
    ax = axes[1, 0]
    t_step = np.arange(0, 31)
    for al in alphas:
        pole = 1.0 - al
        q_dec = 0.80 * (pole ** t_step)
        t90 = d3["exp6_alpha_sweep"]["dsp"][str(al)]["t90_min"]
        ax.plot(t_step, q_dec, color=colors[al], lw=lws[al], label=f"α={al:.2f} (t90%={t90} mnt)")
    ax.axhline(0.08, color="#475569", ls=":", lw=1.0)
    ax.axvline(15.0, color="#0F766E", ls=":", lw=1.0, alpha=0.7)
    ax.text(10.3, 0.098, "Batas 90% (0,08)", fontsize=7.6, color="#475569")
    ax.text(15.3, 0.72, "Syarat\nt90%≤15m", fontsize=7.3, color="#0F766E", fontweight="bold")
    ax.set_title("(c) Tanggap Putus Total & Kestabilan BIBO (|z| < 1)")
    ax.set_xlabel("Menit sejak konektivitas terputus total")
    ax.set_ylabel("Estimasi mutu kanal q_t")
    ax.set_xlim(0, 30); ax.set_ylim(0, 0.86)
    ax.grid(True, alpha=0.6)
    ax.legend(fontsize=7.3, loc="upper right", framealpha=0.94)

    ax_in = ax.inset_axes([0.58, 0.19, 0.34, 0.34])
    th = np.linspace(0, 2 * np.pi, 180)
    ax_in.plot(np.cos(th), np.sin(th), color="#334155", lw=1.0, ls="--")
    ax_in.axhline(0, color="#CBD5E1", lw=0.6); ax_in.axvline(0, color="#CBD5E1", lw=0.6)
    for al in alphas:
        ax_in.scatter([1.0 - al], [0.0], marker="x", s=40 if al == 0.20 else 28, color=colors[al], lw=1.8)
    ax_in.scatter([0.0], [0.0], marker="o", s=26, facecolor="white", edgecolor="#0F172A", lw=1.2)
    ax_in.set_xlim(-1.15, 1.18); ax_in.set_ylim(-1.15, 1.15); ax_in.set_aspect("equal")
    ax_in.set_xticks([-1, 0, 1]); ax_in.set_yticks([-1, 0, 1]); ax_in.tick_params(labelsize=6.5)
    ax_in.set_title("Bidang-z (semua |z|<1)", fontsize=7.5, pad=2)

    # (d) Multi-Criteria Selection Gate for alpha (explicit 3 requirements!)
    ax = axes[1, 1]
    op_d = d3["exp6_alpha_sweep"]["operational"]["Dasar"]
    dsp  = d3["exp6_alpha_sweep"]["dsp"]
    b_das = [op_d[str(a)]["buka"][0] for a in alphas]
    d_das = [op_d[str(a)]["tutup"][0] for a in alphas]
    u_das = [op_d[str(a)]["tua"][0] for a in alphas]
    red_n = [dsp[str(a)]["noise_reduction_pct"] for a in alphas]

    ax.axvspan(0.165, 0.235, color="#CCFBF1", alpha=0.65, zorder=0)
    l1, = ax.plot(alphas, b_das, "o-", color="#0F766E", lw=2.3, ms=6, label="Salah Terbuka B% (kiri)")
    l2, = ax.plot(alphas, d_das, "^--", color="#D97706", lw=1.8, ms=5.5, label="Salah Tertutup D% (kiri)")
    l3, = ax.plot(alphas, u_das, "s:", color="#2563EB", lw=1.9, ms=5.5, label="Kedaluwarsa U% (≤14%)")
    ax.axhline(14.0, color="#2563EB", ls=":", lw=1.0, alpha=0.7)
    ax.set_xlabel("Koefisien penapis EWMA α")
    ax.set_ylabel("Persentase Pos-Menit B, D, U (%)")
    ax.set_xticks(alphas); ax.set_ylim(1.5, 16.5)
    ax.grid(True, alpha=0.6)

    ax2 = ax.twinx()
    l4, = ax2.plot(alphas, red_n, "d-", color="#DC2626", lw=1.8, ms=5.5, label="Reduksi Derau % (≥85%)")
    ax2.axhline(85.0, color="#DC2626", ls="--", lw=1.0, alpha=0.7)
    ax2.set_ylabel("Reduksi Varians Derau Putih (%)", color="#991B1B")
    ax2.set_ylim(58, 102); ax2.spines["right"].set_color("#991B1B")

    ax.annotate("α=0,20: Satu-satunya lulus\n3 syarat (t90%≤15m,\nReduksi≥85%, U≤14%)",
                xy=(0.20, 2.69), xytext=(0.275, 4.3), fontsize=7.3, fontweight="bold", color="#0F766E",
                arrowprops=dict(arrowstyle="->", color="#0F766E", lw=1.1),
                bbox=dict(boxstyle="round,pad=0.25", fc="white", ec="#0F766E", alpha=0.96))

    ax.set_title("(d) Seleksi Multikriteria α (1.000 Benih Kondisi Dasar)")
    lines = [l1, l2, l3, l4]
    ax.legend(lines, [l.get_label() for l in lines], fontsize=6.8, loc="lower left", bbox_to_anchor=(0.01, 0.14), framealpha=0.95)

    out_p = FIG / "fig_bode_upgraded_v4.png"
    fig.savefig(out_p, dpi=300)
    (ART / "fig_bode_upgraded_v4.png").write_bytes(out_p.read_bytes())
    plt.close(fig)
    print("SAVED:", out_p)

# =============================================================================
# FIGURE 3: MASTER 4-PANEL ENGINEERING PROOF V4 (COORD, 2^3 ABLATION, FAIR BUNDLING, CAP)
# =============================================================================
def make_master_v4_figure():
    fig, axes = plt.subplots(2, 2, figsize=(12.4, 8.8), dpi=300)
    fig.subplots_adjust(hspace=0.40, wspace=0.26, top=0.90, bottom=0.10, left=0.07, right=0.97)
    fig.suptitle(
        "Pengujian Komputasional Lanjutan: Koordinasi Dua Segmen, Ablasi 2³=8, Penggabungan Setara Waktu Pancar & Kapasitas",
        fontsize=11.6, fontweight="bold", color="#0F172A", y=0.965
    )

    # (a) Exp 8C: Coordination Cost (with honest Regime C note!)
    ax = axes[0, 0]
    rkeys = ["A_Ideal", "B_Delay2m", "C_LossyIng20", "D_SharedBudget", "E_EventTrigger"]
    rlbls = ["A. Ideal\n(12/mnt)", "B. Jeda\n+2 mnt", "C. Hilang\n20%", "D. Berbagi\n(p=0,60)", "E. Pemicu\n(1,47/mnt)"]
    x = np.arange(len(rkeys)); w = 0.22
    e8c = d4["exp8c_coordination_paired"]
    ax.bar(x - 1.5*w, [e8c[k]["means_B"]["JEDA18"] for k in rkeys], width=w*0.9, color="#94A3B8", label="JEDA 18")
    ax.bar(x - 0.5*w, [e8c[k]["means_B"]["Bebas"] for k in rkeys],  width=w*0.9, color="#DC2626", alpha=0.85, label="Bebas")
    ax.bar(x + 0.5*w, [e8c[k]["means_B"]["JEDA-P"] for k in rkeys], width=w*0.9, color="#2563EB", label="JEDA-P")
    ax.bar(x + 1.5*w, [e8c[k]["means_B"]["JEDA-PA"] for k in rkeys],width=w*0.9, color="#0F766E", label="JEDA-PA")
    ax.annotate("Rezim C: JEDA-P (+0,15 pp)\n& PA≈Bebas (p=0,51);\nW tetap turun 9,4 pp",
                xy=(2.0, 3.3), xytext=(1.55, 8.6), fontsize=7.2, color="#334155",
                arrowprops=dict(arrowstyle="->", color="#475569", lw=1.0),
                bbox=dict(boxstyle="round,pad=0.25", fc="#F8FAFC", ec="#94A3B8"))
    ax.set_xticks(x); ax.set_xticklabels(rlbls, fontsize=8.0)
    ax.set_ylabel("Kesalahan Status Terbuka B (%)")
    ax.set_title("(a) Biaya Koordinasi Dua Segmen (Pos→Relai→Pusat)")
    ax.set_ylim(0, 15.6); ax.grid(True, axis="y", alpha=0.55)
    ax.legend(fontsize=7.5, ncol=2, loc="upper left", framealpha=0.94)

    # (b) Exp 8D: True Orthogonal 2^3 = 8 Factorial Ablation (Dasar & Kanal50)
    ax = axes[0, 1]
    f8_keys = ["M1_000_JEDA18", "M2_100_Tutup", "M3_010_SymDebt", "M4_110_JEDA-P",
               "M5_001_JEDA18-EWMA", "M6_101_Tutup-EWMA", "M7_011_SymDebt-EWMA", "M8_111_JEDA-PA", "Ref_Bebas_NoDebt"]
    f8_lbls = ["M1\n000", "M2\n100", "M3\n010", "M4★\n110", "M5\n001", "M6\n101", "M7\n011", "M8★\n111", "Bebas\n(0-Utg)"]
    x = np.arange(len(f8_keys))
    e8d_d = d4["exp8d_factorial8"]["Dasar"]
    e8d_k = d4["exp8d_factorial8"]["Kanal50"]
    ax.bar(x - 0.19, [e8d_d[k]["buka"][0] for k in f8_keys], width=0.36, color="#0F766E", label="B% Dasar")
    ax.bar(x + 0.19, [e8d_k[k]["buka"][0] for k in f8_keys], width=0.36, color="#2563EB", alpha=0.85, label="B% Kanal 50%")
    ax.axvline(7.5, color="#DC2626", ls="--", lw=1.0)
    ax.text(2.8, 15.6, "Efek utama Kanal 50%:\nTutup −3,94 · Pinjam+Utg −4,86 · EWMA −2,30 pp",
            ha="center", fontsize=6.9, fontweight="bold", color="#0F172A",
            bbox=dict(boxstyle="round,pad=0.22", fc="#F8FAFC", ec="#94A3B8"))
    ax.set_xticks(x); ax.set_xticklabels(f8_lbls, fontsize=7.5)
    ax.set_ylabel("Kesalahan Status Terbuka B (%)")
    ax.set_title("(b) Ablasi Faktorial Penuh 2³=8 (Kode: Tutup·Utang·EWMA)")
    ax.set_ylim(0, 18.6); ax.grid(True, axis="y", alpha=0.55)
    ax.legend(fontsize=7.3, loc="upper right", framealpha=0.94)

    # (c) Exp 8E: Strictly Equal Physical TX Airtime Bundling (0.549% TX Duty Incl. Failed TX!)
    ax = axes[1, 0]
    bkeys = ["Single_JEDA-P_24B", "Bundle2_Age_40B", "Bundle2_JEDA-P_40B", "Bundle4_Age_64B", "Bitmap12_NoProv_24B"]
    blbls = ["JEDA-P\n24B", "Bundle-2\nUsia 40B", "JEDA-B2\n40B ★", "Bundle-4\nUsia 64B", "Bitmap-12\n(No HMAC)"]
    x = np.arange(len(bkeys))
    ca = d4["exp8e_fair_bundling"]["CondA_EqualAirtime_NoPenalty"]
    cb = d4["exp8e_fair_bundling"]["CondB_EqualAirtime_SymbolPER"]
    ax.bar(x - 0.19, [ca[k]["buka"][0] for k in bkeys], width=0.36, color="#0F766E", label="Kondisi A: Tanpa Penalti PER (0,55% TX)")
    ax.bar(x + 0.19, [cb[k]["buka"][0] for k in bkeys], width=0.36, color="#D97706", alpha=0.88, label="Kondisi B: Penalti PER Simbol LoRa")
    for xi, k in enumerate(bkeys):
        ax.text(xi - 0.19, ca[k]["buka"][0] + 0.25, f"{ca[k]['buka'][0]:.2f}", ha="center", fontsize=7.0, fontweight="bold", color="#0F766E")
        ax.text(xi + 0.19, cb[k]["buka"][0] + 0.25, f"{cb[k]['buka'][0]:.2f}", ha="center", fontsize=7.0, fontweight="bold", color="#92400E")
    ax.set_xticks(x); ax.set_xticklabels(blbls, fontsize=7.8)
    ax.set_ylabel("Kesalahan Status Terbuka B (%)")
    ax.set_title("(c) Penggabungan Paket pada Anggaran Waktu Pancar Identik")
    ax.set_ylim(0, 12.6); ax.grid(True, axis="y", alpha=0.55)
    ax.legend(fontsize=7.3, loc="upper right", framealpha=0.94)

    # (d) Exp 3: Capacity Sensitivity (0.5 .. 8 slots/min)
    ax = axes[1, 1]
    caps = ["0.5", "1.0", "2.0", "4.0", "8.0"]
    cap_x = [0.5, 1.0, 2.0, 4.0, 8.0]
    e3 = d3["exp3_capacity"]
    ax.axvspan(0.42, 1.8, color="#ECFDF5", alpha=0.75, zorder=0)
    ax.plot(cap_x, [e3[c]["JEDA18"]["buka"][0] for c in caps], "o--", color="#64748B", lw=1.9, label="JEDA 18")
    ax.plot(cap_x, [e3[c]["Bebas"]["buka"][0] for c in caps], "s:", color="#DC2626", lw=1.8, label="Bebas")
    ax.plot(cap_x, [e3[c]["JEDA-P"]["buka"][0] for c in caps], "^-", color="#2563EB", lw=2.2, label="JEDA-P")
    ax.plot(cap_x, [e3[c]["JEDA-PA"]["buka"][0] for c in caps], "D-", color="#0F766E", lw=2.4, label="JEDA-PA")
    ax.set_xscale("log", base=2)
    ax.set_xticks(cap_x); ax.set_xticklabels(["0,5", "1,0\n(Konserv.)", "2,0", "4,0", "8,0"])
    ax.text(0.54, 12.8, "Zona Manfaat JEDA\n(≤ 2 pesan/mnt;\nT_off = 36,70 dtk)", fontsize=7.8, fontweight="bold", color="#065F46",
            bbox=dict(boxstyle="round,pad=0.28", fc="white", ec="#0F766E", alpha=0.93))
    ax.set_xlabel("Kapasitas Layanan Efektif (kesempatan kirim / menit)")
    ax.set_ylabel("Kesalahan Status Terbuka B (%)")
    ax.set_title("(d) Sensitivitas Kapasitas Layanan (0,5–8 Pesan/Menit)")
    ax.set_ylim(0, 17.5); ax.grid(True, alpha=0.55)
    ax.legend(fontsize=7.6, loc="upper right", framealpha=0.94)

    out_p = FIG / "fig_v4_master_proof.png"
    fig.savefig(out_p, dpi=300)
    (ART / "fig_v4_master_proof.png").write_bytes(out_p.read_bytes())
    plt.close(fig)
    print("SAVED:", out_p)

if __name__ == "__main__":
    make_chance_constrained_figure()
    make_upgraded_bode_v4()
    make_master_v4_figure()
