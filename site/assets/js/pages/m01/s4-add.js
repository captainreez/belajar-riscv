import { h } from '../../ui/dom.js';
import { createNarrator } from '../../ui/narrator.js';
import { mountBitRow } from '../../ui/bitrow.js';
import { addWithFlags, signExtend, toHex } from '../../core/bits.js';
import { isReducedMotion } from '../../app/settings.js';

const PRESETS = [
  { id: '0x7F', label: '0x7F + 0x01', a: 0x7F, b: 0x01 },
  { id: '0xFF', label: '0xFF + 0x01', a: 0xFF, b: 0x01 },
  { id: '0x80', label: '0x80 + 0x80', a: 0x80, b: 0x80 },
  { id: '0x50', label: '0x50 + 0x50', a: 0x50, b: 0x50 },
  { id: '0x30', label: '0x30 + 0x20', a: 0x30, b: 0x20 },
  { id: '0xF0', label: '0xF0 + 0xF0', a: 0xF0, b: 0xF0 },
  { id: '0x80-7F', label: '0x80 + 0x7F', a: 0x80, b: 0x7F },
];

/**
 * Memasang stage S4 (penjumlahan bersusun 8-bit, carry, overflow, dan dua tafsiran).
 * @param {HTMLElement} el - Kontainer stage S4.
 * @returns {{ destroy: () => void }} API widget.
 */
