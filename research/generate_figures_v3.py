"""
Generates 2 publication-grade 300-DPI scientific figures from verified JEDA v3 data
(jeda_exp_v3_results.json):
  1. figures/fig_bode_upgraded_v3.png
     - 4-panel upgraded Bode Plot linking linear EWMA H(z) directly to operational
       JEDA-PA performance across alpha in {0.05, 0.10, 0.20, 0.35, 0.50}
  2. figures/fig_v3_coordination_ablation_cap.png
     - 4-panel master proof answering Jury Questions #1, #3, #5 & Section 7B:
       (a) Two-Segment Coordination Cost (A..E), (b) 6-Model Causal Ablation (A..F),
       (c) Service Capacity Sensitivity (0.5..8 slots/min), (d) Identical t=70 Recovery
"""
import json, os, pathlib
import numpy as np
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from scipy.signal import freqz

ROOT = pathlib.Path(r"C:\Users\ASUS\.gemini\antigravity\scratch\jeda-v2")
RES = ROOT / "research"
FIG = ROOT / "figures"
ART = pathlib.Path(r"C:\Users\ASUS\.gemini\antigravity\brain\7230050b-f930-43a9-91f6-103b7a64013e")

data = json.loads((RES / "jeda_exp_v3_results.json").read_text(encoding="utf-8"))

plt.rcParams.update({
    "font.family": "DejaVu Sans",
    "font.size": 9.5,
    "axes.titlesize": 10.5,
    "axes.titleweight": "bold",
    "axes.labelsize": 9.5,
    "axes.edgecolor": "#334155",
    "axes.linewidth": 0.9,
    "grid.color": "#CBD5E1",
    "grid.linestyle": "--",
    "grid.linewidth": 0.6,
    "figure.facecolor": "#FFFFFF",
    "axes.facecolor": "#FFFFFF",
})

