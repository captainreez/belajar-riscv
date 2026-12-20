# Laporan Audit Akhir — RISC-V Visual Lab (`v1.0.0`)

## 1. Ringkasan Rilis
- **Versi**: `v1.0.0` (banner Beta dihapus, footer diperbarui ke `v1.0.0` dengan tautan navigasi penuh).
- **Cakupan Situs**: **27 halaman HTML statis** di `site/`:
  - Beranda (`site/index.html`)
  - 20 Modul Pembelajaran Interaktif (`site/modul/00-pengantar.html` s.d. `site/modul/19-lanjutan.html`)
  - Lab Simulator Terbuka (`site/lab/simulator.html`)
  - Halaman Referensi (`site/referensi/kartu-rv32i.html`, `site/referensi/glosarium.html`)
  - Halaman Informasi & Kesalahan (`site/tentang.html`, `site/404.html`)
  - Galeri Komponen Dev (`site/dev/komponen.html`)
- **Arsitektur Teknis**: 100% vanilla HTML, CSS, SVG, dan ES2022 modules tanpa CDN, framework UI, bundler, atau aset raster eksternal (`Raster 0.0 KB` di seluruh 27 halaman).

## 2. Hasil Verifikasi Otomatis (`npm run check`)
Seluruh gerbang verifikasi dijalankan setelah perubahan final pada `site/assets/js/app/shell.js` dan lulus tanpa kesalahan:
- **`npm run check:static`**: **LULUS** — 27 halaman diperiksa, checksum seluruh berkas `plan/golden/*.json` valid, ukuran HTML/CSS/JS berada dalam batas wajar, 0 aset raster.
- **`npm run test:unit`**: **LULUS (61/61 tes, 10 suite, 0 gagal, 0 dilewati)** — mencakup `core/bits.js`, `core/logic.js`, `core/alu.js`, `core/isa.js`, `core/encoder.js` (65 valid + 10 invalid golden), `core/datapath.js` (37 mnemonic golden), `core/cache.js` (C1–C10 golden), `core/quiz-logic.js`, serta integritas `plan/golden/*.json`.
- **`npm run lint:html`**: **LULUS** — `html-validate "site/**/*.html"` tanpa error.
- **`npm run test:e2e`**: **LULUS (188/188 tes Playwright desktop & mobile, 0 gagal, 0 dilewati)** — mencakup smoke test seluruh halaman, audit aksesibilitas `axe-core`, mode `prefers-reduced-motion`, dan skenario interaktif M00–M19 serta halaman pendukung.
- **`npm run shots`**: **LULUS** — tangkapan layar penuh di `qa/screenshots/` untuk 27 halaman pada 3 ukuran layar (`360`, `768`, `1280`) dan 2 tema (`light`, `dark`).

## 3. Catatan Masalah (`qa/issues.md`)
- Seluruh isu P0 dan P1 telah diselesaikan pada fase masing-masing.
- Isu P2 (`og-image.png`) ditutup dengan keputusan desain *zero-raster* (`Raster 0.0 KB`, menggunakan `favicon.svg`).

## 4. Langkah Lanjutan (Manual oleh Pengguna)
Sesuai instruksi pengguna, seluruh perubahan disimpan sebagai commit lokal di branch `main` dengan tag lokal `v1.0.0`. Pengguna dapat melakukan `git push origin main --tags` melalui Git Bash saat siap mempublikasikan ke repositori remote.
