# M02 — Gerbang Logika & Rangkaian Kombinasional

## Meta
- id `m02` · file `site/modul/02-logika.html` · Bab 1 · 30 menit · prasyarat m01
- Core: `logic.js`. UI: svg, stepper, narrator, quiz, tabs.

## Tujuan belajar
1. Menjelaskan fungsi gerbang NOT, AND, OR, XOR, NAND, NOR lewat tabel kebenaran.
2. Menyusun half adder dan full adder.
3. Menjelaskan ripple-carry adder dan mengapa delay-nya bertambah dengan lebar bit.
4. Menjelaskan multiplexer dan decoder serta perannya di CPU.

## S1 — Gerbang dasar
- *Pesan inti*: gerbang mengubah input 0/1 menjadi output 0/1 sesuai aturan tetap.
- *Visual*: 6 kartu gerbang dengan simbol standar (bentuk distinctive ANSI/IEEE) digambar SVG; input = saklar bulat, output = lampu; tabel kebenaran mini di bawah tiap kartu.
- *Perilaku*: klik input → kabel input menyala amber (1) / abu (0), output menyala, baris tabel kebenaran yang sesuai disorot. Narator: "AND hanya 1 jika SEMUA input 1."
- Konvensi visual (dipakai seluruh situs): kabel bernilai 1 = amber tebal, 0 = abu tipis, label "1/0" kecil di ujung kabel.

## S2 — Tebak gerbang misteri
- *Pesan inti*: tabel kebenaran adalah identitas sebuah gerbang.
- *Visual*: kotak hitam berlabel "?" dengan 2 input dan 1 output; tabel kebenaran kosong yang terisi otomatis saat pengguna mencoba kombinasi.
- *Perilaku*: toggle input untuk "menyelidiki"; setelah ≥ 2 baris terisi, tombol pilihan 6 gerbang aktif. Benar → kotak terbuka memperlihatkan simbol. 5 ronde acak (seeded). Narator memberi petunjuk jika salah ("Coba input 1,1 — apa outputnya?").

## S3 — Half adder & full adder
- *Pesan inti*: penjumlahan 1-bit = XOR untuk sum dan AND/OR untuk carry.
- *Visual*: tab Half Adder (A, B → Sum = A⊕B, Cout = A·B) dan Full Adder (A, B, Cin → Sum = A⊕B⊕Cin, Cout = A·B + Cin·(A⊕B)) dengan gerbang tersambung kabel; tabel kebenaran sinkron.
- *Perilaku*: toggle input → nilai mengalir lewat kabel (warna) sampai output. Tombol "Telusuri" menjalankan animasi gerbang demi gerbang (stepper 3–5 langkah). Narator: "1 + 1 + 1 = 11₂: Sum 1, Carry 1."
- *Checkpoint*: (mcq) Full adder A=1,B=1,Cin=0 → **Sum 0, Cout 1 ✔**.

## S4 — Ripple-carry adder 8-bit
- *Pesan inti*: carry harus merambat dari bit 0 ke bit 7; makin lebar, makin lama (jalur kritis).
- *Visual*: 8 kotak FA berjajar (bit 7 di kiri), input A dan B via dua bitrow 8-bit, carry antar-kotak sebagai panah; jam delay di pojok ("delay: 0 / 8 satuan").
- *Perilaku*: tombol "Jalankan" → stepper 8 langkah; tiap langkah satu FA "menghitung" (bercahaya), carry keluar menyala; hasil sum terbentuk bertahap. Preset: 0x0F + 0x01 (carry merambat jauh), 0x55 + 0xAA (tanpa carry), 0xFF + 0x01. Slider "lebar adder" 4/8/16/32 → tampil delay = n × delay FA (grafik batang). Narator: "Bit 4 harus menunggu carry dari bit 3." Callout "Di dunia nyata": adder cepat (carry-lookahead) memotong rantai ini.

## S5 — Multiplexer: saklar pemilih
- *Pesan inti*: mux memilih satu dari beberapa input berdasarkan sinyal select.
- *Visual*: mux 2:1 dan 4:1 (bentuk trapesium, sama dengan datapath M14); input diberi nilai contoh (mis. 32-bit heks), select = 1 atau 2 bit toggle.
- *Perilaku*: ubah select → kabel input terpilih menyala dan nilai mengalir ke output. Callout: "Di M14 kamu akan melihat mux ALUSrc memilih antara register dan immediate."

## S6 — Decoder: memilih satu dari banyak
- *Pesan inti*: decoder n-bit menyalakan tepat satu dari 2^n output.
- *Visual*: decoder 3→8 dengan 8 lampu output; tampilan alternatif "memilih register": 5 bit → salah satu dari 32 register menyala (grid 32 chip register).
- *Perilaku*: toggle bit input → lampu berpindah. Narator: "Input 101 = 5 → output 5 menyala. Begitulah register file memilih x5."

## Kuis akhir
1. (match) Gerbang ↔ tabel kebenaran (AND, OR, XOR, NAND).
2. (mcq) Output XOR 1 jika… **jumlah input bernilai 1 ganjil ✔** / semua input 1 / semua input 0.
3. (mcq) Full adder 1+1+1: Sum, Cout = **1, 1 ✔** / 0, 1 / 1, 0.
4. (mcq) Ripple-carry 32-bit lebih lambat dari 8-bit karena… **carry harus merambat melewati lebih banyak tahap ✔** / gerbangnya berbeda / memakai memori.
5. (mcq) Mux 4:1 butuh berapa bit select? 1 / **2 ✔** / 4.
6. (mcq) Decoder 5→32 dipakai untuk… **memilih satu dari 32 register ✔** / menjumlah / menyimpan data.
7. (predict) Ripple adder 0x0F + 0x01: bit tertinggi yang menerima carry 1 adalah… **bit 4 ✔** (carry keluar dari bit 0–3).

## Ringkasan visual
6 simbol gerbang · FA = XOR + AND/OR · rantai carry · mux = saklar pemilih · decoder = satu-dari-banyak.

## Miskonsepsi
- "Rangkaian menghitung semua bit serentak." → Pada ripple-carry, bit atas harus menunggu carry.
- "Mux mencampur input." → Mux memilih tepat satu input, sisanya diabaikan.

## Kriteria penerimaan
- [ ] Simbol gerbang konsisten (dipakai ulang di M03, M04).
- [ ] Logika memakai `logic.js` dengan unit test tabel kebenaran lengkap + rippleAdd untuk 20 pasangan acak (bandingkan dengan penjumlahan biasa & 0xFF).
- [ ] Animasi ripple menunjukkan carry bergerak dari LSB ke MSB.

## Tes E2E wajib
- `m02-gate-and-in-a` dan `m02-gate-and-in-b` diklik → `m02-gate-and-out` bernilai "1".
- `m02-rca-preset-0F01` → `m02-rca-run` → setelah selesai `m02-rca-sum` = "0x10".
- `m02-mux4-sel` diatur ke 2 → `m02-mux4-out` menampilkan nilai input 2.
