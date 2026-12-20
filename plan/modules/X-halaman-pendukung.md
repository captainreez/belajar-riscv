# X — Halaman Pendukung

## 1. Beranda `site/index.html` (`pages/home.js`)
- **Hero**: judul NAMA_SITUS, TAGLINE, ilustrasi SVG animasi halus: chip bergaya dengan denyut cahaya berjalan IF→ID→EX→MEM→WB (berulang 4 dtk; statis saat reduce motion). Tombol: "Mulai dari Modul 0" atau "Lanjutkan: M07 · Format Instruksi" (jika ada progres, ambil modul belum selesai berikutnya dari `lastVisited`), dan "Buka Simulator".
- **Cara belajar**: 3 langkah ikon Lihat → Coba → Cek.
- **Peta belajar (metro map)**: SVG dengan 4 jalur berwarna bab (`--ch1…--ch4`) + stasiun awal M00 dan akhir M19. Stasiun = modul (lingkaran): kosong (belum), setengah (sebagian section dilihat), penuh (selesai), cincin berdenyut (berikutnya). Hover/fokus → kartu: judul, menit, 3 tujuan, status. Klik → buka modul. Mobile < 768px: daftar vertikal per bab dengan indikator sama.
- **Progres**: cincin persentase modul selesai, jumlah kuis lulus, lencana: Bit Master (M01), Perakit (M12), Debugger (misi M13 semua), Pipeline Pro (M16), Raja Cache (M17), Lulus (semua). Tombol "Ekspor/Impor progres" (JSON) & "Reset progres" (dengan dialog konfirmasi buatan sendiri, bukan `confirm()`).
- **Alat**: kartu Simulator, Lab Encoder/Decoder (link `modul/07-format.html#s4`), Kartu Referensi, Glosarium.
- Data dari `data/modules.js`.

## 2. Lab Simulator `site/lab/simulator.html` (`pages/lab-simulator.js`)
- Halaman layar penuh: header ringkas + `mountSimulator(el, { source })` (spesifikasi di M13). Tidak ada hero/kuis. Membaca `#src=` dari URL; default P02.
- Bukan halaman modul → kontrak modul tidak berlaku, tetapi smoke test berlaku.

## 3. Kartu Referensi `site/referensi/kartu-rv32i.html`
- Filter chip format (R/I/S/B/U/J) & kategori; toggle "Tampilkan pseudo"; kotak cari (mnemonic/deskripsi).
- Grid kartu instruksi (48 + pseudo): mnemonic, badge format, sintaks, semantik satu baris, pita field mini berwarna.
- Klik → laci detail: bitrow berfield dengan nilai opcode/funct, contoh + heks (dari encoder), "Coba di simulator" (link `../lab/simulator.html#src=…` berisi contoh 3–5 baris yang berakhir dengan exit).
- Tabel register ABI & tabel ecall di bagian bawah.
- Tombol "Cetak" → `print.css` 2 halaman A4.

## 4. Glosarium `site/referensi/glosarium.html`
- Indeks huruf, kotak cari, kartu istilah (istilah, Inggris, definisi ≤ 40 kata, "Dipelajari di" tautan modul, "Lihat juga"). Anchor `#id` untuk tautan dari tooltip.

## 5. Tentang `site/tentang.html`
- Tujuan, cara memakai (navigasi, pintasan keyboard, pengaturan tema & gerak), teknologi (HTML/CSS/JS murni, tanpa pelacak), sumber rujukan (04-referensi §14), cara melapor masalah (link Issues repo), lisensi, versi. Catatan jujur: "Konten disusun dengan bantuan AI dan diverifikasi dengan tes otomatis terhadap data acuan yang dicek silang dengan LLVM dan emulator Unicorn."

## 6. 404 `site/404.html`
- Tema: "PC menunjuk alamat yang tidak ada" — animasi kecil trap `pc-out-of-range`, tombol kembali ke beranda.
- **Pengecualian path**: GitHub Pages menyajikan 404.html untuk path sedalam apa pun, jadi halaman ini memakai `<base href="/GITHUB_REPO/">` (isi dari konfigurasi) dan link relatif terhadap base itu. `check-static` mengecualikan file ini dari aturan path relatif tetapi memastikan `<base>` ada.

## 7. Galeri komponen `site/dev/komponen.html`
- Semua komponen UI dari 03 §B dalam keadaan default/fokus/error/disabled + tema gelap. `noindex`, tidak ditautkan dari nav. Dipakai di Fase 1 untuk screenshot QA.

## 8. Header & footer (shell)
- Header: logo + nama situs (ke beranda), menu "Modul" (dropdown per bab, status centang), link Simulator, Referensi, tombol tema (ikon matahari/bulan, siklus auto→terang→gelap), tombol "Kurangi animasi". Mobile: tombol menu → panel geser.
- Banner "Beta" (dapat ditutup) sampai Fase 9.
- Footer: © tahun, lisensi, link repo GitHub, "Tentang", versi.

## Tes E2E wajib
- Beranda: jumlah stasiun `[data-testid^="home-station-"]` = 20; klik stasiun m07 → URL berakhir `modul/07-format.html`.
- Setelah menyelesaikan kuis akhir M01 (≥ 70%) dan melihat semua section, stasiun m01 berstatus selesai.
- Kartu referensi: filter "B" → 6 kartu; klik `addi` → laci berisi "0x" dan link simulator berisi `#src=`.
- Glosarium: cari "pipeline" → kartu `glos-pipeline` terlihat.
- Lab simulator dengan `#src=` contoh → editor berisi kode itu.
- 404: buka `modul/tidak-ada.html` → status 404 dan tombol kembali menuju beranda.
