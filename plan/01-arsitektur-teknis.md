# 01 — Arsitektur Teknis

## 1. Stack
- HTML5 + CSS (custom properties, grid/flex, container queries boleh) + JavaScript ES2022 (ES modules native). **Tanpa** framework, bundler, transpiler.
- Visual: SVG (diagram, kabel, gerbang), Canvas 2D hanya jika SVG terlalu berat (mis. grafik ratusan titik).
- Data: modul JS (`export const ...`), bukan `fetch()` JSON — agar bekerja di semua hosting.
- Situs harus dibuka via HTTP (ES modules tidak jalan di `file://`): `npm run serve`.
- Dukungan browser: 2 versi terakhir Chrome, Edge, Firefox, Safari (desktop & mobile).
- Dev/test (devDependencies saja): `@playwright/test`, `@axe-core/playwright`, `html-validate`. Node ≥ 22.

## 2. Struktur folder (wajib)
```
/
├─ START_HERE.md, AGENTS.md, CLAUDE.md, PROGRESS.md, CARA-PAKAI.md, README.md, LICENSE
├─ package.json, playwright.config.mjs, .htmlvalidate.json, .gitignore
├─ .github/workflows/deploy.yml
├─ plan/                      # rencana (READ-ONLY bagi agen)
├─ site/                      # ← satu-satunya folder yang di-deploy
│  ├─ index.html              # beranda + peta belajar
│  ├─ tentang.html  404.html
│  ├─ modul/00-pengantar.html … 19-lanjutan.html
│  ├─ lab/simulator.html
│  ├─ referensi/kartu-rv32i.html  referensi/glosarium.html
│  ├─ dev/komponen.html       # galeri komponen untuk QA (noindex, tidak ditautkan di nav)
│  └─ assets/
│     ├─ css/ tokens.css base.css components.css print.css pages/<halaman>.css
│     ├─ js/
│     │  ├─ core/   bits.js isa.js encoder.js assembler.js memory.js cpu.js explain.js
│     │  │          logic.js alu.js pipeline.js predictor.js cache.js perf.js datapath.js quiz-logic.js rng.js
│     │  ├─ ui/     dom.js icons.js bitrow.js number-input.js stepper.js narrator.js quiz.js tooltip.js
│     │  │          tabs.js controls.js register-view.js memory-view.js code-editor.js code-view.js
│     │  │          svg.js datapath-view.js pipeline-grid.js waveform.js cache-view.js flipcard.js
│     │  │          simulator.js mini-sim.js
│     │  ├─ app/    shell.js settings.js progress.js glossary.js section-tracker.js
│     │  ├─ data/   modules.js glossary.js examples.js instructions-doc.js datapath-layout.js
│     │  └─ pages/  m00.js … m19.js home.js lab-simulator.js kartu.js glosarium.js tentang.js komponen.js
│     └─ img/ favicon.svg og-image.png mascot.svg
├─ tests/
│  ├─ unit/*.test.mjs         # node:test, import dari site/assets/js/core/ & plan/golden/
│  └─ e2e/*.spec.mjs          # Playwright
├─ scripts/ serve.mjs check-static.mjs screenshots.mjs og-image.mjs
└─ qa/ scorecard.md issues.md FINAL_REPORT.md screenshots/ (gitignored)
```
`site/assets/js/data/datapath-layout.js` = salinan isi `plan/golden/datapath-layout.json` sebagai `export default {...}` (boleh dihasilkan otomatis oleh skrip kecil; isinya harus identik).

## 3. Kontrak halaman modul
Setiap `site/modul/NN-slug.html` dibuat dari `plan/templates/module.html` dan WAJIB memiliki:
- `<html lang="id">`, `<body data-page="module" data-module-id="mNN">`.
- Skip link, `<header data-shell="header">`, `<main id="konten">`, `<footer data-shell="footer">`.
- `section[data-hero]` berisi judul `h1`, nomor modul, estimasi menit, prasyarat, tujuan belajar (`ul[data-objectives]`).
- `nav[data-toc]` (diisi otomatis dari section).
- ≥ 4 `section.scene[data-section="sN"][id="sN"]`, masing-masing berisi `.scene-text`, `.scene-stage[data-interactive]`, `.narrator[data-narrator][aria-live="polite"]`.
- ≥ 1 `[data-quiz="checkpoint"]` dan tepat 1 `[data-quiz="final"]`.
- `section[data-summary]`, `section[data-misconceptions]`, `nav[data-module-nav]` (prev/next).
- `<noscript>` berisi pesan bahwa situs butuh JavaScript.
`scripts/check-static.mjs` memverifikasi kontrak ini untuk setiap halaman modul.

