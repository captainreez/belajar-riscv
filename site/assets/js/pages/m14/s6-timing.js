import { h } from '../../ui/dom.js';
import { createNarrator } from '../../ui/narrator.js';

const DELAYS = [
  { cls: 'lw (Jalur Kritis)', ps: 750, detail: '40 (PC) + 200 (IMem) + 100 (Reg) + 120 (ALU) + 200 (DMem) + 30 (Mux) + 60 (Setup) = 750 ps' },
  { cls: 'R-type (add)', ps: 550, detail: '40 + 200 + 100 + 120 + 30 + 60 = 550 ps (200 ps waktu terbuang)' },
  { cls: 'sw (Store)', ps: 720, detail: '40 + 200 + 100 + 120 + 200 (DMem) + 60 = 720 ps' },
  { cls: 'beq (Branch)', ps: 520, detail: '40 + 200 + 100 + 120 + 60 = 520 ps (230 ps waktu terbuang)' },
  { cls: 'jal (Jump)', ps: 330, detail: '40 + 200 + 30 + 60 = 330 ps (420 ps waktu terbuang)' },
];

/**
 * Memasang stage S6 (Jalur kritis lw 750 ps & perbandingan delay instruksi) untuk M14.
 * @param {HTMLElement} el - Kontainer stage S6.
 * @returns {{ destroy: () => void }} API widget.
 */
export function mountS6Timing(el) {
  const scene = el.closest('.scene');
  const narrator = createNarrator(
    scene?.querySelector('[data-narrator]'),
    'Klik salah satu kelas instruksi untuk melihat rincian delay dan berapa banyak waktu clock yang terbuang.'
  );

  el.replaceChildren(
    h('div', { class: 'm14-panel' },
      h('strong', null, 'Periode clock single-cycle = 750 ps (1,33 GHz) — ditentukan jalur kritis lw'),
      ...DELAYS.map((d) =>
        h('button', {
          type: 'button',
          class: 'm14-bar-row',
          style: 'background:transparent; border:0; color:var(--text); cursor:pointer; text-align:left; padding:4px 0;',
          onClick: () => narrator.say(`${d.cls}: ${d.detail}`, d.ps === 750 ? 'warn' : 'info'),
        },
          h('span', null, d.cls),
          h('div', { class: 'm14-bar-track' },
            h('div', { class: 'm14-bar-fill', style: `width:${Math.round((d.ps / 750) * 100)}%` })
          ),
          h('span', null, `${d.ps} ps`)
        )
      ),
      h('p', { style: 'margin:var(--sp-2) 0 0; font-size:var(--fs-xs); color:var(--muted);' },
        'Jembatan ke M15: Bagaimana jika kita memotong datapath ini menjadi 5 tahap pipeline?'
      )
    )
  );

  return {
    destroy() {
      narrator.destroy();
      el.replaceChildren();
    },
  };
}
