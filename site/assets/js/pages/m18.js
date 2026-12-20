import { initPage } from '../app/shell.js';
import { lazyMount, qs } from '../ui/dom.js';
import { mountFlipcards } from '../ui/flipcard.js';
import { QUIZ_M18 } from './m18/quiz-data.js';
import { mountS1Iron } from './m18/s1-iron.js';
import { mountS2Factors } from './m18/s2-factors.js';
import { mountS3Cpi } from './m18/s3-cpi.js';
import { mountS4Amdahl } from './m18/s4-amdahl.js';
import { mountS5Duel } from './m18/s5-duel.js';

initPage({ moduleId: 'm18', quizzes: QUIZ_M18 });

lazyMount('[data-interactive="s1"]', mountS1Iron);
lazyMount('[data-interactive="s2"]', mountS2Factors);
lazyMount('[data-interactive="s3"]', mountS3Cpi);
lazyMount('[data-interactive="s4"]', mountS4Amdahl);
lazyMount('[data-interactive="s5"]', mountS5Duel);

const misHost = qs('#m18-mis-cards');
if (misHost) {
  mountFlipcards(misHost, [
    {
      myth: 'Frekuensi GHz lebih tinggi pasti membuat program selesai lebih cepat.',
      fact: 'Waktu eksekusi ditentukan oleh IC × CPI × T. CPU ber-GHz tinggi dengan CPI besar atau IC tinggi bisa tetap lebih lambat.',
    },
    {
      myth: 'Mempercepat satu bagian program 100× mempercepat seluruh program 100×.',
      fact: 'Menurut Hukum Amdahl, bagian program yang tidak dipercepat (1 − f) menjadi batas maksimum speedup.',
    },
  ]);
}
