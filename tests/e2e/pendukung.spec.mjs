import { test, expect } from '@playwright/test';

test.describe('Halaman Pendukung (Referensi, Glosarium, Lab, Tentang, 404)', () => {
  test('Kartu referensi: filter B = 6 kartu, klik addi tampilkan 0x dan link #src=', async ({ page }) => {
    await page.goto('referensi/kartu-rv32i.html');
    await page.getByTestId('ref-filter-B').click();
    await expect(page.locator('[data-testid^="ref-card-"]')).toHaveCount(6);
    await page.getByTestId('ref-filter-ALL').click();
    await page.getByTestId('ref-card-addi').click();
    await expect(page.getByTestId('ref-detail')).toContainText('0x');
    await expect(page.getByTestId('ref-try-sim')).toHaveAttribute('href', /#src=/);
  });

  test('Glosarium: cari pipeline menampilkan kartu glos-pipeline', async ({ page }) => {
    await page.goto('referensi/glosarium.html');
    await page.getByTestId('glos-search').fill('pipeline');
    await expect(page.getByTestId('glos-pipeline')).toBeVisible();
  });

  test('Lab simulator dengan #src= memuat kode dari URL', async ({ page }) => {
    const src = '.text\nli a0, 77\nli a7, 1\necall';
    const b64 = Buffer.from(src, 'utf8').toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    await page.goto(`lab/simulator.html#src=${b64}`);
    await expect(page.getByTestId('sim-editor')).toHaveValue(src);
  });

  test('Tentang & 404 dapat diakses tanpa error', async ({ page }) => {
    const res1 = await page.goto('tentang.html');
    expect(res1?.status()).toBe(200);
    await expect(page.locator('h1')).toContainText('RISC-V Visual Lab');

    await page.goto('404.html');
    await expect(page.getByTestId('404-home')).toHaveAttribute('href', 'index.html');
  });
});
