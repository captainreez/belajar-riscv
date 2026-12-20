# M13 — Simulator: Misi Praktik

## Meta
- id `m13` · file `site/modul/13-simulator.html` (misi terpandu) + alat penuh `site/lab/simulator.html` (lihat X-halaman-pendukung) · Bab 2 · 45 menit · prasyarat m08–m12
- Core: semua core ISA. UI: `simulator.js` (dipakai di kedua halaman), quiz, narrator. Golden: seluruh `programs.json`.

## Komponen `simulator.js` (spesifikasi lengkap — dibangun sekali, dipakai dua halaman)
**Tata letak desktop (≥ 1024px)**: kiri = editor (55%); kanan = tab [Register | Memori | Listing]; bawah = Konsol + panel "Penjelasan langkah". **Mobile**: tab vertikal [Kode | Register | Memori | Konsol], toolbar lengket di bawah.

**Toolbar**: Rakit (Assemble), ▶ Jalankan, ⏸ Jeda, ▶| Langkah, ◀ Mundur, ⏮ Reset, slider kecepatan (Langkah per detik: 1, 2, 5, 10, 50, Maks), pilih Contoh (12 program golden + judul Indonesia), Bagikan (tautan), toggle ABI/x, toggle Hex/Des.

**Editor**: `code-editor.js` (highlight, nomor baris, klik gutter = breakpoint merah, baris aktif disorot kuning, error bergaris bawah merah). Draf otomatis disimpan di localStorage `rvlab:sim:draft` (try/catch).

**Register**: 32 + PC, nilai berubah berkedip `--f-rd`; klik register → mode tampilan per register (hex/dec/bin). x0 bergembok.

**Memori**: pemilih segmen (.data / stack / alamat bebas), unit byte/word, sorot akses langkah terakhir (baca biru, tulis amber). Stack menampilkan penanda sp.

**Listing**: Alamat | Heks | Sumber | (ekspansi pseudo). Baris aktif sinkron dengan editor.

**Konsol**: output ecall; status akhir ("Program selesai (exit 0) setelah 37 langkah"). Untuk `end-of-text` tampilkan saran memakai `li a7, 10` + `ecall`.

**Penjelasan langkah**: kalimat `explain.js` + badge format instruksi + mini bitrow encoding.

**Perilaku eksekusi**: Run memakai `cpu.run({ chunk })` agar UI tetap responsif; berhenti di breakpoint, error, exit, atau batas 100 000 langkah (tombol "Lanjutkan"). Mundur memakai riwayat (maks 10 000). Mengubah kode setelah Rakit → banner "Kode berubah — rakit ulang".

**Berbagi**: tombol Bagikan membuat URL `lab/simulator.html#src=<base64url(UTF-8)>`; membuka URL itu memuat kode. Jika > 6000 karakter, tampilkan "Program terlalu panjang untuk dibagikan lewat tautan; salin kodenya."

**Keyboard**: F5/Ctrl+Enter jalankan, F10 langkah, Shift+F10 mundur (hanya saat fokus di simulator; tampilkan daftar pintasan di tombol "?").

## Tujuan belajar (modul M13)
1. Menulis, merakit, menjalankan, dan men-debug program di simulator.
2. Memakai breakpoint, step, dan step back untuk menemukan bug.
3. Menyelesaikan 6 misi pemrograman bertahap.

## S1 — Tur 60 detik
- Coach-mark berurutan (stepper overlay, bisa dilewati): editor → Rakit → Langkah → Register berubah → Memori → Konsol → Mundur. Program: P02-sum.

## S2 — Misi (setiap misi = kartu dengan tujuan, kode awal, pemeriksa otomatis, petunjuk bertahap)
Pemeriksa = menjalankan program pengguna lalu memeriksa kondisi (output/register/memori). Petunjuk dibuka satu per satu (3 tingkat), tidak mengurangi skor.
1. **Halo**: cetak "Halo, RISC-V!" (cek output persis; kode awal berisi .data dan `la`, pengguna melengkapi ecall). Referensi P01.
2. **Jumlah genap**: cetak jumlah bilangan genap 2..20 = 110 (cek output "110").
3. **Maksimum array**: lengkapi P03 yang dikosongkan 2 baris → output "42".
4. **Panjang string**: hitung panjang "Arsitektur Komputer" → output "19".
5. **Fungsi kuadrat**: buat fungsi `kuadrat` (a0 → a0×a0) dan panggil untuk 12 → output "144"; pemeriksa juga mengecek sp akhir = 0x7FFFEFFC.
6. **Debug!**: program bubble sort (P06) dengan 1 bug sengaja: `lw t4, 4(t2)` diubah menjadi `lw t4, 8(t2)`; pengguna memperbaiki sampai output "-3,0,1,2,5,5,6,9".
- Misi yang lulus diberi centang dan disimpan di progress (`quiz.missions`).
- Mengetik kode di sini diperbolehkan (ini praktik pemrograman, bukan kuis jawaban).

## S3 — Pola debugging
- Kartu visual 4 kebiasaan: pasang breakpoint di awal loop; amati register yang berubah; gunakan Mundur saat nilai aneh; cek sp sebelum/sesudah fungsi.

## Kuis akhir
1. (mcq) Breakpoint menghentikan eksekusi **sebelum instruksi di baris itu dijalankan ✔** / sesudah.
2. (mcq) Status "end-of-text" berarti **PC melewati instruksi terakhir tanpa ecall exit ✔** / error sintaks.
3. (mcq) Tombol Mundur berguna untuk **melihat keadaan sebelum instruksi terakhir ✔** / menghapus kode.
4. (mcq) Program berhenti di "Batas langkah tercapai" paling mungkin karena **loop tak berujung ✔** / kurang memori.
5. (mcq) Untuk mencetak bilangan di a0 dipakai **a7 = 1 lalu ecall ✔** / a7 = 4.
6. (mcq) Output P12 untuk `li a0, 0xCAFE; li a7, 34; ecall` → **0x0000cafe ✔** / 51966.

## Kriteria penerimaan
- [ ] Ke-12 program golden memberi status, exitCode, output, steps, pc, dan 32 register yang persis (tes E2E menjalankan setidaknya P01, P02, P04, P06, P10, P12 lewat UI; sisanya unit test).
- [ ] UI tetap responsif (input tetap bisa diklik) saat menjalankan loop 100 000 langkah.
- [ ] Bagikan → buka tautan → kode identik.
- [ ] Error E01–E10 tampil dengan baris & pesan yang tepat.

## Tes E2E wajib
- `m13-example` pilih P04 → `m13-assemble` → `m13-run` → `m13-console` = "120".
- Breakpoint di baris `add a0, a0, t0` P02 → run → berhenti; `m13-reg-a0` = "0x00000000"; step → "0x00000001"; `m13-step-back` → "0x00000000".
- Program `main: j main` → run → pesan batas langkah muncul dan tombol tetap responsif.
- Misi 2 dengan solusi benar → `m13-mission-2-status` "Lulus".
