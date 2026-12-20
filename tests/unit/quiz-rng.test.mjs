import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { mulberry32, hashString, shuffle } from '../../site/assets/js/core/rng.js';
import { grade } from '../../site/assets/js/core/quiz-logic.js';

describe('core/rng.js', () => {
  it('mulberry32 menghasilkan urutan deterministik untuk seed sama', () => {
    const a = mulberry32(12345);
    const b = mulberry32(12345);
    const seqA = [a(), a(), a(), a()];
    const seqB = [b(), b(), b(), b()];
    assert.deepEqual(seqA, seqB);
    for (const v of seqA) {
      assert.ok(v >= 0 && v < 1);
    }
  });

  it('hashString menghasilkan integer 32-bit unsigned yang konsisten', () => {
    assert.equal(hashString('m07:0'), hashString('m07:0'));
    assert.notEqual(hashString('m07:0'), hashString('m07:1'));
    assert.ok(hashString('test') >= 0);
  });

  it('shuffle mengembalikan salinan teracak tanpa mengubah array asli', () => {
    const src = ['Fetch', 'Decode', 'Execute', 'Memory', 'Writeback'];
    const copy = src.slice();
    const out = shuffle(src, mulberry32(42));
    assert.deepEqual(src, copy);
    assert.deepEqual(out.slice().sort(), src.slice().sort());
  });
});

describe('core/quiz-logic.js', () => {
  it('menilai mcq dan predict', () => {
    assert.equal(grade({ type: 'mcq', answer: 1 }, 1).correct, true);
    assert.equal(grade({ type: 'mcq', answer: 1 }, 0).correct, false);
    assert.equal(grade({ type: 'predict', answer: 2 }, 2).correct, true);
  });

  it('menilai multi tanpa bergantung urutan pilihan', () => {
    const item = { type: 'multi', answers: [0, 2] };
    assert.equal(grade(item, [2, 0]).correct, true);
    assert.equal(grade(item, [0]).correct, false);
    assert.equal(grade(item, [0, 1, 2]).correct, false);
  });

  it('menilai order, match, bits, dan hotspot', () => {
    assert.equal(grade({ type: 'order', items: ['A', 'B', 'C'] }, ['A', 'B', 'C']).correct, true);
    assert.equal(grade({ type: 'order', items: ['A', 'B', 'C'] }, ['B', 'A', 'C']).correct, false);

    const matchItem = { type: 'match', pairs: [['x0', 'zero'], ['x1', 'ra']] };
    assert.equal(grade(matchItem, { x0: 'zero', x1: 'ra' }).correct, true);
    assert.equal(grade(matchItem, { x0: 'ra', x1: 'zero' }).correct, false);

    assert.equal(grade({ type: 'bits', width: 8, target: 0x2A }, 42).correct, true);
    assert.equal(grade({ type: 'bits', width: 8, target: 0x2A }, 41).correct, false);

    assert.equal(grade({ type: 'hotspot', answer: 'alu' }, 'alu').correct, true);
    assert.equal(grade({ type: 'hotspot', answer: 'alu' }, 'mux').correct, false);
  });
});
