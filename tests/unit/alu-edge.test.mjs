import test from 'node:test';
import assert from 'node:assert/strict';
import { alu, ALU_OPS } from '../../site/assets/js/core/alu.js';

test('core/alu.js semua 10 operasi masing-masing >= 5 kasus termasuk nilai tepi', async (t) => {
  const cases = {
    AND: [
      [0xFFFFFFFF, 0x0F0F0F0F, 0x0F0F0F0F, false],
      [0x80000000, 0xFFFFFFFF, 0x80000000, false],
      [0xAAAAAAAA, 0x55555555, 0x00000000, true],
      [0x12345678, 0x0000FFFF, 0x00005678, false],
      [0, 0xFFFFFFFF, 0, true],
    ],
    OR: [
      [0, 0, 0, true],
      [0x80000000, 1, 0x80000001, false],
      [0xAAAAAAAA, 0x55555555, 0xFFFFFFFF, false],
      [0x12340000, 0x00005678, 0x12345678, false],
      [0xFFFFFFFF, 0, 0xFFFFFFFF, false],
    ],
    ADD: [
      [5, 7, 12, false],
      [0xFFFFFFFF, 1, 0, true],
      [0x7FFFFFFF, 1, 0x80000000, false],
      [0x80000000, 0x80000000, 0, true],
      [-5, 5, 0, true],
    ],
    XOR: [
      [0xFFFFFFFF, 0xFFFFFFFF, 0, true],
      [0x80000000, 0xFFFFFFFF, 0x7FFFFFFF, false],
      [0xAAAAAAAA, 0x55555555, 0xFFFFFFFF, false],
      [0x12345678, 0, 0x12345678, false],
      [42, 42, 0, true],
    ],
    SLL: [
      [1, 0, 1, false],
      [1, 31, 0x80000000, false],
      [1, 33, 2, false],
      [0x80000000, 1, 0, true],
      [0xFFFFFFFF, 4, 0xFFFFFFF0, false],
    ],
    SRL: [
      [0x80000000, 0, 0x80000000, false],
      [0x80000000, 31, 1, false],
      [0xFFFFFFF0, 4, 0x0FFFFFFF, false],
      [0xFFFFFFFF, 31, 1, false],
      [1, 1, 0, true],
    ],
    SUB: [
      [7, 5, 2, false],
      [5, 7, 0xFFFFFFFE, false],
      [0, 1, 0xFFFFFFFF, false],
      [0x80000000, 0x80000000, 0, true],
      [0x80000000, 1, 0x7FFFFFFF, false],
    ],
    SLT: [
      [0xFFFFFFFF, 1, 1, false],
      [0x80000000, 0, 1, false],
      [0, 0x80000000, 0, true],
      [5, 5, 0, true],
      [-10, -2, 1, false],
    ],
    SLTU: [
      [0xFFFFFFFF, 1, 0, true],
      [1, 0xFFFFFFFF, 1, false],
      [0x80000000, 0x7FFFFFFF, 0, true],
      [0, 1, 1, false],
      [42, 42, 0, true],
    ],
    SRA: [
      [0xFFFFFFF0, 2, 0xFFFFFFFC, false],
      [0xFFFFFFF0, 4, 0xFFFFFFFF, false],
      [0x80000000, 31, 0xFFFFFFFF, false],
      [0x7FFFFFFF, 31, 0, true],
      [0x80000000, 0, 0x80000000, false],
    ],
  };

  for (const [op, rows] of Object.entries(cases)) {
    await t.test(`${op} (${ALU_OPS[op]})`, () => {
      assert.ok(rows.length >= 5);
      for (const [a, b, expected, expZero] of rows) {
        const resByName = alu(op, a, b);
        const resByCode = alu(ALU_OPS[op], a, b);
        assert.deepEqual(resByName, { result: expected >>> 0, zero: expZero });
        assert.deepEqual(resByCode, { result: expected >>> 0, zero: expZero });
      }
    });
  }
});
