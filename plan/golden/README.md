# plan/golden — Data Uji Acuan (READ-ONLY)

Semua file JSON di sini adalah **kebenaran**. Tes unit membaca langsung dari folder ini. Jika tes gagal, perbaiki kode — jangan ubah file ini. Integritas diperiksa lewat `CHECKSUMS.sha256` oleh `scripts/check-static.mjs`.

| File | Isi | Dipakai oleh |
|---|---|---|
| `numbers.json` | konversi, two's complement 8-bit, sign/zero extension, penjumlahan 8-bit + flag C/V, endianness | `core/bits.js`, M01 |
| `encoding.json` | 65 instruksi valid (asm kanonik, asm ABI, heks, field, imm) + 10 word tidak valid (kode error) | `core/encoder.js`, M07 |
| `programs.json` | tata letak memori; 12 program (status, exitCode, output, steps, pc, 32 register, simbol, listing untuk P01/P02/P04, memWords P06); 10 kasus error (fase, kode, baris) | `core/assembler.js`, `core/cpu.js`, M08–M13 |
| `pipeline.json` | 7 program; jadwal per instruksi (IF/ID/EX/MEM/WB, stall, alasan), instruksi ter-flush, total siklus — dengan & tanpa forwarding | `core/pipeline.js`, M15–M16, M18 |
| `cache.json` | 10 skenario (konfigurasi, akses, hasil per akses, statistik) | `core/cache.js`, M17 |
| `predictor.json` | 4 pola cabang; prediksi 1-bit & 2-bit | `core/predictor.js`, M16 |
| `control.json` | sinyal kontrol single-cycle untuk 37 mnemonic + aturan taken & PCSrc | `core/datapath.js`, M14 |
| `datapath-layout.json` | koordinat komponen, port, kabel, junction, tahap, tag sinyal, kabel aktif per kelas instruksi | `ui/datapath-view.js`, M14–M16 |

Verifikasi yang sudah dilakukan perencana:
- Ke-65 encoding dirakit ulang dengan LLVM `llvm-mc -triple=riscv32 -mattr=+m` → 65/65 identik.
- Ke-12 program dijalankan di emulator Unicorn (RISC-V 32) → output & 31 register identik 12/12.
- Ekspansi `li` dicek terhadap aturan lui/addi (lihat 04-referensi §6).

Catatan format:
- Heks golden memakai huruf besar `0x0000002A`, kecuali teks asm U-type (`lui x5, 0x12345`) dan output ecall 34 (`0x0000cafe`) yang memang huruf kecil.
- Di `pipeline.json`, kolom `asm` memakai nama ABI.
- `_generator/` berisi implementasi referensi Python (hanya bacaan) dan pratinjau render datapath (`preview-datapath-add.png`, `preview-datapath-lw.png`).
