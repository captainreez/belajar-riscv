// tests/e2e/m07.spec.mjs — TEMPLATE tes E2E khusus modul
import { test, expect } from '@playwright/test';

const PAGE = 'modul/07-format.html'; // relatif terhadap baseURL (tanpa "/" di depan)

test.describe('M07 — Format Instruksi & Encoding', () => {
  test.beforeEach(async ({ page }) => {
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    await page.goto(PAGE);
    test.info().annotations.push({ type: 'errors', description: JSON.stringify(errors) });
  });

  test('encoder: addi x1, x0, 5 → 0x00500093', async ({ page }) => {
    await page.locator('#s4').scrollIntoViewIfNeeded();
    await page.getByTestId('m07-mn-addi').click();
    await page.getByTestId('m07-enc-rd').selectOption('1');
    await page.getByTestId('m07-enc-rs1').selectOption('0');
    await page.getByTestId('m07-enc-imm').fill('5');
    await expect(page.getByTestId('m07-enc-hex')).toHaveText('0x00500093');
  });

  test('decoder: 402081B3 → sub x3, x1, x2', async ({ page }) => {
    await page.locator('#s5').scrollIntoViewIfNeeded();
    await page.getByTestId('m07-dec-hex').fill('402081B3');
    await expect(page.getByTestId('m07-dec-asm')).toHaveText('sub x3, x1, x2');
  });

  test('keyboard: bit dapat di-toggle dengan Spasi', async ({ page }) => {
    await page.locator('#s5').scrollIntoViewIfNeeded();
    const bit = page.getByTestId('m07-dec-bit-0');
    await bit.focus();
    const before = await bit.getAttribute('aria-checked');
    await page.keyboard.press('Space');
    await expect(bit).not.toHaveAttribute('aria-checked', before ?? '');
  });
});
