# 04 — Referensi Teknis (SUMBER KEBENARAN)

Semua angka di sini sudah diverifikasi: encoding dicek silang dengan LLVM `llvm-mc` (65/65 cocok), hasil program dicek silang dengan emulator Unicorn (12/12 cocok). Implementasi referensi Python: `plan/golden/_generator/refimpl.py` (boleh dibaca untuk memahami algoritma; jangan dijalankan untuk mengubah golden).

## 1. Model mesin simulator
| Item | Nilai |
|---|---|
| ISA | RV32I + M, little-endian, tanpa ekstensi C |
| Awal `.text` | `0x00400000` |
| Awal `.data` | `0x10010000` |
| `sp` awal | `0x7FFFEFFC` |
| `gp` awal | `0x10008000` |
| Register lain awal | 0 |
| PC awal | alamat label `main` jika ada, jika tidak `0x00400000` |
| Memori belum ditulis | dibaca 0 |
| Batas langkah per Run | 100 000 (lalu jeda: "Batas langkah tercapai — mungkin loop tak berujung?") |
Tata letak ini kompatibel dengan simulator RARS sehingga program latihan kuliah mudah dipindahkan.

## 2. Register
| No | ABI | Peran | Disimpan oleh |
|---|---|---|---|
| x0 | zero | selalu 0 (tulisan diabaikan) | – |
| x1 | ra | alamat kembali | pemanggil (caller) |
| x2 | sp | stack pointer | yang dipanggil (callee) |
| x3 | gp | global pointer | – |
| x4 | tp | thread pointer | – |
| x5–x7 | t0–t2 | sementara | caller |
| x8 | s0 / fp | tersimpan / frame pointer | callee |
| x9 | s1 | tersimpan | callee |
| x10–x11 | a0–a1 | argumen & nilai kembali | caller |
| x12–x17 | a2–a7 | argumen | caller |
| x18–x27 | s2–s11 | tersimpan | callee |
| x28–x31 | t3–t6 | sementara | caller |
PC bukan bagian dari x0–x31. ABI mewajibkan `sp` kelipatan 16 saat memanggil fungsi. RV32I punya 32 register (RV32E: 16).

## 3. Format & encoding
```
         31        25 24   20 19   15 14  12 11        7 6      0
R-type : funct7      | rs2   | rs1   |funct3| rd         | opcode
I-type : imm[11:0]           | rs1   |funct3| rd         | opcode
S-type : imm[11:5]   | rs2   | rs1   |funct3| imm[4:0]   | opcode
B-type : imm[12|10:5]| rs2   | rs1   |funct3| imm[4:1|11]| opcode
U-type : imm[31:12]                         | rd         | opcode
J-type : imm[20|10:1|11|19:12]              | rd         | opcode
```
- rs1, rs2, rd selalu di posisi sama di semua format (dekoder sederhana & cepat).
- Bit tanda immediate selalu di bit 31 (sign-extension cepat).
- Offset B dan J selalu genap; bit 0 tidak disimpan. Jangkauan: B ±4 KiB (−4096…4094), J ±1 MiB (−1048576…1048574).
- Rentang: I/S −2048…2047; shamt 0…31 (RV32); U 0…0xFFFFF (nilai 20-bit, hasil = imm << 12).

Dekode immediate:
```
I: sext(inst[31:20], 12)
S: sext(inst[31:25] << 5 | inst[11:7], 12)
B: sext(inst[31] << 12 | inst[7] << 11 | inst[30:25] << 5 | inst[11:8] << 1, 13)
U: inst[31:12]                       (nilai field; efek = field << 12)
J: sext(inst[31] << 20 | inst[19:12] << 12 | inst[20] << 11 | inst[30:21] << 1, 21)
```
Shift-immediate: `slli/srli` imm[11:5]=0000000, `srai` imm[11:5]=0100000, shamt = inst[24:20]. imm[11:5] lain → ilegal (shamt[5]=1 hanya sah di RV64).

