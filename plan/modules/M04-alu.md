# M04 — ALU: Otak Hitung CPU

## Meta
- id `m04` · file `site/modul/04-alu.html` · Bab 1 · 25 menit · prasyarat m01–m03
- Core: `alu.js`, `bits.js`. UI: bitrow, number-input, svg, narrator, quiz.

## Tujuan belajar
1. Menjelaskan ALU sebagai kumpulan unit (adder, logika, shifter, pembanding) yang dipilih oleh mux.
2. Menjelaskan pengurangan sebagai A + ~B + 1.
3. Membedakan SLT dan SLTU.
4. Membedakan SLL, SRL, SRA.
5. Menjelaskan mengapa RISC-V tidak memakai register flag.

## S1 — ALU sebagai kotak hitam
- *Visual*: simbol ALU (bentuk sama dengan datapath M14): input A, B (32-bit), sinyal ALUControl (4-bit + nama), output Result dan Zero.
- *Perilaku*: pilih operasi dari segmented control; A, B via number-input; hasil langsung. Narator: "ALUControl = 0010 (ADD): Result = A + B."

## S2 — Di dalam ALU
- *Pesan inti*: semua unit menghitung bersamaan; mux akhir memilih hasil yang dipakai.
- *Visual*: diagram internal: A & B bercabang ke Adder/Subtractor, AND, OR, XOR, Shifter, Comparator; semuanya masuk mux besar berlabel ALUControl.
- *Perilaku*: ganti operasi → hanya jalur unit terpilih menyala amber, unit lain redup tapi menampilkan hasilnya kecil (menunjukkan "semua menghitung, satu dipilih"). Tabel kode ALU dari 04-referensi §9 dengan baris aktif tersorot + catatan konvensi.

## S3 — Pengurangan = penjumlahan
- *Pesan inti*: A − B = A + (~B) + 1; adder yang sama dipakai.
- *Visual*: animasi 3 langkah (stepper): B dibalik (bitrow berkedip) → carry-in = 1 → penjumlahan.
- Preset: 7 − 5, 5 − 7 (hasil 0xFFFFFFFE = −2), 0 − 1.

## S4 — SLT vs SLTU
- *Pesan inti*: pola bit sama, perbandingan berbeda: SLT membaca signed, SLTU unsigned.
- *Visual*: dua garis bilangan berdampingan (signed: −2^31…2^31−1; unsigned: 0…2^32−1) dengan penanda A dan B.
- *Perilaku*: preset A = 0xFFFFFFFF, B = 1 → SLT = 1 (−1 < 1) tetapi SLTU = 0 (4294967295 > 1). Narator menjelaskan.
- *Checkpoint*: (predict) A = 0x80000000, B = 0: SLT = **1 ✔**, SLTU = 0.

## S5 — Shift
- *Pesan inti*: SLL mengisi 0 dari kanan; SRL mengisi 0 dari kiri; SRA menyalin bit tanda; hanya 5 bit bawah jumlah geser yang dipakai.
- *Visual*: bitrow 32-bit dengan animasi bit meluncur; bit yang masuk diberi warna (0 abu, salinan tanda ungu); bit yang jatuh keluar memudar.
- *Perilaku*: slider jumlah geser 0–31; masukan B = 33 menunjukkan "hanya 5 bit bawah dipakai → geser 1". Preset −16 SRA 2 = −4 (0xFFFFFFFC), −16 SRL 2 = 0x3FFFFFFC (cocok dengan P10 golden).

## S6 — RISC-V tanpa flag
- *Pesan inti*: arsitektur lain menyimpan flag (Z, N, C, V); RISC-V membandingkan register langsung di instruksi branch dan memakai slt/sltu untuk menghasilkan 0/1.
- *Visual*: perbandingan dua kolom "Gaya dengan flag: `cmp` → flags → `jl`" vs "RISC-V: `blt a0, a1, L`". Animasi kecil: flags register sebagai lampu di kiri; di kanan tidak ada.
- Callout: "Lebih sedikit keadaan tersembunyi → lebih mudah dibuat pipeline (M15)."

## S7 — ALU Playground
- Semua operasi, A/B 32-bit (Des/Hex/Bin), hasil dalam heks + desimal signed + unsigned, Zero. Riwayat 5 operasi terakhir.

## Kuis akhir
1. (mcq) Dalam ALU, A − B dihitung sebagai… **A + ~B + 1 ✔** / A + B − 1 / ~(A + B).
2. (mcq) A = 0xFFFFFFFF, B = 1. SLTU = **0 ✔** / 1.
3. (mcq) 0xFFFFFFF0 SRA 4 = **0xFFFFFFFF ✔** / 0x0FFFFFFF / 0xFFFFFF00.
4. (mcq) 0xFFFFFFF0 SRL 4 = **0x0FFFFFFF ✔** / 0xFFFFFFFF.
5. (mcq) Jumlah geser 35 pada SLL dihitung sebagai… **3 ✔** / 35 / 0.
6. (mcq) RISC-V menentukan "a0 < a1?" untuk percabangan dengan… **instruksi blt yang membandingkan register langsung ✔** / membaca flag N.
7. (mcq) Output Zero bernilai 1 jika… **Result = 0 ✔** / A = 0.

## Ringkasan visual
Semua unit menghitung, mux memilih · sub = add + invert + 1 · SLT vs SLTU · SLL/SRL/SRA · tanpa flag.

## Miskonsepsi
- "ALU hanya menghitung operasi yang diminta." → Secara konsep semua unit bekerja paralel; mux memilih.
- "Geser kanan selalu membagi dengan benar." → SRA pada bilangan negatif membulatkan ke bawah (−5 SRA 1 = −3), bukan ke arah nol seperti `div`.

## Kriteria penerimaan
- [ ] `alu.js` unit test: setiap operasi ≥ 5 kasus termasuk tepi (0x80000000, 0xFFFFFFFF, geser 0 dan 31).
- [ ] Kode ALU di UI persis tabel 04-referensi §9.

## Tes E2E wajib
- Pilih `m04-op-SUB`, A=5, B=7 → `m04-result-hex` = "0xFFFFFFFE".
- Preset `m04-slt-preset` → `m04-slt` = "1" dan `m04-sltu` = "0".
- `m04-shift-amount` 33 + SLL pada A=1 → `m04-shift-result` = "0x00000002".
