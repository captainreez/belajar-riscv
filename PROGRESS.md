# PROGRESS — RISC-V Visual Lab

> Diperbarui oleh agen eksekutor setelah SETIAP tugas. Sesi baru dimulai dengan membaca file ini.

## Status ringkas
- Fase aktif: **Fase 8 — Halaman Pendukung & Polish (`kartu-rv32i.html`, `glosarium.html`, `tentang.html`, `404.html`, beranda)**
- URL repo: (dikelola pengguna — pengguna akan push manual via Git Bash)
- URL situs live: (belum)
- `npm run check` terakhir: LULUS (`check:static` 23 halaman + checksum golden valid; `test:unit` 61/61 lulus; `lint:html` lulus; `test:e2e` 174/174 lulus)

## Sedang dikerjakan
- Membangun halaman pendukung **Fase 8** (`referensi/kartu-rv32i.html`, `referensi/glosarium.html`, `tentang.html`, `404.html`, melengkapi `index.html`).

## Langkah berikutnya
1. Bangun `referensi/kartu-rv32i.html`, `referensi/glosarium.html`, `tentang.html`, dan `404.html` + tes E2E `pendukung.spec.mjs`.
2. Jalankan audit **Fase 9**: hapus banner Beta, `npm run check` penuh + `qa/FINAL_REPORT.md` + tag `v1.0.0`.

## Checklist fase
- [x] F0 Persiapan & scaffolding
- [x] F1 Fondasi desain, shell, komponen UI, beranda kerangka
- [ ] F2 Repo GitHub + CI + deploy Pages (beta) *(dilewati — pengguna akan push manual via Git Bash)*
- [x] F3 Mesin inti (bits, isa, encoder, assembler, memori, cpu) + tes golden
- [x] F4 Bab 0–1: M00–M04
- [x] F5 Bab 2: M05–M13 + Lab simulator
- [x] F6 Bab 3: pipeline/predictor core + M14–M16
- [x] F7 Bab 4: cache/perf core + M17–M19
- [ ] F8 Halaman pendukung & polish
- [ ] F9 Audit akhir, rilis v1.0.0

## Status modul
| Modul | Status | Skor rata² | Akurasi | Tes E2E | Catatan |
|---|---|---|---|---|---|
| M00 | selesai | 4.9 | 5 | 6/6 | Review independen putaran 1 diperbaiki & lolos putaran 2 |
| M01 | selesai | 4.7 | 5 | 5/5 | Review independen putaran 1 diperbaiki & lolos putaran 2 |
| M02 | selesai | 4.8 | 5 | 3/3 | Review independen putaran 1 (2 P0, 5 P1) diperbaiki & lolos putaran 2 |
| M03 | selesai | 4.8 | 5 | 3/3 | Review independen putaran 1 (1 P0, 4 P1, 5 P2) diperbaiki & lolos putaran 2 |
| M04 | selesai | 4.7 | 5 | 3/3 | Review independen putaran 1 (3 P0, 6 P1, audit Bab 0–1) diperbaiki & lolos putaran 2 |
| M05 | selesai | 4.9 | 5 | 3/3 | Review independen (`f3ed3778`, 0 P0) + perbaikan P1/P2 & mode gelap lolos |
| M06 | selesai | 4.8 | 5 | 3/3 | Lolos 70/70 E2E, axe-core, & audit screenshot 360/1280 |
| M07 | selesai | 5.0 | 5 | 4/4 | Lab Encoder/Decoder, kurva `IMM_MAP`, & `m07-quiz-verify` lolos 80/80 E2E |
| M08 | selesai | 4.8 | 5 | 4/4 | Ekspansi `lui+addi`, kalkulator M 64-bit, & latihan rakit lolos 90/90 E2E |
| M09 | selesai | 4.9 | `npm run check` + 6 shots | `memory-view.js` + 7 stage interaktif & `m09.spec.mjs` |
| M10 | selesai | 4.9 | `npm run check` + 6 shots | 6 stage kontrol aliran, P02-sum golden, `m10.spec.mjs` |
| M11 | selesai | 4.9 | `npm run check` + 6 shots | 6 stage fungsi/stack/rekursi P04, 3 bug nyata S5, `m11.spec.mjs` |
| M12 | selesai | 4.9 | `npm run check` + 6 shots | `code-editor.js` + 5 stage assembler dua pass & `m12.spec.mjs` |
| M13 | selesai | 4.9 | `npm run check` + 12 shots | `simulator.js`, `examples.js`, `lab/simulator.html`, 6 misi, `m13.spec.mjs` |
| M14 | selesai | 4.9 | `npm run check` + 6 shots | `datapath.js`, `datapath-view.js`, 6 stage single-cycle, `m14.spec.mjs` |
| M15 | selesai | 4.9 | `npm run check` + 6 shots | `pipeline.js` (7/7 golden), `pipeline-grid.js`, 5 stage, `m15.spec.mjs` |
| M16 | selesai | 4.9 | `npm run check` + 6 shots | 5 stage hazard/forwarding/reorder/prediktor & `m16.spec.mjs` |
| M17 | selesai | 4.9 | `npm run check` + 6 shots | `cache-view.js`, `cache-scenarios.js`, 5 stage cache C1–C10 & `m17.spec.mjs` |
| M18 | selesai | 4.9 | `npm run check` + 6 shots | 5 stage performa/Amdahl/duel desain & `m18.spec.mjs` |
| M19 | selesai | 4.9 | `npm run check` + 6 shots | 5 stage ekstensi lanjutan, trap, VM, roadmap & `m19.spec.mjs` |

