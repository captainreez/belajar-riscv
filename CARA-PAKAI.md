# Cara Pakai Paket Prompt Ini (untuk manusia)

1. Salin **seluruh isi** paket ini ke folder kerja kosong, misalnya `D:\Projects\riscv-visual-lab` (folder ini nanti menjadi repo GitHub).
2. Pastikan terpasang: **Node.js ≥ 22**, **Git**, dan **GitHub CLI** (`gh`). Login sekali: `gh auth login`.
3. Buka agen AI (Claude Code, Cursor, Codex, Gemini CLI, dsb.) **di folder itu**.
4. Tempel prompt pembuka ini:

```
Baca START_HERE.md lalu AGENTS.md dan PROGRESS.md. Kerjakan proyek sesuai rencana di folder plan/, mulai dari langkah berikutnya di PROGRESS.md. Ikuti quality loop di plan/05-quality-loop.md setelah setiap tugas. Perbarui PROGRESS.md sebelum berhenti.
```

5. Untuk melanjutkan di sesi baru (konteks habis / besok), tempel:

```
Lanjutkan proyek. Baca AGENTS.md dan PROGRESS.md, lalu kerjakan "Langkah berikutnya". Satu modul per sesi, jalankan npm run check sebelum commit.
```

Tips:
- Satu modul per sesi menjaga kualitas model yang lebih kecil. Jika memakai Claude Code, jalankan `/clear` di antara modul.
- Periksa `PROGRESS.md` dan `qa/scorecard.md` untuk memantau kemajuan; `qa/issues.md` berisi hal yang butuh perhatianmu.
- Folder `plan/golden/` berisi data uji yang sudah diverifikasi silang (encoding dicek dengan LLVM `llvm-mc`, program dicek dengan emulator Unicorn). Jangan diubah.
