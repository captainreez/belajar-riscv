# PROGRESS — RISC-V Visual Lab

> Diperbarui oleh agen eksekutor setelah SETIAP tugas. Sesi baru dimulai dengan membaca file ini.

## Status ringkas
- Fase aktif: **Fase 4 — Bab 0–1 (berikutnya: M04 · ALU: Otak Hitung CPU)**
- URL repo: (dikelola pengguna — pengguna akan push manual via Git Bash)
- URL situs live: (belum)
- `npm run check` terakhir: LULUS (`check:static` 6 halaman + checksum golden valid; `test:unit` 45/45 lulus; `lint:html` lulus; `test:e2e` 46/46 lulus)

## Sedang dikerjakan
- Menyelesaikan modul **M04 (`site/modul/04-alu.html`)** beserta audit Fase 4.

## Langkah berikutnya
1. Selesaikan **M04 (`site/modul/04-alu.html`)**, tes E2E `m04.spec.mjs`, audit screenshot, review independen, scorecard, audit akhir Fase 4, dan commit.
2. Lanjut ke Fase 5 (Bab 2: M05–M13 + Lab Simulator).

## Checklist fase
- [x] F0 Persiapan & scaffolding
- [x] F1 Fondasi desain, shell, komponen UI, beranda kerangka
- [ ] F2 Repo GitHub + CI + deploy Pages (beta) *(dilewati — pengguna akan push manual via Git Bash)*
- [x] F3 Mesin inti (bits, isa, encoder, assembler, memori, cpu) + tes golden
- [ ] F4 Bab 0–1: M00–M04
- [ ] F5 Bab 2: M05–M13 + Lab simulator
- [ ] F6 Bab 3: pipeline/predictor core + M14–M16
- [ ] F7 Bab 4: cache/perf core + M17–M19
- [ ] F8 Halaman pendukung & polish
- [ ] F9 Audit akhir, rilis v1.0.0

## Status modul
| Modul | Status | Skor rata² | Akurasi | Tes E2E | Catatan |
|---|---|---|---|---|---|
| M00 | selesai | 4.9 | 5 | 6/6 | Review independen putaran 1 diperbaiki & lolos putaran 2 |
| M01 | selesai | 4.7 | 5 | 5/5 | Review independen putaran 1 diperbaiki & lolos putaran 2 |
| M02 | selesai | 4.8 | 5 | 3/3 | Review independen putaran 1 (2 P0, 5 P1) diperbaiki & lolos putaran 2 |
| M03 | selesai | 4.8 | 5 | 3/3 | Review independen putaran 1 (1 P0, 4 P1, 5 P2) diperbaiki & lolos putaran 2 |
| M04 | belum | – | – | – | |
| M05 | belum | – | – | – | |
| M06 | belum | – | – | – | |
| M07 | belum | – | – | – | |
| M08 | belum | – | – | – | |
| M09 | belum | – | – | – | |
| M10 | belum | – | – | – | |
| M11 | belum | – | – | – | |
| M12 | belum | – | – | – | |
| M13 | belum | – | – | – | |
| M14 | belum | – | – | – | |
| M15 | belum | – | – | – | |
| M16 | belum | – | – | – | |
| M17 | belum | – | – | – | |
| M18 | belum | – | – | – | |
| M19 | belum | – | – | – | |

## Log sesi (terbaru di atas)
### 2026-12-20 — Modul M03 selesai (score 4.8)
- Dikerjakan: Membangun `site/modul/03-sekuensial.html`, `m03.css`, `m03.js`, `m03/s1-memory.js`..`s5-fsm.js`, `m03/quiz-data.js`, `ui/waveform.js`, menambah `createRegister`, `ghzToPeriodPs`, `periodPsToMaxGhz`, `evaluateTiming` di `core/logic.js`, entri glosarium di `data/glossary.js`, serta tes `tests/unit/sequential-timing.test.mjs` dan `tests/e2e/m03.spec.mjs`.
- Review & perbaikan: Subagent reviewer independen (`5faa1101`) menemukan 1 P0 (`--f-op` seharusnya `--f-opcode` pada segmen `clk→Q`), 4 P1 (nomor ganda di kuis akhir, clipping SVG DFF di 360px, teks bar S4 terpotong, absen kepala panah FSM S5), dan 5 P2 — seluruhnya diperbaiki dan diverifikasi ulang via screenshot putaran 2 & `npm run check`.
- Hasil `npm run check`: `check:static` lulus (6 halaman, checksum golden valid), `test:unit` 45/45 lulus, `lint:html` lulus, `test:e2e` 46/46 lulus.
- Commit: (commit lokal M03)

