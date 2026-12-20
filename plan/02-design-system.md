# 02 — Design System

## 1. Karakter visual
**"Lab blueprint yang ramah."** Latar seperti kertas teknik dengan grid halus, panel putih bersih, kabel berwarna yang "menyala" saat aktif. Modern, tenang, banyak ruang kosong; warna kuat hanya untuk makna (field instruksi, tahap pipeline, sinyal aktif). Maskot opsional "Si Chip" (persegi membulat dengan pin dan dua mata titik — desain orisinal) muncul kecil di panel narator.

## 2. Token (tulis di `site/assets/css/tokens.css`)
```css
:root {
  /* permukaan & teks — tema terang */
  --bg: #F7F8FA; --bg-grid: #E6E9EF; --surface: #FFFFFF; --surface-2: #F0F2F6;
  --text: #141821; --text-muted: #5A6372; --border: #D5DAE3;
  --primary: #3B5BDB; --primary-contrast: #FFFFFF; --focus: #3B5BDB;
  --success: #2B8A3E; --danger: #C92A2A; --warning: #B35C00; --info: #1971C2;
  /* sinyal & kabel */
  --wire-off: #ADB5BD; --wire-on: #F59F00; --wire-glow: rgba(245,159,0,.35);
  --control: #4C6EF5; --bit-on: #F59F00; --bit-off: transparent;
  /* field instruksi (isi terang, teks selalu --field-text) */
  --f-opcode: #CED4DA; --f-rd: #74C0FC; --f-funct3: #B197FC; --f-rs1: #8CE99A;
  --f-rs2: #63E6BE; --f-funct7: #FAA2C1; --f-imm: #FFD43B; --field-text: #141821;
  /* tahap pipeline */
  --st-if: #A5D8FF; --st-id: #D0BFFF; --st-ex: #FFC078; --st-mem: #B2F2BB; --st-wb: #FCC2D7;
  --st-stall: repeating-linear-gradient(45deg,#DEE2E6 0 6px,#F1F3F5 6px 12px);
  --st-flush: repeating-linear-gradient(45deg,#FFC9C9 0 6px,#FFF5F5 6px 12px);
  /* bab (peta belajar) */
  --ch0: #495057; --ch1: #1C7ED6; --ch2: #2F9E44; --ch3: #E8590C; --ch4: #7048E8;
  /* tipografi */
  --font-sans: ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, "Noto Sans", Arial, sans-serif;
  --font-mono: ui-monospace, "Cascadia Code", "JetBrains Mono", "SF Mono", Menlo, Consolas, monospace;
  --fs-xs: .78rem; --fs-sm: .875rem; --fs-md: 1rem; --fs-lg: 1.15rem; --fs-xl: 1.4rem; --fs-2xl: 1.8rem; --fs-3xl: 2.3rem;
  --lh: 1.6;
  /* ruang, radius, bayangan */
  --sp-1: 4px; --sp-2: 8px; --sp-3: 12px; --sp-4: 16px; --sp-5: 24px; --sp-6: 32px; --sp-7: 48px; --sp-8: 64px;
  --r-sm: 6px; --r-md: 10px; --r-lg: 16px;
  --shadow-1: 0 1px 2px rgba(20,24,33,.06), 0 1px 3px rgba(20,24,33,.08);
  --shadow-2: 0 4px 12px rgba(20,24,33,.10);
  /* gerak */
  --dur-fast: 120ms; --dur: 240ms; --dur-slow: 480ms; --ease: cubic-bezier(.2,.7,.2,1);
}
[data-theme="dark"] {
  --bg: #0F1420; --bg-grid: #1A2130; --surface: #161D2B; --surface-2: #1E2738;
  --text: #E9ECF2; --text-muted: #A3ADBD; --border: #2C3648;
  --primary: #7C96FF; --primary-contrast: #0F1420; --focus: #9FB2FF;
  --success: #69DB7C; --danger: #FF8787; --warning: #FFA94D; --info: #74C0FC;
  --wire-off: #4A5468; --control: #91A7FF;
}
@media (prefers-color-scheme: dark) { [data-theme="auto"] { /* salin nilai [data-theme="dark"] */ } }
```
Warna field & tahap pipeline **tetap sama di tema gelap** (isi terang, teks gelap `--field-text`) agar identitas visual konsisten.

