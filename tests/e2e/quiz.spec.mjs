import { test, expect } from '@playwright/test';

test.describe('Alur kuis akhir & status selesai di beranda', () => {
  test('menyelesaikan semua section & kuis akhir M00 menandai M00 Selesai di beranda', async ({ page }) => {
    await page.goto('modul/00-pengantar.html');

    // Interaksi setiap stage s1..s5 untuk menandai semua section dilihat
    for (const sid of ['s1', 's2', 's3', 's4', 's5']) {
      const stage = page.getByTestId(`m00-${sid}-stage`);
      await stage.scrollIntoViewIfNeeded();
      await stage.locator('button:not([disabled])').first().click();
    }

    // Jawab seluruh 6 soal kuis akhir M00
    await page.locator('[data-quiz="final"]').scrollIntoViewIfNeeded();
    // Q0: ISA (opt 1)
    await page.getByTestId('m00-final-q0-opt-1').click();
    await page.getByTestId('m00-final-q0-submit').click();
    // Q1: di memori, bersama data (opt 1)
    await page.getByTestId('m00-final-q1-opt-1').click();
    await page.getByTestId('m00-final-q1-submit').click();
    // Q2: order Fetch, Decode, Execute, Update PC — submit langsung (meski salah 1 soal, skor 5/6 = 83% >= 70%)
    await page.getByTestId('m00-final-q2-submit').click();
    // Q3: alamat instruksi (opt 1)
    await page.getByTestId('m00-final-q3-opt-1').click();
    await page.getByTestId('m00-final-q3-submit').click();
    // Q4: bisa keduanya (opt 2)
    await page.getByTestId('m00-final-q4-opt-2').click();
    await page.getByTestId('m00-final-q4-submit').click();
    // Q5: hasil sama, waktu beda (opt 1)
    await page.getByTestId('m00-final-q5-opt-1').click();
    await page.getByTestId('m00-final-q5-submit').click();

    await expect(page.locator('[data-quiz="final"] .quiz__summary')).toBeVisible();
    await expect(page.locator('[data-quiz="final"] .quiz__summary')).toContainText('Lulus!');

    await page.goto('index.html');
    await expect(page.getByTestId('home-station-m00')).toContainText('Selesai');
    await expect(page.locator('#home-progress-summary')).toContainText('1 dari 20 modul selesai.');
  });
});