# =============================================================================
# FIGURE 1: UPGRADED 4-PANEL BODE PLOT + OPERATIONAL ALPHA-SWEEP BRIDGE
# =============================================================================
def make_upgraded_bode():
    fig, axes = plt.subplots(2, 2, figsize=(12.2, 8.6), dpi=300)
    fig.subplots_adjust(hspace=0.36, wspace=0.28, top=0.90, bottom=0.08, left=0.07, right=0.95)
    fig.suptitle(
        "Karakterisasi Penapis Digital Linear EWMA H(z) dan Dampaknya pada Kinerja Operasional JEDA-PA",
        fontsize=12.5, fontweight="bold", color="#0F172A", y=0.965
    )

    alphas = [0.05, 0.10, 0.20, 0.35, 0.50]
    colors = {0.05: "#94A3B8", 0.10: "#3B82F6", 0.20: "#0F766E", 0.35: "#D97706", 0.50: "#DC2626"}
    lws    = {0.05: 1.5,       0.10: 1.8,       0.20: 2.8,       0.35: 1.8,       0.50: 1.5}
    w_rad = np.logspace(np.log10(2*np.pi*1e-3), np.log10(np.pi), 600)
    f_cpm = w_rad / (2 * np.pi)

    # (a) Bode Magnitude
    ax = axes[0, 0]
    ax.axvspan(1e-3, 0.0357, color="#ECFDF5", alpha=0.75, zorder=0)
    ax.axvspan(0.0357, 0.5, color="#FEF2F2", alpha=0.55, zorder=0)
    for al in alphas:
        _, h = freqz([al], [1.0, -(1.0 - al)], worN=w_rad)
        mag_db = 20 * np.log10(np.maximum(np.abs(h), 1e-6))
        lbl = f"α={al:.2f} (kutub {1-al:.2f})" + (" ★ Baku" if al == 0.20 else "")
        ax.semilogx(f_cpm, mag_db, color=colors[al], lw=lws[al], label=lbl)
    ax.axhline(-3.01, color="#475569", ls=":", lw=1.0)
    ax.axvline(0.03566, color="#0F766E", ls="--", lw=1.2)
    ax.scatter([0.03566], [-3.01], color="#0F766E", s=46, zorder=6, edgecolor="white", lw=1.0)
    ax.annotate("fc = 0,0357 /mnt\n(−3,01 dB · T ≈ 28 mnt)", xy=(0.03566, -3.01),
                xytext=(0.0045, -10.5), fontsize=8.5, fontweight="bold", color="#0F766E",
                arrowprops=dict(arrowstyle="->", color="#0F766E", lw=1.1),
                bbox=dict(boxstyle="round,pad=0.3", fc="white", ec="#0F766E", alpha=0.95))
    ax.text(0.00125, -4.6, "Tren kanal lambat\n(diteruskan)", fontsize=8, color="#065F46", style="italic")
    ax.text(0.11, -3.2, "Derau cepat\n(diredam)", fontsize=8, color="#991B1B", style="italic")
    ax.set_title(r"(a) Diagram Bode: Magnitudo $|H(e^{j\omega})|$ (dB)")
    ax.set_xlabel("Frekuensi f (siklus/menit, skala log; Nyquist = 0,5)")
    ax.set_ylabel("Penguatan (dB)")
    ax.set_ylim(-26, 1.5); ax.set_xlim(1e-3, 0.5)
    ax.grid(True, which="both", alpha=0.6)
    ax.legend(fontsize=7.8, loc="lower left", framealpha=0.94)

    # (b) Bode Phase + Explicit Scope Note
    ax = axes[0, 1]
    for al in alphas:
        _, h = freqz([al], [1.0, -(1.0 - al)], worN=w_rad)
        ph_deg = np.degrees(np.angle(h))
        ax.semilogx(f_cpm, ph_deg, color=colors[al], lw=lws[al], label=f"α={al:.2f}")
    ax.axvline(0.03566, color="#0F766E", ls="--", lw=1.2)
    ax.scatter([0.03566], [-38.94], color="#0F766E", s=46, zorder=6, edgecolor="white", lw=1.0)
    ax.annotate("Fase @ fc = −38,94°", xy=(0.03566, -38.94), xytext=(0.0022, -49),
                fontsize=8.5, fontweight="bold", color="#0F766E",
                arrowprops=dict(arrowstyle="->", color="#0F766E", lw=1.1),
                bbox=dict(boxstyle="round,pad=0.25", fc="white", ec="#0F766E", alpha=0.95))
    ax.text(
        0.00125, -72.5,
        "Catatan cakupan: Diagram Bode mencirikan tahap penapis linear EWMA H(z)\n"
        "sebelum pembatasan non-linear (clip q̂ₜ, pembulatan τₜ, dan bit utang FRAM).",
        fontsize=7.8, color="#334155",
        bbox=dict(boxstyle="round,pad=0.35", fc="#F8FAFC", ec="#94A3B8", lw=0.9)
    )
    ax.set_title(r"(b) Diagram Bode: Pergeseran Fase $\angle H(e^{j\omega})$")
    ax.set_xlabel("Frekuensi f (siklus/menit, skala log)")
    ax.set_ylabel("Fase (derajat)")
    ax.set_ylim(-78, 4); ax.set_xlim(1e-3, 0.5)
    ax.grid(True, which="both", alpha=0.6)

    # (c) Blackout Step Decay + Inset Z-Plane Stability
    ax = axes[1, 0]
    t_step = np.arange(0, 31)
    for al in alphas:
        pole = 1.0 - al
        q_dec = 0.80 * (pole ** t_step)
        t90 = data["exp6_alpha_sweep"]["dsp"][str(al)]["t90_min"]
        ax.plot(t_step, q_dec, color=colors[al], lw=lws[al], label=f"α={al:.2f} (t90%={t90} mnt)")
    ax.axhline(0.08, color="#475569", ls=":", lw=1.0)
    ax.text(17.5, 0.105, "Batas turun 90% (0,08)", fontsize=8, color="#475569")
    ax.set_title("(c) Tanggap Putus Kanal Total & Kestabilan BIBO (|z| < 1)")
    ax.set_xlabel("Menit sejak konektivitas terputus total")
    ax.set_ylabel("Estimasi mutu kanal qₜ")
    ax.set_xlim(0, 30); ax.set_ylim(0, 0.86)
    ax.grid(True, alpha=0.6)
    ax.legend(fontsize=7.3, loc="upper right", framealpha=0.94)

    # Inset Z-plane unit circle cleanly below legend with zero overlap
    ax_in = ax.inset_axes([0.56, 0.14, 0.36, 0.38])
    th = np.linspace(0, 2 * np.pi, 180)
    ax_in.plot(np.cos(th), np.sin(th), color="#334155", lw=1.0, ls="--")
    ax_in.axhline(0, color="#CBD5E1", lw=0.6); ax_in.axvline(0, color="#CBD5E1", lw=0.6)
    for al in alphas:
        ax_in.scatter([1.0 - al], [0.0], marker="x", s=40 if al == 0.20 else 28, color=colors[al], lw=1.8)
    ax_in.scatter([0.0], [0.0], marker="o", s=26, facecolor="white", edgecolor="#0F172A", lw=1.2)
    ax_in.set_xlim(-1.15, 1.18); ax_in.set_ylim(-1.15, 1.15); ax_in.set_aspect("equal")
    ax_in.set_xticks([-1, 0, 1]); ax_in.set_yticks([-1, 0, 1]); ax_in.tick_params(labelsize=6.5)
    ax_in.set_title("Bidang-z (semua |z|<1)", fontsize=7.5, pad=2)

    # (d) Operational Bridge: Actual JEDA-PA Performance vs alpha (Exp 6, 1,000 seeds)
    ax = axes[1, 1]
    op_d = data["exp6_alpha_sweep"]["operational"]["Dasar"]
    op_k = data["exp6_alpha_sweep"]["operational"]["Kanal50"]
    dsp  = data["exp6_alpha_sweep"]["dsp"]

    b_das = [op_d[str(a)]["buka"][0] for a in alphas]
    d_das = [op_d[str(a)]["tutup"][0] for a in alphas]
    b_k50 = [op_k[str(a)]["buka"][0] for a in alphas]
    nvr   = [dsp[str(a)]["noise_var_ratio"] * 100.0 for a in alphas]  # %

    l1, = ax.plot(alphas, b_das, "o-", color="#0F766E", lw=2.3, ms=6, label="Salah Terbuka B% (Dasar)")
    l2, = ax.plot(alphas, b_k50, "s-", color="#2563EB", lw=2.1, ms=5.5, label="Salah Terbuka B% (Kanal 50%)")
    ax.axvline(0.20, color="#0F766E", ls="--", lw=1.2, alpha=0.8)
    ax.axvspan(0.17, 0.23, color="#CCFBF1", alpha=0.5, zorder=0)
    ax.set_xlabel("Koefisien penapis EWMA α")
    ax.set_ylabel("Kesalahan Status Terbuka B (%)", color="#0F172A")
    ax.set_xticks(alphas)
    ax.set_ylim(2.2, 5.45)
    ax.grid(True, alpha=0.6)

    ax2 = ax.twinx()
    l3, = ax2.plot(alphas, d_das, "^--", color="#D97706", lw=1.8, ms=5.5, label="Salah Tertutup D% (Dasar, sumbu kanan)")
    l4, = ax2.plot(alphas, nvr, "d:", color="#DC2626", lw=1.6, ms=5.0, label="Rasio Derau Putih % (sumbu kanan)")
    ax2.set_ylabel("Salah Tertutup D% & Rasio Derau (%)", color="#9A3412")
    ax2.set_ylim(0, 46)
    ax2.spines["right"].set_color("#9A3412")

    ax.annotate("Kompromi seimbang α=0,20\n(Redam derau 88,9%; B=2,69%;\ntahan lonjakan D)",
                xy=(0.20, 2.69), xytext=(0.255, 3.25), fontsize=7.9, fontweight="bold", color="#0F766E",
                arrowprops=dict(arrowstyle="->", color="#0F766E", lw=1.1),
                bbox=dict(boxstyle="round,pad=0.28", fc="white", ec="#0F766E", alpha=0.96))

    ax.set_title("(d) Validasi Operasional α → Kinerja JEDA-PA (1.000 Benih)")
    lines = [l1, l2, l3, l4]
    ax.legend(lines, [l.get_label() for l in lines], fontsize=7.3, loc="upper left", framealpha=0.95)

    out_p = FIG / "fig_bode_upgraded_v3.png"
    fig.savefig(out_p, dpi=300)
    (ART / "fig_bode_upgraded_v3.png").write_bytes(out_p.read_bytes())
    plt.close(fig)
    print("SAVED:", out_p)

