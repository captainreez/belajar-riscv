import { initPage } from '../app/shell.js';
import { lazyMount, qs } from '../ui/dom.js';
import { mountFlipcards } from '../ui/flipcard.js';
import { QUIZ_M16 } from './m16/quiz-data.js';
import { mountS1Raw } from './m16/s1-raw.js';
import { mountS2Forwarding } from './m16/s2-forwarding.js';
import { mountS3Control } from './m16/s3-control.js';
import { mountS4Reorder } from './m16/s4-reorder.js';
import { mountS5Predictor } from './m16/s5-predictor.js';

initPage({ moduleId: 'm16', quizzes: QUIZ_M16 });

lazyMount('[data-interactive="s1"]', mountS1Raw);
lazyMount('[data-interactive="s2"]', mountS2Forwarding);
lazyMount('[data-interactive="s3"]', mountS3Control);
lazyMount('[data-interactive="s4"]', mountS4Reorder);
lazyMount('[data-interactive="s5"]', mountS5Predictor);

const misHost = qs('#m16-mis-cards');
if (misHost) {
  mountFlipcards(misHost, [
    {
      myth: 'Forwarding menghilangkan seluruh stall data hazard.',
      fact: 'Forwarding menghilangkan stall ALU-ke-ALU, tetapi load-use hazard tetap membutuhkan 1 siklus stall karena data load baru siap setelah MEM.',
    },
    {
      myth: 'Prediksi cabang membuat CPU tidak perlu mengecek kondisi cabang.',
      fact: 'CPU tetap mengevaluasi kondisi di tahap EX; jika prediksi salah, instruksi yang terlanjur diambil wajib di-flush.',
    },
  ]);
}
