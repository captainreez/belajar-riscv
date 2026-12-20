# M08 — Instruksi Aritmetika, Logika & Shift

## Meta
- id `m08` · file `site/modul/08-aritmetika.html` · Bab 2 · 35 menit · prasyarat m04, m07
- Core: `cpu.js`, `assembler.js`, `alu.js`, `explain.js`. UI: mini-sim, bitrow, number-input, narrator, quiz.

## Tujuan belajar
1. Menjalankan instruksi R-type dan I-type aritmetika/logika/shift dan memprediksi hasilnya.
2. Membuat konstanta 32-bit dengan `lui` + `addi`, termasuk koreksi pembulatan.
3. Memakai masking (and/or/xor) untuk mengambil, menyalakan, membalik bit.
4. Menjelaskan `auipc` dan instruksi ekstensi M termasuk kasus pembagian nol.

## S1 — R-type: dua register → satu register
- *Visual*: "mini-CPU" — register file (8 register terpilih: t0–t6, a0), ALU, panah tulis balik. Program mini-sim:
  ```
  li t0, 3
  li t1, 4
  add t2, t0, t1
  sub t3, t0, t1
  and t4, t0, t1
  or  t5, t0, t1
  xor t6, t0, t1
  ```
- *Perilaku*: sebelum setiap langkah tombol "Tebak dulu" (opsional) menampilkan 3 pilihan nilai rd → lalu eksekusi; register tujuan berkedip biru (`--f-rd`). Narator dari `explain.js`.

## S2 — I-type: register + konstanta
- *Pesan inti*: immediate 12-bit di-sign-extend; rentang −2048…2047.
- *Visual*: slider immediate (−2048…2047) untuk `addi a0, zero, imm` dengan bitrow 12-bit + perluasan ke 32-bit (komponen S5 M01 dipakai ulang). Menggeser melewati batas (tombol "+1" pada 2047) → kotak merah "tidak bisa di-encode" + tautan ke S3.

## S3 — Konstanta 32-bit: lui + addi
- *Pesan inti*: `lui` mengisi 20 bit atas; `addi` menambah 12 bit bawah yang ter-sign-extend, sehingga jika bit 11 = 1, bagian atas harus ditambah 1.
- *Visual*: masukkan konstanta (number-input 32-bit) → dua baris: `lui rd, hi` dan `addi rd, rd, lo`; tumpukan visual: kotak 0xHHHHH000 + kotak lo (bisa negatif) = hasil. Jika bit 11 konstanta = 1 → badge "koreksi +1 pada hi" dengan animasi.
- Preset wajib: 0x12345678 (`lui 0x12345`, `addi 0x678`), **0x12345FFF** (`lui 0x12346`, `addi −1`), 0x80000000 (hanya `lui 0x80000`), 0xCAFE (`lui 0xD`, `addi −1282`), −1 (`addi −1` saja). Ekspansi HARUS dari `assembler.js` (aturan `li`, 04-referensi §6).
- *Checkpoint*: (mcq) `li a0, 0x00001800` → **lui a0, 0x2 lalu addi a0, a0, −2048 ✔** / lui 0x1 + addi 0x800.

## S4 — Logika bitwise & masking
- *Visual*: tiga bitrow 32-bit (nilai, mask, hasil) dengan operator and/or/xor. Resep klik: "Ambil 8 bit bawah (andi 0xFF)", "Nyalakan bit 4 (ori 0x10)", "Balik semua bit (xori −1 = not)", "Nol-kan register (xor rd, rd, rd)".
- *Perilaku*: bit hasil yang berubah disorot; narator menjelaskan per kolom.

## S5 — Shift = kali/bagi pangkat dua
- *Visual*: `slli` sebagai ×2^n (tampil desimal), `srai` sebagai ÷2^n dibulatkan ke bawah, `srli` untuk unsigned. Bilangan negatif menunjukkan beda srai vs srli (preset −16 >> 2 dari golden P10: 0xFFFFFFFC vs 0x3FFFFFFC).

