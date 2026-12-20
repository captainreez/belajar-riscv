import { assemble } from './assembler.js';
import { createCPU } from './cpu.js';
import { formatAsm } from './encoder.js';

const LOAD_OPS = new Set(['lb', 'lh', 'lw', 'lbu', 'lhu']);
const STORE_OPS = new Set(['sb', 'sh', 'sw']);
const BRANCH_OPS = new Set(['beq', 'bne', 'blt', 'bge', 'bltu', 'bgeu']);
const REG_NAMES = [
  'zero', 'ra', 'sp', 'gp', 'tp', 't0', 't1', 't2',
  's0', 's1', 'a0', 'a1', 'a2', 'a3', 'a4', 'a5',
  'a6', 'a7', 's2', 's3', 's4', 's5', 's6', 's7',
  's8', 's9', 's10', 's11', 't3', 't4', 't5', 't6',
];

function sourcesOf(dec) {
  if (!dec) return [];
  if (dec.fmt === 'U' || dec.fmt === 'J') return [];
  if (dec.fmt === 'I') return dec.rs1 ? [dec.rs1] : [];
  const res = [];
  if (dec.rs1) res.push(dec.rs1);
  if (dec.rs2 && (dec.fmt === 'R' || dec.fmt === 'S' || dec.fmt === 'B')) res.push(dec.rs2);
  return res;
}

function destOf(dec) {
  if (!dec || STORE_OPS.has(dec.mnemonic) || BRANCH_OPS.has(dec.mnemonic)) return 0;
  return dec.rd || 0;
}

/**
 * Mensimulasikan eksekusi pipeline 5 tahap (IF, ID, EX, MEM, WB) untuk kode assembly RV32IM.
 * @param {string} source - Kode sumber assembly.
 * @param {{ forwarding?: boolean, maxSteps?: number }} [opts] - Opsi pipeline.
 * @returns {{ ok: boolean, rows: object[], totalCycles: number, instructions: number, stallCycles: number, flushCycles: number, cpi: number }} Hasil simulasi pipeline.
 */
export function simulatePipeline(source, opts = {}) {
  const forwarding = opts.forwarding !== false;
  const maxSteps = opts.maxSteps || 200;
  const prog = assemble(source);
  if (!prog.ok) {
    return { ok: false, errors: prog.errors, rows: [], totalCycles: 0, instructions: 0, stallCycles: 0, flushCycles: 0, cpi: 0 };
  }

  const cpu = createCPU({ program: prog });
  const trace = [];
  for (let i = 0; i < maxSteps; i++) {
    const r = cpu.step();
    if (r.status === 'end-of-text' || r.status === 'error') break;
    trace.push(r);
    if (r.status === 'exit') break;
  }

  const rows = [];
  let stallCycles = 0;
  let flushCycles = 0;

  for (let i = 0; i < trace.length; i++) {
    const t = trace[i];
    const dec = t.decoded;
    const prev = i > 0 ? rows[i - 1] : null;
    const isFlush = prev ? prev.taken : false;

    const ifCycle = prev
      ? (isFlush ? prev.EX + 1 : prev.IF + 1)
      : 1;
    const idCycle = prev
      ? Math.max(ifCycle + 1, prev.EX)
      : 2;

    let exCycle = idCycle + 1;
    let stallReason = null;
    const srcs = sourcesOf(dec);

    for (let j = i - 1; j >= Math.max(0, i - 3); j--) {
      const prod = rows[j];
      const prodRd = destOf(trace[j].decoded);
      if (!prodRd || !srcs.includes(prodRd)) continue;

      const isLoad = LOAD_OPS.has(trace[j].decoded.mnemonic);
      const readyEx = forwarding
        ? (isLoad ? prod.MEM + 1 : prod.EX + 1)
        : (prod.WB + 1);

      if (readyEx > exCycle) {
        exCycle = readyEx;
        stallReason = {
          kind: isLoad ? 'load-use' : 'raw',
          reg: REG_NAMES[prodRd],
          producer: j,
        };
      }
    }

    const stall = Math.max(0, exCycle - (idCycle + 1));
    stallCycles += stall;

    const memCycle = exCycle + 1;
    const wbCycle = memCycle + 1;
    const taken = Boolean(t.taken) && (BRANCH_OPS.has(dec.mnemonic) || dec.mnemonic === 'jal' || dec.mnemonic === 'jalr');
    if (taken) flushCycles += 2;

    rows.push({
      idx: i,
      pc: t.pc >>> 0,
      asm: dec ? formatAsm(dec, true) : '',
      IF: ifCycle,
      ID: idCycle,
      EX: exCycle,
      MEM: memCycle,
      WB: wbCycle,
      stall,
      taken,
      stallReason,
    });
  }

  const totalCycles = rows.length ? rows[rows.length - 1].WB : 0;
  const instructions = rows.length;
  const cpi = instructions > 0 ? Number((totalCycles / instructions).toFixed(2)) : 0;

  return {
    ok: true,
    rows,
    totalCycles,
    instructions,
    stallCycles,
    flushCycles,
    cpi,
  };
}
