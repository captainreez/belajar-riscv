import { parseNumber, signExtend } from './bits.js';
import { INSTRUCTIONS, INSTRUCTION_MAP, PSEUDO, parseRegister } from './isa.js';
import { decode, encode, formatAsm } from './encoder.js';

export const TEXT_BASE = 0x00400000;
export const DATA_BASE = 0x10010000;

const ALL_MNEMONICS = Array.from(new Set([
  ...INSTRUCTIONS.map((i) => i.mnemonic),
  ...PSEUDO.map((p) => p.mnemonic),
]));

function levenshtein(a, b) {
  const dp = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 0; j <= b.length; j++) dp[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[a.length][b.length];
}

function suggestMnemonic(mn) {
  let best = null;
  let bestDist = 3;
  for (const cand of ALL_MNEMONICS) {
    const d = levenshtein(mn, cand);
    if (d < bestDist) {
      bestDist = d;
      best = cand;
    }
  }
  return best ? `Mungkin maksudmu \`${best}\`?` : '';
}

function stripComment(line) {
  let quote = null;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (quote) {
      if (ch === '\\') { i += 1; continue; }
      if (ch === quote) quote = null;
    } else if (ch === '"' || ch === "'") {
      quote = ch;
    } else if (ch === '#') {
      return line.slice(0, i);
    }
  }
  return line;
}

function splitOperands(str) {
  const out = [];
  let cur = '';
  let quote = null;
  for (let i = 0; i < str.length; i++) {
    const ch = str[i];
    if (quote) {
      cur += ch;
      if (ch === '\\' && i + 1 < str.length) {
        cur += str[++i];
      } else if (ch === quote) {
        quote = null;
      }
    } else if (ch === '"' || ch === "'") {
      quote = ch;
      cur += ch;
    } else if (ch === ',') {
      out.push(cur.trim());
      cur = '';
    } else {
      cur += ch;
    }
  }
  if (cur.trim() !== '') out.push(cur.trim());
  return out;
}

function parseStringLiteral(token) {
  if (!token.startsWith('"') || !token.endsWith('"') || token.length < 2) return null;
  const bytes = [];
  for (let i = 1; i < token.length - 1; i++) {
    const ch = token[i];
    if (ch === '\\') {
      if (i + 1 >= token.length - 1) return null;
      const esc = token[++i];
      const map = { n: 10, t: 9, r: 13, '0': 0, '\\': 92, '"': 34 };
      bytes.push(esc in map ? map[esc] : esc.charCodeAt(0));
    } else {
      bytes.push(ch.charCodeAt(0) & 0xFF);
    }
  }
  return bytes;
}

function parseMemOperand(op) {
  const m = /^([^()]*)\(([^()]+)\)$/.exec(op.trim());
  if (!m) return null;
  const immStr = m[1].trim();
  const rs1 = parseRegister(m[2].trim());
  const immRes = immStr === '' ? { ok: true, value: 0 } : parseNumber(immStr);
  return { immStr, immRes, rs1 };
}

function liWords(rd, val) {
  const s32 = val | 0;
  if (s32 >= -2048 && s32 <= 2047) {
    return [{ mnemonic: 'addi', rd, rs1: 0, imm: s32 }];
  }
  const lo = signExtend(s32 & 0xFFF, 12);
  const hi = ((s32 - lo) >>> 12) & 0xFFFFF;
  const ops = [{ mnemonic: 'lui', rd, imm: hi }];
  if (lo !== 0) ops.push({ mnemonic: 'addi', rd, rs1: rd, imm: lo });
  return ops;
}

function err(line, code, message, hint = '') {
  return { ok: false, error: { line, code, message, hint } };
}

function regCheck(tok, line) {
  const r = parseRegister(tok);
  if (r === -1) {
    return err(line, 'bad-register', `\`${tok}\` bukan register. Gunakan x0–x31 atau nama ABI (t0, a0, …).`);
  }
  return { ok: true, reg: r };
}

function numCheck(tok, line) {
  const res = parseNumber(tok);
  if (!res.ok) return err(line, 'bad-immediate', res.error);
  return { ok: true, value: res.value };
}

