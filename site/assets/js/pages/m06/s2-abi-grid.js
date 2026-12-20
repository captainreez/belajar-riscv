import { h } from '../../ui/dom.js';
import { createNarrator } from '../../ui/narrator.js';
import { mountRegisterView } from '../../ui/register-view.js';
import { REGISTERS } from '../../core/isa.js';

const FILTERS = [
  { id: 'all', label: 'Semua (32)' },
  { id: 'arg', label: 'Argumen (a0–a7)' },
  { id: 'temp', label: 'Temporer (t0–t6)' },
  { id: 'saved', label: 'Tersimpan (s0–s11)' },
];

/**
 * Memasang stage S2 (Grid 32 register dengan toggle x-nomor/ABI dan filter peran) untuk M06 S2.
 * @param {HTMLElement} el - Kontainer stage S2.
 * @returns {{ destroy: () => void }} API widget.
 */
export function mountS2AbiGrid(el) {
  const scene = el.closest('.scene');
  const narrator = createNarrator(
    scene?.querySelector('[data-narrator]'),
    'Klik atau fokus salah satu dari 32 register untuk melihat nama ABI, peran, dan aturan penyimpanannya.'
  );

  let abi = false;
  let filter = 'all';

  const gridHost = h('div');
  const detailBox = h('div', { class: 'm06-panel', style: { marginTop: 'var(--sp-3)' } });

  const btnAbi = h('button', {
    type: 'button',
    class: 'btn btn--sm btn--ghost',
    'aria-pressed': 'false',
    'data-testid': 'm06-toggle-abi',
    onClick: () => {
      abi = !abi;
      btnAbi.className = `btn btn--sm ${abi ? '' : 'btn--ghost'}`;
      btnAbi.setAttribute('aria-pressed', abi ? 'true' : 'false');
      btnAbi.textContent = abi ? 'Mode Tampilan: ABI' : 'Mode Tampilan: x-nomor';
      regApi.setOptions({ abi });
      narrator.say(abi ? 'Menampilkan nama ABI (zero, ra, sp, a0, t0, s0...).' : 'Menampilkan nomor arsitektural (x0–x31).');
    },
  }, 'Mode Tampilan: x-nomor');

  const filterBtns = FILTERS.map((f) =>
    h('button', {
      type: 'button',
      class: `btn btn--sm ${f.id === filter ? '' : 'btn--ghost'}`,
      'aria-pressed': f.id === filter ? 'true' : 'false',
      onClick: () => {
        filter = f.id;
        filterBtns.forEach((b, idx) => {
          const act = FILTERS[idx].id === filter;
          b.className = `btn btn--sm ${act ? '' : 'btn--ghost'}`;
          b.setAttribute('aria-pressed', act ? 'true' : 'false');
        });
        regApi.setOptions({ filter });
      },
    }, f.label)
  );

  function showReg(reg) {
    const saverLabel = reg.saver === 'caller'
      ? 'Caller-saved (disimpan pemanggil)'
      : reg.saver === 'callee'
        ? 'Callee-saved (disimpan fungsi terpanggil)'
        : 'Khusus (tidak ikut aturan caller/callee)';
    detailBox.replaceChildren(
      h('strong', { class: 'mono' }, `x${reg.num} · ABI: ${reg.abi}${reg.alias ? ` / ${reg.alias}` : ''}`),
      h('div', { style: { fontSize: 'var(--fs-sm)' } }, `Peran: ${reg.role}`),
      h('div', { style: { fontSize: 'var(--fs-xs)', color: 'var(--text-muted)' } }, `Aturan: ${saverLabel}`)
    );
  }

  const demoRegs = new Uint32Array(32);
  demoRegs[2] = 0x7FFFEFFC;
  demoRegs[3] = 0x10008000;

  const regApi = mountRegisterView(gridHost, {
    regs: demoRegs,
    abi,
    filter,
    testIdPrefix: 'm06-reg',
    onSelect: (reg) => {
      showReg(reg);
      narrator.say(`x${reg.num} (${reg.abi}): ${reg.role}.`);
    },
  });

  showReg(REGISTERS[10]);

  el.replaceChildren(
    h('div', { class: 'm06-controls', role: 'group', 'aria-label': 'Kontrol tampilan register' }, btnAbi, ...filterBtns),
    gridHost,
    detailBox
  );

  return {
    destroy() {
      regApi.destroy();
      narrator.destroy();
      el.replaceChildren();
    },
  };
}
