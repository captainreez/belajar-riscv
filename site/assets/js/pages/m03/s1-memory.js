import { h } from '../../ui/dom.js';
import { createNarrator } from '../../ui/narrator.js';

/**
 * Memasang stage S1 (Perbandingan rangkaian kombinasional vs sekuensial) untuk M03 S1.
 * @param {HTMLElement} el - Kontainer stage S1.
 * @returns {{ destroy: () => void }} API widget.
 */
export function mountS1Memory(el) {
  const scene = el.closest('.scene');
  const narrator = createNarrator(
    scene?.querySelector('[data-narrator]'),
    'Klik "Beri input 1" berulang kali dan bandingkan respons Adder dengan Penghitung.'
  );

  let pulses = 0;
  let seqState = 0;

  const combOut = h('strong', { class: 'mono' }, '2');
  const combDesc = h('div', { class: 'mono', style: { fontSize: 'var(--fs-xs)', color: 'var(--text-muted)' } }, 'Input = 1 → 1 + 1 = 2 (tetap setiap kali)');
  const seqOut = h('strong', { class: 'mono' }, '0');
  const seqDesc = h('div', { class: 'mono', style: { fontSize: 'var(--fs-xs)', color: 'var(--text-muted)' } }, 'Keadaan tersimpan: 0');
  const pulseBadge = h('span', { class: 'reg' }, 'Klik input: 0×');

  function update() {
    combOut.textContent = pulses > 0 ? '2' : '—';
    combDesc.textContent = pulses > 0
      ? `Input = 1 → selalu 1 + 1 = 2 (dipicu ${pulses}×, tanpa memori)`
      : 'Input belum diberikan (tanpa memori internal).';
    seqOut.textContent = String(seqState);
    seqDesc.textContent = pulses > 0
      ? `Keadaan tersimpan sebelum +1: ${Math.max(0, seqState - 1)} → hasil baru: ${seqState}`
      : 'Keadaan awal tersimpan: 0 (belum diberi input).';
    pulseBadge.textContent = `Klik input: ${pulses}×`;
  }

  el.replaceChildren(
    h('div', { class: 'm03-controls' },
      h('button', {
        type: 'button',
        class: 'btn btn--sm',
        onClick: () => {
          pulses += 1;
          seqState += 1;
          update();
          narrator.say('Penghitung mengingat nilai sebelumnya — itulah keadaan (state). Adder kombinasional selalu mengulang 1 + 1 = 2.');
        },
      }, 'Beri input 1'),
      h('button', {
        type: 'button',
        class: 'btn btn--ghost btn--sm',
        onClick: () => {
          pulses = 0;
          seqState = 0;
          update();
          narrator.clear();
        },
      }, 'Reset'),
      pulseBadge
    ),
    h('div', { class: 'm03-two-col' },
      h('div', { class: 'm03-panel' },
        h('h3', null, 'Adder (Kombinasional)'),
        h('p', { style: { margin: 0, fontSize: 'var(--fs-sm)' } }, 'Tidak punya memori: output hanya bergantung input saat ini (1 + 1).'),
        h('div', { class: 'reg' }, h('span', null, 'Output'), combOut),
        combDesc
      ),
      h('div', { class: 'm03-panel' },
        h('h3', null, 'Penghitung (Sekuensial)'),
        h('p', { style: { margin: 0, fontSize: 'var(--fs-sm)' } }, 'Punya memori internal: setiap input menambah nilai tersimpan.'),
        h('div', { class: 'reg' }, h('span', null, 'State Q'), seqOut),
        seqDesc
      )
    )
  );
  update();

  return {
    destroy() {
      narrator.destroy();
      el.replaceChildren();
    },
  };
}
