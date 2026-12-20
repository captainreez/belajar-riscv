import { initPage } from '../app/shell.js';
import { lazyMount, qs } from '../ui/dom.js';
import { mountFlipcards } from '../ui/flipcard.js';
import { QUIZ_M05 } from './m05/quiz-data.js';
import { mountS1Contract } from './m05/s1-contract.js';
import { mountS2RiscCisc } from './m05/s2-risc-cisc.js';
import { mountS3Why } from './m05/s3-why.js';
import { mountS4Variant } from './m05/s4-variant.js';
import { mountS5Map } from './m05/s5-map.js';

initPage({ moduleId: 'm05', quizzes: QUIZ_M05 });

lazyMount('[data-interactive="s1"]', mountS1Contract);
lazyMount('[data-interactive="s2"]', mountS2RiscCisc);
lazyMount('[data-interactive="s3"]', mountS3Why);
lazyMount('[data-interactive="s4"]', mountS4Variant);
lazyMount('[data-interactive="s5"]', mountS5Map);

const misHost = qs('#m05-mis-cards');
if (misHost) {
  mountFlipcards(misHost, [
    {
      myth: 'RISC berarti kemampuannya lebih sedikit dibanding CISC.',
      fact: 'RISC hanya memakai instruksi penyusun yang sederhana dan seragam; program apa pun tetap dapat ditulis dan dijalankan penuh.',
    },
    {
      myth: 'RISC-V adalah nama sebuah chip prosesor tertentu.',
      fact: 'RISC-V adalah spesifikasi kontrak (ISA), sedangkan wujud chip nyatanya sangat beragam dari mikrokontroler hingga server.',
    },
    {
      myth: 'ISA terbuka berarti semua desain chip RISC-V wajib open-source.',
      fact: 'Kontrak ISA-nya terbuka dan bebas royalti, namun setiap pembuat chip bebas merilis implementasinya secara terbuka ataupun tertutup.',
    },
  ]);
}
