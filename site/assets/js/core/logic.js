/**
 * Gerbang AND dua input (0/1).
 * @param {number} a - Bit A.
 * @param {number} b - Bit B.
 * @returns {number} 0 atau 1.
 */
export function and(a, b) {
  return (a & b) & 1;
}

/**
 * Gerbang OR dua input (0/1).
 * @param {number} a - Bit A.
 * @param {number} b - Bit B.
 * @returns {number} 0 atau 1.
 */
export function or(a, b) {
  return (a | b) & 1;
}

/**
 * Gerbang NOT satu input (0/1).
 * @param {number} a - Bit masukan.
 * @returns {number} 0 atau 1.
 */
export function not(a) {
  return a ? 0 : 1;
}

/**
 * Gerbang XOR dua input (0/1).
 * @param {number} a - Bit A.
 * @param {number} b - Bit B.
 * @returns {number} 0 atau 1.
 */
export function xor(a, b) {
  return ((a ? 1 : 0) ^ (b ? 1 : 0)) & 1;
}

/**
 * Gerbang NAND dua input (0/1).
 * @param {number} a - Bit A.
 * @param {number} b - Bit B.
 * @returns {number} 0 atau 1.
 */
export function nand(a, b) {
  return not(and(a, b));
}

/**
 * Gerbang NOR dua input (0/1).
 * @param {number} a - Bit A.
 * @param {number} b - Bit B.
 * @returns {number} 0 atau 1.
 */
export function nor(a, b) {
  return not(or(a, b));
}

/**
 * Rangkaian half-adder 1 bit.
 * @param {number} a - Bit A (0/1).
 * @param {number} b - Bit B (0/1).
 * @returns {{ sum: number, cout: number }} Jumlah dan carry keluar.
 */
export function halfAdder(a, b) {
  return {
    sum: xor(a, b),
    cout: and(a, b),
  };
}

/**
 * Rangkaian full-adder 1 bit.
 * @param {number} a - Bit A (0/1).
 * @param {number} b - Bit B (0/1).
 * @param {number} cin - Carry masuk (0/1).
 * @returns {{ sum: number, cout: number }} Jumlah dan carry keluar.
 */
export function fullAdder(a, b, cin) {
  const ha1 = halfAdder(a, b);
  const ha2 = halfAdder(ha1.sum, cin);
  return {
    sum: ha2.sum,
    cout: or(ha1.cout, ha2.cout),
  };
}

/**
 * Ripple-carry adder untuk array bit LSB-first (`[bit0, bit1, ...]`).
 * @param {number[]} aBits - Bit A (LSB di indeks 0).
 * @param {number[]} bBits - Bit B (LSB di indeks 0).
 * @param {number} [cin=0] - Carry awal (0/1).
 * @returns {{ sumBits: number[], carries: number[], stageDelays: number[], cout: number }} Hasil penjumlahan bertahap.
 */
export function rippleAdd(aBits, bBits, cin = 0) {
  const len = Math.max(aBits.length, bBits.length);
  const sumBits = [];
  const carries = [cin ? 1 : 0];
  const stageDelays = [];
  let c = cin ? 1 : 0;

  for (let i = 0; i < len; i++) {
    const res = fullAdder(aBits[i] ? 1 : 0, bBits[i] ? 1 : 0, c);
    sumBits.push(res.sum);
    c = res.cout;
    carries.push(c);
    // Ilustratif: setiap tingkat full-adder menambah 2 satuan delay gerbang
    stageDelays.push((i + 1) * 2);
  }

  return { sumBits, carries, stageDelays, cout: c };
}

/**
 * Multiplexer memilih elemen `inputs[sel]`.
 * @template T
 * @param {number} sel - Indeks pemilih.
 * @param {readonly T[]} inputs - Daftar masukan.
 * @returns {T | undefined} Masukan terpilih.
 */
export function mux(sel, inputs) {
  return inputs[sel];
}

/**
 * Decoder biner ke vektor one-hot berukuran `2^nBits`.
 * @param {number} nBits - Jumlah bit pemilih.
 * @param {number} value - Nilai pemilih.
 * @returns {number[]} Array one-hot berisi 0/1.
 */
export function decoder(nBits, value) {
  const size = 1 << nBits;
  const out = new Array(size).fill(0);
  const idx = ((value % size) + size) % size;
  out[idx] = 1;
  return out;
}

/**
 * Membuat model D flip-flop yang memperbarui state hanya saat tepi naik clock.
 * @param {number} [initial=0] - State awal (0/1).
 * @returns {{ get state(): number, tick: (rising: boolean, d: number) => number }} Model DFF.
 */
export function createDff(initial = 0) {
  let q = initial ? 1 : 0;
  return {
    get state() {
      return q;
    },
    tick(rising, d) {
      if (rising) q = d ? 1 : 0;
      return q;
    },
  };
}

/**
 * Membuat model register n-bit dengan write enable (WE) yang memperbarui nilai saat tepi naik clock.
 * @param {number} [bits=8] - Lebar bit register (1..32).
 * @param {number} [initial=0] - Nilai awal.
 * @returns {{ get state(): number, tick: (rising: boolean, we: boolean, d: number) => number }} Model register.
 */
export function createRegister(bits = 8, initial = 0) {
  const mask = bits >= 32 ? 0xFFFFFFFF : ((1 << bits) - 1);
  let q = (initial & mask) >>> 0;
  return {
    get state() {
      return q;
    },
    tick(rising, we, d) {
      if (rising && we) q = (d & mask) >>> 0;
      return q;
    },
  };
}

/**
 * Mengonversi frekuensi clock dalam GHz menjadi periode dalam pikodetik (ps).
 * @param {number} freqGhz - Frekuensi clock (GHz), harus > 0.
 * @returns {number} Periode clock dalam pikodetik (ps).
 */
export function ghzToPeriodPs(freqGhz) {
  if (!(freqGhz > 0)) return Infinity;
  return 1000 / freqGhz;
}

/**
 * Mengonversi total delay jalur kritis (ps) menjadi frekuensi maksimum dalam GHz.
 * @param {number} periodPs - Periode/delay minimum dalam pikodetik (ps), harus > 0.
 * @returns {number} Frekuensi maksimum (GHz).
 */
export function periodPsToMaxGhz(periodPs) {
  if (!(periodPs > 0)) return Infinity;
  return 1000 / periodPs;
}

/**
 * Mengevaluasi batas timing satu siklus clock terhadap jalur kritis (clk->Q + logika + setup).
 * @param {number} freqGhz - Frekuensi clock target (GHz).
 * @param {number} logicPs - Delay logika kombinasional (ps).
 * @param {number} [clkToQPs=40] - Delay clk->Q register (ps).
 * @param {number} [setupPs=60] - Setup time register tujuan (ps).
 * @returns {{ periodPs: number, requiredPs: number, slackPs: number, valid: boolean, maxFreqGhz: number }} Hasil evaluasi timing.
 */
export function evaluateTiming(freqGhz, logicPs, clkToQPs = 40, setupPs = 60) {
  const periodPs = ghzToPeriodPs(freqGhz);
  const requiredPs = clkToQPs + logicPs + setupPs;
  const slackPs = periodPs - requiredPs;
  return {
    periodPs,
    requiredPs,
    slackPs,
    valid: periodPs >= requiredPs,
    maxFreqGhz: periodPsToMaxGhz(requiredPs),
  };
}