function expandInstruction(mn, ops, line, pc, symbols, pass1) {
  const fail = (code, msg, hint = '') => err(line, code, msg, hint);
  const needCount = (n, desc) => ops.length !== n ? fail('operand-count', `\`${mn}\` butuh ${n} operand: ${desc}.`) : null;

  if (mn === 'nop') return ops.length ? fail('operand-count', '`nop` tidak memakai operand.') : { ok: true, items: [{ mnemonic: 'addi', rd: 0, rs1: 0, imm: 0 }] };
  if (mn === 'ecall' || mn === 'ebreak' || mn === 'fence') {
    return ops.length ? fail('operand-count', `\`${mn}\` tidak memakai operand.`) : { ok: true, items: [{ mnemonic: mn }] };
  }
  if (mn === 'ret') return ops.length ? fail('operand-count', '`ret` tidak memakai operand.') : { ok: true, items: [{ mnemonic: 'jalr', rd: 0, rs1: 1, imm: 0 }] };

  if (mn === 'li') {
    const c = needCount(2, 'rd, nilai'); if (c) return c;
    const rd = regCheck(ops[0], line); if (!rd.ok) return rd;
    const imm = numCheck(ops[1], line); if (!imm.ok) return imm;
    if (imm.value < -(2 ** 31) || imm.value > 2 ** 32 - 1) return fail('imm-range', `Nilai ${imm.value} di luar rentang 32-bit.`);
    return { ok: true, items: liWords(rd.reg, imm.value) };
  }

  if (mn === 'la') {
    const c = needCount(2, 'rd, label'); if (c) return c;
    const rd = regCheck(ops[0], line); if (!rd.ok) return rd;
    if (pass1) return { ok: true, count: 2 };
    if (!(ops[1] in symbols)) return fail('undefined-label', `Label \`${ops[1]}\` belum didefinisikan.`);
    const delta = (symbols[ops[1]] - pc) | 0;
    const lo = signExtend(delta & 0xFFF, 12);
    const hi = ((delta - lo) >>> 12) & 0xFFFFF;
    return { ok: true, items: [{ mnemonic: 'auipc', rd: rd.reg, imm: hi }, { mnemonic: 'addi', rd: rd.reg, rs1: rd.reg, imm: lo }] };
  }

  if (['mv', 'not', 'neg', 'seqz', 'snez', 'sltz', 'sgtz'].includes(mn)) {
    const c = needCount(2, 'rd, rs'); if (c) return c;
    const rd = regCheck(ops[0], line); if (!rd.ok) return rd;
    const rs = regCheck(ops[1], line); if (!rs.ok) return rs;
    const map = {
      mv: { mnemonic: 'addi', rd: rd.reg, rs1: rs.reg, imm: 0 },
      not: { mnemonic: 'xori', rd: rd.reg, rs1: rs.reg, imm: -1 },
      neg: { mnemonic: 'sub', rd: rd.reg, rs1: 0, rs2: rs.reg },
      seqz: { mnemonic: 'sltiu', rd: rd.reg, rs1: rs.reg, imm: 1 },
      snez: { mnemonic: 'sltu', rd: rd.reg, rs1: 0, rs2: rs.reg },
      sltz: { mnemonic: 'slt', rd: rd.reg, rs1: rs.reg, imm: 0, rs2: 0 },
      sgtz: { mnemonic: 'slt', rd: rd.reg, rs1: 0, rs2: rs.reg },
    };
    return { ok: true, items: [map[mn]] };
  }

  if (mn === 'j' || mn === 'call' || mn === 'tail' || (mn === 'jal' && ops.length === 1)) {
    const c = needCount(1, 'label'); if (c) return c;
    const targetTok = ops[0];
    if (parseNumber(targetTok).ok) return fail('label-required', 'Target lompatan harus berupa label.');
    if (pass1) return { ok: true, count: 1 };
    if (!(targetTok in symbols)) return fail('undefined-label', `Label \`${targetTok}\` belum didefinisikan.`);
    const off = (symbols[targetTok] - pc) | 0;
    const rd = (mn === 'call' || mn === 'jal') ? 1 : 0;
    return { ok: true, items: [{ mnemonic: 'jal', rd, imm: off }] };
  }

  if (mn === 'jr') {
    const c = needCount(1, 'rs'); if (c) return c;
    const rs = regCheck(ops[0], line); if (!rs.ok) return rs;
    return { ok: true, items: [{ mnemonic: 'jalr', rd: 0, rs1: rs.reg, imm: 0 }] };
  }

  if (mn === 'jal') {
    const c = needCount(2, 'rd, label'); if (c) return c;
    const rd = regCheck(ops[0], line); if (!rd.ok) return rd;
    if (parseNumber(ops[1]).ok) return fail('label-required', 'Target lompatan harus berupa label.');
    if (pass1) return { ok: true, count: 1 };
    if (!(ops[1] in symbols)) return fail('undefined-label', `Label \`${ops[1]}\` belum didefinisikan.`);
    return { ok: true, items: [{ mnemonic: 'jal', rd: rd.reg, imm: (symbols[ops[1]] - pc) | 0 }] };
  }

  if (mn === 'jalr') {
    if (ops.length === 1) {
      const rs = regCheck(ops[0], line); if (!rs.ok) return rs;
      return { ok: true, items: [{ mnemonic: 'jalr', rd: 1, rs1: rs.reg, imm: 0 }] };
    }
    if (ops.length === 2) {
      const rd = regCheck(ops[0], line); if (!rd.ok) return rd;
      if (ops[1].includes('(')) {
        const mem = parseMemOperand(ops[1]);
        if (!mem || !mem.immRes.ok) return fail('bad-operand', 'Format operand memori harus `offset(register)`.');
        if (mem.rs1 === -1) return fail('bad-register', `Register pada \`${ops[1]}\` tidak valid.`);
        return { ok: true, items: [{ mnemonic: 'jalr', rd: rd.reg, rs1: mem.rs1, imm: mem.immRes.value }] };
      }
      const rs1 = regCheck(ops[1], line); if (!rs1.ok) return rs1;
      return { ok: true, items: [{ mnemonic: 'jalr', rd: rd.reg, rs1: rs1.reg, imm: 0 }] };
    }
    if (ops.length === 3) {
      const rd = regCheck(ops[0], line); if (!rd.ok) return rd;
      const rs1 = regCheck(ops[1], line); if (!rs1.ok) return rs1;
      const imm = numCheck(ops[2], line); if (!imm.ok) return imm;
      if (imm.value < -2048 || imm.value > 2047) return fail('imm-range', `Immediate ${imm.value} di luar rentang −2048…2047 untuk jalr.`);
      return { ok: true, items: [{ mnemonic: 'jalr', rd: rd.reg, rs1: rs1.reg, imm: imm.value }] };
    }
    return fail('operand-count', '`jalr` butuh 1–3 operand.');
  }

  if (['beqz', 'bnez', 'blez', 'bgez', 'bltz', 'bgtz'].includes(mn)) {
    const c = needCount(2, 'rs, label'); if (c) return c;
    const rs = regCheck(ops[0], line); if (!rs.ok) return rs;
    if (parseNumber(ops[1]).ok) return fail('label-required', 'Target lompatan harus berupa label.');
    if (pass1) return { ok: true, count: 1 };
    if (!(ops[1] in symbols)) return fail('undefined-label', `Label \`${ops[1]}\` belum didefinisikan.`);
    const off = (symbols[ops[1]] - pc) | 0;
    if (off < -4096 || off > 4094) return fail('branch-range', 'Label terlalu jauh untuk percabangan (maks ±4 KiB).');
    const bmap = {
      beqz: ['beq', rs.reg, 0], bnez: ['bne', rs.reg, 0],
      blez: ['bge', 0, rs.reg], bgez: ['bge', rs.reg, 0],
      bltz: ['blt', rs.reg, 0], bgtz: ['blt', 0, rs.reg],
    };
    const [realMn, r1, r2] = bmap[mn];
    return { ok: true, items: [{ mnemonic: realMn, rs1: r1, rs2: r2, imm: off }] };
  }

  if (['bgt', 'ble', 'bgtu', 'bleu'].includes(mn)) {
    const c = needCount(3, 'rs, rt, label'); if (c) return c;
    const r1 = regCheck(ops[0], line); if (!r1.ok) return r1;
    const r2 = regCheck(ops[1], line); if (!r2.ok) return r2;
    if (parseNumber(ops[2]).ok) return fail('label-required', 'Target lompatan harus berupa label.');
    if (pass1) return { ok: true, count: 1 };
    if (!(ops[2] in symbols)) return fail('undefined-label', `Label \`${ops[2]}\` belum didefinisikan.`);
    const off = (symbols[ops[2]] - pc) | 0;
    if (off < -4096 || off > 4094) return fail('branch-range', 'Label terlalu jauh untuk percabangan (maks ±4 KiB).');
    const swap = { bgt: 'blt', ble: 'bge', bgtu: 'bltu', bleu: 'bgeu' };
    return { ok: true, items: [{ mnemonic: swap[mn], rs1: r2.reg, rs2: r1.reg, imm: off }] };
  }

  const info = INSTRUCTION_MAP.get(mn);
  if (!info) return fail('unknown-mnemonic', `Instruksi \`${mn}\` tidak dikenal.`, suggestMnemonic(mn));

  if (info.fmt === 'R') {
    const c = needCount(3, 'rd, rs1, rs2'); if (c) return c;
    const rd = regCheck(ops[0], line); if (!rd.ok) return rd;
    const rs1 = regCheck(ops[1], line); if (!rs1.ok) return rs1;
    const rs2 = regCheck(ops[2], line); if (!rs2.ok) return rs2;
    return { ok: true, items: [{ mnemonic: mn, rd: rd.reg, rs1: rs1.reg, rs2: rs2.reg }] };
  }

  if (info.fmt === 'I' && info.category === 'load') {
    const c = needCount(2, 'rd, offset(rs1)'); if (c) return c;
    const rd = regCheck(ops[0], line); if (!rd.ok) return rd;
    const mem = parseMemOperand(ops[1]);
    if (!mem) return fail('bad-operand', 'Format operand memori harus `offset(register)`.');
    if (mem.rs1 === -1) return fail('bad-register', `Register pada \`${ops[1]}\` tidak valid.`);
    if (!mem.immRes.ok) return fail('bad-immediate', mem.immRes.error);
    if (mem.immRes.value < -2048 || mem.immRes.value > 2047) return fail('imm-range', `Offset ${mem.immRes.value} di luar rentang −2048…2047.`);
    return { ok: true, items: [{ mnemonic: mn, rd: rd.reg, rs1: mem.rs1, imm: mem.immRes.value }] };
  }

  if (info.fmt === 'I') {
    const c = needCount(3, 'rd, rs1, imm'); if (c) return c;
    const rd = regCheck(ops[0], line); if (!rd.ok) return rd;
    const rs1 = regCheck(ops[1], line); if (!rs1.ok) return rs1;
    const imm = numCheck(ops[2], line); if (!imm.ok) return imm;
    if (info.category === 'shift' && (imm.value < 0 || imm.value > 31)) {
      return fail('imm-range', `Shift amount ${imm.value} di luar rentang 0…31 untuk ${mn}.`);
    }
    if (info.category !== 'shift' && (imm.value < -2048 || imm.value > 2047)) {
      return fail('imm-range', `Immediate ${imm.value} di luar rentang −2048…2047 untuk ${mn}.`, 'Gunakan `li` lalu instruksi register.');
    }
    return { ok: true, items: [{ mnemonic: mn, rd: rd.reg, rs1: rs1.reg, imm: imm.value }] };
  }

  if (info.fmt === 'S') {
    const c = needCount(2, 'rs2, offset(rs1)'); if (c) return c;
    const rs2 = regCheck(ops[0], line); if (!rs2.ok) return rs2;
    const mem = parseMemOperand(ops[1]);
    if (!mem) return fail('bad-operand', 'Format operand memori harus `offset(register)`.');
    if (mem.rs1 === -1) return fail('bad-register', `Register pada \`${ops[1]}\` tidak valid.`);
    if (!mem.immRes.ok) return fail('bad-immediate', mem.immRes.error);
    if (mem.immRes.value < -2048 || mem.immRes.value > 2047) return fail('imm-range', `Offset ${mem.immRes.value} di luar rentang −2048…2047.`);
    return { ok: true, items: [{ mnemonic: mn, rs1: mem.rs1, rs2: rs2.reg, imm: mem.immRes.value }] };
  }

  if (info.fmt === 'B') {
    const c = needCount(3, 'rs1, rs2, label'); if (c) return c;
    const r1 = regCheck(ops[0], line); if (!r1.ok) return r1;
    const r2 = regCheck(ops[1], line); if (!r2.ok) return r2;
    if (parseNumber(ops[2]).ok) return fail('label-required', 'Target lompatan harus berupa label.');
    if (pass1) return { ok: true, count: 1 };
    if (!(ops[2] in symbols)) return fail('undefined-label', `Label \`${ops[2]}\` belum didefinisikan.`);
    const off = (symbols[ops[2]] - pc) | 0;
    if (off < -4096 || off > 4094) return fail('branch-range', 'Label terlalu jauh untuk percabangan (maks ±4 KiB).');
    return { ok: true, items: [{ mnemonic: mn, rs1: r1.reg, rs2: r2.reg, imm: off }] };
  }

  if (info.fmt === 'U') {
    const c = needCount(2, 'rd, imm'); if (c) return c;
    const rd = regCheck(ops[0], line); if (!rd.ok) return rd;
    const imm = numCheck(ops[1], line); if (!imm.ok) return imm;
    if (imm.value < 0 || imm.value > 0xFFFFF) return fail('imm-range', `Immediate ${imm.value} di luar rentang 0…0xFFFFF.`);
    return { ok: true, items: [{ mnemonic: mn, rd: rd.reg, imm: imm.value }] };
  }

  return fail('unknown-mnemonic', `Instruksi \`${mn}\` tidak dikenal.`);
}

