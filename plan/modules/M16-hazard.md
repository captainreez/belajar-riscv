# M16 — Hazard, Forwarding & Prediksi Cabang

## Meta
- id `m16` · file `site/modul/16-hazard.html` · Bab 3 · 45 menit · prasyarat m15
- Core: `pipeline.js`, `predictor.js`, `cpu.js`, `assembler.js`. UI: pipeline-grid, svg, stepper, controls, narrator, quiz. Golden: `pipeline.json` (PL2–PL7), `predictor.json`.
- Model: 04-referensi §10 (branch diputuskan di EX, predict-not-taken, flush 2, forwarding ke EX). Tampilkan ringkasan model di kartu "Asumsi model" yang bisa dibuka.

## Tujuan belajar
1. Mengidentifikasi data hazard (RAW) dan control hazard dalam program.
2. Menghitung stall tanpa forwarding dan dengan forwarding, termasuk load-use.
3. Menjelaskan flush pada branch yang diambil.
4. Menjadwal ulang instruksi untuk mengurangi stall.
5. Menjelaskan prediktor 1-bit dan 2-bit.

## S1 — Ketergantungan data
- *Visual*: program PL2 (rantai RAW) dengan panah lengkung dari rd producer ke rs consumer (warna `--f-rd` → `--f-rs1/rs2`). Tombol "Temukan semua ketergantungan" (kuis mini: klik pasangan instruksi yang bergantung → panah muncul jika benar).
- Catatan: WAR/WAW tidak menjadi masalah pada pipeline in-order 5 tahap ini.

## S2 — Stall tanpa forwarding
- *Visual*: pipeline-grid PL2 dengan toggle "Forwarding: OFF". Sel stall = arsir abu bertuliskan "stall"; tooltip pada stall menjelaskan alasan (`stallReason`: "menunggu t0 dari instruksi 1 ditulis di WB").
- Penghitung: total siklus 17, stall 8 (golden). Narator: "Tanpa forwarding, consumer harus membaca register di ID pada siklus yang sama dengan WB producer — paling cepat 3 siklus setelah EX producer."

## S3 — Forwarding
- *Pesan inti*: hasil ALU sudah ada di akhir EX; kirim langsung ke input EX berikutnya tanpa menunggu WB.
- *Visual*: zoom tahap EX: ALU dengan dua mux forwarding (sumber: ID/EX normal, EX/MEM, MEM/WB); animasi nilai melompat dari register EX/MEM kembali ke input ALU (panah amber melengkung). Toggle Forwarding ON → grid PL2 menjadi 9 siklus, stall 0; tiap pasangan forwarding diberi panah kecil di grid (dari sel EX producer ke sel EX consumer).
- *Perilaku*: tombol per hazard "tunjukkan jalur forward" → mux mana yang memilih EX/MEM vs MEM/WB.

## S4 — Load-use hazard
- *Pesan inti*: data load baru tersedia di akhir MEM, jadi instruksi berikutnya yang memakainya tetap stall 1 siklus meskipun ada forwarding.
- *Visual*: PL3; dengan forwarding 13 siklus / 2 stall, tanpa forwarding 21 / 10 (golden). Animasi menunjukkan panah forward "mundur dalam waktu" yang mustahil (merah, dicoret) lalu solusi: sisip bubble.
- *Checkpoint*: (predict) `lw t0, 0(s0)` lalu langsung `add t1, t0, t0`, forwarding ON → stall **1 ✔**.

## S5 — Control hazard & flush
- *Pesan inti*: branch diketahui di EX; dua instruksi yang sudah diambil setelahnya dibuang jika branch diambil.
- *Visual*: PL4 (loop 3×) — grid menampilkan baris flush (arsir merah, "flush") di bawah tiap `bne` yang diambil. Penghitung: 17 siklus dengan forwarding, flush 4 siklus (2 × 2). Kartu: "Prediksi: tidak diambil. Salah → 2 siklus hilang."
- PL7 (call/return): jal, ret, dan j masing-masing flush 2 → 6 siklus hilang (golden).

