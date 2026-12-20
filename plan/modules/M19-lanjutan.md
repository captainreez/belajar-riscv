# M19 — Ke Mana Selanjutnya?

## Meta
- id `m19` · file `site/modul/19-lanjutan.html` · Bab 4 (penutup) · 20 menit · prasyarat m14
- Core: `encoder.js` (untuk contoh), `bits.js`. UI: tabs, stepper, svg, flipcard, quiz.
- Sifat modul: pengenalan konsep lanjutan. Visual tetap interaktif tetapi lebih ringan; jangan mengklaim simulator mendukung fitur ini.

## Tujuan belajar
1. Mengenali ekstensi RISC-V lain (C, F/D, A, V) dan gunanya.
2. Menjelaskan mode privilege M/S/U dan alur trap.
3. Menjelaskan ide virtual memory (alamat virtual → fisik).
4. Mengetahui alat & bacaan untuk melanjutkan belajar.

## S1 — Ekstensi C: kode lebih padat
- *Visual*: program P02 ditampilkan sebagai pita byte 4-byte per instruksi; toggle "Bayangkan dengan C" → beberapa instruksi umum (li kecil, addi, mv, j) menjadi balok 2-byte (ditandai "contoh ilustratif"), pita memendek. Teks: ekstensi C biasanya mengurangi ukuran kode 25–30%; bit [1:0] ≠ 11 menandai instruksi 16-bit (kaitkan dengan error `not-32bit` M07).

## S2 — F/D, A, V dalam satu kartu masing-masing
- F/D: 32 register floating point terpisah (f0–f31), contoh `fadd.s`.
- A: operasi atomik untuk multicore (`amoadd.w`, `lr.w`/`sc.w`), animasi dua core berebut satu alamat.
- V: vektor — animasi satu instruksi `vadd.vv` menjumlah 8 pasang elemen sekaligus vs 8 instruksi skalar; sebut "vector-length agnostic".

## S3 — Mode privilege & trap
- *Visual*: tiga lapisan cincin: User (aplikasi), Supervisor (OS), Machine (firmware). Stepper alur trap 6 langkah: program user menjalankan `ecall` → hardware menyimpan PC ke `mepc` dan sebab ke `mcause` → lompat ke `mtvec` → handler (mode M) melayani → `mret` → kembali ke user di `mepc` + 4 (handler menambahkan 4 agar tidak mengulang ecall).
- Kaitkan: "ecall di simulator kita dilayani langsung oleh simulator, menyerupai handler ini."

## S4 — Virtual memory (pengantar)
- *Visual*: dua program dengan alamat virtual sama (0x00400000) dipetakan ke halaman fisik berbeda lewat tabel halaman kecil (8 entri, halaman 4 KiB). Klik alamat virtual → dipecah VPN | offset (12 bit) → tabel → PPN | offset → alamat fisik. Entri tidak valid → "page fault".
- Sebut TLB sebagai cache untuk terjemahan (kaitkan M17).

## S5 — Peta jalan belajar
- Kartu: Alat (RARS, Ripes — visual pipeline, Venus, Spike, QEMU, toolchain GCC/LLVM), Hardware (core open-source PicoRV32, VexRiscv, Ibex di FPGA; Rocket, BOOM, CVA6 untuk arsitektur lebih lanjut), Bacaan (04-referensi §14). Tanpa harga/produk komersial.
- Tombol "Lihat progresmu" → beranda (peta belajar) dan sertifikat penyelesaian sederhana (kartu bisa dicetak berisi daftar modul selesai; nama diketik pengguna — opsional, disimpan lokal saja).

## Kuis akhir
1. (mcq) Instruksi 16-bit RISC-V berasal dari ekstensi **C ✔** / V / M.
2. (mcq) Setelah trap, alamat instruksi penyebab disimpan di **mepc ✔** / mtvec / ra.
3. (mcq) `mret` digunakan untuk **kembali dari handler trap ✔** / memanggil OS.
4. (mcq) Ekstensi untuk operasi atomik: **A ✔** / F.
5. (mcq) Dengan halaman 4 KiB, offset halaman = **12 bit ✔** / 4 bit / 20 bit.
6. (mcq) Vektor (V) mempercepat dengan **memproses banyak elemen per instruksi ✔** / menaikkan clock.

## Ringkasan visual
C · F/D · A · V · U/S/M + trap · VA → PA · peta jalan.

## Miskonsepsi
- "Mode privilege = akun admin." → Mode hardware yang membatasi instruksi & akses.
- "Virtual memory = swap ke disk." → Intinya terjemahan alamat & isolasi; swap hanya salah satu pemanfaatan.

## Kriteria penerimaan
- [ ] Tidak ada klaim bahwa simulator menjalankan fitur M19.
- [ ] Alur trap memakai nama CSR yang benar (mtvec, mepc, mcause, mret).

## Tes E2E wajib
- `m19-trap-stepper` next 6× → `m19-trap-step-title` berisi "mret".
- `m19-vm-addr` pilih 0x00400123 (program A) → `m19-vm-offset` = "0x123".
