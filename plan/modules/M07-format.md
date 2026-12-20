# M07 — Format Instruksi & Encoding

## Meta
- id `m07` · file `site/modul/07-format.html` · Bab 2 · 40 menit · prasyarat m01, m06
- Core: `isa.js`, `encoder.js`, `bits.js`. UI: bitrow (dengan fields), tabs, controls, narrator, quiz. Golden: `encoding.json`.
- Modul unggulan: Lab Encoder/Decoder juga ditautkan dari beranda (`#s4`).

## Tujuan belajar
1. Menyebutkan field dan posisi bit pada format R, I, S, B, U, J.
2. Meng-encode instruksi RV32IM menjadi 32 bit/heks.
3. Men-decode heks menjadi instruksi assembly.
4. Menjelaskan alasan desain: posisi register tetap, bit tanda di bit 31, immediate B/J "diacak".

## S1 — Setiap instruksi = 32 bit
- *Visual*: bitrow 32-bit berisi `add x3, x1, x2` (0x002081B3) dengan pita warna field (02-design §3) dan label field di bawah. Tombol "Tunjukkan ukuran": 32 bit = 4 byte = 8 digit heks.
- *Perilaku*: hover field → field tersorot + nilai desimal/biner + artinya ("rd = 3 → x3/gp").

## S2 — Enam format
- *Pesan inti*: format menentukan cara 32 bit dibagi; opcode (bit 6:0) memberi tahu formatnya.
- *Visual*: tab R/I/S/B/U/J; tiap tab = bitrow berfield sesuai 04-referensi §3 + contoh instruksi + daftar instruksi yang memakai format itu. Tampilan "Tumpuk semua" menyejajarkan 6 format vertikal sehingga kolom rs1, rs2, rd, opcode terlihat sejajar (garis vertikal penanda).
- *Perilaku*: toggle "Sorot field yang tidak berpindah" → kolom rs1/rs2/rd/funct3/opcode menyala di semua format. Narator: "Dekoder bisa membaca rs1 dan rs2 sebelum tahu formatnya — hemat waktu."

## S3 — Misteri immediate B dan J
- *Pesan inti*: bit immediate disusun agar bit tanda selalu di bit 31 dan sebanyak mungkin bit berbagi posisi dengan format I/S; bit 0 offset tidak disimpan karena selalu 0.
- *Visual*: animasi pemetaan: di atas, immediate logis 13-bit (B) atau 21-bit (J) sebagai baris kotak bernomor imm[12]…imm[0]; di bawah, 32 bit instruksi. Garis-garis kuning menghubungkan tiap bit imm ke posisinya (pakai `IMM_MAP`). Tombol "Rakit"/"Bongkar" menganimasikan bit berpindah.
- *Perilaku*: pilih offset (slider −4096…4094 langkah 2 untuk B; preset 8, −8, 2048) → kedua baris terisi nilai nyata. Narator: "imm[11] pergi ke bit 7 — tempat yang di format S dipakai imm[0]."
- *Checkpoint*: (mcq) Mengapa bit 0 offset branch tidak disimpan? **Karena alamat target selalu kelipatan 2 ✔** / kurang tempat / untuk tanda.

## S4 — Lab Encoder (klik, bukan ketik)
- *Visual*: panel builder:
  1. Palet mnemonic (ubin dikelompokkan per format; 48 instruksi).
  2. Slot operand sesuai format: pemilih register (grid 32 chip, ABI/x) untuk rd/rs1/rs2; immediate via number-input dengan validasi rentang (I/S −2048…2047, shamt 0…31, U 0…0xFFFFF, B genap −4096…4094, J genap −1048576…1048574).
  3. Output: teks asm kanonik (dan ABI), bitrow 32-bit berwarna, heks besar dengan tombol Salin, tabel field (nama, bit, biner, desimal).
- *Perilaku*: setiap perubahan langsung meng-encode (`encoder.encode`); field yang berubah berkedip. Immediate di luar rentang → kotak merah + pesan ("addi hanya menerima −2048…2047; untuk konstanta besar pakai lui + addi (M08)"). Preset 6 contoh dari `encoding.json`.