**Format teks kanonik** (`formatAsm`) — harus persis untuk tes:
- huruf kecil, satu spasi setelah mnemonic, operand dipisah `", "`, register `x<n>` (mode abi: nama ABI, x8 → `s0`).
- R: `add x3, x1, x2` · I-ALU/shift: `addi x2, x2, -16` · load & jalr: `lw x5, 8(x2)`, `jalr x0, 0(x1)` · S: `sw x1, 12(x2)` · B: `beq x1, x2, 8` (offset desimal bertanda) · U: `lui x5, 0x12345` (heks huruf kecil, tanpa nol depan; `0x0`) · J: `jal x1, 16` · `ecall`, `ebreak`, `fence`.

Klasifikasi error dekode: bit[1:0] ≠ `11` → `not-32bit`; opcode tak dikenal → `unknown-opcode`; opcode dikenal tapi funct tidak sah → `illegal`; RISC-V sah tetapi di luar RV32IM (CSR `csrrw…`, `mret`, `wfi`, `fence.i`) → `unsupported`. Pesan UI: lihat §5.

## 4. Tabel instruksi RV32IM (48)
| Mnemonic | Fmt | opcode | f3 | f7 | Semantik |
|---|---|---|---|---|---|
| lui | U | 0110111 | – | – | rd = imm << 12 |
| auipc | U | 0010111 | – | – | rd = PC + (imm << 12) |
| jal | J | 1101111 | – | – | rd = PC+4; PC = PC + off |
| jalr | I | 1100111 | 000 | – | t = (rs1 + imm) & ~1; rd = PC+4; PC = t |
| beq/bne | B | 1100011 | 000/001 | – | jika rs1 ==/≠ rs2: PC = PC + off |
| blt/bge | B | 1100011 | 100/101 | – | bertanda < / ≥ |
| bltu/bgeu | B | 1100011 | 110/111 | – | tak bertanda < / ≥ |
| lb/lh/lw | I | 0000011 | 000/001/010 | – | rd = sext(M[rs1+imm]) 8/16/32 bit |
| lbu/lhu | I | 0000011 | 100/101 | – | rd = zext(M[rs1+imm]) 8/16 bit |
| sb/sh/sw | S | 0100011 | 000/001/010 | – | M[rs1+imm] = rs2 (8/16/32 bit bawah) |
| addi | I | 0010011 | 000 | – | rd = rs1 + sext(imm) |
| slti | I | 0010011 | 010 | – | rd = (rs1 <s imm) ? 1 : 0 |
| sltiu | I | 0010011 | 011 | – | rd = (rs1 <u sext(imm)) ? 1 : 0 |
| xori/ori/andi | I | 0010011 | 100/110/111 | – | operasi bitwise dengan sext(imm) |
| slli/srli/srai | I | 0010011 | 001/101/101 | 0000000/0000000/0100000 | geser kiri / kanan logis / kanan aritmetis sebanyak shamt |
| add/sub | R | 0110011 | 000 | 0000000/0100000 | rd = rs1 ± rs2 (wrap 32 bit) |
| sll/srl/sra | R | 0110011 | 001/101/101 | 0000000/0000000/0100000 | geser sebanyak rs2[4:0] |
| slt/sltu | R | 0110011 | 010/011 | 0000000 | bandingkan bertanda/tak bertanda |
| xor/or/and | R | 0110011 | 100/110/111 | 0000000 | bitwise |
| mul | R | 0110011 | 000 | 0000001 | 32 bit bawah dari rs1×rs2 |
| mulh/mulhsu/mulhu | R | 0110011 | 001/010/011 | 0000001 | 32 bit atas; s×s / s×u / u×u |
| div/divu | R | 0110011 | 100/101 | 0000001 | bagi, dibulatkan ke arah nol |
| rem/remu | R | 0110011 | 110/111 | 0000001 | sisa (tanda mengikuti pembilang) |
| fence | I | 0001111 | 000 | – | NOP di simulator (encoding `0x0FF0000F`) |
| ecall | I | 1110011 | 000 | – | `0x00000073`, panggilan layanan (§7) |
| ebreak | I | 1110011 | 000 | – | `0x00100073`, berhenti sebagai breakpoint |
Kasus khusus M (tidak ada trap!): pembagi 0 → `div` = −1 (`0xFFFFFFFF`), `divu` = `0xFFFFFFFF`, `rem`/`remu` = pembilang. Overflow `div(-2^31, -1)` = `-2^31`, `rem` = 0.
RISC-V **tidak punya register flag** (carry/zero/overflow); percabangan membandingkan register langsung, dan `slt/sltu` dipakai untuk menghasilkan 0/1.

