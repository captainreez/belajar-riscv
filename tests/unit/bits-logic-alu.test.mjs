import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as bits from '../../site/assets/js/core/bits.js';
import * as logic from '../../site/assets/js/core/logic.js';
import { ALU_OPS, alu } from '../../site/assets/js/core/alu.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const GOLDEN_NUMBERS = JSON.parse(
  fs.readFileSync(path.resolve(__dirname, '../../plan/golden/numbers.json'), 'utf8')
);

describe('core/bits.js terhadap golden numbers.json', () => {
  it('conversions: unsigned32, signed32, hex, bin cocok 100%', () => {
    for (const c of GOLDEN_NUMBERS.conversions) {
      assert.equal(bits.toU32(c.input), c.unsigned32);
      assert.equal(bits.toS32(c.input), c.signed32);
      assert.equal(bits.toHex(c.input, 8), c.hex);
      assert.equal(bits.toBin(c.input, 32, 0), c.bin);
    }
  });

  it('twos8: biner & heks 8-bit cocok 100%', () => {
    for (const t of GOLDEN_NUMBERS.twos8) {
      assert.equal(bits.toBin(t.signed, 8, 0), t.bits);
      assert.equal(bits.toHex(t.signed, 2), t.hex);
    }
  });

  it('signExtend & zeroExtend cocok 100%', () => {
    for (const s of GOLDEN_NUMBERS.signExtend) {
      const parsed = bits.parseNumber(s.value);
      assert.equal(parsed.ok, true);
      assert.equal(bits.toHex(bits.signExtend(parsed.value, s.fromBits), 8), s.sext);
      assert.equal(bits.toHex(bits.zeroExtend(parsed.value, s.fromBits), 8), s.zext);
    }
  });

  it('add8: result, carry, overflow, zero, negative cocok 100%', () => {
    for (const row of GOLDEN_NUMBERS.add8) {
      const a = bits.parseNumber(row.a).value;
      const b = bits.parseNumber(row.b).value;
      const res = bits.addWithFlags(a, b, 8);
      assert.equal(bits.toHex(res.result, 2), row.result);
      assert.equal(res.carry, row.carry);
      assert.equal(res.overflow, row.overflow);
      assert.equal(res.zero, row.zero);
      assert.equal(res.negative, row.negative);
    }
  });

  it('getBits, setBits, toBin grouped, parseNumber, fitsSigned/Unsigned', () => {
    assert.equal(bits.getBits(0x002081B3, 6, 0), 0b0110011);
    assert.equal(bits.setBits(0x00000000, 11, 7, 3), 0x00000180);
    assert.equal(bits.toBin(0x2A, 8, 4), '0010 1010');
    assert.deepEqual(bits.parseNumber("'A'"), { ok: true, value: 65 });
    assert.deepEqual(bits.parseNumber('0b1010'), { ok: true, value: 10 });
    assert.equal(bits.fitsSigned(-2048, 12), true);
    assert.equal(bits.fitsSigned(2048, 12), false);
    assert.equal(bits.fitsUnsigned(31, 5), true);
    assert.equal(bits.fitsUnsigned(32, 5), false);
  });
});

describe('core/logic.js', () => {
  it('gerbang dasar, adder, mux, decoder, dan dff bekerja akurat', () => {
    assert.equal(logic.and(1, 1), 1);
    assert.equal(logic.and(1, 0), 0);
    assert.equal(logic.or(0, 1), 1);
    assert.equal(logic.xor(1, 1), 0);
    assert.equal(logic.nand(1, 1), 0);
    assert.equal(logic.nor(0, 0), 1);

    assert.deepEqual(logic.halfAdder(1, 1), { sum: 0, cout: 1 });
    assert.deepEqual(logic.fullAdder(1, 1, 1), { sum: 1, cout: 1 });

    // 5 + 3 = 8 (LSB-first 4-bit: 1010 + 1100 = 0001)
    const add = logic.rippleAdd([1, 0, 1, 0], [1, 1, 0, 0], 0);
    assert.deepEqual(add.sumBits, [0, 0, 0, 1]);
    assert.equal(add.cout, 0);

    assert.equal(logic.mux(2, ['A', 'B', 'C', 'D']), 'C');
    assert.deepEqual(logic.decoder(2, 2), [0, 0, 1, 0]);

    const dff = logic.createDff(0);
    assert.equal(dff.tick(false, 1), 0);
    assert.equal(dff.tick(true, 1), 1);
  });
});

describe('core/alu.js', () => {
  it('menjalankan semua 10 operasi ALU termasuk signed/unsigned dan shift', () => {
    assert.deepEqual(alu(ALU_OPS.ADD, 10, 20), { result: 30, zero: false });
    assert.deepEqual(alu(ALU_OPS.SUB, 5, 5), { result: 0, zero: true });
    assert.deepEqual(alu('AND', 0xF0, 0x3C), { result: 0x30, zero: false });
    assert.deepEqual(alu('OR', 0xF0, 0x0F), { result: 0xFF, zero: false });
    assert.deepEqual(alu('XOR', 0xFF, 0x0F), { result: 0xF0, zero: false });
    assert.deepEqual(alu('SLL', 1, 4), { result: 16, zero: false });
    assert.deepEqual(alu('SRL', 0x80000000, 1), { result: 0x40000000, zero: false });
    assert.deepEqual(alu('SRA', 0x80000000, 1), { result: 0xC0000000, zero: false });
    assert.deepEqual(alu('SLT', -1, 1), { result: 1, zero: false });
    assert.deepEqual(alu('SLTU', -1, 1), { result: 0, zero: true });
  });
});
