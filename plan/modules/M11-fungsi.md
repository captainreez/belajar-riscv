# M11 — Fungsi, Stack & Konvensi Pemanggilan

## Meta
- id `m11` · file `site/modul/11-fungsi.html` · Bab 2 · 40 menit · prasyarat m06, m09, m10
- Core: `cpu.js`, `assembler.js`. UI: mini-sim, memory-view (mode stack), register-view, narrator, quiz.

## Tujuan belajar
1. Memanggil dan kembali dari fungsi dengan `call`/`jal ra` dan `ret`.
2. Menerapkan konvensi argumen (a0–a7) dan nilai kembali (a0–a1).
3. Menulis prolog/epilog yang menyimpan ra dan register s ke stack, dengan sp kelipatan 16.
4. Menelusuri rekursi lewat stack frame.

## S1 — Memanggil fungsi
- *Visual*: dua kotak kode (`main` dan `kuadrat`) dengan panah call (jal) dan panah kembali (ret). Program:
  ```
  main:
      li a0, 7
      call kuadrat
      li a7, 1
      ecall          # cetak 49
      li a7, 10
      ecall
  kuadrat:
      mul a0, a0, a0
      ret
  ```
- *Perilaku*: step → saat `call`, chip ra menyala dengan alamat kembali (PC+4) dan panah ke kuadrat; saat `ret`, panah kembali ke alamat di ra.

## S2 — Konvensi pemanggilan
- *Visual*: "formulir kontrak" interaktif: slot argumen a0–a7 (pengguna isi 3 nilai dengan stepper +/−), fungsi `jumlah3` mengembalikan a0 = a0 + a1 + a2. Register t* diberi label "boleh dirusak", s* "harus dipulihkan", sp "harus kembali sama".
- *Checkpoint*: (mcq) Nilai kembali fungsi diletakkan di **a0 ✔** / ra / s0.

## S3 — Stack frame: prolog & epilog
- *Pesan inti*: fungsi yang memanggil fungsi lain harus menyimpan ra (dan s* yang dipakai) di stack, lalu memulihkannya sebelum `ret`.
- *Visual*: stack vertikal (alamat tinggi di atas, tumbuh ke bawah) memakai memory-view mode stack: frame berwarna per fungsi, panah sp. Kode prolog/epilog dengan sorotan sinkron:
  ```
  addi sp, sp, -16
  sw ra, 12(sp)
  sw s0, 8(sp)
  ...
  lw s0, 8(sp)
  lw ra, 12(sp)
  addi sp, sp, 16
  ret
  ```
- *Perilaku*: step → slot stack terisi saat `sw`, kosong (pudar) saat dipulihkan; sp bergerak. Catatan: "ABI meminta sp kelipatan 16 — itulah alasan −16 meski hanya 8 byte terpakai."

## S4 — Rekursi: faktorial
- *Visual*: program golden **P04-factorial** (fact(5)) dengan tiga panel: kode (baris aktif), stack (frame per pemanggilan fact(5)…fact(1) bertumpuk dengan nilai a0 & ra tersimpan), dan "pohon panggilan" horizontal yang tumbuh lalu kembali sambil membawa nilai (1 → 2 → 6 → 24 → 120).
- *Perilaku*: Step / Run-to-return / Run. Akhir: output "120", sp kembali ke 0x7FFFEFFC, langkah 67 (cocok golden). Tombol "kedalaman maks" menampilkan 5 frame (80 byte).
- *Checkpoint*: (predict) Saat fact(1) dimulai, berapa frame di stack? **5 ✔** (fact(5)…fact(1)).

## S5 — Berburu bug
- *Visual*: tiga varian program berbug, masing-masing dijalankan di mini-sim dengan gejala terlihat:
  1. Lupa menyimpan ra pada fungsi non-leaf → kembali ke alamat salah / loop tak berujung (simulator menampilkan batas langkah).
  2. Lupa `addi sp, sp, 16` di epilog → sp tidak kembali (indikator merah "sp bocor").
  3. Memakai t0 untuk menyimpan nilai melewati `call` → nilai berubah.
- *Perilaku*: pengguna klik baris yang salah/kurang (hotspot) → penjelasan + tombol "Perbaiki" yang menerapkan perbaikan dan menjalankan ulang.

## S6 — Leaf vs non-leaf
- Kartu perbandingan: fungsi leaf (tidak memanggil fungsi lain, contoh `kuadrat`) sering tidak perlu stack; non-leaf (contoh `fact`) wajib menyimpan ra.

## Kuis akhir
1. (mcq) `call f` (di situs ini) menyimpan alamat kembali di **ra ✔** / sp / a0.
2. (mcq) Fungsi non-leaf wajib menyimpan… **ra ✔** / a0 / t0.
3. (mcq) Prolog yang benar untuk frame 16 byte dimulai dengan **addi sp, sp, -16 ✔** / addi sp, sp, 16.
4. (mcq) Register yang harus dipulihkan fungsi sebelum kembali: **s0–s11 dan sp ✔** / t0–t6 / a0–a7.
5. (mcq) fact(5) rekursif: jumlah frame maksimum **5 ✔** / 1 / 120.
6. (mcq) Setelah semua fungsi kembali, sp harus **sama dengan sebelum call ✔** / lebih kecil.
7. (order) Urutkan epilog: lw s0 → lw ra → addi sp, sp, 16 → ret.

## Ringkasan visual
call/ret · a0–a7 & a0 · frame & sp · rekursi = tumpukan frame · leaf vs non-leaf.

## Miskonsepsi
- "ret tahu sendiri harus kembali ke mana." → ret = jalr x0, 0(ra); jika ra rusak, kembali ke tempat salah.
- "Stack hanya untuk rekursi." → Dipakai setiap fungsi yang perlu menyimpan ra atau variabel lokal.

## Kriteria penerimaan
- [ ] P04 cocok golden (output, steps, sp akhir).
- [ ] Tiga bug di S5 menghasilkan gejala nyata dari simulator (bukan animasi palsu).

## Tes E2E wajib
- `m11-call-run` → `m11-console` = "49".
- `m11-fact-run` → `m11-console` = "120", `m11-reg-sp` = "0x7FFFEFFC".
- `m11-bug1-line` (klik baris benar) → `m11-bug1-fix` aktif; klik → setelah run output benar.
