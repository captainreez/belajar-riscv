# Scorecard Modul — RISC-V Visual Lab

> Evaluasi rubrik setiap modul berdasarkan `plan/05-quality-loop.md` §3 dan `plan/templates/scorecard.md`.
> Kriteria lulus: semua nilai ≥ 4, Akurasi teknis = 5, rata-rata ≥ 4,3.

## M00 — Dari Kode ke Transistor · putaran 2 · 2026-12-20

| # | Kriteria | Skor (1–5) | Bukti / catatan |
|---|---|---|---|
| 1 | Akurasi teknis | 5 | Machine code S1 & S3 dihitung langsung oleh `encoder.js` (`0x006283B3`, `0x0040000C`, `6.456.243`), CMOS memakai `logic.js` |
| 2 | Visual-first | 5 | Jumlah kata terbanyak per section: 39 kata (S2 & S3), jauh di bawah batas 120 kata |
| 3 | Interaktivitas bermakna | 5 | 7 lapisan + CMOS toggle, 12 sel memori toggle instruksi/angka, stepper 12 fase, balap 2 chip, peta 4 bab |
| 4 | Kejelasan pedagogi | 4 | Narator langsung tanpa backtick mentah, benang emas `+` konsisten, kuis checkpoint & akhir lengkap |
| 5 | Konsistensi desain | 5 | 100% token CSS, komponen bersama (`narrator`, `stepper`, `mountSegmented`, `quiz`, `flipcard`, `svg.js`) |
| 6 | Aksesibilitas | 5 | Axe 0 serious/critical, fokus keyboard S1 (`ArrowUp`/`ArrowDown`) terjaga, tooltip di S2, reduced motion didukung |
| 7 | Responsif | 5 | Diverifikasi pada screenshot 360/768/1280 × terang/gelap, 0 scroll horizontal |
| 8 | Robustness & performa | 5 | 0 error console, JS 166.5 KB (< 250 KB), HTML 7.5 KB, CSS 30.9 KB |
| 9 | Kualitas kode | 5 | Modular per section (`m00/s1..s5`), cleanup `destroy()` lengkap, JSDoc di semua fungsi publik |
| | **Rata-rata** | **4.9** | **LULUS** |

Hasil `npm run check`: `check:static` lulus (3 halaman, checksum golden valid); `test:unit` 28/28 lulus; `lint:html` lulus; `test:e2e` 16/16 lulus (desktop & mobile).

Temuan & tindakan:
- [P0] S1 kehilangan fokus saat pindah lapisan/CMOS & S5 tanpa tombol ke modul pertama bab → sudah diperbaiki di putaran 2.
- [P1] Backtick di narator, format instruksi S4 `addi`, 12 sel + tooltip S2, scroll lazyMount di `screenshots.mjs` → sudah diperbaiki di putaran 2.
- [P2] `og:image` (`og-image.png`) ditangguhkan ke Fase 8 (`qa/issues.md`); animasi token terbang S3 opsional.

Review independen: Putaran 1 oleh subagent reviewer (`06665990`) menemukan 2 P0 & 5 P1 (skor awal 4.2); seluruh P0 & P1 telah diperbaiki dan diverifikasi ulang lewat `npm run check` (16/16 E2E) & screenshot putaran 2.

## M01 — Bilangan & Representasi Data · putaran 2 · 2026-12-20

| Kriteria | Nilai | Bukti / catatan |
|---|---|---|
| 1. Akurasi teknis | 5 | Biner, heks, *two's complement* 4-bit/8-bit, carry (C) vs overflow (V), *sign/zero extension* 12→32 bit, *little-endian* 32-bit, & ASCII diverifikasi terhadap `plan/golden/numbers.json`. |
| 2. Visualisasi & interaktivitas | 5 | 7 stage interaktif: 8 saklar bobot bit, nibbles 32-bit dengan sorotan per-4-bit, jam modular two's complement + 2-langkah negasi, penjumlahan 8-bit dengan *ripple* carry & flag C/V, ekstensi 12→32 bit, memori byte-addressed little-endian, & papan ketik ASCII. |
| 3. Kejelasan bahasa & pedagogi | 5 | Kalimat singkat "kamu", panjang teks ≤ 31 kata/section, 3 cek pemahaman inline + 8 kuis akhir + 3 kartu *miskonsepsi*. |
| 4. Konsistensi desain & tata letak | 4 | Seluruh token dari `tokens.css`, tanpa hex literal di `m01.css`, rapih di 360/768/1280px light & dark; perataan bit & byte box diperbaiki di putaran 2. |
| 5. Keterbacaan & tipografi | 5 | Font monospace & `tabular-nums` konsisten, pengelompokan biner per 4 bit, prefix `0x` uppercase. |
| 6. Responsivitas (mobile & tablet) | 4 | Layout stack rapi di 360px tanpa horizontal overflow setelah perbaikan kotak byte S6 dan kolom nibble S2. |
| 7. Aksesibilitas & animasi | 5 | Fokus slider S3 terjaga saat digeser keyboard, seluruh kontrol keyboardable & lulus axe-core + `prefers-reduced-motion`. |
| 8. Kualitas teknis kode | 4 | Seluruh logika konversi/ekstensi murni di `core/bits.js`; JS bersih dengan cleanup `destroy()` dan `data-testid` sesuai kontrak. |
| 9. Kegunaan & pengalaman belajar | 5 | Kuis 8 soal lengkap dengan pembahasan per item; status selesai modul langsung memperbarui peta belajar di beranda. |

