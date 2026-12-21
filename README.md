# JEDA · Relay & Telemetry Workbench (`jeda-relay`)

> **JEDA: Satu Giliran untuk Mengoreksi Status Jalan Saat Jaringan Posko Pulih**  
> Tim EgoSpiking — Universitas Brawijaya · GOLDEN QUILL 2027 (Subtema 1: Teknologi, AI & Transformasi Digital)

- **Live Production Deployment**: [https://jeda-relay.vercel.app](https://jeda-relay.vercel.app)
- **Repository**: [https://github.com/Bikzrtss/jeda-relay](https://github.com/Bikzrtss/jeda-relay)

## Ringkasan Teknis

`jeda-relay` adalah workbench rekayasa interaktif untuk algoritma penjadwalan telemetri pascabencana **JEDA-P**, **JEDA-PK**, dan **JEDA-PA** beserta perangkat lapangan **JEDA-NODE R1** (LoRa AS923, FRAM non-volatil, LiFePO4 75 jam, sayap surya 10 Wp).

### Fitur Utama
- **Scroll Cinematic Reveal (`680svh`)**: Transformasi tipografi 3D titanium `J E D A` dengan efek *4D Neon-Ghost*, animasi *explode* `JEDA-NODE R1` 8 rakitan berbasis scroll, transisi mosaik retro-industri, dan kartu pembuktian `156.000` lari simulasi.
- **CAD 3D Interaktif (Three.js)**: Model rakitan `01`–`08` dapat diputar 360°, di-*explode* secara mulus (`0%–100%`), diinspeksi per komponen, dilengkapi *auto-rotate* dan indikator proyeksi waktu nyata.
- **Workbench Eksperimen 156.000 Lari**: Pemutar ulang pemulihan 180 menit (`JEDA 18` vs `JEDA-P` vs `JEDA-PA`), kurva Pareto + CI 95% + uji Wilcoxon, analisis kalibrasi ambang $\tau^*$ distribusi Binomial Negatif, dan Diagram Bode penapis digital $H(z)$.
- **Tema & Bahasa**: Mode Gelap (*Tektronix 1984 / Apollo Gunmetal*) & Mode Terang (*Drafting Vellum*), dwibahasa **Indonesia / English**, serta **Kartu Keputusan Lapangan Siap Cetak** (5 tahap, tahan listrik padam).

## Menjalankan Secara Lokal

```bash
python -m http.server 8765
# Buka http://127.0.0.1:8765
```

## Lisensi & Reproduksibilitas

Seluruh data eksperimen yang ditampilkan di situs ini bersumber langsung dari keluaran terverifikasi (`assets/ringkas_v2.json`, `assets/verifikasi_udp_v2.json`, `assets/hardware_lora_budget.json`, `assets/tau_sweep.json`) dengan jejak hash SHA-256 (`assets/MANIFEST_SHA256.json`). Validasi saat ini berada pada **TRL 4 (skala laboratorium & UDP lokal)**.
