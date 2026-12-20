/**
 * Menghitung metrik waktu eksekusi single-cycle vs pipeline 5 tahap.
 * @param {number[]} stageDelaysPs - Delay tiap tahap dalam pikodetik (ps).
 * @param {number} [overheadPs=20] - Overhead register pipeline dalam ps.
 * @param {number} [n=10] - Jumlah instruksi.
 * @returns {{ tSingle: number, tPipe: number, totalSingle: number, totalPipe: number, speedup: number, cpi: number }} Metrik waktu.
 */
export function pipelineTiming(stageDelaysPs, overheadPs = 20, n = 10) {
  const k = stageDelaysPs.length || 5;
  const tSingle = stageDelaysPs.reduce((a, b) => a + b, 0);
  const tPipe = Math.max(...stageDelaysPs) + overheadPs;
  const totalSingle = n * tSingle;
  const totalPipe = (n + k - 1) * tPipe;
  const speedup = totalPipe > 0 ? totalSingle / totalPipe : 1;
  const cpi = n > 0 ? (n + k - 1) / n : 1;
  return { tSingle, tPipe, totalSingle, totalPipe, speedup, cpi };
}

/**
 * Menghitung percepatan teoritis menurut Hukum Amdahl.
 * @param {number} fraction - Fraksi beban kerja yang dapat dipercepat (0..1).
 * @param {number} factor - Faktor percepatan bagian tersebut (> 0).
 * @returns {number} Speedup total.
 */
export function amdahl(fraction, factor) {
  if (factor <= 0) return 1;
  return 1 / ((1 - fraction) + fraction / factor);
}

/**
 * Menghitung waktu CPU (Iron Law): IC × CPI × periode clock.
 * @param {{ ic: number, cpi: number, clockPeriodPs: number }} params - Parameter kinerja.
 * @returns {number} Waktu eksekusi total dalam ps.
 */
export function cpuTime({ ic, cpi, clockPeriodPs }) {
  return ic * cpi * clockPeriodPs;
}
