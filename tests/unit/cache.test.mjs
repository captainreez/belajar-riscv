import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { simulateCache, cacheGeometry, amat } from '../../site/assets/js/core/cache.js';

const golden = JSON.parse(fs.readFileSync('plan/golden/cache.json', 'utf8'));

test('core/cache.js cocok 100% dengan golden cache.json (C1-C10)', () => {
  for (const sc of golden.scenarios) {
    const res = simulateCache(sc.config, sc.accesses);
    assert.equal(res.ok, true, sc.id);
    assert.equal(res.offsetBits, sc.offsetBits, `${sc.id} offsetBits`);
    assert.equal(res.indexBits, sc.indexBits, `${sc.id} indexBits`);
    assert.equal(res.sets, sc.sets, `${sc.id} sets`);
    assert.deepEqual(res.stats, {
      ...sc.stats,
      hitRate: sc.stats.hits / sc.stats.accesses,
    }, `${sc.id} stats`);

    for (let i = 0; i < sc.expected.length; i++) {
      const exp = sc.expected[i];
      const got = res.steps[i];
      assert.equal(got.hit, exp.hit, `${sc.id}[${i}] hit`);
      assert.equal(got.set, exp.set, `${sc.id}[${i}] set`);
      assert.equal(got.tag, exp.tag, `${sc.id}[${i}] tag`);
      assert.equal(got.kind, exp.kind, `${sc.id}[${i}] kind`);
      assert.equal(got.evictedTag, exp.evictedTag, `${sc.id}[${i}] evictedTag`);
    }
  }
});

test('core/cache.js menolak konfigurasi invalid dan menghitung AMAT', () => {
  assert.equal(cacheGeometry({ sizeBytes: 64, blockBytes: 12, ways: 1 }).ok, false);
  assert.equal(amat(1, 0.05, 100), 6);
});
