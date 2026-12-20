import { initPage } from '../app/shell.js';
import { lazyMount, qs } from '../ui/dom.js';
import { mountFlipcards } from '../ui/flipcard.js';
import { QUIZ_M14 } from './m14/quiz-data.js';
import { mountS1Components } from './m14/s1-components.js';
import { mountS2Paths } from './m14/s2-paths.js';
import { mountS3Flow } from './m14/s3-flow.js';
import { mountS4Control } from './m14/s4-control.js';
import { mountS5Detective } from './m14/s5-detective.js';
import { mountS6Timing } from './m14/s6-timing.js';

initPage({ moduleId: 'm14', quizzes: QUIZ_M14 });

lazyMount('[data-interactive="s1"]', mountS1Components);
lazyMount('[data-interactive="s2"]', mountS2Paths);
lazyMount('[data-interactive="s3"]', mountS3Flow);
lazyMount('[data-interactive="s4"]', mountS4Control);
lazyMount('[data-interactive="s5"]', mountS5Detective);
lazyMount('[data-interactive="s6"]', mountS6Timing);

const misHost = qs('#m14-mis-cards');
if (misHost) {
  mountFlipcards(misHost, [
    {
      myth: 'Komponen datapath yang tidak dipakai oleh suatu instruksi otomatis dimatikan.',
      fact: 'Semua blok kombinasional bekerja di setiap siklus; hanya mux dan sinyal write-enable (RegWrite, MemWrite) yang mengabaikan hasil yang tidak diperlukan.',
    },
    {
      myth: 'Single-cycle berarti setiap instruksi berjalan secepat mungkin sesuai jalurnya.',
      fact: 'Semua instruksi dipaksa memakai periode clock yang sama dengan instruksi terlama (jalur kritis lw = 750 ps).',
    },
  ]);
}
