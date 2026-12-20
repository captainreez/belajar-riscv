import { initPage } from '../app/shell.js';
import { lazyMount, qs } from '../ui/dom.js';
import { mountFlipcards } from '../ui/flipcard.js';
import { QUIZ_M01 } from './m01/quiz-data.js';
import { mountS1Bits } from './m01/s1-bits.js';
import { mountS2Hex } from './m01/s2-hex.js';
import { mountS3Twos } from './m01/s3-twos.js';
import { mountS4Add } from './m01/s4-add.js';
import { mountS5Extend } from './m01/s5-extend.js';
import { mountS6Endian } from './m01/s6-endian.js';
import { mountS7Ascii } from './m01/s7-ascii.js';

initPage({ moduleId: 'm01', quizzes: QUIZ_M01 });

lazyMount('[data-interactive="s1"]', mountS1Bits);
lazyMount('[data-interactive="s2"]', mountS2Hex);
lazyMount('[data-interactive="s3"]', mountS3Twos);
lazyMount('[data-interactive="s4"]', mountS4Add);
lazyMount('[data-interactive="s5"]', mountS5Extend);
lazyMount('[data-interactive="s6"]', mountS6Endian);
lazyMount('[data-interactive="s7"]', mountS7Ascii);

const misHost = qs('#m01-mis-cards');
if (misHost) {
  mountFlipcards(misHost, [
    {
      myth: 'Bit paling kiri (MSB) hanya penanda tanda, sedangkan bit sisanya tetap bernilai positif (sign-magnitude).',
      fact: 'Pada two’s complement, MSB berbobot −2^(n−1). Karena itu −1 direpresentasikan sebagai semua bit bernilai 1 (0xFF pada 8-bit).',
    },
    {
      myth: 'Carry dan overflow selalu berarti hal yang sama.',
      fact: 'Carry menandai luapan bilangan unsigned, sedangkan overflow menandai hasil bertanda (signed) keluar dari rentang. Keduanya bisa terjadi terpisah.',
    },
    {
      myth: 'Little-endian membalik urutan bit di dalam satu byte.',
      fact: 'Yang dibalik hanyalah urutan byte dalam satu word/halfword. Urutan bit di dalam tiap byte tetap sama.',
    },
  ]);
}
