import { h } from '../../ui/dom.js';
import { createNarrator } from '../../ui/narrator.js';
import { simulateCache } from '../../core/cache.js';
import { mountCacheView } from '../../ui/cache-view.js';
import { CACHE_SCENARIOS } from '../../data/cache-scenarios.js';

/**
 * Memasang stage S4 (Simulator cache lengkap C1–C10 golden) untuk M17.
 * @param {HTMLElement} el - Kontainer stage S4.
 * @returns {{ destroy: () => void }} API widget.
 */
export function mountS4Sim(el) {
  const scene = el.closest('.scene');
  const narrator = createNarrator(
    scene?.querySelector('[data-narrator]'),
    'Pilih skenario C1–C10 lalu klik Langkah atau Jalankan Semua untuk melihat isi cache dan statistiknya.'
  );

  let scenario = CACHE_SCENARIOS[0];
  let stepLimit = 0;

  const sel = h('select', {
    class: 'btn btn--ghost btn--sm',
    'aria-label': 'Pilih skenario cache C1-C10',
    'data-testid': 'm17-scenario',
  }, ...CACHE_SCENARIOS.map((s) => h('option', { value: s.id }, s.title)));

  const logHost = h('div', { tabindex: '0', role: 'region', 'aria-label': 'Daftar akses memori', style: 'display:flex; flex-direction:column; gap:4px; max-height:220px; overflow-y:auto;' });
  const cacheHost = h('div');
  let cacheApi = null;

  function render() {
    const slice = scenario.accesses.slice(0, stepLimit);
    const res = simulateCache(scenario.config, slice);
    if (!cacheApi) {
      cacheApi = mountCacheView(cacheHost, { setsState: res.setsState, stats: res.stats, testIdPrefix: 'm17' });
    } else {
      cacheApi.update({ setsState: res.setsState, stats: res.stats });
    }

    logHost.replaceChildren(
      ...scenario.accesses.map((acc, i) => {
        const done = res.steps[i];
        const status = done ? (done.hit ? 'HIT' : `MISS${done.kind ? ` (${done.kind})` : ''}`) : 'menunggu';
        return h('div', {
          class: `m17-cell ${done ? (done.hit ? 'is-hot' : '') : ''}`,
          style: 'text-align:left; padding:4px 8px;',
        }, `${i + 1}. ${acc.op} ${acc.addr} → ${status}`);
      })
    );
  }

  sel.addEventListener('change', () => {
    scenario = CACHE_SCENARIOS.find((s) => s.id === sel.value) || CACHE_SCENARIOS[0];
    stepLimit = 0;
    render();
    narrator.say(`Skenario ${scenario.title} dimuat (${scenario.config.sizeBytes}B, blok ${scenario.config.blockBytes}B, ${scenario.config.ways}-way, ${scenario.config.policy}, ${scenario.config.write}).`, 'info');
  });

  el.replaceChildren(
    h('div', { class: 'm17-controls' },
      sel,
      h('button', {
        type: 'button', class: 'btn btn--ghost btn--sm', 'data-testid': 'm17-step',
        onClick: () => {
          if (stepLimit < scenario.accesses.length) stepLimit += 1;
          render();
        },
      }, 'Langkah'),
      h('button', {
        type: 'button', class: 'btn btn--sm', 'data-testid': 'm17-run-all',
        onClick: () => {
          stepLimit = scenario.accesses.length;
          render();
          const res = simulateCache(scenario.config, scenario.accesses);
          narrator.say(`${scenario.title}: ${res.stats.hits} hit, ${res.stats.misses} miss, MemWrite=${res.stats.memWrites}.`, 'ok');
        },
      }, 'Jalankan Semua'),
      h('button', {
        type: 'button', class: 'btn btn--ghost btn--sm',
        onClick: () => { stepLimit = 0; render(); },
      }, 'Reset')
    ),
    h('div', { class: 'm17-grid-2' },
      h('div', { class: 'm17-panel' }, h('strong', null, 'Daftar Akses Memori'), logHost),
      h('div', { class: 'm17-panel' }, h('strong', null, 'Tabel Cache & Statistik'), cacheHost)
    )
  );

  render();

  return {
    destroy() {
      if (cacheApi) cacheApi.destroy();
      narrator.destroy();
      el.replaceChildren();
    },
  };
}