## Log sesi (terbaru di atas)
### 2026-12-21 — Modul M19 selesai — Fase 7 rampung (score 4.9)
- Membangun `site/modul/19-lanjutan.html` (S1–S5, 1 checkpoint, kuis 6 soal, ringkasan, miskonsepsi), `m19/*`, dan `tests/e2e/m19.spec.mjs`.
- Menambahkan 3 entri glosarium (`privilege-mode`, `trap`, `virtual-memory`; total 103 entri glosarium) di `site/assets/js/data/glossary.js`.
- Memverifikasi `npm run check` lulus (23 halaman `check:static`, 61/61 unit, `lint:html`, 174/174 E2E) serta 6 screenshot (`360/768/1280` × light/dark).

### 2026-12-21 — Modul M18 selesai (score 4.9)
- Membangun `site/modul/18-performa.html` (S1–S5, 1 checkpoint, kuis 6 soal, ringkasan, miskonsepsi), `m18/*`, dan `tests/e2e/m18.spec.mjs`.
- Menambahkan 3 entri glosarium (`cpi`, `amdahl`, `speedup`) di `site/assets/js/data/glossary.js`.
- Memverifikasi `npm run check` lulus (22 halaman `check:static`, 61/61 unit, `lint:html`, 168/168 E2E) serta 6 screenshot (`360/768/1280` × light/dark).

### 2026-12-21 — Modul M17 selesai (score 4.9)
- Membangun `data/cache-scenarios.js` (C1–C10) dan `ui/cache-view.js`.
- Membangun `site/modul/17-cache.html` (S1–S5, 1 checkpoint, kuis 7 soal, ringkasan, miskonsepsi), `m17/*`, dan `tests/e2e/m17.spec.mjs`.
- Menambahkan 3 entri glosarium (`locality`, `amat`, `write-back`) di `site/assets/js/data/glossary.js`.
- Memverifikasi `npm run check` lulus (21 halaman `check:static`, 61/61 unit, `lint:html`, 164/164 E2E) serta 6 screenshot (`360/768/1280` × light/dark).

### 2026-12-21 — Modul M16 selesai — Fase 6 rampung (score 4.9)
- Membangun `site/modul/16-hazard.html` (S1–S5, 1 checkpoint, kuis 8 soal, ringkasan, miskonsepsi), `m16/*`, dan `tests/e2e/m16.spec.mjs`.
- Menambahkan dukungan sel `flush` pada `ui/pipeline-grid.js` serta 3 entri glosarium (`data-hazard`, `control-hazard`, `branch-prediction`).
- Menyiapkan `core/cache.js` dan `tests/unit/cache.test.mjs` (lulus 10/10 skenario golden `cache.json`) untuk Fase 7.
- Memverifikasi `npm run check` lulus (20 halaman `check:static`, 61/61 unit, `lint:html`, 158/158 E2E) serta 6 screenshot (`360/768/1280` × light/dark).

### 2026-12-21 — Modul M15 selesai (score 4.9)
- Membangun `core/pipeline.js` (+ `tests/unit/pipeline.test.mjs` lulus 7/7 program `pipeline.json`), `core/predictor.js` (+ `tests/unit/predictor.test.mjs` lulus 4/4 `predictor.json`), dan `ui/pipeline-grid.js`.
- Membangun `site/modul/15-pipeline.html` (S1–S5, 1 checkpoint, kuis 7 soal, ringkasan, miskonsepsi), `m15/*`, dan `tests/e2e/m15.spec.mjs`.
- Menambahkan 2 entri glosarium (`throughput`, `latency`) di `site/assets/js/data/glossary.js`.
- Memverifikasi `npm run check` lulus (19 halaman `check:static`, 59/59 unit, `lint:html`, 148/148 E2E) serta 6 screenshot (`360/768/1280` × light/dark).

