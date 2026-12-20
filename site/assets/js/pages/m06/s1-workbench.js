import { h } from '../../ui/dom.js';
import { createNarrator } from '../../ui/narrator.js';
import { isReducedMotion } from '../../app/settings.js';

/**
 * Memasang stage S1 (Analogi meja kerja register vs rak buku memori) untuk M06 S1.
 * @param {HTMLElement} el - Kontainer stage S1.
 * @returns {{ destroy: () => void }} API widget.
 */
export function mountS1Workbench(el) {
  const scene = el.closest('.scene');
  const narrator = createNarrator(
    scene?.querySelector('[data-narrator]'),
    'Klik tombol akses Register vs Memori untuk membandingkan kecepatan kerja CPU.'
  );

  let timer = null;
  const regBar = h('div', { style: { height: '14px', width: '0%', background: 'var(--success)', borderRadius: 'var(--r-sm)' } });
  const memBar = h('div', { style: { height: '14px', width: '0%', background: 'var(--warning)', borderRadius: 'var(--r-sm)' } });
  const regStat = h('span', { class: 'mono', style: { fontSize: 'var(--fs-xs)' } }, 'Siap (≈1 siklus ilustratif)');
  const memStat = h('span', { class: 'mono', style: { fontSize: 'var(--fs-xs)' } }, 'Siap (puluhan–ratusan siklus ilustratif)');

  function runAccess(kind) {
    if (timer) clearTimeout(timer);
    if (kind === 'reg') {
      regBar.style.width = '100%';
      regStat.textContent = 'Selesai dalam ≈1 siklus! Data langsung di meja kerja CPU.';
      narrator.say('Akses register sangat cepat (≈1 siklus ilustratif), tetapi kapasitasnya hanya 32 kotak.', 'ok');
    } else if (isReducedMotion()) {
      memBar.style.width = '100%';
      memStat.textContent = 'Selesai (~100 siklus ilustratif — jauh lebih lambat dari register).';
      narrator.say('Akses memori utama menempuh perjalanan jauh lebih lama (puluhan–ratusan siklus).', 'warn');
    } else {
      memBar.style.width = '18%';
      memStat.textContent = 'Mengambil buku dari gudang memori...';
      timer = setTimeout(() => {
        memBar.style.width = '100%';
        memStat.textContent = 'Selesai (~100 siklus ilustratif — jauh lebih lambat dari register).';
        narrator.say('Akses memori utama menempuh perjalanan jauh lebih lama (puluhan–ratusan siklus).', 'warn');
      }, 650);
    }
  }

  el.replaceChildren(
    h('div', { class: 'm06-controls' },
      h('button', { type: 'button', class: 'btn btn--sm', onClick: () => runAccess('reg') }, 'Ambil dari Register (Meja Kerja)'),
      h('button', { type: 'button', class: 'btn btn--ghost btn--sm', onClick: () => runAccess('mem') }, 'Ambil dari Memori (Rak Gudang)'),
      h('button', {
        type: 'button', class: 'btn btn--ghost btn--sm',
        onClick: () => {
          if (timer) clearTimeout(timer);
          regBar.style.width = '0%'; memBar.style.width = '0%';
          regStat.textContent = 'Siap (≈1 siklus ilustratif)';
          memStat.textContent = 'Siap (puluhan–ratusan siklus ilustratif)';
          narrator.say('Klik tombol akses Register vs Memori untuk membandingkan kecepatan kerja CPU.');
        },
      }, 'Reset')
    ),
    h('div', { class: 'm06-two-col' },
      h('div', { class: 'm06-panel' },
        h('strong', null, 'Meja Kerja CPU: 32 Register'),
        h('p', { style: { margin: 0, fontSize: 'var(--fs-xs)', color: 'var(--text-muted)' } }, 'Sangat cepat, tepat di samping ALU, kapasitas kecil (32 × 32-bit).'),
        h('div', { style: { background: 'var(--surface-2)', borderRadius: 'var(--r-sm)', overflow: 'hidden' } }, regBar),
        regStat
      ),
      h('div', { class: 'm06-panel' },
        h('strong', null, 'Rak Gudang: Memori Utama (RAM)'),
        h('p', { style: { margin: 0, fontSize: 'var(--fs-xs)', color: 'var(--text-muted)' } }, 'Kapasitas sangat besar (GiB), tetapi butuh puluhan–ratusan siklus.'),
        h('div', { style: { background: 'var(--surface-2)', borderRadius: 'var(--r-sm)', overflow: 'hidden' } }, memBar),
        memStat
      )
    )
  );

  return {
    destroy() {
      if (timer) clearTimeout(timer);
      narrator.destroy();
      el.replaceChildren();
    },
  };
}
