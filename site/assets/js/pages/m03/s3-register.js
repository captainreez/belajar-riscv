import { h } from '../../ui/dom.js';
import { createNarrator } from '../../ui/narrator.js';
import { mountBitRow } from '../../ui/bitrow.js';
import { mountWaveform } from '../../ui/waveform.js';
import { createRegister } from '../../core/logic.js';
import { toHex } from '../../core/bits.js';

/**
 * Memasang stage S3 (Register 8-bit dengan sinyal Write Enable & waveform) untuk M03 S3.
 * @param {HTMLElement} el - Kontainer stage S3.
 * @returns {{ destroy: () => void }} API widget.
 */
export function mountS3Register(el) {
  const scene = el.closest('.scene');
  const narrator = createNarrator(
    scene?.querySelector('[data-narrator]'),
    'Atur bit masukan D dan saklar WE (Write Enable), lalu tekan "Tik clock ↑".'
  );

  const reg = createRegister(8, 0);
  let dVal = 0x2A;
  let we = true;
  let history = [
    { clk: 0, we: 1, d: toHex(dVal, 2).slice(2), q: '00', rising: false },
  ];

  const dHost = h('div');
  const waveHost = h('div');
  const qHexSpan = h('strong', { class: 'mono', 'data-testid': 'm03-reg-q' }, '0x00');
  const qBinSpan = h('span', { class: 'mono', style: { fontSize: 'var(--fs-xs)', color: 'var(--text-muted)' } }, '0000 0000');

  const btnWe = h('button', {
    type: 'button',
    class: 'btn btn--sm',
    'aria-pressed': 'true',
    'data-testid': 'm03-reg-we',
    onClick: () => {
      we = !we;
      btnWe.textContent = `WE: ${we ? 'ON (1)' : 'OFF (0)'}`;
      btnWe.className = `btn btn--sm ${we ? '' : 'btn--ghost'}`;
      btnWe.setAttribute('aria-pressed', we ? 'true' : 'false');
      narrator.say(we ? 'WE = 1: register siap memuat nilai D saat tepi naik berikutnya.' : 'WE = 0: register terkunci dan mengabaikan perubahan D.');
    },
  }, 'WE: ON (1)');

  const bitD = mountBitRow(dHost, {
    width: 8,
    value: dVal,
    editable: true,
    showIndex: true,
    groupBy: 4,
    testIdPrefix: 'm03-reg-d',
    ariaLabel: 'Masukan data 8-bit register D',
    onChange: (v) => {
      dVal = v;
      history = [...history, { clk: 0, we: we ? 1 : 0, d: toHex(dVal, 2).slice(2), q: toHex(reg.state, 2).slice(2), rising: false }].slice(-12);
      render();
    },
  });

  const waveApi = mountWaveform(waveHost, { cycles: 12 });

  function render() {
    const q = reg.state;
    qHexSpan.textContent = toHex(q, 2);
    const bin = q.toString(2).padStart(8, '0');
    qBinSpan.textContent = `${bin.slice(0, 4)} ${bin.slice(4)}`;

    const risingCols = [];
    history.forEach((c, idx) => {
      if (c.rising) risingCols.push(idx);
    });
    waveApi.update([
      { name: 'CLK', kind: 'clock', values: history.map((c) => c.clk) },
      { name: 'WE', kind: 'bit', values: history.map((c) => c.we) },
      { name: 'D', kind: 'bus', values: history.map((c) => c.d) },
      { name: 'Q', kind: 'bus', values: history.map((c) => c.q) },
    ], risingCols);
  }

  function doTick() {
    const before = reg.state;
    const after = reg.tick(true, we, dVal);
    history = [...history, { clk: 1, we: we ? 1 : 0, d: toHex(dVal, 2).slice(2), q: toHex(after, 2).slice(2), rising: true }].slice(-12);
    render();
    if (!we) {
      narrator.say(`WE = 0, register mengabaikan D (${toHex(dVal, 2)}) dan tetap menyimpan ${toHex(before, 2)}.`, 'warn');
    } else {
      narrator.say(`WE = 1 saat tepi naik: register memuat ${toHex(after, 2)}.`, 'ok');
    }
  }

  el.replaceChildren(
    h('div', { class: 'm03-controls' },
      btnWe,
      h('button', {
        type: 'button',
        class: 'btn btn--sm',
        'data-testid': 'm03-reg-tick',
        onClick: doTick,
      }, 'Tik clock ↑'),
      h('button', {
        type: 'button',
        class: 'btn btn--ghost btn--sm',
        onClick: () => {
          dVal = 0x5A;
          bitD.set(dVal);
          we = true;
          btnWe.textContent = 'WE: ON (1)';
          btnWe.className = 'btn btn--sm';
          btnWe.setAttribute('aria-pressed', 'true');
          doTick();
        },
      }, 'Contoh: muat 0x5A'),
      h('button', {
        type: 'button',
        class: 'btn btn--ghost btn--sm',
        onClick: () => {
          dVal = 0x2A;
          bitD.set(dVal);
          we = true;
          btnWe.textContent = 'WE: ON (1)';
          btnWe.className = 'btn btn--sm';
          btnWe.setAttribute('aria-pressed', 'true');
          reg.tick(true, true, 0);
          history = [{ clk: 0, we: 1, d: '2A', q: '00', rising: false }];
          render();
          narrator.clear();
        },
      }, 'Reset')
    ),
    h('div', { class: 'm03-two-col', style: { marginBottom: 'var(--sp-3)' } },
      h('div', { class: 'm03-panel' },
        h('span', { class: 'mono', style: { fontSize: 'var(--fs-xs)' } }, 'Masukan D (8 bit)'),
        dHost
      ),
      h('div', { class: 'm03-panel' },
        h('span', { class: 'mono', style: { fontSize: 'var(--fs-xs)' } }, 'Keluaran Register Q'),
        h('div', { class: 'reg' }, h('span', null, 'Q'), qHexSpan),
        qBinSpan
      )
    ),
    waveHost,
    h('div', { class: 'callout callout--info', style: { marginTop: 'var(--sp-3)' } },
      h('div', null,
        h('div', { class: 'callout__title' }, 'Menuju Register File RISC-V (M14)'),
        h('p', { style: { margin: 0, fontSize: 'var(--fs-sm)' } }, 'Register file RISC-V = 32 register 32-bit seperti ini, dengan sinyal RegWrite sebagai WE (M14).')
      )
    )
  );
  render();

  return {
    destroy() {
      bitD.destroy();
      waveApi.destroy();
      narrator.destroy();
      el.replaceChildren();
    },
  };
}
