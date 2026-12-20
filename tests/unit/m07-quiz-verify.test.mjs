import test from 'node:test';
import assert from 'node:assert/strict';
import { encode, decode, formatAsm } from '../../site/assets/js/core/encoder.js';
import { toHex } from '../../site/assets/js/core/bits.js';
import { QUIZ_M07 } from '../../site/assets/js/pages/m07/quiz-data.js';

test('M07 seluruh kunci jawaban heksadesimal pada kuis cocok dengan encoder/decoder', () => {
  const items = QUIZ_M07['m07-final'];

  // Soal 2: addi x1, x0, 5 -> 0x00500093
  const q2 = items[1];
  const encAddi = encode({ mnemonic: 'addi', rd: 1, rs1: 0, imm: 5 });
  assert.equal(q2.options[q2.answer], toHex(encAddi.word, 8));

  // Soal 3: decode 0x402081B3 -> sub x3, x1, x2
  const q3 = items[2];
  const decSub = decode(0x402081B3);
  assert.equal(q3.options[q3.answer], formatAsm(decSub, false));

  // Soal 7: beq x1, x2, 8 -> 0x00208463
  const q7 = items[6];
  const encBeq = encode({ mnemonic: 'beq', rs1: 1, rs2: 2, imm: 8 });
  assert.equal(q7.options[q7.answer], toHex(encBeq.word, 8));
});
