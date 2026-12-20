import { initPage } from '../app/shell.js';
import { h, qs } from '../ui/dom.js';
import { icon } from '../ui/icons.js';
import { mountBitRow } from '../ui/bitrow.js';
import { mountNumberInput } from '../ui/number-input.js';
import { mountStepper } from '../ui/stepper.js';
import { createNarrator } from '../ui/narrator.js';
import { attachTooltip } from '../ui/tooltip.js';
import { mountTabs } from '../ui/tabs.js';
import { mountSegmented, mountSlider, mountToggle } from '../ui/controls.js';
import { mountFlipcards } from '../ui/flipcard.js';
import { mountQuiz } from '../ui/quiz.js';

initPage({});

const narrator = createNarrator(qs('#gal-narrator'), 'Coba klik komponen di atas untuk melihat pembaruan narasi.');

mountBitRow(qs('#gal-bitrow-edit'), {
  width: 8,
  value: 0x2A,
  editable: true,
  showIndex: true,
  testIdPrefix: 'gal-bit8',
  ariaLabel: 'Contoh bitrow 8-bit dapat diedit',
  onChange: (val, bit) => narrator.say(`Bit ${bit} dibalik. Nilai baru: 0x${val.toString(16).toUpperCase().padStart(2, '0')} (${val}).`, 'ok'),
});

mountBitRow(qs('#gal-bitrow-fields'), {
  width: 32,
  value: 0x002081B3,
  editable: false,
  showIndex: true,
  testIdPrefix: 'gal-bit32',
  ariaLabel: 'Contoh bitrow 32-bit instruksi R-type',
  fields: [
    { name: 'funct7', hi: 31, lo: 25, colorKey: 'funct7' },
    { name: 'rs2', hi: 24, lo: 20, colorKey: 'rs2' },
    { name: 'rs1', hi: 19, lo: 15, colorKey: 'rs1' },
    { name: 'funct3', hi: 14, lo: 12, colorKey: 'funct3' },
    { name: 'rd', hi: 11, lo: 7, colorKey: 'rd' },
    { name: 'opcode', hi: 6, lo: 0, colorKey: 'opcode' },
  ],
});

mountNumberInput(qs('#gal-numinput'), {
  bits: 8,
  signed: true,
  value: 42,
  testIdPrefix: 'gal-num',
  onChange: (val) => narrator.say(`Input angka diubah ke 0x${val.toString(16).toUpperCase().padStart(2, '0')}.`),
});

mountStepper(qs('#gal-stepper'), {
  total: 5,
  autoplayMs: 700,
  label: (i, t) => `Tahap ${['IF', 'ID', 'EX', 'MEM', 'WB'][i]} (${i + 1}/${t})`,
  onStep: (i) => narrator.say(`Stepper berpindah ke tahap ${['IF', 'ID', 'EX', 'MEM', 'WB'][i]}.`),
});

attachTooltip(qs('#gal-tip-btn'), 'Tooltip aktif saat hover dan fokus keyboard; tekan Esc untuk menutup.');

mountTabs(qs('#gal-tabs'), {
  tabs: [
    { id: 'r', label: 'Format R', content: h('p', null, 'Format R memakai rs1, rs2, dan rd tanpa immediate.') },
    { id: 'i', label: 'Format I', content: h('p', null, 'Format I menyimpan immediate 12-bit pada bit 31:20.') },
    { id: 's', label: 'Format S', content: h('p', null, 'Format S memecah immediate 12-bit untuk menyimpan ke memori.') },
  ],
});

mountSegmented(qs('#gal-seg'), {
  ariaLabel: 'Format tampilan angka',
  value: 'hex',
  options: [
    { value: 'hex', label: 'Heksadesimal' },
    { value: 'dec', label: 'Desimal' },
    { value: 'bin', label: 'Biner' },
  ],
  onChange: (v) => narrator.say(`Format tampilan dipilih: ${v}.`),
});

mountSlider(qs('#gal-slider'), {
  label: 'Frekuensi clock',
  min: 1,
  max: 5,
  step: 0.5,
  value: 2,
  formatValue: (v) => `${v} GHz`,
  onChange: (v) => narrator.say(`Frekuensi diatur ke ${v} GHz.`),
});

mountToggle(qs('#gal-toggle'), {
  label: 'Forwarding aktif',
  pressed: true,
  onChange: (on) => narrator.say(on ? 'Forwarding diaktifkan.' : 'Forwarding dimatikan.', on ? 'ok' : 'warn'),
});

mountFlipcards(qs('#gal-flipcards'), [
  {
    myth: 'Register x0 bisa dipakai menyimpan nilai sementara jika butuh.',
    fact: 'Register x0 selalu bernilai 0; penulisan ke x0 selalu diabaikan oleh perangkat keras.',
  },
  {
    myth: 'Semua instruksi RISC-V punya panjang berbeda seperti x86.',
    fact: 'Pada RV32IM dasar, setiap instruksi berukuran tetap 32 bit (4 byte).',
  },
]);

mountQuiz(qs('#gal-quiz'), {
  id: 'gal-demo-quiz',
  mode: 'checkpoint',
  items: [
    {
      type: 'mcq',
      prompt: 'Berapa lebar standar instruksi RV32I?',
      options: ['16 bit', '32 bit', '64 bit'],
      answer: 1,
      explain: 'Instruksi dasar RV32I selalu berukuran 32 bit (4 byte).',
    },
    {
      type: 'bits',
      prompt: 'Nyalakan bit agar nilainya menjadi 5 (0b0101) pada 4-bit:',
      width: 4,
      target: 5,
      explain: '5 = 4 + 1, yaitu bit 2 dan bit 0 menyala (0101).',
    },
    {
      type: 'order',
      prompt: 'Urutkan tiga tahap awal siklus instruksi:',
      items: ['Fetch', 'Decode', 'Execute'],
      explain: 'CPU mengambil instruksi (Fetch), menerjemahkan (Decode), lalu mengeksekusi (Execute).',
    },
  ],
});

const iconsWrap = qs('#gal-icons');
if (iconsWrap) {
  const names = ['play', 'pause', 'step-forward', 'step-back', 'reset', 'info', 'check', 'x', 'hint', 'sun', 'moon', 'menu', 'search', 'copy', 'link', 'zoom-in', 'zoom-out', 'expand'];
  iconsWrap.replaceChildren(
    ...names.map((n) => h('span', { class: 'reg', title: n }, icon(n), h('span', null, n)))
  );
}
