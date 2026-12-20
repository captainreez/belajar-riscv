import { initPage } from '../app/shell.js';
import { lazyMount, qs } from '../ui/dom.js';
import { mountFlipcards } from '../ui/flipcard.js';
import { QUIZ_M13 } from './m13/quiz-data.js';
import { mountS1Sim } from './m13/s1-sim.js';
import { mountS2Missions } from './m13/s2-missions.js';
import { mountS3Patterns } from './m13/s3-patterns.js';
import { mountS4Share } from './m13/s4-share.js';

initPage({ moduleId: 'm13', quizzes: QUIZ_M13 });

lazyMount('[data-interactive="s1"]', mountS1Sim);
lazyMount('[data-interactive="s2"]', mountS2Missions);
lazyMount('[data-interactive="s3"]', mountS3Patterns);
lazyMount('[data-interactive="s4"]', mountS4Share);

const misHost = qs('#m13-mis-cards');
if (misHost) {
  mountFlipcards(misHost, [
    {
      myth: 'Breakpoint menghentikan program sesudah baris itu dieksekusi.',
      fact: 'Breakpoint berhenti tepat SEBELUM instruksi di baris tersebut dijalankan, sehingga kamu bisa mengecek nilai inputnya.',
    },
    {
      myth: 'Jika lupa ecall exit, CPU otomatis berhenti dengan status exit 0.',
      fact: 'Tanpa ecall 10, PC terus maju hingga melewati instruksi terakhir dan berhenti dengan status end-of-text.',
    },
  ]);
}
