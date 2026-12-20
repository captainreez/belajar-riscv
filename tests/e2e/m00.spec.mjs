import { test, expect } from '@playwright/test';

const PAGE = 'modul/00-pengantar.html';

test.describe('M00 — Dari Kode ke Transistor', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(PAGE);
  });

  test('S1: m00-layer-next diklik 6x menampilkan lapisan Transistor dan encoder machine code', async ({ page }) => {
    await page.locator('#s1').scrollIntoViewIfNeeded();
    const nextBtn = page.getByTestId('m00-layer-next');
    await nextBtn.click();
    await nextBtn.click();
    await expect(page.getByTestId('m00-s1-stage')).toContainText('0x006283B3');
    for (let i = 0; i < 4; i++) {
      await nextBtn.click();
    }
    await expect(page.getByTestId('m00-layer-title')).toContainText('Transistor');

    // Keyboard ArrowUp moves back to Gerbang without losing focus
    await page.locator('.m00-layer-btn[aria-current="step"]').focus();
    await page.keyboard.press('ArrowUp');
    await expect(page.getByTestId('m00-layer-title')).toContainText('Gerbang');
  });

  test('S3: m00-cycle-stepper diklik next 12x menghasilkan t2 = 12', async ({ page }) => {
    await page.locator('#s3').scrollIntoViewIfNeeded();
    const stepper = page.getByTestId('m00-cycle-stepper');
    const nextBtn = stepper.getByRole('button', { name: 'Langkah maju' });
    for (let i = 0; i < 12; i++) {
      await nextBtn.click();
    }
    await expect(page.getByTestId('m00-reg-t2')).toHaveText('12');
    await expect(page.getByTestId('m00-s3-stage')).toContainText('0x0040000C');
  });

  test('S4: m00-race-start memunculkan m00-race-same setelah selesai', async ({ page }) => {
    await page.locator('#s4').scrollIntoViewIfNeeded();
    await page.getByTestId('m00-race-start').click();
    await expect(page.getByTestId('m00-race-same')).toBeVisible({ timeout: 5000 });
  });
});
