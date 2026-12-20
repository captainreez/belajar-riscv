import { h } from '../../ui/dom.js';
import { createNarrator } from '../../ui/narrator.js';

const STAGES = [
  { id: 'IF', reg: 'IF/ID', desc: 'Ambil instruksi dari IMem dan hitung PC + 4.' },
  { id: 'ID', reg: 'ID/EX', desc: 'Decode instruksi, baca rs1 & rs2 dari Register File, ekstrak immediate.' },
  { id: 'EX', reg: 'EX/MEM', desc: 'Hitung ALU, evaluasi branch, dan hitung PCTarget.' },
  { id: 'MEM', reg: 'MEM/WB', desc: 'Baca atau tulis Memori Data (jika load/store).' },
  { id: 'WB', reg: '(tulis ke RegFile)', desc: 'Tulis hasil akhir ke register rd (nomor rd ikut dibawa lewat register pipeline).' },
];

/**
 * Memasang stage S2 (Memotong datapath menjadi 5 tahap + 4 register pipeline) untuk M15.
 * @param {HTMLElement} el - Kontainer stage S2.
 * @returns {{ destroy: () => void }} API widget.
 */
export function mountS2Cut(el) {
  const scene = el.closest('.scene');
  const narrator = createNarrator(
    scene?.querySelector('[data-narrator]'),
    'Klik tiap tahap atau register pipeline untuk melihat apa yang dikerjakan dan disimpan di batas tahap.'
  );

  el.replaceChildren(
    h('div', { class: 'm15-snap' },
      ...STAGES.map((s) =>
        h('button', {
          type: 'button',
          class: 'm15-snap-card',
          style: 'text-align:left; cursor:pointer; color:var(--text);',
          onClick: () => narrator.say(`${s.id} → ${s.reg}: ${s.desc}`, 'info'),
        },
          h('strong', null, s.id),
          h('div', { style: 'color:var(--muted); margin-top:4px;' }, s.desc),
          h('div', { style: 'color:var(--primary); margin-top:4px; font-weight:700;' }, s.reg)
        )
      )
    ),
    h('p', { style: 'margin:0; font-size:var(--fs-xs); color:var(--muted);' },
      'Catatan: Pada datapath pipeline nyata, nomor register tujuan rd ikut dibawa melalui IF/ID → ID/EX → EX/MEM → MEM/WB hingga tahap WB.'
    )
  );

  return {
    destroy() {
      narrator.destroy();
      el.replaceChildren();
    },
  };
}