## 3. Semantik warna (WAJIB konsisten di semua modul)
| Makna | Warna | Pemakaian |
|---|---|---|
| opcode | `--f-opcode` abu | bit 6:0 |
| rd | `--f-rd` biru | register tujuan, juga highlight register yang ditulis |
| funct3 | `--f-funct3` ungu | |
| rs1 | `--f-rs1` hijau | register sumber 1 |
| rs2 | `--f-rs2` toska | register sumber 2 |
| funct7 | `--f-funct7` merah muda | |
| imm | `--f-imm` kuning | semua bagian immediate (termasuk yang "teracak") |
| kabel aktif | `--wire-on` amber + glow | jalur data yang dipakai instruksi saat ini |
| kabel/sinyal kontrol | `--control` biru, garis putus-putus | tag sinyal kontrol |
| bit = 1 | isi `--bit-on` + angka "1" | |
| bit = 0 | outline + angka "0" | |
| IF/ID/EX/MEM/WB | `--st-*` | diagram pipeline, label tahap datapath |
| stall / flush | pola arsir abu / merah | |
Aturan aksesibilitas warna: **warna tidak pernah satu-satunya pembawa makna** — selalu sertakan label teks (nama field, "1/0", "IF", "stall").

## 4. Tipografi
- Teks: `--font-sans`, ukuran dasar 16px, `--lh` 1.6, lebar prosa maks 68ch.
- Kode/bit/angka: `--font-mono`, `font-variant-numeric: tabular-nums`.
- Judul modul `--fs-3xl` (mobile `--fs-2xl`), judul section `--fs-xl`.

## 5. Layout
- Kontainer maks 1200px; prosa 68ch; stage interaktif boleh selebar kontainer.
- Desktop ≥ 1024px: TOC lengket di kiri (lebar 220px) dengan titik progres per section; konten di kanan.
- Section ("scene"): grid 2 kolom di ≥ 1024px (teks 5fr | stage 7fr) **kecuali** stage lebar (datapath, simulator, pipeline) → teks di atas, stage penuh di bawah. Mobile: satu kolom, teks → stage → narator.
- Diagram lebar (datapath, pipeline grid) dibungkus `.zoom-pan` (tombol +, −, reset, dan drag untuk pan; di mobile default "fit width").

## 6. Komponen visual dasar (CSS di `components.css`)
- Tombol: `.btn` (primer), `.btn--ghost`, `.btn--icon` (ikon + `aria-label`), tinggi min 40px (target sentuh ≥ 40×40).
- Chip/segmented control `.seg` untuk pilihan kecil (Hex/Des, R/I/S/B/U/J).
- Kartu `.card` (surface, radius `--r-lg`, `--shadow-1`).
- Callout: `.callout--info`, `--tip` ("Tips"), `--warn` ("Awas!"), `--real` ("Di dunia nyata"). Ikon + judul + 1–3 kalimat.
- Bit cell `.bit` (kotak 28×36 desktop, 22×30 mobile; mono; nomor bit kecil di atas jika `showIndex`).
- Register chip `.reg` (nama ABI + nilai mono; flash `--f-rd` 600ms saat berubah).
- Token data `.token` (pil kecil berisi nilai yang "berjalan" di kabel).
- Narator `.narrator`: panel bawah stage, ikon Si Chip, teks 1–2 kalimat, riwayat 5 pesan terakhir bisa dibuka.
- Fokus: `outline: 3px solid var(--focus); outline-offset: 2px` untuk semua elemen interaktif.

## 7. Gerak & animasi
- Durasi: mikro 120ms, transisi 240ms, langkah animasi data 480–900ms (bisa diatur kecepatan 0.5×–4×).
- Kabel aktif: `stroke-dasharray` + animasi `stroke-dashoffset` (aliran) — dimatikan saat reduce motion (kabel tetap berwarna).
- Token bergerak sepanjang path SVG memakai `getPointAtLength` + `requestAnimationFrame`.
- Reduce motion (`prefers-reduced-motion: reduce` ATAU setting "Kurangi animasi"): semua animasi langsung ke keadaan akhir; tidak ada autoplay; tidak ada parallax.
- Tidak ada animasi berkedip > 3 kali/detik.

## 8. Ikon
Set ikon SVG inline buatan sendiri di `ui/icons.js` (stroke 2px, 20×20): play, pause, step-forward, step-back, reset, info, check, x, hint, sun, moon, menu, search, copy, link, zoom-in, zoom-out, expand.

## 9. Responsif
Breakpoint: 360 (minimum), 600, 768, 1024, 1280. Uji wajib: 360×740, 768×1024, 1280×800. Tidak boleh ada teks terpotong, tumpang tindih, atau tombol < 40px.

## 10. Cetak
`print.css`: sembunyikan nav/kontrol, tampilkan keadaan akhir visual, kartu referensi RV32I muat dalam 2 halaman A4.
