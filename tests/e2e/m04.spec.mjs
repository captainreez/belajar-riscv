import { test, expect } from '@playwright/test';

const PAGE = 'modul/04-alu.html';

test.describe('M04 — ALU: Otak Hitung CPU', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(PAGE);
  });

  test('S1: pilih m04-op-SUB dengan A=5, B=7 menghasilkan 0xFFFFFFFE', async ({ page }) => {
    await page.locator('#s1').scrollIntoViewIfNeeded();
    await page.getByTestId('m04-op-SUB').click();
    await expect(page.getByTestId('m04-result-hex')).toHaveText('0xFFFFFFFE');
  });

  test('S4: preset m04-slt-preset menghasilkan SLT = 1 dan SLTU = 0', async ({ page }) => {
    await page.locator('#s4').scrollIntoViewIfNeeded();
    await page.getByTestId('m04-slt-preset').click();
    await expect(page.getByTestId('m04-slt')).toHaveText('1');
    await expect(page.getByTestId('m04-sltu')).toHaveText('0');
  });

  test('S5: m04-shift-amount 33 + SLL pada A=1 menghasilkan 0x00000002', async ({ page }) => {
    await page.locator('#s5').scrollIntoViewIfNeeded();
    const s5 = page.locator('#s5');
    await s5.getByRole('button', { name: 'Preset: 1 SLL 33' }).click();
    await expect(page.getByTestId('m04-shift-amount')).toHaveValue('33');
    await expect(page.getByTestId('m04-shift-result')).toHaveText('0x00000002');
  });
});
