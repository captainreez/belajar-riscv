import { test, expect } from '@playwright/test';

const PAGE = 'modul/16-hazard.html';

test.describe('M16 — Hazard, Forwarding & Prediksi Cabang', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(PAGE);
  });

  test('S2: PL2 forwarding OFF = 17 siklus, ON = 9 siklus; PL3 ON = 2 stall', async ({ page }) => {
    await page.locator('#s2').scrollIntoViewIfNeeded();
    await expect(page.getByTestId('m16-total-cycles')).toHaveText('9');
    await page.getByTestId('m16-fwd-toggle').click();
    await expect(page.getByTestId('m16-total-cycles')).toHaveText('17');
    await page.getByTestId('m16-fwd-toggle').click();
    await page.getByTestId('m16-prog-pl3').click();
    await expect(page.getByTestId('m16-stall-count')).toHaveText('2');
  });

  test('S3: PL4 memiliki sel flush dan m16-flush-cycles = 4', async ({ page }) => {
    await page.locator('#s3').scrollIntoViewIfNeeded();
    await expect(page.locator('#s3 [data-cell="flush"]').first()).toBeVisible();
    const flushes = await page.locator('#s3 [data-cell="flush"]').count();
    expect(flushes).toBeGreaterThan(0);
    await expect(page.getByTestId('m16-flush-cycles')).toHaveText('4');
  });

  test('S4: memindahkan lw t3 ke atas menghasilkan 12 siklus dan Hasil sama', async ({ page }) => {
    await page.locator('#s4').scrollIntoViewIfNeeded();
    await page.getByTestId('m16-reorder-up-4').click();
    await page.getByTestId('m16-reorder-up-3').click();
    await expect(page.getByTestId('m16-reorder-cycles')).toHaveText('12');
    await expect(page.getByTestId('m16-reorder-valid')).toHaveText('Hasil sama');
  });

  test('S5: prediktor BP1 menghasilkan 1-bit miss = 6 dan 2-bit miss = 5', async ({ page }) => {
    await page.locator('#s5').scrollIntoViewIfNeeded();
    await page.getByTestId('m16-bp-BP1').click();
    await expect(page.getByTestId('m16-bp-1bit-miss')).toHaveText('6');
    await expect(page.getByTestId('m16-bp-2bit-miss')).toHaveText('5');
  });
});
