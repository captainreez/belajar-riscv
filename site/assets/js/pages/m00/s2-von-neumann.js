import { h } from '../../ui/dom.js';
import { createNarrator } from '../../ui/narrator.js';
import { mountSegmented } from '../../ui/controls.js';
import { attachTooltip } from '../../ui/tooltip.js';
import { encode } from '../../core/encoder.js';
import { toHex } from '../../core/bits.js';
import { highlightWires, svgEl, wire } from '../../ui/svg.js';

const CELLS = [
  { addr: '0x00400000', kind: 'inst', spec: { mnemonic: 'lw', rd: 5, rs1: 8, imm: 0 }, label: 'lw t0, 0(s0)' },
  { addr: '0x00400004', kind: 'inst', spec: { mnemonic: 'lw', rd: 6, rs1: 8, imm: 4 }, label: 'lw t1, 4(s0)' },
  { addr: '0x00400008', kind: 'inst', spec: { mnemonic: 'add', rd: 7, rs1: 5, rs2: 6 }, label: 'add t2, t0, t1' },
  { addr: '0x0040000C', kind: 'inst', spec: { mnemonic: 'sw', rs1: 8, rs2: 7, imm: 8 }, label: 'sw t2, 8(s0)' },
  { addr: '0x00400010', kind: 'inst', spec: { mnemonic: 'addi', rd: 17, rs1: 0, imm: 10 }, label: 'addi a7, x0, 10' },
  { addr: '0x00400014', kind: 'inst', spec: { mnemonic: 'ecall' }, label: 'ecall' },
  { addr: '0x10010000', kind: 'data', word: 5, label: 'data a = 5' },
  { addr: '0x10010004', kind: 'data', word: 7, label: 'data b = 7' },
  { addr: '0x10010008', kind: 'data', word: 12, label: 'data c = 12' },
  { addr: '0x1001000C', kind: 'data', word: 42, label: 'data nilai = 42' },
  { addr: '0x10010010', kind: 'data', word: 0, label: 'data kosong = 0' },
  { addr: '0x10010014', kind: 'data', word: 255, label: 'data batas = 255' },
];

/**
 * Memasang diagram CPU–Memori–I/O dan inspeksi stored-program 12 sel untuk M00 S2.
 * @param {HTMLElement} el - Kontainer stage S2.
 * @returns {{ destroy: () => void }} API widget.
 */
