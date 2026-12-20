import { getBits, signExtend, toU32 } from './bits.js';
import { FIELD_LAYOUT, INSTRUCTION_MAP, registerName } from './isa.js';

const KNOWN_OPCODES = new Set([
  0b0110111, // LUI
  0b0010111, // AUIPC
  0b1101111, // JAL
  0b1100111, // JALR
  0b1100011, // BRANCH
  0b0000011, // LOAD
  0b0100011, // STORE
  0b0010011, // OP-IMM
  0b0110011, // OP
  0b0001111, // MISC-MEM (fence)
  0b1110011, // SYSTEM
]);

function extractCommonFields(word) {
  const w = toU32(word);
  return {
    opcode: getBits(w, 6, 0),
    rd: getBits(w, 11, 7),
    funct3: getBits(w, 14, 12),
    rs1: getBits(w, 19, 15),
    rs2: getBits(w, 24, 20),
    funct7: getBits(w, 31, 25),
  };
}

/**
 * Meng-encode satu instruksi RV32IM menjadi word 32-bit.
 * @param {object} spec - Spesifikasi instruksi.
 * @param {string} spec.mnemonic - Mnemonic instruksi (huruf kecil/besar).
 * @param {number} [spec.rd=0] - Register tujuan (0..31).
 * @param {number} [spec.rs1=0] - Register sumber 1 (0..31).
 * @param {number} [spec.rs2=0] - Register sumber 2 (0..31).
 * @param {number} [spec.imm=0] - Konstanta/offset immediate.
 * @returns {{ ok: boolean, word?: number, error?: string }} Hasil encoding 32-bit unsigned.
 */
