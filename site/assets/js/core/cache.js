function isPow2(n) {
  return Number.isInteger(n) && n > 0 && (n & (n - 1)) === 0;
}

/**
 * Memvalidasi dan menghitung geometri cache (sets, offsetBits, indexBits, tagBits).
 * @param {{ sizeBytes: number, blockBytes: number, ways: number, policy?: string, write?: string }} cfg - Konfigurasi cache.
 * @returns {{ ok: boolean, error?: string, sets?: number, offsetBits?: number, indexBits?: number, tagBits?: number }} Geometri cache.
 */
export function cacheGeometry(cfg) {
  const size = Number(cfg.sizeBytes);
  const block = Number(cfg.blockBytes);
  const ways = Number(cfg.ways);
  if (!isPow2(block)) return { ok: false, error: 'Ukuran blok harus pangkat 2 (4, 8, 16, 32, 64 B).' };
  if (size <= 0 || ways <= 0 || size % (block * ways) !== 0) {
    return { ok: false, error: 'Ukuran cache harus habis dibagi (blok × ways).' };
  }
  const sets = size / (block * ways);
  if (!isPow2(sets)) return { ok: false, error: 'Jumlah set harus pangkat 2 (1, 2, 4, 8, ...).' };
  const offsetBits = Math.log2(block);
  const indexBits = Math.log2(sets);
  const tagBits = 32 - offsetBits - indexBits;
  return { ok: true, sets, offsetBits, indexBits, tagBits };
}

/**
 * Memecah alamat 32-bit menjadi tag, index, dan offset sesuai konfigurasi cache.
 * @param {number|string} addr - Alamat memori (angka atau string heks).
 * @param {{ sizeBytes: number, blockBytes: number, ways: number }} cfg - Konfigurasi cache.
 * @returns {{ addr: number, tag: number, tagHex: string, set: number, offset: number, blockAddr: number }} Hasil pemecahan.
 */
export function decodeCacheAddress(addr, cfg) {
  const g = cacheGeometry(cfg);
  const u = (typeof addr === 'string' ? Number(addr) : addr) >>> 0;
  const offset = u & ((1 << g.offsetBits) - 1);
  const set = g.indexBits > 0 ? (u >>> g.offsetBits) & ((1 << g.indexBits) - 1) : 0;
  const tag = u >>> (g.offsetBits + g.indexBits);
  const blockAddr = u >>> g.offsetBits;
  return {
    addr: u,
    tag,
    tagHex: `0x${tag.toString(16)}`,
    set,
    offset,
    blockAddr,
  };
}

/**
 * Mensimulasikan akses memori pada cache dengan dukungan DM/Set/FA, LRU/FIFO, dan WB-WA/WT-NWA.
 * @param {{ sizeBytes: number, blockBytes: number, ways: number, policy?: string, write?: string }} cfg - Konfigurasi cache.
 * @param {Array<{ addr: number|string, op?: 'R'|'W' }>} accesses - Daftar akses memori.
 * @returns {object} Hasil lengkap per langkah beserta statistik hit/miss/memReads/memWrites.
 */
export function simulateCache(cfg, accesses) {
  const geom = cacheGeometry(cfg);
  if (!geom.ok) return geom;

  const policy = cfg.policy || 'LRU';
  const writeMode = cfg.write || 'WB-WA';
  const waysCount = Number(cfg.ways);

  const sets = Array.from({ length: geom.sets }, () =>
    Array.from({ length: waysCount }, () => ({ valid: false, dirty: false, tag: 0, lastUsed: 0, insertedAt: 0 }))
  );

  const seenBlocks = new Set();
  const allReads = accesses.every((a) => (a.op || 'R').toUpperCase() === 'R');
  const track3c = policy === 'LRU' && allReads;
  const steps = [];
  let hits = 0;
  let misses = 0;
  let memReads = 0;
  let memWrites = 0;

  accesses.forEach((acc, idx) => {
    const op = (acc.op || 'R').toUpperCase();
    const dec = decodeCacheAddress(acc.addr, cfg);
    const setLines = sets[dec.set];
    const tick = idx + 1;

    const hitLine = setLines.find((ln) => ln.valid && ln.tag === dec.tag);
    if (hitLine) {
      hits += 1;
      hitLine.lastUsed = tick;
      if (op === 'W') {
        if (writeMode === 'WB-WA') hitLine.dirty = true;
        else memWrites += 1;
      }
      steps.push({
        hit: true,
        set: dec.set,
        tag: dec.tagHex,
        kind: null,
        evictedTag: null,
        op,
        addr: dec.addr,
      });
      return;
    }

    misses += 1;
    const isCompulsory = !seenBlocks.has(dec.blockAddr);
    seenBlocks.add(dec.blockAddr);
    const kind = track3c ? (isCompulsory ? 'compulsory' : (geom.sets === 1 ? 'capacity' : 'conflict')) : null;

    if (op === 'W' && writeMode === 'WT-NWA') {
      memWrites += 1;
      steps.push({
        hit: false,
        set: dec.set,
        tag: dec.tagHex,
        kind,
        evictedTag: null,
        op,
        addr: dec.addr,
      });
      return;
    }

    memReads += 1;
    let victim = setLines.find((ln) => !ln.valid);
    let evictedTag = null;
    if (!victim) {
      victim = setLines.reduce((best, ln) => {
        const bKey = policy === 'FIFO' ? best.insertedAt : best.lastUsed;
        const lKey = policy === 'FIFO' ? ln.insertedAt : ln.lastUsed;
        return lKey < bKey ? ln : best;
      });
      evictedTag = `0x${victim.tag.toString(16)}`;
      if (victim.dirty && writeMode === 'WB-WA') memWrites += 1;
    }

    victim.valid = true;
    victim.tag = dec.tag;
    victim.dirty = op === 'W' && writeMode === 'WB-WA';
    victim.lastUsed = tick;
    victim.insertedAt = tick;

    steps.push({
      hit: false,
      set: dec.set,
      tag: dec.tagHex,
      kind,
      evictedTag,
      op,
      addr: dec.addr,
    });
  });

  return {
    ok: true,
    ...geom,
    steps,
    setsState: sets,
    stats: {
      accesses: accesses.length,
      hits,
      misses,
      memReads,
      memWrites,
      hitRate: accesses.length ? hits / accesses.length : 0,
    },
  };
}

/**
 * Menghitung Average Memory Access Time (AMAT).
 * @param {number} hitTime - Waktu hit dalam siklus.
 * @param {number} missRate - Rasio miss (0..1).
 * @param {number} missPenalty - Penalti miss dalam siklus.
 * @returns {number} AMAT dalam siklus.
 */
export function amat(hitTime, missRate, missPenalty) {
  return hitTime + missRate * missPenalty;
}
