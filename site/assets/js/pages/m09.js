import { initPage } from '../app/shell.js';
import { lazyMount, qs } from '../ui/dom.js';
import { mountFlipcards } from '../ui/flipcard.js';
import { QUIZ_M09 } from './m09/quiz-data.js';
import { mountS1Bytes } from './m09/s1-bytes.js';
import { mountS2Effective } from './m09/s2-effective.js';
import { mountS3LoadSizes } from './m09/s3-load-sizes.js';
import { mountS4Store } from './m09/s4-store.js';
import { mountS5Alignment } from './m09/s5-alignment.js';
import { mountS6Memmap } from './m09/s6-memmap.js';
import { mountS7Array } from './m09/s7-array.js';

initPage({ moduleId: 'm09', quizzes: QUIZ_M09 });

lazyMount('[data-interactive="s1"]', mountS1Bytes);
lazyMount('[data-interactive="s2"]', mountS2Effective);
lazyMount('[data-interactive="s3"]', mountS3LoadSizes);
lazyMount('[data-interactive="s4"]', mountS4Store);
lazyMount('[data-interactive="s5"]', mountS5Alignment);
lazyMount('[data-interactive="s6"]', mountS6Memmap);
lazyMount('[data-interactive="s7"]', mountS7Array);

const misHost = qs('#m09-mis-cards');
if (misHost) {
  mountFlipcards(misHost, [
    {
      myth: 'CPU otomatis mengecek batas array saat menjalankan lw.',
      fact: 'Perangkat keras tidak tahu panjang array; programmer atau kompiler bertanggung jawab menjaga indeks tetap di dalam batas.',
    },
    {
      myth: 'Instruksi lb dan lbu memberi hasil yang sama saja.',
      fact: 'Untuk byte bernilai ≥ 0x80 (bit ke-7 = 1), lb menghasilkan bilangan negatif (sign-extend) sedangkan lbu menghasilkan positif (zero-extend).',
    },
    {
      myth: 'Indeks array i dapat langsung dijumlahkan ke alamat dasar untuk lw.',
      fact: 'Memori dialamati per byte, sehingga indeks elemen 4-byte harus dikali 4 terlebih dahulu (slli t1, t0, 2).',
    },
  ]);
}
