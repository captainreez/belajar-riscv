import { test, expect } from '@playwright/test';

const PAGE = 'modul/17-cache.html';

test.describe('M17 — Hierarki Memori & Cache', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(PAGE);
  });

  test('S3: konfigurasi default 64/16/1 menghasilkan index=2, offset=4, tag=26', async ({ page }) => {
    await page.locator('#s3').scrollIntoViewIfNeeded();
    await expect(page.getByTestId('m17-index-bits')).toHaveText('2');
    await expect(page.getByTestId('m17-offset-bits')).toHaveText('4');
    await expect(page.getByTestId('m17-tag-bits')).toHaveText('26');
  });

  test('S4: skenario C1, C6, C9, dan C10 menghasilkan hit/miss/memwrites sesuai golden', async ({ page }) => {
    await page.locator('#s4').scrollIntoViewIfNeeded();

    await page.getByTestId('m17-scenario').selectOption('C1-direct');
    await page.getByTestId('m17-run-all').click();
    await expect(page.getByTestId('m17-hits')).toHaveText('2');
    await expect(page.getByTestId('m17-misses')).toHaveText('6');

    await page.getByTestId('m17-scenario').selectOption('C6-thrash-2way');
    await page.getByTestId('m17-run-all').click();
    await expect(page.getByTestId('m17-hits')).toHaveText('6');

    await page.getByTestId('m17-scenario').selectOption('C9-write-back');
    await page.getByTestId('m17-run-all').click();
    await expect(page.getByTestId('m17-memwrites')).toHaveText('2');

    await page.getByTestId('m17-scenario').selectOption('C10-write-through');
    await page.getByTestId('m17-run-all').click();
    await expect(page.getByTestId('m17-memwrites')).toHaveText('3');
  });
});