## 5. Dialek assembler
- Satu pernyataan per baris. Komentar `#` sampai akhir baris (di luar string). Label `nama:` (boleh diikuti instruksi pada baris yang sama; boleh beberapa label). Label: `[A-Za-z_.][A-Za-z0-9_.]*`, case-sensitive, tidak boleh sama dengan nama register. Mnemonic & register case-insensitive.
- Operand dipisah koma. Immediate: desimal (boleh `-`/`+`), `0x…`, `0b…`, karakter `'A'` (escape `\n \t \0 \\ \'`).
- Memori: `imm(reg)` atau `(reg)` (imm 0).
- Target branch/jal **wajib label** (angka → error `label-required`).
- `jalr` menerima: `jalr rs1` (rd=ra, imm 0), `jalr rd, rs1`, `jalr rd, imm(rs1)`, `jalr rd, rs1, imm`. `jal label` berarti `jal ra, label`.
- Direktif: `.text`, `.data`, `.globl/.global` (diabaikan), `.word` (rata 4 otomatis, nilai angka atau label), `.half` (rata 2), `.byte`, `.ascii`, `.asciz`/`.string` (+ byte 0), `.space n`, `.align n` (rata 2^n). Direktif data di `.text` → error; instruksi di `.data` → error. Bagian awal default `.text`.
- Dua pass: pass 1 menghitung alamat & ukuran (ukuran `li` ditentukan nilainya, `la` selalu 2), pass 2 meng-encode dan menyelesaikan label.

Kode error (assembler & runtime) — `message` ramah, `hint` saran:
| code | Pesan contoh |
|---|---|
| unknown-mnemonic | "Instruksi `ad` tidak dikenal." hint: "Mungkin maksudmu `add`?" (Levenshtein ≤ 2) |
| bad-register | "`x32` bukan register. Gunakan x0–x31 atau nama ABI (t0, a0, …)." |
| bad-immediate | "`12a` bukan angka yang valid." |
| imm-range | "Immediate 5000 di luar rentang −2048…2047 untuk addi." hint: "Gunakan `li` lalu instruksi register." |
| operand-count | "`add` butuh 3 operand: rd, rs1, rs2." |
| bad-operand | "Format operand memori harus `offset(register)`." |
| label-required | "Target lompatan harus berupa label." |
| undefined-label | "Label `nowhere` belum didefinisikan." |
| duplicate-label | "Label `loop` sudah dipakai di baris N." |
| bad-label | "Nama label tidak boleh sama dengan nama register." |
| branch-range | "Label terlalu jauh untuk percabangan (maks ±4 KiB)." |
| unknown-directive / directive-in-text / instr-in-data / bad-string | sesuai nama |
| misaligned-load / misaligned-store | "lw butuh alamat kelipatan 4, tapi alamatnya 0x10010001." |
| store-to-text | "Program mencoba menulis ke segmen .text (kode)." |
| pc-out-of-range / pc-misaligned / illegal-instruction / unknown-ecall | sesuai nama |
Spesifikasi RISC-V mengizinkan implementasi menangani akses tak-rata; simulator kita sengaja menolaknya untuk melatih alignment — sebutkan ini di UI.

