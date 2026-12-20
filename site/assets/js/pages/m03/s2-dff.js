import { h } from '../../ui/dom.js';
import { createNarrator } from '../../ui/narrator.js';
import { mountWaveform } from '../../ui/waveform.js';
import { createDff } from '../../core/logic.js';
import { signalWire } from '../../ui/gates-svg.js';
import { svgEl } from '../../ui/svg.js';

/**
 * Memasang stage S2 (D Flip-Flop & timing waveform live 16 siklus) untuk M03 S2.
 * @param {HTMLElement} el - Kontainer stage S2.
 * @returns {{ destroy: () => void }} API widget.
 */
export function mountS2Dff(el) {
  const scene = el.closest('.scene');
  const narrator = createNarrator(
    scene?.querySelector('[data-narrator]'),
    'Ubah saklar D lalu tekan "Tik clock ↑" untuk melihat Q hanya menyalin D saat tepi naik clock.'
  );

  const dff = createDff(0);
  let dVal = 0;
  let autoTimer = null;
  let history = [
    { clk: 0, d: 0, q: 0, rising: false },
    { clk: 0, d: 0, q: 0, rising: false },
  ];

  const svgHost = h('div');
  const waveHost = h('div');
  const qBadge = h('span', { class: 'm03-lamp', 'data-testid': 'm03-dff-q' }, '0');
  const btnD = h('button', {
    type: 'button',
    class: 'btn btn--ghost btn--sm',
    'aria-pressed': 'false',
    'data-testid': 'm03-dff-d',
    onClick: () => {
      dVal = dVal ? 0 : 1;
      pushCycle({ clk: 0, d: dVal, q: dff.state, rising: false });
      render();
      if (dVal !== dff.state) {
        narrator.say(`D berubah jadi ${dVal} di tengah siklus, tetapi Q tetap ${dff.state} menunggu tepi naik berikutnya.`);
      } else {
        narrator.say(`D sekarang ${dVal}; Q saat ini ${dff.state}.`);
      }
    },
  }, 'D = 0');

  const btnAuto = h('button', {
    type: 'button',
    class: 'btn btn--ghost btn--sm',
    'aria-pressed': 'false',
    onClick: () => {
      if (autoTimer) {
        clearInterval(autoTimer);
        autoTimer = null;
        btnAuto.setAttribute('aria-pressed', 'false');
        btnAuto.className = 'btn btn--ghost btn--sm';
        btnAuto.textContent = 'Auto-clock 1 Hz';
      } else {
        btnAuto.setAttribute('aria-pressed', 'true');
        btnAuto.className = 'btn btn--sm';
        btnAuto.textContent = 'Hentikan Auto-clock';
        autoTimer = setInterval(doTick, 1000);
      }
    },
  }, 'Auto-clock 1 Hz');

  const waveApi = mountWaveform(waveHost, { cycles: 16 });

  function pushCycle(entry) {
    history = [...history, entry].slice(-16);
  }

  function doTick() {
    const nextQ = dff.tick(true, dVal);
    pushCycle({ clk: 1, d: dVal, q: nextQ, rising: true });
    render();
    narrator.say(`Tepi naik clock ↑: Q menyalin D → Q = ${nextQ}.`, 'ok');
  }

  function render() {
    const q = dff.state;
    btnD.textContent = `D = ${dVal}`;
    btnD.setAttribute('aria-pressed', dVal ? 'true' : 'false');
    btnD.className = `btn btn--sm ${dVal ? '' : 'btn--ghost'}`;
    qBadge.textContent = String(q);
    qBadge.classList.toggle('is-on', q === 1);

    const lastClk = history[history.length - 1]?.clk ?? 0;
    const svg = svgEl('svg', { viewBox: '0 0 220 120', role: 'img', 'aria-label': 'Simbol D Flip-Flop' },
      svgEl('title', null, 'D Flip-Flop tepi naik'),
      signalWire('M18,38 H72', dVal, { x: 8, y: 34 }),
      signalWire('M18,86 H72', lastClk, null),
      signalWire('M148,38 H200', q, { x: 186, y: 32 }),
      svgEl('rect', {
        x: 72, y: 18, width: 76, height: 84, rx: 8,
        fill: q ? 'var(--surface-2)' : 'var(--surface)',
        stroke: 'var(--text)', 'stroke-width': 2,
      }),
      // Segitiga penanda tepi naik clock
      svgEl('path', { d: 'M72,78 L84,86 L72,94', fill: 'none', stroke: 'var(--primary)', 'stroke-width': 2 }),
      svgEl('text', { x: 82, y: 42, 'font-size': 12, 'font-weight': 700, fill: 'var(--text)' }, 'D'),
      svgEl('text', { x: 138, y: 42, 'text-anchor': 'end', 'font-size': 12, 'font-weight': 700, fill: 'var(--text)' }, 'Q'),
      svgEl('text', { x: 110, y: 66, 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 700, fill: 'var(--primary)', class: 'mono' }, `Q=${q}`),
      svgEl('text', { x: 14, y: 90, 'font-size': 9, fill: 'var(--primary)', class: 'mono' }, 'CLK')
    );
    svgHost.replaceChildren(svg);

    const risingCols = [];
    history.forEach((c, idx) => {
      if (c.rising) risingCols.push(idx);
    });
    waveApi.update([
      { name: 'CLK', kind: 'clock', values: history.map((c) => c.clk) },
      { name: 'D', kind: 'bit', values: history.map((c) => c.d) },
      { name: 'Q', kind: 'bit', values: history.map((c) => c.q) },
    ], risingCols);
  }

  el.replaceChildren(
    h('div', { class: 'm03-controls' },
      btnD,
      h('button', {
        type: 'button',
        class: 'btn btn--sm',
        'data-testid': 'm03-clock-tick',
        onClick: doTick,
      }, 'Tik clock ↑'),
      btnAuto,
      h('span', { style: { fontSize: 'var(--fs-sm)' } }, 'Lampu Q: ', qBadge),
      h('button', {
        type: 'button',
        class: 'btn btn--ghost btn--sm',
        onClick: () => {
          if (autoTimer) {
            clearInterval(autoTimer);
            autoTimer = null;
            btnAuto.setAttribute('aria-pressed', 'false');
            btnAuto.className = 'btn btn--ghost btn--sm';
            btnAuto.textContent = 'Auto-clock 1 Hz';
          }
          dVal = 0;
          dff.tick(true, 0);
          history = [
            { clk: 0, d: 0, q: 0, rising: false },
            { clk: 0, d: 0, q: 0, rising: false },
          ];
          render();
          narrator.clear();
        },
      }, 'Reset')
    ),
    h('div', { class: 'm03-dff-row' },
      svgHost,
      waveHost
    )
  );
  render();

  return {
    destroy() {
      if (autoTimer) clearInterval(autoTimer);
      waveApi.destroy();
      narrator.destroy();
      el.replaceChildren();
    },
  };
}
