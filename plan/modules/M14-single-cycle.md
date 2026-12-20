# M14 — Datapath Single-Cycle

## Meta
- id `m14` · file `site/modul/14-single-cycle.html` · Bab 3 Mikroarsitektur · 45 menit · prasyarat m04, m07, m09, m10
- Core: `datapath.js`, `cpu.js`, `encoder.js`. UI: `datapath-view.js`, stepper, narrator, quiz, zoom-pan. Golden: `control.json`, `datapath-layout.json`.

## Rendering datapath (wajib dari data)
- Gambar SEMUA komponen, kabel, junction, pita tahap, dan tag sinyal dari `datapath-layout.json` (salinan di `data/datapath-layout.js`). Jangan menggambar koordinat manual di halaman.
- Bentuk: `mux` = trapesium (sisi kiri tinggi penuh, kanan menyempit 10 unit di atas/bawah), `alu` = poligon ALU dengan takik kiri, `adder` = persegi berlabel "+", `memory`/`regfile`/`block`/`register` = persegi membulat, `control` = elips bergaris `--control`. Port input diberi label kecil (A1, A2, A3, WD3, RD1, RD2, addr, wd, rd, in0…in3).
- Kabel: polyline; tidak aktif `--wire-off` 2px; aktif `--wire-on` 3.5px + glow + animasi aliran (kecuali reduce motion). Junction = titik. Persilangan tanpa titik.
- Tag sinyal kontrol (bukan garis): teks `--control` di posisi `tags`, berisi "Nama = nilai" (mis. "ALUSrcB = imm"). Hover/fokus tag → stub bernama sama di sisi kanan Control Unit ikut menyala.
- Mux menampilkan input terpilih dengan garis internal dari input terpilih ke output (`muxSelect` di layout).
- Pratinjau referensi hasil render layout (`plan/golden/_generator/preview-datapath-add.png` dan `preview-datapath-lw.png`): kabel aktif untuk `add` membentuk jalur PC→IMem→RegFile→ALU→Result Mux→WD3 dan PC+4→PC Mux. Gunakan ini sebagai acuan visual.

## Tujuan belajar
1. Menyebutkan komponen datapath single-cycle RISC-V dan fungsinya.
2. Menelusuri jalur aktif untuk R, I, load, store, branch, jal, jalr, lui, auipc.
3. Menentukan nilai sinyal kontrol untuk setiap instruksi.
4. Menjelaskan mengapa periode clock single-cycle ditentukan instruksi terlama (lw).

## S1 — Kenalan dengan komponen
- *Visual*: datapath lengkap, semua kabel redup. Mode "Tur": stepper 10 langkah yang menyorot komponen satu per satu (PC, PC+4, Memori Instruksi, Control Unit, Register File, Imm Gen, ALU + mux A/B, PCTarget adder & logika branch, Memori Data, Result Mux) dengan kartu penjelasan 1–2 kalimat.
- Klik komponen mana pun (di luar tur) → tooltip fungsi + nilai input/output saat ini.

## S2 — Jalur per instruksi
- *Pesan inti*: setiap jenis instruksi memakai bagian datapath berbeda; control unit menyetel mux & enable.
- *Visual*: pemilih instruksi (ubin): `add x5, x6, x7`, `addi x5, x6, -3`, `lw x5, 8(x2)`, `sw x5, 8(x2)`, `beq x5, x6, 16` (diambil / tidak — toggle), `jal x1, 32`, `jalr x0, 0(x1)`, `lui x5, 0x12345`, `auipc x5, 0x1`. Keadaan contoh tetap: x1 = 0x00400040, x2 = 0x7FFFEFF0, x5 = 3, x6 = 4 (atau 3 jika toggle "beq diambil"), x7 = 5, memori[0x7FFFEFF8] = 42, PC = 0x00400010. Kabel aktif = `activeWires[kelas]`; tag kontrol menampilkan nilai dari `control.json`.
- Tabel sinyal kontrol di samping (kolom: RegWrite, ImmSrc, ALUSrcA, ALUSrcB, ALUOp, MemRead, MemWrite, ResultSrc, Branch, Jump) dengan baris instruksi terpilih tersorot.
- *Perilaku*: ganti instruksi → transisi warna kabel 240ms; narator: "lw: ALU menjumlah x2 + 8 untuk alamat; Memori Data membaca; Result Mux memilih MEM; RegWrite = 1."
- *Checkpoint*: (hotspot) Untuk `sw`, klik komponen yang TIDAK menulis apa pun → Register File (RegWrite = 0) ✔.