export function encode({ mnemonic, rd = 0, rs1 = 0, rs2 = 0, imm = 0 }) {
  const mn = String(mnemonic ?? '').trim().toLowerCase();
  const info = INSTRUCTION_MAP.get(mn);
  if (!info) {
    return { ok: false, error: `Instruksi \`${mnemonic}\` tidak dikenal.` };
  }

  for (const [label, r] of [['rd', rd], ['rs1', rs1], ['rs2', rs2]]) {
    if (!Number.isInteger(r) || r < 0 || r > 31) {
      return { ok: false, error: `Register ${label}=${r} di luar rentang x0..x31.` };
    }
  }

  if (mn === 'ecall') return { ok: true, word: 0x00000073 };
  if (mn === 'ebreak') return { ok: true, word: 0x00100073 };
  if (mn === 'fence') return { ok: true, word: 0x0FF0000F };

  const iv = Number(imm);
  if (!Number.isInteger(iv)) {
    return { ok: false, error: `Immediate \`${imm}\` harus berupa bilangan bulat.` };
  }

  let word = 0;
  switch (info.fmt) {
    case 'R': {
      word =
        ((info.funct7 & 0x7F) << 25) |
        ((rs2 & 0x1F) << 20) |
        ((rs1 & 0x1F) << 15) |
        ((info.funct3 & 0x7) << 12) |
        ((rd & 0x1F) << 7) |
        (info.opcode & 0x7F);
      break;
    }

    case 'I': {
      if (info.category === 'shift') {
        if (iv < 0 || iv > 31) {
          return { ok: false, error: `Shift amount ${iv} di luar rentang 0..31.` };
        }
        word =
          ((info.funct7 & 0x7F) << 25) |
          ((iv & 0x1F) << 20) |
          ((rs1 & 0x1F) << 15) |
          ((info.funct3 & 0x7) << 12) |
          ((rd & 0x1F) << 7) |
          (info.opcode & 0x7F);
      } else {
        if (iv < -2048 || iv > 2047) {
          return { ok: false, error: `Immediate ${iv} di luar rentang −2048…2047.` };
        }
        word =
          ((iv & 0xFFF) << 20) |
          ((rs1 & 0x1F) << 15) |
          ((info.funct3 & 0x7) << 12) |
          ((rd & 0x1F) << 7) |
          (info.opcode & 0x7F);
      }
      break;
    }

    case 'S': {
      if (iv < -2048 || iv > 2047) {
        return { ok: false, error: `Immediate ${iv} di luar rentang −2048…2047.` };
      }
      const u12 = iv & 0xFFF;
      word =
        (((u12 >>> 5) & 0x7F) << 25) |
        ((rs2 & 0x1F) << 20) |
        ((rs1 & 0x1F) << 15) |
        ((info.funct3 & 0x7) << 12) |
        ((u12 & 0x1F) << 7) |
        (info.opcode & 0x7F);
      break;
    }

    case 'B': {
      if (iv < -4096 || iv > 4094 || (iv & 1) !== 0) {
        return { ok: false, error: `Offset branch ${iv} harus kelipatan 2 dalam rentang −4096…4094.` };
      }
      const u13 = iv & 0x1FFF;
      const b12 = (u13 >>> 12) & 1;
      const b11 = (u13 >>> 11) & 1;
      const b10_5 = (u13 >>> 5) & 0x3F;
      const b4_1 = (u13 >>> 1) & 0xF;
      word =
        (b12 << 31) |
        (b10_5 << 25) |
        ((rs2 & 0x1F) << 20) |
        ((rs1 & 0x1F) << 15) |
        ((info.funct3 & 0x7) << 12) |
        (b4_1 << 8) |
        (b11 << 7) |
        (info.opcode & 0x7F);
      break;
    }

    case 'U': {
      if (iv < 0 || iv > 0xFFFFF) {
        return { ok: false, error: `Immediate U-type ${iv} harus dalam rentang 0..0xFFFFF.` };
      }
      word = ((iv & 0xFFFFF) << 12) | ((rd & 0x1F) << 7) | (info.opcode & 0x7F);
      break;
    }

    case 'J': {
      if (iv < -1048576 || iv > 1048574 || (iv & 1) !== 0) {
        return { ok: false, error: `Offset J-type ${iv} harus kelipatan 2 dalam rentang −1048576…1048574.` };
      }
      const u21 = iv & 0x1FFFFF;
      const b20 = (u21 >>> 20) & 1;
      const b19_12 = (u21 >>> 12) & 0xFF;
      const b11 = (u21 >>> 11) & 1;
      const b10_1 = (u21 >>> 1) & 0x3FF;
      word =
        (b20 << 31) |
        (b10_1 << 21) |
        (b11 << 20) |
        (b19_12 << 12) |
        ((rd & 0x1F) << 7) |
        (info.opcode & 0x7F);
      break;
    }

    default:
      return { ok: false, error: `Format tidak dikenal: ${info.fmt}` };
  }

  return { ok: true, word: toU32(word) };
}

/**
 * Men-decode word 32-bit menjadi instruksi RV32IM atau mengembalikan kode error.
 * @param {number} word - Word instruksi 32-bit.
 * @returns {{ ok: boolean, mnemonic?: string, fmt?: string, rd?: number, rs1?: number, rs2?: number, imm?: number | null, fields?: object, error?: string }} Hasil decode.
 */
