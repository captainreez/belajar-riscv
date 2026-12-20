import { test, expect } from '@playwright/test';

const PAGE = 'modul/13-simulator.html';

test.describe('M13 — Simulator: Misi Praktik', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(PAGE);
  });

  test('S1: pilih P04-factorial, rakit, dan jalankan menghasilkan output 120', async ({ page }) => {
    await page.locator('#s1').scrollIntoViewIfNeeded();
    await page.getByTestId('m13-example').selectOption('P04-factorial');
    await page.getByTestId('m13-assemble').click();
    await page.getByTestId('m13-run').click();
    await expect(page.getByTestId('m13-console')).toHaveText('120');
  });

  test('S1: breakpoint di P02 menghentikan eksekusi, step menambah a0, mundur mengembalikan a0', async ({ page }) => {
    await page.locator('#s1').scrollIntoViewIfNeeded();
    await page.getByTestId('m13-example').selectOption('P02-sum');
    await page.getByTestId('m13-assemble').click();
    await page.getByTestId('m13-editor-bp-7').click();
    await page.getByTestId('m13-run').click();
    await expect(page.getByTestId('m13-reg-10')).toContainText('0x00000000');
    await page.getByTestId('m13-step').click();
    await expect(page.getByTestId('m13-reg-10')).toContainText('0x00000001');
    await page.getByTestId('m13-step-back').click();
    await expect(page.getByTestId('m13-reg-10')).toContainText('0x00000000');
  });

  test('S1: loop tak berujung berhenti di batas langkah dan UI tetap responsif', async ({ page }) => {
    await page.locator('#s1').scrollIntoViewIfNeeded();
    await page.getByTestId('m13-editor').fill('.text\nmain: j main');
    await page.getByTestId('m13-assemble').click();
    await page.getByTestId('m13-run').click();
    await expect(page.getByTestId('m13-status')).toContainText('Batas langkah');
  });

  test('S2: misi 2 diperiksa menghasilkan status Lulus', async ({ page }) => {
    await page.locator('#s2').scrollIntoViewIfNeeded();
    await page.getByTestId('m13-mission-2-check').click();
    await expect(page.getByTestId('m13-mission-2-status')).toHaveText('Lulus');
  });
});
