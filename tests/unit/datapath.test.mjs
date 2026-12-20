import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { controlFor, classOf, activeWires, listControlMnemonics } from '../../site/assets/js/core/datapath.js';

const goldenControl = JSON.parse(fs.readFileSync('plan/golden/control.json', 'utf8'));
const goldenLayout = JSON.parse(fs.readFileSync('plan/golden/datapath-layout.json', 'utf8'));

test('core/datapath.js cocok dengan golden control.json untuk seluruh 37 mnemonic', () => {
  const mnemonics = Object.keys(goldenControl.signals);
  assert.equal(listControlMnemonics().length, mnemonics.length);
  for (const mn of mnemonics) {
    assert.deepEqual(controlFor(mn), goldenControl.signals[mn], `Mismatch kontrol untuk ${mn}`);
  }
});

test('core/datapath.js classOf dan activeWires cocok dengan datapath-layout.json', () => {
  assert.equal(classOf('add'), 'R');
  assert.equal(classOf('addi'), 'I-ALU');
  assert.equal(classOf('lw'), 'LOAD');
  assert.equal(classOf('sw'), 'STORE');
  assert.equal(classOf('beq', true), 'BRANCH-TAKEN');
  assert.equal(classOf('beq', false), 'BRANCH-NOT-TAKEN');
  assert.equal(classOf('jal'), 'JAL');
  assert.equal(classOf('jalr'), 'JALR');
  assert.equal(classOf('lui'), 'LUI');
  assert.equal(classOf('auipc'), 'AUIPC');

  for (const cls of Object.keys(goldenLayout.activeWires)) {
    assert.deepEqual(activeWires(cls), goldenLayout.activeWires[cls]);
  }
});
