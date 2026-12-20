import test from 'node:test';
import assert from 'node:assert/strict';
import { buildRiscvVariant } from '../../site/assets/js/core/isa.js';

test('pembangun varian ISA RISC-V (buildRiscvVariant)', async (t) => {
  await t.test('membentuk RV64GC dari 64 + I + M,A,F,D,C,Zicsr,Zifencei', () => {
    const res = buildRiscvVariant({
      xlen: 64,
      base: 'I',
      extensions: ['M', 'A', 'F', 'D', 'C', 'Zicsr', 'Zifencei'],
    });
    assert.equal(res.name, 'RV64GC');
    assert.equal(res.usedG, true);
  });

  await t.test('membentuk RV32IM dan RV32E', () => {
    assert.equal(buildRiscvVariant({ xlen: 32, base: 'I', extensions: ['M'] }).name, 'RV32IM');
    assert.equal(buildRiscvVariant({ xlen: 32, base: 'E', extensions: [] }).name, 'RV32E');
  });

  await t.test('memilih D tanpa F otomatis menambahkan F', () => {
    const res = buildRiscvVariant({ xlen: 32, base: 'I', extensions: ['D'] });
    assert.equal(res.autoAddedF, true);
    assert.ok(res.normalizedExtensions.includes('F'));
    assert.equal(res.name, 'RV32IFD');
  });
});
