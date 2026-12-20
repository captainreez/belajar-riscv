import test from 'node:test';
import assert from 'node:assert/strict';
import { pipelineTiming, amdahl, cpuTime } from '../../site/assets/js/core/perf.js';

test('core/perf.js pipelineTiming default M15 (200,100,120,200,60 + 20 ps)', () => {
  const r = pipelineTiming([200, 100, 120, 200, 60], 20, 10);
  assert.equal(r.tSingle, 680);
  assert.equal(r.tPipe, 220);
  assert.equal(r.totalSingle, 6800);
  assert.equal(r.totalPipe, 14 * 220);
  assert.equal(r.cpi, 1.4);
  assert.ok(r.speedup > 2.2 && r.speedup < 2.25);
});

test('core/perf.js amdahl dan cpuTime', () => {
  assert.equal(amdahl(0.5, 2), 1 / 0.75);
  assert.equal(cpuTime({ ic: 1000, cpi: 1.5, clockPeriodPs: 500 }), 750000);
});