## S6 — slt/sltu & auipc
- slt/slti/sltiu: hasil 0/1, contoh membuat boolean `a < b`; `seqz` = `sltiu rd, rs, 1`.
- auipc: mini-sim dengan PC terlihat; `auipc a5, 0` menyalin PC; `auipc t0, 1` = PC + 0x1000. Kaitkan dengan `la` (M12).

## S7 — Ekstensi M: kali & bagi
- *Visual*: kalkulator M (pilih mul/mulh/mulhsu/mulhu/div/divu/rem/remu, A, B). Untuk mul*: tampilkan hasil 64-bit penuh dibagi dua: 32 bit atas (mulh*) dan bawah (mul).
- Kasus khusus berlabel "tidak ada trap!": div 7/0 = −1, rem 7/0 = 7, divu x/0 = 0xFFFFFFFF, div(−2^31, −1) = −2^31, rem = 0 (cocok P10). div membulatkan ke arah nol (−7/2 = −3, rem −1).

## S8 — Latihan rakit: (a + b) × 4 − c
- *Visual*: mini-sim berisi program dengan 2 baris kosong; pengguna memilih instruksi dari ubin (bukan mengetik) untuk mengisi slot. Program:
  ```
  li a0, 5      # a
  li a1, 7      # b
  li a2, 6      # c
  [slot 1]      # jawaban: add t0, a0, a1
  [slot 2]      # jawaban: slli t0, t0, 2
  sub a0, t0, a2
  ```
- Ubin pilihan: `add t0, a0, a1`, `slli t0, t0, 2`, `mul t0, t0, 4` (tidak valid — mul butuh register; tampilkan penjelasan), `slli t0, t0, 4`, `sub t0, a0, a1`. Jalankan → a0 harus 42; benar → selebrasi kecil.

## Kuis akhir
1. (mcq) `addi t0, zero, -1` → t0 = **0xFFFFFFFF ✔** / 0x00000FFF.
2. (mcq) `li a0, 0x12345FFF` diekspansi menjadi… **lui a0, 0x12346 + addi a0, a0, −1 ✔** / lui 0x12345 + addi 0xFFF.
3. (mcq) Mengambil 4 bit terbawah: **andi rd, rs, 0xF ✔** / ori rd, rs, 0xF / xori rd, rs, 0xF.
4. (mcq) `srai` pada −16 sebanyak 2 → **−4 ✔** / 1073741820.
5. (mcq) `div` 7 dengan 0 di RISC-V → **−1, tanpa exception ✔** / program crash.
6. (mcq) `sltu t0, t1, t2` dengan t1 = −1, t2 = 1 → **0 ✔** / 1.
7. (mcq) Instruksi untuk mendapatkan alamat instruksi saat ini: **auipc rd, 0 ✔** / lui rd, 0.

## Ringkasan visual
R vs I · rentang imm · lui+addi (+koreksi) · mask · shift · M & kasus khusus.

## Miskonsepsi
- "addi bisa menambah konstanta berapa pun." → Hanya 12-bit signed.
- "lui + addi selalu memakai 20 bit atas apa adanya." → Perlu +1 jika bit 11 = 1.
- "Bagi dengan nol menghentikan program RISC-V." → Tidak; hasilnya terdefinisi.

## Kriteria penerimaan
- [ ] Semua ekspansi `li` di halaman dihasilkan assembler dan cocok preset.
- [ ] Kalkulator M lulus unit test kasus khusus (dari P10).
- [ ] Latihan rakit menghasilkan a0 = 42 hanya dengan pilihan benar.

## Tes E2E wajib
- `m08-const-preset-12345FFF` → `m08-const-lui` berisi "0x12346" dan `m08-const-addi` berisi "-1".
- Mini-sim S1: `m08-sim-run` → `m08-reg-t2` = "0x00000007".
- M-calc: pilih `m08-m-div`, A=7, B=0 → `m08-m-result` = "0xFFFFFFFF".
- Latihan: pilih ubin benar → `m08-assemble-run` → `m08-reg-a0` = "0x0000002A".
