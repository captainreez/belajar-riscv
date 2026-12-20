import { h } from '../../ui/dom.js';
import { createNarrator } from '../../ui/narrator.js';
import { mountSegmented, mountSlider } from '../../ui/controls.js';
import { alu } from '../../core/alu.js';
import { toHex, toS32, toU32 } from '../../core/bits.js';

const INIT_MSG = 'Pilih jenis shift dan ubah jumlah geser (B). Perhatikan bit masuk baru dan fakta bahwa hanya 5 bit bawah B dipakai.';

/**
 * Memasang stage S5 (Visualisasi geser SLL, SRL, SRA 32-bit dan masking 5-bit shamt) untuk M04 S5.
 * @param {HTMLElement} el - Kontainer stage S5.
 * @returns {{ destroy: () => void }} API widget.
 */
export function mountS5Shift(el) {
  const scene = el.closest('.scene');
  const narrator = createNarrator(scene?.querySelector('[data-narrator]'), INIT_MSG);

  let mode = 'SRL';
  let a = 0xFFFFFFF0;
  let rawB = 2;

  const segHost = h('div');
  const sliderHost = h('div');
  const inputError = h('div', { role: 'status', style: { fontSize: 'var(--fs-xs)', color: 'var(--danger)' }, hidden: true });
  const inputA = h('input', {
    type: 'text',
    class: 'input mono',
    value: '0xFFFFFFF0',
    'aria-label': 'Nilai masukan A (hex atau desimal)',
    style: { width: '160px' },
    onInput: (ev) => {
      const txt = ev.target.value.trim();
      const parsed = Number(txt);
      if (txt && Number.isFinite(parsed) && Number.isInteger(parsed)) {
        inputError.hidden = true;
        a = toU32(parsed);
        render();
      } else {
        inputError.hidden = false;
        inputError.textContent = 'Masukkan bilangan bulat valid, contoh 0xFFFFFFF0 atau -16.';
      }
    },
  });
  const inputB = h('input', {
    type: 'number',
    class: 'input mono',
    value: String(rawB),
    min: '0',
    max: '63',
    'aria-label': 'Nilai B untuk menguji 5 bit bawah jumlah geser',
    'data-testid': 'm04-shift-amount',
    style: { width: '92px' },
    onInput: (ev) => {
      const v = Math.floor(Number(ev.target.value));
      if (Number.isFinite(v) && v >= 0 && v <= 63) {
        inputError.hidden = true;
        rawB = v;
        sliderApi.set(rawB & 0x1F);
        render();
      } else {
        inputError.hidden = false;
        inputError.textContent = 'Nilai B harus antara 0 dan 63.';
      }
    },
  });

  const stripBefore = h('div', { class: 'm04-shift-strip' });
  const stripAfter = h('div', { class: 'm04-shift-strip' });
  const resBadge = h('strong', { class: 'mono', 'data-testid': 'm04-shift-result' }, '0x3FFFFFFC');
  const noteSpan = h('span', { class: 'mono', style: { fontSize: 'var(--fs-xs)', color: 'var(--text-muted)' } });

  const segApi = mountSegmented(segHost, {
    ariaLabel: 'Pilih jenis shift',
    value: mode,
    options: [
      { value: 'SLL', label: 'SLL (<<)' },
      { value: 'SRL', label: 'SRL (>>>)' },
      { value: 'SRA', label: 'SRA (>> arith)' },
    ],
    onChange: (v) => { mode = v; render(); },
  });

  const sliderApi = mountSlider(sliderHost, {
    label: 'Slider jumlah geser (0–31)',
    min: 0,
    max: 31,
    step: 1,
    value: rawB & 0x1F,
    onChange: (v) => {
      rawB = v;
      inputB.value = String(v);
      inputError.hidden = true;
      render();
    },
  });

  function renderBits(container, val, shamt, kind) {
    const groups = [];
    for (let gStart = 31; gStart >= 3; gStart -= 4) {
      const nib = [];
      for (let i = gStart; i > gStart - 4; i--) {
        const bitVal = (val >>> i) & 1;
        let cls = bitVal ? 'm04-sbit is-one' : 'm04-sbit';
        if (kind === 'after' && shamt > 0) {
          if (mode === 'SLL' && i < shamt) cls = 'm04-sbit is-zero-in';
          else if (mode === 'SRL' && i >= 32 - shamt) cls = 'm04-sbit is-zero-in';
          else if (mode === 'SRA' && i >= 32 - shamt) cls = 'm04-sbit is-sign-in';
        }
        nib.push(h('span', { class: cls, title: `bit ${i}` }, String(bitVal)));
      }
      groups.push(h('span', { class: 'm04-nibble' }, ...nib));
    }
    container.replaceChildren(...groups);
  }

  function render() {
    const shamt = rawB & 0x1F;
    const { result } = alu(mode, a, rawB);
    resBadge.textContent = toHex(result, 8);
    noteSpan.textContent = rawB > 31
      ? `B = ${rawB} → hanya 5 bit bawah dipakai (shamt = ${rawB} & 31 = ${shamt})`
      : `shamt = ${shamt} | Signed: ${toS32(result)}`;
    renderBits(stripBefore, a, shamt, 'before');
    renderBits(stripAfter, result, shamt, 'after');

    const fillDesc = mode === 'SLL'
      ? 'mengisi 0 dari kanan'
      : mode === 'SRL'
        ? 'mengisi 0 dari kiri'
        : `menyalin bit tanda (${(a >>> 31) & 1}) di kiri`;
    narrator.say(`${mode} geser ${shamt} (${fillDesc}): ${toHex(a, 8)} → ${toHex(result, 8)}.`);
  }

  el.replaceChildren(
    h('div', { class: 'm04-controls' },
      segHost,
      h('label', { style: { display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: 'var(--fs-sm)' } }, 'A:', inputA),
      h('label', { style: { display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: 'var(--fs-sm)' } }, 'B (0–63):', inputB)
    ),
    inputError,
    h('div', { class: 'm04-controls' },
      h('button', {
        type: 'button', class: 'btn btn--ghost btn--sm',
        onClick: () => {
          mode = 'SRA'; a = 0xFFFFFFF0; rawB = 2; inputError.hidden = true;
          segApi.set('SRA'); inputA.value = '0xFFFFFFF0'; inputB.value = '2'; sliderApi.set(2); render();
        },
      }, 'Preset: −16 SRA 2'),
      h('button', {
        type: 'button', class: 'btn btn--ghost btn--sm',
        onClick: () => {
          mode = 'SRL'; a = 0xFFFFFFF0; rawB = 2; inputError.hidden = true;
          segApi.set('SRL'); inputA.value = '0xFFFFFFF0'; inputB.value = '2'; sliderApi.set(2); render();
        },
      }, 'Preset: −16 SRL 2'),
      h('button', {
        type: 'button', class: 'btn btn--ghost btn--sm',
        onClick: () => {
          mode = 'SLL'; a = 1; rawB = 33; inputError.hidden = true;
          segApi.set('SLL'); inputA.value = '1'; inputB.value = '33'; sliderApi.set(1); render();
        },
      }, 'Preset: 1 SLL 33'),
      h('button', {
        type: 'button', class: 'btn btn--ghost btn--sm',
        onClick: () => {
          mode = 'SRL'; a = 0xFFFFFFF0; rawB = 2; inputError.hidden = true;
          segApi.set('SRL'); inputA.value = '0xFFFFFFF0'; inputB.value = '2'; sliderApi.set(2); render();
          narrator.say(INIT_MSG);
        },
      }, 'Reset')
    ),
    sliderHost,
    h('div', { class: 'mono', style: { fontSize: 'var(--fs-xs)', marginTop: 'var(--sp-2)' } }, 'Sebelum geser (bit 31 .. 0, per 4 bit):'),
    stripBefore,
    h('div', { class: 'mono', style: { fontSize: 'var(--fs-xs)' } }, 'Sesudah geser (abu = 0 masuk, ungu = salinan tanda):'),
    stripAfter,
    h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: 'var(--sp-3)', alignItems: 'center', marginTop: 'var(--sp-2)' } },
      h('span', { class: 'reg' }, h('span', null, 'Hasil'), resBadge),
      noteSpan
    )
  );
  render();

  return {
    destroy() {
      segApi.destroy();
      sliderApi.destroy();
      narrator.destroy();
      el.replaceChildren();
    },
  };
}
