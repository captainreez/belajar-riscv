import { h } from '../../ui/dom.js';
import { createNarrator } from '../../ui/narrator.js';
import { assemble } from '../../core/assembler.js';
import { createCPU } from '../../core/cpu.js';
import { classOf, activeWires, controlFor, pcSrcFor } from '../../core/datapath.js';
import { toHex } from '../../core/bits.js';

const PHASES = [
  { name: 'Fetch', desc: 'PC dikirim ke IMem untuk membaca word instruksi 32-bit dan menghitung PC + 4.' },
  { name: 'Decode', desc: 'Control Unit membaca opcode; RegFile membaca rs1 (RD1) dan rs2 (RD2); ImmGen menyusun imm.' },
  { name: 'Execute', desc: 'ALU mengolah operand sesuai ALUSrcA/B atau mengevaluasi kondisi branch.' },
  { name: 'Memory', desc: 'Jika load/store, Memori Data membaca atau menulis alamat dari ALUResult.' },
  { name: 'Writeback', desc: 'Result Mux memilih hasil akhir dan menulis ke register rd jika RegWrite = 1.' },
];

const DEMO_SRC = `.text
addi x5, x0, 4
addi x6, x0, 5
add  x7, x5, x6
sw   x7, -4(sp)
lw   x8, -4(sp)`;

/**
 * Memasang stage S3 (Aliran data 5 fase & eksekusi langkah demi langkah cpu.js) untuk M14.
 * @param {HTMLElement} el - Kontainer stage S3.
 * @returns {{ destroy: () => void }} API widget.
 */
export function mountS3Flow(el) {
  const scene = el.closest('.scene');
  const narrator = createNarrator(
    scene?.querySelector('[data-narrator]'),
    'Klik Fase Berikutnya atau Instruksi Berikutnya untuk melihat nilai nyata mengalir dari cpu.js.'
  );

  const prog = assemble(DEMO_SRC);
  const cpu = createCPU({ program: prog });
  let phaseIdx = 0;
  let lastRes = cpu.step();

  const phaseHost = h('div', { class: 'm14-controls' });
  const infoCard = h('div', { class: 'm14-panel' });

  function render() {
    phaseHost.replaceChildren(
      ...PHASES.map((ph, i) =>
        h('span', { class: `reg ${i === phaseIdx ? 'is-active' : ''}` }, `${i + 1}. ${ph.name}`)
      )
    );
    const dec = lastRes?.decoded || { mnemonic: 'addi', fmt: 'I' };
    const sig = controlFor(dec.mnemonic) || {};
    const cls = classOf(dec, lastRes?.taken);
    const wires = activeWires(cls);
    const pcSrc = pcSrcFor(sig, lastRes?.taken);

    infoCard.replaceChildren(
      h('strong', null, `Instruksi di ${toHex(lastRes.pc >>> 0, 8)}: ${dec.mnemonic} (kelas ${cls}, PCSrc=${pcSrc})`),
      h('p', { style: 'margin:0; font-size:var(--fs-xs);' }, `Fase ${PHASES[phaseIdx].name}: ${PHASES[phaseIdx].desc}`),
      h('p', { style: 'margin:0; font-size:var(--fs-xs); color:var(--muted);' },
        `Kabel aktif (${wires.length}): ${wires.slice(0, 6).join(', ')}…`
      )
    );
  }

  el.replaceChildren(
    h('div', { class: 'm14-controls' },
      h('button', {
        type: 'button', class: 'btn btn--ghost btn--sm',
        onClick: () => {
          phaseIdx = (phaseIdx + 1) % PHASES.length;
          render();
          narrator.say(PHASES[phaseIdx].desc, 'info');
        },
      }, 'Fase Berikutnya'),
      h('button', {
        type: 'button', class: 'btn btn--sm', 'data-testid': 'm14-flow-next',
        onClick: () => {
          const r = cpu.step();
          if (r.status === 'end-of-text' || r.status === 'exit') cpu.reset();
          else lastRes = r;
          phaseIdx = 0;
          render();
          narrator.say(`Menjalankan ${lastRes.decoded?.mnemonic || 'instruksi'} pada ${toHex(lastRes.pc >>> 0, 8)}.`, 'ok');
        },
      }, 'Instruksi Berikutnya')
    ),
    phaseHost,
    infoCard
  );

  render();

  return {
    destroy() {
      narrator.destroy();
      el.replaceChildren();
    },
  };
}
