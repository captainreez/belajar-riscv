import { initPage } from '../app/shell.js';
import { lazyMount, qs } from '../ui/dom.js';
import { mountFlipcards } from '../ui/flipcard.js';
import { QUIZ_M07 } from './m07/quiz-data.js';
import { mountS1Anatomy } from './m07/s1-anatomy.js';
import { mountS2Formats } from './m07/s2-formats.js';
import { mountS3ImmMap } from './m07/s3-imm-map.js';
import { mountS4Encoder } from './m07/s4-encoder.js';
import { mountS5Decoder } from './m07/s5-decoder.js';
import { mountS6Bitflip } from './m07/s6-bitflip.js';

initPage({ moduleId: 'm07', quizzes: QUIZ_M07 });

lazyMount('[data-interactive="s1"]', mountS1Anatomy);
lazyMount('[data-interactive="s2"]', mountS2Formats);
lazyMount('[data-interactive="s3"]', mountS3ImmMap);
lazyMount('[data-interactive="s4"]', mountS4Encoder);
lazyMount('[data-interactive="s5"]', mountS5Decoder);
lazyMount('[data-interactive="s6"]', mountS6Bitflip);

const misHost = qs('#m07-mis-cards');
if (misHost) {
  mountFlipcards(misHost, [
    {
      myth: 'Offset pada instruksi branch dihitung dalam satuan jumlah instruksi.',
      fact: 'Offset branch selalu dihitung dalam satuan byte (kelipatan 2) relatif terhadap PC instruksi branch tersebut.',
    },
    {
      myth: 'Instruksi lui menerima konstanta 32-bit penuh.',
      fact: 'lui hanya memuat 20 bit atas (imm[31:12]) dan mengisi 12 bit terbawah dengan nol.',
    },
    {
      myth: 'Semua bit immediate selalu tersusun berurutan di dalam 32 bit instruksi.',
      fact: 'Pada format B dan J, urutan bit immediate dipecah dan disusun ulang agar bit tanda tetap di bit 31 dan field register tidak berpindah.',
    },
  ]);
}
