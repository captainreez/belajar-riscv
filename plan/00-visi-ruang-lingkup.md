# 00 — Visi & Ruang Lingkup

## Visi
"Arsitektur komputer yang bisa **dilihat dan disentuh**." Mahasiswa memahami cara CPU bekerja — dari bit hingga pipeline — dengan memanipulasi visual langsung, memprediksi hasil, lalu melihat penjelasan. Situs ini adalah "lab virtual", bukan buku teks yang dipindah ke web.

## Persona utama
**Raka, 19 tahun, mahasiswa semester 3 Teknik Elektro/Informatika.** Sudah pernah coding C/Python dasar, baru mulai mata kuliah Organisasi & Arsitektur Komputer. Belajar lewat laptop dan HP. Mudah bosan dengan teks panjang, cepat paham jika melihat sesuatu bergerak. Ingin bisa: membaca/menulis assembly RISC-V, mengerti datapath & pipeline untuk ujian, dan memakai simulator untuk tugas.

Persona sekunder: **dosen/asisten** yang memakai visual di kelas (proyektor) → visual harus jelas di layar lebar, kontrol mudah, dan bisa di-link langsung ke section (`#s3`).

## Prinsip pedagogi
1. **Lihat → Coba → Cek**: setiap section = visual + interaksi + umpan balik.
2. **Prediksi dulu**: sering minta tebakan sebelum animasi berjalan (tipe kuis `predict`).
3. **Narasi langsung**: setiap aksi memunculkan kalimat penjelasan di panel narator (apa yang berubah dan mengapa).
4. **Satu ide per layar**: kompleksitas dibangun bertahap; detail tambahan disembunyikan di "Lihat lebih dalam".
5. **Konsistensi visual**: warna field instruksi, warna tahap pipeline, dan warna sinyal sama di semua modul — menjadi "bahasa visual" situs.
6. **Tanpa mengetik untuk menjawab**: kuis dijawab dengan klik/seret/toggle; penjelasan lengkap selalu ditampilkan.
7. **Bermakna, bukan dekoratif**: animasi hanya jika menjelaskan aliran/kausalitas.

## Hasil belajar (seluruh situs)
Setelah menyelesaikan situs, mahasiswa mampu:
- Mengonversi bilangan bin/des/heks, two's complement, sign/zero extension, mendeteksi overflow.
- Menjelaskan gerbang logika, adder, mux, flip-flop, register, clock, dan ALU.
- Menjelaskan ISA, register & konvensi ABI RISC-V.
- Meng-encode/decode instruksi RV32I/M ke/dari 32 bit pada enam format.
- Menulis program assembly RISC-V dengan percabangan, loop, array, fungsi, dan stack; menjalankannya di simulator.
- Menelusuri aliran data di datapath single-cycle dan menyebutkan sinyal kontrol untuk tiap instruksi.
- Menggambar diagram pipeline 5 tahap, mengidentifikasi hazard, menghitung siklus dengan/tanpa forwarding.
- Menghitung hit/miss cache untuk berbagai konfigurasi, AMAT, CPU time, dan hukum Amdahl.

## Cakupan
**Masuk:** RV32I (40 instruksi, `fence` sebagai NOP), ekstensi M, pseudo-instruksi umum, assembler dua-pass dialek sendiri (kompatibel gaya RARS), simulator dengan ecall gaya RARS, datapath single-cycle, pipeline 5 tahap (model Harris & Harris: branch diputuskan di EX), prediksi cabang 1-bit/2-bit, cache (direct-mapped, set-associative, fully-associative; LRU/FIFO; write-back/write-through), metrik performa.

**Tidak masuk (hanya diperkenalkan di M19):** floating point (F/D), atomik (A), compressed (C), vektor (V), CSR & privileged mode, interupsi, virtual memory, multicore, out-of-order.

## Kriteria sukses terukur
- 100% tes golden lulus (encoding, program, pipeline, cache, predictor, kontrol).
- Lighthouse (mode desktop) per halaman: Performance ≥ 90, Accessibility ≥ 95, Best Practices ≥ 95, SEO ≥ 90.
- 0 pelanggaran axe kategori serious/critical.
- Tidak ada scroll horizontal pada lebar 360 px (kecuali di dalam kontainer diagram yang memang bisa di-pan).
- Setiap modul: ≥ 4 section interaktif, ≥ 1 kuis checkpoint, kuis akhir 6–8 soal, ringkasan visual, kartu miskonsepsi.
- Waktu interaksi → respons visual < 100 ms.