## 6. Pseudo-instruksi (ekspansi persis)
| Pseudo | Ekspansi |
|---|---|
| nop | addi x0, x0, 0 |
| li rd, v | jika v (sebagai s32) ∈ [−2048, 2047]: `addi rd, x0, v`; jika tidak: lo = sext(v & 0xFFF, 12); hi = ((v − lo) >>> 12) & 0xFFFFF; `lui rd, hi` lalu `addi rd, rd, lo` jika lo ≠ 0. Rentang v: −2^31 … 2^32−1 |
| la rd, label | delta = label − PC(auipc); lo/hi seperti li; `auipc rd, hi` + `addi rd, rd, lo` (selalu 2 instruksi) |
| mv rd, rs | addi rd, rs, 0 |
| not rd, rs | xori rd, rs, -1 |
| neg rd, rs | sub rd, x0, rs |
| seqz / snez | sltiu rd, rs, 1 / sltu rd, x0, rs |
| sltz / sgtz | slt rd, rs, x0 / slt rd, x0, rs |
| beqz / bnez rs, L | beq / bne rs, x0, L |
| blez / bgez rs, L | bge x0, rs, L / bge rs, x0, L |
| bltz / bgtz rs, L | blt rs, x0, L / blt x0, rs, L |
| bgt / ble rs, rt, L | blt rt, rs, L / bge rt, rs, L |
| bgtu / bleu rs, rt, L | bltu rt, rs, L / bgeu rt, rs, L |
| j L | jal x0, L |
| jal L | jal x1, L |
| jr rs | jalr x0, 0(rs) |
| ret | jalr x0, 0(x1) |
| call L | jal x1, L *(penyederhanaan; GNU as memakai auipc+jalr)* |
| tail L | jal x0, L *(penyederhanaan)* |
Contoh: `li a0, 0x12345FFF` → `lui a0, 0x12346` + `addi a0, a0, -1` (karena addi menambah nilai ter-sign-extend). `li t5, 0x80000000` → hanya `lui t5, 0x80000`.

## 7. Simulator: ecall & status
| a7 | Layanan | Perilaku |
|---|---|---|
| 1 | PrintInt | cetak a0 sebagai desimal bertanda |
| 4 | PrintString | cetak string null-terminated di alamat a0 (maks 10 000 karakter) |
| 10 | Exit | berhenti, exit code 0 |
| 11 | PrintChar | cetak karakter a0 & 0xFF |
| 34 | PrintIntHex | `0x` + 8 digit heks **huruf kecil** (`0x0000cafe`) |
| 35 | PrintIntBinary | 32 digit biner |
| 36 | PrintIntUnsigned | desimal tak bertanda |
| 93 | Exit2 | berhenti, exit code = a0 (bertanda) |
Status: `exit` (via ecall), `end-of-text` (PC mencapai akhir .text — tampilkan saran "akhiri dengan li a7, 10 / ecall"), `breakpoint` (ebreak atau breakpoint gutter), `step-limit`, `error`.
Aturan: setiap instruksi yang dieksekusi menambah `steps` dan memajukan PC (termasuk ecall exit). x0 dipaksa 0 setelah setiap instruksi. jalr menghitung target sebelum menulis rd. Target PC tidak kelipatan 4 → `pc-misaligned`. Fetch di luar .text → `pc-out-of-range`. Store ke rentang .text → `store-to-text`.

## 8. Templat narasi (`explain.js`)
- R/I aritmetika: "t0 ← t1 + t2 = 3 + 4 = 7 (0x00000007)".
- Shift: "a0 ← a0 ≪ 3 = 5 ≪ 3 = 40".
- lui: "t0 ← 0x12345 ≪ 12 = 0x12345000". auipc: "a5 ← PC + (0x0 ≪ 12) = 0x0040006C".
- load: "Alamat = sp + 8 = 0x7FFFEFF4 + 8 = 0x7FFFEFFC → baca 4 byte → t0 = 0x0000002A (42)". Untuk lb/lh sebutkan sign-extension; lbu/lhu zero-extension.
- store: "Alamat = s0 + 8 = 0x10010008 ← tulis 4 byte dari t2 (0x00000003)".
- branch: diambil "t0 (3) ≠ t1 (5) → lompat ke `loop` (PC = 0x0040000C)"; tidak "t0 (5) = t1 (5) → kondisi bne salah, lanjut ke instruksi berikutnya".
- jal: "ra ← PC+4 = 0x00400008; lompat ke `fact`". ret/jalr: "lompat ke alamat di ra = 0x00400008".
- ecall: "ecall PrintInt: mencetak a0 = 55".
Nilai ditampilkan desimal bertanda + heks untuk nilai ≥ 10 atau negatif.

