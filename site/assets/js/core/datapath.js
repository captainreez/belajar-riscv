import { CONTROL_TABLE } from '../data/control-table.js';
import { DATAPATH_LAYOUT } from '../data/datapath-layout.js';

/**
 * Mengembalikan sinyal kontrol untuk suatu mnemonic instruksi RV32I.
 * @param {string} mnemonic - Nama instruksi (mis. 'add', 'lw', 'beq').
 * @param {{ signal: string, value: string|number } | null} [fault] - Opsional injeksi fault sinyal kontrol.
 * @returns {Record<string, string|number> | null} Peta sinyal kontrol atau null jika tidak dikenal.
 */
export function controlFor(mnemonic, fault = null) {
  const base = CONTROL_TABLE.signals[mnemonic];
  if (!base) return null;
  const res = { ...base };
  if (fault && fault.signal && Object.prototype.hasOwnProperty.call(res, fault.signal)) {
    res[fault.signal] = fault.value;
  }
  return res;
}

/**
 * Menentukan nilai PCSrc berdasarkan sinyal kontrol dan kondisi branch taken.
 * @param {Record<string, string|number>} sig - Sinyal kontrol.
 * @param {boolean} [taken] - Apakah branch diambil.
 * @returns {'PC+4'|'PCTarget'|'ALUResult'} Sumber PC berikutnya.
 */
export function pcSrcFor(sig, taken = false) {
  if (!sig) return 'PC+4';
  if (sig.Jump === 'JALR') return 'ALUResult';
  if (sig.Jump === 'JAL' || sig.Jump === 1) return 'PCTarget';
  if (sig.Branch && taken) return 'PCTarget';
  return 'PC+4';
}

/**
 * Mengelompokkan instruksi terdekode ke salah satu kelas jalur datapath.
 * @param {{ mnemonic: string, fmt?: string } | string} decodedOrMnemonic - Hasil decode atau mnemonic.
 * @param {boolean} [taken] - Untuk instruksi branch, apakah kondisi terpenuhi.
 * @returns {string} Salah satu kelas di DATAPATH_LAYOUT.activeWires.
 */
export function classOf(decodedOrMnemonic, taken = false) {
  const mn = typeof decodedOrMnemonic === 'string' ? decodedOrMnemonic : decodedOrMnemonic?.mnemonic;
  if (!mn) return 'R';
  if (['lb', 'lh', 'lw', 'lbu', 'lhu'].includes(mn)) return 'LOAD';
  if (['sb', 'sh', 'sw'].includes(mn)) return 'STORE';
  if (['beq', 'bne', 'blt', 'bge', 'bltu', 'bgeu'].includes(mn)) {
    return taken ? 'BRANCH-TAKEN' : 'BRANCH-NOT-TAKEN';
  }
  if (mn === 'jal') return 'JAL';
  if (mn === 'jalr') return 'JALR';
  if (mn === 'lui') return 'LUI';
  if (mn === 'auipc') return 'AUIPC';
  const sig = CONTROL_TABLE.signals[mn];
  if (sig && sig.ALUSrcB === 'imm') return 'I-ALU';
  return 'R';
}

/**
 * Mengembalikan daftar ID kabel aktif untuk kelas jalur tertentu.
 * @param {string} cls - Nama kelas jalur datapath.
 * @returns {string[]} Daftar ID kabel.
 */
export function activeWires(cls) {
  return [...(DATAPATH_LAYOUT.activeWires[cls] || [])];
}

/**
 * Mengembalikan seluruh daftar mnemonic yang memiliki entri kontrol.
 * @returns {string[]} Daftar mnemonic.
 */
export function listControlMnemonics() {
  return Object.keys(CONTROL_TABLE.signals);
}
