# M12 — Assembler: Dari Teks ke Biner

## Meta
- id `m12` · file `site/modul/12-assembler.html` · Bab 2 · 30 menit · prasyarat m07, m10
- Core: `assembler.js`, `encoder.js`. UI: code-editor, code-view, stepper, narrator, quiz. Golden: `programs.json` (listing P01, P02, P04; errors).

## Tujuan belajar
1. Menjelaskan rantai compiler → assembler → linker → loader.
2. Menjelaskan assembler dua pass dan tabel simbol.
3. Mengekspansi pseudo-instruksi.
4. Memakai direktif data dan memahami tata letak byte di .data.
5. Membaca listing (alamat | machine code | sumber) dan pesan error assembler.

## S1 — Rantai alat
- *Visual*: pipa horizontal: `program.c` → Compiler → `program.s` → Assembler → `program.o` → Linker (+ library) → `program` → Loader → memori. Klik tiap tahap → contoh isi file (potongan pendek yang dibuat sendiri).
- Catatan: "Di situs ini, assembler & loader digabung di simulator; tidak ada linker karena hanya satu file."

## S2 — Dua pass
- *Pesan inti*: pass 1 mencatat alamat setiap label; pass 2 meng-encode instruksi memakai alamat itu (lompatan ke depan butuh ini).
- *Visual*: stepper per baris untuk program P02: kolom kiri sumber, tengah "penghitung lokasi" (alamat berjalan), kanan tabel simbol yang terisi (`main` → 0x00400000, `loop` → 0x0040000C). Pass 2: setiap baris menghasilkan word heks; untuk `ble t0, t1, loop` tampil perhitungan offset = 0x0040000C − 0x00400014 = −8.
- Data dari `assembler.js` dan harus cocok `programs.json > P02-sum > listing`.

## S3 — Pseudo-instruksi
- *Visual*: daftar pseudo (04-referensi §6) sebagai kartu; klik → animasi kartu "membuka" menjadi instruksi asli. Kartu `li` punya input nilai (stepper preset) yang menunjukkan ekspansi 1 atau 2 instruksi; `la` menunjukkan auipc + addi dengan delta.
- Catatan jujur: "`call`/`tail` di sini disederhanakan menjadi satu `jal`; assembler GNU memakai `auipc` + `jalr` agar bisa menjangkau ±2 GiB."
- *Checkpoint*: (match) ret ↔ jalr x0, 0(ra); nop ↔ addi x0, x0, 0; mv ↔ addi rd, rs, 0; j ↔ jal x0.

## S4 — Direktif & tata letak data
- *Visual*: editor mini (code-editor) berisi `.data` dengan `.byte 1, 2`, `.word 0x11223344`, `.asciz "Hai"`, `.half 7`, `.space 3`, `.align 2`; di kanan peta byte .data mulai 0x10010000 yang diwarnai per direktif, termasuk byte padding (arsir) dari perataan otomatis `.word`/`.half`.
- *Perilaku*: ubah urutan direktif lewat tombol ▲▼ (bukan mengetik) → peta dirender ulang; narator menjelaskan padding ("`.word` diratakan ke kelipatan 4: dua byte padding ditambahkan.").

## S5 — Listing & error
- *Visual*: code-editor penuh (boleh mengetik di sini — ini alat, bukan kuis) + listing hasil: Alamat | Heks | Sumber | Ekspansi. Klik baris listing → field berwarna (komponen M07).
- Error: tampilkan di gutter + panel dengan `message` & `hint`. Tombol "Coba program rusak" memuat contoh dari `programs.json > errors` (E01–E07) satu per satu.

## Kuis akhir
1. (order) Urutkan: Compiler, Assembler, Linker, Loader.
2. (mcq) Mengapa assembler butuh dua pass? **Agar label yang didefinisikan belakangan sudah diketahui alamatnya ✔** / agar lebih cepat.
3. (mcq) `li a0, 100` diekspansi menjadi **1 instruksi (addi) ✔** / 2 instruksi.
4. (mcq) `la a0, msg` selalu menjadi **auipc + addi ✔** / lui + addi / satu addi.
5. (mcq) Di P02, alamat label `loop` = **0x0040000C ✔** / 0x00400008 / 0x00400010.
6. (mcq) `.byte 1` lalu `.word 5`: alamat word = **0x10010004 ✔** / 0x10010001.
7. (mcq) Error "Label `nowhere` belum didefinisikan" terdeteksi di… **pass 2 ✔** / pass 1.

## Ringkasan visual
Pipa toolchain · pass 1 = tabel simbol, pass 2 = encoding · pseudo → asli · peta .data dengan padding.

## Miskonsepsi
- "Pseudo-instruksi dijalankan CPU." → CPU hanya melihat instruksi asli hasil ekspansi.
- "Label memakan memori." → Label hanya nama untuk alamat.

## Kriteria penerimaan
- [ ] Listing P01, P02, P04 cocok golden byte per byte; tabel simbol cocok.
- [ ] Semua error E01–E07 menampilkan kode & baris yang benar.

## Tes E2E wajib
- `m12-pass-stepper` sampai akhir pass 1 → `m12-sym-loop` = "0x0040000C".
- Editor: muat P01 → `m12-assemble` → baris listing pertama `m12-listing-0-hex` berisi word `auipc` dari golden.
- `m12-error-E01` → `m12-error-line` = "3", `m12-error-code` berisi "imm-range".