## 9. ALU (konvensi situs)
| Op | Kode | Fungsi |
|---|---|---|
| AND | 0000 | a & b |
| OR | 0001 | a \| b |
| ADD | 0010 | a + b |
| XOR | 0011 | a ^ b |
| SLL | 0100 | a << b[4:0] |
| SRL | 0101 | a >>> b[4:0] |
| SUB | 0110 | a − b |
| SLT | 0111 | a <s b |
| SLTU | 1000 | a <u b |
| SRA | 1001 | a >> b[4:0] |
Empat kode pertama (AND, OR, ADD, SUB) mengikuti buku Patterson & Hennessy; sisanya konvensi situs ini — tulis catatan itu di UI. Output `Zero` = (result == 0).
Sinyal kontrol single-cycle per instruksi: `plan/golden/control.json`. Datapath memakai memori instruksi & data terpisah agar semua terjadi dalam satu siklus (sistem nyata: satu memori utama dengan cache L1I/L1D terpisah).

Delay ilustratif untuk analisis jalur kritis (tulis "contoh ilustratif" di UI): register clk→Q 40 ps, memori 200 ps, baca register file 100 ps, ALU 120 ps, mux 30 ps, setup register file 60 ps, adder 80 ps. Jalur kritis `lw` = 40 + 200 + 100 + 120 + 200 + 30 + 60 = **750 ps** → f maks ≈ 1,33 GHz.

## 10. Model pipeline 5 tahap (dipakai `pipeline.js` & `pipeline.json`)
Tahap IF, ID, EX, MEM, WB. Register file ditulis di paruh pertama siklus, dibaca di paruh kedua. Branch & jump diputuskan di EX; prediksi "tidak diambil"; saat diambil, 2 instruksi berikutnya (PC+4 dan PC+8) di-flush. Forwarding (jika aktif) dari EX/MEM dan MEM/WB ke input EX. Operand store (rs2) dan branch dibutuhkan di EX.

Masukan: trace dinamis dari simulator (instruksi yang benar-benar dieksekusi + flag `taken` untuk branch diambil/jal/jalr). Algoritma untuk instruksi ke-k (k = 0, 1, …):
```
IF_k  = 1 (k=0) | ID_{k-1} (jika k-1 bukan transfer kontrol diambil) | EX_{k-1} + 1 (jika diambil)
ID_k  = (k=0) ? IF_k + 1 : max(IF_k + 1, EX_{k-1})
EX_k  = max(ID_k + 1, untuk setiap register sumber r≠x0 dengan penulis terakhir p:
          forwarding ? EX_p + (p adalah load ? 2 : 1) : EX_p + 3)
MEM_k = EX_k + 1 ;  WB_k = EX_k + 2 ;  stall_k = EX_k − ID_k − 1
```
Register sumber: R, S, B → rs1, rs2; I (ALU/load/jalr) → rs1; U, J, ecall → tidak ada. Penulis: R, I (kecuali ecall/ebreak/fence), U, J dengan rd ≠ x0.
Instruksi yang di-flush (untuk transfer diambil b): f1 = alamat PC_b+4 → IF di [ID_b … EX_b−1], di-flush saat di ID pada siklus EX_b; f2 = PC_b+8 → IF di siklus EX_b, di-flush. Tidak ditampilkan jika alamat di luar program.
Total siklus = WB instruksi terakhir = n + 4 + Σstall + 2 × (jumlah transfer diambil, kecuali instruksi terakhir). CPI = total/n (3 desimal).
Hasil golden contoh: PL2 (rantai RAW) forwarding 9 siklus, tanpa forwarding 17; PL3 (load-use) 13 vs 21; PL5→PL6 (penjadwalan ulang) 14 → 12 siklus dengan forwarding.

Prediktor (`predictor.json`): 1-bit init N, prediksi = state, state ← hasil. 2-bit state 0=SNT,1=WNT,2=WT,3=ST, init 0, prediksi T jika state ≥ 2, T → +1 (maks 3), N → −1 (min 0).

