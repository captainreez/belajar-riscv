/**
 * Mengonversi angka menjadi bilangan bulat 32-bit tak bertanda.
 * @param {number} n - Nilai masukan.
 * @returns {number} Bilangan 32-bit tak bertanda (0..4294967295).
 */
export function toU32(n) {
  return n >>> 0;
}

/**
 * Mengonversi angka menjadi bilangan bulat 32-bit bertanda (two's complement).
 * @param {number} n - Nilai masukan.
 * @returns {number} Bilangan 32-bit bertanda (-2147483648..2147483647).
 */
export function toS32(n) {
  return n | 0;
}

/**
 * Memperlebar nilai bertanda dengan lebar `bits` menjadi 32-bit bertanda.
 * @param {number} value - Nilai sumber.
 * @param {number} bits - Lebar bit sumber (1..32).
 * @returns {number} Hasil sign-extension 32-bit bertanda.
 */
export function signExtend(value, bits) {
  if (bits >= 32) return value | 0;
  const shift = 32 - bits;
  return ((value << shift) >> shift) | 0;
}

/**
 * Memperlebar nilai tak bertanda dengan lebar `bits` menjadi 32-bit tak bertanda.
 * @param {number} value - Nilai sumber.
 * @param {number} bits - Lebar bit sumber (1..32).
 * @returns {number} Hasil zero-extension 32-bit tak bertanda.
 */
export function zeroExtend(value, bits) {
  if (bits >= 32) return value >>> 0;
  const mask = ((1 << bits) - 1) >>> 0;
  return (value & mask) >>> 0;
}

/**
 * Mengambil irisan bit [hi:lo] dari nilai 32-bit.
 * @param {number} value - Nilai 32-bit.
 * @param {number} hi - Indeks bit atas (0..31).
 * @param {number} lo - Indeks bit bawah (0..hi).
 * @returns {number} Nilai field tak bertanda.
 */
export function getBits(value, hi, lo) {
  const width = hi - lo + 1;
  const mask = width >= 32 ? 0xFFFFFFFF : ((1 << width) - 1) >>> 0;
  return ((value >>> lo) & mask) >>> 0;
}

/**
 * Mengisi irisan bit [hi:lo] pada nilai 32-bit dengan `field`.
 * @param {number} value - Nilai 32-bit awal.
 * @param {number} hi - Indeks bit atas (0..31).
 * @param {number} lo - Indeks bit bawah (0..hi).
 * @param {number} field - Nilai field yang disisipkan.
 * @returns {number} Nilai 32-bit tak bertanda hasil penyisipan.
 */
export function setBits(value, hi, lo, field) {
  const width = hi - lo + 1;
  const mask = width >= 32 ? 0xFFFFFFFF : ((1 << width) - 1) >>> 0;
  const cleared = (value >>> 0) & (~((mask << lo) >>> 0) >>> 0);
  const inserted = ((field & mask) << lo) >>> 0;
  return (cleared | inserted) >>> 0;
}

/**
 * Memformat bilangan sebagai string heksadesimal huruf besar berawalan `0x`.
 * @param {number} value - Nilai bilangan.
 * @param {number} [digits=8] - Jumlah digit heksadesimal.
 * @returns {string} String heksadesimal, misalnya "0x0000002A".
 */
export function toHex(value, digits = 8) {
  const mask = digits >= 8 ? 0xFFFFFFFF : ((1 << (digits * 4)) - 1) >>> 0;
  const u = ((value >>> 0) & mask) >>> 0;
  return '0x' + u.toString(16).toUpperCase().padStart(digits, '0');
}

/**
 * Memformat bilangan sebagai string biner dengan opsi pengelompokan bit.
 * @param {number} value - Nilai bilangan.
 * @param {number} [bits=32] - Jumlah bit yang ditampilkan.
 * @param {number} [group=0] - Ukuran kelompok spasi (mis. 4), 0 tanpa spasi.
 * @returns {string} Representasi biner.
 */
export function toBin(value, bits = 32, group = 0) {
  const u = bits >= 32 ? (value >>> 0) : zeroExtend(value, bits);
  const raw = u.toString(2).padStart(bits, '0').slice(-bits);
  if (group > 0) {
    const parts = [];
    for (let i = raw.length; i > 0; i -= group) {
      parts.unshift(raw.slice(Math.max(0, i - group), i));
    }
    return parts.join(' ');
  }
  return raw;
}

