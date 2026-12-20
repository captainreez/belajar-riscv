import { test, expect } from '@playwright/test';

const PAGE = 'modul/19-lanjutan.html';

test.describe('M19 — Ke Mana Selanjutnya?', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(PAGE);
  });

  test('S3: m19-trap-stepper diklik 6x menampilkan langkah mret', async ({ page }) => {
    await page.locator('#s3').scrollIntoViewIfNeeded();
    for (let i = 0; i < 6; i++) {
      await page.getByTestId('m19-trap-stepper').click();
    }
    await expect(page.getByTestId('m19-trap-step-title')).toContainText('mret');
  });

  test('S4: m19-vm-addr 0x00400123 menampilkan m19-vm-offset = 0x123', async ({ page }) => {
    await page.locator('#s4').scrollIntoViewIfNeeded();
    await page.getByTestId('m19-vm-addr').selectOption('0x00400123');
    await expect(page.getByTestId('m19-vm-offset')).toHaveText('0x123');
  });
});