## 11. Model cache (`cache.js` & `cache.json`)
- offsetBits = log2(blok), sets = (ukuran/blok)/ways, indexBits = log2(sets), tag = alamat >> (offset+index). ways = jumlah blok → fully associative.
- Pilih korban: way tidak valid dengan indeks terkecil; jika semua valid → LRU (paling lama tidak dipakai) atau FIFO (paling lama diisi).
- WB-WA: write hit → dirty; write miss → ambil blok (memReads+1), dirty; mengeluarkan blok dirty → memWrites+1. Read miss → memReads+1.
- WT-NWA: write hit → memWrites+1 (update LRU); write miss → memWrites+1, tidak dialokasikan, tidak mengubah LRU.
- 3C (hanya skenario baca dengan LRU): miss pertama kali pada blok → compulsory; jika cache fully-associative LRU berkapasitas sama (disimulasikan paralel untuk semua akses) juga miss → capacity; selain itu → conflict.
- AMAT = hit time + miss rate × miss penalty.

## 12. Skema item kuis
```js
{ type:'mcq', prompt, options:[...], answer: 1, explain }
{ type:'multi', prompt, options, answers:[0,2], explain }
{ type:'order', prompt, items:[...urutan benar], explain }          // UI mengacak dengan seed
{ type:'match', prompt, pairs:[[kiri, kanan], ...], explain }
{ type:'bits', prompt, width: 8, target: 0x2A, explain }            // toggle bit sampai sama
{ type:'predict', prompt, options, answer, explain, reveal:'id-animasi' }
{ type:'hotspot', prompt, regions:[{id,label}], answer:'id', explain }
```
Drag-and-drop (order/match) wajib punya alternatif tombol ▲▼ / pilih-lalu-tempatkan.

## 13. Angka performa & hierarki (untuk M17–M18)
- CPU time = IC × CPI × T = IC × CPI / f. Contoh: 10^9 instruksi, CPI 1,5, 2 GHz → 0,75 s.
- Amdahl: speedup = 1 / ((1 − f) + f/s). Contoh f = 0,8, s = 4 → 2,5×; batas s→∞ = 1/(1−f) = 5×.
- AMAT contoh: 1 + 0,05 × 100 = 6 siklus.
- Latensi orde besaran (ilustratif, berbeda antar sistem): register ~0,3 ns; L1 ~1 ns; L2 ~4 ns; L3 ~10–15 ns; DRAM ~60–100 ns; SSD NVMe ~20–100 µs; HDD ~5–10 ms. Analogi "1 siklus = 1 detik": L1 ≈ 4 dtk, DRAM ≈ 4–5 menit, SSD ≈ 2–4 hari, HDD ≈ 1–2 bulan (tampilkan sebagai perkiraan).
- Analogi laundry: 4 cucian × 4 tahap × 30 menit → berurutan 8 jam, pipeline 3,5 jam.

## 14. Fakta umum yang boleh dinyatakan
- RISC-V dibaca "risk-five"; dimulai 2010 di UC Berkeley; ISA terbuka & bebas royalti, dikelola RISC-V International.
- Modular: basis (RV32I, RV64I, RV32E) + ekstensi M (kali/bagi), A (atomik), F/D (floating point), C (16-bit terkompresi — biasanya mengurangi ukuran kode 25–30%), V (vektor), Zicsr, Zifencei. G = IMAFD + Zicsr + Zifencei (mis. RV64GC).
- RV32I berisi 40 instruksi unik; ekstensi M menambah 8.
- Contoh core open-source: PicoRV32, VexRiscv, Ibex, Rocket, BOOM, CVA6. Simulator/alat: RARS, Ripes, Venus, Spike, QEMU; toolchain GCC & LLVM.
- Mode privilege: Machine (M), Supervisor (S), User (U). Trap: `mtvec` (alamat handler), `mepc` (PC saat trap), `mcause` (sebab), kembali dengan `mret`.
- Hampir semua sistem RISC-V little-endian; instruksi selalu disimpan little-endian.
- Referensi bacaan: *The RISC-V Instruction Set Manual* (Unprivileged & Privileged); Patterson & Hennessy, *Computer Organization and Design RISC-V Edition*; Harris & Harris, *Digital Design and Computer Architecture: RISC-V Edition*; Patterson & Waterman, *The RISC-V Reader*.
