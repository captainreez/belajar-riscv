import { initPage } from '../app/shell.js';
import { lazyMount, qs } from '../ui/dom.js';
import { mountFlipcards } from '../ui/flipcard.js';
import { QUIZ_M10 } from './m10/quiz-data.js';
import { mountS1Pc } from './m10/s1-pc.js';
import { mountS2Branch } from './m10/s2-branch.js';
import { mountS3Offset } from './m10/s3-offset.js';
import { mountS4IfElse } from './m10/s4-ifelse.js';
import { mountS5Loop } from './m10/s5-loop.js';
import { mountS6Jal } from './m10/s6-jal.js';

initPage({ moduleId: 'm10', quizzes: QUIZ_M10 });

lazyMount('[data-interactive="s1"]', mountS1Pc);
lazyMount('[data-interactive="s2"]', mountS2Branch);
lazyMount('[data-interactive="s3"]', mountS3Offset);
lazyMount('[data-interactive="s4"]', mountS4IfElse);
lazyMount('[data-interactive="s5"]', mountS5Loop);
lazyMount('[data-interactive="s6"]', mountS6Jal);

const misHost = qs('#m10-mis-cards');
if (misHost) {
  mountFlipcards(misHost, [
    {
      myth: 'Instruksi branch otomatis menyimpan alamat kembali ke ra.',
      fact: 'Hanya jal dan jalr yang menulis PC + 4 ke register tujuan rd. Branch tidak menyimpan alamat kembali.',
    },
    {
      myth: 'Offset branch pada RISC-V dihitung dari instruksi berikutnya (PC + 4).',
      fact: 'Pada RISC-V, offset branch selalu dihitung relatif terhadap alamat instruksi branch itu sendiri (PC).',
    },
  ]);
}
