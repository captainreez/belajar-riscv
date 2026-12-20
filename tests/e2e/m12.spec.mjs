import { test, expect } from '@playwright/test';

const PAGE = 'modul/12-assembler.html';

test.describe('M12 — Assembler: Dari Teks ke Biner', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(PAGE);
  });

  test('S2: m12-pass-stepper sampai akhir pass 1 mengisi m12-sym-loop = 0x0040000C', async ({ page }) => {
    await page.locator('#s2').scrollIntoViewIfNeeded();
    for (let i = 0; i < 5; i++) {
      await page.getByTestId('m12-pass-stepper').click();
    }
    await expect(page.getByTestId('m12-sym-loop')).toHaveText('0x0040000C');
  });

  test('S5: muat P01 dan rakit menghasilkan word auipc 0x0FC10517 di baris listing 0', async ({ page }) => {
    await page.locator('#s5').scrollIntoViewIfNeeded();
    await page.getByTestId('m12-assemble').click();
    await expect(page.getByTestId('m12-listing-0-hex')).toHaveText('0x0FC10517');
  });

  test('S5: m12-error-E01 menampilkan baris 3 dan kode imm-range', async ({ page }) => {
    await page.locator('#s5').scrollIntoViewIfNeeded();
    await page.getByTestId('m12-error-E01').click();
    await expect(page.getByTestId('m12-error-line')).toHaveText('3');
    await expect(page.getByTestId('m12-error-code')).toContainText('imm-range');
  });
});