## S6 — Game penjadwalan ulang
- *Pesan inti*: compiler bisa mengurutkan ulang instruksi independen untuk mengisi slot stall.
- *Visual*: daftar instruksi PL5 yang bisa diseret (dan dipindah dengan ▲▼). Grid & penghitung siklus diperbarui langsung (forwarding ON). Target: 12 siklus (PL6).
- **Validasi kebenaran**: setiap urutan baru dijalankan di `cpu.js`; register & memori akhir dibandingkan dengan program asli. Jika berbeda → "Urutan ini mengubah hasil program!" (tampilkan register yang beda) dan tidak dihitung. `la s0, d` (2 instruksi) dikunci di atas.
- Skor: siklus 14 → 12 = bintang 3.

## S7 — Prediksi cabang
- *Visual*: dua diagram keadaan (1-bit: N ↔ T; 2-bit: SNT–WNT–WT–ST seperti FSM M03). Pita pola hasil cabang (T/N) yang bisa dipilih: BP1 loop 10× ×3, BP2 bergantian, BP3 selalu diambil, BP4 campuran — atau disusun pengguna dengan klik (maks 32).
- *Perilaku*: play → tiap langkah: prediksi tampil, hasil aktual, ✔/✘, keadaan berpindah (panah menyala). Skor akurasi kedua prediktor berdampingan. Golden: BP1 salah prediksi 6 (1-bit) vs 5 (2-bit); BP2 16 vs 8; BP3 1 vs 2.
- Narator BP1: "Pada akhir loop, 1-bit salah dua kali (keluar loop dan masuk lagi); 2-bit hanya sekali."

## Kuis akhir
1. (mcq) `add t1, t0, t0` tepat setelah `addi t0, zero, 5`, forwarding OFF → stall **2 ✔** / 1 / 0.
2. (mcq) Pasangan yang sama dengan forwarding ON → stall **0 ✔**.
3. (mcq) Load-use dengan forwarding → stall **1 ✔** / 0 / 2.
4. (mcq) Branch diambil pada model ini membuang **2 instruksi ✔** / 1 / 3.
5. (mcq) Mengapa menjadwal ulang PL5 mengurangi siklus? **lw t3 dipindah ke atas sehingga slot load-use terisi instruksi independen ✔** / mengurangi jumlah instruksi.
6. (mcq) Pola T,N,T,N,… paling buruk untuk **prediktor 1-bit ✔** / 2-bit.
7. (mcq) Hazard WAR pada pipeline in-order 5 tahap ini… **tidak menimbulkan masalah ✔** / selalu stall.
8. (mcq) Program 10 instruksi, 3 stall, 2 branch diambil (bukan instruksi terakhir) → total siklus **21 ✔** (10 + 4 + 3 + 4).

## Ringkasan visual
RAW → stall · forwarding · load-use 1 stall · flush 2 · reorder · 1-bit vs 2-bit.

## Miskonsepsi
- "Forwarding menghapus semua stall." → Load-use tetap 1 stall.
- "Prediksi cabang menghindari menunggu kondisi." → Tetap menunggu untuk memverifikasi; jika salah, flush.

## Kriteria penerimaan
- [ ] `schedule` lulus seluruh `pipeline.json` (rows, flushed, total, stall, flush, cpi) untuk kedua mode.
- [ ] `predictor.simulate` lulus `predictor.json`.
- [ ] Game reorder menolak urutan yang mengubah hasil.

## Tes E2E wajib
- PL2 dengan `m16-fwd-toggle` OFF → `m16-total-cycles` = "17"; ON → "9".
- PL3 ON → `m16-stall-count` = "2".
- PL4 → jumlah `[data-cell="flush"]` > 0 dan `m16-flush-cycles` = "4".
- Reorder: pindahkan `lw t3, 12(s0)` ke posisi setelah `lw t1, 4(s0)` (tombol ▲) → `m16-reorder-cycles` = "12" dan `m16-reorder-valid` "Hasil sama".
- Prediktor BP1 → `m16-bp-1bit-miss` = "6", `m16-bp-2bit-miss` = "5".
