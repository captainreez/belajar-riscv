# M00 — Dari Kode ke Transistor

## Meta
- id `m00` · file `site/modul/00-pengantar.html` · Bab 0 Pengantar · 20 menit · prasyarat: –
- Core: `encoder.js` (untuk menampilkan machine code nyata), `logic.js`. UI: stepper, narrator, tabs, svg, quiz, flipcard.

## Tujuan belajar
1. Menyebutkan lapisan abstraksi dari program hingga transistor.
2. Menjelaskan konsep *stored-program*: instruksi dan data sama-sama tersimpan di memori.
3. Menjelaskan siklus *fetch–decode–execute* dan peran PC.
4. Menjelaskan ISA sebagai "kontrak" antara perangkat lunak dan perangkat keras.

## S1 — Satu baris kode, tujuh lapisan
- *Pesan inti*: satu baris C dieksekusi melalui banyak lapisan; tiap lapisan menyembunyikan detail lapisan di bawahnya.
- *Teks*: Komputer memahami `c = a + b;` bukan secara langsung. Program diterjemahkan turun lapis demi lapis sampai menjadi sinyal listrik.
- *Visual*: "Menara Abstraksi" — 7 kartu bertumpuk vertikal: Aplikasi/C → Assembly RISC-V → Machine code → Mikroarsitektur → Rangkaian logika → Gerbang → Transistor. Panel kanan menampilkan isi lapisan terpilih:
  - C: `c = a + b;`
  - Assembly: `lw t0, 0(s0)` / `lw t1, 4(s0)` / `add t2, t0, t1` / `sw t2, 8(s0)` (asumsi a, b, c ada di 0(s0), 4(s0), 8(s0)).
  - Machine code: 4 word heks dihasilkan **oleh encoder.js** dari 4 baris di atas (`add t2, t0, t1` = `0x006283B3`), ditampilkan dengan pita warna field.
  - Mikroarsitektur: thumbnail datapath (sederhana) dengan ALU menyala.
  - Logika: adder 32-bit sebagai rantai kotak full adder.
  - Gerbang: diagram full adder (XOR, AND, OR).
  - Transistor: inverter CMOS sebagai dua saklar (pMOS atas, nMOS bawah); toggle input 0/1 → saklar mana yang tertutup, output menyala/padam.
- "Benang emas": simbol `+` dari C disorot amber dan jejaknya diikuti di tiap lapisan (`add`, field funct3/funct7 add, ALU, adder, XOR/AND, transistor).
- *Perilaku*: klik kartu/↑↓ → pindah lapisan dengan transisi zoom; tombol "Turun satu lapis ▼" / "Naik ▲". Narator: "Di lapisan assembly, `+` menjadi instruksi `add` yang memakai register t0 dan t1."
- *Checkpoint*: (order) Urutkan lapisan dari paling abstrak ke paling konkret.

## S2 — Komputer = CPU + Memori + I/O
- *Pesan inti*: instruksi dan data tinggal di memori yang sama; CPU mengambilnya lewat bus.
- *Visual*: diagram blok CPU (berisi PC, register, ALU, Control), Memori (12 sel beralamat), I/O (layar, keyboard), bus di antaranya. Sel memori berisi campuran instruksi (warna field) dan data (abu).
- *Perilaku*: toggle "Tampilkan sebagai: Instruksi | Angka" → sel yang sama ditafsirkan berbeda (0x006283B3 sebagai `add t2, t0, t1` atau sebagai bilangan 6.456.243). Klik komponen → tooltip fungsi. Narator: "Memori tidak tahu mana instruksi mana data — semuanya hanya bit. Yang menentukan adalah cara CPU membacanya."

## S3 — Siklus fetch–decode–execute
- *Pesan inti*: CPU mengulang: ambil instruksi di alamat PC, terjemahkan, kerjakan, perbarui PC.
- *Visual*: lingkaran 4 langkah (Fetch → Decode → Execute → Update PC) di samping mini-CPU dengan program 3 instruksi: `addi t0, zero, 5`, `addi t1, zero, 7`, `add t2, t0, t1`.
- *Perilaku*: stepper 12 langkah (3 instruksi × 4 fase). Fase aktif menyala; token instruksi bergerak memori → IR; register berubah saat Execute; PC +4. Narator per langkah ("Fetch: ambil word di alamat PC = 0x00400000.").
- *Checkpoint*: (predict) "Setelah instruksi ketiga, berapa nilai t2?" → 12.

