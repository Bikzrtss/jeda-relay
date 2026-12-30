# JEDA Research Suite — Reproducibility Package (GOLDEN QUILL 2027)

**Judul:** *JEDA: Satu Giliran untuk Mengoreksi Status Jalan Saat Jaringan Posko Pulih*  
**Tim:** EgoSpiking — Bimo Satrio (Ketua), Ivan Fadhila, Putra Pangeran Jeremia  
**Institusi:** Universitas Brawijaya, Malang  
**Status Validasi:** TRL 4 (simulasi komputasional terkontrol, enumerasi ruang keadaan menyeluruh, audit ruang-bersih independen, dan verifikasi protokol UDP lokal; belum melalui uji perangkat keras fisik lapangan).

---

## 1. Lingkungan Eksekusi & Dependensi

Seluruh hasil komputasional yang dilaporkan dalam naskah dijalankan dan diverifikasi pada:

- **Python:** 3.14.0 (kompatibel penuh dengan Python 3.10+)
- **NumPy:** 2.3.x (`pip install numpy`)
- **SciPy:** 1.15.x (`pip install scipy`) — untuk uji Wilcoxon berpasangan, distribusi Binomial eksak, dan respons frekuensi `scipy.signal.freqz`
- **Matplotlib & Pillow:** untuk regenerasi seluruh grafik 300 DPI (`pip install matplotlib pillow`)

```bash
pip install numpy scipy matplotlib pillow
```

---

## 2. Daftar Berkas & Pemetaan ke Tabel/Gambar Naskah

| Berkas | Fungsi | Estimasi Durasi | Tabel / Gambar pada Naskah |
| :--- | :--- | :---: | :--- |
| `jeda_sim_v2.py` | Simulator inti 13 kebijakan × 12 skenario × 1.000 benih berpasangan (`100..1099`; eksplorasi terpisah `0..99`) = 156.000 evaluasi | ~140 detik | Tabel 2, Tabel 3, Gambar 3 |
| `hasil_uji_v2.csv` | Data mentah 156.000 baris per benih (semua 16 metrik), 22,6 MB; tidak disimpan di repositori, ditulis ulang oleh `jeda_sim_v2.py` | Dibuat saat simulasi | Sumber primer seluruh tabel v2 & v4 |
| `ringkas_v2.json` | Ringkasan rerata & IK 95% seluruh 13 kebijakan × 12 skenario | Artefak tersimpan | Tabel 2, Tabel 3, Tabel 4 |
| `jeda_exp_v3.py` | 7 eksperimen v3 (koordinasi A–E, sensitivitas kapasitas 0,5–8/mnt, pemulihan kondisi awal identik $t=70$, sapuan $\alpha$ EWMA, kuantil Binomial) | ~120 detik | Gambar 2d, Tabel B1, Gambar B1 |
| `jeda_exp_v4.py` | 6 penyempurnaan v4: optimasi kendala probabilistik 13 kebijakan (IK Wilson 95%), uji 4-indikator terpisah `KoridorRS`, uji berpasangan koordinasi A–E, ablasi faktorial penuh $2^3=8$ (`M1..M8`), penggabungan paket pada anggaran waktu pancar fisik identik (Kondisi A & B), dan kalibrasi multimetrik $\tau \in \{18,32,35\}$ | ~150 detik | Gambar 2, Gambar 3, Tabel 4, Tabel 5, Tabel A1–A4 |
| `jeda_exp_v5_exhaustive.py` | Enumerasi ruang keadaan menyeluruh $N \in \{2,3,4\}$ (13.120 keadaan penuh; batas ketat $2N-1 \le 2N$; siklus kelaparan tak terbatas pada `Bebas`), validasi luar-sampel $\alpha$ (`benih 2000..2999`), uji batas kegagalan longsor persisten asimetris & bencana majemuk ekstrem, serta rincian BoM 2 unit TRL 5 | ~125 detik | Subbab 2.2, 2.6, 2.7, Tabel A5, Tabel B1, Tabel B3 |
| `independent_audit.py` | Implementasi ruang-bersih (*clean-room*) independen tanpa impor kode simulator utama; memverifikasi 24.000 lintasan (`|selisih| < 10⁻⁵`) dan 0 pelanggaran batas $2N$ jenuh | ~75 detik | Subbab 2.2, 2.3, Tabel C1 |
| `uji_udp_v2.py` | Verifikasi soket UDP lokal protokol 24 bita `JEDA-WIRE v2` (43.381 datagram, CRC-16, HMAC-SHA256, 25/25 simulasi pemutusan daya FRAM/WAL) | ~8 detik | Subbab 2.7, Tabel C1 |
| `hardware_lora_budget.json` | Pemodelan analitik *Time-on-Air* Semtech SX1262 (BW 125 kHz, CR 4/5), estimasi anggaran tautan NLOS, dan neraca daya LiFePO4 19,2 Wh | Artefak tersimpan | Tabel B2, Tabel B3 |
| `jeda_alur_2segmen_v5.puml` | Spesifikasi alur monokrom tiga lajur dua segmen & 6 cabang keputusan (Persamaan 1–2) | <2 detik | Gambar 1 |
| `generate_figures_v4.py` | Generator grafik ilmiah 300 DPI (`fig_chance_constrained_v4.png`, `fig_bode_upgraded_v4.png`, `fig_v4_master_proof.png`) | ~6 detik | Gambar 3, Gambar 4 |
| `jeda_exp_v6_validasi.py` | Validasi pilihan kebijakan pada benih baru `2000..2999`, sapuan laju perubahan status 0,4%–8% per menit, pencatatan utang saat ACK, kehilangan laporan ke relai dengan cara pengumpulan yang sama untuk semua aturan, serta batas EIRP dan otonomi penerima aktif | ~45 detik (4 inti) | Tabel 4, Tabel A5, Subbab 2.5–2.7 |
| `generate_figures_v6.py` | Grafik naskah ukuran cetak 14 cm dari berkas JSON | ~5 detik | Gambar 3, Gambar 4 |
| `siapkan_data_v7.py` | Mengekstrak perubahan status jalan akibat bahaya alam dari Historical DriveBC Events 2012 | ~5 detik | Subbab 2.6 |
| `jeda_exp_v7_data_nyata.py` | Putar ulang 373 perubahan status jalan nyata dan 2.000 skenario acak (1.000 latih, 1.000 uji) | ~4 menit (4 inti) | Subbab 2.6, Gambar 5 |
| `jeda_exp_v7_datasheet.py` | Batas galat komponen dari lembar data, sebaran otonomi baterai, kanal dengan peluang terima terukur | ~1 menit | Subbab 2.8, Tabel D1 |
| `generate_figures_v7.py` | Gambar 5 dan diagram Bode (Gambar B1) | ~5 detik | Gambar 5, Gambar B1 |
| `jeda_alur_v7.html`, `jeda_urutan_v7.puml` | Sumber diagram alir dan diagram urutan UML hitam putih | - | Gambar 1, Gambar 2 |
| `verify_repro.py` | Skrip pemeriksaan otomatis 44 klaim numerik kunci pada naskah terhadap seluruh berkas JSON hasil | <1 detik | Audit integritas menyeluruh |

