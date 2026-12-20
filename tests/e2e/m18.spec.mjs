import { test, expect } from '@playwright/test';

const PAGE = 'modul/18-performa.html';

test.describe('M18 — Mengukur Performa', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(PAGE);
  });

  test('S1, S3, S4, S5: nilai preset default sesuai 04-referensi & golden', async ({ page }) => {
    await page.locator('#s1').scrollIntoViewIfNeeded();
    await expect(page.getByTestId('m18-cputime')).toHaveText('0,75 s');

    await page.locator('#s3').scrollIntoViewIfNeeded();
    await expect(page.getByTestId('m18-avg-cpi')).toHaveText('1,3');

    await page.locator('#s4').scrollIntoViewIfNeeded();
    await expect(page.getByTestId('m18-amdahl')).toHaveText('2,5×');

    await page.locator('#s5').scrollIntoViewIfNeeded();
    await expect(page.getByTestId('m18-duel-speedup')).toContainText('1,89');
  });
});
