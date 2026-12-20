import { h } from '../../ui/dom.js';
import { createNarrator } from '../../ui/narrator.js';
import { mountDatapathView } from '../../ui/datapath-view.js';
import { controlFor, classOf, activeWires, pcSrcFor } from '../../core/datapath.js';

const PRESETS = [
  { id: 'add', label: 'add x5, x6, x7', mn: 'add', taken: false, note: 'add: RegFile membaca x6 & x7, ALU menjumlah, Result Mux memilih ALU, RegWrite = 1.' },
  { id: 'addi', label: 'addi x5, x6, -3', mn: 'addi', taken: false, note: 'addi: ALUSrcB memilih imm (-3), ALU menjumlah, Result Mux memilih ALU, RegWrite = 1.' },
  { id: 'lw', label: 'lw x5, 8(x2)', mn: 'lw', taken: false, note: 'lw: ALU menjumlah x2 + 8 untuk alamat; Memori Data membaca; Result Mux memilih MEM; RegWrite = 1.' },
  { id: 'sw', label: 'sw x5, 8(x2)', mn: 'sw', taken: false, note: 'sw: ALU menghitung alamat x2 + 8; MemWrite = 1 menulis x5 ke Memori Data; RegWrite = 0.' },
  { id: 'beq-taken', label: 'beq (diambil)', mn: 'beq', taken: true, note: 'beq diambil: ALU mengurangkan rs1 - rs2 (Zero = 1), PCSrc memilih PCTarget.' },
  { id: 'beq-not', label: 'beq (tidak)', mn: 'beq', taken: false, note: 'beq tidak diambil: kondisi salah, PCSrc memilih PC+4.' },
  { id: 'jal', label: 'jal x1, 32', mn: 'jal', taken: true, note: 'jal: PCSrc melompat ke PCTarget dan ResultSrc menulis PC+4 ke x1 (ra).' },
  { id: 'jalr', label: 'jalr x0, 0(x1)', mn: 'jalr', taken: true, note: 'jalr: ALU menghitung rs1 + imm, PCSrc memilih ALUResult.' },
  { id: 'lui', label: 'lui x5, 0x12345', mn: 'lui', taken: false, note: 'lui: ResultSrc memilih IMM langsung dari ImmGen menuju x5.' },
  { id: 'auipc', label: 'auipc x5, 0x1', mn: 'auipc', taken: false, note: 'auipc: ALUSrcA memilih PC, ALUSrcB memilih imm, ALU menjumlah PC + imm.' },
];

/**
 * Memasang stage S2 (Pemilih instruksi dan jalur aktif datapath) untuk M14.
 * @param {HTMLElement} el - Kontainer stage S2.
 * @returns {{ destroy: () => void }} API widget.
 */
export function mountS2Paths(el) {
  const scene = el.closest('.scene');
  const narrator = createNarrator(
    scene?.querySelector('[data-narrator]'),
    'Pilih instruksi untuk melihat kabel aktif dan nilai sinyal kontrolnya.'
  );

  let current = PRESETS[0];
  const btns = [];
  const dpHost = h('div');
  const sigBox = h('div', { class: 'm14-controls', style: 'margin-bottom:0;' });

  const dp = mountDatapathView(dpHost, { testIdPrefix: 'm14' });

  function selectPreset(p) {
    current = p;
    const sig = controlFor(p.mn);
    const cls = classOf(p.mn, p.taken);
    const wires = activeWires(cls);
    const pcSrc = pcSrcFor(sig, p.taken);
    dp.update({ activeWires: wires, signals: sig, pcSrc });

    for (const b of btns) {
      const act = b.dataset.pid === p.id;
      b.classList.toggle('is-active', act);
      b.setAttribute('aria-pressed', act ? 'true' : 'false');
    }

    sigBox.replaceChildren(
      ...Object.entries(sig).map(([k, v]) =>
        h('span', { class: 'reg' }, `${k}=${v}`)
      ),
      h('span', { class: 'reg' }, `PCSrc=${pcSrc}`)
    );
    narrator.say(p.note, 'ok');
  }

  const controls = h('div', { class: 'm14-controls' });
  for (const p of PRESETS) {
    const b = h('button', {
      type: 'button',
      class: 'btn btn--ghost btn--sm',
      'data-pid': p.id,
      'data-testid': `m14-instr-${p.id}`,
      'aria-pressed': 'false',
      onClick: () => selectPreset(p),
    }, p.label);
    btns.push(b);
    controls.appendChild(b);
  }

  el.replaceChildren(controls, dpHost, sigBox);
  selectPreset(PRESETS[0]);

  return {
    destroy() {
      dp.destroy();
      narrator.destroy();
      el.replaceChildren();
    },
  };
}
