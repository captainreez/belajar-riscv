import { h } from '../../ui/dom.js';
import { createNarrator } from '../../ui/narrator.js';

const PL2_LINES = [
  { asm: 'addi t0, zero, 5', writes: 't0', reads: [] },
  { asm: 'add  t1, t0, t0', writes: 't1', reads: ['t0'] },
  { asm: 'sub  t2, t1, t0', writes: 't2', reads: ['t1', 't0'] },
  { asm: 'and  t3, t2, t1', writes: 't3', reads: ['t2', 't1'] },
  { asm: 'or   t4, t3, t2', writes: 't4', reads: ['t3', 't2'] },
];

/**
 * Memasang stage S1 (Ketergantungan data RAW pada PL2) untuk M16.
 * @param {HTMLElement} el - Kontainer stage S1.
 * @returns {{ destroy: () => void }} API widget.
 */
export function mountS1Raw(el) {
  const scene = el.closest('.scene');
  const narrator = createNarrator(
    scene?.querySelector('[data-narrator]'),
    'Klik salah satu instruksi untuk menyorot register yang ditulis (rd) dan ketergantungan RAW-nya.'
  );

  let selected = 1;
  const listHost = h('div', { style: 'display:flex; flex-direction:column; gap:4px;' });

  function render() {
    const cur = PL2_LINES[selected];
    listHost.replaceChildren(
      ...PL2_LINES.map((ln, idx) =>
        h('button', {
          type: 'button',
          class: 'm16-row-item',
          style: `cursor:pointer; text-align:left; ${idx === selected ? 'border-color:var(--primary); background:var(--f-imm); color:var(--field-text); font-weight:700;' : ''}`,
          onClick: () => {
            selected = idx;
            render();
            narrator.say(
              ln.reads.length
                ? `${ln.asm} membaca ${ln.reads.join(' & ')} dari instruksi sebelumnya (RAW hazard), lalu menulis ${ln.writes}.`
                : `${ln.asm} menulis ${ln.writes} tanpa ketergantungan sebelumnya.`,
              'info'
            );
          },
        },
          h('span', null, `${idx + 1}. ${ln.asm}`),
          h('span', null, ln.reads.length ? `baca: ${ln.reads.join(',')} → tulis: ${ln.writes}` : `tulis: ${ln.writes}`)
        )
      )
    );
  }

  el.replaceChildren(
    listHost,
    h('p', { style: 'margin:var(--sp-2) 0 0; font-size:var(--fs-xs); color:var(--muted);' },
      'Catatan: Hazard WAR dan WAW tidak menimbulkan masalah pada pipeline in-order 5 tahap karena pembacaan terjadi di ID dan penulisan di WB.'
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
