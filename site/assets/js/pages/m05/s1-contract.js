import { h } from '../../ui/dom.js';
import { createNarrator } from '../../ui/narrator.js';

const CLAUSES = [
  { id: 'inst', title: '1. Daftar Instruksi', example: 'RV32I menetapkan 40 instruksi dasar (mis. add, lw, beq); ekstensi M menambah 8 instruksi kali/bagi.' },
  { id: 'reg', title: '2. Register Arsitektural', example: '32 register 32-bit (x0–x31) plus PC; x0 selalu bernilai 0 walau ditulis.' },
  { id: 'mem', title: '3. Model Memori', example: 'Memori dialamati per byte (32-bit alamat = 4 GiB) dengan urutan little-endian.' },
  { id: 'enc', title: '4. Aturan Encoding Biner', example: 'Setiap instruksi dikodekan ke tepat 32 bit dengan format R, I, S, B, U, atau J.' },
  { id: 'exc', title: '5. Perilaku Pengecualian', example: 'Panggilan layanan memakai ecall serta register kontrol mtvec, mepc, dan mcause.' },
];

const IMPLS = [
  { name: 'Mikrokontroler Kecil', spec: 'Single-cycle hemat daya (mis. PicoRV32)', note: 'Menjalankan biner RV32IM yang persis sama.' },
  { name: 'Laptop Harian', spec: 'Pipeline & cache cepat (mis. CVA6)', note: 'Menjalankan biner RV32IM yang sama jauh lebih cepat.' },
  { name: 'Server Komputasi', spec: 'Out-of-order multi-core (mis. BOOM)', note: 'Implementasi rumit di dalam, kontrak ISA tetap sama.' },
];

/**
 * Memasang stage S1 (Kontrak ISA dan berbagai implementasi perangkat keras) untuk M05 S1.
 * @param {HTMLElement} el - Kontainer stage S1.
 * @returns {{ destroy: () => void }} API widget.
 */
export function mountS1Contract(el) {
  const scene = el.closest('.scene');
  const narrator = createNarrator(
    scene?.querySelector('[data-narrator]'),
    'Klik salah satu dari 5 pasal kontrak ISA untuk melihat janji konkret RISC-V kepada perangkat lunak.'
  );

  let selected = CLAUSES[0].id;
  const exampleBox = h('div', { class: 'callout callout--info', style: { marginBottom: 'var(--sp-3)' } });

  const clauseBtns = CLAUSES.map((c) =>
    h('button', {
      type: 'button',
      class: `btn btn--sm ${c.id === selected ? '' : 'btn--ghost'}`,
      'aria-pressed': c.id === selected ? 'true' : 'false',
      onClick: () => {
        selected = c.id;
        render();
        narrator.say(`${c.title}: ${c.example}`);
      },
    }, c.title)
  );

  function render() {
    const cur = CLAUSES.find((c) => c.id === selected) || CLAUSES[0];
    clauseBtns.forEach((btn, idx) => {
      const active = CLAUSES[idx].id === selected;
      btn.className = `btn btn--sm ${active ? '' : 'btn--ghost'}`;
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
    exampleBox.replaceChildren(
      h('div', null,
        h('div', { class: 'callout__title' }, cur.title),
        h('p', { style: { margin: 0, fontSize: 'var(--fs-sm)' } }, cur.example)
      )
    );
  }

  el.replaceChildren(
    h('div', { class: 'm05-clauses', role: 'group', 'aria-label': 'Pasal kontrak ISA' }, ...clauseBtns),
    exampleBox,
    h('div', { class: 'm05-impl-grid' },
      ...IMPLS.map((impl) =>
        h('div', { class: 'm05-card' },
          h('strong', null, impl.name),
          h('div', { style: { fontSize: 'var(--fs-xs)', color: 'var(--primary)', marginBlock: '4px' } }, impl.spec),
          h('p', { style: { margin: 0, fontSize: 'var(--fs-xs)', color: 'var(--text-muted)' } }, impl.note)
        )
      )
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
