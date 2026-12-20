import { toS32, toU32 } from './bits.js';

/**
 * Kode 4-bit operasi ALU sesuai konvensi RISC-V Visual Lab (04-referensi §9).
 */
export const ALU_OPS = Object.freeze({
  AND: '0000',
  OR: '0001',
  ADD: '0010',
  XOR: '0011',
  SLL: '0100',
  SRL: '0101',
  SUB: '0110',
  SLT: '0111',
  SLTU: '1000',
  SRA: '1001',
});

const CODE_TO_OP = Object.freeze(
  Object.fromEntries(Object.entries(ALU_OPS).map(([name, code]) => [code, name]))
);

/**
 * Menjalankan operasi ALU 32-bit.
 * @param {string} op - Nama operasi ('ADD', 'SUB', ...) atau kode 4-bit ('0010', ...).
 * @param {number} a - Operan pertama 32-bit.
 * @param {number} b - Operan kedua 32-bit.
 * @returns {{ result: number, zero: boolean }} Hasil 32-bit tak bertanda dan flag Zero.
 */
export function alu(op, a, b) {
  const name = CODE_TO_OP[op] || String(op).toUpperCase();
  const ua = toU32(a);
  const ub = toU32(b);
  const sa = toS32(a);
  const sb = toS32(b);
  const shamt = ub & 0x1F;

  let res;
  switch (name) {
    case 'AND':
      res = ua & ub;
      break;
    case 'OR':
      res = ua | ub;
      break;
    case 'ADD':
      res = ua + ub;
      break;
    case 'XOR':
      res = ua ^ ub;
      break;
    case 'SLL':
      res = ua << shamt;
      break;
    case 'SRL':
      res = ua >>> shamt;
      break;
    case 'SUB':
      res = ua - ub;
      break;
    case 'SLT':
      res = sa < sb ? 1 : 0;
      break;
    case 'SLTU':
      res = ua < ub ? 1 : 0;
      break;
    case 'SRA':
      res = sa >> shamt;
      break;
    default:
      throw new Error(`Operasi ALU tidak dikenal: ${op}`);
  }

  const result = toU32(res);
  return { result, zero: result === 0 };
}
