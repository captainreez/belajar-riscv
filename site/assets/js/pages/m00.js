import { initPage } from '../app/shell.js';
import { lazyMount, qs } from '../ui/dom.js';
import { mountFlipcards } from '../ui/flipcard.js';
import { QUIZ_M00 } from './m00/quiz-data.js';
import { mountS1Abstraction } from './m00/s1-abstraction.js';
import { mountS2VonNeumann } from './m00/s2-von-neumann.js';
import { mountS3Cycle } from './m00/s3-cycle.js';
import { mountS4IsaRace } from './m00/s4-isa-race.js';
import { mountS5Journey } from './m00/s5-journey.js';

initPage({ moduleId: 'm00', quizzes: QUIZ_M00 });

lazyMount('[data-interactive="s1"]', mountS1Abstraction);
lazyMount('[data-interactive="s2"]', mountS2VonNeumann);
lazyMount('[data-interactive="s3"]', mountS3Cycle);
lazyMount('[data-interactive="s4"]', mountS4IsaRace);
lazyMount('[data-interactive="s5"]', mountS5Journey);

const misHost = qs('#m00-mis-cards');
if (misHost) {
  mountFlipcards(misHost, [
    {
      myth: 'CPU langsung mengerti bahasa C.',
      fact: 'CPU hanya mengeksekusi machine code biner. Compiler dan assembler yang menerjemahkan bahasa C ke bit instruksi.',
    },
    {
      myth: 'Instruksi disimpan di tempat khusus yang terpisah total dari data.',
      fact: 'Pada konsep stored-program, instruksi dan data tinggal di memori utama yang sama (cache CPU dapat memisahkannya untuk kecepatan).',
    },
    {
      myth: 'Prosesor yang lebih cepat pasti memakai daftar instruksi berbeda.',
      fact: 'Kecepatan sering berasal dari mikroarsitektur yang lebih canggih (seperti pipelining), sementara ISA-nya tetap sama.',
    },
  ]);
}