export function mountS2VonNeumann(el) {
  const scene = el.closest('.scene');
  const narrator = createNarrator(
    scene?.querySelector('[data-narrator]'),
    'Klik blok CPU, Memori, atau I/O, lalu ubah tampilan sel memori antara Instruksi dan Angka.'
  );

  let viewMode = 'inst';
  const segHost = h('div');
  const memGrid = h('div', { class: 'm00-mem-grid' });
  const cleanups = [];
  const blockRects = [];

  const svg = svgEl('svg', { viewBox: '0 0 420 120', role: 'group', 'aria-label': 'Diagram blok CPU, Memori, dan I/O terhubung bus' },
    svgEl('title', null, 'Arsitektur komputer: CPU, Memori, dan I/O'),
    wire('M130 60H165', { className: 'rv-wire' }),
    wire('M265 60H300', { className: 'rv-wire' })
  );
  const wCpuMem = svg.querySelectorAll('path')[0];
  wCpuMem.setAttribute('data-wire-id', 'cpu-mem');
  const wMemIo = svg.querySelectorAll('path')[1];
  wMemIo.setAttribute('data-wire-id', 'mem-io');

  const addBlock = (x, title, sub, wireIds, msg, tipText) => {
    const rect = svgEl('rect', { x, y: 18, width: 110, height: 84, rx: 10, fill: 'var(--surface)', stroke: 'var(--border)', 'stroke-width': 2 });
    blockRects.push(rect);
    const g = svgEl('g', { tabindex: '0', role: 'button', style: 'cursor:pointer' },
      rect,
      svgEl('text', { x: x + 55, y: 48, 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 700, fill: 'var(--text)' }, `${title} `),
      svgEl('text', { x: x + 55, y: 70, 'text-anchor': 'middle', 'font-size': 9.5, fill: 'var(--text-muted)' }, sub)
    );
    const activate = () => {
      blockRects.forEach((r) => r.setAttribute('stroke', r === rect ? 'var(--primary)' : 'var(--border)'));
      highlightWires(svg, wireIds);
      narrator.say(msg);
    };
    const onKey = (ev) => {
      if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); activate(); }
    };
    g.addEventListener('click', activate);
    g.addEventListener('keydown', onKey);
    const tip = attachTooltip(g, tipText);
    cleanups.push(() => {
      g.removeEventListener('click', activate);
      g.removeEventListener('keydown', onKey);
      tip.destroy();
    });
    svg.appendChild(g);
  };

  addBlock(20, 'CPU', 'PC · Reg · ALU · Control', ['cpu-mem'], 'CPU berisi PC, berkas register, ALU, dan unit kontrol.', 'CPU: mengambil, menerjemahkan, dan menjalankan instruksi.');
  addBlock(160, 'Memori', 'Instruksi + Data', ['cpu-mem', 'mem-io'], 'Memori menyimpan instruksi dan data secara berdampingan sebagai bit.', 'Memori: 12 sel beralamat untuk instruksi dan data.');
  addBlock(300, 'I/O', 'Keyboard · Layar', ['mem-io'], 'Perangkat I/O menghubungkan komputer dengan pengguna.', 'I/O: mengirim masukan dan menampilkan keluaran.');

  function renderMemoryCells() {
    memGrid.replaceChildren(
      ...CELLS.map((cell) => {
        const word = cell.kind === 'inst' ? encode(cell.spec).word : cell.word;
        const hex = toHex(word, 8);
        const formatted = (word >>> 0).toLocaleString('id-ID');
        const interp = viewMode === 'inst'
          ? (cell.kind === 'inst' ? cell.label : `(data mentah ${formatted})`)
          : `Angka: ${formatted}`;
        return h('div', { class: `m00-mem-cell ${cell.kind === 'inst' ? 'm00-mem-cell--inst' : 'm00-mem-cell--data'}` },
          h('div', { style: { color: 'var(--text-muted)' } }, cell.addr),
          h('div', { style: { fontWeight: 700 } }, hex),
          h('div', null, interp)
        );
      })
    );
  }

  const segApi = mountSegmented(segHost, {
    ariaLabel: 'Tampilkan isi memori sebagai',
    value: 'inst',
    options: [
      { value: 'inst', label: 'Tampilkan sebagai: Instruksi' },
      { value: 'num', label: 'Tampilkan sebagai: Angka' },
    ],
    onChange: (mode) => {
      viewMode = mode;
      renderMemoryCells();
      narrator.say('Memori tidak tahu mana instruksi mana data — semuanya hanya bit. Yang menentukan adalah cara CPU membacanya.');
    },
  });

  const btnPreset = h('button', {
    type: 'button',
    class: 'btn btn--ghost btn--sm',
    onClick: () => {
      blockRects.forEach((r, i) => r.setAttribute('stroke', i < 2 ? 'var(--primary)' : 'var(--border)'));
      highlightWires(svg, ['cpu-mem']);
      narrator.say('Contoh: CPU mengambil instruksi 0x006283B3 dari memori lewat bus CPU ↔ Memori.');
    },
  }, 'Contoh: ambil instruksi');

  const btnReset = h('button', {
    type: 'button',
    class: 'btn btn--ghost btn--sm',
    onClick: () => {
      viewMode = 'inst';
      segApi.set('inst');
      blockRects.forEach((r) => r.setAttribute('stroke', 'var(--border)'));
      highlightWires(svg, []);
      renderMemoryCells();
      narrator.clear();
    },
  }, 'Reset');

  el.replaceChildren(
    h('div', { class: 'm00-controls' }, segHost, btnPreset, btnReset),
    svg,
    memGrid
  );
  renderMemoryCells();

  return {
    destroy() {
      cleanups.forEach((fn) => fn());
      segApi.destroy();
      narrator.destroy();
      el.replaceChildren();
    },
  };
}
