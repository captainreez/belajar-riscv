import { test, expect } from '@playwright/test';

const PAGE = 'modul/10-kontrol.html';

test.describe('M10 — Percabangan, Loop & Lompatan', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(PAGE);
  });

  test('S2: pembanding blt vs bltu pada -1 dan 1', async ({ page }) => {
    await page.locator('#s2').scrollIntoViewIfNeeded();
    await page.getByTestId('m10-cmp-rs1').fill('-1');
    await page.getByTestId('m10-cmp-rs2').fill('1');
    await page.getByTestId('m10-cmp-blt').click();
    await expect(page.getByTestId('m10-cmp-taken')).toHaveText('DIAMBIL');
    await page.getByTestId('m10-cmp-bltu').click();
    await expect(page.getByTestId('m10-cmp-taken')).toHaveText('TIDAK');
  });

  test('S3: m10-insert-instr mengubah m10-branch-offset dari -8 ke -12', async ({ page }) => {
    await page.locator('#s3').scrollIntoViewIfNeeded();
    await expect(page.getByTestId('m10-branch-offset')).toHaveText('-8');
    await page.getByTestId('m10-insert-instr').click();
    await expect(page.getByTestId('m10-branch-offset')).toHaveText('-12');
  });

  test('S5: m10-loop-run P02-sum menghasilkan output 55 dan 37 langkah', async ({ page }) => {
    await page.locator('#s5').scrollIntoViewIfNeeded();
    await page.getByTestId('m10-loop-run').click();
    await expect(page.getByTestId('m10-console')).toHaveText('55');
    await expect(page.getByTestId('m10-steps')).toHaveText('37');
  });
});
