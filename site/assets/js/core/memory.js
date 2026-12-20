const PAGE_SIZE = 4096;

/**
 * Memori byte sparse berbasis halaman 4 KiB (little-endian).
 */
export class Memory {
  constructor() {
    /** @type {Map<number, Uint8Array>} */
    this.pages = new Map();
    /** @type {Set<(addr: number, size: number, oldVal: number, newVal: number) => void>} */
    this.writeListeners = new Set();
  }

  /**
   * Mengambil halaman untuk menulis (membuat baru bila belum ada).
   * @param {number} pageIdx - Indeks halaman.
   * @returns {Uint8Array} Halaman 4 KiB.
   */
  _ensurePage(pageIdx) {
    let page = this.pages.get(pageIdx);
    if (!page) {
      page = new Uint8Array(PAGE_SIZE);
      this.pages.set(pageIdx, page);
    }
    return page;
  }

  /**
   * Membaca 1 byte tak bertanda dari alamat.
   * @param {number} addr - Alamat byte 32-bit.
   * @returns {number} Nilai byte 0..255.
   */
  _readU8(addr) {
    const a = addr >>> 0;
    const page = this.pages.get(a >>> 12);
    return page ? page[a & 0xFFF] : 0;
  }

  /**
   * Menulis 1 byte ke alamat tanpa memicu listener (internal).
   * @param {number} addr - Alamat byte 32-bit.
   * @param {number} val - Nilai byte.
   */
  _writeU8Raw(addr, val) {
    const a = addr >>> 0;
    const page = this._ensurePage(a >>> 12);
    page[a & 0xFFF] = val & 0xFF;
  }

  /**
   * Membaca 1 byte dari memori (opsional bertanda).
   * @param {number} addr - Alamat 32-bit.
   * @param {boolean} [signed=false] - Sign-extend jika true.
   * @returns {number} Nilai byte.
   */
  loadByte(addr, signed = false) {
    const b = this._readU8(addr);
    return signed ? ((b << 24) >> 24) : b;
  }

  /**
   * Membaca halfword 16-bit little-endian dari memori.
   * @param {number} addr - Alamat 32-bit.
   * @param {boolean} [signed=false] - Sign-extend jika true.
   * @returns {number} Nilai 16-bit.
   */
  loadHalf(addr, signed = false) {
    const a = addr >>> 0;
    const val = this._readU8(a) | (this._readU8(a + 1) << 8);
    return signed ? ((val << 16) >> 16) : (val & 0xFFFF);
  }

  /**
   * Membaca word 32-bit little-endian dari memori.
   * @param {number} addr - Alamat 32-bit.
   * @param {boolean} [signed=false] - Bertanda jika true.
   * @returns {number} Nilai word 32-bit.
   */
  loadWord(addr, signed = false) {
    const a = addr >>> 0;
    const val =
      this._readU8(a) |
      (this._readU8(a + 1) << 8) |
      (this._readU8(a + 2) << 16) |
      (this._readU8(a + 3) << 24);
    return signed ? (val | 0) : (val >>> 0);
  }

  /**
   * Menulis 1 byte ke memori dan memberi tahu pendengar.
   * @param {number} addr - Alamat 32-bit.
   * @param {number} value - Nilai yang ditulis.
   * @returns {{ oldVal: number, newVal: number }} Nilai lama dan baru.
   */
  storeByte(addr, value) {
    const a = addr >>> 0;
    const oldVal = this._readU8(a);
    const newVal = value & 0xFF;
    this._writeU8Raw(a, newVal);
    this.writeListeners.forEach((cb) => cb(a, 1, oldVal, newVal));
    return { oldVal, newVal };
  }

  /**
   * Menulis halfword 16-bit little-endian ke memori.
   * @param {number} addr - Alamat 32-bit.
   * @param {number} value - Nilai yang ditulis.
   * @returns {{ oldVal: number, newVal: number }} Nilai lama dan baru.
   */
  storeHalf(addr, value) {
    const a = addr >>> 0;
    const oldVal = this.loadHalf(a, false);
    const newVal = value & 0xFFFF;
    this._writeU8Raw(a, newVal & 0xFF);
    this._writeU8Raw(a + 1, (newVal >>> 8) & 0xFF);
    this.writeListeners.forEach((cb) => cb(a, 2, oldVal, newVal));
    return { oldVal, newVal };
  }

  /**
   * Menulis word 32-bit little-endian ke memori.
   * @param {number} addr - Alamat 32-bit.
   * @param {number} value - Nilai yang ditulis.
   * @returns {{ oldVal: number, newVal: number }} Nilai lama dan baru.
   */
  storeWord(addr, value) {
    const a = addr >>> 0;
    const oldVal = this.loadWord(a, false);
    const newVal = value >>> 0;
    this._writeU8Raw(a, newVal & 0xFF);
    this._writeU8Raw(a + 1, (newVal >>> 8) & 0xFF);
    this._writeU8Raw(a + 2, (newVal >>> 16) & 0xFF);
    this._writeU8Raw(a + 3, (newVal >>> 24) & 0xFF);
    this.writeListeners.forEach((cb) => cb(a, 4, oldVal, newVal));
    return { oldVal, newVal };
  }

  /**
   * Mengisi rentang byte secara massal tanpa memicu listener.
   * @param {number} startAddr - Alamat awal.
   * @param {Uint8Array | number[]} bytes - Deretan byte.
   */
  loadBytes(startAddr, bytes) {
    const base = startAddr >>> 0;
    for (let i = 0; i < bytes.length; i++) {
      this._writeU8Raw((base + i) >>> 0, bytes[i]);
    }
  }

  /**
   * Membaca `n` byte berurutan mulai dari `addr`.
   * @param {number} addr - Alamat awal.
   * @param {number} n - Jumlah byte.
   * @returns {Uint8Array} Salinan byte.
   */
  readBytes(addr, n) {
    const out = new Uint8Array(n);
    const base = addr >>> 0;
    for (let i = 0; i < n; i++) {
      out[i] = this._readU8((base + i) >>> 0);
    }
    return out;
  }

  /**
   * Mengambil salinan snapshot seluruh halaman memori.
   * @returns {Map<number, Uint8Array>} Salinan halaman.
   */
  snapshot() {
    const copy = new Map();
    for (const [k, v] of this.pages.entries()) {
      copy.set(k, v.slice());
    }
    return copy;
  }

  /**
   * Memulihkan memori dari snapshot.
   * @param {Map<number, Uint8Array>} snap - Snapshot memori.
   */
  restore(snap) {
    this.pages.clear();
    for (const [k, v] of snap.entries()) {
      this.pages.set(k, v.slice());
    }
  }

  /**
   * Menghapus seluruh isi memori.
   */
  clear() {
    this.pages.clear();
  }

  /**
   * Mendaftarkan pendengar penulisan memori.
   * @param {(addr: number, size: number, oldVal: number, newVal: number) => void} cb - Callback.
   * @returns {() => void} Fungsi berhenti berlangganan.
   */
  onWrite(cb) {
    this.writeListeners.add(cb);
    return () => this.writeListeners.delete(cb);
  }
}