/**
 * Merakit kode assembly RV32IM menjadi segmen teks, segmen data, dan tabel simbol (dua pass).
 * @param {string} source - Kode sumber assembly.
 * @returns {{ ok: boolean, errors: Array<{ line: number, code: string, message: string, hint?: string }>, text: Array<object>, data: Uint8Array, dataBase: number, textBase: number, symbols: Record<string, number>, entry: number }} Hasil perakitan.
 */
export function assemble(source) {
  const lines = String(source ?? '').replace(/\r\n/g, '\n').split('\n');
  const symbols = {};
  const labelLines = {};
  const dataBytes = [];
  const dataPatches = [];
  const textItems = [];

  let section = 'text';
  let textPc = TEXT_BASE;
  let dataPc = DATA_BASE;

  const failOut = (error) => ({
    ok: false,
    errors: [error],
    text: [],
    data: new Uint8Array(0),
    dataBase: DATA_BASE,
    textBase: TEXT_BASE,
    symbols: {},
    entry: TEXT_BASE,
  });

  const alignData = (n) => {
    const rem = dataPc % n;
    if (rem !== 0) {
      const pad = n - rem;
      for (let i = 0; i < pad; i++) dataBytes.push(0);
      dataPc += pad;
    }
  };

  for (let idx = 0; idx < lines.length; idx++) {
    const lineNo = idx + 1;
    let rest = stripComment(lines[idx]).trim();
    if (!rest) continue;

    while (true) {
      const lm = /^([A-Za-z_.][A-Za-z0-9_.]*):(.*)$/.exec(rest);
      if (!lm) break;
      const lbl = lm[1];
      if (parseRegister(lbl) !== -1) {
        return failOut({ line: lineNo, code: 'bad-label', message: 'Nama label tidak boleh sama dengan nama register.' });
      }
      if (lbl in symbols) {
        return failOut({ line: lineNo, code: 'duplicate-label', message: `Label \`${lbl}\` sudah dipakai di baris ${labelLines[lbl]}.` });
      }
      symbols[lbl] = section === 'text' ? textPc : dataPc;
      labelLines[lbl] = lineNo;
      rest = lm[2].trim();
      if (!rest) break;
    }
    if (!rest) continue;

    if (rest.startsWith('.')) {
      const dm = /^(\.[A-Za-z_][A-Za-z0-9_]*)(?:\s+(.*))?$/.exec(rest);
      if (!dm) return failOut({ line: lineNo, code: 'unknown-directive', message: `Direktif tidak valid: ${rest}` });
      const dir = dm[1].toLowerCase();
      const argStr = (dm[2] || '').trim();

      if (dir === '.text') { section = 'text'; continue; }
      if (dir === '.data') { section = 'data'; continue; }
      if (dir === '.globl' || dir === '.global') continue;

      if (section !== 'data') {
        return failOut({ line: lineNo, code: 'directive-in-text', message: `Direktif data ${dir} hanya boleh di segmen .data.` });
      }

      if (dir === '.align') {
        const n = parseNumber(argStr);
        if (!n.ok || n.value < 0 || n.value > 12) return failOut({ line: lineNo, code: 'bad-immediate', message: 'Argumen .align tidak valid.' });
        alignData(1 << n.value);
      } else if (dir === '.space') {
        const n = parseNumber(argStr);
        if (!n.ok || n.value < 0) return failOut({ line: lineNo, code: 'bad-immediate', message: 'Argumen .space tidak valid.' });
        for (let i = 0; i < n.value; i++) dataBytes.push(0);
        dataPc += n.value;
      } else if (dir === '.ascii' || dir === '.asciz' || dir === '.string') {
        const parsed = parseStringLiteral(argStr);
        if (!parsed) return failOut({ line: lineNo, code: 'bad-string', message: 'Literal string tidak valid.' });
        for (const b of parsed) dataBytes.push(b);
        dataPc += parsed.length;
        if (dir !== '.ascii') { dataBytes.push(0); dataPc += 1; }
      } else if (dir === '.byte' || dir === '.half' || dir === '.word') {
        const size = dir === '.byte' ? 1 : (dir === '.half' ? 2 : 4);
        if (size > 1) alignData(size);
        const vals = splitOperands(argStr);
        for (const tok of vals) {
          const num = parseNumber(tok);
          const offset = dataBytes.length;
          for (let i = 0; i < size; i++) dataBytes.push(0);
          if (num.ok) {
            const v = num.value >>> 0;
            for (let i = 0; i < size; i++) dataBytes[offset + i] = (v >>> (i * 8)) & 0xFF;
          } else if (dir === '.word' && /^[A-Za-z_.][A-Za-z0-9_.]*$/.test(tok)) {
            dataPatches.push({ offset, label: tok, line: lineNo });
          } else {
            return failOut({ line: lineNo, code: 'bad-immediate', message: `\`${tok}\` bukan nilai data yang valid.` });
          }
          dataPc += size;
        }
      } else {
        return failOut({ line: lineNo, code: 'unknown-directive', message: `Direktif \`${dir}\` tidak dikenal.` });
      }
      continue;
    }

    if (section !== 'text') {
      return failOut({ line: lineNo, code: 'instr-in-data', message: 'Instruksi tidak boleh berada di segmen .data.' });
    }

    const im = /^([A-Za-z][A-Za-z0-9.]*)(?:\s+(.*))?$/.exec(rest);
    if (!im) return failOut({ line: lineNo, code: 'unknown-mnemonic', message: `Baris tidak dikenali: ${rest}` });
    const mn = im[1].toLowerCase();
    const ops = im[2] ? splitOperands(im[2]) : [];
    const exp = expandInstruction(mn, ops, lineNo, textPc, symbols, true);
    if (!exp.ok) return failOut(exp.error);
    const count = exp.count ?? exp.items.length;
    textItems.push({ addr: textPc, line: lineNo, source: lines[idx].trim(), mn, ops, count });
    textPc += count * 4;
  }

  // Patch .word label references
  for (const p of dataPatches) {
    if (!(p.label in symbols)) {
      return failOut({ line: p.line, code: 'undefined-label', message: `Label \`${p.label}\` belum didefinisikan.` });
    }
    const v = symbols[p.label] >>> 0;
    for (let i = 0; i < 4; i++) dataBytes[p.offset + i] = (v >>> (i * 8)) & 0xFF;
  }

  // Pass 2: encode text segment
  const text = [];
  for (const item of textItems) {
    const exp = expandInstruction(item.mn, item.ops, item.line, item.addr, symbols, false);
    if (!exp.ok) return failOut(exp.error);
    exp.items.forEach((spec, subIdx) => {
      const addr = item.addr + subIdx * 4;
      const enc = encode(spec);
      if (!enc.ok) {
        throw new Error(`Encoder gagal pada baris ${item.line}: ${enc.error}`);
      }
      const dec = decode(enc.word);
      text.push({
        addr,
        word: enc.word,
        line: item.line,
        source: item.source,
        asm: formatAsm(dec, { abi: false }),
        asmAbi: formatAsm(dec, { abi: true }),
        expandedFrom: item.count > 1 || item.mn !== spec.mnemonic ? item.mn : null,
      });
    });
  }

  return {
    ok: true,
    errors: [],
    text,
    data: new Uint8Array(dataBytes),
    dataBase: DATA_BASE,
    textBase: TEXT_BASE,
    symbols,
    entry: symbols.main ?? TEXT_BASE,
  };
}