/**
 * Mengurai string angka desimal, heksadesimal (`0x`), biner (`0b`), atau literal karakter (`'A'`).
 * @param {string} str - Teks angka masukan.
 * @returns {{ ok: boolean, value?: number, error?: string }} Hasil penguraian.
 */
export function parseNumber(str) {
  const raw = String(str ?? '').trim();
  if (!raw) return { ok: false, error: 'Masukkan angka terlebih dahulu.' };

  if (/^'.*'$/.test(raw)) {
    const inner = raw.slice(1, -1);
    const escapes = { '\\n': 10, '\\t': 9, '\\0': 0, '\\\\': 92, "\\'": 39 };
    if (inner in escapes) return { ok: true, value: escapes[inner] };
    if (inner.length === 1) return { ok: true, value: inner.charCodeAt(0) };
    return { ok: false, error: `Literal karakter \`${raw}\` tidak valid.` };
  }

  let sign = 1;
  let body = raw;
  if (body.startsWith('-')) {
    sign = -1;
    body = body.slice(1);
  } else if (body.startsWith('+')) {
    body = body.slice(1);
  }

  let num;
  if (/^0x[0-9a-fA-F_]+$/i.test(body)) {
    num = Number.parseInt(body.slice(2).replace(/_/g, ''), 16);
  } else if (/^0b[01_]+$/i.test(body)) {
    num = Number.parseInt(body.slice(2).replace(/_/g, ''), 2);
  } else if (/^\d+$/.test(body)) {
    num = Number.parseInt(body, 10);
  } else {
    return { ok: false, error: `\`${raw}\` bukan angka yang valid.` };
  }

  if (!Number.isFinite(num)) {
    return { ok: false, error: `\`${raw}\` bukan angka yang valid.` };
  }
  return { ok: true, value: sign * num };
}

/**
 * Mengecek apakah bilangan muat dalam representasi bertanda `bits` bit.
 * @param {number} value - Bilangan bulat.
 * @param {number} bits - Lebar bit.
 * @returns {boolean} True jika berada di rentang [-2^(bits-1), 2^(bits-1)-1].
 */
export function fitsSigned(value, bits) {
  const min = -(2 ** (bits - 1));
  const max = 2 ** (bits - 1) - 1;
  return Number.isInteger(value) && value >= min && value <= max;
}

/**
 * Mengecek apakah bilangan muat dalam representasi tak bertanda `bits` bit.
 * @param {number} value - Bilangan bulat.
 * @param {number} bits - Lebar bit.
 * @returns {boolean} True jika berada di rentang [0, 2^bits - 1].
 */
export function fitsUnsigned(value, bits) {
  const max = 2 ** bits - 1;
  return Number.isInteger(value) && value >= 0 && value <= max;
}

/**
 * Menjumlahkan dua bilangan `bits`-bit beserta flag carry, overflow, zero, dan negative.
 * @param {number} a - Operan pertama.
 * @param {number} b - Operan kedua.
 * @param {number} [bits=8] - Lebar bit (1..32).
 * @returns {{ result: number, carry: number, overflow: number, zero: number, negative: number }} Hasil dan flag (0/1).
 */
export function addWithFlags(a, b, bits = 8) {
  const mask = bits >= 32 ? 0xFFFFFFFF : ((1 << bits) - 1) >>> 0;
  const ua = (a >>> 0) & mask;
  const ub = (b >>> 0) & mask;
  const sum = ua + ub;
  const result = ((sum >>> 0) & mask) >>> 0;
  const signBit = (1 << (bits - 1)) >>> 0;
  const carry = sum > mask ? 1 : 0;
  const sa = (ua & signBit) !== 0;
  const sb = (ub & signBit) !== 0;
  const sr = (result & signBit) !== 0;
  const overflow = sa === sb && sr !== sa ? 1 : 0;
  const zero = result === 0 ? 1 : 0;
  const negative = sr ? 1 : 0;
  return { result, carry, overflow, zero, negative };
}
