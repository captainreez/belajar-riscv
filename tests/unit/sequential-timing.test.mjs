import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createDff,
  createRegister,
  ghzToPeriodPs,
  periodPsToMaxGhz,
  evaluateTiming,
} from '../../site/assets/js/core/logic.js';

test('rangkaian sekuensial (DFF & Register) dan perhitungan f<->T', async (t) => {
  await t.test('createDff hanya berubah saat tepi naik clock', () => {
    const dff = createDff(0);
    assert.equal(dff.state, 0);
    assert.equal(dff.tick(false, 1), 0);
    assert.equal(dff.tick(true, 1), 1);
    assert.equal(dff.tick(false, 0), 1);
    assert.equal(dff.tick(true, 0), 0);
  });

  await t.test('createRegister mematuhi write-enable (WE) dan masking bit', () => {
    const reg = createRegister(8, 0);
    assert.equal(reg.tick(true, false, 0xAB), 0);
    assert.equal(reg.tick(true, true, 0x12A), 0x2A);
    assert.equal(reg.tick(false, true, 0xFF), 0x2A);
  });

  await t.test('konversi frekuensi GHz <-> periode ps dan evaluasi timing lw', () => {
    assert.equal(ghzToPeriodPs(1), 1000);
    assert.equal(ghzToPeriodPs(2), 500);
    assert.equal(periodPsToMaxGhz(500), 2);
    assert.ok(Math.abs(periodPsToMaxGhz(750) - 4 / 3) < 1e-9);

    const lwSafe = evaluateTiming(1.3, 650, 40, 60);
    assert.equal(lwSafe.requiredPs, 750);
    assert.equal(lwSafe.valid, true);

    const lwViolation = evaluateTiming(2.0, 650, 40, 60);
    assert.equal(lwViolation.periodPs, 500);
    assert.equal(lwViolation.valid, false);
    assert.equal(lwViolation.slackPs, -250);
  });
});
