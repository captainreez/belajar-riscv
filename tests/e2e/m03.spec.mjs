import { test, expect } from '@playwright/test';

const PAGE = 'modul/03-sekuensial.html';

test.describe('M03 — Rangkaian Sekuensial & Clock', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(PAGE);
  });

  test('S2: m03-dff-d ON tidak langsung mengubah m03-dff-q sebelum m03-clock-tick', async ({ page }) => {
    await page.locator('#s2').scrollIntoViewIfNeeded();
    await page.getByTestId('m03-dff-d').click();
    await expect(page.getByTestId('m03-dff-q')).toHaveText('0');
    await page.getByTestId('m03-clock-tick').click();
    await expect(page.getByTestId('m03-dff-q')).toHaveText('1');
  });

  test('S3: m03-reg-we OFF menahan nilai m03-reg-q saat D diubah dan tik clock', async ({ page }) => {
    await page.locator('#s3').scrollIntoViewIfNeeded();
    const weBtn = page.getByTestId('m03-reg-we');
    await weBtn.click();
    await expect(weBtn).toHaveAttribute('aria-pressed', 'false');
    await page.getByTestId('m03-reg-d-0').click();
    await page.getByTestId('m03-reg-tick').click();
    await expect(page.getByTestId('m03-reg-q')).toHaveText('0x00');
  });

  test('S4: atur m03-freq ke 2 GHz dan m03-delay 750 ps memunculkan pelanggaran timing', async ({ page }) => {
    await page.locator('#s4').scrollIntoViewIfNeeded();
    const freqSlider = page.getByTestId('m03-freq');
    const delaySlider = page.getByTestId('m03-delay');
    await freqSlider.fill('2');
    await freqSlider.dispatchEvent('input');
    await delaySlider.fill('750');
    await delaySlider.dispatchEvent('input');
    await expect(page.getByTestId('m03-timing-violation')).toBeVisible();
  });
});
