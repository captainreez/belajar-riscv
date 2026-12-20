import { test, expect } from '@playwright/test';

const PAGE = 'modul/14-single-cycle.html';

test.describe('M14 — Datapath Single-Cycle', () => {
  test('S2: lw mengaktifkan dmem_res dan mematikan rd2_dmem; sw menampilkan MemWrite = 1; beq taken/not', async ({ page }) => {
    await page.goto(PAGE);
    await page.locator('#s2').scrollIntoViewIfNeeded();

    await page.getByTestId('m14-instr-lw').click();
    await expect(page.locator('#s2 [data-wire="dmem_res"]')).toHaveClass(/is-active/);
    await expect(page.locator('#s2 [data-wire="rd2_dmem"]')).not.toHaveClass(/is-active/);

    await page.getByTestId('m14-instr-sw').click();
    await expect(page.getByTestId('m14-tag-MemWrite')).toContainText('1');

    await page.getByTestId('m14-instr-beq-taken').click();
    await expect(page.locator('#s2 [data-wire="target_pcmux"]')).toHaveClass(/is-active/);

    await page.getByTestId('m14-instr-beq-not').click();
    await expect(page.locator('#s2 [data-wire="target_pcmux"]')).not.toHaveClass(/is-active/);
    await expect(page.locator('#s2 [data-wire="pc4_to_pcmux"]')).toHaveClass(/is-active/);
  });

  test('S5: detektif bug ?fault=RegWrite menerima jawaban m14-fault-RegWrite dengan Benar', async ({ page }) => {
    await page.goto(`${PAGE}?fault=RegWrite`);
    await page.locator('#s5').scrollIntoViewIfNeeded();
    await page.getByTestId('m14-fault-RegWrite').click();
    await expect(page.getByTestId('m14-fault-result')).toContainText('Benar');
  });
});
