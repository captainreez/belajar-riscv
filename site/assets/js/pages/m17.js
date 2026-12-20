import { initPage } from '../app/shell.js';
import { lazyMount, qs } from '../ui/dom.js';
import { mountFlipcards } from '../ui/flipcard.js';
import { QUIZ_M17 } from './m17/quiz-data.js';
import { mountS1Pyramid } from './m17/s1-pyramid.js';
import { mountS2Locality } from './m17/s2-locality.js';
import { mountS3Addr } from './m17/s3-addr.js';
import { mountS4Sim } from './m17/s4-sim.js';
import { mountS5Amat } from './m17/s5-amat.js';

initPage({ moduleId: 'm17', quizzes: QUIZ_M17 });

lazyMount('[data-interactive="s1"]', mountS1Pyramid);
lazyMount('[data-interactive="s2"]', mountS2Locality);
lazyMount('[data-interactive="s3"]', mountS3Addr);
lazyMount('[data-interactive="s4"]', mountS4Sim);
lazyMount('[data-interactive="s5"]', mountS5Amat);

const misHost = qs('#m17-mis-cards');
if (misHost) {
  mountFlipcards(misHost, [
    {
      myth: 'Cache yang lebih besar pasti menghapus seluruh cache miss.',
      fact: 'Compulsory miss (cold miss) tetap terjadi saat sebuah blok memori diakses untuk pertama kalinya.',
    },
    {
      myth: 'Direct-mapped berarti alamat memori dipetakan langsung ke memori utama tanpa cache.',
      fact: 'Direct-mapped artinya setiap blok memori hanya memiliki tepat 1 lokasi (set × 1 way) yang boleh ditempati di cache.',
    },
  ]);
}
