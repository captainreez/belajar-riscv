# M10 — Percabangan, Loop & Lompatan

## Meta
- id `m10` · file `site/modul/10-kontrol.html` · Bab 2 · 35 menit · prasyarat m08, m09
- Core: `cpu.js`, `assembler.js`, `encoder.js`. UI: code-view (dengan panah lompatan), mini-sim, narrator, quiz.

## Tujuan belajar
1. Menjelaskan bagaimana PC berubah pada eksekusi normal, branch, dan jump.
2. Memakai enam instruksi branch dan pseudo-branch.
3. Menerjemahkan if/if-else/for/while dari C ke assembly.
4. Menghitung offset PC-relative.
5. Membedakan jal dan jalr.

## S1 — PC biasanya +4
- *Visual*: code-view 6 baris dengan kolom alamat; panah PC di kiri; tombol step → panah turun satu baris, PC bertambah 4 (counter heks).

## S2 — Branch bersyarat
- *Pesan inti*: branch membandingkan dua register; jika kondisi benar PC = PC + offset, jika tidak PC + 4.
- *Visual*: "pembanding" interaktif: dua number-input (rs1, rs2), pilih beq/bne/blt/bge/bltu/bgeu; lampu "DIAMBIL/TIDAK"; di bawahnya code-view dengan dua panah kemungkinan (ke label vs ke baris berikut) — panah terpilih menyala.
- Preset menegaskan signed vs unsigned: rs1 = −1, rs2 = 1 → blt diambil, bltu tidak.
- Tabel pseudo-branch dari 04-referensi §6 (bgt, ble, beqz, …) dengan tombol "lihat ekspansi".

## S3 — Offset PC-relative
- *Visual*: listing hasil assembler untuk loop kecil (alamat + heks); panah dari branch ke label diberi label offset ("−8 byte = 2 instruksi ke atas"). Klik branch → panel encoding (komponen M07) menampilkan field imm B.
- *Perilaku*: tombol "sisipkan instruksi di dalam loop" → assembler ulang, offset berubah otomatis (−8 → −12). Narator: "Label membuatmu tidak perlu menghitung offset — assembler yang menghitung."
- Jangkauan: branch ±4 KiB, jal ±1 MiB.

## S4 — if dan if-else
- *Visual*: kode C dan assembly berdampingan; hover baris C → baris asm terkait tersorot (pemetaan manual di data halaman). Contoh:
  ```c
  if (a < b) max = b; else max = a;
  ```
  ```
      bge a0, a1, else    # kondisi DIBALIK: lompat jika NOT (a < b)
      mv a2, a1
      j endif
  else:
      mv a2, a0
  endif:
  ```
- *Perilaku*: atur a0, a1 → jalankan langkah demi langkah; jalur yang dilewati tersorot hijau, yang dilompati abu. Callout "Trik umum: kondisi dibalik agar badan if langsung mengikuti."

## S5 — Loop
- *Visual*: program golden **P02-sum** (jumlah 1..10) di mini-sim dengan panel variabel (i = t0, n = t1, sum = a0) dan grafik batang kecil sum per iterasi; penghitung "instruksi dieksekusi".
- *Perilaku*: Run → output "55", 37 langkah (cocok golden). Slider n (1–20) → program dibuat ulang (`li t1, n`) dan langkah = 3 + 3n + 4 ditampilkan sebagai rumus.
- *Checkpoint*: (predict) n = 5 → output **15 ✔**, langkah **22 ✔**.

## S6 — jal & jalr
- *Pesan inti*: `jal` melompat ke label dan menyimpan PC+4 di rd; `jalr` melompat ke alamat di register (+offset). `j` = jal x0; `ret` = jalr x0, 0(ra).
- *Visual*: dua kartu animasi: jal (offset tetap di instruksi) vs jalr (alamat dari register — dipakai untuk kembali dari fungsi atau lompatan dinamis). Jembatan ke M11.

## Kuis akhir
1. (mcq) `bne t0, t1, L` dengan t0 = t1 → **lanjut ke PC + 4 ✔** / lompat ke L.
2. (mcq) Pseudo `bgt a0, a1, L` diekspansi menjadi **blt a1, a0, L ✔** / bge a0, a1, L.
3. (mcq) Untuk `if (x == 0) {…}` assembler biasanya memakai… **bnez x, lewati ✔** / beqz x, lewati.
4. (mcq) Offset branch dihitung relatif terhadap… **alamat instruksi branch itu sendiri ✔** / instruksi berikutnya / alamat 0.
5. (mcq) `j loop` sama dengan **jal x0, loop ✔** / jal ra, loop.
6. (mcq) Loop P02 dengan n = 10 mengeksekusi berapa instruksi total? **37 ✔** / 30 / 40.
7. (mcq) Untuk kembali dari fungsi dipakai **jalr (ret) karena alamat kembali ada di register ✔** / jal karena offset tetap.

## Ringkasan visual
PC + 4 vs PC + offset · 6 branch · kondisi dibalik · pola loop · jal vs jalr.

## Miskonsepsi
- "Branch menyimpan alamat kembali." → Hanya jal/jalr yang menulis rd.
- "Offset dihitung dari instruksi berikutnya (seperti beberapa ISA lain)." → Di RISC-V dari instruksi branch itu sendiri.

## Kriteria penerimaan
- [ ] Hasil P02 (output, steps) cocok golden.
- [ ] Panah lompatan digambar dari data listing assembler (bukan posisi hardcode).

## Tes E2E wajib
- Pembanding: `m10-cmp-rs1` −1, `m10-cmp-rs2` 1, `m10-cmp-blt` → `m10-cmp-taken` "DIAMBIL"; `m10-cmp-bltu` → "TIDAK".
- `m10-loop-run` → `m10-console` = "55" dan `m10-steps` = "37".
- `m10-insert-instr` → `m10-branch-offset` berubah dari "-8" menjadi "-12".