export function mountS4Add(el) {
  const scene = el.closest('.scene');
  const narrator = createNarrator(
    scene?.querySelector('[data-narrator]'),
    'Pilih contoh atau ubah bit A dan B, lalu tekan "Jumlahkan".'
  );

  let a = 0x7F;
  let b = 0x01;
  let animCols = 0; // 0 = belum dihitung, 1..8 = jumlah kolom kanan->kiri yang sudah selesai
  let timer = null;

  const hostA = h('div');
  const hostB = h('div');
  const carryRowHost = h('div', { class: 'm01-add-groups' });
  const sumRowHost = h('div', { class: 'm01-add-groups' });
  const flagC = h('span', { class: 'm01-flag', 'data-testid': 'm01-flag-c', 'data-on': '0' }, 'C = ?');
  const flagV = h('span', { class: 'm01-flag', 'data-testid': 'm01-flag-v', 'data-on': '0' }, 'V = ?');
  const flagZ = h('span', { class: 'm01-flag', 'data-on': '0' }, 'Z = ?');
  const flagN = h('span', { class: 'm01-flag', 'data-on': '0' }, 'N = ?');
  const panelsHost = h('div', { class: 'm01-twos-wrap', style: { marginTop: 'var(--sp-3)' } });

  function stopAnim() {
    if (timer) {
      window.clearInterval(timer);
      timer = null;
    }
  }

  const bitA = mountBitRow(hostA, {
    width: 8, value: a, editable: true, showIndex: true, groupBy: 4, ariaLabel: 'Bit operan A 8-bit',
    onChange: (v) => { stopAnim(); a = v; animCols = 0; renderGrid(); },
  });
  const bitB = mountBitRow(hostB, {
    width: 8, value: b, editable: true, showIndex: true, groupBy: 4, ariaLabel: 'Bit operan B 8-bit',
    onChange: (v) => { stopAnim(); b = v; animCols = 0; renderGrid(); },
  });

  function renderBitGroups(container, bitsMSBtoLSB, activeMask) {
    const hiGroup = h('div', { class: 'm01-add-group' },
      bitsMSBtoLSB.slice(0, 4).map((txt, idx) =>
        h('span', { class: `m01-add-cell ${activeMask[idx] ? 'is-active' : ''}` }, txt)
      )
    );
    const loGroup = h('div', { class: 'm01-add-group' },
      bitsMSBtoLSB.slice(4, 8).map((txt, idx) =>
        h('span', { class: `m01-add-cell ${activeMask[4 + idx] ? 'is-active' : ''}` }, txt)
      )
    );
    container.replaceChildren(hiGroup, loGroup);
  }

  function renderGrid() {
    const res = addWithFlags(a, b, 8);
    const carries = new Array(9).fill(0);
    for (let i = 0; i < 8; i++) {
      const s = ((a >>> i) & 1) + ((b >>> i) & 1) + carries[i];
      carries[i + 1] = s >= 2 ? 1 : 0;
    }

    const done = animCols === 8;
    const carryTexts = [];
    const carryMask = [];
    const sumTexts = [];
    const sumMask = [];
    for (let bit = 7; bit >= 0; bit--) {
      const colDone = bit < animCols;
      carryTexts.push(colDone ? String(carries[bit + 1]) : '·');
      carryMask.push(colDone && carries[bit + 1] === 1);
      const rBit = (res.result >>> bit) & 1;
      sumTexts.push(colDone ? String(rBit) : '?');
      sumMask.push(colDone && rBit === 1);
    }

    renderBitGroups(carryRowHost, carryTexts, carryMask);
    carryRowHost.prepend(
      h('span', { class: 'mono', style: { fontSize: 'var(--fs-xs)', minWidth: '54px', color: 'var(--text-muted)' } }, 'Carry:')
    );
    renderBitGroups(sumRowHost, sumTexts, sumMask);
    sumRowHost.prepend(
      h('span', { class: 'mono', style: { fontSize: 'var(--fs-xs)', minWidth: '54px', color: 'var(--text-muted)' } }, 'Hasil:')
    );

    flagC.setAttribute('data-on', done && res.carry ? '1' : '0');
    flagC.textContent = `C = ${done ? res.carry : '?'}`;
    flagV.setAttribute('data-on', done && res.overflow ? '1' : '0');
    flagV.textContent = `V = ${done ? res.overflow : '?'}`;
    flagZ.setAttribute('data-on', done && res.zero ? '1' : '0');
    flagZ.textContent = `Z = ${done ? res.zero : '?'}`;
    flagN.setAttribute('data-on', done && res.negative ? '1' : '0');
    flagN.textContent = `N = ${done ? res.negative : '?'}`;

    const sa = signExtend(a, 8);
    const sb = signExtend(b, 8);
    const sr = signExtend(res.result, 8);
    const uSum = a + b;
    const sSum = sa + sb;

    panelsHost.replaceChildren(
      h('div', { class: 'm01-panel' },
        h('strong', null, 'Tafsiran Unsigned'),
        h('div', { class: 'mono', style: { fontSize: 'var(--fs-sm)', marginTop: '4px' } },
          `${a} + ${b} = ${done ? `${res.result} (asli ${uSum})` : '?'}`
        ),
        h('div', { style: { fontSize: 'var(--fs-xs)', color: res.carry && done ? 'var(--warning)' : 'var(--text-muted)' } },
          done ? (res.carry ? 'Carry = 1 → hasil melebihi 255!' : 'Carry = 0 → hasil pas di 8 bit.') : 'Tekan Jumlahkan'
        )
      ),
      h('div', { class: 'm01-panel' },
        h('strong', null, 'Tafsiran Signed'),
        h('div', { class: 'mono', style: { fontSize: 'var(--fs-sm)', marginTop: '4px' } },
          `${sa} + ${sb} = ${done ? `${sr} (asli ${sSum})` : '?'}`
        ),
        h('div', { style: { fontSize: 'var(--fs-xs)', color: res.overflow && done ? 'var(--danger)' : 'var(--text-muted)' } },
          done ? (res.overflow ? 'Overflow = 1 → tanda hasil salah!' : 'Overflow = 0 → hasil signed tepat.') : 'Tekan Jumlahkan'
        )
      )
    );

    if (done) {
      narrator.say(
        `${toHex(a, 2)} + ${toHex(b, 2)} = ${toHex(res.result, 2)}. Unsigned: ${a}+${b}=${res.result} (C=${res.carry}). Signed: ${sa}+${sb}=${sr} (V=${res.overflow}).`,
        res.overflow ? 'warn' : 'ok'
      );
    }
  }

  function runAdd() {
    stopAnim();
    if (isReducedMotion()) {
      animCols = 8;
      renderGrid();
      return;
    }
    animCols = 0;
    renderGrid();
    timer = window.setInterval(() => {
      animCols += 1;
      renderGrid();
      if (animCols >= 8) stopAnim();
    }, 40);
  }

  el.replaceChildren(
    h('div', { class: 'm01-controls' },
      PRESETS.map((p) =>
        h('button', {
          type: 'button',
          class: 'btn btn--ghost btn--sm',
          'data-testid': `m01-add-preset-${p.id}`,
          onClick: () => {
            stopAnim();
            a = p.a; b = p.b; animCols = 0;
            bitA.set(a); bitB.set(b);
            renderGrid();
            narrator.say(`Preset ${p.label} dimuat. Klik "Jumlahkan" untuk melihat rambatan carry serta flag C dan V.`);
          },
        }, p.label)
      ),
      h('button', {
        type: 'button',
        class: 'btn btn--sm',
        'data-testid': 'm01-add-run',
        onClick: runAdd,
      }, 'Jumlahkan'),
      h('button', {
        type: 'button',
        class: 'btn btn--ghost btn--sm',
        onClick: () => {
          stopAnim();
          a = 0x7F; b = 0x01; animCols = 0;
          bitA.set(a); bitB.set(b); renderGrid(); narrator.clear();
        },
      }, 'Reset')
    ),
    h('div', { style: { display: 'flex', flexDirection: 'column', gap: 'var(--sp-2)' } },
      carryRowHost,
      h('div', null, h('span', { class: 'mono', style: { fontSize: 'var(--fs-xs)' } }, 'Operan A'), hostA),
      h('div', null, h('span', { class: 'mono', style: { fontSize: 'var(--fs-xs)' } }, 'Operan B'), hostB),
      sumRowHost
    ),
    h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: 'var(--sp-2)', marginTop: 'var(--sp-2)' } }, flagC, flagV, flagZ, flagN),
    panelsHost,
    h('div', { class: 'callout callout--real', style: { marginTop: 'var(--sp-3)' } },
      h('div', null,
        h('div', { class: 'callout__title' }, 'Di dunia nyata'),
        h('p', { style: { margin: 0, fontSize: 'var(--fs-sm)' } }, 'RISC-V sengaja tidak menyimpan register flag Carry atau Overflow; perbandingan dilakukan langsung saat branch atau instruksi slt (dibahas di M04).')
      )
    )
  );
  renderGrid();

  return {
    destroy() {
      stopAnim();
      bitA.destroy();
      bitB.destroy();
      narrator.destroy();
      el.replaceChildren();
    },
  };
}
