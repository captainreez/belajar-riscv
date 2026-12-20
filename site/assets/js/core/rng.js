/**
 * Generator angka acak deterministik Mulberry32.
 * @param {number} seed - Bilangan bulat seed 32-bit.
 * @returns {() => number} Fungsi PRNG yang mengembalikan nilai dalam rentang [0, 1).
 */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Menghitung hash 32-bit tak bertanda (FNV-1a) dari sebuah string.
 * @param {string} str - Teks masukan.
 * @returns {number} Hash 32-bit tak bertanda.
 */
export function hashString(str) {
  const s = String(str ?? '');
  let hash = 0x811C9DC5;
  for (let i = 0; i < s.length; i++) {
    hash ^= s.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash >>> 0;
}

/**
 * Mengacak salinan array memakai algoritma Fisher-Yates tanpa mengubah array asli.
 * @template T
 * @param {readonly T[]} arr - Array sumber.
 * @param {() => number} [rand=Math.random] - Fungsi pembangkit bilangan acak [0, 1).
 * @returns {T[]} Array baru yang sudah teracak.
 */
export function shuffle(arr, rand = Math.random) {
  const out = Array.from(arr);
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    const tmp = out[i];
    out[i] = out[j];
    out[j] = tmp;
  }
  return out;
}
