"""Collect the published figures shown on the site into assets/data.js.
Run after research/*.json change:  python3 scripts/build_site_data.py"""
import json, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
L = lambda n: json.load(open(os.path.join(R, "research", n + ".json")))
base, v3, v4, v5 = L("ringkas_v2"), L("jeda_exp_v3_results"), L("jeda_exp_v4_results"), L("jeda_exp_v5_results")
hw, udp, clean = L("hardware_lora_budget"), L("verifikasi_udp_v2"), L("cleanroom_audit_report")
M = dict(B="buka", D="tutup", U="tua", W="palingTertinggal", BRS="bukaRS", DRS="tutupRS")
POL = ["JEDA18", "JEDA-P", "JEDA-PA", "Bebas"]
co = v4["exp8c_coordination_paired"]
bund = v4["exp8e_fair_bundling"]["CondB_EqualAirtime_SymbolPER"]
out = {
    "base": {c: {p: {k: base[c][p][f][0] for k, f in M.items()} for p in base[c]} for c in base},
    "ci": {p: base["Dasar"][p]["buka"] for p in base["Dasar"]},
    "koordinasi": {k: {"B": {p: v["means_B"][p] for p in POL}, "P": v["JEDA-P_vs_Bebas_B"], "PA": v["JEDA-PA_vs_Bebas_B"]} for k, v in co.items()},
    "kapasitas": {k: {p: {"B": v[p]["buka"][0], "W": v[p]["W"][0]} for p in POL} for k, v in v3["exp3_capacity"].items()},
    "rs": v4["exp8b_koridor_rs_4metric"],
    "paket": {k: {"bytes": v["bytes"], "toa": v["toa_ms"], "bukti": v["per_post_hmac"], "B": v["buka"][0], "U": v["tua"][0], "W": v["W"][0]} for k, v in bund.items()},
    "enumerasi": v5["exp9a_exhaustive_enumeration"],
    "bom": v5["exp9d_cost_bom_trl5"]["bom_2unit_trl5"],
    "lora": hw["lora_as923"], "energi": hw["energy_budget"], "udp": udp, "ruangBersih": clean,
}
# Hasil v6 dan v7. Selama JSON-nya belum ada di cabang ini, isi lama di data.js dipertahankan.
old = open(os.path.join(R, "assets", "data.js")).read()
old = json.loads(old[old.index("JEDA_DATA=") + 10:old.rindex(";")])
v6 = os.path.join(R, "research", "jeda_exp_v6_results.json")
if os.path.exists(v6):
    d = json.load(open(v6))
    pick = lambda c: {k[:-7]: p for k, p in c["pilihan"].items() if k.endswith("_wilson")}
    out["peta"] = {"laju": {r: pick(c) for r, c in d["laju"].items()}, "benihBaru": pick(d["pilihan"]["luar_sampel"])}
else:
    out["peta"] = old["peta"]
v7 = [os.path.join(R, "research", "jeda_exp_v7_" + n + ".json") for n in ("results", "datasheet")]
if all(map(os.path.exists, v7)):
    d, h = (json.load(open(f)) for f in v7)
    rules = POL + ["Tutup", "Opt-Biaya"]
    out["nyata"] = {"data": d["data"], "tunda": {c: {p: [v[p]["tutup_rerata"], v[p]["buka_rerata"]] for p in rules} for c, v in d["putar_ulang"].items()}}
    out["acak"] = {k: {p: d["skenario_acak"]["uji"][p][k]["p95"] for p in rules} for k in ("L3", "L5")}
    out["batas"] = {"baterai": h["alat"]["baterai_hari"], "flashHari": h["alat"]["memori"]["flash_hari_1_tulis_per_menit"]}
else:
    out.update({k: old[k] for k in ("nyata", "acak", "batas") if k in old})

def strip(o):
    if isinstance(o, dict): return {k: strip(x) for k, x in o.items() if k not in ("p_raw",)}
    if isinstance(o, list): return [strip(x) for x in o]
    return o
with open(os.path.join(R, "assets", "data.js"), "w") as f:
    f.write("/* Dibuat oleh scripts/build_site_data.py dari research/*.json. Jangan sunting manual. */\nwindow.JEDA_DATA=" + json.dumps(strip(out), ensure_ascii=False, separators=(",", ":")) + ";\n")
print("assets/data.js", os.path.getsize(os.path.join(R, "assets", "data.js")), "bita")
