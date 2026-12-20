const STORAGE_KEY = 'rvlab:progress:v1';

function createEmptyProgress() {
  return {
    modules: {},
    lastVisited: null,
    badges: [],
  };
}

let memoryProgress = createEmptyProgress();
const listeners = new Set();

function normalize(raw) {
  if (!raw || typeof raw !== 'object') return createEmptyProgress();
  return {
    modules: raw.modules && typeof raw.modules === 'object' ? raw.modules : {},
    lastVisited: typeof raw.lastVisited === 'string' ? raw.lastVisited : null,
    badges: Array.isArray(raw.badges) ? raw.badges : [],
  };
}

/**
 * Mengambil seluruh data progres belajar pengguna.
 * @returns {{ modules: Record<string, object>, lastVisited: string | null, badges: string[] }} Data progres.
 */
export function getProgress() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return normalize(memoryProgress);
    return normalize(JSON.parse(raw));
  } catch {
    return normalize(memoryProgress);
  }
}

function saveProgress(data) {
  const clean = normalize(data);
  memoryProgress = clean;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(clean));
  } catch {
    // Fallback memori saja
  }
  listeners.forEach((fn) => fn(clean));
  return clean;
}

function ensureModuleEntry(progress, moduleId) {
  if (!progress.modules[moduleId]) {
    progress.modules[moduleId] = {
      sectionsSeen: [],
      quiz: {},
      completed: false,
      completedAt: null,
    };
  }
  const entry = progress.modules[moduleId];
  if (!Array.isArray(entry.sectionsSeen)) entry.sectionsSeen = [];
  if (!entry.quiz || typeof entry.quiz !== 'object') entry.quiz = {};
  return entry;
}

function evaluateCompletion(progress, moduleId, totalSections) {
  const entry = ensureModuleEntry(progress, moduleId);
  const seenCount = entry.sectionsSeen.length;
  const finalBest = entry.quiz?.final?.best ?? 0;
  const allSeen = totalSections > 0 ? seenCount >= totalSections : seenCount > 0;
  if (allSeen && finalBest >= 70 && !entry.completed) {
    entry.completed = true;
    entry.completedAt = new Date().toISOString();
  }

  const badgeRules = [
    ['bit-master', () => Boolean(progress.modules.m01?.completed)],
    ['perakit', () => Boolean(progress.modules.m12?.completed)],
    ['pipeline-pro', () => Boolean(progress.modules.m16?.completed)],
    ['raja-cache', () => Boolean(progress.modules.m17?.completed)],
  ];
  for (const [badge, check] of badgeRules) {
    if (check() && !progress.badges.includes(badge)) {
      progress.badges.push(badge);
    }
  }
}

/**
 * Mencatat modul terakhir yang dikunjungi.
 * @param {string} moduleId - ID modul, misalnya 'm07'.
 */
export function markModuleVisited(moduleId) {
  if (!moduleId) return;
  const progress = getProgress();
  ensureModuleEntry(progress, moduleId);
  progress.lastVisited = moduleId;
  saveProgress(progress);
}

/**
 * Menandai suatu section telah dilihat atau diinteraksi.
 * @param {string} moduleId - ID modul.
 * @param {string} sectionId - ID section, misalnya 's1'.
 * @param {number} [totalSections=0] - Jumlah total section dalam modul.
 */
export function markSectionSeen(moduleId, sectionId, totalSections = 0) {
  if (!moduleId || !sectionId) return;
  const progress = getProgress();
  const entry = ensureModuleEntry(progress, moduleId);
  if (!entry.sectionsSeen.includes(sectionId)) {
    entry.sectionsSeen.push(sectionId);
  }
  evaluateCompletion(progress, moduleId, totalSections);
  saveProgress(progress);
}

/**
 * Menyimpan hasil kuis checkpoint atau kuis akhir.
 * @param {string} moduleId - ID modul.
 * @param {'checkpoint'|'final'} mode - Mode kuis.
 * @param {string} quizId - ID unik kuis.
 * @param {number} score - Skor persentase 0–100.
 * @param {number} [totalSections=0] - Jumlah total section dalam modul.
 */
export function saveQuizResult(moduleId, mode, quizId, score, totalSections = 0) {
  if (!moduleId) return;
  const progress = getProgress();
  const entry = ensureModuleEntry(progress, moduleId);
  const key = mode === 'final' ? 'final' : quizId || 'checkpoint';
  const prev = entry.quiz[key] || { best: 0, attempts: 0 };
  entry.quiz[key] = {
    best: Math.max(prev.best || 0, Math.round(score)),
    attempts: (prev.attempts || 0) + 1,
  };
  evaluateCompletion(progress, moduleId, totalSections);
  saveProgress(progress);
}

/**
 * Mengekspor progres belajar sebagai string JSON terformat.
 * @returns {string} JSON progres.
 */
export function exportProgress() {
  return JSON.stringify(getProgress(), null, 2);
}

/**
 * Mengimpor progres belajar dari string JSON.
 * @param {string} jsonStr - String JSON progres.
 * @returns {{ ok: boolean, error?: string }} Status impor.
 */
export function importProgress(jsonStr) {
  try {
    const parsed = JSON.parse(jsonStr);
    if (!parsed || typeof parsed !== 'object' || typeof parsed.modules !== 'object') {
      return { ok: false, error: 'Format file progres tidak sesuai.' };
    }
    saveProgress(parsed);
    return { ok: true };
  } catch {
    return { ok: false, error: 'JSON progres tidak dapat dibaca.' };
  }
}

/**
 * Menghapus seluruh progres belajar.
 */
export function resetProgress() {
  saveProgress(createEmptyProgress());
}

/**
 * Berlangganan pembaruan progres.
 * @param {(progress: ReturnType<typeof getProgress>) => void} fn - Pendengar perubahan.
 * @returns {() => void} Fungsi berhenti berlangganan.
 */
export function subscribeProgress(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
