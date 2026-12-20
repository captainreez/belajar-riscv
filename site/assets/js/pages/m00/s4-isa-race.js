import { h } from '../../ui/dom.js';
import { createNarrator } from '../../ui/narrator.js';
import { isReducedMotion } from '../../app/settings.js';

/**
 * Memasang simulasi balap dua mikroarsitektur dengan ISA yang sama untuk M00 S4.
 * @param {HTMLElement} el - Kontainer stage S4.
 * @returns {{ destroy: () => void }} API widget.
 */
export function mountS4IsaRace(el) {
  const scene = el.closest('.scene');
  const narrator = createNarrator(
    scene?.querySelector('[data-narrator]'),
    'Tekan "Balap!" untuk menjalankan 5 instruksi addi di dua chip berbeda.'
  );

  let timer = null;
  const barA = h('div', { class: 'm00-bar-inner' });
  const barB = h('div', { class: 'm00-bar-inner', style: { background: 'var(--success)' } });
  const statusA = h('span', { class: 'mono' }, '0/25 tik');
  const statusB = h('span', { class: 'mono' }, '0/9 tik');
  const sameBanner = h('div', {
    class: 'callout callout--tip',
    'data-testid': 'm00-race-same',
    hidden: true,
    style: { marginTop: 'var(--sp-3)' },
  },
    h('div', null,
      h('div', { class: 'callout__title' }, 'Hasil sama? ✔ | Waktu: 25 vs 9 tik'),
      h('p', { style: { margin: 0 } }, 'Register t0..t4 bernilai 1..5 pada kedua chip. Kontrak ISA menjaga hasil tetap identik meski kecepatan chip berbeda.')
    )
  );

  function setTicks(tick) {
    const tA = Math.min(25, tick);
    const tB = Math.min(9, tick);
    barA.style.width = `${Math.round((tA / 25) * 100)}%`;
    barB.style.width = `${Math.round((tB / 9) * 100)}%`;
    statusA.textContent = `${tA}/25 tik · t0..t4 = ${tA === 25 ? '1..5' : 'proses'}`;
    statusB.textContent = `${tB}/9 tik · t0..t4 = ${tB === 9 ? '1..5' : 'proses'}`;
    if (tA === 25 && tB === 9) {
      sameBanner.hidden = false;
      narrator.say('Kedua chip menghasilkan register t0..t4 yang identik, tetapi Chip B selesai lebih cepat (9 vs 25 tik) berkat pipeline.', 'ok');
    }
  }

  function startRace(instant = false) {
    if (timer) window.clearInterval(timer);
    sameBanner.hidden = true;
    if (instant || isReducedMotion()) {
      setTicks(25);
      return;
    }
    let tick = 0;
    setTicks(0);
    timer = window.setInterval(() => {
      tick += 1;
      setTicks(tick);
      if (tick >= 25) {
        window.clearInterval(timer);
        timer = null;
      }
    }, 35);
  }

  function reset() {
    if (timer) { window.clearInterval(timer); timer = null; }
    sameBanner.hidden = true;
    barA.style.width = '0%';
    barB.style.width = '0%';
    statusA.textContent = '0/25 tik';
    statusB.textContent = '0/9 tik';
    narrator.clear();
  }

  const btnStart = h('button', {
    type: 'button',
    class: 'btn btn--sm',
    'data-testid': 'm00-race-start',
    onClick: () => startRace(false),
  }, 'Balap!');

  const btnPreset = h('button', {
    type: 'button',
    class: 'btn btn--ghost btn--sm',
    onClick: () => startRace(true),
  }, 'Contoh: hasil langsung');

  const btnReset = h('button', {
    type: 'button',
    class: 'btn btn--ghost btn--sm',
    onClick: reset,
  }, 'Reset');

  el.replaceChildren(
    h('div', { class: 'm00-controls' }, btnStart, btnPreset, btnReset),
    h('div', { class: 'm00-code-box', style: { marginBottom: 'var(--sp-3)' } }, 'Program: addi t0, zero, 1 · addi t1, zero, 2 · addi t2, zero, 3 · addi t3, zero, 4 · addi t4, zero, 5'),
    h('div', { class: 'm00-race-track' },
      h('div', { class: 'm00-chip-card' },
        h('div', { style: { display: 'flex', justifyContent: 'space-between', fontSize: 'var(--fs-sm)' } },
          h('strong', null, 'Chip A (Sederhana, 1 instruksi / 5 tik)'),
          statusA
        ),
        h('div', { class: 'm00-bar-outer' }, barA)
      ),
      h('div', { class: 'm00-chip-card' },
        h('div', { style: { display: 'flex', justifyContent: 'space-between', fontSize: 'var(--fs-sm)' } },
          h('strong', null, 'Chip B (Pipeline, 5 tahap)'),
          statusB
        ),
        h('div', { class: 'm00-bar-outer' }, barB)
      )
    ),
    sameBanner
  );

  return {
    destroy() {
      if (timer) window.clearInterval(timer);
      narrator.destroy();
      el.replaceChildren();
    },
  };
}
