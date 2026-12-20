import { h } from '../../ui/dom.js';
import { createNarrator } from '../../ui/narrator.js';
import { mountSlider } from '../../ui/controls.js';
import { evaluateTiming } from '../../core/logic.js';

const CLK_TO_Q_PS = 40;
const SETUP_PS = 60;

/**
 * Memasang stage S4 (Analisis periode clock vs jalur kritis) untuk M03 S4.
 * @param {HTMLElement} el - Kontainer stage S4.
 * @returns {{ destroy: () => void }} API widget.
 */
export function mountS4Timing(el) {
  const scene = el.closest('.scene');
  const narrator = createNarrator(
    scene?.querySelector('[data-narrator]'),
    'Geser frekuensi clock dan delay logika untuk melihat apakah data sempat stabil sebelum tepi clock berikutnya.'
  );

  let freqGhz = 1.0;
  let logicPs = 400;

  const freqHost = h('div');
  const delayHost = h('div');
  const summaryLine = h('div', { class: 'mono', style: { fontSize: 'var(--fs-sm)' } });
  const legendLine = h('div', { class: 'm03-controls', style: { marginBottom: 0 } });
  const regOutBadge = h('span', { class: 'reg' });
  const violationBox = h('div', { class: 'm03-violation', hidden: true, 'data-testid': 'm03-timing-violation' });
  const barTrack = h('div', { class: 'm03-bar-track' });

  const fmtId = (n, dp = 2) => n.toFixed(dp).replace(/\.?0+$/, '').replace('.', ',');

  const freqSlider = mountSlider(freqHost, {
    label: 'Frekuensi clock (GHz)',
    min: 0.5,
    max: 4.0,
    step: 0.1,
    value: freqGhz,
    testId: 'm03-freq',
    formatValue: (v) => `${fmtId(v, 2)} GHz`,
    onChange: (v) => { freqGhz = v; render(); },
  });

  const delaySlider = mountSlider(delayHost, {
    label: 'Delay logika (ps)',
    min: 100,
    max: 1000,
    step: 10,
    value: logicPs,
    testId: 'm03-delay',
    formatValue: (v) => `${v} ps`,
    onChange: (v) => { logicPs = v; render(); },
  });

  function render() {
    const res = evaluateTiming(freqGhz, logicPs, CLK_TO_Q_PS, SETUP_PS);
    const periodNs = fmtId(res.periodPs / 1000, 3);
    const freqTxt = fmtId(freqGhz, 2);
    const maxFreqTxt = res.maxFreqGhz.toFixed(2).replace('.', ',');
    summaryLine.textContent = `${freqTxt} GHz → T = ${periodNs} ns = ${Math.round(res.periodPs)} ps | Jalur total = ${CLK_TO_Q_PS} + ${logicPs} + ${SETUP_PS} = ${res.requiredPs} ps (f maks ≈ ${maxFreqTxt} GHz)`;
    legendLine.replaceChildren(
      h('span', { class: 'reg' }, `clk→Q: ${CLK_TO_Q_PS} ps`),
      h('span', { class: 'reg' }, `Logika: ${logicPs} ps`),
      h('span', { class: 'reg' }, `Setup: ${SETUP_PS} ps`),
      h('span', { class: 'reg' }, `T: ${Math.round(res.periodPs)} ps`)
    );

    const maxScale = Math.max(1200, res.periodPs, res.requiredPs + 80);
    const wClk = (CLK_TO_Q_PS / maxScale) * 100;
    const wLogic = (logicPs / maxScale) * 100;
    const wSetup = (SETUP_PS / maxScale) * 100;
    const leftPeriod = Math.min(99, (res.periodPs / maxScale) * 100);

    barTrack.replaceChildren(
      h('div', { class: 'm03-seg-clkq', style: { width: `${wClk}%` }, title: `clk→Q ${CLK_TO_Q_PS} ps` }),
      h('div', { class: 'm03-seg-logic', style: { width: `${wLogic}%` }, title: `Logika ${logicPs} ps` }, `Logika ${logicPs} ps`),
      h('div', { class: 'm03-seg-setup', style: { width: `${wSetup}%` }, title: `Setup ${SETUP_PS} ps` }),
      h('div', { class: 'm03-period-marker', style: { left: `${leftPeriod}%` }, title: `T = ${Math.round(res.periodPs)} ps` })
    );

    if (res.valid) {
      violationBox.hidden = true;
      regOutBadge.style.borderColor = 'var(--success)';
      regOutBadge.style.color = '';
      regOutBadge.textContent = 'Output Q: 0x0000002A (stabil ✔)';
      narrator.say(`Aman: T = ${Math.round(res.periodPs)} ps ≥ jalur total ${res.requiredPs} ps (slack +${Math.round(res.slackPs)} ps).`, 'ok');
    } else {
      violationBox.hidden = false;
      violationBox.textContent = `Pelanggaran timing: data belum siap saat tepi clock (kurang ${Math.round(-res.slackPs)} ps).`;
      regOutBadge.style.borderColor = 'var(--danger)';
      regOutBadge.style.color = 'var(--danger)';
      regOutBadge.textContent = 'Output Q: 0x???????? (nilai salah!)';
      narrator.say(`Pelanggaran timing! Pada ${freqTxt} GHz (T=${Math.round(res.periodPs)} ps), jalur ${res.requiredPs} ps terlalu lambat.`, 'warn');
    }
  }

  el.replaceChildren(
    h('div', { class: 'm03-controls' },
      h('button', {
        type: 'button', class: 'btn btn--ghost btn--sm',
        onClick: () => {
          // 04-referensi §9: lw single-cycle total 750 ps (40 clk->Q + 650 logika + 60 setup)
          logicPs = 650;
          freqGhz = 1.3;
          delaySlider.set(logicPs);
          freqSlider.set(freqGhz);
          render();
          narrator.say('Contoh ilustratif jalur lw single-cycle (total 750 ps) → frekuensi aman maksimum ≈ 1,33 GHz.');
        },
      }, 'Contoh: jalur lw single-cycle 750 ps'),
      h('button', {
        type: 'button', class: 'btn btn--ghost btn--sm',
        onClick: () => {
          freqGhz = 2.0;
          logicPs = 650;
          freqSlider.set(freqGhz);
          delaySlider.set(logicPs);
          render();
        },
      }, 'Contoh: paksa 2 GHz (pelanggaran)'),
      h('button', {
        type: 'button', class: 'btn btn--ghost btn--sm',
        onClick: () => {
          freqGhz = 1.0;
          logicPs = 400;
          freqSlider.set(freqGhz);
          delaySlider.set(logicPs);
          render();
          narrator.clear();
        },
      }, 'Reset')
    ),
    h('div', { class: 'm03-two-col' }, freqHost, delayHost),
    h('div', { class: 'm03-timing-bars' },
      summaryLine,
      barTrack,
      legendLine,
      h('div', { style: { fontSize: 'var(--fs-xs)', color: 'var(--text-muted)' } }, 'Garis vertikal biru menandai batas periode clock T. Angka delay merupakan contoh ilustratif.')
    ),
    h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: 'var(--sp-3)', alignItems: 'center' } }, regOutBadge),
    violationBox
  );
  render();

  return {
    destroy() {
      freqSlider.destroy();
      delaySlider.destroy();
      narrator.destroy();
      el.replaceChildren();
    },
  };
}
