"""
Automated Reproducibility & Numerical Consistency Verifier for JEDA (GOLDEN QUILL 2027).
Cross-checks every key claim reported in the manuscript directly against the raw JSON outputs:
  - ringkas_v2.json
  - jeda_exp_v3_results.json
  - jeda_exp_v4_results.json
  - verifikasi_udp_v2.json
Exits with status 0 only when 100% of assertions match within rounding tolerance.
"""
import json
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))

def load_json(name):
    with open(os.path.join(HERE, name), encoding="utf-8") as f:
        return json.load(f)

def assert_close(label, actual, expected, tol=0.015):
    ok = abs(actual - expected) <= tol
    mark = "PASS" if ok else "FAIL"
    print(f"  [{mark}] {label:48s}: actual={actual:.4f} vs expected={expected:.4f}")
    if not ok:
        raise AssertionError(f"Mismatch on {label}: {actual} != {expected}")

def main():
    r2 = load_json("ringkas_v2.json")
    r3 = load_json("jeda_exp_v3_results.json")
    r4 = load_json("jeda_exp_v4_results.json")
    udp = load_json("verifikasi_udp_v2.json")

    print("=== JEDA AUTOMATED REPRODUCIBILITY AUDIT ===")
    # 1. Core Baseline (Tabel 2)
    d = r2["Dasar"]
    assert_close("Dasar JEDA 18 B%", d["JEDA18"]["buka"][0], 7.38)
    assert_close("Dasar JEDA-P B%",  d["JEDA-P"]["buka"][0], 2.85)
    assert_close("Dasar JEDA-PA B%", d["JEDA-PA"]["buka"][0], 2.69)
    assert_close("Dasar JEDA-PA D%", d["JEDA-PA"]["tutup"][0], 10.64)
    assert_close("Dasar Bebas W%",   d["Bebas"]["palingTertinggal"][0], 27.55)
    assert_close("Dasar JEDA-P W%",  d["JEDA-P"]["palingTertinggal"][0], 16.98)
    decomp = (d["JEDA18"]["buka"][0] - d["JEDA-P"]["buka"][0]) / (d["JEDA18"]["buka"][0] - d["JEDA-PA"]["buka"][0]) * 100.0
    assert_close("Dekomposisi JEDA-P / (JEDA18->PA) %", decomp, 96.67, tol=0.05)

    # 2. Chance-Constrained Violations (Exp 8A)
    cc = r4["exp8a_chance_constrained"]["Dasar"]["policies"]
    assert cc["Tutup"]["viol_U14"]["k"] == 36
    assert cc["BonusAsim"]["viol_U14"]["k"] == 165
    assert cc["JEDA-P"]["viol_U14"]["k"] == 380
    assert cc["JEDA-PA"]["viol_U14"]["k"] == 457
    assert cc["Bebas"]["viol_U14"]["k"] == 979
    print("  [PASS] Chance-constrained violation counts (Tutup=36, BonusAsim=165, JEDA-P=380, PA=457, Bebas=979)")

    # 3. Separate 4-Metric KoridorRS (Exp 8B)
    krs = {x["metric"]: x for x in r4["exp8b_koridor_rs_4metric"]}
    assert_close("KoridorRS tutupRS diff (pp)", krs["tutupRS"]["mean_diff"], -5.053, tol=0.01)
    assert_close("KoridorRS tutupRS rel (%)",   krs["tutupRS"]["rel_change_pct"], -51.75, tol=0.1)
    assert_close("KoridorRS bukaRS diff (pp)",  krs["bukaRS"]["mean_diff"], +0.479, tol=0.01)
    assert_close("KoridorRS global tutup diff", krs["tutup"]["mean_diff"], -0.780, tol=0.01)

    # 4. Honest Coordination Cost Regime C (Exp 8C)
    c_reg = r4["exp8c_coordination_paired"]["C_LossyIng20"]
    assert_close("Coord Regime C JEDA-P vs Bebas B diff (pp)",  c_reg["JEDA-P_vs_Bebas_B"]["mean_diff"], +0.1471, tol=0.005)
    assert_close("Coord Regime C JEDA-PA vs Bebas B diff (pp)", c_reg["JEDA-PA_vs_Bebas_B"]["mean_diff"], -0.0078, tol=0.005)

    # 5. Equal Physical TX Airtime Bundling (Exp 8E)
    ca = r4["exp8e_fair_bundling"]["CondA_EqualAirtime_NoPenalty"]
    for sname, vals in ca.items():
        assert_close(f"Equal TX duty CondA {sname}", vals["tx_duty_pct"], 0.549, tol=0.005)

    # 6. UDP Protocol Verification (v2)
    assert udp["datagrams_sent"] == 43381
    assert udp["discrepancies"] == 0
    assert udp["debt_preserved_across_reboot"] == 25
    print("  [PASS] UDP 24-byte verification (43,381 datagrams, 0 discrepancies, 25/25 power-loss recoveries)")

    print("\nALL REPRODUCIBILITY CHECKS PASSED 100%!")

if __name__ == "__main__":
    main()
