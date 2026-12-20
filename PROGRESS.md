# PROGRESS — RISC-V Visual Lab

> Diperbarui oleh agen eksekutor setelah SETIAP tugas. Sesi baru dimulai dengan membaca file ini.

## Status ringkas
- Fase aktif: **Fase 1 — Fondasi desain & komponen UI**
- URL repo: (dikelola pengguna — pengguna akan push manual via Git Bash)
- URL situs live: (belum)
- `npm run check` terakhir: LULUS (`check:static` 1 halaman + checksum golden valid; `test:unit` 8/8 lulus; `lint:html` lulus; `test:e2e` 2/2 lulus desktop+mobile)

## Sedang dikerjakan
- Memulai Fase 1: `tokens.css`, `base.css`, `components.css`, `print.css`, utilitas `ui/` & `app/`, `data/modules.js`, `data/glossary.js`, komponen UI generik, dan galeri `site/dev/komponen.html`.

## Langkah berikutnya
1. Kerjakan Fase 1 (`plan/07-roadmap-fase.md`): CSS fondasi, `ui/dom.js`, `ui/icons.js`, `app/*`, `data/modules.js`, `data/glossary.js`, `core/quiz-logic.js`, `core/rng.js`, komponen UI generik, `site/dev/komponen.html`, beranda kerangka, `scripts/screenshots.mjs`, dan smoke E2E.
2. Lewati langkah push GitHub pada Fase 2 (sesuai instruksi pengguna untuk fokus membangun website terlebih dahulu).

## Checklist fase
- [x] F0 Persiapan & scaffolding
- [ ] F1 Fondasi desain, shell, komponen UI, beranda kerangka
- [ ] F2 Repo GitHub + CI + deploy Pages (beta)
- [ ] F3 Mesin inti (bits, isa, encoder, assembler, memori, cpu) + tes golden
- [ ] F4 Bab 0–1: M00–M04
- [ ] F5 Bab 2: M05–M13 + Lab simulator
- [ ] F6 Bab 3: pipeline/predictor core + M14–M16
- [ ] F7 Bab 4: cache/perf core + M17–M19
- [ ] F8 Halaman pendukung & polish
- [ ] F9 Audit akhir, rilis v1.0.0

## Status modul
| Modul | Status | Skor rata² | Akurasi | Tes E2E | Catatan |
|---|---|---|---|---|---|
| M00 | belum | – | – | – | |
| M01 | belum | – | – | – | |
| M02 | belum | – | – | – | |
| M03 | belum | – | – | – | |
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
