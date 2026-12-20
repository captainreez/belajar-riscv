import { h } from '../../ui/dom.js';
import { createNarrator } from '../../ui/narrator.js';
import { cacheGeometry, decodeCacheAddress } from '../../core/cache.js';
import { toHex } from '../../core/bits.js';

/**
 * Memasang stage S3 (Pembelah alamat 32-bit menjadi Tag | Index | Offset) untuk M17.
 * @param {HTMLElement} el - Kontainer stage S3.
 * @returns {{ destroy: () => void }} API widget.
 */
export function mountS3Addr(el) {
  const scene = el.closest('.scene');
  const narrator = createNarrator(
    scene?.querySelector('[data-narrator]'),
    'Atur ukuran cache, ukuran blok, dan jumlah ways untuk melihat jumlah bit Tag, Index, dan Offset.'
  );

  const sizeSel = h('select', { class: 'btn btn--ghost btn--sm', 'aria-label': 'Ukuran cache (byte)', 'data-testid': 'm17-cfg-size' },
    ...[32, 64, 128, 256, 512, 1024].map((v) => h('option', { value: String(v) }, `${v} B`))
  );
  sizeSel.value = '64';

  const blockSel = h('select', { class: 'btn btn--ghost btn--sm', 'aria-label': 'Ukuran blok (byte)', 'data-testid': 'm17-cfg-block' },
    ...[4, 8, 16, 32, 64].map((v) => h('option', { value: String(v) }, `${v} B`))
  );
  blockSel.value = '16';

  const waysSel = h('select', { class: 'btn btn--ghost btn--sm', 'aria-label': 'Jumlah ways', 'data-testid': 'm17-cfg-ways' },
    ...[1, 2, 4, 8].map((v) => h('option', { value: String(v) }, `${v}-way`))
  );
  waysSel.value = '1';

  let addr = 0x44;
  const tagBitsEl = h('strong', { 'data-testid': 'm17-tag-bits' }, '26');
  const idxBitsEl = h('strong', { 'data-testid': 'm17-index-bits' }, '2');
  const offBitsEl = h('strong', { 'data-testid': 'm17-offset-bits' }, '4');
  const splitBox = h('div', { class: 'm17-panel' });

  function render() {
    const cfg = { sizeBytes: Number(sizeSel.value), blockBytes: Number(blockSel.value), ways: Number(waysSel.value) };
    const geom = cacheGeometry(cfg);
    if (!geom.ok) {
      splitBox.replaceChildren(h('strong', { style: 'color:var(--err);' }, geom.error));
      narrator.say(geom.error, 'warn');
      return;
    }
    tagBitsEl.textContent = String(geom.tagBits);
    idxBitsEl.textContent = String(geom.indexBits);
    offBitsEl.textContent = String(geom.offsetBits);

    const dec = decodeCacheAddress(addr, cfg);
    splitBox.replaceChildren(
      h('div', { class: 'm17-controls', style: 'margin-bottom:0;' },
        h('span', { class: 'reg' }, `Alamat: ${toHex(addr, 8)}`),
        h('span', { class: 'reg' }, `Tag = ${dec.tagHex} (${geom.tagBits} bit)`),
        h('span', { class: 'reg' }, `Set/Index = ${dec.set} (${geom.indexBits} bit)`),
        h('span', { class: 'reg' }, `Offset = ${dec.offset} (${geom.offsetBits} bit)`)
      ),
      h('p', { style: 'margin:0; font-size:var(--fs-xs); color:var(--muted);' },
        `Sets = ${cfg.sizeBytes} / (${cfg.blockBytes} × ${cfg.ways}) = ${geom.sets} set.`
      )
    );
    narrator.say(`Blok ${cfg.blockBytes} B → ${geom.offsetBits} bit offset; ${geom.sets} set → ${geom.indexBits} bit index; sisa ${geom.tagBits} bit tag.`, 'ok');
  }

  sizeSel.addEventListener('change', render);
  blockSel.addEventListener('change', render);
  waysSel.addEventListener('change', render);

  el.replaceChildren(
    h('div', { class: 'm17-controls' },
      h('label', null, 'Cache: ', sizeSel),
      h('label', null, 'Blok: ', blockSel),
      h('label', null, 'Ways: ', waysSel),
      ...[0x00, 0x44, 0x1000].map((a) =>
        h('button', {
          type: 'button', class: 'btn btn--ghost btn--sm',
          onClick: () => { addr = a; render(); },
        }, `Alamat ${toHex(a, 4)}`)
      )
    ),
    h('div', { class: 'm17-controls' },
      h('span', { class: 'reg' }, 'Tag: ', tagBitsEl, ' bit'),
      h('span', { class: 'reg' }, 'Index: ', idxBitsEl, ' bit'),
      h('span', { class: 'reg' }, 'Offset: ', offBitsEl, ' bit')
    ),
    splitBox
  );

  render();

  return {
    destroy() {
      narrator.destroy();
      el.replaceChildren();
    },
  };
}
