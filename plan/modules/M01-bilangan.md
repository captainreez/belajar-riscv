# M01 — Bilangan & Representasi Data

## Meta
- id `m01` · file `site/modul/01-bilangan.html` · Bab 1 Fondasi Digital · 30 menit · prasyarat m00
- Core: `bits.js`. UI: bitrow, number-input, narrator, quiz, svg. Golden: `numbers.json`.

## Tujuan belajar
1. Mengonversi bilangan antara desimal, biner, dan heksadesimal.
2. Menjelaskan unsigned vs signed (two's complement) dan rentangnya.
3. Mendeteksi carry dan overflow pada penjumlahan.
4. Membedakan sign extension dan zero extension.
5. Menjelaskan byte/halfword/word dan urutan byte little-endian.

## S1 — Bit: saklar kecil
- *Pesan inti*: setiap bit punya bobot 2^n; nilai = jumlah bobot bit yang menyala.
- *Visual*: 8 saklar lampu (bitrow 8-bit, showIndex) dengan bobot 128…1 di bawahnya; di kanan "tumpukan balok" yang tingginya = nilai desimal (balok berwarna per bit aktif, menumpuk).
- *Perilaku*: klik bit → balok bit itu muncul/hilang dengan animasi, total desimal dan heks diperbarui. Mode **Tantangan**: tampil target acak (0–255); pengguna toggle sampai cocok → konfeti kecil (tanpa konfeti saat reduce motion) + "Tepat! 42 = 32 + 8 + 2". Narator: "Bit 5 menyala: tambah 32. Total sekarang 42."
- *Checkpoint*: (bits) Nyalakan bit untuk 0x2A (target 42).

## S2 — Heksadesimal: singkatan 4 bit
- *Pesan inti*: satu digit heks = tepat 4 bit (nibble), jadi 32 bit = 8 digit heks.
- *Visual*: bitrow 32-bit dikelompokkan per 4; di atas tiap nibble tampil digit heksnya; number-input 32-bit (Des/Hex/Bin tersinkron).
- *Perilaku*: hover/fokus nibble → nibble & digit heks disorot bersama; tombol +1, −1, ≪1, ≫1, NOT, Acak. Tabel kecil 0–F ↔ biner yang menyorot baris digit aktif. Narator: "Nibble ke-2 = 1010 = A."
- Contoh preset: 42, 255, 0xDEADBEEF, 0xFFFFFFFF.

## S3 — Bilangan negatif: two's complement
- *Pesan inti*: pola bit yang sama bisa dibaca unsigned atau signed; di two's complement MSB berbobot −2^(n−1).
- *Visual*: **Roda bilangan 4-bit** — lingkaran 16 posisi; cincin luar 0…15 (unsigned), cincin dalam −8…7 (signed), pola bit di tiap posisi. Jarum menunjuk nilai saat ini.
- *Perilaku*: tombol +1/−1 memutar jarum; melewati 15→0 menyorot "wrap unsigned (carry)"; melewati 7→−8 menyorot "overflow signed". Panel "Cara menegasikan": masukkan nilai → animasi 2 langkah: balik semua bit → tambah 1 (contoh 5 = 0101 → 1010 → 1011 = −5). Toggle lebar 4/8 bit (8 bit: rentang −128…127, tanpa roda—pakai garis bilangan).
- Rumus ditampilkan: rentang unsigned 0…2^n−1, signed −2^(n−1)…2^(n−1)−1.
- *Checkpoint*: (mcq) −1 dalam 8 bit = 0xFF ✔ / 0x81 / 0x80 / 0x01.

## S4 — Penjumlahan, carry, overflow
- *Pesan inti*: carry-out menandai luapan unsigned; overflow signed terjadi jika dua operand bertanda sama menghasilkan tanda berbeda.
- *Visual*: penjumlahan bersusun 8-bit (A, B, hasil) dengan baris carry di atas; dua panel tafsiran berdampingan: Unsigned (A+B=…; C=…) dan Signed (A+B=…; V=…).
- *Perilaku*: edit A/B lewat bitrow atau preset dari `numbers.json > add8` (0x7F+0x01, 0xFF+0x01, 0x80+0x80, 0x50+0x50, 0x30+0x20, 0xF0+0xF0, 0x80+0x7F). Tombol "Jumlahkan" → carry merambat kanan→kiri (animasi per kolom). Lampu C dan V menyala sesuai. Narator: "0x7F + 0x01 = 0x80. Unsigned: 127+1=128 benar. Signed: 127+1 = −128 → overflow!"
- Catatan "Di dunia nyata": RISC-V tidak menyimpan flag carry/overflow; dibahas di M04.

## S5 — Sign extension vs zero extension
- *Pesan inti*: memperlebar bilangan signed dilakukan dengan menyalin MSB; unsigned dengan mengisi nol.
- *Visual*: bitrow 12-bit (immediate) di bawahnya bitrow 32-bit; panah animasi menyalin MSB ke bit 31…12.
- *Perilaku*: toggle mode Sign/Zero; edit 12 bit; preset dari `numbers.json > signExtend` (0x800→0xFFFFF800, 0x7FF→0x000007FF, …). Narator: "MSB = 1, jadi 20 bit atas diisi 1: nilai tetap −2048." Tautan "dipakai oleh: addi, lb, lh (sign) · lbu, lhu (zero)".

## S6 — Byte, halfword, word & endianness
- *Pesan inti*: memori beralamat per byte; RISC-V menyimpan word dengan byte paling kecil (LSB) di alamat terendah (little-endian).
- *Visual*: word `0x12345678` sebagai 4 kotak byte berwarna; strip memori alamat 0x1000–0x1003. Toggle "Little-endian (RISC-V) | Big-endian (pembanding)".
- *Perilaku*: tombol "Simpan ke memori" → 4 byte terbang ke alamat sesuai urutan (LE: 78 56 34 12). Preset dari `numbers.json > endian`. Ukuran: tombol Byte/Half/Word menyorot 1/2/4 sel.
- *Checkpoint*: (hotspot) Klik byte yang ada di alamat 0x1000 untuk 0xCAFEBABE (jawab: BE).

## S7 — Karakter juga angka (ASCII)
- *Visual*: grid huruf A–Z, a–z, 0–9, spasi, tanda baca; klik → kode desimal/heks/biner. String "Hi!" disusun sebagai byte 0x48 0x69 0x21 0x00 dengan penanda null terminator.
- *Perilaku*: klik karakter menambah ke string demo (maks 12 karakter), tombol hapus. Narator: "'A' = 65 = 0x41. Huruf kecil = huruf besar + 32."

## Kuis akhir
1. (mcq) 0x2A dalam desimal: 40 / **42 ✔** / 32 / 52 — 2×16 + 10.
2. (bits) Susun 8 bit untuk −2 (target 0xFE).
3. (mcq) Sign-extend 12-bit 0x800 ke 32 bit: 0x00000800 / **0xFFFFF800 ✔** / 0x80000000 / 0xFFFF0800.
4. (mcq) Rentang signed 8-bit: 0…255 / **−128…127 ✔** / −127…127 / −256…255.
5. (mcq) 0x80 + 0x80 (8-bit): **C=1, V=1 ✔** / C=0,V=1 / C=1,V=0 / C=0,V=0 — hasil 0x00; dua negatif menghasilkan nol (positif) → overflow; ada carry keluar.
6. (mcq) Word 0xCAFEBABE disimpan di 0x2000 (little-endian). Byte di 0x2003: **0xCA ✔** / 0xBE / 0xBA / 0xFE.
7. (match) Pasangkan: lb → sign extension; lbu → zero extension; addi immediate → sign extension; 1 digit heks → 4 bit.
8. (mcq) 32 bit = berapa digit heks? 4 / **8 ✔** / 16 / 32.

## Ringkasan visual
Bobot bit 2^n · 1 heks = 4 bit · roda two's complement · C vs V · sign vs zero extension · little-endian.

## Miskonsepsi
- "Bit MSB hanya tanda; sisanya nilai positif (sign-magnitude)." → Two's complement: MSB berbobot −2^(n−1); −1 = semua bit 1.
- "Carry = overflow." → Carry untuk unsigned, overflow untuk signed; bisa terjadi terpisah.
- "Little-endian membalik urutan bit." → Yang dibalik urutan **byte**, bukan bit di dalam byte.

## Kriteria penerimaan
- [ ] Semua konversi memakai `bits.js` dan lulus `numbers.json` (conversions, twos8, signExtend, add8, endian).
- [ ] Roda bilangan menandai wrap unsigned dan overflow signed di titik yang benar.
- [ ] Number-input menolak masukan tidak valid dengan pesan ramah, tanpa error console.

## Tes E2E wajib
- `m01-bits-8` klik bit 5, 3, 1 → `m01-bits-dec` = "42".
- `m01-num-input` ketik "0xFF" → `m01-num-bin` berisi "1111 1111".
- `m01-add-preset-0x7F` → klik `m01-add-run` → `m01-flag-v` aktif (`aria-pressed`/`data-on="1"`), `m01-flag-c` tidak.
- `m01-endian-store` → sel `m01-mem-0x1000` berisi "78".
