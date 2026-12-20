import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { simulatePipeline } from '../../site/assets/js/core/pipeline.js';

const golden = JSON.parse(fs.readFileSync('plan/golden/pipeline.json', 'utf8'));

test('core/pipeline.js cocok dengan golden pipeline.json (PL1-PL7 forwarding & noForwarding)', () => {
  for (const p of golden.programs) {
    const fwd = simulatePipeline(p.source, { forwarding: true });
    assert.equal(fwd.totalCycles, p.forwarding.totalCycles, `${p.id} fwd totalCycles`);
    assert.equal(fwd.stallCycles, p.forwarding.stallCycles, `${p.id} fwd stallCycles`);
    assert.equal(fwd.flushCycles, p.forwarding.flushCycles, `${p.id} fwd flushCycles`);

    const noFwd = simulatePipeline(p.source, { forwarding: false });
    assert.equal(noFwd.totalCycles, p.noForwarding.totalCycles, `${p.id} noFwd totalCycles`);
    assert.equal(noFwd.stallCycles, p.noForwarding.stallCycles, `${p.id} noFwd stallCycles`);
    assert.equal(noFwd.flushCycles, p.noForwarding.flushCycles, `${p.id} noFwd flushCycles`);
  }
});
