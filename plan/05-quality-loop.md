# 05 — Quality Loop (Evaluasi Berkelanjutan)

Kualitas dievaluasi terus-menerus di tiga tingkat. Tidak ada tugas yang "selesai" sebelum lolos tingkat yang berlaku.

## 1. Gerbang otomatis — `npm run check` (setiap perubahan, wajib hijau sebelum commit)
Urutan & isi:
1. **check:static** (`scripts/check-static.mjs`, tanpa dependensi) — gagal jika:
   - checksum `plan/golden/*.json` tidak sama dengan `plan/golden/CHECKSUMS.sha256` (hitung SHA-256 setelah mengubah CRLF → LF, agar aman di Windows);
   - ada `href="/`, `src="/`, atau `url(/` di `site/` (kecuali `404.html`; dan 404.html wajib punya `<base href=`);
   - target `href`/`src` lokal tidak ada (abaikan `#…`, `mailto:`, `http(s)://` pada `<a>`);
   - ada `<script src="http`, `<link href="http`, `@import url(http`, atau font eksternal;
   - file di `site/assets/js/core/` memakai `document`, `window`, `localStorage`, `navigator`;
   - teks terlarang di `site/`: `TODO`, `FIXME`, `lorem`, `ipsum`, `TBD` (case-insensitive; atribut `placeholder=` dikecualikan);
   - halaman modul melanggar kontrak 01-arsitektur §3 (hitung elemen wajib);
   - setiap modul di `data/modules.js` tidak punya file, atau file modul tidak terdaftar;
   - anggaran ukuran (01-arsitektur §7) terlampaui; laporkan ukuran per halaman.
   Keluaran: daftar pelanggaran per file + exit code 1 jika ada.
2. **test:unit** — `node --test`: semua golden (numbers, encoding, programs, pipeline, cache, predictor, control, datapath layout) + unit test lain. Tes golden membaca langsung dari `plan/golden/`.
3. **lint:html** — html-validate tanpa error.
4. **test:e2e** — Playwright (desktop + mobile):
   - `smoke.spec.mjs` untuk SETIAP halaman dari `data/modules.js` + halaman pendukung: status 200; tidak ada `console.error`/`pageerror`; tidak ada request gagal; ada tepat satu `h1`; tidak ada scroll horizontal dokumen (`scrollWidth <= clientWidth + 1`) di 360px; setiap `[data-interactive]` ter-mount (punya anak elemen); axe-core: 0 pelanggaran `serious`/`critical`; navigasi Tab mencapai kontrol pertama tiap stage; dengan `page.emulateMedia({ reducedMotion: 'reduce' })` tidak ada elemen dengan animasi CSS berjalan > 0 (`getAnimations()` kosong atau semua `finished`).
   - `mXX.spec.mjs` untuk tes khusus tiap modul (daftar di spesifikasi modul).
   - `quiz.spec.mjs`: jawab kuis akhir sebuah modul → skor tersimpan → status selesai di beranda.

Golden adalah kebenaran: jika tes golden gagal, perbaiki kode. **Jangan** melemahkan tes, menambah `skip`, atau mengubah ekspektasi.

## 2. Review visual & interaksi (setiap section/modul)
1. `npm run shots` — `scripts/screenshots.mjs` (memakai Playwright) mengambil screenshot halaman yang diubah di 360×740, 768×1024, 1280×800 × tema terang/gelap → `qa/screenshots/<halaman>/<lebar>-<tema>.png`, plus screenshot tiap stage setelah 1 interaksi preset (pakai `data-testid` preset).
2. **Buka dan lihat setiap screenshot** (jika lingkunganmu bisa membaca gambar). Periksa daftar ini, tulis temuan di scorecard:
   - teks terpotong / tumpang tindih / keluar kartu; label SVG bertabrakan dengan kabel;
   - kontras rendah (terutama tema gelap), warna field tidak konsisten dengan 02-design;
   - stage terlalu kecil di mobile, target sentuh < 40px, kontrol tersembunyi di luar layar;
   - hierarki visual jelas: judul section → teks singkat → stage → narator;
   - tidak ada area kosong aneh atau loncatan layout.
