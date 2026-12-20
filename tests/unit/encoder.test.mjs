import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { INSTRUCTIONS, REGISTERS } from '../../site/assets/js/core/isa.js';
import { encode, decode, formatAsm, fieldsOf } from '../../site/assets/js/core/encoder.js';
import { toHex } from '../../site/assets/js/core/bits.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const GOLDEN_ENCODING = JSON.parse(
  fs.readFileSync(path.resolve(__dirname, '../../plan/golden/encoding.json'), 'utf8')
);

describe('core/isa.js', () => {
  it('memiliki tepat 48 instruksi (40 I + 8 M) dan 32 register', () => {
    assert.equal(INSTRUCTIONS.length, 48);
    assert.equal(INSTRUCTIONS.filter((i) => i.ext === 'I').length, 40);
    assert.equal(INSTRUCTIONS.filter((i) => i.ext === 'M').length, 8);
    assert.equal(REGISTERS.length, 32);
  });
});

describe('core/encoder.js terhadap golden encoding.json', () => {
  it('65/65 instruksi valid: decode, asm, asmAbi, fmt, fields, imm, dan re-encode cocok 100%', () => {
    for (const item of GOLDEN_ENCODING.valid) {
      const word = Number.parseInt(item.hex, 16) >>> 0;
      const dec = decode(word);
      assert.equal(dec.ok, true, `Gagal decode ${item.hex} (${item.asm}): ${dec.error}`);
      assert.equal(dec.fmt, item.fmt, `Format berbeda untuk ${item.asm}`);
      assert.deepEqual(dec.fields, item.fields, `Fields berbeda untuk ${item.asm}`);
      assert.equal(dec.imm, item.imm, `Immediate berbeda untuk ${item.asm}`);
      assert.equal(formatAsm(dec, { abi: false }), item.asm, `asm berbeda untuk ${item.hex}`);
      assert.equal(formatAsm(dec, { abi: true }), item.asmAbi, `asmAbi berbeda untuk ${item.hex}`);

      const enc = encode({
        mnemonic: dec.mnemonic,
        rd: dec.rd,
        rs1: dec.rs1,
        rs2: dec.rs2,
        imm: dec.imm ?? 0,
      });
      assert.equal(enc.ok, true, `Gagal encode kembali ${item.asm}: ${enc.error}`);
      assert.equal(toHex(enc.word, 8), item.hex, `Re-encode berbeda untuk ${item.asm}`);

      const flds = fieldsOf(word, item.fmt);
      assert.ok(flds.length >= 3);
    }
  });

  it('10/10 instruksi invalid mengembalikan kode error tepat', () => {
    for (const item of GOLDEN_ENCODING.invalid) {
      const word = Number.parseInt(item.hex, 16) >>> 0;
      const dec = decode(word);
      assert.equal(dec.ok, false, `Seharusnya gagal decode ${item.hex}`);
      assert.equal(dec.error, item.error, `Kode error berbeda untuk ${item.hex}`);
    }
  });
});
