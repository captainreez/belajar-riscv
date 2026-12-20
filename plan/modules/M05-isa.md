# M05 — ISA & Dunia RISC-V

## Meta
- id `m05` · file `site/modul/05-isa.html` · Bab 2 ISA RISC-V · 20 menit · prasyarat m00
- Core: `isa.js`. UI: controls, narrator, quiz, flipcard.

## Tujuan belajar
1. Menjelaskan apa yang didefinisikan sebuah ISA.
2. Membandingkan pendekatan RISC dan CISC secara seimbang.
3. Menjelaskan sifat terbuka & modular RISC-V.
4. Membaca nama varian seperti RV32IM, RV64GC.

## S1 — ISA itu apa?
- *Pesan inti*: ISA = daftar instruksi, register, tipe data, model memori, dan aturan encoding yang dijanjikan ke programmer.
- *Visual*: kartu "Kontrak ISA" dengan 5 pasal (instruksi, register, memori, encoding, perilaku pengecualian); di bawahnya 3 "implementasi" (mikrokontroler kecil, laptop, server) yang semuanya menandatangani kontrak yang sama.
- *Perilaku*: klik pasal → contoh konkret dari RISC-V (mis. "Register: 32 register x0–x31, x0 selalu 0").

## S2 — RISC vs CISC
- *Pesan inti*: RISC memakai instruksi sederhana berpanjang tetap dan operasi memori hanya lewat load/store; CISC memiliki instruksi lebih kompleks dan panjang bervariasi. Keduanya bisa cepat — implementasi modern saling meminjam ide.
- *Visual*: "Penggaris panjang instruksi": RISC-V setiap instruksi 4 byte (tanpa ekstensi C); x86 1–15 byte (balok beragam). Contoh tugas "tambah nilai memori dengan register": gaya CISC satu instruksi memori-ke-memori vs RISC-V tiga instruksi `lw` / `add` / `sw`.
- *Perilaku*: toggle "Tampilkan siklus pemrosesan" → animasi dekoder: panjang tetap = batas instruksi langsung diketahui; panjang bervariasi = harus membaca dulu. Narator seimbang ("RISC: dekoder sederhana. CISC: kode lebih padat.").

## S3 — Mengapa RISC-V?
- *Visual*: 4 kartu ikon: Terbuka (siapa pun boleh membuat chip RISC-V tanpa royalti), Modular, Sederhana & bersih (dirancang mulai 2010 di UC Berkeley), Ekosistem (GCC, LLVM, Linux; simulator RARS, Ripes, Spike, QEMU). Catatan: dikelola RISC-V International.
- Tidak menyebut nama perusahaan/produk komersial atau angka pasar (fakta cepat berubah).

## S4 — Pembangun varian RISC-V
- *Pesan inti*: nama varian = lebar register (XLEN) + basis + daftar ekstensi.
- *Visual*: panel pembangun: pilih XLEN (32/64), basis (I atau E — E hanya untuk 32), toggle ekstensi M, A, F, D, C, V, Zicsr, Zifencei. Nama terbentuk otomatis besar-besar (mis. `RV32IMAC`).
- Aturan: D membutuhkan F (memilih D otomatis memilih F, narator menjelaskan); jika I+M+A+F+D+Zicsr+Zifencei semua aktif → tampil singkatan G (`RV64GC`); urutan huruf kanonik I/E, M, A, F, D, (G), C, V, lalu Z-ekstensi dipisah garis bawah (`RV32I_Zicsr`).
- Tiap ekstensi punya kartu: apa yang ditambah + contoh instruksi (M: `mul`, `div`; A: `amoadd.w`; F: `fadd.s`; C: versi 16-bit seperti `c.addi`; V: `vadd.vv`). Sebutkan: RV32I = 40 instruksi, M menambah 8.
- *Checkpoint*: (mcq) Situs ini mensimulasikan… **RV32IM ✔** / RV64GC / RV32E.

## S5 — Peta instruksi RV32IM
- *Visual*: 48 instruksi sebagai ubin berwarna menurut kategori (aritmetika, logika, shift, perbandingan, load, store, branch, jump, upper-immediate, sistem, M). Klik ubin → kartu singkat (format, sintaks, semantik) + tautan ke Kartu Referensi.
- Filter kategori; hitungan per kategori ditampilkan.

## Kuis akhir
1. (multi) Yang didefinisikan ISA: **daftar instruksi ✔**, **jumlah register ✔**, ukuran cache L1, **encoding biner ✔**.
2. (mcq) Panjang instruksi RV32I tanpa ekstensi C: 2 byte / **4 byte ✔** / bervariasi.
3. (mcq) `RV64GC` berarti… **64-bit, IMAFD + Zicsr + Zifencei, plus compressed ✔** / 64 register.
4. (mcq) Di RISC-V, operasi ALU pada data memori dilakukan… **setelah load ke register; hasil disimpan dengan store ✔** / langsung di memori.
5. (mcq) Jumlah instruksi unik RV32I: 32 / **40 ✔** / 48.
6. (mcq) "Terbuka" pada RISC-V berarti… **spesifikasi bisa dipakai siapa pun tanpa royalti ✔** / semua chip RISC-V gratis.

## Ringkasan visual
Kontrak ISA · panjang tetap vs bervariasi · basis + ekstensi · RV32IM di situs ini.

## Miskonsepsi
- "RISC = lebih sedikit kemampuan." → RISC = instruksi sederhana; program tetap bisa melakukan apa pun.
- "RISC-V adalah sebuah chip." → RISC-V adalah spesifikasi ISA; chip-nya banyak dan berbeda-beda.
- "ISA terbuka = desain chip-nya pasti open-source." → Implementasi boleh tertutup atau terbuka.

## Kriteria penerimaan
- [ ] Pembangun varian lulus unit test kecil: {64, I, M,A,F,D,C, Zicsr, Zifencei} → "RV64GC"; {32, I, M} → "RV32IM"; {32,E} → "RV32E"; D tanpa F otomatis menambah F.
- [ ] Peta instruksi berasal dari `isa.js` (48 ubin).

## Tes E2E wajib
- `m05-xlen-64` + aktifkan M, A, F, D, C, Zicsr, Zifencei → `m05-variant-name` = "RV64GC".
- `m05-ext-D` saja → `m05-ext-F` otomatis aktif.
- Hitung ubin `[data-testid^="m05-tile-"]` = 48.
