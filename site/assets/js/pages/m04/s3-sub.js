import { h } from '../../ui/dom.js';
import { createNarrator } from '../../ui/narrator.js';
import { mountStepper } from '../../ui/stepper.js';
import { mountBitRow } from '../../ui/bitrow.js';
import { isReducedMotion } from '../../app/settings.js';
import { toHex, toS32, toU32 } from '../../core/bits.js';

const PRESETS = [
  { label: '7 − 5', a: 7, b: 5 },
  { label: '5 − 7', a: 5, b: 7 },
  { label: '0 − 1', a: 0, b: 1 },
];

const INIT_MSG = 'Pilih preset pengurangan dan jalankan stepper untuk melihat bagaimana adder menghitung A − B = A + ~B + 1.';

/**
 * Memasang stage S3 (Pengurangan sebagai A + ~B + 1 dalam 3 tahap) untuk M04 S3.
 * @param {HTMLElement} el - Kontainer stage S3.
 * @returns {{ destroy: () => void }} API widget.
 */
export function mountS3Sub(el) {
  const scene = el.closest('.scene');
  const narrator = createNarrator(scene?.querySelector('[data-narrator]'), INIT_MSG);

  let a = 5;
  let b = 7;
  let step = 3;

  const hostA = h('div');
  const hostBInv = h('div');
  const hostRes = h('div');
  const bLabelEl = h('span', { class: 'mono', style: { fontSize: 'var(--fs-xs)' } }, '~B (dibalik)');
  const carryBadge = h('span', { class: 'reg' }, 'Carry-in = 1');
  const formulaLine = h('div', { class: 'mono', style: { fontSize: 'var(--fs-sm)', marginTop: 'var(--sp-2)' } });
  const stepperHost = h('div');

  const bitA = mountBitRow(hostA, { width: 8, value: a & 0xFF, editable: false, groupBy: 4, ariaLabel: 'Bit A (8 bit bawah)' });
  const bitBInv = mountBitRow(hostBInv, { width: 8, value: (~b) & 0xFF, editable: false, groupBy: 4, ariaLabel: 'Bit ~B (8 bit bawah)' });
  const bitRes = mountBitRow(hostRes, { width: 8, value: (a - b) & 0xFF, editable: false, groupBy: 4, ariaLabel: 'Bit hasil (8 bit bawah)' });

  function render() {
    const invB = (~b) >>> 0;
    const sum32 = toU32(a - b);
    bitA.set(a & 0xFF);
    bitBInv.set((step >= 1 ? invB : b) & 0xFF);
    bLabelEl.textContent = step >= 1 ? '~B (dibalik oleh NOT)' : 'B (sebelum dibalik)';
    carryBadge.textContent = step >= 2 ? 'Carry-in = 1 (+1)' : 'Carry-in = 0';
    bitRes.set(step >= 3 ? (sum32 & 0xFF) : 0);

    if (step === 0) {
      formulaLine.textContent = `Awal: A = ${a}, B = ${b} (belum dibalik)`;
    } else if (step === 1) {
      formulaLine.textContent = `Tahap 1: Balik semua bit B → ~B = ${toHex(invB, 8)}`;
    } else if (step === 2) {
      formulaLine.textContent = `Tahap 2: Set carry-in = 1 sehingga ~B + 1 = ${toHex(toU32(-b), 8)} (−${b})`;
    } else {
      formulaLine.textContent = `Tahap 3: A + (~B) + 1 = ${toHex(sum32, 8)} (${toS32(sum32)})`;
    }
  }

  const stepperApi = mountStepper(stepperHost, {
    total: 4,
    autoplayMs: 550,
    label: (i) => `Tahap pengurangan: ${i}/3`,
    onStep: (i) => {
      step = i;
      render();
      if (i === 1) {
        bitBInv.flash([0, 1, 2, 3, 4, 5, 6, 7]);
        narrator.say('Tahap 1: setiap bit B dibalik oleh gerbang NOT (~B).');
      } else if (i === 2) {
        narrator.say('Tahap 2: carry-in pada LSB diisi 1 (+1), membentuk two\'s complement −B.');
      } else if (i === 3) {
        narrator.say(`Tahap 3: Adder menjumlahkan A + ~B + 1 = ${toHex(toU32(a - b), 8)} (${toS32(a - b)}).`, 'ok');
      }
    },
  });
  stepperApi.goto(3);

  el.replaceChildren(
    h('div', { class: 'm04-controls' },
      ...PRESETS.map((p) =>
        h('button', {
          type: 'button',
          class: 'btn btn--ghost btn--sm',
          onClick: () => {
            a = p.a; b = p.b;
            if (isReducedMotion()) {
              stepperApi.goto(3);
              narrator.say(`Preset ${p.label}: hasil = ${toHex(toU32(a - b), 8)} (${toS32(a - b)}).`);
            } else {
              stepperApi.reset();
              stepperApi.play();
            }
          },
        }, p.label)
      ),
      h('button', {
        type: 'button',
        class: 'btn btn--ghost btn--sm',
        onClick: () => {
          a = 5; b = 7;
          stepperApi.goto(3);
          render();
          narrator.say(INIT_MSG);
        },
      }, 'Reset'),
      carryBadge
    ),
    h('div', { style: { display: 'flex', flexDirection: 'column', gap: 'var(--sp-2)' } },
      h('div', null, h('span', { class: 'mono', style: { fontSize: 'var(--fs-xs)' } }, 'A (8 bit rendah)'), hostA),
      h('div', null, bLabelEl, hostBInv),
      h('div', null, h('span', { class: 'mono', style: { fontSize: 'var(--fs-xs)' } }, 'Hasil A + ~B + 1 (8 bit rendah)'), hostRes)
    ),
    formulaLine,
    h('div', { style: { marginTop: 'var(--sp-3)' } }, stepperHost)
  );
  render();

  return {
    destroy() {
      bitA.destroy();
      bitBInv.destroy();
      bitRes.destroy();
      stepperApi.destroy();
      narrator.destroy();
      el.replaceChildren();
    },
  };
}
