import { h } from '../../ui/dom.js';
import { createNarrator } from '../../ui/narrator.js';
import * as logic from '../../core/logic.js';
import { mulberry32, shuffle } from '../../core/rng.js';
import { gateSymbol, gatePorts, signalWire } from '../../ui/gates-svg.js';
import { svgEl } from '../../ui/svg.js';

const ROUNDS_BASE = [
  { name: 'XOR', fn: (a, b) => logic.xor(a, b) },
  { name: 'AND', fn: (a, b) => logic.and(a, b) },
  { name: 'NAND', fn: (a, b) => logic.nand(a, b) },
  { name: 'OR', fn: (a, b) => logic.or(a, b) },
  { name: 'NOR', fn: (a, b) => logic.nor(a, b) },
];

const CHOICES = ['AND', 'OR', 'XOR', 'NAND', 'NOR', 'NOT'];

/**
 * Memasang permainan tebak gerbang misteri 5 ronde untuk M02 S2.
 * @param {HTMLElement} el - Kontainer stage S2.
 * @returns {{ destroy: () => void }} API widget.
 */
export function mountS2Mystery(el) {
  const scene = el.closest('.scene');
  const narrator = createNarrator(
    scene?.querySelector('[data-narrator]'),
    'Uji input A dan B untuk mengisi minimal 2 baris tabel kebenaran, lalu tebak gerbang di dalam kotak misteri.'
  );

  const rounds = shuffle(ROUNDS_BASE, mulberry32(202));
  let roundIdx = 0;
  let a = 0;
  let b = 0;
  let tested = new Set(['00']);
  let revealed = false;

  const roundBadge = h('span', { class: 'reg' }, 'Ronde 1/5');
  const svgHost = h('div');
  const tbodyHost = h('tbody');

  const btnA = h('button', {
    type: 'button',
    class: 'btn btn--sm btn--ghost',
    'aria-pressed': 'false',
    onClick: () => {
      a = a ? 0 : 1;
      tested.add(`${a}${b}`);
      updateView();
    },
  }, 'A = 0');

  const btnB = h('button', {
    type: 'button',
    class: 'btn btn--sm btn--ghost',
    'aria-pressed': 'false',
    onClick: () => {
      b = b ? 0 : 1;
      tested.add(`${a}${b}`);
      updateView();
    },
  }, 'B = 0');

  const btnAll = h('button', {
    type: 'button',
    class: 'btn btn--ghost btn--sm',
    onClick: () => {
      tested = new Set(['00', '01', '10', '11']);
      updateView();
      narrator.say('Semua 4 kombinasi input sudah diuji. Pilih gerbang yang cocok dengan tabel kebenaran!');
    },
  }, 'Contoh: uji semua kombinasi');

  const btnReset = h('button', {
    type: 'button',
    class: 'btn btn--ghost btn--sm',
    onClick: () => {
      roundIdx = 0; a = 0; b = 0;
      tested = new Set(['00']);
      revealed = false;
      updateView();
      narrator.clear();
    },
  }, 'Reset');

  const choiceBtns = CHOICES.map((choice) =>
    h('button', {
      type: 'button',
      class: 'btn btn--ghost btn--sm',
      onClick: () => {
        const target = rounds[roundIdx];
        if (choice === target.name) {
          revealed = true;
          updateView();
          narrator.say(`Tepat! Gerbang misteri ronde ${roundIdx + 1} adalah ${target.name}.`, 'ok');
        } else {
          const hintPair = ['11', '01', '10', '00'].find((k) => !tested.has(k));
          narrator.say(
            hintPair
              ? `Belum tepat. Coba uji input ${hintPair[0]}, ${hintPair[1]} — apa keluarannya?`
              : 'Belum tepat. Semua 4 kombinasi sudah diuji — cocokkan tiap baris tabel dengan aturan gerbang.',
            'warn'
          );
        }
      },
    }, choice)
  );

  const btnNext = h('button', {
    type: 'button',
    class: 'btn btn--sm',
    hidden: true,
    onClick: () => {
      roundIdx += 1; a = 0; b = 0;
      tested = new Set(['00']);
      revealed = false;
      updateView();
      narrator.say(`Ronde ${roundIdx + 1}: selidiki kotak misteri baru!`);
    },
  }, 'Ronde berikutnya →');

  function updateView() {
    const target = rounds[roundIdx];
    const out = target.fn(a, b);
    const unlocked = tested.size >= 2;
    const ports = gatePorts(target.name, 84, 26);

    roundBadge.textContent = `Ronde ${roundIdx + 1}/5`;
    btnA.textContent = `A = ${a}`;
    btnA.className = `btn btn--sm ${a ? '' : 'btn--ghost'}`;
    btnA.setAttribute('aria-pressed', a ? 'true' : 'false');
    btnB.textContent = `B = ${b}`;
    btnB.className = `btn btn--sm ${b ? '' : 'btn--ghost'}`;
    btnB.setAttribute('aria-pressed', b ? 'true' : 'false');

    const svg = svgEl('svg', { viewBox: '0 0 230 96', role: 'img', 'aria-label': 'Kotak gerbang misteri' },
      svgEl('title', null, 'Gerbang misteri'),
      revealed
        ? [
            signalWire(`M25,${ports.inA[1]} H${ports.inA[0]}`, a, { x: 14, y: 32 }),
            signalWire(`M25,${ports.inB[1]} H${ports.inB[0]}`, b, { x: 14, y: 68 }),
            signalWire(`M${ports.out[0]},${ports.out[1]} H195`, out, { x: 175, y: 40 }),
            gateSymbol(target.name, 84, 26, Boolean(out)),
          ]
        : [
            signalWire('M25,30 H75', a, { x: 14, y: 26 }),
            signalWire('M25,66 H75', b, { x: 14, y: 78 }),
            signalWire('M145,48 H195', out, { x: 175, y: 40 }),
            svgEl('rect', { x: 75, y: 18, width: 70, height: 60, rx: 10, fill: 'var(--surface-2)', stroke: 'var(--primary)', 'stroke-width': 2 }),
            svgEl('text', { x: 110, y: 55, 'text-anchor': 'middle', 'font-size': 22, 'font-weight': 700, fill: 'var(--text)' }, '?'),
          ],
      svgEl('circle', { cx: 205, cy: 48, r: 10, fill: out ? 'var(--wire-on)' : 'var(--surface-2)', stroke: 'var(--border)', 'stroke-width': 2 })
    );
    svgHost.replaceChildren(svg);

    tbodyHost.replaceChildren(
      ...[[0, 0], [0, 1], [1, 0], [1, 1]].map(([ia, ib]) => {
        const seen = tested.has(`${ia}${ib}`);
        return h('tr', { class: ia === a && ib === b ? 'is-active' : '' },
          h('td', null, String(ia)),
          h('td', null, String(ib)),
          h('td', null, seen ? String(target.fn(ia, ib)) : '?')
        );
      })
    );

    for (const btn of choiceBtns) {
      btn.disabled = !unlocked || revealed;
    }
    btnNext.hidden = !(revealed && roundIdx < rounds.length - 1);
  }

  el.replaceChildren(
    h('div', { class: 'm02-controls' }, roundBadge, btnA, btnB, btnAll, btnReset),
    h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 'var(--sp-3)', alignItems: 'center' } },
      svgHost,
      h('table', { class: 'm02-tt' },
        h('thead', null, h('tr', null, h('th', null, 'A'), h('th', null, 'B'), h('th', null, 'Out'))),
        tbodyHost
      )
    ),
    h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: 'var(--sp-2)', marginTop: 'var(--sp-3)' } },
      ...choiceBtns,
      btnNext
    )
  );
  updateView();

  return {
    destroy() {
      narrator.destroy();
      el.replaceChildren();
    },
  };
}
