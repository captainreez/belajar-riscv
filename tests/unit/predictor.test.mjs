import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { simulatePredictors } from '../../site/assets/js/core/predictor.js';

const golden = JSON.parse(fs.readFileSync('plan/golden/predictor.json', 'utf8'));

test('core/predictor.js cocok 100% dengan golden predictor.json (BP1-BP4)', () => {
  for (const c of golden.cases) {
    const res = simulatePredictors(c.pattern);
    assert.equal(res.oneBit.predictions, c.oneBit.predictions, `${c.id} 1-bit pred`);
    assert.deepEqual(res.oneBit.statesAfter, c.oneBit.statesAfter, `${c.id} 1-bit states`);
    assert.equal(res.oneBit.mispredicts, c.oneBit.mispredicts, `${c.id} 1-bit miss`);

    assert.equal(res.twoBit.predictions, c.twoBit.predictions, `${c.id} 2-bit pred`);
    assert.deepEqual(res.twoBit.statesAfter, c.twoBit.statesAfter, `${c.id} 2-bit states`);
    assert.equal(res.twoBit.mispredicts, c.twoBit.mispredicts, `${c.id} 2-bit miss`);
  }
});