### 2026-12-20 — Modul M02 selesai (score 4.8)
- Dikerjakan: Membangun `site/modul/02-logika.html`, `m02.css`, `m02.js`, `m02/s1-gates.js`..`s6-decoder.js`, `m02/quiz-data.js`, `ui/gates-svg.js` (`gateSymbol`, `gatePorts`, `signalWire`, `muxTrapezium`), memperbarui `data/modules.js` & `data/glossary.js`, serta menambahkan tes `tests/unit/ripple-truth.test.mjs` dan `tests/e2e/m02.spec.mjs`.
- Review & perbaikan: Subagent reviewer independen (`c7b1e1e6`) menemukan 2 P0 (kabel Half/Full Adder terputus & menembus gerbang serta absennya tabel kebenaran sinkron di S3) dan 5 P1 (tabrakan label Mux 4:1, `<select>` 360px terpotong, fokus keyboard S1/S2 hilang saat update DOM, celah port gerbang SVG, dan tombol Jalankan S4 tanpa animasi langkah) — seluruhnya diperbaiki dan diverifikasi lewat screenshot putaran 2 & `npm run check`.
- Hasil `npm run check`: `check:static` lulus (5 halaman, checksum golden valid), `test:unit` 30/30 lulus, `lint:html` lulus, `test:e2e` 38/38 lulus.
- Commit: (commit lokal M02)

