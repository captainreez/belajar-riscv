import { h } from '../../ui/dom.js';
import { createNarrator } from '../../ui/narrator.js';
import { mountSlider } from '../../ui/controls.js';
import { toHex } from '../../core/bits.js';

const ARR = [7, -3, 42, 15, 0, 999]; // indeks 5 adalah memori tetangga di luar array!

/**
 * Memasang stage S7 (Akses array base + i*4 & peringatan di luar batas) untuk M09 S7.
 * @param {HTMLElement} el - Kontainer stage S7.
 * @returns {{ destroy: () => void }} API widget.
 */
export function mountS7Array(el) {
  const scene = el.closest('.scene');
  const narrator = createNarrator(
    scene?.querySelector('[data-narrator]'),
    'Geser indeks i (0–5) untuk melihat rumus alamat = base + i × 4.'
  );

  const base = 0x10010000;
  let idx = 0;

  const sliderHost = h('div');
  const addrSpan = h('strong', { class: 'mono', 'data-testid': 'm09-index-addr' }, toHex(base, 8));
  const valSpan = h('strong', { class: 'mono', 'data-testid': 'm09-index-value' }, '7');
  const warnBox = h('div', { class: 'm09-panel', hidden: true });

  const sliderApi = mountSlider(sliderHost, {
    label: 'Indeks array i (0–4 sah, 5 = lewat batas)',
    min: 0, max: 5, step: 1, value: idx,
    testId: 'm09-index',
    onChange: (v) => { idx = v; render(); },
  });

  function render() {
    const addr = (base + idx * 4) >>> 0;
    const val = ARR[idx];
    addrSpan.textContent = toHex(addr, 8);
    valSpan.textContent = String(val);

    if (idx >= 5) {
      warnBox.hidden = false;
      warnBox.replaceChildren(
        h('strong', { style: { color: 'var(--danger)' } }, 'Di luar batas array — CPU tidak mengecek batas!'),
        h('p', { style: { margin: 0, fontSize: 'var(--fs-xs)', color: 'var(--text-muted)' } },
          `Perangkat keras tetap membaca alamat ${toHex(addr, 8)} apa adanya dan mengembalikan data milik variabel lain.`
        )
      );
      narrator.say('Peringatan: i = 5 melewati akhir array 5 elemen, tetapi CPU tetap membaca memori!', 'warn');
    } else {
      warnBox.hidden = true;
      narrator.say(`arr[${idx}] → offset = ${idx} × 4 = ${idx * 4} → alamat ${toHex(addr, 8)} = ${val}.`);
    }
  }

  el.replaceChildren(
    h('div', { class: 'm09-panel', style: { marginBottom: 'var(--sp-3)' } },
      h('strong', { class: 'mono' }, '.word 7, -3, 42, 15, 0   (base s0 = 0x10010000)'),
      h('div', { class: 'mono', style: { fontSize: 'var(--fs-xs)', color: 'var(--text-muted)' } },
        'slli t1, t0, 2  →  add t1, s0, t1  →  lw a0, 0(t1)'
      )
    ),
    sliderHost,
    h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: 'var(--sp-3)', marginBottom: 'var(--sp-2)' } },
      h('span', { class: 'reg' }, h('span', null, 'Alamat'), addrSpan),
      h('span', { class: 'reg' }, h('span', null, 'Nilai arr[i]'), valSpan)
    ),
    warnBox
  );
  render();

  return {
    destroy() {
      sliderApi.destroy();
      narrator.destroy();
      el.replaceChildren();
    },
  };
}
