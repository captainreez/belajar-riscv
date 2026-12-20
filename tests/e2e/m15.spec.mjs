import { test, expect } from '@playwright/test';

const PAGE = 'modul/15-pipeline.html';

test.describe('M15 — Pipelining', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(PAGE);
  });

  test('S1: m15-laundry-n = 4 mode pipeline menghasilkan 3,5 jam', async ({ page }) => {
    await page.locator('#s1').scrollIntoViewIfNeeded();
    await expect(page.getByTestId('m15-laundry-n')).toHaveValue('4');
    await expect(page.getByTestId('m15-laundry-total')).toHaveText('3,5 jam');
  });

  test('S3: grid PL1 memiliki 9 total siklus dan siklus 5 menempatkan instruksi pertama di WB', async ({ page }) => {
    await page.locator('#s3').scrollIntoViewIfNeeded();
    await expect(page.getByTestId('m15-total-cycles')).toHaveText('9');
    await page.getByTestId('m15-cycle-5').click();
    await expect(page.getByTestId('m15-snapshot-WB')).toContainText(/addi (t0|x5), (zero|x0), 1/);
  });

  test('S4: isi otomatis semua baris lalu periksa menghasilkan Benar', async ({ page }) => {
    await page.locator('#s4').scrollIntoViewIfNeeded();
    await page.getByTestId('m15-auto-all').click();
    await page.getByTestId('m15-check').click();
    await expect(page.getByTestId('m15-check-result')).toContainText('Benar');
  });
});
