# JEDA: satu giliran untuk mengoreksi status jalan

Situs pendamping esai tim EgoSpiking, Universitas Brawijaya, untuk GOLDEN QUILL 2027 (Subtema 1).

- Situs: https://jeda-relay.vercel.app
- Kode: https://github.com/Bikzrtss/jeda-relay

## Isi situs

| Bagian | Yang bisa dilakukan |
|---|---|
| Alat 3D | Mengurai JEDA-NODE R1 menjadi 12 komponen bernama saat halaman digulir atau lewat penggeser, memilih satu komponen, mengikuti satu pesan, dan melihat isi alat dengan lensa X-ray |
| Cerita 3D | Satu lembah kecil yang bergerak bersama gulir: jembatan putus, giliran dipinjam, utang dicatat, truk berbalik arah, utang dilunasi. Pos, menit, dan jalannya adalah contoh |
| Transisi JEDA | Huruf JEDA dari situs sebelumnya, digerakkan oleh gulir |
| Cara kerja | Lima momen pinjam dan lunasi, tirai dua peta dari operasi simulasi yang sama, serta bagan enam gerbang |
| Laboratorium | Menentukan batas posko, lalu menjalankan 13 aturan pada 1.000 operasi di peramban |
| Bukti | Putar ulang 373 perubahan status jalan nyata, 1.000 skenario acak, uji koordinasi, kapasitas, ruas rumah sakit, penggabungan paket, penapis kanal, dan hitung ulang 156.000 evaluasi |
| Biaya | Taksiran komponen, waktu pancar, dan daya |

Status bukti: TRL 4, yaitu simulasi dan uji protokol di jaringan lokal. Belum ada data lapangan. Model 3D adalah rancangan.

## Asal angka

- `assets/sim.js` adalah padanan `research/jeda_sim_v2.py` di JavaScript, termasuk pembangkit acaknya.
- `assets/data.js` dibuat dari berkas JSON penelitian. Jalankan ulang setiap kali JSON berubah.

```bash
python3 scripts/build_site_data.py
node tests/sim_parity.cjs          # membandingkan simulator dengan rerata penelitian
```

## Menjalankan

```bash
python3 -m http.server 8765        # buka http://localhost:8765
node tests/ui_smoke.cjs            # uji antarmuka, butuh Playwright
```

Parameter URL: `?lang=en` dan `?theme=light`.
