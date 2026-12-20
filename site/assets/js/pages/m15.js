import { initPage } from '../app/shell.js';
import { lazyMount, qs } from '../ui/dom.js';
import { mountFlipcards } from '../ui/flipcard.js';
import { QUIZ_M15 } from './m15/quiz-data.js';
import { mountS1Laundry } from './m15/s1-laundry.js';
import { mountS2Cut } from './m15/s2-cut.js';
import { mountS3Diagram } from './m15/s3-diagram.js';
import { mountS4Builder } from './m15/s4-builder.js';
import { mountS5Perf } from './m15/s5-perf.js';

initPage({ moduleId: 'm15', quizzes: QUIZ_M15 });

lazyMount('[data-interactive="s1"]', mountS1Laundry);
lazyMount('[data-interactive="s2"]', mountS2Cut);
lazyMount('[data-interactive="s3"]', mountS3Diagram);
lazyMount('[data-interactive="s4"]', mountS4Builder);
lazyMount('[data-interactive="s5"]', mountS5Perf);

const misHost = qs('#m15-mis-cards');
if (misHost) {
  mountFlipcards(misHost, [
    {
      myth: 'Pipelining membuat satu instruksi tunggal selesai lebih cepat.',
      fact: 'Latensi satu instruksi justru sedikit naik karena overhead register pipeline; yang meningkat drastis adalah throughput.',
    },
    {
      myth: 'Semakin banyak tahap pipeline, CPU pasti semakin cepat tanpa batas.',
      fact: 'Overhead register pipeline, ketidakseimbangan tahap, serta stall/flush akibat hazard membatasi jumlah tahap optimal.',
    },
  ]);
}
