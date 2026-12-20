import { test, expect } from '@playwright/test';

const PAGE = 'modul/01-bilangan.html';

test.describe('M01 — Bilangan & Representasi Data', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(PAGE);
  });

  test('S1: klik bit 5, 3, 1 menghasilkan desimal 42', async ({ page }) => {
    await page.locator('#s1').scrollIntoViewIfNeeded();
    const bits = page.getByTestId('m01-bits-8');
    await bits.locator('[data-bit="5"]').click();
    await bits.locator('[data-bit="3"]').click();
    await bits.locator('[data-bit="1"]').click();
    await expect(page.getByTestId('m01-bits-dec')).toHaveText('42');
  });

  test('S2: ketik 0xFF memperbarui m01-num-bin menjadi 1111 1111 dan input salah ditolak ramah', async ({ page }) => {
    await page.locator('#s2').scrollIntoViewIfNeeded();
    const hexInput = page.getByTestId('m01-num-hex');
    await hexInput.fill('0xFF');
    await expect(page.getByTestId('m01-num-bin')).toHaveValue(/1111 1111$/);
    await hexInput.fill('ZZZ');
    await expect(hexInput).toHaveAttribute('aria-invalid', 'true');
  });

  test('S3: mode 8-bit slider menjaga fokus saat digeser', async ({ page }) => {
    await page.locator('#s3').scrollIntoViewIfNeeded();
    await page.getByRole('button', { name: '8 bit (Garis)' }).click();
    const slider = page.getByLabel('Geser nilai 8-bit');
    await slider.focus();
    await page.keyboard.press('ArrowRight');
    await expect(slider).toBeFocused();
  });

  test('S4: preset 0x7F + 0x01 menyalakan flag V dan mematikan flag C', async ({ page }) => {
    await page.locator('#s4').scrollIntoViewIfNeeded();
    await page.getByTestId('m01-add-preset-0x7F').click();
    await page.getByTestId('m01-add-run').click();
    await expect(page.getByTestId('m01-flag-v')).toHaveAttribute('data-on', '1');
    await expect(page.getByTestId('m01-flag-c')).toHaveAttribute('data-on', '0');
  });

  test('S6: simpan little-endian menempatkan byte 78 di 0x1000', async ({ page }) => {
    await page.locator('#s6').scrollIntoViewIfNeeded();
    await page.getByTestId('m01-endian-store').click();
    await expect(page.getByTestId('m01-mem-0x1000')).toHaveText('78');
  });
});
