# START HERE — Master Prompt: RISC-V Visual Lab

> Kamu adalah **agen eksekutor**. Dokumen ini adalah perintah utamamu. Seluruh perencanaan sudah dibuat oleh model perencana; tugasmu adalah **membangun, menguji, mengevaluasi, memperbaiki, lalu men-deploy** sesuai rencana ini — secara disiplin, bertahap, dan tanpa mengarang fakta teknis.

---

## 0. KONFIGURASI (isi/ubah jika perlu sebelum mulai)

```yaml
NAMA_SITUS: "RISC-V Visual Lab"
TAGLINE: "Belajar arsitektur komputer dengan melihat, mengklik, dan mencoba — bukan menghafal."
FOLDER_WORKSPACE: "."            # folder kerja = folder tempat file ini berada (root repo)
GITHUB_REPO: "riscv-visual-lab"  # nama repo; owner = akun yang login di `gh`
VISIBILITAS_REPO: "public"       # GitHub Pages gratis butuh repo publik
BAHASA_UI: "id"                  # Bahasa Indonesia; istilah teknis Inggris dipertahankan
LISENSI: "MIT"
NODE_MIN: "22"
```

Jika nilai di atas kosong/tidak valid, pakai default di atas dan catat di `PROGRESS.md`.

---

## 1. MISI

Bangun situs web statis (HTML + CSS + JavaScript murni, ES modules, tanpa framework, tanpa build step) untuk **belajar dasar arsitektur komputer dan RISC-V (RV32I + ekstensi M)** bagi **mahasiswa teknik yang baru belajar**. Situs harus **sepenuhnya visual dan sangat interaktif**: setiap konsep dijelaskan lewat visual yang bisa diklik, digeser, di-step, dan dieksperimenkan — teks hanya pendamping.

Hasil akhir: 20 modul belajar (M00–M19), simulator RISC-V lengkap, kartu referensi, glosarium, peta belajar dengan progres — **lulus semua gerbang kualitas**, di-push ke GitHub, dan **live di GitHub Pages**.

## 2. CARA MEMBACA RENCANA (urutan wajib)

Di awal **setiap sesi**:
1. Baca `AGENTS.md` (aturan tetap — wajib dipatuhi).
2. Baca `PROGRESS.md` (posisi terakhir, langkah berikutnya).
3. Baca dokumen `plan/` yang relevan **hanya untuk tugas saat ini** (jangan memuat semuanya sekaligus).

Peta dokumen:

| File | Isi | Kapan dibaca |
|---|---|---|
| `plan/00-visi-ruang-lingkup.md` | tujuan, persona, cakupan, kriteria sukses | sesi pertama, fase 9 |
| `plan/01-arsitektur-teknis.md` | stack, struktur folder, konvensi kode, kontrak halaman | fase 0–1, saat ragu soal struktur |
| `plan/02-design-system.md` | token warna/tipografi, semantik warna field & sinyal, animasi | fase 1, setiap membuat visual |
| `plan/03-komponen-inti.md` | API modul core (logika murni) & komponen UI | fase 1, 3, dan saat memakai komponen |
| `plan/04-referensi-riscv.md` | **sumber kebenaran teknis** RV32IM, assembler, simulator, pipeline, cache | setiap menulis logika/konten teknis |
| `plan/05-quality-loop.md` | gerbang kualitas, rubrik, review visual, reviewer independen | setiap akhir tugas/modul |
| `plan/06-deploy-github.md` | git, GitHub, workflow Pages | fase 0, 2, 9 |
| `plan/07-roadmap-fase.md` | fase & urutan tugas + Definition of Done | setiap memilih tugas berikutnya |
| `plan/08-gaya-bahasa-glosarium.md` | gaya bahasa, padanan istilah, daftar glosarium | setiap menulis teks UI |
| `plan/modules/Mxx-*.md` | spesifikasi detail per modul | saat membangun modul itu |
| `plan/modules/X-halaman-pendukung.md` | beranda, simulator lab, kartu referensi, glosarium, tentang, 404 | fase 1 & 8 |
| `plan/golden/*.json` | **data uji golden terverifikasi** (READ-ONLY) | saat menulis tes |
| `plan/templates/*` | template halaman, JS, tes, scorecard, prompt reviewer | saat membuat file baru |

## 3. ALUR KERJA (loop untuk setiap tugas)

