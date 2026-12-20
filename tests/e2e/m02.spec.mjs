import { test, expect } from '@playwright/test';

const PAGE = 'modul/02-logika.html';

test.describe('M02 — Gerbang Logika & Rangkaian Kombinasional', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(PAGE);
  });

  test('S1: gerbang AND input A dan B diklik menghasilkan out = 1 dan menjaga fokus keyboard', async ({ page }) => {
    await page.locator('#s1').scrollIntoViewIfNeeded();
    const btnA = page.getByTestId('m02-gate-and-in-a');
    await btnA.focus();
    await page.keyboard.press('Enter');
    await expect(btnA).toBeFocused();
    await page.getByTestId('m02-gate-and-in-b').click();
    await expect(page.getByTestId('m02-gate-and-out')).toHaveText('1');
  });

  test('S4: ripple adder preset 0x0F + 0x01 menghasilkan 0x10', async ({ page }) => {
    await page.locator('#s4').scrollIntoViewIfNeeded();
    await page.getByTestId('m02-rca-preset-0F01').click();
    await page.getByTestId('m02-rca-run').click();
    await expect(page.getByTestId('m02-rca-sum')).toHaveText('0x10');
  });

  test('S5: mux 4:1 select diatur ke 2 menampilkan nilai input 2', async ({ page }) => {
    await page.locator('#s5').scrollIntoViewIfNeeded();
    await page.getByTestId('m02-mux4-sel').selectOption('2');
    await expect(page.getByTestId('m02-mux4-out')).toHaveText('0xCAFEBABE');
  });
});
