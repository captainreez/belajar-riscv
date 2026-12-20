# 08 — Gaya Bahasa & Glosarium

## Gaya bahasa
- Sapaan **"kamu"**. Nada: kakak tingkat yang sabar dan antusias — bukan buku teks kaku, bukan bahasa gaul.
- Kalimat ≤ 20 kata, aktif. Satu paragraf ≤ 3 kalimat. Section ≤ 120 kata.
- Mulai section dengan pertanyaan/masalah ("Bagaimana CPU tahu instruksi mana berikutnya?"), lalu arahkan ke visual ("Klik ▶ dan perhatikan PC.").
- Istilah teknis Inggris dipertahankan (dunia kerja & buku memakainya), ditulis *miring* pada kemunculan pertama per modul + padanan dalam kurung, dan dibungkus `<span class="term" data-term="…">`.
- Hindari: "tentu saja", "sangat mudah", "jelas", "cukup", kata yang membuat pemula merasa bodoh.
- Instruksi UI berbentuk perintah singkat: "Klik bit untuk membaliknya.", "Seret instruksi ke urutan yang benar."
- Umpan balik kuis: benar → "Tepat!" + penjelasan; salah → "Belum tepat." + penjelasan + petunjuk visual. Jangan menyalahkan.
- Angka: desimal memakai koma untuk pecahan di teks (1,5), tetapi kode & nilai mesin memakai notasi kode (0x…, 1.5 tidak dipakai di kode). Satuan: ns, ps, GHz, KiB.

## Padanan istilah (pakai konsisten)
| Inggris | Dipakai di UI |
|---|---|
| instruction | instruksi |
| register file | *register file* (berkas register) |
| memory / address | memori / alamat |
| clock cycle | siklus *clock* |
| stage | tahap |
| branch / jump | percabangan (*branch*) / lompatan (*jump*) |
| taken / not taken | diambil / tidak diambil |
| label | label |
| immediate | *immediate* (konstanta dalam instruksi) |
| sign extension | perluasan tanda (*sign extension*) |
| overflow | *overflow* (luapan) |
| stall / bubble / flush | *stall* (tertahan) / *bubble* (gelembung) / *flush* (dibuang) |
| forwarding | *forwarding* (penerusan) |
| hit / miss | *hit* / *miss* |
| caller / callee | pemanggil / yang dipanggil |
| throughput / latency | *throughput* / latensi |

## Daftar glosarium (`site/assets/js/data/glossary.js`)
Setiap entri: `{ id, term, en, def (≤ 40 kata), modules:['m07'], see:['id lain'] }`. Tulis definisi sendiri berdasarkan 04-referensi. Minimal entri berikut (82):

abstraksi, ISA, mikroarsitektur, stored-program, von-neumann, siklus-instruksi (fetch-decode-execute), bit, byte, halfword, word, heksadesimal, biner, unsigned, signed, twos-complement, sign-extension, zero-extension, overflow, carry, endianness, little-endian, ascii, gerbang-logika, tabel-kebenaran, half-adder, full-adder, ripple-carry, multiplexer, decoder, flip-flop, register, clock, jalur-kritis, alu, shift, risc, cisc, risc-v, ekstensi, xlen, register-file, x0, abi, pc, caller-saved, callee-saved, opcode, funct3, funct7, rs1, rs2, rd, immediate, format-instruksi (R/I/S/B/U/J), pseudo-instruksi, direktif, label, assembler, linker, load, store, alignment, segmen (text/data/stack/heap), stack-pointer, stack-frame, prolog-epilog, branch, jump, pc-relative, ecall, datapath, control-unit, sinyal-kontrol, single-cycle, pipeline, pipeline-register, hazard, forwarding, stall, flush, branch-prediction, cache, hit-rate, amat, lru, 3c-miss, cpi, amdahl.