## S5 — Lab Decoder
- *Visual*: bitrow 32-bit editable + input heks (8 digit). Output: format, mnemonic, field, immediate (desimal & heks), asm kanonik/ABI.
- *Perilaku*: klik bit → decode ulang langsung. Masukan tidak valid → kartu error yang menjelaskan (`not-32bit`: "Bit [1:0] bukan 11 — pola ini untuk instruksi terkompresi 16-bit (ekstensi C), tidak didukung"; `illegal`; `unsupported`: "Ini instruksi RISC-V sah (mis. CSR/mret) tetapi di luar RV32IM"; `unknown-opcode`). Preset dari `encoding.json > invalid`.
- **Tantangan "Instruksi Misteri"**: tampil heks acak dari daftar valid; pilih asm yang benar dari 4 opsi (klik). Skor beruntun.

## S6 — Satu bit, beda makna
- *Pesan inti*: membalik satu bit bisa mengubah instruksi sepenuhnya.
- *Visual*: `add x3, x1, x2` dengan tombol "Balik bit 30" → `sub x3, x1, x2`; "Balik bit 12" → `sll x3, x1, x2`; "Balik bit 5" → opcode 0x13 → `addi x3, x1, 2` (field rs2 kini dibaca sebagai immediate; tetap hitung dengan decoder, jangan hardcode). Tiap klik memperlihatkan diff field.

## Kuis akhir
1. (mcq) Bit 6:0 sebuah instruksi adalah… **opcode ✔** / rd / funct3.
2. (mcq) Encoding `addi x1, x0, 5`: **0x00500093 ✔** / 0x00508093 / 0x00100513 / 0x05000093.
3. (mcq) Decode 0x402081B3: **sub x3, x1, x2 ✔** / add x3, x1, x2 / sra x3, x1, x2.
4. (match) Format ↔ contoh: R ↔ add, I ↔ lw, S ↔ sw, B ↔ beq, U ↔ lui, J ↔ jal.
5. (mcq) Rentang immediate `addi`: **−2048…2047 ✔** / 0…4095 / −4096…4095.
6. (mcq) Di format S, rs2 adalah… **register yang nilainya disimpan ✔** / tujuan / basis alamat.
7. (mcq) `beq x1, x2, 8` = **0x00208463 ✔** / 0x00208863 / 0x00820463 — cek dengan lab encoder.
8. (mcq) Mengapa bit tanda immediate selalu di bit 31? **Agar sign-extension bisa dimulai sebelum format diketahui ✔** / kebetulan.

## Ringkasan visual
Peta 6 format bertumpuk · register di posisi tetap · imm kuning termasuk yang teracak · opcode = penentu format.

## Miskonsepsi
- "Offset branch dalam satuan instruksi." → Dalam byte (genap), relatif ke PC instruksi branch.
- "lui menerima 32-bit penuh." → Hanya 20 bit atas; 12 bit bawah = 0.
- "Semua bit immediate berurutan di instruksi." → Di B dan J urutannya disusun ulang.

## Kriteria penerimaan
- [ ] `encoding.json`: 65 valid (encode & decode, asm & asmAbi persis) + 10 invalid (kode error persis) lulus.
- [ ] Semua jawaban kuis heks dihitung ulang oleh unit test dari encoder (tes membandingkan teks kuis dengan `encode`).
- [ ] Animasi immediate memakai `IMM_MAP`, bukan posisi hardcode di halaman.

## Tes E2E wajib
- Encoder: pilih `m07-mn-addi`, rd x1, rs1 x0, imm 5 → `m07-enc-hex` = "0x00500093".
- Decoder: ketik `402081B3` di `m07-dec-hex` → `m07-dec-asm` = "sub x3, x1, x2".
- Decoder: `00000000` → `m07-dec-error` terlihat dan mengandung "16-bit".
- Bit flip: `m07-flip-30` → `m07-flip-asm` = "sub x3, x1, x2".
