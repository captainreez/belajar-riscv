# M17 — Hierarki Memori & Cache

## Meta
- id `m17` · file `site/modul/17-cache.html` · Bab 4 Memori & Performa · 45 menit · prasyarat m09
- Core: `cache.js`, `perf.js`, `bits.js`. UI: `cache-view.js`, bitrow, controls, stepper, narrator, quiz. Golden: `cache.json`.

## Tujuan belajar
1. Menjelaskan hierarki memori dan alasan adanya cache (lokalitas).
2. Memecah alamat menjadi tag, index, offset.
3. Mensimulasikan hit/miss untuk direct-mapped, set-associative, fully-associative.
4. Membandingkan LRU vs FIFO dan write-back vs write-through.
5. Mengklasifikasikan miss (3C) dan menghitung AMAT.

## S1 — Piramida memori
- *Visual*: piramida (register, L1, L2, L3, DRAM, SSD, HDD) dengan lebar = kapasitas (skala log) dan warna = kecepatan. Toggle "Analogi 1 siklus = 1 detik" → setiap tingkat menampilkan waktu manusiawi (04-referensi §13, beri label "perkiraan").
- *Perilaku*: klik tingkat → kartu: kapasitas khas, latensi orde besaran.

## S2 — Lokalitas
- *Pesan inti*: program cenderung memakai data yang baru dipakai (temporal) dan data di dekatnya (spasial).
- *Visual*: heatmap memori 16×16 sel yang menyala saat diakses oleh dua animasi: (a) loop menjumlah array (sapuan berurutan = spasial), (b) variabel `sum` diakses berulang (temporal). Tombol pola "acak" sebagai pembanding (tidak ada pola).

## S3 — Membelah alamat
- *Visual*: bitrow 32-bit alamat dengan tiga warna berlabel teks: tag `--f-funct7`, index `--f-rs1`, offset `--f-imm` (di modul ini warna tersebut bermakna bagian alamat, bukan field instruksi — tulis legendanya). Slider konfigurasi: ukuran cache (32 B…1 KiB), ukuran blok (4…64 B), ways (1, 2, 4, penuh). Rumus hidup: offset = log2(blok), sets = ukuran/(blok × ways), index = log2(sets), tag = 32 − index − offset.
- *Perilaku*: ketik/pilih alamat (preset 0x00, 0x44, 0x1000) → field terisi; narator: "Blok 16 B → 4 bit offset; 4 set → 2 bit index."
- *Checkpoint*: (mcq) Cache 64 B, blok 16 B, direct-mapped → bit index **2 ✔** / 4 / 6.

## S4 — Simulator cache
- *Visual*: kiri = daftar akses (alamat, R/W); tengah = tabel cache (set × way: V, D, Tag, data blok ringkas, umur LRU); kanan = statistik (akses, hit, miss, hit rate, memReads, memWrites) + log 3C.
- *Perilaku*: stepper per akses dengan animasi: (1) alamat dibelah, (2) index menyorot set, (3) komparator tag per way menyala (cocok hijau / tidak abu), (4) HIT (hijau) atau MISS (merah) → blok diambil dari memori (panah) dan menggantikan korban (berkedip), (5) statistik naik.
- Skenario preset = semua skenario `cache.json` (C1–C10) dengan judul Indonesia: "Direct-mapped dasar", "2-way", "Fully associative", "Sapuan array", "Thrashing DM", "Thrashing 2-way", "LRU", "FIFO", "Write-back", "Write-through". Hasil harus persis golden (hit/miss, set, tag, evictedTag, kind, stats).
- Mode bebas: pengguna menyusun daftar akses dengan tombol (alamat dari pemilih, R/W toggle) — maks 32 akses.

## S5 — Asosiativitas & penggantian
- *Visual*: C5 vs C6 berdampingan (alamat 0x0 dan 0x40 bergantian): direct-mapped 0 hit (semua conflict) vs 2-way 6 hit. C7 vs C8: LRU 2 hit vs FIFO 1 hit — sorot akses ke-6 di mana keputusan korban berbeda.
- Narator menjelaskan mengapa 0x0 dan 0x40 berebut set yang sama pada DM 64 B.

## S6 — Menulis: write-back vs write-through
- *Visual*: C9 vs C10 berdampingan; penghitung tulis ke memori besar-besar (WB: 2, WT: 3) dan bit dirty "D" pada baris cache WB.
- Narator: "Write-back menunda penulisan sampai blok dikeluarkan; write-through langsung menulis setiap kali."

## S7 — 3C & AMAT
- *Visual*: diagram batang miss per jenis (compulsory/capacity/conflict) untuk skenario terpilih (hanya skenario LRU baca). Kalkulator AMAT: slider hit time (1–5), miss rate (0–50%), miss penalty (10–300) → AMAT + grafik pengaruh miss rate.
- Contoh tetap: 1 + 0,05 × 100 = 6 siklus.

## Kuis akhir
1. (mcq) Mengakses `arr[i]` lalu `arr[i+1]` memanfaatkan lokalitas **spasial ✔** / temporal.
2. (mcq) C1: akses ke-5 (0x00) menghasilkan **miss conflict ✔** / hit / miss compulsory.
3. (mcq) Cache 1 KiB, blok 32 B, 2-way → jumlah set **16 ✔** / 32 / 8.
4. (mcq) Menaikkan asosiativitas terutama mengurangi miss **conflict ✔** / compulsory.
5. (mcq) Miss pertama kali pada sebuah blok disebut **compulsory ✔**.
6. (mcq) Write-back menulis ke memori saat **blok dirty dikeluarkan ✔** / setiap store.
7. (mcq) Hit time 1, miss rate 10%, penalty 50 → AMAT **6 ✔** / 5,1 / 51.

## Ringkasan visual
Piramida · lokalitas · tag|index|offset · DM vs set vs FA · LRU/FIFO · WB/WT · 3C · AMAT.

## Miskonsepsi
- "Cache lebih besar selalu menghapus semua miss." → Compulsory tetap ada.
- "Direct-mapped berarti alamat dipetakan langsung ke memori." → Artinya tiap blok punya tepat satu tempat di cache.

## Kriteria penerimaan
- [ ] `cache.js` lulus ke-10 skenario golden.
- [ ] Rumus konfigurasi menolak kombinasi tidak valid (bukan pangkat 2, ways > blok) dengan pesan ramah.
- [ ] Animasi akses tidak melebihi 900 ms/akses pada 1×; bisa diloncati.

## Tes E2E wajib
- Skenario C1 jalankan semua → `m17-hits` = "2", `m17-misses` = "6".
- C6 → `m17-hits` = "6".
- C9 → `m17-memwrites` = "2"; C10 → "3".
- Konfigurasi 64/16/1 → `m17-index-bits` = "2", `m17-offset-bits` = "4", `m17-tag-bits` = "26".
