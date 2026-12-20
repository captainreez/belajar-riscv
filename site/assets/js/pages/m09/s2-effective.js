import { h } from '../../ui/dom.js';
import { createNarrator } from '../../ui/narrator.js';
import { mountStepper } from '../../ui/stepper.js';
import { mountSlider } from '../../ui/controls.js';
import { toHex } from '../../core/bits.js';

const WORDS = {
  0x1000FFF0: 0x00000000,
  0x1000FFF4: 0x00000000,
  0x1000FFF8: 0x00000000,
  0x1000FFFC: 0x00000000,
  0x10010000: 0x0000002A,
  0x10010004: 0xFFFFFFFF,
  0x10010008: 0x12345678,
  0x1001000C: 0x00007F80,
  0x10010010: 0xAABBCCDD,
};

/**
 * Memasang stage S2 (Animasi 4 tahap perhitungan alamat efektif base + offset) untuk M09 S2.
 * @param {HTMLElement} el - Kontainer stage S2.
 * @returns {{ destroy: () => void }} API widget.
 */
export function mountS2Effective(el) {
  const scene = el.closest('.scene');
  const narrator = createNarrator(
    scene?.querySelector('[data-narrator]'),
    'Ubah offset dan jalankan stepper untuk mengikuti 4 tahap eksekusi lw t0, offset(s0).'
  );

  const base = 0x10010000;
  let offset = 8;
  let step = 4;

  const sliderHost = h('div');
  const stepperHost = h('div');
  const stageBox = h('div', { class: 'm09-panel' });

  const sliderApi = mountSlider(sliderHost, {
    label: 'Offset bertanda (kelipatan 4 byte)',
    min: -16, max: 16, step: 4, value: offset,
    formatValue: (v) => `${v} byte`,
    onChange: (v) => { offset = v; render(); },
  });

  function render() {
    const eff = (base + offset) >>> 0;
    const val = WORDS[eff] ?? 0;
    const stages = [
      `1. Baca register basis s0 = ${toHex(base, 8)}`,
      `2. ALU hitung alamat efektif = ${toHex(base, 8)} + (${offset}) = ${toHex(eff, 8)}`,
      `3. Baca 4 byte dari memori [${toHex(eff, 8)}..${toHex((eff + 3) >>> 0, 8)}] (little-endian)`,
      `4. Tulis hasil ${toHex(val, 8)} ke register tujuan t0`,
    ];
    stageBox.replaceChildren(
      h('strong', { class: 'mono' }, `lw t0, ${offset}(s0)`),
      ...stages.map((txt, idx) =>
        h('div', {
          class: 'mono',
          style: {
            fontSize: 'var(--fs-xs)',
            padding: '4px 8px',
            borderRadius: 'var(--r-sm)',
            background: step === idx + 1 ? 'var(--f-imm)' : 'transparent',
            color: step === idx + 1 ? 'var(--field-text)' : 'var(--text)',
            fontWeight: step === idx + 1 ? 700 : 400,
          },
        }, txt)
      )
    );
  }

  const stepperApi = mountStepper(stepperHost, {
    total: 5,
    autoplayMs: 550,
    label: (i) => `Tahap load: ${i}/4`,
    onStep: (i) => {
      step = i;
      render();
      const eff = (base + offset) >>> 0;
      const val = WORDS[eff] ?? 0;
      if (i === 4) narrator.say(`Selesai: t0 ← M4[${toHex(eff, 8)}] = ${toHex(val, 8)}.`, 'ok');
    },
  });
  stepperApi.goto(4);

  el.replaceChildren(sliderHost, stageBox, h('div', { style: { marginTop: 'var(--sp-2)' } }, stepperHost));
  render();

  return {
    destroy() {
      sliderApi.destroy();
      stepperApi.destroy();
      narrator.destroy();
      el.replaceChildren();
    },
  };
}