export function decode(word) {
  const w = toU32(word);
  if ((w & 0b11) !== 0b11) {
    return { ok: false, error: 'not-32bit' };
  }

  const fields = extractCommonFields(w);
  const { opcode, rd, funct3, rs1, rs2, funct7 } = fields;

  if (!KNOWN_OPCODES.has(opcode)) {
    return { ok: false, error: 'unknown-opcode' };
  }

  // U-type
  if (opcode === 0b0110111 || opcode === 0b0010111) {
    const mnemonic = opcode === 0b0110111 ? 'lui' : 'auipc';
    return {
      ok: true,
      mnemonic,
      fmt: 'U',
      rd,
      rs1: 0,
      rs2: 0,
      imm: getBits(w, 31, 12),
      fields,
    };
  }

  // J-type
  if (opcode === 0b1101111) {
    const raw =
      (getBits(w, 31, 31) << 20) |
      (getBits(w, 19, 12) << 12) |
      (getBits(w, 20, 20) << 11) |
      (getBits(w, 30, 21) << 1);
    return {
      ok: true,
      mnemonic: 'jal',
      fmt: 'J',
      rd,
      rs1: 0,
      rs2: 0,
      imm: signExtend(raw, 21),
      fields,
    };
  }

  // JALR
  if (opcode === 0b1100111) {
    if (funct3 !== 0b000) return { ok: false, error: 'illegal' };
    return {
      ok: true,
      mnemonic: 'jalr',
      fmt: 'I',
      rd,
      rs1,
      rs2: 0,
      imm: signExtend(getBits(w, 31, 20), 12),
      fields,
    };
  }

  // BRANCH
  if (opcode === 0b1100011) {
    const map = { 0: 'beq', 1: 'bne', 4: 'blt', 5: 'bge', 6: 'bltu', 7: 'bgeu' };
    const mnemonic = map[funct3];
    if (!mnemonic) return { ok: false, error: 'illegal' };
    const raw =
      (getBits(w, 31, 31) << 12) |
      (getBits(w, 7, 7) << 11) |
      (getBits(w, 30, 25) << 5) |
      (getBits(w, 11, 8) << 1);
    return {
      ok: true,
      mnemonic,
      fmt: 'B',
      rd: 0,
      rs1,
      rs2,
      imm: signExtend(raw, 13),
      fields,
    };
  }

  // LOAD
  if (opcode === 0b0000011) {
    const map = { 0: 'lb', 1: 'lh', 2: 'lw', 4: 'lbu', 5: 'lhu' };
    const mnemonic = map[funct3];
    if (!mnemonic) return { ok: false, error: 'illegal' };
    return {
      ok: true,
      mnemonic,
      fmt: 'I',
      rd,
      rs1,
      rs2: 0,
      imm: signExtend(getBits(w, 31, 20), 12),
      fields,
    };
  }

  // STORE
  if (opcode === 0b0100011) {
    const map = { 0: 'sb', 1: 'sh', 2: 'sw' };
    const mnemonic = map[funct3];
    if (!mnemonic) return { ok: false, error: 'illegal' };
    const raw = (getBits(w, 31, 25) << 5) | getBits(w, 11, 7);
    return {
      ok: true,
      mnemonic,
      fmt: 'S',
      rd: 0,
      rs1,
      rs2,
      imm: signExtend(raw, 12),
      fields,
    };
  }

  // OP-IMM
  if (opcode === 0b0010011) {
    if (funct3 === 0b001 || funct3 === 0b101) {
      if (funct3 === 0b001 && funct7 !== 0b0000000) return { ok: false, error: 'illegal' };
      if (funct3 === 0b101 && funct7 !== 0b0000000 && funct7 !== 0b0100000) {
        return { ok: false, error: 'illegal' };
      }
      const mnemonic = funct3 === 0b001 ? 'slli' : (funct7 === 0 ? 'srli' : 'srai');
      return {
        ok: true,
        mnemonic,
        fmt: 'I',
        rd,
        rs1,
        rs2: 0,
        imm: getBits(w, 24, 20),
        fields,
      };
    }
    const map = { 0: 'addi', 2: 'slti', 3: 'sltiu', 4: 'xori', 6: 'ori', 7: 'andi' };
    const mnemonic = map[funct3];
    if (!mnemonic) return { ok: false, error: 'illegal' };
    return {
      ok: true,
      mnemonic,
      fmt: 'I',
      rd,
      rs1,
      rs2: 0,
      imm: signExtend(getBits(w, 31, 20), 12),
      fields,
    };
  }

  // OP (R-type I & M)
  if (opcode === 0b0110011) {
    if (funct7 === 0b0000001) {
      const mMap = ['mul', 'mulh', 'mulhsu', 'mulhu', 'div', 'divu', 'rem', 'remu'];
      return {
        ok: true,
        mnemonic: mMap[funct3],
        fmt: 'R',
        rd,
        rs1,
        rs2,
        imm: null,
        fields,
      };
    }
    if (funct7 === 0b0000000) {
      const rMap = { 0: 'add', 1: 'sll', 2: 'slt', 3: 'sltu', 4: 'xor', 5: 'srl', 6: 'or', 7: 'and' };
      return {
        ok: true,
        mnemonic: rMap[funct3],
        fmt: 'R',
        rd,
        rs1,
        rs2,
        imm: null,
        fields,
      };
    }
    if (funct7 === 0b0100000 && (funct3 === 0 || funct3 === 5)) {
      return {
        ok: true,
        mnemonic: funct3 === 0 ? 'sub' : 'sra',
        fmt: 'R',
        rd,
        rs1,
        rs2,
        imm: null,
        fields,
      };
    }
    return { ok: false, error: 'illegal' };
  }

  // MISC-MEM (fence / fence.i)
  if (opcode === 0b0001111) {
    if (funct3 === 0b000) {
      return {
        ok: true,
        mnemonic: 'fence',
        fmt: 'I',
        rd: 0,
        rs1: 0,
        rs2: 0,
        imm: 0,
        fields,
      };
    }
    if (funct3 === 0b001) return { ok: false, error: 'unsupported' };
    return { ok: false, error: 'illegal' };
  }

  // SYSTEM (ecall, ebreak, CSR, mret/wfi)
  if (opcode === 0b1110011) {
    if (w === 0x00000073) {
      return { ok: true, mnemonic: 'ecall', fmt: 'I', rd: 0, rs1: 0, rs2: 0, imm: 0, fields };
    }
    if (w === 0x00100073) {
      return { ok: true, mnemonic: 'ebreak', fmt: 'I', rd: 0, rs1: 0, rs2: 0, imm: 1, fields };
    }
    if (funct3 !== 0b000 && funct3 !== 0b100) {
      return { ok: false, error: 'unsupported' };
    }
    if (funct3 === 0b000 && rd === 0 && rs1 === 0) {
      return { ok: false, error: 'unsupported' };
    }
    return { ok: false, error: 'illegal' };
  }

  return { ok: false, error: 'illegal' };
}

