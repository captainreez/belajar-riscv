# Format Spesifikasi Modul (baca sekali)

Setiap file `Mxx-*.md` memakai struktur:
1. **Meta** — id, file, bab, menit, prasyarat, core & UI yang dipakai.
2. **Tujuan belajar** — kalimat "Setelah modul ini kamu bisa …" (tampilkan di hero).
3. **Section** (S1, S2, …) — untuk masing-masing:
   - *Pesan inti*: satu kalimat yang HARUS dipahami.
   - *Teks*: poin isi (tulis ulang jadi ≤ 120 kata, gaya 08-gaya-bahasa).
   - *Visual & interaksi*: apa yang dirender dan bisa dilakukan pengguna.
   - *Perilaku*: tabel aksi → hasil + contoh kalimat narator.
   - *Checkpoint* (opsional): kuis 1–2 soal tepat setelah section.
4. **Kuis akhir** — soal, opsi, jawaban (ditandai ✔), penjelasan.
5. **Ringkasan visual** — isi kartu ringkasan (3–6 poin dengan ikon/diagram mini).
6. **Miskonsepsi** — kartu balik (mitos → fakta).
7. **Kriteria penerimaan** — checklist yang harus benar sebelum modul dinyatakan selesai.
8. **Tes E2E wajib** — skenario + `data-testid`.

Persyaratan umum yang berlaku untuk SEMUA modul (tidak diulang di tiap file):
- Kontrak halaman (01-arsitektur §3), komponen bersama (03), token & semantik warna (02).
- Setiap stage: tombol "Reset", minimal 1 preset "Contoh", narator diperbarui setiap aksi, bisa dioperasikan keyboard, ada `aria-label`/deskripsi untuk SVG (`<title>`, `<desc>`).
- Kuis akhir 6–8 soal, lulus ≥ 70%; checkpoint tidak memengaruhi status selesai.
- Ringkasan visual dan miskonsepsi wajib ada.
- Prev/next dari `data/modules.js`.
- Tes E2E umum (smoke) otomatis berlaku untuk semua halaman (lihat 05-quality-loop §2); tes di tiap spesifikasi adalah TAMBAHAN.
- Bagian **Bonus** hanya dikerjakan jika seluruh modul lain sudah lulus.
