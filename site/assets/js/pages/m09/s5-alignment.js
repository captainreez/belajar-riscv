import { h } from '../../ui/dom.js';
import { createNarrator } from '../../ui/narrator.js';
import { mountSlider } from '../../ui/controls.js';
import { assemble } from '../../core/assembler.js';
import { createCPU } from '../../core/cpu.js';
import { toHex } from '../../core/bits.js';

/**
 * Memasang stage S5 (Aturan alignment dan simulasi error misaligned-load) untuk M09 S5.
 * @param {HTMLElement} el - Kontainer stage S5.
 * @returns {{ destroy: () => void }} API widget.
 */
export function mountS5Alignment(el) {
  const scene = el.closest('.scene');
  const narrator = createNarrator(
    scene?.querySelector('[data-narrator]'),
    'Geser alamat 0x10010000 + offset untuk memeriksa kelayakan alignment lb, lh, dan lw.'
  );

  let off = 0;
  const sliderHost = h('div');
  const statusRow = h('div', { class: 'm09-controls' });
  const errNote = h('div', { class: 'm09-panel', hidden: true });

  const sliderApi = mountSlider(sliderHost, {
    label: 'Offset byte dari 0x10010000',
    min: 0, max: 7, step: 1, value: off,
    formatValue: (v) => `+${v} (${toHex(0x10010000 + v, 8)})`,
    onChange: (v) => { off = v; render(); },
  });

  function render() {
    const addr = (0x10010000 + off) >>> 0;
    const lwOk = (addr % 4) === 0;
    const lhOk = (addr % 2) === 0;
    statusRow.replaceChildren(
      h('span', { class: 'reg' }, `Alamat: ${toHex(addr, 8)}`),
      h('span', { class: 'reg', style: { borderColor: lwOk ? 'var(--success)' : 'var(--danger)' } }, `lw/sw (÷4): ${lwOk ? '✔ Rata' : '✘ Tak rata'}`),
      h('span', { class: 'reg', style: { borderColor: lhOk ? 'var(--success)' : 'var(--danger)' } }, `lh/sh (÷2): ${lhOk ? '✔ Rata' : '✘ Tak rata'}`),
      h('span', { class: 'reg', style: { borderColor: 'var(--success)' } }, 'lb/sb (÷1): ✔ Selalu rata')
    );
  }

  el.replaceChildren(
    sliderHost,
    statusRow,
    h('div', { class: 'm09-controls' },
      h('button', {
        type: 'button',
        class: 'btn btn--ghost btn--sm',
        onClick: () => {
          off = 2;
          sliderApi.set(2);
          render();
          const prog = assemble('.data\n.word 0x12345678\n.text\nla s0, 0x10010000\nlw t0, 2(s0)');
          const cpu = createCPU({ program: prog });
          let errCode = '';
          for (let i = 0; i < 6; i++) {
            const r = cpu.step();
            if (r.error) { errCode = r.error.code; break; }
          }
          errNote.hidden = false;
          errNote.replaceChildren(
            h('strong', { style: { color: 'var(--danger)' } }, `Error simulator: ${errCode || 'misaligned-load'}`),
            h('p', { style: { margin: 0, fontSize: 'var(--fs-xs)', color: 'var(--text-muted)' } },
              'Spesifikasi RISC-V mengizinkan hardware menangani akses tak rata (kadang lambat atau via trap); simulator ini menolaknya agar kamu terbiasa menjaga alignment.'
            )
          );
          narrator.say(`Percobaan lw di 0x10010002 memicu ${errCode || 'misaligned-load'} karena alamat bukan kelipatan 4.`, 'warn');
        },
      }, 'Coba lw di alamat tak rata (+2)')
    ),
    errNote
  );
  render();

  return {
    destroy() {
      sliderApi.destroy();
      narrator.destroy();
      el.replaceChildren();
    },
  };
}