/**
 * Memformat hasil decode menjadi teks assembly kanonik (x-register atau ABI).
 * @param {object} decoded - Objek hasil decode yang valid.
 * @param {{ abi?: boolean }} [opts={}] - Opsi tampilan register ABI.
 * @returns {string} Teks assembly kanonik.
 */
export function formatAsm(decoded, { abi = false } = {}) {
  if (!decoded || !decoded.ok) return '';
  const { mnemonic, fmt, rd, rs1, rs2, imm } = decoded;
  const r = (n) => registerName(n, abi);

  if (mnemonic === 'ecall' || mnemonic === 'ebreak' || mnemonic === 'fence') {
    return mnemonic;
  }

  const info = INSTRUCTION_MAP.get(mnemonic);
  if (fmt === 'R') {
    return `${mnemonic} ${r(rd)}, ${r(rs1)}, ${r(rs2)}`;
  }
  if (fmt === 'I') {
    if (info?.category === 'load' || mnemonic === 'jalr') {
      return `${mnemonic} ${r(rd)}, ${imm}(${r(rs1)})`;
    }
    return `${mnemonic} ${r(rd)}, ${r(rs1)}, ${imm}`;
  }
  if (fmt === 'S') {
    return `${mnemonic} ${r(rs2)}, ${imm}(${r(rs1)})`;
  }
  if (fmt === 'B') {
    return `${mnemonic} ${r(rs1)}, ${r(rs2)}, ${imm}`;
  }
  if (fmt === 'U') {
    return `${mnemonic} ${r(rd)}, 0x${(imm >>> 0).toString(16).toLowerCase()}`;
  }
  if (fmt === 'J') {
    return `${mnemonic} ${r(rd)}, ${imm}`;
  }
  return mnemonic;
}

/**
 * Mengambil nilai field-field 32-bit berdasarkan format instruksi.
 * @param {number} word - Word instruksi 32-bit.
 * @param {'R'|'I'|'S'|'B'|'U'|'J'} fmt - Format instruksi.
 * @returns {Array<{ name: string, hi: number, lo: number, value: number }>} Daftar field dan nilainya.
 */
export function fieldsOf(word, fmt) {
  const layout = FIELD_LAYOUT[fmt] || FIELD_LAYOUT.R;
  const w = toU32(word);
  return layout.map((f) => ({
    name: f.name,
    hi: f.hi,
    lo: f.lo,
    value: getBits(w, f.hi, f.lo),
  }));
}
