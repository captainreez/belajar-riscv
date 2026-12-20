import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const SITE_DIR = path.join(ROOT, 'site');
const GOLDEN_DIR = path.join(ROOT, 'plan', 'golden');

const BUDGET = {
  htmlBytes: 60 * 1024,
  cssBytes: 80 * 1024,
  jsBytes: 250 * 1024,
  rasterBytes: 150 * 1024,
};

const RASTER_EXTS = new Set(['.png', '.jpg', '.jpeg', '.webp', '.gif', '.ico']);

const errors = [];

function addError(file, message) {
  errors.push(`${file}: ${message}`);
}

function walkFiles(dir) {
  if (!fs.existsSync(dir)) return [];
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(full));
    } else if (entry.isFile()) {
      results.push(full);
    }
  }
  return results;
}

function relFromRoot(p) {
  return path.relative(ROOT, p).replace(/\\/g, '/');
}

function checkGoldenChecksums() {
  const checksumPath = path.join(GOLDEN_DIR, 'CHECKSUMS.sha256');
  if (!fs.existsSync(checksumPath)) {
    addError('plan/golden/CHECKSUMS.sha256', 'file checksum tidak ditemukan');
    return;
  }

  const lines = fs
    .readFileSync(checksumPath, 'utf8')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const expected = new Map();
  for (const line of lines) {
    const match = /^([a-fA-F0-9]{64})\s+(.+)$/.exec(line);
    if (!match) {
      addError('plan/golden/CHECKSUMS.sha256', `baris tidak valid: "${line}"`);
      continue;
    }
    expected.set(match[2].trim(), match[1].toLowerCase());
  }

  const jsonFiles = fs
    .readdirSync(GOLDEN_DIR)
    .filter((f) => f.endsWith('.json'))
    .sort();

  for (const name of jsonFiles) {
    if (!expected.has(name)) {
      addError(`plan/golden/${name}`, 'tidak terdaftar di CHECKSUMS.sha256');
    }
  }

  for (const [name, expHash] of expected.entries()) {
    const filePath = path.join(GOLDEN_DIR, name);
    if (!fs.existsSync(filePath)) {
      addError(`plan/golden/${name}`, 'file tercantum di CHECKSUMS.sha256 tetapi hilang');
      continue;
    }
    const raw = fs.readFileSync(filePath, 'utf8').replace(/\r\n/g, '\n');
    const actual = crypto.createHash('sha256').update(raw, 'utf8').digest('hex');
    if (actual !== expHash) {
      addError(`plan/golden/${name}`, `checksum tidak cocok (expected ${expHash}, got ${actual})`);
    }
  }
}

function stripComments(code) {
  return code.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
}

function collectStaticJsDeps(entryFile, visited = new Set()) {
  const abs = path.resolve(entryFile);
  if (visited.has(abs) || !fs.existsSync(abs)) return visited;
  visited.add(abs);

  const content = fs.readFileSync(abs, 'utf8');
  const importRe = /(?:import|export)\s+(?:[\s\S]*?\s+from\s+)?['"]([^'"]+)['"]|import\s*\(\s*['"]([^'"]+)['"]\s*\)/g;
  let m;
  while ((m = importRe.exec(content)) !== null) {
    const spec = m[1] || m[2];
    if (!spec || (!spec.startsWith('./') && !spec.startsWith('../'))) continue;
    const depPath = path.resolve(path.dirname(abs), spec.split('?')[0].split('#')[0]);
    collectStaticJsDeps(depPath, visited);
  }
  return visited;
}

function resolveLocalTarget(htmlFile, rawRef) {
  const cleaned = rawRef.split('#')[0].split('?')[0].trim();
  if (!cleaned) return null;
  if (/^(https?:|mailto:|tel:|data:|javascript:)/i.test(cleaned)) return null;

  const is404 = path.basename(htmlFile) === '404.html';
  const baseDir = cleaned.startsWith('/') && is404
    ? SITE_DIR
    : path.dirname(htmlFile);
  const rel = cleaned.startsWith('/') ? cleaned.slice(1) : cleaned;
  let target = path.resolve(baseDir, rel);
  if (cleaned.endsWith('/') || (fs.existsSync(target) && fs.statSync(target).isDirectory())) {
    target = path.join(target, 'index.html');
  }
  return target;
}

