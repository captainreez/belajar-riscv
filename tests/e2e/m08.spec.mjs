import { test, expect } from '@playwright/test';

const PAGE = 'modul/08-aritmetika.html';

test.describe('M08 — Instruksi Aritmetika, Logika & Shift', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(PAGE);
  });

  test('S1: m08-sim-run mengisi m08-reg-t2 = 0x00000007', async ({ page }) => {
    await page.locator('#s1').scrollIntoViewIfNeeded();
    await page.getByTestId('m08-sim-run').click();
    await expect(page.getByTestId('m08-reg-t2')).toHaveText('0x00000007');
  });

  test('S3: preset 0x12345FFF menampilkan lui 0x12346 dan addi -1', async ({ page }) => {
    await page.locator('#s3').scrollIntoViewIfNeeded();
    await page.getByTestId('m08-const-preset-12345FFF').click();
    await expect(page.getByTestId('m08-const-lui')).toContainText('0x12346');
    await expect(page.getByTestId('m08-const-addi')).toContainText('-1');
  });

  test('S7: M-calc div 7 / 0 menghasilkan 0xFFFFFFFF', async ({ page }) => {
    await page.locator('#s7').scrollIntoViewIfNeeded();
    await page.getByTestId('m08-m-div').click();
    await page.getByTestId('m08-m-a').fill('7');
    await page.getByTestId('m08-m-b').fill('0');
    await expect(page.getByTestId('m08-m-result')).toHaveText('0xFFFFFFFF');
  });

  test('S8: latihan rakit ubin benar menghasilkan m08-reg-a0 = 0x0000002A', async ({ page }) => {
    await page.locator('#s8').scrollIntoViewIfNeeded();
    await page.getByTestId('m08-tile-add').click();
    await page.getByTestId('m08-tile-slli2').click();
    await page.getByTestId('m08-assemble-run').click();
    await expect(page.getByTestId('m08-reg-a0')).toHaveText('0x0000002A');
  });
});
