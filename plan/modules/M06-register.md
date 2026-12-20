# M06 — Register & Konvensi ABI

## Meta
- id `m06` · file `site/modul/06-register.html` · Bab 2 · 25 menit · prasyarat m05
- Core: `isa.js` (REGISTERS), `cpu.js`. UI: register-view, mini-sim, quiz (match/order dengan seret), narrator.

## Tujuan belajar
1. Menyebutkan 32 register x0–x31 beserta nama ABI dan perannya.
2. Menjelaskan x0 yang selalu nol dan pemakaiannya.
3. Membedakan register caller-saved dan callee-saved.
4. Menjelaskan PC sebagai register khusus di luar x0–x31.
5. Menjelaskan mengapa field register 5 bit.

## S1 — Register: meja kerja CPU
- *Pesan inti*: register sangat cepat tapi sedikit; memori besar tapi lambat → data dipindah ke register untuk diolah.
- *Visual*: analogi "meja kerja (32 kotak) vs rak buku (gudang besar)". Animasi orang mengambil buku dari rak (lama) vs dari meja (cepat); label "≈1 siklus" vs "puluhan–ratusan siklus" (ilustratif).

## S2 — 32 register dan nama ABI
- *Visual*: grid 32 chip register (4×8) memakai `register-view`, diwarnai per peran: zero (abu), ra (merah), sp/gp/tp (oranye), t (biru muda), s (hijau), a (ungu). Toggle tampilan nama "x-nomor | ABI".
- *Perilaku*: hover/fokus chip → kartu: nomor, nama ABI, peran, disimpan oleh siapa (tabel 04-referensi §2). Filter "tampilkan hanya: argumen | temporer | saved".
- *Checkpoint*: (match) a0 ↔ argumen/nilai kembali, sp ↔ stack pointer, ra ↔ alamat kembali, t0 ↔ sementara.

## S3 — x0 selalu nol
- *Pesan inti*: menulis ke x0 tidak berefek; membacanya selalu 0. Ini memungkinkan banyak pseudo-instruksi.
- *Visual*: mini-sim dengan `addi x0, x0, 5` lalu `addi t0, x0, 7`. Saat menulis x0, animasi nilai "memantul" dari chip x0 (ikon gembok).
- *Perilaku*: stepper. Tabel kecil "x0 dipakai untuk": `nop = addi x0, x0, 0`; `mv rd, rs = addi rd, rs, 0`; `j L = jal x0, L`; `li rd, kecil = addi rd, x0, k`; `beqz rs, L = beq rs, x0, L`.

## S4 — PC: register istimewa
- *Visual*: chip PC terpisah di samping grid dengan panah ke memori instruksi. Teks: PC tidak bisa ditulis seperti register biasa; berubah lewat urutan normal (+4), branch, dan jump; `auipc` dapat membacanya.

## S5 — Caller-saved vs callee-saved
- *Pesan inti*: konvensi pemanggilan membagi tanggung jawab menyimpan register antara pemanggil dan fungsi yang dipanggil.
- *Visual*: dua tokoh (Pemanggil `main` dan Fungsi `hitung`) dengan "kontrak" di tengah. Game seret: 12 chip register (ra, sp, t0, t1, t5, s0, s1, s5, a0, a1, a5, a7) diseret ke ember "Disimpan pemanggil (boleh dirusak fungsi)" atau "Disimpan yang dipanggil (harus utuh setelah kembali)". Alternatif keyboard: pilih chip lalu tekan tombol ember.
- *Perilaku*: cek → benar hijau, salah bergetar + penjelasan. Kunci: caller = ra, t*, a*; callee = sp, s*.
- Animasi cerita (stepper 4 langkah): main menyimpan nilai penting di s0 dan t0 → memanggil hitung → hitung memakai t0 bebas dan menyimpan/memulihkan s0 → kembali: s0 utuh, t0 berubah.

## S6 — Di dalam register file
- *Pesan inti*: 32 register → alamat 5 bit (2^5 = 32); 2 port baca + 1 port tulis memungkinkan `add rd, rs1, rs2` dalam satu siklus.
- *Visual*: blok register file dengan input A1, A2, A3 (5 bit), WD3, WE3 dan output RD1, RD2; decoder 5→32 (dari M02) memilih register.
- *Perilaku*: atur A1/A2 via bitrow 5-bit → register terpilih menyala dan nilainya keluar di RD1/RD2. Narator: "A1 = 00101 = 5 → x5 (t0)."

## Kuis akhir
1. (mcq) `addi x0, x0, 5` → x0 = **0 ✔** / 5.
2. (mcq) Register untuk argumen pertama & nilai kembali: **a0 ✔** / s0 / t0 / ra.
3. (multi) Callee-saved: **sp ✔**, **s0 ✔**, **s11 ✔**, t0, a0.
4. (mcq) Mengapa field register 5 bit? **2^5 = 32 register ✔** / karena instruksi 32 bit.
5. (mcq) Setelah memanggil fungsi, nilai yang pasti masih utuh: **s1 ✔** / t1 / a1.
6. (mcq) Pseudo `mv a0, t0` sebenarnya adalah… **addi a0, t0, 0 ✔** / add a0, t0, t0.
7. (mcq) Nama lain s0: **fp (frame pointer) ✔** / sp.

## Ringkasan visual
Peta warna 32 register · x0 = 0 · PC terpisah · caller vs callee · 2 baca + 1 tulis.

## Miskonsepsi
- "x0 hanya register biasa yang kebetulan nol." → Hardwired: tulisan selalu diabaikan.
- "Caller-saved berarti aman dipakai setelah call." → Justru bisa dirusak fungsi; simpan dulu jika masih perlu.

## Kriteria penerimaan
- [ ] Data register dari `isa.js` sesuai 04-referensi §2.
- [ ] Game ember dapat dimainkan penuh dengan keyboard.

## Tes E2E wajib
- `m06-toggle-abi` → chip `m06-reg-10` menampilkan "a0".
- Mini-sim x0: next 2× → `m06-reg-0` = "0x00000000", `m06-reg-5` = "0x00000007".
- Seret/keyboard: tempatkan `s0` ke `m06-bucket-callee`, cek → `m06-bucket-result` menyatakan benar.