## S3 — Animasi aliran data
- *Visual*: mode stepper 5 fase logis (Fetch, Decode, Execute, Memory, Writeback) — meski satu siklus, aliran ditampilkan berurutan. Token nilai (pil mono) bergerak sepanjang kabel aktif fase itu, menampilkan nilai nyata (dari `wireValues`): mis. `add x5, x6, x7` dengan keadaan contoh → RD1 = 4, RD2 = 5, ALUResult = 9, Result → x5; `lw x5, 8(x2)` → alamat 0x7FFFEFF8, ReadData = 42.
- Program mode: jalankan program golden PL1/P02 instruksi demi instruksi di datapath (tombol "Instruksi berikutnya") memakai `cpu.step()` untuk nilai nyata dan `classOf` untuk jalur.

## S4 — Control unit
- *Visual*: tabel kebenaran opcode → sinyal (dari `control.json`, dikelompokkan per kelas). Klik baris → datapath menyetel diri sesuai baris itu.
- *Checkpoint*: (match) ResultSrc ↔ nilai untuk lw (MEM), jal (PC+4), lui (IMM), add (ALU).

## S5 — Detektif bug sinyal kontrol
- *Pesan inti*: satu sinyal kontrol yang salah merusak instruksi tertentu saja — itulah cara insinyur men-debug hardware.
- *Visual*: "CPU rusak": salah satu sinyal di-stuck (acak dari daftar: RegWrite=0, ALUSrcB=rs2, MemWrite=1, ResultSrc=ALU, Branch=0) — `setFault(signal, value)`. Program uji kecil berjalan di datapath rusak dan datapath benar berdampingan; tabel hasil register/memori dengan perbedaan merah.
- Program uji: `addi x5, x0, 7` / `sw x5, 0(x2)` / `lw x6, 0(x2)` / `beq x5, x6, lewat` / `addi x7, x0, 1` / `lewat: add x8, x5, x6`.
- *Perilaku*: pengguna memilih sinyal yang ia curigai (klik tag) → benar: penjelasan gejala; salah: petunjuk. 5 ronde.

## S6 — Berapa lama satu siklus?
- *Pesan inti*: di single-cycle semua instruksi mendapat periode yang sama = jalur terpanjang (lw).
- *Visual*: jalur kritis lw disorot dengan label delay ilustratif (04-referensi §9): 40 + 200 + 100 + 120 + 200 + 30 + 60 = 750 ps. Grafik batang delay per kelas instruksi (lw paling panjang; hitung jalur masing-masing dari komponen yang dilewati) dengan garis "periode clock = 750 ps"; area kosong pada instruksi cepat diarsir "waktu terbuang".
- Jembatan ke M15: "Bagaimana jika kita memotong datapath menjadi tahap-tahap?"

## Kuis akhir
1. (mcq) Untuk `addi`, ALUSrcB memilih **imm ✔** / rs2.
2. (mcq) Instruksi yang MemWrite = 1: **sw ✔** / lw / add.
3. (mcq) Untuk `lui`, ResultSrc = **IMM ✔** / ALU / MEM.
4. (mcq) `beq` memakai ALU untuk… **mengurangkan rs1 − rs2 dan mengecek Zero ✔** / menghitung alamat target.
5. (mcq) Alamat target `jalr` berasal dari **ALUResult (rs1 + imm) dengan bit 0 dinolkan ✔** / PC + imm.
6. (mcq) Jika RegWrite rusak menjadi 0, instruksi yang TIDAK terpengaruh: **sw dan beq ✔** / add / lw.
7. (mcq) Periode clock single-cycle ditentukan oleh **instruksi dengan jalur terpanjang ✔** / rata-rata instruksi.
8. (mcq) Mengapa datapath ini memakai dua memori? **Agar instruksi dan data bisa diakses dalam siklus yang sama ✔** / karena RISC-V mewajibkan.

## Ringkasan visual
Datapath mini berlabel · 9 kelas jalur · tabel kontrol · jalur kritis lw.

## Miskonsepsi
- "Komponen yang tidak dipakai mati." → Semua bekerja tiap siklus; hasilnya diabaikan oleh mux/enable.
- "Single-cycle = setiap instruksi secepat mungkin." → Semua dipaksa selambat instruksi terlama.

## Kriteria penerimaan
- [ ] `controlFor` lulus `control.json` untuk ke-37 mnemonic; `activeWires` sama dengan layout untuk tiap kelas.
- [ ] Datapath dirender sepenuhnya dari layout; tidak ada kabel melayang/terpotong pada 1280px dan dalam zoom-pan mobile.
- [ ] Nilai token berasal dari eksekusi cpu.js.

## Tes E2E wajib
- Pilih `m14-instr-lw` → `[data-wire="dmem_res"]` memiliki kelas aktif; `[data-wire="rd2_dmem"]` tidak.
- Pilih `m14-instr-sw` → tag `m14-tag-MemWrite` berisi "1".
- `m14-instr-beq-taken` → `[data-wire="target_pcmux"]` aktif; `m14-instr-beq-not` → tidak aktif dan `pc4_to_pcmux` aktif.
- Detektif: paksa `?fault=RegWrite` (parameter uji) → pilih `m14-fault-RegWrite` → `m14-fault-result` "Benar".
