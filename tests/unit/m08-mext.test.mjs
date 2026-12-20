import test from 'node:test';
import assert from 'node:assert/strict';
import { assemble } from '../../site/assets/js/core/assembler.js';
import { decode, formatAsm } from '../../site/assets/js/core/encoder.js';
import { createCPU } from '../../site/assets/js/core/cpu.js';
import { toS32 } from '../../site/assets/js/core/bits.js';

function evalM(mn, a, b) {
  const prog = assemble(`li a1, ${toS32(a)}\nli a2, ${toS32(b)}\n${mn} a0, a1, a2`);
  assert.equal(prog.ok, true);
  const cpu = createCPU({ program: prog });
  for (let i = 0; i < 10; i++) {
    const r = cpu.step();
    if (r.status === 'end-of-text' || r.status === 'exit') break;
  }
  return cpu.state.regs[10] >>> 0;
}

test('M08 ekstensi M kasus khusus & assembler ekspansi li sesuai 04-referensi', async (t) => {
  await t.test('kasus khusus div/divu/rem tanpa trap', () => {
    assert.equal(evalM('div', 7, 0), 0xFFFFFFFF);
    assert.equal(evalM('rem', 7, 0), 7);
    assert.equal(evalM('divu', 7, 0), 0xFFFFFFFF);
    assert.equal(evalM('div', -2147483648, -1), 0x80000000);
    assert.equal(evalM('rem', -2147483648, -1), 0);
    assert.equal(toS32(evalM('div', -7, 2)), -3);
    assert.equal(toS32(evalM('rem', -7, 2)), -1);
  });

  await t.test('ekspansi li 0x12345FFF menghasilkan lui 0x12346 + addi -1', () => {
    const prog = assemble('li a0, 0x12345FFF');
    assert.equal(prog.ok, true);
    assert.equal(prog.text.length, 2);
    const asm0 = formatAsm(decode(prog.text[0].word), true);
    const asm1 = formatAsm(decode(prog.text[1].word), true);
    assert.ok(asm0.includes('0x12346'));
    assert.ok(asm1.includes('-1'));
  });
});
