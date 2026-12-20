import { h } from '../../ui/dom.js';
import { createNarrator } from '../../ui/narrator.js';
import { mountDatapathView } from '../../ui/datapath-view.js';

const TOUR_STEPS = [
  { id: 'pc', title: 'PC (Program Counter)', desc: 'Menyimpan alamat instruksi 32-bit yang sedang dijalankan saat ini.' },
  { id: 'add_pc4', title: 'Adder PC + 4', desc: 'Menjumlahkan PC dengan 4 byte untuk menunjuk instruksi berikutnya.' },
  { id: 'imem', title: 'Memori Instruksi (IMem)', desc: 'Membaca word instruksi 32-bit pada alamat PC.' },
  { id: 'control', title: 'Control Unit', desc: 'Membaca opcode dan funct untuk menyetel seluruh sinyal mux dan write-enable.' },
  { id: 'regfile', title: 'Register File (32 × 32-bit)', desc: 'Membaca rs1 (RD1) dan rs2 (RD2), serta menulis hasil ke rd (WD3) saat RegWrite = 1.' },
  { id: 'immgen', title: 'Imm Gen', desc: 'Mengekstrak dan melakukan sign-extension immediate dari instruksi tipe I, S, B, U, atau J.' },
  { id: 'alu', title: 'ALU + Mux A/B', desc: 'Melakukan operasi aritmetika, logika, perbandingan, atau menghitung alamat memori.' },
  { id: 'add_target', title: 'PCTarget & Logika Branch', desc: 'Menghitung PC + offset untuk branch/jal dan memilih sumber PC berikutnya di mux_pc.' },
  { id: 'dmem', title: 'Memori Data (DMem)', desc: 'Membaca data pada load (MemRead = 1) atau menulis data pada store (MemWrite = 1).' },
  { id: 'mux_res', title: 'Result Mux', desc: 'Memilih nilai akhir yang ditulis ke rd: ALU, MEM, PC+4, atau IMM.' },
];

/**
 * Memasang stage S1 (Tur 10 komponen datapath) untuk M14.
 * @param {HTMLElement} el - Kontainer stage S1.
 * @returns {{ destroy: () => void }} API widget.
 */
export function mountS1Components(el) {
  const scene = el.closest('.scene');
  const narrator = createNarrator(
    scene?.querySelector('[data-narrator]'),
    'Klik Tur Berikutnya atau klik langsung komponen mana saja pada diagram datapath.'
  );

  let stepIdx = 0;
  const cardEl = h('div', { class: 'm14-panel' });
  const dpHost = h('div');

  const dp = mountDatapathView(dpHost, {
    testIdPrefix: 'm14-s1',
    highlightComp: TOUR_STEPS[0].id,
    onComponentClick: (c) => {
      const found = TOUR_STEPS.findIndex((t) => t.id === c.id);
      if (found >= 0) stepIdx = found;
      const info = TOUR_STEPS.find((t) => t.id === c.id);
      dp.update({ highlightComp: c.id });
      cardEl.replaceChildren(
        h('strong', null, info ? info.title : c.label),
        h('p', { style: 'margin:0; font-size:var(--fs-xs);' }, info ? info.desc : `Komponen ${c.label} pada tahap ${c.stage}.`)
      );
      narrator.say(`${info ? info.title : c.label}: ${info ? info.desc : `Tahap ${c.stage}`}`, 'info');
    },
  });

  function renderTour() {
    const cur = TOUR_STEPS[stepIdx];
    dp.update({ highlightComp: cur.id });
    cardEl.replaceChildren(
      h('strong', null, `${stepIdx + 1}/${TOUR_STEPS.length} · ${cur.title}`),
      h('p', { style: 'margin:0; font-size:var(--fs-xs);' }, cur.desc)
    );
  }

  el.replaceChildren(
    h('div', { class: 'm14-controls' },
      h('button', {
        type: 'button', class: 'btn btn--sm', 'data-testid': 'm14-tour-next',
        onClick: () => {
          stepIdx = (stepIdx + 1) % TOUR_STEPS.length;
          renderTour();
          narrator.say(TOUR_STEPS[stepIdx].desc, 'info');
        },
      }, 'Tur Berikutnya'),
      h('button', {
        type: 'button', class: 'btn btn--ghost btn--sm',
        onClick: () => { stepIdx = 0; renderTour(); },
      }, 'Reset Tur')
    ),
    cardEl,
    dpHost
  );

  renderTour();

  return {
    destroy() {
      dp.destroy();
      narrator.destroy();
      el.replaceChildren();
    },
  };
}
