# M09 — Load, Store & Peta Memori

## Meta
- id `m09` · file `site/modul/09-memori.html` · Bab 2 · 35 menit · prasyarat m01 (S6), m08
- Core: `memory.js`, `cpu.js`, `assembler.js`. UI: memory-view, mini-sim, register-view, narrator, quiz.

## Tujuan belajar
1. Menghitung alamat efektif `base + offset`.
2. Memilih load yang tepat (lb, lbu, lh, lhu, lw) dan memprediksi hasil sign/zero extension.
3. Menjelaskan store parsial (sb, sh, sw).
4. Menjelaskan alignment dan peta segmen memori program.
5. Mengakses elemen array dengan indeks (`base + i*4`).

## S1 — Memori = deretan byte beralamat
- *Visual*: memory-view mulai 0x10010000, 16 baris; toggle tampilan Byte | Word (word mengelompokkan 4 byte, nilai little-endian). Isi awal: `.word 42, -1, 0x12345678` lalu `.byte 0x80, 0x7F`.
- *Perilaku*: hover word → 4 byte penyusunnya tersorot. Narator: "Word di 0x10010008 tersusun dari byte 78 56 34 12."

## S2 — Alamat efektif
- *Pesan inti*: `lw rd, offset(rs1)` → alamat = rs1 + sext(offset).
- *Visual*: animasi 4 tahap (stepper) untuk `lw t0, 8(s0)` dengan s0 = 0x10010000: (1) baca s0, (2) ALU menjumlah + 8 (token nilai), (3) panah ke alamat 0x10010008, 4 byte "terbang" dan tersusun (little-endian) menjadi 0x12345678, (4) masuk t0.
- *Perilaku*: pengguna dapat mengubah offset (−16…16 langkah 4) dan nilai s0 preset; narasi `explain.js`.

## S3 — Ukuran & tanda: lb, lbu, lh, lhu, lw
- *Pesan inti*: memori yang sama, instruksi berbeda → nilai register berbeda.
- *Visual*: satu baris memori `80 7F FF 01` (dari golden P10) + 5 tombol instruksi. Hasil tiap load muncul sebagai bitrow 32-bit dengan bagian yang berasal dari memori (biru) dan bagian perluasan (merah muda = salinan tanda, abu = nol).
- Hasil (harus cocok P10): `lb` alamat+0 → 0xFFFFFF80; `lbu` → 0x00000080; `lh` alamat+2 → 0x000001FF; `lw` → 0x01FF7F80.
- *Checkpoint*: (predict) `lb` dari byte 0xFF → **−1 (0xFFFFFFFF) ✔** / 255.

## S4 — Store: sw, sh, sb
- *Visual*: register t2 = 0xAABBCCDD; tombol `sw/sh/sb t2, 0(s0)` → byte yang ditulis menyala amber; byte lain tidak berubah.
- Narator: "sb hanya menulis byte terendah (DD); tiga byte lainnya tetap."

## S5 — Alignment
- *Pesan inti*: alamat lw/sw harus kelipatan 4, lh/sh kelipatan 2 (aturan simulator ini).
- *Visual*: grid memori dengan batas word tebal; penunjuk alamat yang bisa digeser per 1 byte; tiap posisi menunjukkan lw ✔/✘, lh ✔/✘, lb ✔.
- *Perilaku*: mencoba `lw` di alamat tak rata pada mini-sim → error ramah `misaligned-load` (golden E08) dengan catatan: "Spesifikasi RISC-V mengizinkan hardware menangani akses tak rata (kadang lambat atau via trap); simulator ini menolaknya agar kamu terbiasa rata."

## S6 — Peta memori program
- *Visual*: kolom vertikal alamat 0x00000000 (bawah) … 0xFFFFFFFF (atas, tidak skala) dengan segmen: .text 0x00400000 (kode), .data 0x10010000, heap (tumbuh ke atas, panah), stack mulai sp = 0x7FFFEFFC (tumbuh ke bawah), gp = 0x10008000. Nilai dari 04-referensi §1.
- *Perilaku*: tombol "push 4 word" → sp turun 16 dan blok stack bertambah; "pop" kebalikannya. Klik segmen → penjelasan + contoh direktif.

## S7 — Array & indeks
- *Visual*: array `.word 7, -3, 42, 15, 0` di memori; slider indeks i (0–4); rumus hidup: alamat = base + i × 4 → `slli t1, t0, 2` → `add t1, s0, t1` → `lw a0, 0(t1)`.
- *Perilaku*: geser i → panah ke elemen dan nilai a0 diperbarui; i = 5 → peringatan "di luar batas array — CPU tidak mengecek batas!" (membaca word berikutnya apa adanya).
- *Checkpoint*: (mcq) Alamat arr[3] jika arr = 0x10010000: **0x1001000C ✔** / 0x10010003.

## Kuis akhir
1. (mcq) `lw t0, -4(sp)` dengan sp = 0x7FFFEFFC → alamat **0x7FFFEFF8 ✔** / 0x7FFFF000.
2. (mcq) Byte 0x80 dimuat dengan `lbu` → **0x00000080 ✔** / 0xFFFFFF80.
3. (mcq) Instruksi store yang hanya menulis 2 byte: **sh ✔** / sb / sw.
4. (mcq) `lw` di alamat 0x10010006 pada simulator ini → **error misaligned ✔** / membaca normal.
5. (mcq) Stack RISC-V tumbuh ke arah… **alamat lebih kecil ✔** / lebih besar.
6. (mcq) Instruksi untuk menghitung offset i×4: **slli t1, t0, 2 ✔** / srli t1, t0, 2 / addi t1, t0, 4.
7. (multi) Load dengan sign extension: **lb ✔**, **lh ✔**, lbu, lhu.

## Ringkasan visual
base + offset · 5 load · store parsial · alignment · peta segmen · base + i×4.

## Miskonsepsi
- "CPU otomatis mengecek batas array." → Tidak; programlah yang bertanggung jawab.
- "lb dan lbu sama saja." → Berbeda untuk byte ≥ 0x80.
- "Indeks array = offset byte." → Offset = indeks × ukuran elemen.

## Kriteria penerimaan
- [ ] Nilai S3 berasal dari eksekusi cpu.js atas data P10 dan cocok golden.
- [ ] Segmen & sp sesuai 04-referensi §1.

## Tes E2E wajib
- `m09-load-lb` → `m09-load-result` = "0xFFFFFF80"; `m09-load-lbu` → "0x00000080".
- `m09-store-sb` → sel `m09-mem-0x10010000` = "DD" dan sel berikutnya tidak berubah.
- `m09-index` diset 3 → `m09-index-addr` = "0x1001000C" dan `m09-index-value` = "15".