function checkModuleContract(filePath, html) {
  const rel = relFromRoot(filePath);
  const checks = [
    [/<html\b[^>]*\blang=["']id["']/i, 'wajib <html lang="id">'],
    [/<body\b[^>]*\bdata-page=["']module["']/i, 'wajib data-page="module" pada <body>'],
    [/<body\b[^>]*\bdata-module-id=["']m\d{2}["']/i, 'wajib data-module-id="mNN" pada <body>'],
    [/class=["'][^"']*\bskip-link\b[^"']*["']/i, 'wajib skip link'],
    [/<header\b[^>]*\bdata-shell=["']header["']/i, 'wajib <header data-shell="header">'],
    [/<main\b[^>]*\bid=["']konten["']/i, 'wajib <main id="konten">'],
    [/<footer\b[^>]*\bdata-shell=["']footer["']/i, 'wajib <footer data-shell="footer">'],
    [/\bdata-hero\b/i, 'wajib section[data-hero]'],
    [/<h1\b/i, 'wajib <h1>'],
    [/\bdata-objectives\b/i, 'wajib ul[data-objectives]'],
    [/<nav\b[^>]*\bdata-toc\b/i, 'wajib <nav data-toc>'],
    [/\bdata-summary\b/i, 'wajib section[data-summary]'],
    [/\bdata-misconceptions\b/i, 'wajib section[data-misconceptions]'],
    [/\bdata-module-nav\b/i, 'wajib nav[data-module-nav]'],
    [/<noscript\b/i, 'wajib <noscript>'],
  ];

  for (const [re, msg] of checks) {
    if (!re.test(html)) addError(rel, `kontrak modul: ${msg}`);
  }

  const sceneMatches = html.match(/<section\b[^>]*class=["'][^"']*\bscene\b[^"']*["'][^>]*>/gi) || [];
  if (sceneMatches.length < 4) {
    addError(rel, `kontrak modul: minimal 4 section.scene (ditemukan ${sceneMatches.length})`);
  }
  for (const tag of sceneMatches) {
    if (!/\bdata-section=["']s\d+["']/i.test(tag) || !/\bid=["']s\d+["']/i.test(tag)) {
      addError(rel, `kontrak modul: section.scene wajib memiliki id="sN" dan data-section="sN" (${tag})`);
    }
  }

  const sceneTextCount = (html.match(/\bclass=["'][^"']*\bscene-text\b[^"']*["']/gi) || []).length;
  const stageCount = (html.match(/\bdata-interactive\b/gi) || []).length;
  const narratorCount = (html.match(/\bdata-narrator\b/gi) || []).length;
  const liveCount = (html.match(/\baria-live=["']polite["']/gi) || []).length;

  if (sceneTextCount < sceneMatches.length) {
    addError(rel, `kontrak modul: setiap section.scene wajib memiliki .scene-text`);
  }
  if (stageCount < sceneMatches.length) {
    addError(rel, `kontrak modul: setiap section.scene wajib memiliki [data-interactive]`);
  }
  if (narratorCount < sceneMatches.length || liveCount < sceneMatches.length) {
    addError(rel, `kontrak modul: setiap section.scene wajib memiliki .narrator[data-narrator][aria-live="polite"]`);
  }

  const checkpointCount = (html.match(/\bdata-quiz=["']checkpoint["']/gi) || []).length;
  const finalCount = (html.match(/\bdata-quiz=["']final["']/gi) || []).length;
  if (checkpointCount < 1) {
    addError(rel, 'kontrak modul: minimal 1 [data-quiz="checkpoint"]');
  }
  if (finalCount !== 1) {
    addError(rel, `kontrak modul: wajib tepat 1 [data-quiz="final"] (ditemukan ${finalCount})`);
  }
}

async function checkModulesSync() {
  const modulesDataPath = path.join(SITE_DIR, 'assets', 'js', 'data', 'modules.js');
  const modulDir = path.join(SITE_DIR, 'modul');
  const modulHtmlFiles = fs.existsSync(modulDir)
    ? fs.readdirSync(modulDir).filter((f) => f.endsWith('.html')).sort()
    : [];

  if (!fs.existsSync(modulesDataPath)) {
    if (modulHtmlFiles.length > 0) {
      addError('site/modul/', 'ada file modul HTML tetapi site/assets/js/data/modules.js belum ada');
    }
    return;
  }

  const mod = await import(pathToFileURL(modulesDataPath).href);
  const list = mod.MODULES || mod.default || [];
  if (!Array.isArray(list)) {
    addError('site/assets/js/data/modules.js', 'MODULES harus berupa array');
    return;
  }

  const registeredFiles = new Map();
  for (const item of list) {
    if (!item.file) {
      addError('site/assets/js/data/modules.js', `entri modul ${item.id || '?'} tidak punya properti file`);
      continue;
    }
    const target = path.join(SITE_DIR, item.file);
    registeredFiles.set(path.resolve(target), item);
    if (item.ready !== false && !fs.existsSync(target)) {
      addError('site/assets/js/data/modules.js', `file modul ready tidak ditemukan: ${item.file}`);
    }
  }

  for (const f of modulHtmlFiles) {
    const abs = path.resolve(path.join(modulDir, f));
    const entry = registeredFiles.get(abs);
    if (!entry) {
      addError(`site/modul/${f}`, 'file modul HTML tidak terdaftar di data/modules.js');
    } else if (entry.ready === false) {
      addError(`site/modul/${f}`, 'file modul sudah ada tetapi masih ditandai ready: false di data/modules.js');
    }
  }
}

function checkSiteFiles() {
  const files = walkFiles(SITE_DIR);
  const pageReports = [];

  for (const file of files) {
    const rel = relFromRoot(file);
    const ext = path.extname(file).toLowerCase();
    const isText = ['.html', '.css', '.js', '.mjs', '.svg', '.json'].includes(ext);
    if (!isText) continue;

    const content = fs.readFileSync(file, 'utf8');
    const is404 = path.basename(file) === '404.html';

    // Forbidden root-relative paths
    if (!is404) {
      if (/\b(?:href|src)\s*=\s*["']\//i.test(content)) {
        addError(rel, 'terdapat path absolut diawali "/" pada href/src (wajib path relatif)');
      }
      if (/url\(\s*["']?\//i.test(content)) {
        addError(rel, 'terdapat url(/...) absolut (wajib path relatif)');
      }
    } else if (ext === '.html' && !/<base\b[^>]*\bhref\s*=/i.test(content)) {
      addError(rel, '404.html wajib memiliki <base href=...>');
    }

    // Forbidden external scripts/styles/fonts
    if (/<script\b[^>]*\bsrc\s*=\s*["']https?:\/\//i.test(content)) {
      addError(rel, 'dilarang memuat <script> eksternal');
    }
    if (/<link\b[^>]*\bhref\s*=\s*["']https?:\/\//i.test(content)) {
      addError(rel, 'dilarang memuat <link> eksternal');
    }
    if (/@import\s+(?:url\(\s*)?["']?https?:\/\//i.test(content)) {
      addError(rel, 'dilarang memakai @import eksternal');
    }
    if (/fonts\.googleapis\.com|fonts\.gstatic\.com|use\.typekit\.net/i.test(content)) {
      addError(rel, 'dilarang memakai font eksternal');
    }

    // Forbidden placeholder/todo text (except placeholder="...")
    const withoutPlaceholders = content.replace(/\bplaceholder\s*=\s*(?:"[^"]*"|'[^']*')/gi, '');
    const forbiddenMatch = /\b(TODO|FIXME|lorem|ipsum|TBD)\b/i.exec(withoutPlaceholders);
    if (forbiddenMatch) {
      addError(rel, `terdapat teks terlarang "${forbiddenMatch[1]}"`);
    }

    // Pure core/ JS check
    if (rel.startsWith('site/assets/js/core/') && (ext === '.js' || ext === '.mjs')) {
      const codeOnly = stripComments(content);
      const domMatch = /\b(document|window|localStorage|navigator)\b/.exec(codeOnly);
      if (domMatch) {
        addError(rel, `modul core/ dilarang mengakses "${domMatch[1]}"`);
      }
    }

    // HTML checks: local links, module contract, and page budgets
    if (ext === '.html') {
      const attrRe = /\b(href|src)\s*=\s*(?:"([^"]*)"|'([^']*)')/gi;
      const cssFiles = new Set();
      const jsEntries = new Set();
      const rasterFiles = new Set();
      let match;

      while ((match = attrRe.exec(content)) !== null) {
        const attr = match[1].toLowerCase();
        const val = (match[2] ?? match[3] ?? '').trim();
        if (!val || val.startsWith('#')) continue;
        if (attr === 'href' && /^(https?:|mailto:|tel:|data:|javascript:)/i.test(val)) continue;
        if (attr === 'src' && /^(data:)/i.test(val)) continue;

        const target = resolveLocalTarget(file, val);
        if (target && !fs.existsSync(target)) {
          addError(rel, `target ${attr}="${val}" tidak ditemukan (${relFromRoot(target)})`);
          continue;
        }
        if (target && fs.existsSync(target)) {
          const targetExt = path.extname(target).toLowerCase();
          if (targetExt === '.css') cssFiles.add(target);
          if (targetExt === '.js' || targetExt === '.mjs') jsEntries.add(target);
          if (RASTER_EXTS.has(targetExt)) rasterFiles.add(target);
        }
      }

      if (rel.startsWith('site/modul/')) {
        checkModuleContract(file, content);
      }

      const htmlBytes = Buffer.byteLength(content, 'utf8');
      let cssBytes = 0;
      for (const c of cssFiles) cssBytes += fs.statSync(c).size;

      const allJs = new Set();
      for (const j of jsEntries) collectStaticJsDeps(j, allJs);
      let jsBytes = 0;
      for (const j of allJs) jsBytes += fs.statSync(j).size;

      let rasterBytes = 0;
      for (const r of rasterFiles) rasterBytes += fs.statSync(r).size;

      if (htmlBytes > BUDGET.htmlBytes) {
        addError(rel, `ukuran HTML ${(htmlBytes / 1024).toFixed(1)} KB melebihi batas 60 KB`);
      }
      if (cssBytes > BUDGET.cssBytes) {
        addError(rel, `total CSS ${(cssBytes / 1024).toFixed(1)} KB melebihi batas 80 KB`);
      }
      if (jsBytes > BUDGET.jsBytes) {
        addError(rel, `total JS ${(jsBytes / 1024).toFixed(1)} KB melebihi batas 250 KB`);
      }
      if (rasterBytes > BUDGET.rasterBytes) {
        addError(rel, `total raster ${(rasterBytes / 1024).toFixed(1)} KB melebihi batas 150 KB`);
      }

      pageReports.push({
        rel,
        htmlKB: (htmlBytes / 1024).toFixed(1),
        cssKB: (cssBytes / 1024).toFixed(1),
        jsKB: (jsBytes / 1024).toFixed(1),
        rasterKB: (rasterBytes / 1024).toFixed(1),
      });
    }
  }

  return pageReports;
}

checkGoldenChecksums();
await checkModulesSync();
const reports = checkSiteFiles();

console.log('Laporan ukuran halaman:');
for (const r of reports) {
  console.log(`  - ${r.rel}: HTML ${r.htmlKB} KB | CSS ${r.cssKB} KB | JS ${r.jsKB} KB | Raster ${r.rasterKB} KB`);
}

if (errors.length > 0) {
  console.error(`\ncheck:static GAGAL (${errors.length} pelanggaran):`);
  for (const err of errors) {
    console.error(`  ✗ ${err}`);
  }
  process.exit(1);
}

console.log(`\ncheck:static LULUS (${reports.length} halaman diperiksa, checksum golden valid).`);
