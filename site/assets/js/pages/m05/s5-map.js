import { h } from '../../ui/dom.js';
import { createNarrator } from '../../ui/narrator.js';
import { INSTRUCTIONS } from '../../core/isa.js';

const FILTERS = [
  { id: 'all', label: 'Semua' },
  { id: 'alu', label: 'Aritmetika & Logika' },
  { id: 'shift', label: 'Shift' },
  { id: 'load', label: 'Load' },
  { id: 'store', label: 'Store' },
  { id: 'branch', label: 'Branch' },
  { id: 'jump', label: 'Jump' },
  { id: 'upper', label: 'Upper' },
  { id: 'system', label: 'Sistem' },
  { id: 'muldiv', label: 'Ekstensi M' },
];

/**
 * Memasang stage S5 (Peta interaktif 48 instruksi RV32IM dari isa.js) untuk M05 S5.
 * @param {HTMLElement} el - Kontainer stage S5.
 * @returns {{ destroy: () => void }} API widget.
 */
export function mountS5Map(el) {
  const scene = el.closest('.scene');
  const narrator = createNarrator(
    scene?.querySelector('[data-narrator]'),
    'Klik salah satu dari 48 ubin instruksi untuk membaca sintaks, format, dan artinya.'
  );

  let filter = 'all';
  let selectedMnemonic = INSTRUCTIONS[0].mnemonic;

  const tilesHost = h('div', { class: 'm05-tiles-grid' });
  const detailBox = h('div', { class: 'm05-card' });

  const filterBtns = FILTERS.map((f) => {
    const count = f.id === 'all' ? INSTRUCTIONS.length : INSTRUCTIONS.filter((i) => i.category === f.id).length;
    return h('button', {
      type: 'button',
      class: `btn btn--sm ${f.id === filter ? '' : 'btn--ghost'}`,
      'aria-pressed': f.id === filter ? 'true' : 'false',
      onClick: () => {
        filter = f.id;
        render();
        narrator.say(`Menampilkan ${count} instruksi kategori ${f.label}.`);
      },
    }, `${f.label} (${count})`);
  });

  const tileMap = new Map();
  const allTiles = INSTRUCTIONS.map((inst) => {
    const btn = h('button', {
      type: 'button',
      class: 'm05-tile',
      'data-testid': `m05-tile-${inst.mnemonic}`,
      onClick: () => {
        selectedMnemonic = inst.mnemonic;
        updateDetail();
        narrator.say(`${inst.mnemonic} (${inst.fmt}-type, ekstensi ${inst.ext}): ${inst.desc}`);
      },
    },
      h('strong', null, inst.mnemonic),
      h('span', { class: 'm05-tile__cat' }, `${inst.fmt} · ${inst.category}`)
    );
    tileMap.set(inst.mnemonic, { btn, inst });
    return { btn, inst };
  });

  function updateDetail() {
    const cur = INSTRUCTIONS.find((i) => i.mnemonic === selectedMnemonic) || INSTRUCTIONS[0];
    for (const { btn, inst } of allTiles) {
      btn.classList.toggle('is-selected', inst.mnemonic === cur.mnemonic);
    }
    detailBox.replaceChildren(
      h('div', { style: { display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 'var(--sp-2)', alignItems: 'center' } },
        h('strong', { class: 'mono', style: { fontSize: 'var(--fs-md)' } }, `${cur.mnemonic} — Format ${cur.fmt} (${cur.ext})`),
        h('span', { class: 'mono', style: { fontSize: 'var(--fs-xs)', color: 'var(--text-muted)' } }, `Kategori: ${cur.category}`)
      ),
      h('div', { class: 'mono', style: { fontSize: 'var(--fs-sm)', marginTop: '6px' } }, `Sintaks: ${cur.syntax}`),
      h('div', { class: 'mono', style: { fontSize: 'var(--fs-xs)', color: 'var(--primary)', marginTop: '2px' } }, `Semantik: ${cur.semantics}`),
      h('p', { style: { margin: '6px 0 0', fontSize: 'var(--fs-sm)', color: 'var(--text-muted)' } }, cur.desc)
    );
  }

  function render() {
    filterBtns.forEach((b, idx) => {
      const active = FILTERS[idx].id === filter;
      b.className = `btn btn--sm ${active ? '' : 'btn--ghost'}`;
      b.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
    for (const { btn, inst } of allTiles) {
      btn.hidden = filter !== 'all' && inst.category !== filter;
    }
    updateDetail();
  }

  tilesHost.replaceChildren(...allTiles.map((t) => t.btn));
  el.replaceChildren(
    h('div', { class: 'm05-controls', role: 'group', 'aria-label': 'Filter kategori instruksi' }, ...filterBtns),
    tilesHost,
    detailBox
  );
  render();

  return {
    destroy() {
      narrator.destroy();
      el.replaceChildren();
    },
  };
}