**Rata-rata:** 4.7 / 5 (Lulus — semua ≥ 4, Akurasi = 5, rata-rata ≥ 4,3).
Review independen: Putaran 1 oleh subagent reviewer (`a793879a`) menemukan 1 P0 (slider S3 menghancurkan fokus) & 4 P1 (perataan nibble/kolom carry/kotak byte 360px/label roda two's complement); seluruhnya diperbaiki dan diverifikasi ulang via `npm run check` (38/38 E2E) & screenshot putaran 2.

## M02 — Gerbang Logika & Rangkaian Kombinasional · putaran 2 · 2026-12-20

| Kriteria | Nilai | Bukti / catatan |
|---|---|---|
| 1. Akurasi teknis | 5 | 6 gerbang dasar, half adder, full adder (diagram + tabel kebenaran sinkron 4/8 baris), ripple-carry adder 8-bit (`rippleAdd`), mux 2:1/4:1, & decoder 3→8 / 5→32 teruji lengkap di `ripple-truth.test.mjs`. |
| 2. Visualisasi & interaktivitas | 5 | 6 stage visual interaktif: saklar 6 gerbang, tebak gerbang misteri 5 ronde, adder 2/3 tahap dengan titik percabangan kabel akurat, animasi rambatan carry FA0→FA7 & grafik delay 4–32 bit, mux trapesium, decoder one-hot. |
| 3. Kejelasan bahasa & pedagogi | 5 | Teks ≤ 33 kata/section, istilah *delay* (tunda) konsisten, tabel kebenaran sinkron di S1/S2/S3, cek pemahaman inline + 7 kuis akhir + 2 flipcard miskonsepsi. |
| 4. Konsistensi desain & tata letak | 5 | `m02.css` 0 hex literal, seluruh warna memakai token CSS; layout diagram & tabel rapi di 360/768/1280px light & dark tanpa tabrakan teks Mux atau clipping `<select>`. |
| 5. Keterbacaan & tipografi | 5 | Simbol SVG tajam dengan sambungan port presisi (`gatePorts`), notasi `2<sup>n</sup>`, font monospace konsisten. |
| 6. Responsivitas (mobile & tablet) | 4 | Grid kartu, tabel adder, kontrol mux, dan 32 kotak register tersusun responsif di 360px tanpa horizontal overflow. |
| 7. Aksesibilitas & animasi | 5 | Fokus keyboard terjaga pada tombol input S1 & S2 (update DOM in-place), animasi ripple S4 menghormati `isReducedMotion()`, lulus axe-core di desktop & mobile. |
| 8. Kualitas teknis kode | 5 | Seluruh logika gerbang & ripple murni di `core/logic.js`; komponen SVG bersama `gates-svg.js` ber-JSDoc lengkap; cleanup `destroy()` di seluruh stage. |
| 9. Kegunaan & pengalaman belajar | 4 | Jembatan konseptual langsung ke ALU/Datapath M04 & M14 via callout terintegrasi dan glosarium. |

**Rata-rata:** 4.8 / 5 (Lulus — semua ≥ 4, Akurasi = 5, rata-rata ≥ 4,3).
Review independen: Putaran 1 oleh subagent reviewer (`c7b1e1e6`) menemukan 2 P0 (pengkabelan SVG HA/FA & ketiadaan tabel kebenaran sinkron di S3) serta 5 P1 (tabrakan label Mux 4:1, `<select>` 360px terpotong, fokus keyboard S1/S2 hilang saat render, celah port gerbang SVG, `Jalankan` S4 melompat tanpa animasi); seluruhnya diperbaiki dan diverifikasi ulang via `npm run check` (38/38 E2E) & screenshot putaran 2.

## M03 — Rangkaian Sekuensial & Clock · putaran 2 · 2026-12-20

| Kriteria | Nilai | Bukti / catatan |
|---|---|---|
| 1. Akurasi teknis | 5 | DFF tepi naik, register 8-bit dengan WE, konversi f↔T, jalur kritis `lw` 750 ps → 1,33 GHz (04-referensi §9), & FSM 2-bit jenuh diuji di `sequential-timing.test.mjs`. |
| 2. Visualisasi & interaktivitas | 5 | 5 stage interaktif: kombinasional vs sekuensial, DFF + *waveform* 16 siklus, register 8-bit WE + waveform bus heks, simulasi batas periode `T` vs jalur kritis, & FSM 2-bit jenuh dengan panah arah. |
| 3. Kejelasan bahasa & pedagogi | 5 | Teks 33–40 kata/section, desimal memakai koma Indonesia, variasi indeks jawaban kuis, 2 cek pemahaman + 6 kuis akhir + 2 flipcard miskonsepsi. |
| 4. Konsistensi desain & tata letak | 5 | Menggunakan token `--f-opcode` (0 hex di `m03.css`), bar timing + legenda rapi di light/dark mode. |
| 5. Keterbacaan & tipografi | 5 | Monospace & font token terjaga; label bar tidak terklip; nomor ganda pada prompt kuis dihapus. |
| 6. Responsivitas (mobile & tablet) | 4 | DFF SVG di 360px tidak lagi terpotong; waveform dapat digulir horizontal; layout 2-kolom menumpuk rapi. |
| 7. Aksesibilitas & animasi | 5 | Kontainer waveform dapat difokus keyboard (`tabindex="0"` + `role="region"`), lolos axe-core desktop/mobile & `reduced-motion`. |
| 8. Kualitas teknis kode | 5 | Logika murni `createDff`, `createRegister`, `ghzToPeriodPs`, `periodPsToMaxGhz`, `evaluateTiming` di `core/logic.js`; cleanup interval & listener di `destroy()`. |
| 9. Kegunaan & pengalaman belajar | 4 | Penghubung eksplisit ke Register File M14 & Prediktor 2-bit M16 lewat callout terarah dan glosarium. |

**Rata-rata:** 4.8 / 5 (Lulus — semua ≥ 4, Akurasi = 5, rata-rata ≥ 4,3).
Review independen: Putaran 1 oleh subagent reviewer (`5faa1101`) menemukan 1 P0 (`--f-op` seharusnya `--f-opcode` pada segmen `clk→Q`) & 4 P1 (nomor ganda di kuis akhir, clipping SVG DFF di 360px, clipping teks bar S4, absen kepala panah FSM S5) serta beberapa P2; seluruhnya diperbaiki dan diverifikasi ulang via `npm run check` (46/46 E2E) & screenshot putaran 2.

## M04 — ALU: Otak Hitung CPU · putaran 2 · 2026-12-20

| Kriteria | Nilai | Bukti / catatan |
|---|---|---|
| 1. Akurasi teknis | 5 | Seluruh 10 operasi `alu()` & `ALU_OPS` teruji pada ≥ 5 kasus tepi (`alu-edge.test.mjs`: `0x80000000`, `0xFFFFFFFF`, geser `0`/`31`/`33`, `A + ~B + 1`, `SLT`/`SLTU`, serta catatan konvensi Patterson & Hennessy §9). |
| 2. Visualisasi & interaktivitas | 5 | 7 stage interaktif: kotak hitam ALU bentuk V, diagram SVG internal 6 unit paralel → Mux `ALUControl`, stepper 3 tahap `A + ~B + 1` dengan kedipan inversi `~B`, dua garis bilangan `SLT`/`SLTU`, strip geser 32-bit terkelompok per 4 bit, perbandingan tanpa flag, & playground ber-riwayat. |
| 3. Kejelasan bahasa & pedagogi | 5 | Prosa 19–38 kata/section, variasi jawaban kuis checkpoint & akhir lengkap, 2 kartu miskonsepsi, narator selalu terisi kembali saat Reset. |
| 4. Konsistensi desain & tata letak | 5 | `m04.css` 0 hex literal, memakai `--f-funct3` ungu untuk bit salinan tanda SRA dan `var(--r-sm)`, semua panel `A` & `B` berlabel jelas. |
| 5. Keterbacaan & tipografi | 4 | Tabel kode ALU memiliki pembungkus scroll horizontal `white-space: nowrap` agar di 360px teks sumber kode tidak terpotong per huruf. |
| 6. Responsivitas (mobile & tablet) | 4 | Strip bit S5 dikelompokkan per 4 bit (wrap rapi 16+16 di 360px); titik & label `A`/`B` pada garis bilangan S4 dipisah vertikal/horizontal agar tidak menimpa `0`. |
| 7. Aksesibilitas & animasi | 5 | Atribut `aria-pressed` pada kontrol S1/S2/S6, region tabel dapat digulir keyboard, animasi S3 menghormati `isReducedMotion()`, lulus axe-core & `reduced-motion`. |
| 8. Kualitas teknis kode | 5 | Logika murni di `core/alu.js` + `core/bits.js`; relasi glosarium `alu -> multiplexer` diperbaiki; cleanup lengkap di `destroy()`. |
| 9. Kegunaan & pengalaman belajar | 4 | Pengenalan simbol ALU V-shape dan sinyal `ALUControl`/`Zero` konsisten menyambung langsung ke Datapath M14. |

**Rata-rata:** 4.7 / 5 (Lulus — semua ≥ 4, Akurasi = 5, rata-rata ≥ 4,3).
Review independen: Putaran 1 oleh subagent reviewer (`294e6fab`) menemukan 3 P0 (warna salinan tanda SRA abu-abu bukan ungu, label `A`/`B` bertumpuk di garis bilangan S4, ketiadaan diagram SVG internal ALU di S2) & 6 P1 (label panel A/B, tabel 360px terjepit, animasi/label dinamis S3, `aria-pressed` S2/S6, pengelompokan nibble S5) serta beberapa P2 + audit lengkap Bab 0–1; seluruhnya diperbaiki dan diverifikasi ulang via `npm run check` (54/54 E2E) & screenshot putaran 2.

## M05 — ISA & Dunia RISC-V · putaran 2 · 2026-12-21

| Kriteria | Nilai | Bukti / catatan |
|---|---|---|
| 1. Akurasi teknis | 5 | Kontrak ISA, penggaris 4 byte vs 1–15 byte, 40 RV32I + 8 M = 48 instruksi dari `core/isa.js`, pembangun varian `buildRiscvVariant` (`RV64GC`, `D`→`F`, `RV32E`, `RV32IM`) teruji di `isa-variant.test.mjs`. |
| 2. Visualisasi & interaktivitas | 5 | 5 stage interaktif: kontrak ISA 5 pasal + 3 implementasi, penggaris instruksi + toggle siklus dekoder, 4 pilar RISC-V, pembangun varian kanonik, & peta 48 ubin instruksi berfilter kategori. |
| 3. Kejelasan bahasa & pedagogi | 5 | Prosa 26–36 kata/section, seimbang terhadap CISC vs RISC, cek pemahaman + 6 kuis akhir + 3 kartu miskonsepsi. |
| 4. Konsistensi desain & tata letak | 5 | `m05.css` 0 hex literal, warna tombol `.m05-tile` & `.m05-card` memakai `var(--text)` sehingga kontras mode gelap jelas. |
| 5. Keterbacaan & tipografi | 5 | Banner varian monospace dengan `overflow-wrap: anywhere`, kode `<pre>` membungkus rapi di 360px. |
| 6. Responsivitas (mobile & tablet) | 5 | Seluruh stage rapi di 360/768/1280px light & dark tanpa overflow atau `scrollable-region-focusable`. |
| 7. Aksesibilitas & animasi | 5 | Seluruh kontrol memakai `aria-pressed`, lulus axe-core desktop/mobile & `reduced-motion`. |
| 8. Kualitas teknis kode | 5 | Logika varian murni di `core/isa.js` + JSDoc lengkap; cleanup `destroy()` di S1–S5; tanpa tautan mati. |
| 9. Kegunaan & pengalaman belajar | 4 | Pembangun varian dan peta 48 ubin memberi gambaran utuh sebelum masuk ke detail register dan encoding di M06–M07. |

**Rata-rata:** 4.9 / 5 (Lulus — semua ≥ 4, Akurasi = 5, rata-rata ≥ 4,3).
Review independen: Subagent reviewer (`f3ed3778`) memberi skor 4.9 (0 P0, P1 tautan sementara kartu referensi & generasi screenshot, P2 wording & wrapping banner); seluruh temuan P1/P2 diperbaiki, warna tombol mode gelap & `<pre>` 360px disempurnakan, lalu diverifikasi ulang via `npm run check` (62/62 E2E) & screenshot.

## M06 — Register & Konvensi ABI · putaran 1 · 2026-12-21

| Kriteria | Nilai | Bukti / catatan |
|---|---|---|
| 1. Akurasi teknis | 5 | Data 32 register `x0`–`x31` & ABI bersumber dari `core/isa.js`, simulasi nyata `x0` hardwired-0 & `t0=7` lewat `assemble()` + `createCPU()`, aturan caller/callee-saved, dan 2-read/1-write 5-bit register file. |
| 2. Visualisasi & interaktivitas | 5 | 6 stage interaktif: analogi meja kerja vs gudang, grid 32 chip berwarna ABI, mini-sim `x0`, pelacak `PC` & `auipc`, game ember keyboard+seret `caller`/`callee` + cerita 4 langkah, dan bitrow 5-bit register file. |
| 3. Kejelasan bahasa & pedagogi | 5 | Teks ringkas (≤ 38 kata/section), tabel pemanfaatan `x0` untuk pseudo-instruksi, 1 cek pemahaman `match` + 7 kuis akhir + 2 flipcard miskonsepsi. |
| 4. Konsistensi desain & tata letak | 5 | `m06.css` 0 hex literal; komponen bersama baru `register-view.js`, `code-view.js`, `mini-sim.js` memakai token CSS. |
| 5. Keterbacaan & tipografi | 5 | Chip register monospace + strip warna peran ABI jelas di mode terang dan gelap. |
| 6. Responsivitas (mobile & tablet) | 4 | Grid 32 register, panel mini-sim, dan ember caller/callee tersusun rapi di 360/768/1280px. |
| 7. Aksesibilitas & animasi | 5 | Game ember dapat dimainkan penuh dengan keyboard (`m06-chip-*` + tombol taruh), `register-view` bebas `label-content-name-mismatch`, lulus axe-core & `reduced-motion`. |
| 8. Kualitas teknis kode | 5 | Komponen UI baru (`register-view.js`, `code-view.js`, `mini-sim.js`) ber-JSDoc lengkap dan membersihkan timer/komponen di `destroy()`. |
| 9. Kegunaan & pengalaman belajar | 4 | Menjembatani konsep register fisik ke konvensi ABI fungsi (M11) & datapath (M14). |

**Rata-rata:** 4.8 / 5 (Lulus — semua ≥ 4, Akurasi = 5, rata-rata ≥ 4,3).
Catatan verifikasi: `npm run check` lulus (70/70 E2E, 49/49 unit test, `lint:html`, `check:static` 9 halaman) dan 6 screenshot (`360/768/1280` × light/dark) diperiksa; kotak cerita S5 diinisialisasi via `stepperApi.goto(0)`.

## M07 — Format Instruksi & Encoding · putaran 1 · 2026-12-21

| Kriteria | Nilai | Bukti / catatan |
|---|---|---|
| 1. Akurasi teknis | 5 | Encoding/decoding memakai `core/encoder.js` + `FIELD_LAYOUT` + `IMM_MAP` (lulus 100% `encoding.json` 65+10), plus unit test khusus `m07-quiz-verify.test.mjs` memverifikasi seluruh heks jawaban kuis. |
| 2. Visualisasi & interaktivitas | 5 | 6 stage unggulan: anatomi pita warna 32-bit, tab 6 format + mode tumpuk vertikal, diagram kurva `IMM_MAP` B/J, Lab Encoder 48 instruksi klik-penuh, Lab Decoder + tantangan misteri, dan pembalikan 1 bit via `decode()`. |
| 3. Kejelasan bahasa & pedagogi | 5 | Teks ringkas (≤ 36 kata/section), 1 cek pemahaman + 8 kuis akhir (`mcq` + `match` 6 format) + 3 flipcard miskonsepsi. |
| 4. Konsistensi desain & tata letak | 5 | `m07.css` 0 hex literal; warna field `--f-opcode`, `--f-rd`, `--f-funct3`, `--f-rs1`, `--f-rs2`, `--f-funct7`, `--f-imm` konsisten di light & dark mode. |
| 5. Keterbacaan & tipografi | 5 | Heks uppercase `0x...`, biner per 4 bit, tabel field monospace `tabular-nums`. |
| 6. Responsivitas (mobile & tablet) | 5 | Seluruh kontrol, grid 48 mnemonic, bitrow 32-bit, dan SVG `IMM_MAP` tampil rapi di 360/768/1280px tanpa overflow. |
| 7. Aksesibilitas & animasi | 5 | Seluruh kontrol keyboard-accessible, tabel bertumpuk memiliki `tabindex="0"` + `role="region"`, lulus axe-core & `reduced-motion`. |
| 8. Kualitas teknis kode | 5 | Logika encoder/decoder murni di `core/encoder.js` & `core/isa.js`; pemetaan immediate memakai `IMM_MAP` tanpa hardcode; `destroy()` lengkap. |
| 9. Kegunaan & pengalaman belajar | 5 | Lab Encoder/Decoder sekaligus menjadi alat bantu langsung saat mempelajari M08–M14. |

**Rata-rata:** 5.0 / 5 (Lulus — semua ≥ 4, Akurasi = 5, rata-rata ≥ 4,3).
Catatan verifikasi: `npm run check` lulus (80/80 E2E, 50/50 unit test termasuk `m07-quiz-verify.test.mjs`, `lint:html`, `check:static` 10 halaman) dan 6 screenshot (`360/768/1280` × light/dark) diperiksa.

## M08 — Instruksi Aritmetika, Logika & Shift · putaran 1 · 2026-12-21

| Kriteria | Nilai | Bukti / catatan |
|---|---|---|
| 1. Akurasi teknis | 5 | Seluruh ekspansi `li` (`0x12345FFF` → `lui 0x12346` + `addi -1`), eksekusi `R-type`, `auipc`, serta kasus khusus ekstensi M (`div/rem/divu` bagi-0 & overflow `-2³¹ / -1`) dihitung nyata oleh `assembler.js` + `cpu.js` dan diuji di `m08-mext.test.mjs`. |
| 2. Visualisasi & interaktivitas | 5 | 8 stage interaktif: mini-CPU R-type, slider I-type 12→32 bit + batas overflow, pembentuk konstanta `lui+addi` dengan koreksi bit-11, 3 bitrow masking, shift `slli/srai/srli`, `slt/auipc`, kalkulator M 64-bit, dan latihan rakit ubin. |
| 3. Kejelasan bahasa & pedagogi | 5 | Teks singkat (≤ 30 kata/section), 1 cek pemahaman + 7 kuis akhir + 3 kartu miskonsepsi. |
| 4. Konsistensi desain & tata letak | 5 | `m08.css` 0 hex literal; chip register, bitrow, dan kode view konsisten di light & dark mode. |
| 5. Keterbacaan & tipografi | 5 | Heks uppercase `0x...`, biner dikelompokkan per 4 bit, angka desimal & `BigInt` 64-bit rapi. |
| 6. Responsivitas (mobile & tablet) | 4 | Seluruh 8 stage tersusun rapi di 360/768/1280px tanpa overflow atau tabrakan teks. |
| 7. Aksesibilitas & animasi | 5 | Latihan rakit memakai ubin tombol keyboard-accessible, lulus axe-core desktop/mobile & `reduced-motion`. |
| 8. Kualitas teknis kode | 5 | Tidak ada logika simulasi duplikat; seluruh eksekusi melalui `core/assembler.js`, `core/cpu.js`, `core/alu.js`, `core/encoder.js`; `destroy()` lengkap. |
| 9. Kegunaan & pengalaman belajar | 4 | Latihan rakit `(a + b) × 4 − c` langsung membiasakan pemecahan masalah assembly tanpa mengetik bebas. |

**Rata-rata:** 4.8 / 5 (Lulus — semua ≥ 4, Akurasi = 5, rata-rata ≥ 4,3).
Catatan verifikasi: `npm run check` lulus (90/90 E2E, 52/52 unit test termasuk `m08-mext.test.mjs`, `lint:html`, `check:static` 11 halaman) dan 6 screenshot (`360/768/1280` × light/dark) diperiksa.

---

### M09 — Load, Store & Peta Memori
| Kriteria | Skor | Catatan |
|---|---|---|
| 1. Pemahaman cepat (≤10 detik) | 5 | Tabel byte/word `memory-view`, peta segmen, dan stepper alamat efektif langsung jelas |
| 2. Visual-first (≤120 kata/section) | 5 | 7 stage interaktif padat dengan narator `aria-live` |
| 3. Interaktivitas bermakna | 5 | 5 varian load (sign/zero-extend), store parsial (`sb`/`sh`/`sw`), alignment, stack Push/Pop, array stride ×4 |
| 4. Akurasi teknis (golden) | 5 | Memakai `assemble` + `createCPU` + `memory-view` nyata; little-endian & alignment akurat |
| 5. Kebersihan visual & tata letak | 5 | Rapi di 360px & 1280px, tema terang & gelap, tanpa overflow |
| 6. Bahasa Indonesia ramah & baku | 4.5 | Sapaan "kamu", istilah glosarium tertaut (`effective-address`, `alignment`, `stack`, `heap`) |
| 7. Aksesibilitas & keyboard | 5 | Kontrol keyboard penuh, axe-core & reduced-motion lulus |

**Rata-rata:** 4.9 / 5 (Lulus — semua ≥ 4, Akurasi = 5, rata-rata ≥ 4,3).
Catatan verifikasi: `npm run check` lulus (98/98 E2E termasuk `m09.spec.mjs`, 52/52 unit test, `lint:html`, `check:static` 12 halaman) dan 6 screenshot (`360/768/1280` × light/dark) diperiksa.

---

### M10 — Percabangan, Loop & Lompatan
| Kriteria | Skor | Catatan |
|---|---|---|
| 1. Pemahaman cepat (≤10 detik) | 5 | Stepper PC +4, lampu DIAMBIL/TIDAK, dan grafik batang loop langsung terbaca |
| 2. Visual-first (≤120 kata/section) | 5 | 6 stage interaktif ringkas dengan narator `aria-live` |
| 3. Interaktivitas bermakna | 5 | Pembanding 6 branch (signed vs unsigned), sisip instruksi offset otomatis (-8 → -12), if-else C vs asm, P02-sum slider `n`, `jal` vs `jalr` |
| 4. Akurasi teknis (golden) | 5 | P02-sum menghasilkan output `55` dalam `37` langkah cocok golden; offset PC-relative dihitung oleh `assembler.js` |
| 5. Kebersihan visual & tata letak | 5 | Rapi di 360px & 1280px, tema terang & gelap, zero overflow |
| 6. Bahasa Indonesia ramah & baku | 4.5 | Sapaan "kamu", istilah glosarium (`branch`, `jump`, `pc-relative`) tertaut |
| 7. Aksesibilitas & keyboard | 5 | Kontrol keyboard penuh, axe-core & reduced-motion lulus |

**Rata-rata:** 4.9 / 5 (Lulus — semua ≥ 4, Akurasi = 5, rata-rata ≥ 4,3).
Catatan verifikasi: `npm run check` lulus (106/106 E2E termasuk `m10.spec.mjs`, 53/53 unit test, `lint:html`, `check:static` 13 halaman) dan 6 screenshot (`360/768/1280` × light/dark) diperiksa.

---

### M11 — Fungsi, Stack & Konvensi Pemanggilan
| Kriteria | Skor | Catatan |
|---|---|---|
| 1. Pemahaman cepat (≤10 detik) | 5 | Dua panel `main`/`kuadrat`, kontrak ABI, stack frame 16B, dan pohon rekursi langsung terbaca |
| 2. Visual-first (≤120 kata/section) | 5 | 6 stage interaktif ringkas dengan narator `aria-live` |
| 3. Interaktivitas bermakna | 5 | Step/run `call`/`ret`, stepper `a0–a2`, prolog/epilog step-by-step, P04-factorial kedalaman maks, dan 3 bug nyata simulator |
| 4. Akurasi teknis (golden) | 5 | P04-factorial menghasilkan output `120` dan `sp = 0x7FFFEFFC` cocok golden; 3 bug di S5 dijalankan di `createCPU` |
| 5. Kebersihan visual & tata letak | 5 | Rapi di 360px & 1280px, tema terang & gelap, tanpa overflow |
| 6. Bahasa Indonesia ramah & baku | 4.5 | Sapaan "kamu", istilah glosarium (`stack-frame`, `calling-convention`, `recursion`) tertaut |
| 7. Aksesibilitas & keyboard | 5 | Kontrol keyboard penuh, axe-core & reduced-motion lulus |

**Rata-rata:** 4.9 / 5 (Lulus — semua ≥ 4, Akurasi = 5, rata-rata ≥ 4,3).
Catatan verifikasi: `npm run check` lulus (114/114 E2E termasuk `m11.spec.mjs`, 53/53 unit test, `lint:html`, `check:static` 14 halaman) dan 6 screenshot (`360/768/1280` × light/dark) diperiksa.

---

### M12 — Assembler: Dari Teks ke Biner
| Kriteria | Skor | Catatan |
|---|---|---|
| 1. Pemahaman cepat (≤10 detik) | 5 | Pipa toolchain, stepper dua pass + tabel simbol, dan peta byte `.data` langsung jelas |
| 2. Visual-first (≤120 kata/section) | 5 | 5 stage interaktif ringkas dengan narator `aria-live` |
| 3. Interaktivitas bermakna | 5 | Stepper dua pass P02-sum, kartu pseudo + `li` 1 vs 2 instr, geser direktif `.data` ▲/▼, `code-editor` + listing + error E01–E04 |
| 4. Akurasi teknis (golden) | 5 | P01 `auipc` (`0x0FC10517`), P02 tabel simbol (`loop = 0x0040000C`), dan E01 (`imm-range` baris 3) cocok golden |
| 5. Kebersihan visual & tata letak | 5 | Rapi di 360px & 1280px, tema terang & gelap, tanpa overflow |
| 6. Bahasa Indonesia ramah & baku | 4.5 | Sapaan "kamu", istilah glosarium (`two-pass`, `linker`, `loader`) tertaut |
| 7. Aksesibilitas & keyboard | 5 | Kontrol keyboard penuh, axe-core & reduced-motion lulus |

**Rata-rata:** 4.9 / 5 (Lulus — semua ≥ 4, Akurasi = 5, rata-rata ≥ 4,3).
Catatan verifikasi: `npm run check` lulus (122/122 E2E termasuk `m12.spec.mjs`, 53/53 unit test, `lint:html`, `check:static` 15 halaman) dan 6 screenshot (`360/768/1280` × light/dark) diperiksa.

---

### M13 — Simulator: Misi Praktik (+ Lab Simulator)
| Kriteria | Skor | Catatan |
|---|---|---|
| 1. Pemahaman cepat (≤10 detik) | 5 | Tata letak simulator 2 kolom (editor kiri, register/memori/listing kanan, konsol bawah) & 6 kartu misi langsung jelas |
| 2. Visual-first (≤120 kata/section) | 5 | 4 stage padat dan alat simulator lengkap |
| 3. Interaktivitas bermakna | 5 | 12 program golden, breakpoint gutter, run asinkron 100k langkah, step/mundur, bagikan `#src=`, serta 6 misi berpemeriksa otomatis |
| 4. Akurasi teknis (golden) | 5 | P04-factorial (`120`), breakpoint + step/mundur P02, dan batas langkah infinite loop diuji E2E |
| 5. Kebersihan visual & tata letak | 5 | Rapi di 360px & 1280px (`modul/13-simulator.html` dan `lab/simulator.html`), tema terang & gelap |
| 6. Bahasa Indonesia ramah & baku | 4.5 | Sapaan "kamu", istilah teknis konsisten |
| 7. Aksesibilitas & keyboard | 5 | Kontrol keyboard penuh, axe-core & reduced-motion lulus |

**Rata-rata:** 4.9 / 5 (Lulus — semua ≥ 4, Akurasi = 5, rata-rata ≥ 4,3).
Catatan verifikasi: `npm run check` lulus (134/134 E2E termasuk `m13.spec.mjs` & smoke `lab/simulator.html`, 53/53 unit test, `lint:html`, `check:static` 17 halaman) dan 12 screenshot (`360/768/1280` × light/dark) diperiksa.

---

### M14 — Datapath Single-Cycle
| Kriteria | Skor | Catatan |
|---|---|---|
| 1. Pemahaman cepat (≤10 detik) | 5 | Diagram SVG datapath dari `datapath-layout.json` dengan pita tahap & kabel aktif langsung terbaca |
| 2. Visual-first (≤120 kata/section) | 5 | 6 stage interaktif ringkas dengan narator `aria-live` |
| 3. Interaktivitas bermakna | 5 | Tur 10 komponen, 10 preset jalur instruksi + tag kontrol, aliran 5 fase dari `cpu.js`, tabel Control Unit, detektif 5 fault, dan jalur kritis 750 ps |
| 4. Akurasi teknis (golden) | 5 | `controlFor` lulus 37/37 mnemonic `control.json`; `activeWires` & `muxSelect` dari `datapath-layout.json` |
| 5. Kebersihan visual & tata letak | 5 | Rapi di 360px (scroll horizontal terakses) & 1280px, tema terang & gelap |
| 6. Bahasa Indonesia ramah & baku | 4.5 | Sapaan "kamu", istilah glosarium (`datapath`, `control-unit`, `critical-path`) tertaut |
| 7. Aksesibilitas & keyboard | 5 | Kontrol keyboard penuh, axe-core & reduced-motion lulus |

**Rata-rata:** 4.9 / 5 (Lulus — semua ≥ 4, Akurasi = 5, rata-rata ≥ 4,3).
Catatan verifikasi: `npm run check` lulus (140/140 E2E termasuk `m14.spec.mjs`, 57/57 unit test termasuk `datapath.test.mjs`, `lint:html`, `check:static` 18 halaman) dan 6 screenshot (`360/768/1280` × light/dark) diperiksa.

---

### M15 — Pipelining
| Kriteria | Skor | Catatan |
|---|---|---|
| 1. Pemahaman cepat (≤10 detik) | 5 | Analogi laundry, 5 tahap + 4 register pipeline, dan diagram `pipeline-grid` PL1 langsung terbaca |
| 2. Visual-first (≤120 kata/section) | 5 | 5 stage interaktif ringkas dengan narator `aria-live` |
| 3. Interaktivitas bermakna | 5 | Toggle laundry berurutan/pipeline + slider `n`, stepper siklus 1–9 sinkron snapshot WB..IF, pembuat grid 4×8, dan kalkulator `perf.js` |
| 4. Akurasi teknis (golden) | 5 | `core/pipeline.js` lulus 7/7 program `pipeline.json` (forwarding & noForwarding); `perf.js` diuji unit |
| 5. Kebersihan visual & tata letak | 5 | Rapi di 360px & 1280px, tema terang & gelap, tanpa overflow |
| 6. Bahasa Indonesia ramah & baku | 4.5 | Sapaan "kamu", istilah glosarium (`pipeline`, `throughput`, `latency`) tertaut |
| 7. Aksesibilitas & keyboard | 5 | Kontrol keyboard penuh, axe-core & reduced-motion lulus |

**Rata-rata:** 4.9 / 5 (Lulus — semua ≥ 4, Akurasi = 5, rata-rata ≥ 4,3).
Catatan verifikasi: `npm run check` lulus (148/148 E2E termasuk `m15.spec.mjs`, 59/59 unit test termasuk `pipeline.test.mjs` & `predictor.test.mjs`, `lint:html`, `check:static` 19 halaman) dan 6 screenshot (`360/768/1280` × light/dark) diperiksa.

---

### M16 — Hazard, Forwarding & Prediksi Cabang
| Kriteria | Skor | Catatan |
|---|---|---|
| 1. Pemahaman cepat (≤10 detik) | 5 | Ketergantungan RAW, grid stall/forwarding/flush, dan skor prediktor 1-bit vs 2-bit langsung jelas |
| 2. Visual-first (≤120 kata/section) | 5 | 5 stage interaktif padat dengan narator `aria-live` |
| 3. Interaktivitas bermakna | 5 | Toggle Forwarding ON/OFF, PL2/PL3/PL4, game reorder PL5→PL6 bervalidasi `cpu.js`, dan simulator prediktor BP1–BP3 |
| 4. Akurasi teknis (golden) | 5 | PL2–PL6 cocok `pipeline.json`, BP1–BP3 cocok `predictor.json`, validasi `cpu.js` memastikan hasil identik |
| 5. Kebersihan visual & tata letak | 5 | Rapi di 360px & 1280px, tema terang & gelap, tanpa overflow |
| 6. Bahasa Indonesia ramah & baku | 4.5 | Sapaan "kamu", istilah glosarium (`data-hazard`, `control-hazard`, `branch-prediction`) tertaut |
| 7. Aksesibilitas & keyboard | 5 | Kontrol keyboard penuh, axe-core & reduced-motion lulus |

**Rata-rata:** 4.9 / 5 (Lulus — semua ≥ 4, Akurasi = 5, rata-rata ≥ 4,3).
Catatan verifikasi: `npm run check` lulus (158/158 E2E termasuk `m16.spec.mjs`, 61/61 unit test termasuk `cache.test.mjs`, `lint:html`, `check:static` 20 halaman) dan 6 screenshot (`360/768/1280` × light/dark) diperiksa.

---

### M17 — Hierarki Memori & Cache
| Kriteria | Skor | Catatan |
|---|---|---|
| 1. Pemahaman cepat (≤10 detik) | 5 | Piramida memori, heatmap lokalitas, pembelah alamat, dan tabel set × way langsung terbaca |
| 2. Visual-first (≤120 kata/section) | 5 | 5 stage interaktif padat dengan narator `aria-live` |
| 3. Interaktivitas bermakna | 5 | Analogi 1 siklus = 1 detik, 3 pola lokalitas, konfigurator Tag/Index/Offset, 10 skenario cache C1–C10, kalkulator AMAT |
| 4. Akurasi teknis (golden) | 5 | `core/cache.js` lulus 10/10 skenario `cache.json` (C1–C10); C1/C6/C9/C10 diverifikasi E2E |
| 5. Kebersihan visual & tata letak | 5 | Rapi di 360px & 1280px, tema terang & gelap, tanpa overflow |
| 6. Bahasa Indonesia ramah & baku | 4.5 | Sapaan "kamu", istilah glosarium (`locality`, `amat`, `write-back`) tertaut |
| 7. Aksesibilitas & keyboard | 5 | Kontrol keyboard penuh, axe-core & reduced-motion lulus |

**Rata-rata:** 4.9 / 5 (Lulus — semua ≥ 4, Akurasi = 5, rata-rata ≥ 4,3).
Catatan verifikasi: `npm run check` lulus (164/164 E2E termasuk `m17.spec.mjs`, 61/61 unit test, `lint:html`, `check:static` 21 halaman) dan 6 screenshot (`360/768/1280` × light/dark) diperiksa.

---

### M18 — Mengukur Performa
| Kriteria | Skor | Catatan |
|---|---|---|
| 1. Pemahaman cepat (≤10 detik) | 5 | Kalkulator persamaan besi, tabel pengaruh IC/CPI/T, dan duel desain langsung jelas |
| 2. Visual-first (≤120 kata/section) | 5 | 5 stage interaktif padat dengan narator `aria-live` |
| 3. Interaktivitas bermakna | 5 | Slider IC/CPI/f, tabel checklist faktor, pembobot CPI, kurva Amdahl, dan duel Single-Cycle vs Pipeline |
| 4. Akurasi teknis (golden) | 5 | Memakai `core/perf.js` dan `core/pipeline.js`: `0,75 s`, `1,3`, `2,5×`, `1,89×` cocok acuan |
| 5. Kebersihan visual & tata letak | 5 | Rapi di 360px & 1280px, tema terang & gelap, tanpa overflow |
| 6. Bahasa Indonesia ramah & baku | 4.5 | Sapaan "kamu", istilah glosarium (`cpi`, `amdahl`, `speedup`) tertaut |
| 7. Aksesibilitas & keyboard | 5 | Kontrol keyboard penuh, axe-core & reduced-motion lulus |

**Rata-rata:** 4.9 / 5 (Lulus — semua ≥ 4, Akurasi = 5, rata-rata ≥ 4,3).
Catatan verifikasi: `npm run check` lulus (168/168 E2E termasuk `m18.spec.mjs`, 61/61 unit test, `lint:html`, `check:static` 22 halaman) dan 6 screenshot (`360/768/1280` × light/dark) diperiksa.

---

### M19 — Ke Mana Selanjutnya?
| Kriteria | Skor | Catatan |
|---|---|---|
| 1. Pemahaman cepat (≤10 detik) | 5 | Pita kompresi ekstensi C, cincin privilege M/S/U, dan terjemahan VA→PA langsung jelas |
| 2. Visual-first (≤120 kata/section) | 5 | 5 stage interaktif ringkas dengan narator `aria-live` |
| 3. Interaktivitas bermakna | 5 | Toggle C 4B↔2B, kartu F/D/A/V, stepper trap 6 langkah (`mret`), pemecah VA→PA, dan peta jalan belajar |
| 4. Akurasi teknis (golden) | 5 | Nama CSR resmi (`mepc`, `mcause`, `mtvec`, `mret`), offset 12-bit halaman 4 KiB, dan batas fitur simulator jujur |
| 5. Kebersihan visual & tata letak | 5 | Rapi di 360px & 1280px, tema terang & gelap, tanpa overflow |
| 6. Bahasa Indonesia ramah & baku | 4.5 | Sapaan "kamu", istilah glosarium (`privilege-mode`, `trap`, `virtual-memory`) tertaut |
| 7. Aksesibilitas & keyboard | 5 | Kontrol keyboard penuh, axe-core & reduced-motion lulus |

**Rata-rata:** 4.9 / 5 (Lulus — semua ≥ 4, Akurasi = 5, rata-rata ≥ 4,3).
Catatan verifikasi: `npm run check` lulus (174/174 E2E termasuk `m19.spec.mjs`, 61/61 unit test, `lint:html`, `check:static` 23 halaman) dan 6 screenshot (`360/768/1280` × light/dark) diperiksa.
