import { test, expect } from '@playwright/test';

test.describe('Fase 1 — Beranda kerangka & galeri komponen', () => {
  test('beranda menampilkan 20 stasiun dan pengaturan tema/gerak bekerja', async ({ page }) => {
    await page.goto('index.html');
    await expect(page.locator('[data-testid^="home-station-"]')).toHaveCount(20);

    const menuToggle = page.locator('.shell-menu-toggle');
    if (await menuToggle.isVisible()) {
      await menuToggle.click();
    }

    const themeBtn = page.getByTestId('shell-theme-btn');
    await expect(themeBtn).toContainText('auto');
    await themeBtn.click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    await themeBtn.click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');

    const motionBtn = page.getByTestId('shell-motion-btn');
    await motionBtn.click();
    await expect(page.locator('html')).toHaveAttribute('data-motion', 'reduce');
    await expect(motionBtn).toHaveAttribute('aria-pressed', 'true');
  });

  test('galeri komponen: bitrow keyboard, number-input sync, flipcard, dan kuis', async ({ page }) => {
    await page.goto('dev/komponen.html');

    // BitRow keyboard toggle
    const bit0 = page.getByTestId('gal-bit8-0');
    await bit0.focus();
    const before = await bit0.getAttribute('aria-checked');
    await page.keyboard.press('Space');
    await expect(bit0).not.toHaveAttribute('aria-checked', before ?? '');

    // NumberInput sync dec -> hex/bin
    const dec = page.getByTestId('gal-num-dec');
    await dec.fill('-1');
    await expect(page.getByTestId('gal-num-hex')).toHaveValue('0xFF');
    await expect(page.getByTestId('gal-num-bin')).toHaveValue('1111 1111');

    // Flipcard toggle
    const flip = page.locator('#gal-flipcards .flipcard').first();
    await expect(flip).toHaveAttribute('aria-pressed', 'false');
    await flip.click();
    await expect(flip).toHaveAttribute('aria-pressed', 'true');
    await expect(flip).toContainText('Fakta');

    // Quiz MCQ submit
    await page.getByTestId('gal-demo-quiz-q0-opt-1').click();
    await page.getByTestId('gal-demo-quiz-q0-submit').click();
    await expect(page.locator('#gal-quiz [data-quiz-item="0"] .quiz__feedback')).toContainText('Tepat!');

    // Quiz order renders items cleanly (no [object HTMLDivElement])
    await expect(page.locator('#gal-quiz [data-quiz-item="2"] .quiz__order-row')).toHaveCount(3);
  });
});