### 2026-12-21 — Modul M14 selesai (score 4.9)
- Membangun `data/datapath-layout.js`, `data/control-table.js`, `core/datapath.js` (+ `tests/unit/datapath.test.mjs` lulus 37/37 mnemonic `control.json`), dan `ui/datapath-view.js`.
- Membangun `site/modul/14-single-cycle.html` (S1–S6, 2 checkpoint, kuis 8 soal, ringkasan, miskonsepsi), `m14/*`, dan `tests/e2e/m14.spec.mjs`.
- Menambahkan 3 entri glosarium (`datapath`, `control-unit`, `critical-path`) di `site/assets/js/data/glossary.js`.
- Memverifikasi `npm run check` lulus (18 halaman `check:static`, 57/57 unit, `lint:html`, 140/140 E2E) serta 6 screenshot (`360/768/1280` × light/dark).

### 2026-12-21 — Modul M13 & Lab Simulator selesai — Fase 5 rampung (score 4.9)
- Membangun `site/assets/js/data/examples.js` (12 program golden), `site/assets/css/pages/simulator.css`, dan `site/assets/js/ui/simulator.js` (editor, register, memori, listing, breakpoint, run asinkron, step/mundur, bagikan `#src=`).
- Membangun `site/lab/simulator.html` + `pages/lab-simulator.js` serta `site/modul/13-simulator.html` (4 stage termasuk 6 misi pemrograman berpemeriksa otomatis, 1 checkpoint, kuis 6 soal), `m13/*`, dan `tests/e2e/m13.spec.mjs`.
- Memverifikasi `npm run check` lulus (17 halaman `check:static`, 53/53 unit, `lint:html`, 134/134 E2E) serta 12 screenshot (`360/768/1280` × light/dark).

### 2026-12-21 — Modul M12 selesai (score 4.9)
- Membangun `site/modul/12-assembler.html` (S1–S5, 1 checkpoint `match`, kuis 7 soal, ringkasan, miskonsepsi), `m12.css`, `m12.js`, `m12/*`, dan `tests/e2e/m12.spec.mjs`.
- Menambahkan 3 entri glosarium (`two-pass`, `linker`, `loader`) di `site/assets/js/data/glossary.js`.
- Memverifikasi `npm run check` lulus (15 halaman `check:static`, 53/53 unit, `lint:html`, 122/122 E2E) serta 6 screenshot (`360/768/1280` × light/dark).

### 2026-12-21 — Modul M11 selesai (score 4.9)
- Membangun `site/modul/11-fungsi.html` (S1–S6, 2 checkpoint, kuis 7 soal, ringkasan, miskonsepsi), `m11.css`, `m11.js`, `m11/*`, dan `tests/e2e/m11.spec.mjs`.
- Menambahkan 3 entri glosarium (`stack-frame`, `calling-convention`, `recursion`) di `site/assets/js/data/glossary.js`.
- Memverifikasi `npm run check` lulus (14 halaman `check:static`, 53/53 unit, `lint:html`, 114/114 E2E) serta 6 screenshot (`360/768/1280` × light/dark).

### 2026-12-21 — Modul M10 selesai (score 4.9)
- Membangun `site/modul/10-kontrol.html` (S1–S6, 1 checkpoint, kuis 7 soal, ringkasan, miskonsepsi), `m10.css`, `m10.js`, `m10/*`, dan `tests/e2e/m10.spec.mjs`.
- Menambahkan 3 entri glosarium (`branch`, `jump`, `pc-relative`) di `site/assets/js/data/glossary.js`.
- Memverifikasi `npm run check` lulus (13 halaman `check:static`, 53/53 unit, `lint:html`, 106/106 E2E) serta 6 screenshot (`360/768/1280` × light/dark).

### 2026-12-21 — Modul M09 selesai (score 4.9)
- Membuat komponen bersama `site/assets/js/ui/memory-view.js` (mode byte & word LE, highlight alamat tertulis, `data-testid` per byte).
- Membangun `site/modul/09-memori.html` (S1–S7, 2 checkpoint, kuis 7 soal, ringkasan, miskonsepsi), `m09.css`, `m09.js`, `m09/*`, dan `tests/e2e/m09.spec.mjs`.
- Menambahkan 4 entri glosarium (`effective-address`, `alignment`, `stack`, `heap`) di `site/assets/js/data/glossary.js`.
- Memverifikasi `npm run check` lulus (12 halaman `check:static`, 52/52 unit, `lint:html`, 98/98 E2E) serta 6 screenshot (`360/768/1280` × light/dark).

