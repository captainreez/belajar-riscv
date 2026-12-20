import { signExtend, toS32, toU32 } from './bits.js';
import { decode } from './encoder.js';
import { Memory } from './memory.js';

const INITIAL_SP = 0x7FFFEFFC;
const INITIAL_GP = 0x10008000;
const MAX_HISTORY = 10_000;

function readCString(mem, addr, maxLen = 10_000) {
  let out = '';
  for (let i = 0; i < maxLen; i++) {
    const b = mem.loadByte((addr + i) >>> 0, false);
    if (b === 0) break;
    out += String.fromCharCode(b);
  }
  return out;
}

/**
 * Membuat instance CPU RV32IM yang dapat di-step, run bertahap, dan undo.
 * @param {object} opts - Opsi CPU.
 * @param {object} opts.program - Hasil `assemble(source)` yang valid.
 * @returns {object} Instance CPU dengan `step`, `run`, `undo`, `reset`, `state`, `trace`, `memory`.
 */
export function createCPU({ program }) {
  const memory = new Memory();
  const textMap = new Map();
  const textStart = program?.textBase ?? 0x00400000;
  const textEntries = Array.isArray(program?.text) ? program.text : [];
  const textEnd = textStart + textEntries.length * 4;

  for (const item of textEntries) {
    textMap.set(item.addr >>> 0, item);
  }

  const regs = new Uint32Array(32);
  let pc = 0;
  let steps = 0;
  let output = '';
  let status = null;
  let exitCode = 0;
  const history = [];
  const trace = [];

  function reset() {
    regs.fill(0);
    regs[2] = INITIAL_SP >>> 0;
    regs[3] = INITIAL_GP >>> 0;
    pc = (program?.entry ?? textStart) >>> 0;
    steps = 0;
    output = '';
    status = null;
    exitCode = 0;
    history.length = 0;
    trace.length = 0;
    memory.clear();
    if (program?.data?.length) {
      memory.loadBytes(program.dataBase ?? 0x10010000, program.data);
    }
    for (const item of textEntries) {
      const a = item.addr >>> 0;
      const w = item.word >>> 0;
      memory._writeU8Raw(a, w & 0xFF);
      memory._writeU8Raw(a + 1, (w >>> 8) & 0xFF);
      memory._writeU8Raw(a + 2, (w >>> 16) & 0xFF);
      memory._writeU8Raw(a + 3, (w >>> 24) & 0xFF);
    }
  }

  reset();

  function step() {
    if (status === 'exit' || status === 'error' || status === 'end-of-text') {
      return { pc, word: 0, decoded: null, nextPc: pc, taken: false, changes: { regs: [], mem: [] }, output: '', status };
    }
    status = null;

    const curPc = pc >>> 0;
    const prevStatus = status;
    const prevExitCode = exitCode;
    const prevOutputLen = output.length;

    if ((curPc & 3) !== 0) {
      status = 'error';
      return { pc: curPc, word: 0, decoded: null, nextPc: curPc, taken: false, changes: { regs: [], mem: [] }, output: '', status, error: { code: 'pc-misaligned', pc: curPc, line: 0 } };
    }

    const entry = textMap.get(curPc);
    if (!entry) {
      if (curPc === (textEnd >>> 0) && textEntries.length > 0) {
        status = 'end-of-text';
        return { pc: curPc, word: 0, decoded: null, nextPc: curPc, taken: false, changes: { regs: [], mem: [] }, output: '', status };
      }
      status = 'error';
      return { pc: curPc, word: 0, decoded: null, nextPc: curPc, taken: false, changes: { regs: [], mem: [] }, output: '', status, error: { code: 'pc-out-of-range', pc: curPc, line: 0 } };
    }

    const decoded = decode(entry.word);
    if (!decoded.ok) {
      status = 'error';
      return { pc: curPc, word: entry.word, decoded: null, nextPc: curPc, taken: false, changes: { regs: [], mem: [] }, output: '', status, error: { code: 'illegal-instruction', pc: curPc, line: entry.line } };
    }

    const { mnemonic, rd, rs1, rs2, imm } = decoded;
    const v1 = regs[rs1] >>> 0;
    const v2 = regs[rs2] >>> 0;
    const s1 = v1 | 0;
    const s2 = v2 | 0;
    let nextPc = (curPc + 4) >>> 0;
    let taken = false;
    let stepOutput = '';
    const regChanges = [];
    const memChanges = [];

    const writeReg = (r, val) => {
      if (r === 0) return;
      const oldVal = regs[r] >>> 0;
      const newVal = val >>> 0;
      regs[r] = newVal;
      regChanges.push({ r, old: oldVal, new: newVal });
    };

    const failRun = (code) => {
      status = 'error';
      return { pc: curPc, word: entry.word, decoded, nextPc: curPc, taken: false, changes: { regs: [], mem: [] }, output: '', status, error: { code, pc: curPc, line: entry.line } };
    };

    switch (mnemonic) {
      case 'lui': writeReg(rd, (imm << 12) >>> 0); break;
      case 'auipc': writeReg(rd, (curPc + ((imm << 12) >>> 0)) >>> 0); break;
      case 'jal':
        writeReg(rd, (curPc + 4) >>> 0);
        nextPc = (curPc + imm) >>> 0;
        taken = true;
        break;
      case 'jalr': {
        const target = ((v1 + imm) & ~1) >>> 0;
        writeReg(rd, (curPc + 4) >>> 0);
        nextPc = target;
        taken = true;
        break;
      }
      case 'beq': if (v1 === v2) { nextPc = (curPc + imm) >>> 0; taken = true; } break;
      case 'bne': if (v1 !== v2) { nextPc = (curPc + imm) >>> 0; taken = true; } break;
      case 'blt': if (s1 < s2) { nextPc = (curPc + imm) >>> 0; taken = true; } break;
      case 'bge': if (s1 >= s2) { nextPc = (curPc + imm) >>> 0; taken = true; } break;
      case 'bltu': if (v1 < v2) { nextPc = (curPc + imm) >>> 0; taken = true; } break;
      case 'bgeu': if (v1 >= v2) { nextPc = (curPc + imm) >>> 0; taken = true; } break;

      case 'lb': case 'lbu': case 'lh': case 'lhu': case 'lw': {
        const addr = (v1 + imm) >>> 0;
        if ((mnemonic === 'lh' || mnemonic === 'lhu') && (addr & 1) !== 0) return failRun('misaligned-load');
        if (mnemonic === 'lw' && (addr & 3) !== 0) return failRun('misaligned-load');
        let val = 0;
        if (mnemonic === 'lb') val = memory.loadByte(addr, true) >>> 0;
        else if (mnemonic === 'lbu') val = memory.loadByte(addr, false) >>> 0;
        else if (mnemonic === 'lh') val = memory.loadHalf(addr, true) >>> 0;
        else if (mnemonic === 'lhu') val = memory.loadHalf(addr, false) >>> 0;
        else val = memory.loadWord(addr, false) >>> 0;
        writeReg(rd, val);
        break;
      }

      case 'sb': case 'sh': case 'sw': {
        const addr = (v1 + imm) >>> 0;
        const size = mnemonic === 'sb' ? 1 : (mnemonic === 'sh' ? 2 : 4);
        if (mnemonic === 'sh' && (addr & 1) !== 0) return failRun('misaligned-store');
        if (mnemonic === 'sw' && (addr & 3) !== 0) return failRun('misaligned-store');
        if (addr >= (textStart >>> 0) && addr < (textEnd >>> 0)) return failRun('store-to-text');
        const res = size === 1 ? memory.storeByte(addr, v2) : (size === 2 ? memory.storeHalf(addr, v2) : memory.storeWord(addr, v2));
        memChanges.push({ addr, size, old: res.oldVal, new: res.newVal });
        break;
      }

      case 'addi': writeReg(rd, (s1 + imm) >>> 0); break;
      case 'slti': writeReg(rd, s1 < imm ? 1 : 0); break;
      case 'sltiu': writeReg(rd, v1 < (imm >>> 0) ? 1 : 0); break;
      case 'xori': writeReg(rd, (v1 ^ (imm >>> 0)) >>> 0); break;
      case 'ori': writeReg(rd, (v1 | (imm >>> 0)) >>> 0); break;
      case 'andi': writeReg(rd, (v1 & (imm >>> 0)) >>> 0); break;
      case 'slli': writeReg(rd, (v1 << (imm & 31)) >>> 0); break;
      case 'srli': writeReg(rd, (v1 >>> (imm & 31)) >>> 0); break;
      case 'srai': writeReg(rd, (s1 >> (imm & 31)) >>> 0); break;

      case 'add': writeReg(rd, (v1 + v2) >>> 0); break;
      case 'sub': writeReg(rd, (v1 - v2) >>> 0); break;
      case 'sll': writeReg(rd, (v1 << (v2 & 31)) >>> 0); break;
      case 'slt': writeReg(rd, s1 < s2 ? 1 : 0); break;
      case 'sltu': writeReg(rd, v1 < v2 ? 1 : 0); break;
      case 'xor': writeReg(rd, (v1 ^ v2) >>> 0); break;
      case 'srl': writeReg(rd, (v1 >>> (v2 & 31)) >>> 0); break;
      case 'sra': writeReg(rd, (s1 >> (v2 & 31)) >>> 0); break;
      case 'or': writeReg(rd, (v1 | v2) >>> 0); break;
      case 'and': writeReg(rd, (v1 & v2) >>> 0); break;

      case 'mul': writeReg(rd, Math.imul(s1, s2) >>> 0); break;
      case 'mulh': {
        const prod = BigInt(s1) * BigInt(s2);
        writeReg(rd, Number((prod >> 32n) & 0xFFFFFFFFn));
        break;
      }
      case 'mulhsu': {
        const prod = BigInt(s1) * BigInt(v2);
        writeReg(rd, Number((prod >> 32n) & 0xFFFFFFFFn));
        break;
      }
      case 'mulhu': {
        const prod = BigInt(v1) * BigInt(v2);
        writeReg(rd, Number((prod >> 32n) & 0xFFFFFFFFn));
        break;
      }
      case 'div': {
        if (s2 === 0) writeReg(rd, 0xFFFFFFFF);
        else if (s1 === -2147483648 && s2 === -1) writeReg(rd, 0x80000000);
        else writeReg(rd, toU32(Math.trunc(s1 / s2)));
        break;
      }
      case 'divu': writeReg(rd, v2 === 0 ? 0xFFFFFFFF : toU32(Math.floor(v1 / v2))); break;
      case 'rem': {
        if (s2 === 0) writeReg(rd, v1);
        else if (s1 === -2147483648 && s2 === -1) writeReg(rd, 0);
        else writeReg(rd, toU32(s1 % s2));
        break;
      }
      case 'remu': writeReg(rd, v2 === 0 ? v1 : toU32(v1 % v2)); break;

      case 'fence': break;
      case 'ebreak': status = 'breakpoint'; break;
      case 'ecall': {
        const svc = regs[17] | 0; // a7
        const a0u = regs[10] >>> 0;
        const a0s = toS32(a0u);
        if (svc === 1) stepOutput = String(a0s);
        else if (svc === 4) stepOutput = readCString(memory, a0u);
        else if (svc === 10) { status = 'exit'; exitCode = 0; }
        else if (svc === 11) stepOutput = String.fromCharCode(a0u & 0xFF);
        else if (svc === 34) stepOutput = '0x' + a0u.toString(16).toLowerCase().padStart(8, '0');
        else if (svc === 35) stepOutput = a0u.toString(2).padStart(32, '0');
        else if (svc === 36) stepOutput = String(a0u);
        else if (svc === 93) { status = 'exit'; exitCode = a0s; }
        else return failRun('unknown-ecall');
        break;
      }
    }

    regs[0] = 0;
    pc = nextPc;
    steps += 1;
    output += stepOutput;

    const result = {
      pc: curPc,
      word: entry.word,
      line: entry.line,
      decoded,
      nextPc,
      taken,
      changes: { regs: regChanges, mem: memChanges },
      output: stepOutput,
      status,
    };

    trace.push({ pc: curPc, decoded, taken });
    if (history.length >= MAX_HISTORY) history.shift();
    history.push({ prevPc: curPc, prevStatus, prevExitCode, prevOutputLen, regChanges, memChanges });

    return result;
  }

  function undo() {
    const snap = history.pop();
    if (!snap) return false;
    for (let i = snap.regChanges.length - 1; i >= 0; i--) {
      const rc = snap.regChanges[i];
      regs[rc.r] = rc.old >>> 0;
    }
    regs[0] = 0;
    for (let i = snap.memChanges.length - 1; i >= 0; i--) {
      const mc = snap.memChanges[i];
      if (mc.size === 1) memory.storeByte(mc.addr, mc.old);
      else if (mc.size === 2) memory.storeHalf(mc.addr, mc.old);
      else memory.storeWord(mc.addr, mc.old);
    }
    pc = snap.prevPc >>> 0;
    status = snap.prevStatus;
    exitCode = snap.prevExitCode;
    output = output.slice(0, snap.prevOutputLen);
    steps = Math.max(0, steps - 1);
    trace.pop();
    return true;
  }

  function run({ maxSteps = 100_000, breakpoints = new Set(), chunk = 2000 } = {}) {
    return new Promise((resolve) => {
      let ran = 0;
      const tick = () => {
        for (let i = 0; i < chunk; i++) {
          if (ran > 0 && breakpoints.has(pc >>> 0)) {
            status = 'breakpoint';
            resolve(stateSnapshot());
            return;
          }
          const res = step();
          ran += 1;
          if (res.status === 'exit' || res.status === 'end-of-text' || res.status === 'error' || res.status === 'breakpoint') {
            resolve({ ...stateSnapshot(), error: res.error });
            return;
          }
          if (ran >= maxSteps) {
            status = 'step-limit';
            resolve(stateSnapshot());
            return;
          }
        }
        setTimeout(tick, 0);
      };
      tick();
    });
  }

  function stateSnapshot() {
    return { pc: pc >>> 0, regs, steps, output, status, exitCode };
  }

  return {
    step,
    run,
    undo,
    reset,
    memory,
    trace,
    get state() {
      return stateSnapshot();
    },
  };
}
