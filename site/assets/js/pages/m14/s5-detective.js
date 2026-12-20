import { h } from '../../ui/dom.js';
import { createNarrator } from '../../ui/narrator.js';

const FAULTS = [
  {
    sig: 'RegWrite',
    stuck: 'RegWrite = 0',
    symptom: 'x5, x6, x7, x8 semuanya tetap 0! Instruksi store tetap berjalan, tetapi tidak ada satu pun register yang tertulis.',
    explain: 'RegWrite = 0 memblokir penulisan ke Register File untuk add, addi, dan lw; hanya sw dan beq yang tidak terpengaruh.',
  },
  {
    sig: 'ALUSrcB',
    stuck: 'ALUSrcB = rs2',
    symptom: 'addi x5, x0, 7 tidak memakai immediate 7, melainkan membaca register rs2 (x0) sehingga x5 = 0.',
    explain: 'ALUSrcB yang macet di rs2 membuat semua instruksi immediate (addi, lw, sw) gagal memakai offset immediate.',
  },
  {
    sig: 'MemWrite',
    stuck: 'MemWrite = 1',
    symptom: 'Setiap instruksi (termasuk addi/add) ikut menulis ke Memori Data dan menimpa isi memori!',
    explain: 'MemWrite = 1 terus-menerus merusak isi Memori Data pada alamat ALUResult.',
  },
  {
    sig: 'ResultSrc',
    stuck: 'ResultSrc = ALU',
    symptom: 'lw x6, 0(x2) menulis alamat memori (0x7FFFEFFC) ke x6, bukan nilai 7 yang ada di memori!',
    explain: 'ResultSrc yang macet di ALU mengabaikan hasil bacaan Memori Data saat lw.',
  },
  {
    sig: 'Branch',
    stuck: 'Branch = 0',
    symptom: 'beq x5, x6, lewat tidak pernah melompat meski x5 == x6, sehingga addi x7, x0, 1 ikut dieksekusi (x7 = 1).',
    explain: 'Branch = 0 mematikan logika pengambilan cabang pada PCSrc.',
  },
];

/**
 * Memasang stage S5 (Detektif bug sinyal kontrol) untuk M14.
 * @param {HTMLElement} el - Kontainer stage S5.
 * @returns {{ destroy: () => void }} API widget.
 */
export function mountS5Detective(el) {
  const scene = el.closest('.scene');
  const narrator = createNarrator(
    scene?.querySelector('[data-narrator]'),
    'Bandingkan hasil eksekusi CPU rusak vs CPU normal, lalu pilih sinyal kontrol yang menurutmu rusak.'
  );

  const params = typeof location !== 'undefined' ? new URLSearchParams(location.search) : null;
  const forced = params?.get('fault');
  let activeIdx = Math.max(0, FAULTS.findIndex((f) => f.sig === forced));
  if (forced && FAULTS.findIndex((f) => f.sig === forced) === -1) activeIdx = 0;

  const symptomEl = h('p', { style: 'margin:0; font-size:var(--fs-xs);' });
  const resultEl = h('span', { class: 'reg', 'data-testid': 'm14-fault-result' }, 'Pilih sinyal yang dicurigai');

  function render() {
    const f = FAULTS[activeIdx];
    symptomEl.textContent = `Gejala CPU rusak: ${f.symptom}`;
    resultEl.textContent = 'Pilih sinyal yang dicurigai';
  }

  function guess(sig) {
    const f = FAULTS[activeIdx];
    if (sig === f.sig) {
      resultEl.textContent = `Benar! (${f.stuck})`;
      narrator.say(`Tepat! ${f.explain}`, 'ok');
    } else {
      resultEl.textContent = `Belum tepat (${sig} bukan penyebab gejala ini)`;
      narrator.say(`Bukan ${sig}. Perhatikan komponen mana yang gagal: ${f.symptom}`, 'warn');
    }
  }

  el.replaceChildren(
    h('div', { class: 'm14-panel' },
      h('strong', null, 'Program uji: addi x5,x0,7 · sw x5,0(x2) · lw x6,0(x2) · beq x5,x6,lewat · addi x7,x0,1'),
      symptomEl,
      h('div', { class: 'm14-controls', style: 'margin-bottom:0;' },
        ...FAULTS.map((f) =>
          h('button', {
            type: 'button', class: 'btn btn--ghost btn--sm',
            'data-testid': `m14-fault-${f.sig}`,
            onClick: () => guess(f.sig),
          }, f.sig)
        ),
        h('button', {
          type: 'button', class: 'btn btn--sm',
          onClick: () => {
            activeIdx = (activeIdx + 1) % FAULTS.length;
            render();
            narrator.say('Ronde baru dimuat — amati gejalanya.', 'info');
          },
        }, 'Ronde Berikutnya')
      ),
      resultEl
    )
  );

  render();

  return {
    destroy() {
      narrator.destroy();
      el.replaceChildren();
    },
  };
}
