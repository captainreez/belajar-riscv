import { test, expect } from '@playwright/test';

const PAGE = 'modul/05-isa.html';

test.describe('M05 — ISA & Dunia RISC-V', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(PAGE);
  });

  test('S4: aktifkan m05-xlen-64 dan M,A,F,D,C,Zicsr,Zifencei menghasilkan RV64GC', async ({ page }) => {
    await page.locator('#s4').scrollIntoViewIfNeeded();
    await page.getByTestId('m05-xlen-64').click();
    for (const ext of ['A', 'F', 'D', 'C', 'Zicsr', 'Zifencei']) {
      const btn = page.getByTestId(`m05-ext-${ext}`);
      if ((await btn.getAttribute('aria-pressed')) !== 'true') {
        await btn.click();
      }
    }
    await expect(page.getByTestId('m05-variant-name')).toHaveText('RV64GC');
  });

  test('S4: mengaktifkan m05-ext-D otomatis menyalakan m05-ext-F', async ({ page }) => {
    await page.locator('#s4').scrollIntoViewIfNeeded();
    await expect(page.getByTestId('m05-ext-F')).toHaveAttribute('aria-pressed', 'false');
    await page.getByTestId('m05-ext-D').click();
    await expect(page.getByTestId('m05-ext-F')).toHaveAttribute('aria-pressed', 'true');
  });

  test('S5: peta instruksi menampilkan tepat 48 ubin RV32IM', async ({ page }) => {
    await page.locator('#s5').scrollIntoViewIfNeeded();
    await expect(page.locator('[data-testid^="m05-tile-"]')).toHaveCount(48);
  });
});
