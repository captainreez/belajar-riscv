import { test, expect } from '@playwright/test';

const PAGE = 'modul/06-register.html';

test.describe('M06 — Register & Konvensi ABI', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(PAGE);
  });

  test('S2: m06-toggle-abi menampilkan nama ABI a0 pada m06-reg-10', async ({ page }) => {
    await page.locator('#s2').scrollIntoViewIfNeeded();
    await page.getByTestId('m06-toggle-abi').click();
    await expect(page.locator('#s2').getByTestId('m06-reg-10')).toContainText('a0');
  });

  test('S3: mini-sim x0 next 2x menjaga m06-reg-0 = 0x00000000 dan m06-reg-5 = 0x00000007', async ({ page }) => {
    await page.locator('#s3').scrollIntoViewIfNeeded();
    const stepBtn = page.getByTestId('m06-x0sim-step');
    await stepBtn.click();
    await stepBtn.click();
    await expect(page.locator('#s3').getByTestId('m06-reg-0')).toContainText('0x00000000');
    await expect(page.locator('#s3').getByTestId('m06-reg-5')).toContainText('0x00000007');
  });

  test('S5: menempatkan s0 ke m06-bucket-callee dan cek menyatakan benar', async ({ page }) => {
    await page.locator('#s5').scrollIntoViewIfNeeded();
    await page.getByTestId('m06-chip-s0').click();
    await page.locator('#s5').getByRole('button', { name: '→ Taruh di Callee-saved' }).click();
    await expect(page.getByTestId('m06-bucket-callee')).toContainText('s0');
    await page.locator('#s5').getByRole('button', { name: 'Periksa Penempatan' }).click();
    await expect(page.getByTestId('m06-bucket-result')).toContainText('Benar 1 dari 1');
  });
});
