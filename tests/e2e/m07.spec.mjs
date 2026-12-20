import { test, expect } from '@playwright/test';

const PAGE = 'modul/07-format.html';

test.describe('M07 — Format Instruksi & Encoding', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(PAGE);
  });

  test('S4 encoder: m07-mn-addi rd=x1 rs1=x0 imm=5 menghasilkan 0x00500093', async ({ page }) => {
    await page.locator('#s4').scrollIntoViewIfNeeded();
    await page.getByTestId('m07-mn-addi').click();
    await page.getByTestId('m07-enc-rd').selectOption('1');
    await page.getByTestId('m07-enc-rs1').selectOption('0');
    await page.getByTestId('m07-enc-imm').fill('5');
    await expect(page.getByTestId('m07-enc-hex')).toHaveText('0x00500093');
  });

  test('S5 decoder: ketik 402081B3 menghasilkan sub x3, x1, x2', async ({ page }) => {
    await page.locator('#s5').scrollIntoViewIfNeeded();
    await page.getByTestId('m07-dec-hex').fill('402081B3');
    await expect(page.getByTestId('m07-dec-asm')).toHaveText('sub x3, x1, x2');
  });

  test('S5 decoder: 00000000 menampilkan m07-dec-error mengandung 16-bit', async ({ page }) => {
    await page.locator('#s5').scrollIntoViewIfNeeded();
    await page.getByTestId('m07-dec-hex').fill('00000000');
    const err = page.getByTestId('m07-dec-error');
    await expect(err).toBeVisible();
    await expect(err).toContainText('16-bit');
  });

  test('S6 bit flip: m07-flip-30 menghasilkan sub x3, x1, x2', async ({ page }) => {
    await page.locator('#s6').scrollIntoViewIfNeeded();
    await page.getByTestId('m07-flip-30').click();
    await expect(page.getByTestId('m07-flip-asm')).toHaveText('sub x3, x1, x2');
  });
});
