import { h } from '../../ui/dom.js';
import { createNarrator } from '../../ui/narrator.js';

const BRANCH_OPS = [
  { id: 'beq', label: 'beq (==)', fn: (a, b) => (a | 0) === (b | 0), desc: 'Sama dengan (signed/unsigned sama)' },
  { id: 'bne', label: 'bne (!=)', fn: (a, b) => (a | 0) !== (b | 0), desc: 'Tidak sama dengan' },
  { id: 'blt', label: 'blt (< signed)', fn: (a, b) => (a | 0) < (b | 0), desc: 'Lebih kecil bertanda (two’s complement)' },
  { id: 'bge', label: 'bge (>= signed)', fn: (a, b) => (a | 0) >= (b | 0), desc: 'Lebih besar atau sama bertanda' },
  { id: 'bltu', label: 'bltu (< unsigned)', fn: (a, b) => (a >>> 0) < (b >>> 0), desc: 'Lebih kecil tak bertanda (32-bit unsigned)' },
  { id: 'bgeu', label: 'bgeu (>= unsigned)', fn: (a, b) => (a >>> 0) >= (b >>> 0), desc: 'Lebih besar atau sama tak bertanda' },
];

const PSEUDO_LIST = [
  { pseudo: 'bgt rs1, rs2, L', expand: 'blt rs2, rs1, L' },
  { pseudo: 'ble rs1, rs2, L', expand: 'bge rs2, rs1, L' },
  { pseudo: 'beqz rs1, L', expand: 'beq rs1, x0, L' },
  { pseudo: 'bnez rs1, L', expand: 'bne rs1, x0, L' },
  { pseudo: 'bltz rs1, L', expand: 'blt rs1, x0, L' },
  { pseudo: 'bgez rs1, L', expand: 'bge rs1, x0, L' },
];

/**
 * Memasang stage S2 (pembanding 6 instruksi branch + tabel pseudo-branch) untuk M10.
 * @param {HTMLElement} el - Kontainer stage S2.
 * @returns {{ destroy: () => void }} API widget.
 */
export function mountS2Branch(el) {
  const scene = el.closest('.scene');
  const narrator = createNarrator(
    scene?.querySelector('[data-narrator]'),
    'Ubah rs1 dan rs2 lalu klik salah satu instruksi branch. Perhatikan perbedaan blt (signed) dan bltu (unsigned) pada −1 vs 1.'
  );

  let currentOp = BRANCH_OPS[2]; // blt
  let showExpand = false;

  const rs1Input = h('input', {
    type: 'number',
    class: 'num-in__field',
    value: '-1',
    'aria-label': 'Nilai register rs1',
    'data-testid': 'm10-cmp-rs1',
  });
  const rs2Input = h('input', {
    type: 'number',
    class: 'num-in__field',
    value: '1',
    'aria-label': 'Nilai register rs2',
    'data-testid': 'm10-cmp-rs2',
  });

  const lampEl = h('span', { class: 'm10-lamp', 'data-testid': 'm10-cmp-taken' }, 'DIAMBIL');
  const targetRow = h('div', { class: 'm10-code-row' }, 'target:  addi a0, x0, 1   # lompat ke sini jika DIAMBIL');
  const nextRow = h('div', { class: 'm10-code-row' }, 'PC + 4:  addi a0, x0, 0   # lanjut ke sini jika TIDAK');
  const branchRow = h('div', { class: 'm10-code-row is-active' }, '0x00400000: blt rs1, rs2, target');
  const expandBody = h('tbody');
  const btns = [];

  function render() {
    const a = Number(rs1Input.value || 0) | 0;
    const b = Number(rs2Input.value || 0) | 0;
    const taken = currentOp.fn(a, b);

    lampEl.textContent = taken ? 'DIAMBIL' : 'TIDAK';
    lampEl.className = `m10-lamp ${taken ? 'is-taken' : 'is-not-taken'}`;
    branchRow.textContent = `0x00400000: ${currentOp.id} rs1 (${a}), rs2 (${b}), target`;
    targetRow.className = `m10-code-row ${taken ? 'is-taken' : 'is-skipped'}`;
    nextRow.className = `m10-code-row ${!taken ? 'is-taken' : 'is-skipped'}`;

    for (const btn of btns) {
      const act = btn.dataset.op === currentOp.id;
      btn.classList.toggle('is-active', act);
      btn.setAttribute('aria-pressed', act ? 'true' : 'false');
    }

    narrator.say(
      `${currentOp.id}: rs1 = ${a} (0x${(a >>> 0).toString(16).toUpperCase()}), rs2 = ${b} (0x${(b >>> 0).toString(16).toUpperCase()}) → ${taken ? 'DIAMBIL (PC = target)' : 'TIDAK (PC = PC + 4)'}.`,
      taken ? 'ok' : 'info'
    );
  }

  function renderPseudo() {
    expandBody.replaceChildren(
      ...PSEUDO_LIST.map((p) =>
        h('tr', null,
          h('td', null, h('code', null, p.pseudo)),
          h('td', null, showExpand ? h('code', null, p.expand) : 'Klik "Lihat ekspansi"')
        )
      )
    );
  }

  rs1Input.addEventListener('input', render);
  rs2Input.addEventListener('input', render);

  const opRow = h('div', { class: 'm10-controls' });
  for (const op of BRANCH_OPS) {
    const b = h('button', {
      type: 'button',
      class: 'btn btn--ghost btn--sm',
      'data-op': op.id,
      'data-testid': `m10-cmp-${op.id}`,
      'aria-pressed': 'false',
      onClick: () => {
        currentOp = op;
        render();
      },
    }, op.label);
    btns.push(b);
    opRow.appendChild(b);
  }

  const expandBtn = h('button', {
    type: 'button',
    class: 'btn btn--ghost btn--sm',
    onClick: () => {
      showExpand = !showExpand;
      expandBtn.textContent = showExpand ? 'Sembunyikan ekspansi' : 'Lihat ekspansi';
      renderPseudo();
    },
  }, 'Lihat ekspansi');

  el.replaceChildren(
    h('div', { class: 'm10-controls' },
      h('label', null, 'rs1: ', rs1Input),
      h('label', null, 'rs2: ', rs2Input),
      h('button', {
        type: 'button',
        class: 'btn btn--ghost btn--sm',
        onClick: () => {
          rs1Input.value = '-1';
          rs2Input.value = '1';
          render();
        },
      }, 'Preset −1 vs 1'),
      lampEl
    ),
    opRow,
    h('div', { class: 'm10-code-list' }, branchRow, nextRow, targetRow),
    h('div', { class: 'm10-panel', style: 'margin-top: var(--sp-3);' },
      h('div', { class: 'm10-controls', style: 'margin-bottom: 0; justify-content: space-between;' },
        h('strong', null, 'Tabel pseudo-branch'),
        expandBtn
      ),
      h('table', { class: 'm10-pseudo-table' },
        h('thead', null, h('tr', null, h('th', null, 'Pseudo'), h('th', null, 'Ekspansi nyata'))),
        expandBody
      )
    )
  );

  renderPseudo();
  render();

  return {
    destroy() {
      rs1Input.removeEventListener('input', render);
      rs2Input.removeEventListener('input', render);
      narrator.destroy();
      el.replaceChildren();
    },
  };
}
