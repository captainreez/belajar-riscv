import { h } from '../../ui/dom.js';
import { createNarrator } from '../../ui/narrator.js';
import { mountSegmented } from '../../ui/controls.js';
import { signExtend, toBin, toHex } from '../../core/bits.js';
import { svgEl } from '../../ui/svg.js';

/**
 * Memasang visual roda bilangan 4-bit / garis 8-bit two's complement & negasi 2 langkah (M01 S3).
 * @param {HTMLElement} el - Kontainer stage S3.
 * @returns {{ destroy: () => void }} API widget.
 */
export function mountS3Twos(el) {
  const scene = el.closest('.scene');
  const narrator = createNarrator(
    scene?.querySelector('[data-narrator]'),
    'Tekan +1 atau −1 untuk memutar roda bilangan dan lihat batas unsigned vs signed.'
  );

  let width = 4;
  let val = 5;
  let negStep = 0;

  const segHost = h('div');
  const wheelHost = h('div');
  const lineRange = h('input', {
    type: 'range',
    min: '0',
    max: '255',
    value: String(val),
    'aria-label': 'Geser nilai 8-bit',
    style: { width: '100%', minHeight: '40px' },
    onInput: (ev) => {
      val = Number(ev.target.value);
      updateTextAndWheel();
    },
  });
  const lineUnsignedEl = h('p', { class: 'mono', style: { fontSize: 'var(--fs-sm)' } });
  const lineSignedEl = h('p', { class: 'mono', style: { fontSize: 'var(--fs-sm)' } });
  const lineHost = h('div', { class: 'm01-panel', hidden: true },
    h('p', { style: { fontWeight: 700 } }, 'Garis bilangan 8-bit'),
    lineUnsignedEl,
    lineSignedEl,
    lineRange
  );

  const infoHost = h('div', { class: 'm01-panel' });
  const negHost = h('div', { class: 'm01-panel' });

  const mask = () => (width === 4 ? 0xF : 0xFF);
  const toSigned = (u) => signExtend(u, width);

  function renderWheel4() {
    const svg = svgEl('svg', { viewBox: '0 0 300 300', role: 'img', 'aria-label': 'Roda bilangan 4-bit unsigned, signed, dan pola bit' },
      svgEl('title', null, 'Roda bilangan 4-bit two’s complement'),
      svgEl('circle', { cx: 150, cy: 150, r: 112, fill: 'none', stroke: 'var(--border)', 'stroke-width': 1.5 }),
      svgEl('circle', { cx: 150, cy: 150, r: 78, fill: 'none', stroke: 'var(--border)', 'stroke-width': 1.5 }),
      svgEl('text', { x: 150, y: 12, 'text-anchor': 'middle', 'font-size': 9, fill: 'var(--text-muted)' }, 'Luar: Unsigned · Tengah: Signed · Dalam: Bit')
    );

    for (let i = 0; i < 16; i++) {
      const angle = ((i / 16) * Math.PI * 2) - Math.PI / 2;
      const ox = 150 + Math.cos(angle) * 124;
      const oy = 150 + Math.sin(angle) * 124;
      const ix = 150 + Math.cos(angle) * 95;
      const iy = 150 + Math.sin(angle) * 95;
      const bx = 150 + Math.cos(angle) * 62;
      const by = 150 + Math.sin(angle) * 62;
      const s = i >= 8 ? i - 16 : i;
      const active = i === val;

      svg.appendChild(svgEl('text', {
        x: ox, y: oy + 3, 'text-anchor': 'middle', 'font-size': 10,
        'font-weight': active ? 700 : 400,
        fill: active ? 'var(--primary)' : 'var(--text)',
      }, String(i)));

      svg.appendChild(svgEl('text', {
        x: ix, y: iy + 3, 'text-anchor': 'middle', 'font-size': 10,
        'font-weight': active ? 700 : 400,
        fill: active ? 'var(--warning)' : 'var(--text-muted)',
      }, String(s)));

      svg.appendChild(svgEl('text', {
        x: bx, y: by + 3, 'text-anchor': 'middle', 'font-size': 7.5,
        'font-weight': active ? 700 : 400,
        fill: active ? 'var(--primary)' : 'var(--text-muted)',
        class: 'mono',
      }, toBin(i, 4, 0)));
    }

    const pAngle = ((val / 16) * Math.PI * 2) - Math.PI / 2;
    svg.appendChild(svgEl('line', {
      x1: 150, y1: 150,
      x2: 150 + Math.cos(pAngle) * 44,
      y2: 150 + Math.sin(pAngle) * 44,
      stroke: 'var(--wire-on)', 'stroke-width': 3.5, 'stroke-linecap': 'round',
    }));
    svg.appendChild(svgEl('circle', { cx: 150, cy: 150, r: 5, fill: 'var(--primary)' }));
    return svg;
  }

  function renderNegationPanel() {
    const m = mask();
    const inv = (~val) & m;
    const neg = (inv + 1) & m;
    const sOrig = toSigned(val);
    const sNeg = toSigned(neg);
    const digits = width === 4 ? 1 : 2;

    const steps = [
      `Asli: ${toBin(val, width, 4)} (${sOrig})`,
      `Langkah 1 (balik semua bit): ${toBin(inv, width, 4)}`,
      `Langkah 2 (+ 1): ${toBin(neg, width, 4)} = ${sNeg} (${toHex(neg, digits)})`,
    ];

    negHost.replaceChildren(
      h('h3', { style: { fontSize: 'var(--fs-md)', marginBottom: 'var(--sp-2)' } }, 'Cara menegasikan (2 langkah)'),
      h('div', { style: { display: 'flex', gap: 'var(--sp-2)', flexWrap: 'wrap', marginBottom: 'var(--sp-2)' } },
        h('button', {
          type: 'button',
          class: 'btn btn--ghost btn--sm',
          onClick: () => { negStep = (negStep + 1) % 3; renderNegationPanel(); },
        }, 'Langkah negasi berikutnya')
      ),
      h('div', { class: 'mono', style: { fontSize: 'var(--fs-sm)' } },
        steps.map((txt, idx) =>
          h('div', {
            style: {
              padding: '4px 6px',
              borderRadius: 'var(--r-sm)',
              background: idx === negStep ? 'var(--f-imm)' : 'transparent',
              color: idx === negStep ? 'var(--field-text)' : 'var(--text)',
              fontWeight: idx === negStep ? 700 : 400,
            },
          }, txt)
        )
      )
    );
  }

  function updateTextAndWheel() {
    const sVal = toSigned(val);
    const digits = width === 4 ? 1 : 2;
    const uMax = width === 4 ? 15 : 255;
    const sMin = width === 4 ? -8 : -128;
    const sMax = width === 4 ? 7 : 127;

    wheelHost.hidden = width !== 4;
    lineHost.hidden = width !== 8;

    if (width === 4) {
      wheelHost.replaceChildren(renderWheel4());
    } else {
      lineUnsignedEl.textContent = `Unsigned: 0 … ${uMax} | Sekarang: ${val}`;
      lineSignedEl.textContent = `Signed: ${sMin} … ${sMax} | Sekarang: ${sVal}`;
      lineRange.value = String(val);
    }

    infoHost.replaceChildren(
      h('div', { class: 'mono', style: { fontSize: 'var(--fs-sm)' } },
        h('div', null, `Biner: ${toBin(val, width, 4)} · Heks: ${toHex(val, digits)}`),
        h('div', null, `Unsigned: ${val} (rentang 0…${uMax})`),
        h('div', null, `Signed: ${sVal} (rentang ${sMin}…${sMax})`)
      )
    );
    renderNegationPanel();
  }

  function stepVal(delta) {
    const prev = val;
    const m = mask();
    const next = (val + delta) & m;
    const prevS = toSigned(prev);
    const nextS = toSigned(next);
    val = next;
    updateTextAndWheel();

    if (delta > 0 && prev === m && next === 0) {
      narrator.say(`Wrap unsigned (carry)! ${m} + 1 kembali ke 0.`, 'warn');
    } else if (delta > 0 && prevS > 0 && nextS < 0) {
      narrator.say(`Overflow signed! Melewati ${prevS} berbalik menjadi ${nextS}.`, 'warn');
    } else if (delta < 0 && prevS < 0 && nextS >= 0) {
      narrator.say(`Overflow signed! Melewati ${prevS} mundur berbalik menjadi ${nextS}.`, 'warn');
    } else if (delta < 0 && prev === 0 && next === m) {
      narrator.say(`Wrap unsigned mundur: 0 − 1 menjadi ${m} (signed −1).`, 'warn');
    } else {
      narrator.say(`Pola ${toBin(val, width, 4)}: unsigned = ${val}, signed = ${nextS}.`);
    }
  }

  const segApi = mountSegmented(segHost, {
    ariaLabel: 'Lebar bit two’s complement',
    value: '4',
    options: [
      { value: '4', label: '4 bit (Roda)' },
      { value: '8', label: '8 bit (Garis)' },
    ],
    onChange: (w) => {
      width = Number(w);
      val = val & mask();
      negStep = 0;
      updateTextAndWheel();
    },
  });

  el.replaceChildren(
    h('div', { class: 'm01-controls' },
      segHost,
      h('button', { type: 'button', class: 'btn btn--ghost btn--sm', onClick: () => stepVal(-1) }, '−1'),
      h('button', { type: 'button', class: 'btn btn--sm', onClick: () => stepVal(1) }, '+1'),
      h('button', { type: 'button', class: 'btn btn--ghost btn--sm', onClick: () => { width = 4; segApi.set('4'); val = 15; updateTextAndWheel(); narrator.say('Contoh batas unsigned 4-bit (15 = 1111 = −1 signed).'); } }, 'Contoh: batas 15/−1'),
      h('button', { type: 'button', class: 'btn btn--ghost btn--sm', onClick: () => { width = 4; segApi.set('4'); val = 5; negStep = 0; updateTextAndWheel(); narrator.clear(); } }, 'Reset')
    ),
    h('div', { class: 'm01-twos-wrap' },
      h('div', null, wheelHost, lineHost),
      h('div', { style: { display: 'flex', flexDirection: 'column', gap: 'var(--sp-3)' } }, infoHost, negHost)
    )
  );
  updateTextAndWheel();

  return {
    destroy() {
      segApi.destroy();
      narrator.destroy();
      el.replaceChildren();
    },
  };
}