### 2026-12-21 — Modul M08 selesai (score 4.8)
- Dikerjakan: Membangun `site/modul/08-aritmetika.html`, `m08.css`, `m08.js`, `m08/s1-rtype.js`..`s8-puzzle.js`, `m08/quiz-data.js`, entri glosarium di `data/glossary.js`, serta tes `tests/unit/m08-mext.test.mjs` dan `tests/e2e/m08.spec.mjs`.
- Hasil `npm run check`: `check:static` lulus (11 halaman, checksum golden valid), `test:unit` 52/52 lulus, `lint:html` lulus, `test:e2e` 90/90 lulus; 6 screenshot 360/768/1280px light/dark diperiksa.
- Commit: (commit lokal M08)

### 2026-12-21 — Modul M07 selesai (score 5.0)
- Dikerjakan: Membangun `site/modul/07-format.html`, `m07.css`, `m07.js`, `m07/s1-anatomy.js`..`s6-bitflip.js`, `m07/quiz-data.js`, entri glosarium di `data/glossary.js`, serta tes `tests/unit/m07-quiz-verify.test.mjs` dan `tests/e2e/m07.spec.mjs`.
- Hasil `npm run check`: `check:static` lulus (10 halaman, checksum golden valid), `test:unit` 50/50 lulus, `lint:html` lulus, `test:e2e` 80/80 lulus; 6 screenshot 360/768/1280px light/dark diperiksa.
- Commit: (commit lokal M07)

### 2026-12-21 — Modul M06 selesai (score 4.8)
- Dikerjakan: Membangun `site/modul/06-register.html`, `m06.css`, `m06.js`, `m06/s1-workbench.js`..`s6-regfile.js`, `m06/quiz-data.js`, komponen bersama `ui/register-view.js`, `ui/code-view.js`, `ui/mini-sim.js`, entri glosarium di `data/glossary.js`, dan `tests/e2e/m06.spec.mjs`.
- Hasil `npm run check`: `check:static` lulus (9 halaman, checksum golden valid), `test:unit` 49/49 lulus, `lint:html` lulus, `test:e2e` 70/70 lulus (termasuk `label-content-name-mismatch` pada `register-view.js` & `cpu.state` di `mini-sim.js`).
- Commit: (commit lokal M06)

### 2026-12-21 — Modul M05 selesai (score 4.9)
- Dikerjakan: Membangun `site/modul/05-isa.html`, `m05.css`, `m05.js`, `m05/s1-contract.js`..`s5-map.js`, `m05/quiz-data.js`, menambah `buildRiscvVariant` di `core/isa.js`, entri glosarium di `data/glossary.js`, serta tes `tests/unit/isa-variant.test.mjs` dan `tests/e2e/m05.spec.mjs`. Juga menyiapkan komponen bersama Bab 2: `ui/register-view.js`, `ui/code-view.js`, dan `ui/mini-sim.js`.
- Review & perbaikan: Subagent reviewer independen (`f3ed3778`) memberi skor 4.9 (0 P0); memperbaiki P1 tautan sementara kartu referensi & screenshot, P2 wording & `overflow-wrap`, serta kontras warna tombol mode gelap & `<pre>` di 360px.
- Hasil `npm run check`: `check:static` lulus (8 halaman, checksum golden valid), `test:unit` 49/49 lulus, `lint:html` lulus, `test:e2e` 62/62 lulus.
- Commit: (commit lokal M05)

### 2026-12-20 — Modul M04 selesai & Fase 4 (Bab 0–1) tuntas (score 4.7)
- Dikerjakan: Membangun `site/modul/04-alu.html`, `m04.css`, `m04.js`, `m04/s1-blackbox.js`..`s7-playground.js`, `m04/quiz-data.js`, entri glosarium di `data/glossary.js` (+ perbaikan tautan `alu -> multiplexer`), serta tes `tests/unit/alu-edge.test.mjs` (10 operasi × 5 kasus tepi) dan `tests/e2e/m04.spec.mjs`.
- Review & audit Fase 4: Subagent reviewer independen (`294e6fab`) menemukan 3 P0 (warna salinan tanda SRA `--f-opcode` → `--f-funct3`, tumpang tindih label garis bilangan S4, ketiadaan diagram SVG internal ALU di S2), 6 P1 (label panel A/B, tabel 360px terjepit, animasi/label dinamis S3, `aria-pressed` S2/S6, pengelompokan nibble S5), dan P2 — seluruhnya diperbaiki dan diaudit lintas M00–M04 (0 error HTML/axe/budget/glossary).
- Hasil `npm run check`: `check:static` lulus (7 halaman, checksum golden valid), `test:unit` 45/45 lulus, `lint:html` lulus, `test:e2e` 54/54 lulus.
- Commit: (commit lokal M04 / penutup Fase 4)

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
