# 06 — Git, GitHub & Deploy ke GitHub Pages

## 1. Git lokal (Fase 0)
```
git init -b main
git add -A
git commit -m "chore: scaffold project and planning docs"
```
- Commit kecil & sering. Format Conventional Commits: `feat(m07): encoder lab`, `fix(core): sign-extend B imm`, `test(golden): pipeline schedule`, `docs: update progress`, `chore(ci): pages workflow`.
- Satu modul = beberapa commit; commit terakhir modul: `feat(mXX): complete module (score 4.6)`.
- Jangan commit `node_modules/`, screenshot, laporan Playwright (lihat `.gitignore`).

## 2. Prasyarat GitHub (Fase 2)
```
gh --version
gh auth status
```
- Jika `gh` tidak ada: minta pengguna memasang (Windows: `winget install GitHub.cli`; macOS: `brew install gh`; Linux: lihat cli.github.com) lalu `gh auth login`. Berhenti dan tunggu.
- Jika belum login: minta pengguna menjalankan `gh auth login` sendiri. **Jangan** meminta token/kata sandi di chat dan jangan menyimpannya di file.
- Cek nama repo: `gh repo view <owner>/<GITHUB_REPO>`. Jika sudah ada dan bukan proyek ini → tanyakan pengguna (nama baru atau pakai yang ada).

## 3. Buat repo & push
```
gh repo create <GITHUB_REPO> --public --source=. --remote=origin --description "Belajar arsitektur komputer & RISC-V secara visual dan interaktif" --push
```

## 4. Workflow CI + deploy (`.github/workflows/deploy.yml`)
Sebelum menulis, cek versi mayor terbaru setiap action dan pakai jika lebih baru dari bawah ini:
`gh api repos/actions/checkout/releases/latest --jq .tag_name` (ulangi untuk `actions/setup-node`, `actions/configure-pages`, `actions/upload-pages-artifact`, `actions/deploy-pages`). Gunakan tag mayor (mis. `@v4`).
```yaml
name: CI & Deploy Pages
on:
  push:
    branches: [main]
  pull_request:
  workflow_dispatch:
permissions:
  contents: read
  pages: write
  id-token: write
concurrency:
  group: pages
  cancel-in-progress: false
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 'lts/*'
          cache: npm
      - run: npm ci
      - run: npx playwright install --with-deps chromium
      - run: npm run check
        env:
          CI: 'true'
      - if: failure()
        uses: actions/upload-artifact@v4
        with:
          name: playwright-report
          path: |
            playwright-report/
            test-results/
          retention-days: 7
  deploy:
    needs: test
    if: github.ref == 'refs/heads/main' && github.event_name != 'pull_request'
    runs-on: ubuntu-latest
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    steps:
      - uses: actions/checkout@v4
      - uses: actions/configure-pages@v5
      - uses: actions/upload-pages-artifact@v3
        with:
          path: site
      - id: deployment
        uses: actions/deploy-pages@v4
```
- `package-lock.json` WAJIB di-commit (dibutuhkan `npm ci`).
- Deploy hanya terjadi jika semua gerbang lulus → kualitas dijaga otomatis.

## 5. Aktifkan Pages & verifikasi
```
gh api -X POST repos/<owner>/<GITHUB_REPO>/pages -f build_type=workflow
```
- Jika respons 409 (sudah ada): `gh api -X PUT repos/<owner>/<GITHUB_REPO>/pages -f build_type=workflow`.
- Jika API gagal karena izin: minta pengguna membuka Settings → Pages → Source = "GitHub Actions".
- Pantau: `gh run list --limit 3`, `gh run watch <id>`; jika gagal: `gh run view <id> --log-failed`, perbaiki, push lagi.
- URL: `https://<owner>.github.io/<GITHUB_REPO>/`. Verifikasi:
  - `curl -sI <URL>` → `HTTP/2 200`; juga `<URL>modul/07-format.html`.
  - Smoke test terhadap situs live: `BASE_URL=<URL> npx playwright test tests/e2e/smoke.spec.mjs --project=desktop` (PowerShell: `$env:BASE_URL="<URL>"; npx playwright test …`).
- Catat URL repo & situs di `PROGRESS.md` dan README.

## 6. README.md (Fase 2, diperbarui Fase 9)
Isi: judul + tagline, tautan situs live, screenshot beranda (`docs/screenshot.png` atau dari qa), daftar fitur (20 modul, simulator, encoder/decoder, kartu referensi), cara menjalankan lokal (`npm install`, `npm run serve`), cara tes (`npm run check`), struktur folder singkat, catatan verifikasi data golden, lisensi, cara berkontribusi/melapor masalah.

## 7. Rilis (Fase 9)
```
git tag -a v1.0.0 -m "RISC-V Visual Lab v1.0.0"
git push origin main --tags
gh release create v1.0.0 --title "v1.0.0" --notes-file qa/FINAL_REPORT.md
```
Hapus banner "Beta" sebelum tag.

## 8. Larangan
- Tidak ada `git push --force` ke main, tidak ada menulis rahasia ke repo, tidak ada mengubah pengaturan repo selain Pages tanpa izin pengguna.
