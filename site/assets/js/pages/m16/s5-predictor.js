import { h } from '../../ui/dom.js';
import { createNarrator } from '../../ui/narrator.js';
import { simulatePredictors } from '../../core/predictor.js';

const PATTERNS = [
  { id: 'BP1', label: 'BP1 · Loop 10× ×3', pat: 'TTTTTTTTTNTTTTTTTTTNTTTTTTTTTN', note: 'Di akhir loop, 1-bit salah 2× (keluar & masuk lagi = 6 salah); 2-bit hanya 5 salah.' },
  { id: 'BP2', label: 'BP2 · Bergantian (TNTN)', pat: 'TNTNTNTNTNTNTNTN', note: 'Pola bergantian memicu 16 salah pada 1-bit vs 8 salah pada 2-bit.' },
  { id: 'BP3', label: 'BP3 · Selalu T (16×)', pat: 'TTTTTTTTTTTTTTTT', note: 'Selalu diambil: 1-bit hanya salah 1× di awal, 2-bit salah 2× karena mulai di SNT.' },
];

/**
 * Memasang stage S5 (Prediktor cabang 1-bit vs 2-bit) untuk M16.
 * @param {HTMLElement} el - Kontainer stage S5.
 * @returns {{ destroy: () => void }} API widget.
 */
export function mountS5Predictor(el) {
  const scene = el.closest('.scene');
  const narrator = createNarrator(
    scene?.querySelector('[data-narrator]'),
    'Pilih pola cabang BP1–BP3 untuk membandingkan jumlah salah prediksi 1-bit vs 2-bit.'
  );

  let cur = PATTERNS[0];
  const miss1El = h('span', { class: 'reg', 'data-testid': 'm16-bp-1bit-miss' }, '6');
  const miss2El = h('span', { class: 'reg', 'data-testid': 'm16-bp-2bit-miss' }, '5');
  const stripEl = h('div', { class: 'm16-bp-strip' });
  const btns = [];

  function render() {
    const res = simulatePredictors(cur.pat);
    miss1El.textContent = String(res.oneBit.mispredicts);
    miss2El.textContent = String(res.twoBit.mispredicts);

    for (const b of btns) {
      const act = b.dataset.bpid === cur.id;
      b.classList.toggle('is-active', act);
      b.setAttribute('aria-pressed', act ? 'true' : 'false');
    }

    stripEl.replaceChildren(
      ...cur.pat.split('').slice(0, 16).map((ch, i) =>
        h('span', { class: 'm16-bp-chip' }, `${ch} (${res.oneBit.predictions[i] === ch ? '✔' : '✘'}/${res.twoBit.predictions[i] === ch ? '✔' : '✘'})`)
      )
    );
    narrator.say(cur.note, 'ok');
  }

  const ctrlRow = h('div', { class: 'm16-controls' });
  for (const p of PATTERNS) {
    const b = h('button', {
      type: 'button',
      class: 'btn btn--ghost btn--sm',
      'data-bpid': p.id,
      'data-testid': `m16-bp-${p.id}`,
      'aria-pressed': 'false',
      onClick: () => { cur = p; render(); },
    }, p.label);
    btns.push(b);
    ctrlRow.appendChild(b);
  }

  el.replaceChildren(
    ctrlRow,
    h('div', { class: 'm16-controls' },
      h('span', null, 'Salah prediksi 1-bit: ', miss1El),
      h('span', null, 'Salah prediksi 2-bit: ', miss2El)
    ),
    h('div', { class: 'm16-panel' },
      h('strong', null, 'Hasil per cabang (Aktual (1-bit / 2-bit)):'),
      stripEl
    )
  );

  render();

  return {
    destroy() {
      narrator.destroy();
      el.replaceChildren();
    },
  };
}
