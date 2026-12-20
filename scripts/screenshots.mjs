import { chromium } from '@playwright/test';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const SITE_DIR = path.join(ROOT, 'site');
const OUT_DIR = path.join(ROOT, 'qa', 'screenshots');
const PORT = 4179;
const BASE_URL = `http://localhost:${PORT}/`;

const WIDTHS = [
  { width: 360, height: 740 },
  { width: 768, height: 1024 },
  { width: 1280, height: 800 },
];
const THEMES = ['light', 'dark'];

function discoverPages() {
  const arg = process.argv.find((a) => a.startsWith('--pages='));
  if (arg) {
    return arg.slice('--pages='.length).split(',').map((s) => s.trim()).filter(Boolean);
  }
  const pages = [];
  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.isFile() && entry.name.endsWith('.html')) {
        pages.push(path.relative(SITE_DIR, full).replace(/\\/g, '/'));
      }
    }
  };
  walk(SITE_DIR);
  return pages.sort();
}

function pageSlug(rel) {
  return rel.replace(/\.html$/, '').replace(/[\\/]/g, '__');
}

async function waitForServer(url, timeoutMs = 10_000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 150));
  }
  throw new Error(`Server tidak merespons di ${url}`);
}

const serverProc = spawn(process.execPath, [path.join(__dirname, 'serve.mjs')], {
  env: { ...process.env, PORT: String(PORT) },
  stdio: 'ignore',
});

try {
  await waitForServer(BASE_URL);
  const browser = await chromium.launch();
  const pages = discoverPages();

  for (const rel of pages) {
    const dir = path.join(OUT_DIR, pageSlug(rel));
    fs.mkdirSync(dir, { recursive: true });

    for (const vp of WIDTHS) {
      for (const theme of THEMES) {
        const context = await browser.newContext({
          viewport: vp,
          colorScheme: theme,
        });
        const page = await context.newPage();
        await page.addInitScript((t) => {
          try {
            window.localStorage.setItem('rvlab:settings:v1', JSON.stringify({ theme: t, motion: 'full', format: 'hex' }));
          } catch {
            // abaikan
          }
        }, theme);
        await page.goto(`${BASE_URL}${rel}`, { waitUntil: 'networkidle' });
        await page.evaluate((t) => {
          document.documentElement.dataset.theme = t;
        }, theme);
        const stageCount = await page.locator('[data-interactive]').count();
        for (let i = 0; i < stageCount; i++) {
          await page.locator('[data-interactive]').nth(i).scrollIntoViewIfNeeded();
        }
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.waitForTimeout(120);
        const outPath = path.join(dir, `${vp.width}-${theme}.png`);
        await page.screenshot({ path: outPath, fullPage: true });
        await context.close();
        console.log(`Screenshot: ${path.relative(ROOT, outPath).replace(/\\/g, '/')}`);
      }
    }
  }

  await browser.close();
} finally {
  serverProc.kill();
}
