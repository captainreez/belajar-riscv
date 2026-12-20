import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { assemble } from '../../site/assets/js/core/assembler.js';
import { createCPU } from '../../site/assets/js/core/cpu.js';
import { explainStep } from '../../site/assets/js/core/explain.js';
import { toHex } from '../../site/assets/js/core/bits.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const GOLDEN_PROGRAMS = JSON.parse(
  fs.readFileSync(path.resolve(__dirname, '../../plan/golden/programs.json'), 'utf8')
);

describe('assembler & cpu terhadap golden programs.json', () => {
  it('12/12 program golden lulus status, exitCode, output, steps, pc, 32 register, listing, dan memWords', async () => {
    for (const prog of GOLDEN_PROGRAMS.programs) {
      const asmRes = assemble(prog.source);
      assert.equal(asmRes.ok, true, `Gagal assemble ${prog.id}: ${JSON.stringify(asmRes.errors)}`);

      const exp = prog.expect;
      if (exp.symbols) {
        const gotSyms = Object.fromEntries(
          Object.entries(asmRes.symbols).map(([k, v]) => [k, toHex(v, 8)])
        );
        assert.deepEqual(gotSyms, exp.symbols, `Symbols berbeda untuk ${prog.id}`);
      }
      if (typeof exp.textWords === 'number') {
        assert.equal(asmRes.text.length, exp.textWords, `textWords berbeda untuk ${prog.id}`);
      } else if (Array.isArray(exp.textWords)) {
        const gotWords = asmRes.text.map((t) => toHex(t.word, 8));
        assert.deepEqual(gotWords, exp.textWords, `textWords berbeda untuk ${prog.id}`);
      }
      if (prog.listing) {
        const gotListing = asmRes.text.map((t) => ({
          addr: toHex(t.addr, 8),
          hex: toHex(t.word, 8),
          line: t.line,
          asm: t.asm,
        }));
        assert.deepEqual(gotListing, prog.listing, `Listing berbeda untuk ${prog.id}`);
      }

      const cpu = createCPU({ program: asmRes });
      const finalState = await cpu.run();

      assert.equal(finalState.status, exp.status, `Status berbeda untuk ${prog.id}`);
      assert.equal(finalState.exitCode, exp.exitCode, `exitCode berbeda untuk ${prog.id}`);
      assert.equal(finalState.output, exp.output, `Output berbeda untuk ${prog.id}`);
      assert.equal(finalState.steps, exp.steps, `Steps berbeda untuk ${prog.id}`);
      assert.equal(toHex(finalState.pc, 8), exp.pc, `PC berbeda untuk ${prog.id}`);

      for (let i = 0; i < 32; i++) {
        assert.equal(
          toHex(finalState.regs[i], 8),
          exp.regs[`x${i}`],
          `Register x${i} berbeda untuk ${prog.id}`
        );
      }

      if (exp.memWords) {
        for (const [addrHex, wordHex] of Object.entries(exp.memWords)) {
          const addr = Number.parseInt(addrHex, 16) >>> 0;
          assert.equal(toHex(cpu.memory.loadWord(addr, false), 8), wordHex, `Memori ${addrHex} berbeda di ${prog.id}`);
        }
      }
    }
  });

  it('10/10 kasus error mengembalikan fase, kode, dan baris yang tepat', async () => {
    for (const errCase of GOLDEN_PROGRAMS.errors) {
      const asmRes = assemble(errCase.source);
      if (errCase.expect.phase === 'assemble') {
        assert.equal(asmRes.ok, false, `${errCase.id} seharusnya gagal di assemble`);
        assert.equal(asmRes.errors[0].code, errCase.expect.code, `Kode error assemble berbeda pada ${errCase.id}`);
        assert.equal(asmRes.errors[0].line, errCase.expect.line, `Baris error assemble berbeda pada ${errCase.id}`);
      } else {
        assert.equal(asmRes.ok, true, `${errCase.id} seharusnya lolos assemble`);
        const cpu = createCPU({ program: asmRes });
        const res = await cpu.run();
        assert.equal(res.status, 'error', `${errCase.id} seharusnya error saat run`);
        assert.equal(res.error?.code, errCase.expect.code, `Kode error run berbeda pada ${errCase.id}`);
        assert.equal(res.error?.line, errCase.expect.line, `Baris error run berbeda pada ${errCase.id}`);
      }
    }
  });

  it('cpu.undo() mengembalikan state persis seperti sebelum langkah terakhir', () => {
    const asmRes = assemble(GOLDEN_PROGRAMS.programs[1].source); // P02-sum
    const cpu = createCPU({ program: asmRes });
    const s0 = { pc: cpu.state.pc, regs: cpu.state.regs.slice(), steps: cpu.state.steps };
    cpu.step();
    cpu.step();
    assert.equal(cpu.state.steps, 2);
    assert.equal(cpu.undo(), true);
    assert.equal(cpu.undo(), true);
    assert.equal(cpu.state.pc, s0.pc);
    assert.deepEqual(cpu.state.regs, s0.regs);
    assert.equal(cpu.state.steps, 0);
    assert.equal(cpu.undo(), false);
  });

  it('explainStep menghasilkan narasi non-kosong untuk berbagai kategori instruksi', () => {
    const asmRes = assemble('.data\nv: .word 42\n.text\nmain:\n  lui t0, 0x12345\n  la t1, v\n  lw t2, 0(t1)\n  sw t2, 4(t1)\n  slli t2, t2, 1\n  bne t0, t2, next\nnext:\n  li a7, 10\n  ecall');
    assert.equal(asmRes.ok, true);
    const cpu = createCPU({ program: asmRes });
    const lines = [];
    for (let i = 0; i < 8; i++) {
      const r = cpu.step();
      lines.push(explainStep(r));
    }
    assert.ok(lines[0].includes('0x12345'));
    assert.ok(lines.some((l) => l.includes('lw')));
    assert.ok(lines.some((l) => l.includes('tulis')));
    assert.ok(lines.some((l) => l.includes('geser')));
    assert.ok(lines.some((l) => l.includes('bne')));
  });
});
