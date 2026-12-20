import { h } from '../../ui/dom.js';
import { createNarrator } from '../../ui/narrator.js';

/**
 * Memasang stage S6 (Perbandingan arsitektur dengan flag vs RISC-V tanpa flag) untuk M04 S6.
 * @param {HTMLElement} el - Kontainer stage S6.
 * @returns {{ destroy: () => void }} API widget.
 */
export function mountS6NoFlags(el) {
  const scene = el.closest('.scene');
  const narrator = createNarrator(
    scene?.querySelector('[data-narrator]'),
    'Klik tombol uji kasus untuk membandingkan gaya register flag dengan gaya RISC-V.'
  );

  let scenario = 'lt';
  const flagLamps = h('div', { class: 'm04-controls' });
  const riscvBadge = h('div', { class: 'mono', style: { fontSize: 'var(--fs-sm)' } });

  const btnLt = h('button', {
    type: 'button',
    class: 'btn btn--sm',
    'aria-pressed': 'true',
    onClick: () => {
      scenario = 'lt';
      render();
      narrator.say('Di RISC-V, blt membandingkan a0 < a1 secara langsung dalam 1 instruksi tanpa menyimpan register flag.');
    },
  }, 'Uji a0 = −3, a1 = 5');

  const btnEq = h('button', {
    type: 'button',
    class: 'btn btn--ghost btn--sm',
    'aria-pressed': 'false',
    onClick: () => {
      scenario = 'eq';
      render();
      narrator.say('Saat a0 = 12 dan a1 = 12, blt tidak melompat karena 12 < 12 salah.');
    },
  }, 'Uji a0 = 12, a1 = 12');

  function render() {
    btnLt.className = `btn btn--sm ${scenario === 'lt' ? '' : 'btn--ghost'}`;
    btnLt.setAttribute('aria-pressed', scenario === 'lt' ? 'true' : 'false');
    btnEq.className = `btn btn--sm ${scenario === 'eq' ? '' : 'btn--ghost'}`;
    btnEq.setAttribute('aria-pressed', scenario === 'eq' ? 'true' : 'false');

    const scenarios = {
      lt: { a: -3, b: 5, z: 0, n: 1, c: 1, v: 0, taken: true, instr: 'blt a0, a1, L' },
      eq: { a: 12, b: 12, z: 1, n: 0, c: 1, v: 0, taken: false, instr: 'blt a0, a1, L' },
    };
    const s = scenarios[scenario];

    flagLamps.replaceChildren(
      ...[
        ['Z (Zero)', s.z],
        ['N (Neg)', s.n],
        ['C (Carry)', s.c],
        ['V (Ovf)', s.v],
      ].map(([label, on]) =>
        h('span', { class: 'reg', style: on ? { borderColor: 'var(--warning)' } : undefined },
          h('span', null, label),
          h('strong', null, String(on))
        )
      )
    );
    riscvBadge.textContent = `a0 = ${s.a}, a1 = ${s.b} → ${s.instr} → ${s.taken ? 'Lompat ke L!' : 'Lanjut ke PC+4'}`;
  }

  el.replaceChildren(
    h('div', { class: 'm04-controls', role: 'group', 'aria-label': 'Pilih kasus uji percabangan' }, btnLt, btnEq),
    h('div', { class: 'm04-two-col' },
      h('div', { class: 'm04-panel' },
        h('h3', null, 'Gaya dengan flag: cmp → flags → jl'),
        h('p', { style: { margin: 0, fontSize: 'var(--fs-sm)' } }, 'Menyimpan keadaan tersembunyi pada lampu flag (Z, N, C, V) di antara dua instruksi.'),
        flagLamps
      ),
      h('div', { class: 'm04-panel' },
        h('h3', null, 'RISC-V: blt a0, a1, L (tanpa flag)'),
        h('p', { style: { margin: 0, fontSize: 'var(--fs-sm)' } }, 'Membandingkan dua register langsung atau memakai slt/sltu untuk menghasilkan 0/1 ke register tujuan.'),
        riscvBadge
      )
    ),
    h('div', { class: 'callout callout--info' },
      h('div', null,
        h('div', { class: 'callout__title' }, 'Mengapa penting untuk Pipeline (M15)?'),
        h('p', { style: { margin: 0, fontSize: 'var(--fs-sm)' } }, 'Lebih sedikit keadaan tersembunyi → lebih mudah dibuat pipeline (M15) karena instruksi tidak berebut satu register flag.')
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
