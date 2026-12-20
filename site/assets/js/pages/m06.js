import { initPage } from '../app/shell.js';
import { lazyMount, qs } from '../ui/dom.js';
import { mountFlipcards } from '../ui/flipcard.js';
import { QUIZ_M06 } from './m06/quiz-data.js';
import { mountS1Workbench } from './m06/s1-workbench.js';
import { mountS2AbiGrid } from './m06/s2-abi-grid.js';
import { mountS3X0 } from './m06/s3-x0.js';
import { mountS4Pc } from './m06/s4-pc.js';
import { mountS5AbiGame } from './m06/s5-abi-game.js';
import { mountS6Regfile } from './m06/s6-regfile.js';

initPage({ moduleId: 'm06', quizzes: QUIZ_M06 });

lazyMount('[data-interactive="s1"]', mountS1Workbench);
lazyMount('[data-interactive="s2"]', mountS2AbiGrid);
lazyMount('[data-interactive="s3"]', mountS3X0);
lazyMount('[data-interactive="s4"]', mountS4Pc);
lazyMount('[data-interactive="s5"]', mountS5AbiGame);
lazyMount('[data-interactive="s6"]', mountS6Regfile);

const misHost = qs('#m06-mis-cards');
if (misHost) {
  mountFlipcards(misHost, [
    {
      myth: 'x0 hanya register biasa yang kebetulan berisi nilai nol di awal program.',
      fact: 'x0 terhubung permanen (hardwired) ke nol di perangkat keras: segala tulisan ke x0 diabaikan.',
    },
    {
      myth: 'Caller-saved berarti nilai di register tersebut aman setelah memanggil fungsi.',
      fact: 'Justru kebalikannya: register caller-saved bebas diubah oleh fungsi terpanggil, sehingga pemanggil wajib menyimpannya lebih dulu jika masih diperlukan.',
    },
  ]);
}
