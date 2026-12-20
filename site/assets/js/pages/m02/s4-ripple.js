import { h } from '../../ui/dom.js';
import { createNarrator } from '../../ui/narrator.js';
import { mountBitRow } from '../../ui/bitrow.js';
import { mountStepper } from '../../ui/stepper.js';
import { mountSegmented } from '../../ui/controls.js';
import { isReducedMotion } from '../../app/settings.js';
import { rippleAdd } from '../../core/logic.js';
import { toHex } from '../../core/bits.js';

/**
 * Memasang stage S4 (Ripple-Carry Adder 8-bit & perbandingan delay 4/8/16/32 bit) untuk M02 S4.
 * @param {HTMLElement} el - Kontainer stage S4.
 * @returns {{ destroy: () => void }} API widget.
 */
export function mountS4Ripple(el) {
  const scene = el.closest('.scene');
  const narrator = createNarrator(
    scene?.querySelector('[data-narrator]'),
    'Pilih preset 0x0F + 0x01 lalu tekan "Jalankan" untuk melihat carry merambat dari bit 0 ke bit 7.'
  );

  let a = 0x0F;
  let b = 0x01;
  let stepIdx = 0; // 0 = belum mulai, 1..8 = FA0..FA7 selesai
  let adderWidth = 8;

  const hostA = h('div');
  const hostB = h('div');
  const boxesHost = h('div', { class: 'm02-rca-boxes' });
  const sumOut = h('strong', { class: 'mono', 'data-testid': 'm02-rca-sum' }, '0x00');
  const delayLabel = h('span', { class: 'mono' }, 'delay: 0 / 8 satuan');
  const widthHost = h('div');
  const barsHost = h('div', { class: 'm02-delay-bars' });
  const stepperHost = h('div');

  const bitA = mountBitRow(hostA, {
    width: 8, value: a, editable: true, showIndex: true, groupBy: 4, ariaLabel: 'Input A 8-bit',
    onChange: (v) => { a = v; stepperApi.reset(); render(); },
  });
  const bitB = mountBitRow(hostB, {
    width: 8, value: b, editable: true, showIndex: true, groupBy: 4, ariaLabel: 'Input B 8-bit',
    onChange: (v) => { b = v; stepperApi.reset(); render(); },
  });

  function compute() {
    const aBits = Array.from({ length: 8 }, (_, i) => (a >>> i) & 1);
    const bBits = Array.from({ length: 8 }, (_, i) => (b >>> i) & 1);
    return rippleAdd(aBits, bBits, 0);
  }

  function render() {
    const res = compute();
    let partialSum = 0;
    const boxes = [];
    for (let bit = 7; bit >= 0; bit--) {
      const done = bit < stepIdx;
      const computing = stepIdx < 9 && bit === stepIdx - 1;
      if (done) partialSum |= (res.sumBits[bit] << bit);
      const cin = res.carries[bit];
      const cout = res.carries[bit + 1];
      const hasCarryOut = done && cout === 1 && bit < 7;
      boxes.push(
        h('div', { class: `m02-fa-box ${computing ? 'is-computing' : done ? 'is-done' : ''}` },
          h('div', null, `FA${bit}${bit < 7 ? ' ←' : ''}`),
          h('div', { style: { fontSize: 'var(--fs-xs)', color: computing ? 'inherit' : 'var(--text-muted)' } }, `Cin:${done || computing ? cin : '?'}`),
          h('div', null, `S=${done ? res.sumBits[bit] : '?'}`),
          h('div', { style: { fontSize: 'var(--fs-xs)', fontWeight: hasCarryOut ? 700 : 400 } }, `Co=${done ? cout : '?'}`)
        )
      );
    }
    boxesHost.replaceChildren(...boxes);
    sumOut.textContent = toHex(partialSum, 2);
    const completedBits = Math.min(8, stepIdx);
    delayLabel.textContent = `delay: ${completedBits} / 8 satuan`;

    barsHost.replaceChildren(
      ...[4, 8, 16, 32].map((w) =>
        h('div', { class: 'm02-delay-row' },
          h('span', { style: { fontWeight: w === adderWidth ? 700 : 400 } }, `${w} bit`),
          h('div', { style: { background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--r-sm)' } },
            h('div', { class: 'm02-delay-fill', style: { width: `${(w / 32) * 100}%`, opacity: w === adderWidth ? 1 : 0.45 } })
          ),
          h('span', null, `${w}× FA`)
        )
      )
    );
  }

  const stepperApi = mountStepper(stepperHost, {
    total: 10,
    autoplayMs: 180,
    label: (i) => `Tahap FA ${Math.min(8, i)}/8`,
    onStep: (i) => {
      stepIdx = i;
      render();
      const res = compute();
      if (i >= 1 && i <= 8) {
        const bit = i - 1;
        narrator.say(
          bit > 0
            ? `Bit ${bit} menunggu carry dari bit ${bit - 1} (Cin=${res.carries[bit]}): Sum=${res.sumBits[bit]}, Cout=${res.carries[bit + 1]}.`
            : `Bit 0 dihitung pertama: Sum=${res.sumBits[0]}, Cout=${res.carries[1]}.`
        );
      } else if (i === 9) {
        const sumByte = res.sumBits.reduce((acc, bVal, idx) => acc | (bVal << idx), 0);
        narrator.say(`Selesai: 8 full adder selesai berantai → Sum = ${toHex(sumByte, 2)}, Cout akhir = ${res.carries[8]}.`, 'ok');
      }
    },
  });

  const widthSeg = mountSegmented(widthHost, {
    ariaLabel: 'Lebar adder untuk grafik delay',
    value: '8',
    options: [
      { value: '4', label: '4 bit' },
      { value: '8', label: '8 bit' },
      { value: '16', label: '16 bit' },
      { value: '32', label: '32 bit' },
    ],
    onChange: (v) => {
      adderWidth = Number(v);
      render();
      narrator.say(`Lebar ${adderWidth} bit butuh ${adderWidth}× delay satu full adder secara berantai.`);
    },
  });

  const loadPreset = (pa, pb, msg) => {
    a = pa; b = pb;
    bitA.set(a); bitB.set(b);
    stepperApi.reset();
    render();
    narrator.say(msg);
  };

  el.replaceChildren(
    h('div', { class: 'm02-controls' },
      h('button', { type: 'button', class: 'btn btn--ghost btn--sm', 'data-testid': 'm02-rca-preset-0F01', onClick: () => loadPreset(0x0F, 0x01, 'Preset 0x0F + 0x01 dimuat: perhatikan carry merambat jauh.') }, '0x0F + 0x01'),
      h('button', { type: 'button', class: 'btn btn--ghost btn--sm', onClick: () => loadPreset(0x55, 0xAA, 'Preset 0x55 + 0xAA dimuat: tanpa rambatan carry.') }, '0x55 + 0xAA'),
      h('button', { type: 'button', class: 'btn btn--ghost btn--sm', onClick: () => loadPreset(0xFF, 0x01, 'Preset 0xFF + 0x01 dimuat: carry merambat ke seluruh 8 bit.') }, '0xFF + 0x01'),
      h('button', {
        type: 'button', class: 'btn btn--sm', 'data-testid': 'm02-rca-run',
        onClick: () => {
          if (isReducedMotion()) stepperApi.goto(9);
          else {
            stepperApi.reset();
            stepperApi.play();
          }
        },
      }, 'Jalankan'),
      h('button', {
        type: 'button', class: 'btn btn--ghost btn--sm',
        onClick: () => loadPreset(0x0F, 0x01, 'Diatur ulang ke 0x0F + 0x01.'),
      }, 'Reset')
    ),
    h('div', { style: { display: 'flex', flexDirection: 'column', gap: 'var(--sp-2)' } },
      h('div', null, h('span', { class: 'mono', style: { fontSize: 'var(--fs-xs)' } }, 'A (8 bit)'), hostA),
      h('div', null, h('span', { class: 'mono', style: { fontSize: 'var(--fs-xs)' } }, 'B (8 bit)'), hostB)
    ),
    boxesHost,
    h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: 'var(--sp-3)', alignItems: 'center', marginBottom: 'var(--sp-3)' } },
      h('span', { class: 'reg' }, h('span', null, 'Sum'), sumOut),
      delayLabel
    ),
    stepperHost,
    h('div', { style: { marginTop: 'var(--sp-3)' } }, widthHost, barsHost),
    h('div', { class: 'callout callout--real', style: { marginTop: 'var(--sp-3)' } },
      h('div', null,
        h('div', { class: 'callout__title' }, 'Di dunia nyata'),
        h('p', { style: { margin: 0, fontSize: 'var(--fs-sm)' } }, 'Prosesor modern memakai adder cepat (seperti carry-lookahead) untuk memotong rantai tunggu carry pada 32/64 bit.')
      )
    )
  );
  render();

  return {
    destroy() {
      bitA.destroy();
      bitB.destroy();
      stepperApi.destroy();
      widthSeg.destroy();
      narrator.destroy();
      el.replaceChildren();
    },
  };
}