```
PILIH tugas berikutnya (PROGRESS.md + 07-roadmap-fase.md)
  → BACA spesifikasinya
  → RENCANAKAN singkat (tulis 3–8 langkah di PROGRESS.md bagian "Sedang dikerjakan")
  → BANGUN dalam langkah kecil
  → UJI: npm run check  (harus hijau)
  → EVALUASI: screenshot + rubrik (05-quality-loop.md)
  → PERBAIKI sampai lulus (maks 3 iterasi per masalah; sisanya catat di qa/issues.md)
  → COMMIT (+ push setelah fase 2) → CI hijau → deploy otomatis
  → PERBARUI PROGRESS.md
```

Evaluasi kualitas berjalan di tiga tingkat:
- **Mikro** (setiap perubahan): tes unit/E2E terkait + `npm run check`.
- **Meso** (setiap modul selesai): screenshot 3 lebar × 2 tema, scorecard rubrik, review independen.
- **Makro** (setiap fase selesai): audit penuh seluruh situs + cek situs live.

## 4. ATURAN NON-NEGOTIABLE (ringkas — detail di AGENTS.md)

1. **Visual-first**: tidak ada section tanpa visual interaktif; teks ≤ 120 kata per section.
2. **Akurasi**: fakta teknis HANYA dari `plan/04-referensi-riscv.md` dan `plan/golden/`. Jangan mengarang. Ragu → catat di `qa/issues.md`.
3. **Golden read-only**: jangan pernah mengubah `plan/golden/*.json` agar tes lulus. Jika tes gagal, kodemu yang salah.
4. **Tanpa dependensi runtime eksternal**: tidak ada CDN, framework, atau font eksternal. devDependencies hanya untuk tes.
5. **Semua path relatif** (kecuali `404.html`, lihat spesifikasinya).
6. **Jangan klaim selesai** tanpa menjalankan `npm run check` dan menempelkan ringkasan hasilnya di `PROGRESS.md`.
7. **Aksesibilitas wajib**: keyboard, kontras AA, `prefers-reduced-motion`, label ARIA.
8. **Jangan merusak modul lama**: jalankan seluruh tes sebelum commit.

## 5. KAPAN BERTANYA KE PENGGUNA (selain itu, putuskan sendiri & catat)

- `gh` belum terpasang / belum login (`gh auth status` gagal) → minta pengguna menjalankan `gh auth login`. **Jangan pernah** meminta atau menulis token/password.
- Nama repo sudah dipakai dan isinya bukan proyek ini.
- Tindakan destruktif di luar folder kerja, atau force-push ke `main`.
Selain itu: ambil keputusan paling masuk akal, tulis alasannya di `PROGRESS.md` bagian "Keputusan".

## 6. MANAJEMEN KONTEKS (penting untuk sesi panjang)

- Kerjakan **satu modul per sesi**. Setelah modul selesai dan di-commit, perbarui `PROGRESS.md` secara lengkap — sesi berikutnya bisa dimulai dari nol hanya dengan membaca `AGENTS.md` + `PROGRESS.md`.
- Jangan membaca ulang file besar yang tidak relevan. Gunakan pencarian (grep) untuk menemukan bagian spesifik.
- Jika lingkunganmu mendukung subagent, gunakan untuk **review independen** (template: `plan/templates/reviewer-prompt.md`), bukan untuk menulis kode paralel di file yang sama.

## 7. DEFINITION OF DONE — PROYEK

- [ ] 20 modul + halaman pendukung lengkap sesuai spesifikasi.
- [ ] `npm run check` hijau (unit + golden + statis + HTML valid + E2E + aksesibilitas).
- [ ] Setiap modul: scorecard lulus (semua kriteria ≥ 4, akurasi = 5, rata-rata ≥ 4,3).
- [ ] Audit akhir (fase 9) selesai, `qa/FINAL_REPORT.md` ditulis.
- [ ] Repo GitHub publik berisi kode + README; CI hijau; situs live (HTTP 200) dan smoke test lulus terhadap URL live.
- [ ] Tag rilis `v1.0.0`.

## 8. MULAI SEKARANG

Jika `PROGRESS.md` menunjukkan belum ada pekerjaan: mulai **Fase 0** di `plan/07-roadmap-fase.md`.
Jika sudah ada: lanjutkan dari bagian "Langkah berikutnya" di `PROGRESS.md`.

Sebelum menulis kode apa pun, balas dengan ringkasan 5 baris: fase saat ini, tugas yang akan dikerjakan, file yang akan dibaca, cara verifikasi, dan risiko utama. Lalu langsung kerjakan.