# =============================================================================
# FIGURE 2: 4-PANEL MASTER PROOF (COORDINATION, ABLATION, CAPACITY, T=70)
# =============================================================================
def make_master_v3_figure():
    fig, axes = plt.subplots(2, 2, figsize=(12.4, 8.8), dpi=300)
    fig.subplots_adjust(hspace=0.38, wspace=0.26, top=0.90, bottom=0.09, left=0.07, right=0.97)
    fig.suptitle(
        "Pembuktian Lanjutan JEDA v3: Biaya Koordinasi Dua Segmen, Ablasi Kausal, Sensitivitas Kapasitas & Pemulihan t=70",
        fontsize=12.0, fontweight="bold", color="#0F172A", y=0.965
    )

    # (a) Exp 1: Two-Segment Coordination Cost (False-Open B% & Worst-Post W%)
    ax = axes[0, 0]
    reg_keys = ["A_Ideal", "B_Delay2m", "C_LossyIng20", "D_SharedBudget", "E_EventTrigger"]
    reg_lbls = ["A. Ideal\n(12/mnt)", "B. Jeda\n+2 mnt", "C. Drop\n20%", "D. Berbayar\n(p=0,60)", "E. Event\n(1,47/mnt)"]
    x = np.arange(len(reg_keys))
    w = 0.25
    e1 = data["exp1_coordination"]
    b_j18 = [e1[k]["policies"]["JEDA18"]["buka"][0] for k in reg_keys]
    b_p   = [e1[k]["policies"]["JEDA-P"]["buka"][0] for k in reg_keys]
    b_pa  = [e1[k]["policies"]["JEDA-PA"]["buka"][0] for k in reg_keys]
    b_beb = [e1[k]["policies"]["Bebas"]["buka"][0] for k in reg_keys]

    ax.bar(x - 1.2*w, b_j18, width=w*0.85, color="#94A3B8", label="JEDA 18")
    ax.bar(x - 0.4*w, b_beb, width=w*0.85, color="#DC2626", alpha=0.85, label="Bebas")
    ax.bar(x + 0.4*w, b_p,   width=w*0.85, color="#2563EB", label="JEDA-P")
    ax.bar(x + 1.2*w, b_pa,  width=w*0.85, color="#0F766E", label="JEDA-PA")
    for xi, v in zip(x + 1.2*w, b_pa):
        ax.text(xi, v + 0.25, f"{v:.2f}", ha="center", va="bottom", fontsize=7.2, fontweight="bold", color="#0F766E")
    ax.set_xticks(x); ax.set_xticklabels(reg_lbls, fontsize=8.2)
    ax.set_ylabel("Kesalahan Status Terbuka B (%)")
    ax.set_title("(a) Biaya Koordinasi Dua Segmen (Pos→Relai→Pusat)")
    ax.set_ylim(0, 15.8)
    ax.grid(True, axis="y", alpha=0.6)
    ax.legend(fontsize=7.8, ncol=2, loc="upper left", framealpha=0.94)

    # (b) Exp 4: 6-Model Controlled Causal Ablation (Dasar + Kanal50)
    ax = axes[0, 1]
    ab_keys = ["Model_A_Base", "Model_B_ClosureOnly", "Model_F_SymDebtOnly", "Model_C_JEDA-P", "Model_D_JEDA-PA", "Model_E_NoDebtEWMA"]
    ab_lbls = ["A: Dasar\n(JEDA 18)", "B: Tutup\nSaja", "F: Utang\nSimetris", "C: JEDA-P\n(Inti ★)", "D: JEDA-PA\n(+EWMA)", "E: Tanpa\nUtang"]
    x = np.arange(len(ab_keys))
    e4_d = data["exp4_ablation"]["Dasar"]
    b_ab = [e4_d[k]["buka"][0] for k in ab_keys]
    w_ab = [e4_d[k]["W"][0] for k in ab_keys]

    bars_b = ax.bar(x - 0.19, b_ab, width=0.36, color="#0F766E", label="Salah Terbuka B% (Dasar)")
    bars_w = ax.bar(x + 0.19, w_ab, width=0.36, color="#F59E0B", alpha=0.88, label="Pos Tertinggal W% (Dasar)")
    for xi, vb, vw in zip(x, b_ab, w_ab):
        ax.text(xi - 0.19, vb + 0.4, f"{vb:.2f}", ha="center", fontsize=7.2, fontweight="bold", color="#0F766E")
        ax.text(xi + 0.19, vw + 0.4, f"{vw:.1f}", ha="center", fontsize=7.2, fontweight="bold", color="#92400E")
    ax.annotate("Hapus utang →\nW melonjak +9,9 pp!", xy=(5.19, 27.65), xytext=(3.1, 25.5),
                fontsize=7.8, fontweight="bold", color="#991B1B",
                arrowprops=dict(arrowstyle="->", color="#991B1B", lw=1.1),
                bbox=dict(boxstyle="round,pad=0.25", fc="#FEF2F2", ec="#DC2626"))
    ax.set_xticks(x); ax.set_xticklabels(ab_lbls, fontsize=7.8)
    ax.set_ylabel("Persentase Pos-Menit (%)")
    ax.set_title("(b) Uji Ablasi Kausal 6 Model (Isolasi Utang 1-Bit)")
    ax.set_ylim(0, 31.5)
    ax.grid(True, axis="y", alpha=0.6)
    ax.legend(fontsize=7.8, loc="upper left", framealpha=0.94)

    # (c) Exp 3: Service Capacity Sensitivity (0.5 .. 8 slots/min)
    ax = axes[1, 0]
    caps = ["0.5", "1.0", "2.0", "4.0", "8.0"]
    cap_x = [0.5, 1.0, 2.0, 4.0, 8.0]
    e3 = data["exp3_capacity"]
    ax.axvspan(0.42, 1.8, color="#ECFDF5", alpha=0.75, zorder=0)
    ax.plot(cap_x, [e3[c]["JEDA18"]["buka"][0] for c in caps], "o--", color="#64748B", lw=1.9, label="JEDA 18")
    ax.plot(cap_x, [e3[c]["Bebas"]["buka"][0] for c in caps], "s:", color="#DC2626", lw=1.8, label="Bebas")
    ax.plot(cap_x, [e3[c]["JEDA-P"]["buka"][0] for c in caps], "^-", color="#2563EB", lw=2.2, label="JEDA-P")
    ax.plot(cap_x, [e3[c]["JEDA-PA"]["buka"][0] for c in caps], "D-", color="#0F766E", lw=2.4, label="JEDA-PA")
    ax.set_xscale("log", base=2)
    ax.set_xticks(cap_x); ax.set_xticklabels(["0,5\n(1/2 mnt)", "1,0\n(LoRa 1%)", "2,0", "4,0", "8,0"])
    ax.text(0.55, 13.5, "Zona Manfaat JEDA\n(≤ 2 slot/mnt;\nLoRa SF10 1% duty)", fontsize=8.0, fontweight="bold", color="#065F46",
            bbox=dict(boxstyle="round,pad=0.3", fc="white", ec="#0F766E", alpha=0.92))
    ax.text(3.3, 4.8, "Kapasitas longgar:\nseluruh metode konvergen", fontsize=7.8, color="#475569", style="italic")
    ax.set_xlabel("Kapasitas Layanan Efektif (slot pesan / menit)")
    ax.set_ylabel("Kesalahan Status Terbuka B (%)")
    ax.set_title("(c) Sensitivitas Kapasitas Layanan (0,5–8 Slot/Menit)")
    ax.set_ylim(0, 17.5)
    ax.grid(True, alpha=0.6)
    ax.legend(fontsize=7.8, loc="upper right", framealpha=0.94)

    # (d) Exp 5: Controlled Identical Initial State at t=70 (5m & 10m Recovery)
    ax = axes[1, 1]
    m5 = ["JEDA18", "Tutup", "JEDA-P", "JEDA-PA", "Opt-Biaya", "Bebas"]
    m5_lbl = ["JEDA 18", "Tutup", "JEDA-P", "JEDA-PA", "Opt-Biaya", "Bebas"]
    x = np.arange(len(m5))
    e5 = data["exp5_identical_t70"]
    v5  = [e5["window_5min_71_75"][m]["buka"][0] for m in m5]
    v10 = [e5["window_10min_71_80"][m]["buka"][0] for m in m5]

    ax.bar(x - 0.19, v5,  width=0.36, color="#2563EB", label="Jendela 5 Menit (t=71–75)")
    ax.bar(x + 0.19, v10, width=0.36, color="#0F766E", label="Jendela 10 Menit (t=71–80)")
    ax.axhline(e5["common_t70_buka"][0], color="#DC2626", ls="--", lw=1.2, label=f"Titik awal identik t=70 ({e5['common_t70_buka'][0]:.2f}%)")
    for xi, a5, a10 in zip(x, v5, v10):
        ax.text(xi - 0.19, a5 + 0.35, f"{a5:.1f}", ha="center", fontsize=7.3, fontweight="bold", color="#1E3A8A")
        ax.text(xi + 0.19, a10 + 0.35, f"{a10:.1f}", ha="center", fontsize=7.3, fontweight="bold", color="#0F766E")
    ax.set_xticks(x); ax.set_xticklabels(m5_lbl, fontsize=8.2)
    ax.set_ylabel("Rerata Salah Terbuka B (%)")
    ax.set_title("(d) Uji Pemulihan Kondisi Awal Identik di Menit t=70")
    ax.set_ylim(0, 24.5)
    ax.grid(True, axis="y", alpha=0.6)
    ax.legend(fontsize=7.6, loc="upper right", framealpha=0.94)

    out_p = FIG / "fig_v3_coordination_ablation_cap.png"
    fig.savefig(out_p, dpi=300)
    (ART / "fig_v3_coordination_ablation_cap.png").write_bytes(out_p.read_bytes())
    plt.close(fig)
    print("SAVED:", out_p)

if __name__ == "__main__":
    make_upgraded_bode()
    make_master_v3_figure()
