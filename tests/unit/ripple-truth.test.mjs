import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import * as logic from '../../site/assets/js/core/logic.js';
import { mulberry32 } from '../../site/assets/js/core/rng.js';

describe('core/logic.js tabel kebenaran & rippleAdd 20 pasangan acak', () => {
  it('tabel kebenaran lengkap untuk NOT, AND, OR, XOR, NAND, NOR', () => {
    assert.equal(logic.not(0), 1);
    assert.equal(logic.not(1), 0);

    const cases = [
      [0, 0, { and: 0, or: 0, xor: 0, nand: 1, nor: 1 }],
      [0, 1, { and: 0, or: 1, xor: 1, nand: 1, nor: 0 }],
      [1, 0, { and: 0, or: 1, xor: 1, nand: 1, nor: 0 }],
      [1, 1, { and: 1, or: 1, xor: 0, nand: 0, nor: 0 }],
    ];
    for (const [a, b, exp] of cases) {
      assert.equal(logic.and(a, b), exp.and);
      assert.equal(logic.or(a, b), exp.or);
      assert.equal(logic.xor(a, b), exp.xor);
      assert.equal(logic.nand(a, b), exp.nand);
      assert.equal(logic.nor(a, b), exp.nor);
    }
  });

  it('rippleAdd 8-bit cocok dengan (a + b) & 0xFF untuk 20 pasangan acak', () => {
    const rand = mulberry32(2026);
    for (let k = 0; k < 20; k++) {
      const a = Math.floor(rand() * 256);
      const b = Math.floor(rand() * 256);
      const aBits = Array.from({ length: 8 }, (_, i) => (a >>> i) & 1);
      const bBits = Array.from({ length: 8 }, (_, i) => (b >>> i) & 1);
      const res = logic.rippleAdd(aBits, bBits, 0);
      const sum = res.sumBits.reduce((acc, bit, i) => acc | (bit << i), 0);
      assert.equal(sum, (a + b) & 0xFF);
      assert.equal(res.cout, a + b > 255 ? 1 : 0);
    }
  });
});
