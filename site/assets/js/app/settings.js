const STORAGE_KEY = 'rvlab:settings:v1';

const DEFAULT_SETTINGS = {
  theme: 'auto',
  motion: 'full',
  format: 'hex',
};

let memorySettings = { ...DEFAULT_SETTINGS };
const listeners = new Set();

/**
 * Membaca pengaturan pengguna dari localStorage atau fallback memori.
 * @returns {{ theme: 'auto'|'light'|'dark', motion: 'full'|'reduce', format: 'hex'|'dec' }} Pengaturan saat ini.
 */
export function getSettings() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...memorySettings };
    const parsed = JSON.parse(raw);
    return {
      theme: ['auto', 'light', 'dark'].includes(parsed.theme) ? parsed.theme : 'auto',
      motion: ['full', 'reduce'].includes(parsed.motion) ? parsed.motion : 'full',
      format: ['hex', 'dec'].includes(parsed.format) ? parsed.format : 'hex',
    };
  } catch {
    return { ...memorySettings };
  }
}

/**
 * Menerapkan atribut tema dan gerak ke elemen root HTML.
 * @param {ReturnType<typeof getSettings>} [settings=getSettings()] - Pengaturan yang diterapkan.
 */
export function applySettings(settings = getSettings()) {
  const root = document.documentElement;
  root.dataset.theme = settings.theme;
  root.dataset.motion = settings.motion;
}

/**
 * Memperbarui sebagian pengaturan dan menyimpannya.
 * @param {Partial<ReturnType<typeof getSettings>>} patch - Nilai baru pengaturan.
 * @returns {ReturnType<typeof getSettings>} Pengaturan terbaru.
 */
export function updateSettings(patch) {
  const next = { ...getSettings(), ...patch };
  memorySettings = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Fallback memori saja jika localStorage diblokir
  }
  applySettings(next);
  listeners.forEach((fn) => fn(next));
  return next;
}

/**
 * Memutar siklus tema: auto -> light -> dark -> auto.
 * @returns {ReturnType<typeof getSettings>} Pengaturan terbaru.
 */
export function cycleTheme() {
  const order = ['auto', 'light', 'dark'];
  const current = getSettings().theme;
  const next = order[(order.indexOf(current) + 1) % order.length];
  return updateSettings({ theme: next });
}

/**
 * Mengubah pengaturan pengurangan gerak (full <-> reduce).
 * @returns {ReturnType<typeof getSettings>} Pengaturan terbaru.
 */
export function toggleMotion() {
  const current = getSettings().motion;
  return updateSettings({ motion: current === 'reduce' ? 'full' : 'reduce' });
}

/**
 * Mengecek apakah animasi harus dikurangi berdasarkan pengaturan atau OS.
 * @returns {boolean} True jika gerak harus dikurangi.
 */
export function isReducedMotion() {
  if (getSettings().motion === 'reduce') return true;
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}

/**
 * Berlangganan perubahan pengaturan.
 * @param {(settings: ReturnType<typeof getSettings>) => void} fn - Callback pendengar.
 * @returns {() => void} Fungsi berhenti berlangganan.
 */
export function subscribeSettings(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
