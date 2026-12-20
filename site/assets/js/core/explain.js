import { toHex, toS32 } from './bits.js';
import { registerName } from './isa.js';

function fmtVal(u, abiVal = true) {
  const s = toS32(u);
  if (abiVal && (s >= 10 || s < 0)) return `${s} (${toHex(u, 8)})`;
  return String(s);
}

/**
 * Menghasilkan kalimat narasi Bahasa Indonesia untuk satu langkah eksekusi CPU.
 * @param {object} stepResult - Hasil `cpu.step()`.
 * @param {{ abi?: boolean }} [opts={}] - Gunakan nama ABI jika true.
 * @returns {string} Kalimat penjelasan langkah.
 */
export function explainStep(stepResult, { abi = true } = {}) {
  if (!stepResult) return 'Belum ada langkah yang dijalankan.';
  if (stepResult.error) return `Terjadi galat eksekusi: ${stepResult.error.code}.`;
  if (!stepResult.decoded) return stepResult.status === 'end-of-text' ? 'Program mencapai akhir segmen .text.' : 'Eksekusi berhenti.';

  const { decoded, pc, nextPc, taken, changes, output } = stepResult;
  const { mnemonic, rd, imm } = decoded;
  const r = (n) => registerName(n, abi);
  const rdVal = changes?.regs?.find((c) => c.r === rd)?.new ?? 0;

  if (mnemonic === 'lui') {
    return `${r(rd)} ← 0x${(imm >>> 0).toString(16).toLowerCase()} ≪ 12 = ${toHex(rdVal, 8)}`;
  }
  if (mnemonic === 'auipc') {
    return `${r(rd)} ← PC + (0x${(imm >>> 0).toString(16).toLowerCase()} ≪ 12) = ${toHex(rdVal, 8)}`;
  }
  if (['slli', 'srli', 'srai', 'sll', 'srl', 'sra'].includes(mnemonic)) {
    return `${r(rd)} ← hasil geser ${mnemonic} = ${fmtVal(rdVal)}`;
  }
  if (['lb', 'lbu', 'lh', 'lhu', 'lw'].includes(mnemonic)) {
    const ext = mnemonic === 'lb' || mnemonic === 'lh'
      ? ' (sign-extension)'
      : (mnemonic === 'lbu' || mnemonic === 'lhu' ? ' (zero-extension)' : '');
    return `${mnemonic}: baca dari ${r(decoded.rs1)} + ${imm}${ext} → ${r(rd)} = ${toHex(rdVal, 8)} (${toS32(rdVal)})`;
  }
  if (['sb', 'sh', 'sw'].includes(mnemonic)) {
    const mc = changes?.mem?.[0];
    const addrHex = mc ? toHex(mc.addr, 8) : `${r(decoded.rs1)} + ${imm}`;
    const valHex = mc ? toHex(mc.new, mc.size * 2) : '';
    return `Alamat = ${addrHex} ← tulis ${mc?.size || ''} byte dari ${r(decoded.rs2)} (${valHex})`;
  }
  if (['beq', 'bne', 'blt', 'bge', 'bltu', 'bgeu'].includes(mnemonic)) {
    return taken
      ? `Kondisi ${mnemonic} benar → lompat ke PC = ${toHex(nextPc, 8)}`
      : `Kondisi ${mnemonic} salah → lanjut ke ${toHex(nextPc, 8)}`;
  }
  if (mnemonic === 'jal') {
    return `${r(rd)} ← PC+4 = ${toHex((pc + 4) >>> 0, 8)}; lompat ke ${toHex(nextPc, 8)}`;
  }
  if (mnemonic === 'jalr') {
    return `Lompat ke alamat ${toHex(nextPc, 8)} (${r(decoded.rs1)} + ${imm})`;
  }
  if (mnemonic === 'ecall') {
    return output ? `ecall: mencetak "${output.replace(/\n/g, '\\n')}"` : 'ecall: layanan sistem dijalankan.';
  }
  if (mnemonic === 'ebreak') {
    return 'ebreak: berhenti sementara di breakpoint.';
  }
  if (mnemonic === 'fence') {
    return 'fence: dijalankan sebagai NOP.';
  }

  return `${mnemonic}: ${r(rd)} ← ${fmtVal(rdVal)}`;
}