3. Jika tersedia alat otomasi browser (Playwright MCP, Chrome), jalankan alur interaksi seperti mahasiswa: setiap tombol stage, preset, reset, keyboard-only (Tab/Enter/Spasi/panah), kuis checkpoint & akhir. Jika tidak tersedia, pastikan tes E2E modul mencakup semua alur ini.
4. **Uji "mahasiswa baru"**: baca setiap section seolah baru pertama kali; jawab: (a) apa pesan intinya? (b) apakah visual menunjukkannya tanpa membaca teks panjang? (c) apakah narator menjelaskan setiap perubahan? Jika ada "tidak", perbaiki.

## 3. Rubrik & scorecard (setiap modul)
Isi `qa/scorecard.md` memakai `plan/templates/scorecard.md`. Skala 1–5:
| # | Kriteria | 5 berarti |
|---|---|---|
| 1 | Akurasi teknis | semua fakta sesuai 04-referensi & golden; tidak ada angka karangan |
| 2 | Visual-first | setiap konsep punya visual; teks ≤ 120 kata/section |
| 3 | Interaktivitas bermakna | interaksi memicu prediksi & umpan balik, bukan dekorasi |
| 4 | Kejelasan pedagogi | urutan mudah→sulit, narator jelas, contoh konkret |
| 5 | Konsistensi desain | token, komponen bersama, semantik warna |
| 6 | Aksesibilitas | keyboard penuh, ARIA, kontras AA, reduce motion |
| 7 | Responsif | rapi di 360/768/1280, kedua tema |
| 8 | Robustness & performa | tidak ada error, input aneh ditangani, < 100 ms respons |
| 9 | Kualitas kode | modular, JSDoc, tanpa duplikasi/dead code |
**Lulus**: semua ≥ 4, Akurasi = 5, rata-rata ≥ 4,3. Jika tidak lulus: perbaiki dan nilai ulang (maks 3 putaran); sisa masalah → `qa/issues.md` dengan prioritas, dikerjakan di Fase 8.

## 4. Review independen (setiap modul; wajib di Fase 9 untuk semua)
- Jika bisa membuat subagent: jalankan reviewer dengan prompt `plan/templates/reviewer-prompt.md` (reviewer tidak melihat proses pembuatan, hanya spesifikasi, screenshot, kode, dan hasil tes). Reviewer TIDAK memperbaiki — hanya melaporkan temuan P0/P1/P2.
- Jika tidak bisa: lakukan review sendiri pada sesi BARU (setelah `/clear`) dengan prompt yang sama.
- P0 (salah fakta, fitur spesifikasi hilang, error, aksesibilitas blocker) wajib diperbaiki sebelum lanjut modul berikutnya. P1 diperbaiki sebelum Fase 9 selesai. P2 opsional.

## 5. Audit fase (setiap akhir fase)
- `npm run check` penuh + `npm run shots` untuk semua halaman fase itu.
- Regresi: buka beranda & 2 modul acak dari fase sebelumnya, bandingkan dengan screenshot lama (perubahan tak sengaja?).
- Setelah Fase 2: cek CI GitHub hijau (`gh run list --limit 1`) dan situs live (lihat 06-deploy §5).
- Catat ringkasan audit di `PROGRESS.md`.

## 6. Audit akhir (Fase 9) — tambahan
- Playwright di Firefox & WebKit (`npx playwright install firefox webkit`, jalankan smoke dengan project tambahan sementara).
- Lighthouse desktop untuk beranda, M07, M13, M14, M16 (`npx lighthouse <url> --preset=desktop --output=json --quiet --chrome-flags="--headless"`); target 00-visi. Jika Lighthouse tidak bisa dijalankan di lingkunganmu, catat dan andalkan axe + anggaran ukuran.
- Proofreading seluruh teks: istilah konsisten (08), tidak ada typo, tidak ada kalimat > 25 kata.
- Uji alur penuh mahasiswa: beranda → M00 … M19 cepat (lihat section + kuis) → semua stasiun selesai → lencana "Lulus".
- Tulis `qa/FINAL_REPORT.md`: ringkasan fitur, hasil tes (angka), skor rubrik per modul, hasil Lighthouse/axe, masalah tersisa (P2), URL live.
