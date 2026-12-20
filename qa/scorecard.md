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
