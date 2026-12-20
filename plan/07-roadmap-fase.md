# 07 — Roadmap Fase & Definition of Done

Kerjakan berurutan. Setiap fase diakhiri audit fase (05 §5) dan pembaruan `PROGRESS.md`. Centang tugas di PROGRESS.md, bukan di file ini.

## Fase 0 — Persiapan & scaffolding
1. Cek alat: `node -v` (≥ 22), `npm -v`, `git --version`. Catat versi di PROGRESS.
2. Buat struktur folder (01 §2) dengan file kosong yang diperlukan (jangan buat file modul dulu).
3. Tulis `package.json`, `playwright.config.mjs`, `.htmlvalidate.json`, `.gitignore` (01 §6); `npm install`; `npx playwright install chromium`.
4. Tulis `scripts/serve.mjs` dan `scripts/check-static.mjs` (05 §1.1). `plan/golden/CHECKSUMS.sha256` sudah disediakan perencana — jangan dibuat ulang; check-static hanya memverifikasinya.
5. Tes awal `tests/unit/golden-integrity.test.mjs` (semua JSON golden dapat di-parse; jumlah entri: encoding valid 65 & invalid 10, programs 12 & errors 10, pipeline 7, cache 10, predictor 4, control 37).
6. `git init`, commit pertama.
**DoD**: `npm run check:static` dan `npm run test:unit` hijau; server lokal menyajikan placeholder `site/index.html` sederhana.

## Fase 1 — Fondasi desain & komponen UI
1. `tokens.css`, `base.css` (reset, tipografi, grid latar, fokus), `components.css` (02 §6), `print.css`.
2. `ui/dom.js`, `ui/icons.js`, `app/settings.js` (tema & gerak), `app/progress.js`, `app/shell.js` (header, footer, TOC, prev/next, banner beta), `app/section-tracker.js`, `app/glossary.js` (kerangka).
3. `data/modules.js` (20 modul, judul dari spesifikasi) dan `data/glossary.js` (kerangka, diisi bertahap).
4. Komponen UI generik: bitrow, number-input, stepper, narrator, tooltip, tabs/controls, flipcard, quiz (+ `core/quiz-logic.js`, `core/rng.js` dengan unit test).
5. `site/dev/komponen.html` menampilkan semua komponen di atas.
6. `plan/templates/module.html` → buat `site/modul/` belum; buat beranda kerangka (hero + peta belajar daftar sederhana).
7. Smoke E2E untuk beranda & galeri.
**DoD**: check hijau; screenshot galeri di 3 lebar × 2 tema rapi; navigasi keyboard di semua komponen; reduce motion bekerja.

## Fase 2 — GitHub, CI, deploy (beta)
1. Ikuti 06 §2–§6: repo, workflow, Pages, README awal.
2. Push; pastikan CI hijau & situs live menampilkan beranda kerangka.
**DoD**: URL live 200; smoke test lulus terhadap URL live; URL dicatat di PROGRESS.

## Fase 3 — Mesin inti ISA
1. `core/bits.js` + tes `numbers.json`.
2. `core/isa.js` (tabel 48 instruksi, register, pseudo, FIELD_LAYOUT, IMM_MAP).
3. `core/encoder.js` + tes `encoding.json`.
4. `core/memory.js`, `core/assembler.js` + tes listing/simbol/error `programs.json`.
5. `core/cpu.js` (+ undo, run bertahap, trace) + tes semua program golden (status, exitCode, output, steps, pc, 32 register, memWords).
6. `core/explain.js` + unit test templat (≥ 1 per kategori).
7. `core/logic.js`, `core/alu.js` + tes.
**DoD**: 100% golden Fase 3 lulus; coverage logika penting (opsional `node --test --experimental-test-coverage` ≥ 85% baris untuk core).

## Fase 4 — Bab 0–1 (M00, M01, M02, M03, M04)
Untuk SETIAP modul, siklus wajib:
1. Baca spesifikasi modul + 02 + 08.
2. Salin `plan/templates/module.html` & `page.js`; isi hero, tujuan, section kosong.
3. Bangun section satu per satu (stage → narator → checkpoint), jalankan halaman setelah tiap section.
4. Kuis akhir, ringkasan, miskonsepsi, glosarium terkait.
5. Tes E2E modul (`tests/e2e/mXX.spec.mjs` dari template) + check hijau.
6. Quality loop 05 §2–§4; scorecard lulus.
7. Commit & push; CI hijau; perbarui PROGRESS.
**DoD fase**: 5 modul lulus scorecard; audit fase.

## Fase 5 — Bab 2 (M05–M13) + Lab Simulator
- Urutan: M05, M06, M07, M08, M09, M10, M11, M12, lalu komponen `ui/simulator.js` + `ui/mini-sim.js` (jika belum dibuat saat M08), `lab/simulator.html`, M13.
- Catatan: `mini-sim.js` dibutuhkan mulai M06; buat saat itu dan uji di galeri.
**DoD fase**: 9 modul + lab lulus; semua program golden berjalan identik lewat UI simulator.

## Fase 6 — Bab 3 (M14–M16)
1. `data/datapath-layout.js` (identik dengan golden JSON; unit test membandingkan), `core/datapath.js` + tes `control.json` & activeWires.
2. `ui/datapath-view.js` (render dari layout) + galeri; review visual teliti (kabel, label, zoom-pan mobile).
3. `core/pipeline.js` + tes `pipeline.json`; `core/predictor.js` + tes; `ui/pipeline-grid.js`.
4. M14, M15, M16 (siklus modul seperti Fase 4).
**DoD fase**: 3 modul lulus; golden pipeline/predictor/control 100%.

## Fase 7 — Bab 4 (M17–M19)
1. `core/cache.js` + tes `cache.json`; `core/perf.js` + tes; `ui/cache-view.js`.
2. M17, M18, M19.
**DoD fase**: 3 modul lulus; golden cache 100%.

## Fase 8 — Halaman pendukung & polish
1. Beranda lengkap (metro map, progres, lencana, ekspor/impor), kartu referensi, glosarium penuh (≥ 82 entri) + tooltip istilah di semua modul, tentang, 404, OG image (`scripts/og-image.mjs` merender HTML kecil via Playwright → `og-image.png` 1200×630), favicon, maskot.
2. Selesaikan semua P1 di `qa/issues.md`.
3. Konsistensi lintas modul: warna field, istilah, gaya narator, posisi tombol.
**DoD fase**: semua halaman lulus smoke; tidak ada P0/P1 terbuka.

## Fase 9 — Audit akhir & rilis
1. Audit akhir 05 §6 + review independen semua modul.
2. Perbaiki P0/P1; hapus banner beta; README final.
3. Rilis v1.0.0 (06 §7); verifikasi live; `qa/FINAL_REPORT.md`.
**DoD**: START_HERE §7 terpenuhi seluruhnya.

## Estimasi ukuran kerja (untuk perencanaan sesi)
F0: 1 sesi · F1: 2–3 sesi · F2: 1 sesi · F3: 2–3 sesi · F4: 5 sesi · F5: 10 sesi · F6: 4 sesi · F7: 3 sesi · F8: 2–3 sesi · F9: 2 sesi.
