import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SITE_DIR = path.resolve(__dirname, '../../site');

async function collectPages() {
  const pages = ['index.html'];
  const extraPages = [
    'tentang.html',
    'lab/simulator.html',
    'referensi/kartu-rv32i.html',
    'referensi/glosarium.html',
    'dev/komponen.html',
  ];
  for (const rel of extraPages) {
    if (fs.existsSync(path.join(SITE_DIR, rel))) {
      pages.push(rel);
    }
  }

  const modulesJs = path.join(SITE_DIR, 'assets', 'js', 'data', 'modules.js');
  if (fs.existsSync(modulesJs)) {
    const mod = await import(pathToFileURL(modulesJs).href);
    const list = mod.MODULES || mod.default || [];
    for (const m of list) {
      if (m.file && fs.existsSync(path.join(SITE_DIR, m.file))) {
        pages.push(m.file);
      }
    }
  }
  return pages;
}

const PAGES = await collectPages();

for (const pagePath of PAGES) {
  test.describe(`Smoke: ${pagePath}`, () => {
    test('lulus status, console, layout, a11y, dan reduced-motion', async ({ page }) => {
      const consoleErrors = [];
      const pageErrors = [];
      const failedRequests = [];

      page.on('console', (msg) => {
        if (msg.type() === 'error') consoleErrors.push(msg.text());
      });
      page.on('pageerror', (err) => pageErrors.push(err.message));
      page.on('requestfailed', (req) => {
        failedRequests.push(`${req.url()} (${req.failure()?.errorText || 'failed'})`);
      });

      const response = await page.goto(pagePath);
      expect(response?.status()).toBe(200);

      await expect(page.locator('h1')).toHaveCount(1);

      const overflow = await page.evaluate(() => {
        return document.documentElement.scrollWidth > document.documentElement.clientWidth + 1;
      });
      expect(overflow, 'Tidak boleh ada scroll horizontal dokumen').toBe(false);

      const stages = page.locator('[data-interactive]');
      const stageCount = await stages.count();
      for (let i = 0; i < stageCount; i++) {
        const stage = stages.nth(i);
        await stage.scrollIntoViewIfNeeded();
        await expect.poll(async () => stage.locator('*').count()).toBeGreaterThan(0);
      }

      const axeResults = await new AxeBuilder({ page }).analyze();
      const seriousOrCritical = axeResults.violations.filter(
        (v) => v.impact === 'serious' || v.impact === 'critical'
      );
      expect(
        seriousOrCritical,
        `Pelanggaran axe serious/critical: ${JSON.stringify(seriousOrCritical.map((v) => v.id))}`
      ).toEqual([]);

      await page.emulateMedia({ reducedMotion: 'reduce' });
      const runningAnims = await page.evaluate(() => {
        return document
          .getAnimations()
          .filter((a) => a.playState === 'running').length;
      });
      expect(runningAnims).toBe(0);

      expect(consoleErrors).toEqual([]);
      expect(pageErrors).toEqual([]);
      expect(failedRequests).toEqual([]);
    });
  });
}
