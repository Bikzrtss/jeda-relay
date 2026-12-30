"""Mengekstrak perubahan status jalan akibat bahaya alam dari Historical DriveBC Events 2012.

Sumber: Government of British Columbia, Open Government Licence - British Columbia,
https://open.canada.ca/data/en/dataset/cdf6ab31-fa03-479a-b6e0-f9a0c71edf91
Jalankan: python -I siapkan_data_v7.py drivebc_events_hist_2012.csv transisi_jalan_bc2012.csv
status: 1 = tertutup, 0 = dibuka kembali, -1 = catatan terakhir tanpa kabar pembukaan.
"""
import csv, sys
import pandas as pd

BAHAYA = "Slide|Wash Out|Flood|Debris|Avalanche|Hydro Lines|Tree on Road|Forest Fire|Sink|Bridge Out"
BUKA = "reopened|re-opened|now open|has been cleared"

d = pd.read_csv(sys.argv[1], low_memory=False, encoding="latin1")
d["t"] = pd.to_datetime(d.localupdatetime, format="mixed")
d = d[d.state == "Ongoing"]
d["tutup"] = (d.trafficpattern == "Closed") & ~d.advisorymessage.fillna("").str.contains(BUKA, case=False)
ids = d[d.tutup & d.cause.str.contains(BAHAYA, na=False)].id.unique()
with open(sys.argv[2], "w", newline="") as f:
    w = csv.writer(f)
    w.writerow(["id", "waktu", "status", "distrik", "penyebab"])
    for i, x in d[d.id.isin(ids)].sort_values(["id", "t"], kind="stable").groupby("id"):
        prev = 0
        for r in x.itertuples():
            if int(r.tutup) != prev:
                prev = int(r.tutup)
                w.writerow([i, r.t.isoformat(), prev, x.district.iloc[0], x.cause.iloc[0]])
        if prev:
            w.writerow([i, x.t.iloc[-1].isoformat(), -1, x.district.iloc[-1], x.cause.iloc[-1]])
