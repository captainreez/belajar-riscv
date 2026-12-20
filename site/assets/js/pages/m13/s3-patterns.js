import { h } from '../../ui/dom.js';
import { createNarrator } from '../../ui/narrator.js';

const PATTERNS = [
  { title: '1. Pasang breakpoint di awal loop', desc: 'Klik nomor baris di gutter tepat pada instruksi pertama di dalam loop untuk memeriksa kondisi tiap iterasi.' },
  { title: '2. Amati register yang berubah', desc: 'Sorotan warna menandai register yang baru ditulis di langkah terakhir.' },
  { title: '3. Gunakan tombol Mundur', desc: 'Saat nilai tiba-tiba salah, klik Mundur untuk melihat keadaan persis sebelum instruksi terakhir.' },
  { title: '4. Cek sp sebelum & sesudah fungsi', desc: 'Pastikan sp kembali ke 0x7FFFEFFC setelah fungsi selesai agar tidak terjadi stack leak.' },
];

/**
 * Memasang stage S3 (4 kebiasaan debugging) untuk M13.
 * @param {HTMLElement} el - Kontainer stage S3.
 * @returns {{ destroy: () => void }} API widget.
 */
export function mountS3Patterns(el) {
  const scene = el.closest('.scene');
  const narrator = createNarrator(
    scene?.querySelector('[data-narrator]'),
    'Klik salah satu kartu pola debugging untuk membaca tips praktisnya.'
  );

  el.replaceChildren(
    h('div', { class: 'm13-patterns' },
      ...PATTERNS.map((p) =>
        h('button', {
          type: 'button',
          class: 'm13-mission-card',
          style: 'text-align:left; cursor:pointer;',
          onClick: () => narrator.say(`${p.title}: ${p.desc}`, 'info'),
        },
          h('strong', null, p.title),
          h('p', { style: 'margin:0; font-size:var(--fs-xs);' }, p.desc)
        )
      )
    )
  );

  return {
    destroy() {
      narrator.destroy();
      el.replaceChildren();
    },
  };
}
