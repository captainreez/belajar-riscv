# M18 — Mengukur Performa

## Meta
- id `m18` · file `site/modul/18-performa.html` · Bab 4 · 25 menit · prasyarat m15–m17
- Core: `perf.js`, `pipeline.js`. UI: controls (slider), svg/canvas grafik sederhana, narrator, quiz.

## Tujuan belajar
1. Menghitung CPU time = IC × CPI × T.
2. Menghitung CPI rata-rata dari campuran instruksi.
3. Menerapkan hukum Amdahl.
4. Membandingkan desain single-cycle dan pipeline secara kuantitatif.

## S1 — Persamaan besi performa
- *Visual*: segitiga tiga sisi (IC, CPI, clock) dengan slider masing-masing (IC 10^6–10^10 skala log, CPI 0,5–5, f 0,5–5 GHz). Hasil CPU time besar di tengah (satuan otomatis ns/µs/ms/s).
- Preset 04-referensi §13: 10^9, 1,5, 2 GHz → 0,75 s.
- Narator: "Menggandakan f tanpa mengubah CPI dan IC → waktu setengahnya."

## S2 — Siapa pengaruh apa?
- Tabel interaktif: faktor (algoritma, bahasa/compiler, ISA, mikroarsitektur, teknologi) × (IC, CPI, T). Pengguna mengklik sel untuk menandai pengaruh; tombol "Periksa" dengan penjelasan (algoritma → IC (dan CPI); compiler → IC, CPI; ISA → IC, CPI, T; mikroarsitektur → CPI, T; teknologi → T).

## S3 — CPI rata-rata dari campuran instruksi
- *Visual*: bar bertumpuk campuran instruksi (ALU, load, store, branch) dengan slider persentase (total dipaksa 100%) dan CPI per kelas (default 1, 2, 1, 1,5 — contoh). Output CPI rata-rata = Σ fraksi × CPI.
- Contoh default: 50% ALU (1), 20% load (2), 10% store (1), 20% branch (1,5) → 0,5 + 0,4 + 0,1 + 0,3 = **1,3**.

## S4 — Hukum Amdahl
- *Visual*: kurva speedup total vs s (1–100) untuk f terpilih; garis asimtot 1/(1−f). Slider f (0–99%), s (1–100).
- Preset: f = 0,8, s = 4 → 2,5×; batas 5×. Narator: "Bagian yang tidak dipercepat menjadi penentu."
- *Checkpoint*: (mcq) f = 0,5, s = ∞ → speedup maks **2× ✔** / ∞ / 1,5×.

## S5 — Duel desain
- *Visual*: dua kartu prosesor yang menjalankan program sama (pilih dari PL1–PL7 golden): Single-cycle (CPI 1, T = 750 ps) vs Pipeline (CPI dari `schedule`, T = 220 ps dari M15 S5 default). Bar waktu total berdampingan + speedup. Toggle forwarding mengubah CPI pipeline.
- Contoh PL2: single 5 × 750 = 3750 ps; pipeline forwarding 9 × 220 = 1980 ps (≈ 1,89×); tanpa forwarding 17 × 220 = 3740 ps (hampir tidak lebih cepat!). Narator menekankan pentingnya forwarding.

## Kuis akhir
1. (mcq) IC 2×10^9, CPI 2, f 4 GHz → **1 s ✔** / 0,25 s / 4 s.
2. (mcq) Mengganti algoritma bubble sort dengan algoritma lebih baik terutama mengurangi **IC ✔** / T.
3. (mcq) Campuran 60% CPI 1 dan 40% CPI 3 → CPI rata-rata **1,8 ✔** / 2 / 2,2.
4. (mcq) 90% program dipercepat 10× → speedup total ≈ **5,26× ✔** / 9× / 10×.
5. (mcq) Pipeline tanpa forwarding pada rantai RAW bisa nyaris tidak lebih cepat dari single-cycle karena **banyak stall menaikkan CPI ✔** / T naik.
6. (mcq) MIPS (juta instruksi per detik) bisa menyesatkan karena **mengabaikan berapa banyak instruksi yang dibutuhkan program ✔** / selalu akurat.

## Ringkasan visual
IC × CPI × T · CPI tertimbang · kurva Amdahl · duel desain.

## Miskonsepsi
- "GHz lebih tinggi pasti lebih cepat." → CPI dan IC ikut menentukan.
- "Mempercepat satu bagian 100× mempercepat program 100×." → Amdahl.

## Kriteria penerimaan
- [ ] `perf.js` unit test untuk semua contoh di modul ini (0,75 s; 1,3; 2,5×; 5,26×; 1980 ps; 3740 ps).
- [ ] Slider menampilkan nilai dan satuan; grafik punya teks alternatif ringkasan.

## Tes E2E wajib
- Preset S1 → `m18-cputime` = "0,75 s".
- Default S3 → `m18-avg-cpi` = "1,3".
- f 0,8 s 4 → `m18-amdahl` = "2,5×".
- Duel PL2 forwarding ON → `m18-duel-speedup` berisi "1,89".
