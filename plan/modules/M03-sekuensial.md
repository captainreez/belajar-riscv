# M03 — Rangkaian Sekuensial & Clock

## Meta
- id `m03` · file `site/modul/03-sekuensial.html` · Bab 1 · 20 menit · prasyarat m02
- Core: `logic.js` (dff, register). UI: waveform, bitrow, controls, narrator, quiz.

## Tujuan belajar
1. Membedakan rangkaian kombinasional (tanpa memori) dan sekuensial (punya keadaan).
2. Menjelaskan D flip-flop yang berubah hanya pada tepi naik clock.
3. Menjelaskan register sebagai kumpulan flip-flop dengan write-enable.
4. Menghubungkan periode clock dengan jalur kritis.

## S1 — Rangkaian yang bisa mengingat
- *Pesan inti*: output kombinasional hanya bergantung input saat ini; sekuensial juga bergantung keadaan tersimpan.
- *Visual*: dua panel berdampingan: adder (kombinasional) vs penghitung klik (sekuensial). Tombol yang sama "Beri input 1" ke keduanya: adder selalu memberi hasil sama, penghitung bertambah.
- Narator: "Penghitung mengingat nilai sebelumnya — itulah keadaan (state)."

## S2 — D flip-flop & clock
- *Pesan inti*: Q menyalin D hanya saat tepi naik clock; di luar itu Q tetap.
- *Visual*: simbol D flip-flop (segitiga clock), saklar D, tombol "Tik clock" (atau auto-clock 1 Hz), lampu Q; **waveform** live di bawah (sinyal CLK, D, Q) yang merekam 16 siklus terakhir.
- *Perilaku*: ubah D kapan saja → Q tidak berubah sampai tik berikutnya; pada tepi naik garis vertikal tipis ditandai di waveform. Narator: "D berubah jadi 1 di tengah siklus, tetapi Q menunggu tepi naik berikutnya."
- *Checkpoint*: (predict) D diubah 0→1→0 di antara dua tepi; Q setelah tepi berikutnya = **0 ✔** (nilai D saat tepi).

## S3 — Register 8-bit dengan write enable
- *Pesan inti*: register = n flip-flop berbagi clock; WE menentukan apakah nilai baru dimuat.
- *Visual*: bitrow D (8 bit, editable), saklar WE, kotak register Q (8 bit), waveform CLK/WE/D/Q (D & Q ditampilkan heks).
- *Perilaku*: tik clock dengan WE=0 → Q tetap (narator: "WE = 0, register mengabaikan D"); WE=1 → Q memuat D. Callout: "Register file RISC-V = 32 register 32-bit seperti ini, dengan sinyal RegWrite sebagai WE (M14)."

## S4 — Clock & jalur kritis
- *Pesan inti*: periode clock harus ≥ delay jalur kombinasional terpanjang + overhead register; f = 1/T.
- *Visual*: garis waktu satu siklus: kotak "clk→Q" + "logika" + "setup"; slider frekuensi (0,5–4 GHz) dan slider delay logika (100–1000 ps). Konversi tampil: "2 GHz → T = 0,5 ns = 500 ps".
- *Perilaku*: jika T < total delay → output register tujuan menampilkan nilai salah berwarna merah + label "Pelanggaran timing: data belum siap saat tepi clock". Preset: "jalur lw single-cycle 750 ps" (dari 04-referensi §9) → f maks ≈ 1,33 GHz.
- *Checkpoint*: (mcq) Jalur kritis 500 ps, overhead diabaikan → f maks **2 GHz ✔** / 500 MHz / 5 GHz.

## S5 — Mesin keadaan kecil: penghitung 2-bit jenuh
- *Pesan inti*: register + logika keadaan-berikutnya = mesin keadaan (FSM).
- *Visual*: diagram 4 lingkaran keadaan 00, 01, 10, 11 dengan panah "naik" dan "turun"; keadaan aktif menyala; tombol Naik/Turun (berhenti di 00 dan 11).
- Catatan: "FSM ini akan muncul lagi sebagai prediktor cabang 2-bit di M16."

## Kuis akhir
1. (mcq) Rangkaian sekuensial berbeda dari kombinasional karena… **memiliki keadaan/memori ✔** / lebih banyak gerbang / tanpa clock.
2. (mcq) D flip-flop tepi naik: Q berubah… **hanya saat clock 0→1 ✔** / setiap D berubah / saat clock 1.
3. (mcq) Register dengan WE=0 saat tepi clock: **tetap menyimpan nilai lama ✔** / jadi 0 / memuat D.
4. (mcq) 1 GHz setara periode… **1 ns ✔** / 1 µs / 1 ps.
5. (mcq) Jika periode lebih pendek dari jalur kritis… **register bisa menangkap nilai yang belum benar ✔** / CPU makin cepat tanpa efek / clock berhenti.
6. (order) Urutkan isi satu siklus: clk→Q, logika kombinasional, setup.

## Ringkasan visual
Kombinasional vs sekuensial · tepi naik · register + WE · T ≥ jalur kritis · FSM.

## Miskonsepsi
- "Frekuensi bisa dinaikkan sesukanya." → Dibatasi jalur kritis.
- "Flip-flop langsung mengikuti input." → Hanya pada tepi clock.

## Kriteria penerimaan
- [ ] Waveform merekam dan menggulir dengan benar; tepi naik ditandai.
- [ ] Perhitungan f↔T benar (unit test kecil di perf.js atau helper).

## Tes E2E wajib
- `m03-dff-d` ON lalu cek `m03-dff-q` masih "0"; klik `m03-clock-tick` → `m03-dff-q` = "1".
- `m03-reg-we` OFF, set D, tik → `m03-reg-q` tidak berubah.
- Atur `m03-freq` ke 2 GHz dan `m03-delay` 750 ps → `m03-timing-violation` terlihat.
