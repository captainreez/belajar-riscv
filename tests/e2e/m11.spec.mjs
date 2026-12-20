import { test, expect } from '@playwright/test';

const PAGE = 'modul/11-fungsi.html';

test.describe('M11 — Fungsi, Stack & Konvensi Pemanggilan', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(PAGE);
  });

  test('S1: m11-call-run mencetak 49 di konsol', async ({ page }) => {
    await page.locator('#s1').scrollIntoViewIfNeeded();
    await page.getByTestId('m11-call-run').click();
    await expect(page.locator('#s1').getByTestId('m11-console')).toHaveText('49');
  });

  test('S4: m11-fact-run P04-factorial mencetak 120 dan sp kembali ke 0x7FFFEFFC', async ({ page }) => {
    await page.locator('#s4').scrollIntoViewIfNeeded();
    await page.getByTestId('m11-fact-run').click();
    await expect(page.locator('#s4').getByTestId('m11-console')).toHaveText('120');
    await expect(page.getByTestId('m11-reg-sp')).toHaveText('0x7FFFEFFC');
  });

  test('S5: klik m11-bug1-line mengaktifkan m11-bug1-fix dan perbaikan menghasilkan output 42', async ({ page }) => {
    await page.locator('#s5').scrollIntoViewIfNeeded();
    await expect(page.getByTestId('m11-bug1-fix')).toBeDisabled();
    await page.getByTestId('m11-bug1-line').click();
    await expect(page.getByTestId('m11-bug1-fix')).toBeEnabled();
    await page.getByTestId('m11-bug1-fix').click();
    await expect(page.getByTestId('m11-bug1-out')).toContainText('42');
  });
});
