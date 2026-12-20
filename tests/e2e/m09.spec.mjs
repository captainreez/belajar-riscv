import { test, expect } from '@playwright/test';

const PAGE = 'modul/09-memori.html';

test.describe('M09 — Load, Store & Peta Memori', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(PAGE);
  });

  test('S3: m09-load-lb memberi 0xFFFFFF80 dan m09-load-lbu memberi 0x00000080', async ({ page }) => {
    await page.locator('#s3').scrollIntoViewIfNeeded();
    await page.getByTestId('m09-load-lb').click();
    await expect(page.getByTestId('m09-load-result')).toHaveText('0xFFFFFF80');
    await page.getByTestId('m09-load-lbu').click();
    await expect(page.getByTestId('m09-load-result')).toHaveText('0x00000080');
  });

  test('S4: m09-store-sb menulis DD di m09-mem-0x10010000 tanpa mengubah byte berikutnya', async ({ page }) => {
    await page.locator('#s4').scrollIntoViewIfNeeded();
    await page.getByTestId('m09-store-sb').click();
    await expect(page.getByTestId('m09-mem-0x10010000')).toHaveText('DD');
    await expect(page.getByTestId('m09-mem-0x10010001')).toHaveText('33');
  });

  test('S7: m09-index diset 3 menampilkan alamat 0x1001000C dan nilai 15', async ({ page }) => {
    await page.locator('#s7').scrollIntoViewIfNeeded();
    const slider = page.getByTestId('m09-index');
    await slider.fill('3');
    await slider.dispatchEvent('input');
    await expect(page.getByTestId('m09-index-addr')).toHaveText('0x1001000C');
    await expect(page.getByTestId('m09-index-value')).toHaveText('15');
  });
});