## 4. Pola JS halaman
```js
// site/assets/js/pages/m07.js
import { initPage } from '../app/shell.js';
import { mountEncoderLab } from './m07/encoder-lab.js'; // boleh subfolder per halaman jika besar
initPage({ moduleId: 'm07' });              // header, footer, toc, tracker, quiz, nav, glossary
mountEncoderLab(document.querySelector('[data-interactive="encoder"]'));
```
- Widget berat di-mount secara lazy dengan `IntersectionObserver` (rootMargin 200px).
- Setiap `mountX(el, opts)` mengembalikan objek `{ destroy(), ...api }`.
- Error di satu widget tidak boleh mematikan halaman: bungkus mount dengan try/catch, tampilkan kartu "Visual ini gagal dimuat" + `console.error`.

## 5. Data & state
- `data/modules.js`: daftar bab & modul (id, no, slug, file, judul, bab, menit, prasyarat). Satu-satunya sumber untuk nav, peta belajar, prev/next, smoke test.
- `app/settings.js`: tema (`auto|light|dark`), gerak (`full|reduce`), format angka default (`hex|dec`). Disimpan di localStorage `rvlab:settings:v1`.
- `app/progress.js`: localStorage `rvlab:progress:v1`:
```json
{ "modules": { "m07": { "sectionsSeen": ["s1","s2"], "quiz": { "final": { "best": 86, "attempts": 2 } }, "completed": true, "completedAt": "2027-01-05T10:00:00Z" } },
  "lastVisited": "m07", "badges": ["bit-master"] }
```
- Semua akses localStorage lewat try/catch; jika gagal, pakai memori (situs tetap berjalan).
- Modul **selesai** jika semua section terlihat (≥ 50% di viewport ≥ 1,5 dtk atau stage-nya diinteraksi) DAN kuis akhir ≥ 70%.

## 6. Konfigurasi alat (salin apa adanya, sesuaikan versi jika perlu)

`package.json`
```json
{
  "name": "riscv-visual-lab",
  "private": true,
  "type": "module",
  "engines": { "node": ">=22" },
  "scripts": {
    "serve": "node scripts/serve.mjs",
    "test:unit": "node --test \"tests/unit/**/*.test.mjs\"",
    "test:e2e": "playwright test",
    "lint:html": "html-validate \"site/**/*.html\"",
    "check:static": "node scripts/check-static.mjs",
    "check": "npm run check:static && npm run test:unit && npm run lint:html && npm run test:e2e",
    "shots": "node scripts/screenshots.mjs"
  },
  "devDependencies": {
    "@axe-core/playwright": "^4.10.0",
    "@playwright/test": "^1.50.0",
    "html-validate": "^9.0.0"
  }
}
```
Setelah `npm install`, gunakan versi yang terpasang (jangan menurunkan versi tanpa alasan).

`playwright.config.mjs`
```js
import { defineConfig } from '@playwright/test';
const BASE = process.env.BASE_URL || 'http://localhost:4173/';
export default defineConfig({
  testDir: 'tests/e2e',
  timeout: 30_000,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: { baseURL: BASE, trace: 'retain-on-failure' },
  projects: [
    { name: 'desktop', use: { browserName: 'chromium', viewport: { width: 1280, height: 800 } } },
    { name: 'mobile', use: { browserName: 'chromium', viewport: { width: 360, height: 740 }, hasTouch: true } },
  ],
  webServer: process.env.BASE_URL ? undefined : {
    command: 'node scripts/serve.mjs', url: 'http://localhost:4173/', reuseExistingServer: !process.env.CI,
  },
});
```
Catatan: `baseURL` diakhiri `/` dan tes memakai path relatif tanpa `/` di depan (`page.goto('modul/07-format.html')`) agar juga jalan di subpath GitHub Pages.

`.htmlvalidate.json`
```json
{ "extends": ["html-validate:standard"], "rules": { "no-inline-style": "off" } }
```

`.gitattributes` (sudah disediakan perencana — pertahankan; menjaga LF agar checksum golden stabil di Windows)

`.gitignore`
```
node_modules/
test-results/
playwright-report/
qa/screenshots/
.DS_Store
*.log
```

`scripts/serve.mjs` — server statis tanpa dependensi (node:http): root `site/`, port 4173 (atau `PORT`), MIME untuk html/css/js/mjs/json/svg/png/ico/webmanifest, `index.html` untuk direktori, 404 → `site/404.html` dengan status 404, header `Cache-Control: no-store`. Tolak path yang keluar dari `site/` (`..`).

## 7. Anggaran performa
- Per halaman: HTML ≤ 60 KB, CSS total ≤ 80 KB, JS yang dimuat ≤ 250 KB (tanpa kompresi), gambar raster ≤ 150 KB total.
- Tidak ada layout shift saat widget mount (beri tinggi minimum stage via CSS).
- Animasi pakai `transform`/`opacity`/`stroke-dashoffset`; hindari animasi properti layout.

## 8. SEO & meta (setiap halaman)
`<title>` unik ("M07 · Format Instruksi & Encoding — RISC-V Visual Lab"), `meta description` ≤ 155 karakter, Open Graph (`og:title`, `og:description`, `og:image` relatif `assets/img/og-image.png`), `link rel="icon"` SVG, `meta name="theme-color"`. `dev/komponen.html` diberi `<meta name="robots" content="noindex">`.
