import { h } from '../../ui/dom.js';
import { createNarrator } from '../../ui/narrator.js';

const PILLARS = [
  { id: 'open', title: 'Terbuka & Bebas Royalti', summary: 'Siapa pun boleh merancang chip RISC-V tanpa membayar lisensi; dikelola oleh RISC-V International.' },
  { id: 'mod', title: 'Modular Sejak Awal', summary: 'Mulai dari basis kecil (RV32I: 40 instruksi), lalu tambah ekstensi M, A, F, D, atau C sesuai kebutuhan.' },
  { id: 'clean', title: 'Sederhana & Bersih', summary: 'Dirancang mulai 2010 di UC Berkeley tanpa beban kompatibilitas historis puluhan tahun.' },
  { id: 'eco', title: 'Ekosistem Terbuka Luas', summary: 'Didukung kompiler GCC & LLVM, OS Linux, serta simulator RARS, Ripes, Spike, dan QEMU.' },
];

/**
 * Memasang stage S3 (4 pilar keunggulan RISC-V) untuk M05 S3.
 * @param {HTMLElement} el - Kontainer stage S3.
 * @returns {{ destroy: () => void }} API widget.
 */
export function mountS3Why(el) {
  const scene = el.closest('.scene');
  const narrator = createNarrator(
    scene?.querySelector('[data-narrator]'),
    'Klik salah satu pilar untuk melihat mengapa RISC-V berkembang pesat di pendidikan dan riset.'
  );

  let active = 'open';
  const cards = PILLARS.map((p) =>
    h('button', {
      type: 'button',
      class: 'm05-card',
      style: { textAlign: 'left', cursor: 'pointer' },
      'aria-pressed': p.id === active ? 'true' : 'false',
      onClick: () => {
        active = p.id;
        cards.forEach((c, idx) => {
          const isAct = PILLARS[idx].id === active;
          c.setAttribute('aria-pressed', isAct ? 'true' : 'false');
          c.style.borderColor = isAct ? 'var(--primary)' : 'var(--border)';
        });
        narrator.say(`${p.title}: ${p.summary}`);
      },
    },
      h('strong', null, p.title),
      h('p', { style: { margin: '6px 0 0', fontSize: 'var(--fs-xs)', color: 'var(--text-muted)' } }, p.summary)
    )
  );
  cards[0].style.borderColor = 'var(--primary)';

  el.replaceChildren(h('div', { class: 'm05-cards-grid' }, ...cards));

  return {
    destroy() {
      narrator.destroy();
      el.replaceChildren();
    },
  };
}
