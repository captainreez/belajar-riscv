import { h } from '../../ui/dom.js';
import { createNarrator } from '../../ui/narrator.js';
import { mountBitRow } from '../../ui/bitrow.js';
import { toHex } from '../../core/bits.js';
import { isReducedMotion } from '../../app/settings.js';

const WEIGHTS = [128, 64, 32, 16, 8, 4, 2, 1];

/**
 * Memasang stage S1 (8 saklar bit, tumpukan balok nilai, dan mode tantangan).
 * @param {HTMLElement} el - Kontainer stage S1.
 * @returns {{ destroy: () => void }} API widget.
 */
export function mountS1Bits(el) {
  const scene = el.closest('.scene');
  const narrator = createNarrator(
    scene?.querySelector('[data-narrator]'),
    'Klik bit 0–7 untuk menyalakan bobot pangkat duanya.'
  );

  let challengeTarget = null;
  const bitHost = h('div', { 'data-testid': 'm01-bits-8' });
  const decEl = h('strong', { class: 'mono', 'data-testid': 'm01-bits-dec' }, '0');
  const hexEl = h('span', { class: 'mono' }, '0x00');
  const stackHost = h('div', { class: 'm01-stack-box', 'aria-label': 'Tumpukan balok nilai bit' });
  const challengeBadge = h('div', { class: 'callout callout--tip', hidden: true });

  function renderStack(val) {
    const active = [];
    for (let i = 7; i >= 0; i--) {
      if ((val >>> i) & 1) active.push({ bit: i, w: 1 << i });
    }
    if (active.length === 0) {
      stackHost.replaceChildren(
        h('div', { style: { color: 'var(--text-muted)', fontSize: 'var(--fs-sm)', textAlign: 'center' } }, 'Belum ada bit menyala (total = 0)')
      );
    } else {
      stackHost.replaceChildren(
        ...active.map((a) =>
          h('div', {
            class: 'm01-stack-bar',
            style: { minHeight: `${Math.max(20, Math.round(14 + (a.w / 128) * 34))}px` },
          },
            h('span', null, `Bit ${a.bit} (2^${a.bit})`),
            h('span', null, `+${a.w}`)
          )
        )
      );
    }
  }

  function updateDisplay(val, changedBit = null) {
    decEl.textContent = String(val);
    hexEl.textContent = toHex(val, 2);
    renderStack(val);

    if (challengeTarget !== null && val === challengeTarget) {
      const parts = [];
      for (let i = 7; i >= 0; i--) if ((val >>> i) & 1) parts.push(1 << i);
      const msg = `Tepat! ${val} = ${parts.join(' + ') || '0'}.`;
      challengeBadge.hidden = false;
      challengeBadge.replaceChildren(h('div', null, h('strong', null, msg)));
      narrator.say(`${msg}${isReducedMotion() ? '' : ' Target tercapai!'}`, 'ok');
    } else if (changedBit !== null) {
      const on = (val >>> changedBit) & 1;
      const w = 1 << changedBit;
      narrator.say(`Bit ${changedBit} ${on ? 'menyala: tambah' : 'padam: kurang'} ${w}. Total sekarang ${val}.`);
    }
  }

  const bitApi = mountBitRow(bitHost, {
    width: 8,
    value: 0,
    editable: true,
    showIndex: true,
    groupBy: 4,
    testIdPrefix: 'm01-bits-8-bit',
    ariaLabel: 'Saklar 8 bit berbobot 128 sampai 1',
    onChange: (val, bit) => updateDisplay(val, bit),
  });

  const weightsRow = h('div', { class: 'm01-weights', 'aria-hidden': 'true' },
    h('div', { class: 'm01-weight-group' }, WEIGHTS.slice(0, 4).map((w) => h('span', { class: 'm01-weight-cell' }, String(w)))),
    h('div', { class: 'm01-weight-group' }, WEIGHTS.slice(4).map((w) => h('span', { class: 'm01-weight-cell' }, String(w))))
  );

  const btnChallenge = h('button', {
    type: 'button',
    class: 'btn btn--sm',
    onClick: () => {
      challengeTarget = Math.floor(Math.random() * 255) + 1;
      bitApi.set(0);
      challengeBadge.hidden = false;
      challengeBadge.replaceChildren(h('div', null, h('strong', null, `Tantangan: nyalakan bit untuk ${challengeTarget} (${toHex(challengeTarget, 2)})`)));
      updateDisplay(0, null);
      narrator.say(`Mode tantangan: susun bit agar nilainya ${challengeTarget}.`);
    },
  }, 'Mode Tantangan');

  const btnPreset = h('button', {
    type: 'button',
    class: 'btn btn--ghost btn--sm',
    onClick: () => {
      challengeTarget = null;
      challengeBadge.hidden = true;
      bitApi.set(42);
      updateDisplay(42, null);
      narrator.say('Contoh 42 (0x2A): bit 5 (32) + bit 3 (8) + bit 1 (2) menyala.');
    },
  }, 'Contoh: 42 (0x2A)');

  const btnReset = h('button', {
    type: 'button',
    class: 'btn btn--ghost btn--sm',
    onClick: () => {
      challengeTarget = null;
      challengeBadge.hidden = true;
      bitApi.set(0);
      updateDisplay(0, null);
      narrator.clear();
    },
  }, 'Reset');

  el.replaceChildren(
    h('div', { class: 'm01-controls' }, btnChallenge, btnPreset, btnReset),
    challengeBadge,
    h('div', { class: 'm01-s1-grid' },
      h('div', null,
        bitHost,
        weightsRow,
        h('div', { style: { display: 'flex', gap: 'var(--sp-3)', marginTop: 'var(--sp-3)', flexWrap: 'wrap' } },
          h('span', { class: 'reg' }, h('span', null, 'Desimal'), decEl),
          h('span', { class: 'reg' }, h('span', null, 'Heks'), hexEl)
        )
      ),
      stackHost
    )
  );
  updateDisplay(0, null);

  return {
    destroy() {
      bitApi.destroy();
      narrator.destroy();
      el.replaceChildren();
    },
  };
}