---

## 3. Kamus Data (`hasil_uji_v2.csv`)

- `kondisi`: Nama skenario (`Dasar`, `Kanal50`, `ACK20`, `ACKblok`, `Lambat`, `Serentak`, `Jarang`, `Pulih`, `Besar`, `Gilbert`, `KoridorRS`, `Badai8`).
- `seed`: Benih acak deterministik (`100` hingga `1099`; berpasangan lintas seluruh 13 kebijakan; benih uji luar-sampel terpisah `2000` hingga `2999` pada `jeda_exp_v5_exhaustive.py`).
- `metode`: Salah satu dari 13 kebijakan (`Usia`, `Perubahan`, `Bonus6`, `Bonus8`, `Bonus12`, `BonusAsim`, `JEDA18`, `Tutup`, `Bebas`, `JEDA-P`, `JEDA-PK`, `JEDA-PA`, `Opt-Biaya`).
- `buka` ($B$): Persentase pos-menit kesalahan status terbuka (jalan fisik tertutup $s_i=1$, layar pusat menampilkan terbuka $y_i=0$).
- `tutup` ($D$): Persentase pos-menit kesalahan status tertutup (jalan fisik terbuka $s_i=0$, layar pusat menampilkan tertutup $y_i=1$).
- `tua` ($U$): Persentase pos-menit informasi kedaluwarsa ($t - g_i(t) \ge 18$ menit).
- `palingTertinggal` ($W$): $\max_i U_i$, persentase kedaluwarsa pada pos dengan keterlambatan pembaruan tertinggi.
- `jainFresh`: Indeks Keadilan Jain atas proporsi kesegaran tiap pos $f_i = 1 - U_i/100$.
- `bukaRS`, `tutupRS`: Persentase kesalahan status terbuka dan tertutup khusus pada 3 koridor prioritas rumah sakit (`ID 0, 1, 2`).
- `riskRho3`, `riskRho5`: Biaya risiko gabungan $L(\rho)$ pada rasio bobot $\rho = 3$ dan $\rho = 5$.

---

## 4. Perintah Reproduksi Penuh

```bash
# 1. Jalankan ulang simulasi inti 156.000 evaluasi
python jeda_sim_v2.py

# 2. Jalankan ulang eksperimen lanjutan v3, v4, enumerasi v5, dan audit ruang-bersih independen
python jeda_exp_v3.py
python jeda_exp_v4.py
python jeda_exp_v5_exhaustive.py
python jeda_exp_v6_validasi.py
python jeda_exp_v7_data_nyata.py
python jeda_exp_v7_datasheet.py
python independent_audit.py

# 3. Jalankan ulang verifikasi protokol 24 bita UDP lokal
python uji_udp_v2.py

# 4. Regenerasi seluruh grafik 300 DPI dan jalankan audit konsistensi otomatis (44 pemeriksaan)
python generate_figures_v6.py
python generate_figures_v7.py
python verify_repro.py
```

---

## 5. Sumber data terbuka v7

- `transisi_jalan_bc2012.csv` diturunkan dari *Historical DriveBC Events* (Government of British Columbia, Open Government Licence - British Columbia, https://open.canada.ca/data/en/dataset/cdf6ab31-fa03-479a-b6e0-f9a0c71edf91). Berkas tahun 2012 diambil dari salinan publik di GitHub karena portal asal tidak dapat dijangkau saat penelitian. Penyebab yang dipilih: longsor, salju longsor (termasuk penutupan pencegahan), banjir, jalan tergerus, puing, kebakaran hutan, pohon atau kabel listrik tumbang.
- Peluang terima LoRa: Gonzalez-Palacio dkk. (2023), doi:10.3390/data8010004.
- Rentang arus tidur, kapasitas pakai, jumlah kiriman ulang, dan toleransi resistor 1% adalah asumsi tim, bukan hasil ukur.