## S4 — ISA: kontrak antara software dan hardware
- *Pesan inti*: ISA menetapkan *apa* yang dilakukan instruksi; mikroarsitektur menentukan *bagaimana* dan *seberapa cepat*.
- *Visual*: program yang sama dijalankan di dua "chip": Chip A (sederhana, 1 instruksi/5 tik) dan Chip B (pipeline, ~1 instruksi/tik). Program: 5 instruksi `addi` independen (tanpa hazard). Tombol "Balap!" → dua progress bar; hasil register akhir identik, waktu berbeda.
- *Perilaku*: setelah selesai muncul tabel "Hasil sama? ✔ | Waktu: 25 vs 9 tik". Narator menekankan kontrak.

## S5 — Peta perjalananmu
- *Visual*: miniatur peta belajar (4 jalur bab) dengan tombol menuju modul pertama tiap bab; menandai bahwa simulator ada di M13.

## Kuis akhir
1. (mcq) Lapisan yang menjadi kontrak antara software dan hardware adalah… A. Mikroarsitektur B. **ISA ✔** C. Transistor D. Sistem operasi — *ISA mendefinisikan instruksi, register, dan perilakunya; banyak mikroarsitektur bisa mewujudkan ISA yang sama.*
2. (mcq) Pada konsep stored-program, instruksi disimpan… A. di ALU B. **di memori, bersama data ✔** C. di register PC D. di hard disk saja — *Instruksi dan data berbagi memori; CPU mengambil instruksi dari alamat PC.*
3. (order) Urutkan: Fetch, Decode, Execute, Update PC.
4. (mcq) Isi register PC adalah… A. hasil ALU terakhir B. **alamat instruksi yang sedang/akan diambil ✔** C. jumlah instruksi D. data dari memori — *PC menunjuk instruksi; setelah instruksi biasa, PC bertambah 4.*
5. (mcq) Word `0x006283B3` di memori adalah… A. pasti instruksi B. pasti angka C. **bisa keduanya, tergantung cara CPU membacanya ✔** — *Memori hanya menyimpan bit.*
6. (mcq) Dua chip dengan ISA sama menjalankan program yang sama. Pernyataan benar: A. hasil berbeda B. **hasil sama, waktu bisa berbeda ✔** C. waktu pasti sama — *Itulah gunanya kontrak ISA.*

## Ringkasan visual
Tangga 7 lapisan · Diagram CPU–Memori–I/O · Lingkaran fetch-decode-execute · "ISA = kontrak".

## Miskonsepsi
- "CPU langsung mengerti bahasa C." → CPU hanya mengeksekusi machine code; compiler & assembler yang menerjemahkan.
- "Instruksi disimpan di tempat khusus terpisah dari data." → Pada stored-program keduanya di memori (cache bisa memisahkan, tapi memori utamanya sama).
- "Prosesor lebih cepat pasti punya instruksi berbeda." → Kecepatan bisa berasal dari mikroarsitektur, bukan ISA.

## Kriteria penerimaan
- [ ] Machine code di S1 berasal dari `encoder.js` (bukan di-hardcode) dan sama dengan `0x006283B3` untuk `add t2, t0, t1`.
- [ ] Benang emas `+` terlihat di setiap lapisan.
- [ ] Stepper S3 menghasilkan t2 = 12 dan PC akhir `0x0040000C`.
- [ ] Balapan S4 menampilkan hasil identik.

## Tes E2E wajib
- `m00-layer-next` diklik 6× → lapisan "Transistor" aktif (`m00-layer-title` berisi "Transistor").
- `m00-cycle-stepper` → klik next 12× → `m00-reg-t2` berisi "12".
- `m00-race-start` → setelah selesai `m00-race-same` terlihat.
