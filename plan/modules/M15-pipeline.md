# M15 — Pipelining

## Meta
- id `m15` · file `site/modul/15-pipeline.html` · Bab 3 · 35 menit · prasyarat m14
- Core: `pipeline.js`, `cpu.js`, `assembler.js`, `perf.js`. UI: `pipeline-grid.js`, `datapath-view.js` (mode pipeline), stepper, controls, narrator, quiz. Golden: `pipeline.json` (PL1).

## Tujuan belajar
1. Menjelaskan ide pipelining dengan analogi dan pada CPU.
2. Menyebutkan 5 tahap IF, ID, EX, MEM, WB dan register pipeline di antaranya.
3. Menggambar/membaca diagram pipeline.
4. Membedakan latensi dan throughput; menghitung siklus ideal n + 4.
5. Menjelaskan efek tahap tidak seimbang dan overhead register.

## S1 — Analogi laundry
- *Visual*: 4 keranjang cucian (A–D) × 4 tahap (Cuci, Kering, Lipat, Simpan), tiap tahap 30 menit. Dua garis waktu: berurutan (8 jam) vs pipeline (3,5 jam). Ikon mesin bergerak.
- *Perilaku*: toggle "Berurutan | Pipeline", slider jumlah keranjang 1–8 → jam selesai dihitung ulang (berurutan 2n jam; pipeline (n + 3) × 0,5 jam). Narator: "Satu keranjang tetap butuh 2 jam (latensi), tetapi keranjang selesai tiap 30 menit (throughput)."

## S2 — Memotong datapath menjadi 5 tahap
- *Visual*: datapath M14 dengan pita tahap; animasi "pisau" memasang 4 register pipeline (IF/ID, ID/EX, EX/MEM, MEM/WB) sebagai batang vertikal tinggi di batas tahap (x layout: 335, 640, 870, 1075). Label nama tahap dan apa yang dikerjakan:
  - IF: ambil instruksi, PC + 4 · ID: decode, baca register, imm · EX: ALU, hitung target branch · MEM: akses memori data · WB: tulis hasil ke register.
- Catatan: "Ini gambaran konseptual; di datapath pipeline nyata, nomor rd ikut dibawa melalui register pipeline sampai WB."

## S3 — Diagram pipeline
- *Visual*: `pipeline-grid` untuk PL1 (5 `addi` independen): baris = instruksi, kolom = siklus 1–9, sel berwarna tahap. Garis vertikal "siklus sekarang". Di atas grid: **snapshot datapath** yang menunjukkan instruksi mana di tiap tahap pada siklus itu (label instruksi di setiap pita tahap, warnanya sama dengan grid).
- *Perilaku*: stepper siklus 1→9; play otomatis; klik sel → snapshot melompat ke siklus itu. Narator: "Siklus 5: pipeline penuh — 5 instruksi dikerjakan bersamaan, masing-masing di tahap berbeda."
- Total siklus harus = golden PL1 (9).
- *Checkpoint*: (predict) Pada siklus 3, instruksi ke-1 berada di tahap **EX ✔**.

## S4 — Buat diagrammu sendiri
- *Visual*: grid kosong 4 instruksi × 8 siklus; pengguna mengecat sel dengan memilih tahap (palet IF/ID/EX/MEM/WB) lalu klik sel. Tombol "Periksa" membandingkan dengan jawaban (`schedule` tanpa hazard). Alternatif cepat: tombol "isi baris otomatis" per instruksi untuk aksesibilitas.

## S5 — Latensi, throughput & tahap tidak seimbang
- *Pesan inti*: periode clock pipeline = tahap terlama + overhead register; speedup ideal ≈ jumlah tahap hanya jika seimbang.
- *Visual*: 5 slider delay tahap (default IF 200, ID 100, EX 120, MEM 200, WB 60 ps — selaras delay ilustratif M14) + slider overhead register (0–50 ps, default 20). Output: T_single = jumlah = 680 ps (catatan: berbeda dari 750 ps karena pembagian ini menyederhanakan), T_pipe = maks + overhead = 220 ps, waktu untuk n instruksi (single: n × T_single; pipeline: (n + 4) × T_pipe), speedup. Grafik batang tahap dengan garis periode → area kosong "menunggu".
- Grafik garis CPI = (n + 4)/n untuk n = 1…100 mendekati 1.

## Kuis akhir
1. (order) Urutkan tahap: IF, ID, EX, MEM, WB.
2. (mcq) 10 instruksi tanpa hazard di pipeline 5 tahap butuh **14 siklus ✔** / 50 / 10.
3. (mcq) Pipelining terutama meningkatkan **throughput ✔** / latensi satu instruksi.
4. (mcq) Periode clock pipeline ditentukan oleh **tahap terlama + overhead register ✔** / jumlah semua tahap.
5. (mcq) Register pipeline di antara EX dan MEM bernama **EX/MEM ✔** / MEM/WB.
6. (mcq) Tahap yang membaca register file: **ID ✔** / EX / WB.
7. (mcq) Mengapa speedup nyata < 5 untuk pipeline 5 tahap? **Tahap tidak seimbang, overhead register, dan hazard ✔** / ALU lebih lambat.

## Ringkasan visual
Laundry · 5 tahap & 4 register pipeline · diagram pipeline · n + 4 · T = maks tahap + overhead.

## Miskonsepsi
- "Pipeline membuat satu instruksi lebih cepat." → Latensi instruksi malah sedikit naik; yang naik throughput.
- "Lebih banyak tahap selalu lebih cepat." → Overhead register & hazard membatasi.

## Kriteria penerimaan
- [ ] Grid PL1 = golden (baris IF/ID/EX/MEM/WB tiap instruksi, total 9).
- [ ] Snapshot datapath dan grid selalu sinkron.
- [ ] Hitungan S5 memakai `perf.js` dengan unit test.

## Tes E2E wajib
- `m15-laundry-n` = 4, mode pipeline → `m15-laundry-total` = "3,5 jam".
- `m15-grid` PL1 → `m15-total-cycles` = "9"; atur siklus 5 → `m15-snapshot-WB` berisi instruksi pertama.
- S4: isi otomatis semua baris → `m15-check` → `m15-check-result` "Benar".
