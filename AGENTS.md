# AGENTS.md — Aturan Tetap untuk Agen Eksekutor

Berlaku di setiap sesi. Jika ada konflik antara dokumen, urutan prioritas: **AGENTS.md > plan/04-referensi-riscv.md > plan/golden/ > spesifikasi modul > dokumen lain**.

## A. Proyek
- Situs statis "RISC-V Visual Lab" untuk mahasiswa teknik pemula. Bahasa UI: Indonesia.
- Seluruh situs ada di `site/` (yang di-deploy). Tes di `tests/`, skrip di `scripts/`, QA di `qa/`, rencana di `plan/`.
- Mulai sesi: baca `AGENTS.md` → `PROGRESS.md` → dokumen plan yang relevan.

## B. Aturan emas (MUST / MUST NOT)
1. **MUST** visual-first: setiap section punya stage interaktif (`[data-interactive]`), teks ≤ 120 kata per section.
2. **MUST** ambil fakta teknis hanya dari `plan/04-referensi-riscv.md` & `plan/golden/`. **MUST NOT** mengarang angka, encoding, opcode, perilaku instruksi.
3. **MUST NOT** mengubah apa pun di `plan/` (termasuk `plan/golden/*.json`) kecuali pengguna memintanya. `scripts/check-static.mjs` memverifikasi checksum golden.
4. **MUST NOT** memakai CDN, framework UI, bundler, font/ikon eksternal, atau library runtime. Hanya vanilla JS (ES2022, ES modules), CSS, SVG, Canvas.
5. **MUST** memakai path relatif di semua HTML/CSS/JS (`../assets/...`), kecuali `site/404.html`.
6. **MUST** menaruh logika murni (tanpa DOM) di `site/assets/js/core/` — dapat di-import Node untuk tes. `core/` **MUST NOT** menyentuh `document`, `window`, `localStorage`.
7. **MUST** memakai komponen UI bersama (`site/assets/js/ui/`) dan token desain (`tokens.css`). **MUST NOT** menulis warna hex langsung di CSS halaman — pakai variabel CSS.
8. **MUST** aksesibel: semua interaksi bisa dengan keyboard; fokus terlihat; drag-and-drop punya alternatif klik/tombol; `aria-live` untuk narasi; hormati `prefers-reduced-motion` dan pengaturan "Kurangi animasi".
9. **MUST** kuis berbasis klik/seret/toggle (bukan mengetik jawaban), selalu tampilkan penjelasan lengkap setelah menjawab (benar maupun salah).
10. **MUST NOT** meninggalkan `TODO`, `FIXME`, "lorem ipsum", tombol mati, atau interaksi palsu (yang tampak bisa diklik tapi tidak berbuat apa-apa).
11. **MUST** jalankan `npm run check` sebelum setiap commit; **MUST NOT** commit jika merah (kecuali commit WIP di branch terpisah).
12. **MUST** perbarui `PROGRESS.md` setelah setiap tugas selesai.
13. **MUST NOT** menulis token/kata sandi ke file atau log; **MUST NOT** `git push --force` ke `main`.

## C. Konvensi kode
- File & folder: `kebab-case`. Fungsi/variabel: `camelCase`. Konstanta: `UPPER_SNAKE`.
- Setiap fungsi publik di `core/` dan `ui/` punya JSDoc (`@param`, `@returns`).
- Angka 32-bit: gunakan `>>> 0` (unsigned) dan `| 0` (signed). Perkalian 64-bit (`mulh*`) pakai `BigInt`. Low 32 bit perkalian: `Math.imul`.
- Satu file JS ≤ 600 baris; pecah jika lebih.
- Tidak ada state global selain lewat modul `app/progress.js` dan `app/settings.js`.
- Event listener dibersihkan saat komponen di-`destroy()`.
- `data-testid` wajib pada kontrol yang diuji E2E: format `mXX-nama-elemen` (contoh `m07-encoder-mnemonic`).

## D. Gaya teks UI
- Sapaan "kamu", kalimat pendek, aktif, ramah tapi baku. Istilah teknis Inggris ditulis miring pada kemunculan pertama + padanan Indonesia: *register* (register), *pipeline* (jalur bertahap). Lihat `plan/08-gaya-bahasa-glosarium.md`.
- Angka heksadesimal: `0x` + huruf besar, contoh `0x0000002A`. Biner dikelompokkan per 4 bit di UI.

## E. Saat macet
- Maksimal 3 percobaan untuk satu masalah. Setelah itu: catat di `qa/issues.md` (gejala, yang sudah dicoba, dugaan penyebab, prioritas P0/P1/P2), lanjut ke tugas lain, kembali di fase polish.
- Jika spesifikasi ambigu: pilih interpretasi paling sederhana yang memenuhi tujuan belajar; catat di `PROGRESS.md > Keputusan`.

## F. Perintah penting
```
npm install                    # sekali, setelah fase 0
npx playwright install chromium
npm run serve                  # http://localhost:4173/
npm run test:unit              # node:test, termasuk golden
npm run test:e2e               # Playwright
npm run check                  # SEMUA gerbang (wajib hijau sebelum commit)
npm run shots                  # screenshot ke qa/screenshots/
```
