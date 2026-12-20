import { h } from '../../ui/dom.js';
import { createNarrator } from '../../ui/narrator.js';
import { mountMemoryView } from '../../ui/memory-view.js';
import { assemble } from '../../core/assembler.js';
import { createCPU } from '../../core/cpu.js';

const OPS = [
  { op: 'lb', label: 'lb t0, 0(s0)', bytes: [0x10010000], desc: 'lb memuat 1 byte (0x80) lalu sign-extend bit-7 (1) ke bit 8..31 → 0xFFFFFF80.' },
  { op: 'lbu', label: 'lbu t0, 0(s0)', bytes: [0x10010000], desc: 'lbu memuat 1 byte (0x80) lalu zero-extend dengan nol → 0x00000080.' },
  { op: 'lh', label: 'lh t0, 0(s0)', bytes: [0x10010000, 0x10010001], desc: 'lh memuat 2 byte (0x8080) lalu sign-extend bit-15 (1) → 0xFFFF8080.' },
  { op: 'lhu', label: 'lhu t0, 0(s0)', bytes: [0x10010000, 0x10010001], desc: 'lhu memuat 2 byte (0x8080) lalu zero-extend dengan nol → 0x00008080.' },
  { op: 'lw', label: 'lw t0, 0(s0)', bytes: [0x10010000, 0x10010001, 0x10010002, 0x10010003], desc: 'lw memuat penuh 4 byte (32 bit) dari memori tanpa perlu ekstensi.' },
];

/**
 * Memasang stage S3 (5 varian load: lb, lbu, lh, lhu, lw) untuk M09.
 * @param {HTMLElement} el - Kontainer stage S3.
 * @returns {{ destroy: () => void }} API widget.
 */
export function mountS3LoadSizes(el) {
  const scene = el.closest('.scene');
  const narrator = createNarrator(
    scene?.querySelector('[data-narrator]'),
    'Pilih instruksi load untuk melihat perbedaan sign-extension (lb/lh) dan zero-extension (lbu/lhu) pada byte 0x80.'
  );

  const resultVal = h('span', { class: 'reg', 'data-testid': 'm09-load-result' }, '0x00000000');
  const memHost = h('div');
  let memApi = null;
  const btns = [];

  function runLoad(spec) {
    const src = `.data\n.word 0x00008080\n.text\nli s0, 0x10010000\n${spec.op} t0, 0(s0)`;
    const prog = assemble(src);
    const cpu = createCPU({ program: prog });
    for (let i = 0; i < 10; i++) {
      const r = cpu.step();
      if (r.status === 'end-of-text' || r.status === 'exit') break;
    }
    const t0 = cpu.state.regs[5] >>> 0;
    const hex = `0x${t0.toString(16).toUpperCase().padStart(8, '0')}`;
    resultVal.textContent = hex;

    for (const b of btns) {
      const active = b.dataset.op === spec.op;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-pressed', active ? 'true' : 'false');
    }

    if (!memApi) {
      memApi = mountMemoryView(memHost, { memory: cpu.memory, base: 0x10010000, rows: 1, testIdPrefix: 'm09-s3-mem' });
    }
    memApi.update({ memory: cpu.memory }, spec.bytes);
    narrator.say(spec.desc, 'ok');
  }

  const controls = h('div', { class: 'm09-controls' });
  for (const spec of OPS) {
    const btn = h('button', {
      type: 'button',
      class: 'btn btn--ghost btn--sm',
      'data-op': spec.op,
      'data-testid': `m09-load-${spec.op}`,
      'aria-pressed': 'false',
      onClick: () => runLoad(spec),
    }, spec.label);
    btns.push(btn);
    controls.appendChild(btn);
  }

  const panel = h('div', { class: 'm09-panel' },
    h('div', { class: 'm09-controls' },
      h('span', null, 'Hasil register t0 (x5):'),
      resultVal
    ),
    memHost
  );

  el.replaceChildren(controls, panel);
  runLoad(OPS[0]);

  return {
    destroy() {
      if (memApi) memApi.destroy();
      narrator.destroy();
      el.replaceChildren();
    },
  };
}