### 2026-12-20 — Modul M01 selesai (score 4.7)
- Dikerjakan: Membangun `site/modul/01-bilangan.html`, `m01.css`, `m01.js`, `m01/s1-bits.js`..`s7-ascii.js`, `m01/quiz-data.js`, beserta tes E2E `tests/e2e/m01.spec.mjs` & `tests/e2e/quiz.spec.mjs`.
- Review & perbaikan: Subagent reviewer independen (`a793879a`) menemukan 1 P0 (slider S3 kehilangan fokus saat input) & 4 P1 (label roda two's complement, perataan nibble/kolom carry, ukuran kotak byte 360px); seluruhnya diperbaiki dan diverifikasi ulang via screenshot putaran 2 & `npm run check`.
- Hasil `npm run check`: `check:static` lulus (5 halaman, checksum golden valid), `test:unit` 30/30 lulus, `lint:html` lulus, `test:e2e` 38/38 lulus.
- Commit: (commit lokal M01)

### 2026-12-20 — Modul M00 selesai (score 4.9)
- Dikerjakan: Membangun `site/modul/00-pengantar.html`, `m00.css`, `m00.js`, `m00/s1-abstraction.js`..`s5-journey.js`, `m00/quiz-data.js`, `ui/svg.js`, memperbarui `ui/dom.js` (`beforeprint`) dan `scripts/screenshots.mjs` (scroll stage sebelum screenshot), serta tes `tests/e2e/m00.spec.mjs`.
- Review & perbaikan: Subagent reviewer independen menemukan 2 P0 (hilang fokus keyboard di S1, tombol modul pertama bab di S5) dan 5 P1 — seluruhnya diperbaiki dan diverifikasi ulang.
- Hasil `npm run check`: `check:static` lulus (3 halaman, checksum golden valid), `test:unit` 28/28 lulus, `lint:html` lulus, `test:e2e` 16/16 lulus.
- Commit: (commit lokal M00)

### 2026-12-20 — Fase 3 selesai (mesin inti RV32IM + 100% tes golden)
- Dikerjakan: Mengimplementasikan `core/bits.js`, `core/logic.js`, `core/alu.js`, `core/isa.js` (48 instruksi RV32IM + 32 register + pseudo + layout/imm map), `core/encoder.js`, `core/memory.js`, `core/assembler.js` (two-pass + pseudo + direktif + 12 jenis error), `core/cpu.js` (step, run, undo, ecall, trace), dan `core/explain.js`, beserta unit test `bits-logic-alu.test.mjs`, `encoder.test.mjs`, dan `programs.test.mjs`.
- Hasil `npm run check`: `check:static` lulus (2 halaman, checksum golden valid), `test:unit` 28/28 lulus (100% golden `numbers.json`, `encoding.json` 65+10, `programs.json` 12+10), `lint:html` lulus, `test:e2e` 8/8 lulus.
- Commit: (commit lokal Fase 3)

### 2026-12-20 — Fase 1 selesai (desain sistem, shell, komponen UI bersama, galeri, beranda kerangka)
- Dikerjakan: Membuat `tokens.css`, `base.css`, `components.css`, `print.css`, `home.css`, `komponen.css`; `core/rng.js`, `core/quiz-logic.js`; `data/modules.js` (20 modul), `data/glossary.js` (20 entri awal); `app/settings.js`, `app/progress.js`, `app/section-tracker.js`, `app/glossary.js`, `app/shell.js`; komponen UI `dom.js`, `icons.js`, `tooltip.js`, `narrator.js`, `bitrow.js`, `number-input.js`, `stepper.js`, `tabs.js`, `controls.js`, `flipcard.js`, `quiz.js`; `site/dev/komponen.html`, `site/index.html`, `favicon.svg`, `mascot.svg`, `scripts/screenshots.mjs`, dan tes `quiz-rng.test.mjs`, `fase1-komponen.spec.mjs`.
- Audit visual & perbaikan: Memperbaiki `label-content-name-mismatch` axe-core pada tombol tema & `number-input`, `replaceChildren(...array)` pada `quiz.js` dan `shell.js`, `[hidden]` CSS agar ringkasan kuis tidak tampil sebelum selesai, serta warna field pada `bitrow` ketika bit bernilai 1.
- Hasil `npm run check`: `check:static` lulus (2 halaman, 8 checksum golden valid), `test:unit` 14/14 lulus, `lint:html` lulus, `test:e2e` 8/8 lulus (desktop & mobile); `npm run shots` menghasilkan 12 screenshot (3 lebar × 2 tema × 2 halaman).
- Commit: (commit lokal Fase 1)

### 2026-12-20 — Fase 0 selesai (scaffolding, konfigurasi, server, check-static, golden integrity)
- Dikerjakan: Memverifikasi alat (`node` v26.15.1, `npm` 11.21.3, `git` 2.55.0), membuat struktur folder `site/`, `tests/`, `scripts/`, `qa/`, menulis `package.json`, `playwright.config.mjs`, `.htmlvalidate.json`, `.gitignore`, `LICENSE`, `scripts/serve.mjs`, `scripts/check-static.mjs`, placeholder `site/index.html`, `tests/unit/golden-integrity.test.mjs`, dan `tests/e2e/smoke.spec.mjs`; memasang dependensi npm & Playwright Chromium.
- Hasil `npm run check`: `check:static` lulus (1 halaman, 8 checksum golden valid), `test:unit` 8/8 lulus, `lint:html` lulus, `test:e2e` 2/2 lulus (desktop & mobile).
- Commit: (akan dibuat pada inisialisasi git lokal `chore: scaffold project and planning docs`)

### 2026-12-20 — Ekstraksi paket prompt & cek alat Fase 0
- Dikerjakan: Mengekstrak `riscv-visual-lab-prompt.zip` ke root workspace, membaca `START_HERE.md`, `AGENTS.md`, `PROGRESS.md`, `plan/00-visi-ruang-lingkup.md`, `plan/01-arsitektur-teknis.md`, `plan/05-quality-loop.md`, `plan/06-deploy-github.md`, `plan/07-roadmap-fase.md`, `plan/08-gaya-bahasa-glosarium.md`, serta memeriksa alat prasyarat (`git` tersedia; `node`, `npm`, `gh` tidak ditemukan).
- Hasil `npm run check`: belum dapat dijalankan karena `node` dan `npm` belum terpasang.
- Commit: (belum — Fase 0 tertahan di langkah 1)
<!-- Format:
### YYYY-MM-DD — ringkasan singkat
- Dikerjakan: ...
- Hasil `npm run check`: (tempel ringkasan: jumlah tes lulus/gagal)
- Commit: <hash> <pesan>
-->

## Keputusan & penyimpangan dari rencana
- Mengekstrak isi `riscv-visual-lab-prompt.zip` ke root workspace karena `AGENTS.md`, `PROGRESS.md`, dan `plan/` sebelumnya hanya berada di dalam arsip tersebut (`START_HERE.md` di root terverifikasi identik via SHA-256).
- Tidak memasang Node.js / `gh` secara sepihak agar tidak mengubah perangkat lunak sistem pengguna tanpa izin; menunggu pengguna memasang prasyarat Node.js ≥ 22.
- Sesuai arahan pengguna ("fokus di websitenya saja, nanti saya saja yang push ke git bash"), `gh` dan push ke GitHub pada Fase 2 dilewati; fokus pada commit lokal yang rapi dan pembangunan situs lengkap.
- Menambahkan `riscv-visual-lab-prompt.zip` ke `.gitignore` agar arsip prompt mentah tidak ikut ter-commit.

## Masalah terbuka
- Lihat `qa/issues.md`.
