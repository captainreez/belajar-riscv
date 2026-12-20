import { h } from '../../ui/dom.js';
import { createNarrator } from '../../ui/narrator.js';
import { mountMiniSim } from '../../ui/mini-sim.js';

const X0_PROGRAM = `addi x0, x0, 5
addi t0, x0, 7`;

const PSEUDO_TABLE = [
  ['nop', 'addi x0, x0, 0', 'Tidak melakukan apa-apa (tulis ke x0)'],
  ['mv rd, rs', 'addi rd, rs, 0', 'Salin register dengan menambah 0'],
  ['j label', 'jal x0, label', 'Lompat tanpa menyimpan alamat kembali'],
  ['li rd, k', 'addi rd, x0, k', 'Muat konstanta kecil dari 0 + k'],
  ['beqz rs, L', 'beq rs, x0, L', 'Cabang jika rs sama dengan nol'],
];

/**
 * Memasang stage S3 (Mini-sim demonstrasi x0 selalu nol + tabel pemanfaatan x0) untuk M06 S3.
 * @param {HTMLElement} el - Kontainer stage S3.
 * @returns {{ destroy: () => void }} API widget.
 */
export function mountS3X0(el) {
  const scene = el.closest('.scene');
  const narrator = createNarrator(
    scene?.querySelector('[data-narrator]'),
    'Klik Step → dua kali untuk melihat tulisan ke x0 diabaikan, sementara t0 (x5) berubah menjadi 0x00000007.'
  );

  const simHost = h('div');
  const lockNote = h('div', { class: 'callout callout--info', style: { marginBlock: 'var(--sp-3)' } },
    h('div', null,
      h('div', { class: 'callout__title' }, 'x0 Terkunci Permanen di 0'),
      h('p', { style: { margin: 0, fontSize: 'var(--fs-sm)' } }, 'Menulis ke x0 selalu memantul tanpa efek; membacanya selalu mengembalikan 0x00000000.')
    )
  );

  const simApi = mountMiniSim(simHost, {
    source: X0_PROGRAM,
    abi: false,
    testIdPrefix: 'm06-x0sim',
    regTestIdPrefix: 'm06-reg',
    onStep: (res) => {
      if (!res) return;
      if (res.decoded?.mnemonic === 'addi' && res.decoded?.rd === 0) {
        narrator.say('Nilai 5 memantul dari x0! Register x0 tetap 0x00000000.', 'warn');
      } else if (res.decoded?.rd === 5) {
        narrator.say('addi x5, x0, 7 membaca x0 (= 0) + 7 → x5 (t0) menjadi 0x00000007.', 'ok');
      }
    },
  });

  const tableWrap = h('div', { tabindex: '0', role: 'region', 'aria-label': 'Pemanfaatan x0 pada pseudo-instruksi', style: { overflowX: 'auto' } },
    h('table', { class: 'm06-table' },
      h('thead', null, h('tr', null, h('th', null, 'Pseudo'), h('th', null, 'Ekspansi Asli'), h('th', null, 'Keterangan'))),
      h('tbody', null,
        ...PSEUDO_TABLE.map(([p, ex, desc]) => h('tr', null, h('td', null, p), h('td', null, ex), h('td', null, desc)))
      )
    )
  );

  el.replaceChildren(simHost, lockNote, tableWrap);

  return {
    destroy() {
      simApi.destroy();
      narrator.destroy();
      el.replaceChildren();
    },
  };
}
