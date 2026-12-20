import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const GOLDEN_DIR = path.resolve(__dirname, '../../plan/golden');

function readGolden(filename) {
  const full = path.join(GOLDEN_DIR, filename);
  return JSON.parse(fs.readFileSync(full, 'utf8'));
}

describe('Integritas data golden (plan/golden/*.json)', () => {
  it('semua 8 file JSON golden dapat di-parse', () => {
    const expectedFiles = [
      'numbers.json',
      'encoding.json',
      'programs.json',
      'pipeline.json',
      'cache.json',
      'predictor.json',
      'control.json',
      'datapath-layout.json',
    ];
    for (const file of expectedFiles) {
      const data = readGolden(file);
      assert.ok(data && typeof data === 'object', `${file} harus berupa objek JSON`);
    }
  });

  it('encoding.json memiliki 65 entri valid dan 10 entri invalid', () => {
    const data = readGolden('encoding.json');
    assert.equal(data.valid.length, 65);
    assert.equal(data.invalid.length, 10);
  });

  it('programs.json memiliki 12 program dan 10 kasus error', () => {
    const data = readGolden('programs.json');
    assert.equal(data.programs.length, 12);
    assert.equal(data.errors.length, 10);
  });

  it('pipeline.json memiliki 7 program', () => {
    const data = readGolden('pipeline.json');
    assert.equal(data.programs.length, 7);
  });

  it('cache.json memiliki 10 skenario', () => {
    const data = readGolden('cache.json');
    assert.equal(data.scenarios.length, 10);
  });

  it('predictor.json memiliki 4 pola cabang', () => {
    const data = readGolden('predictor.json');
    assert.equal(data.cases.length, 4);
  });

  it('control.json memiliki 37 mnemonic sinyal kontrol', () => {
    const data = readGolden('control.json');
    assert.equal(Object.keys(data.signals).length, 37);
  });

  it('numbers.json dan datapath-layout.json memiliki koleksi yang lengkap', () => {
    const numbers = readGolden('numbers.json');
    assert.ok(numbers.conversions.length > 0);
    assert.ok(numbers.twos8.length > 0);
    assert.ok(numbers.signExtend.length > 0);
    assert.ok(numbers.add8.length > 0);
    assert.ok(numbers.endian.length > 0);

    const layout = readGolden('datapath-layout.json');
    assert.equal(layout.stages.length, 5);
    assert.ok(layout.components.length > 0);
    assert.ok(layout.wires.length > 0);
  });
});
