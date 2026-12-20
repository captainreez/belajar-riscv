import { initPage } from '../app/shell.js';
import { lazyMount, qs } from '../ui/dom.js';
import { mountFlipcards } from '../ui/flipcard.js';
import { QUIZ_M03 } from './m03/quiz-data.js';
import { mountS1Memory } from './m03/s1-memory.js';
import { mountS2Dff } from './m03/s2-dff.js';
import { mountS3Register } from './m03/s3-register.js';
import { mountS4Timing } from './m03/s4-timing.js';
import { mountS5Fsm } from './m03/s5-fsm.js';

initPage({ moduleId: 'm03', quizzes: QUIZ_M03 });

lazyMount('[data-interactive="s1"]', mountS1Memory);
lazyMount('[data-interactive="s2"]', mountS2Dff);
lazyMount('[data-interactive="s3"]', mountS3Register);
lazyMount('[data-interactive="s4"]', mountS4Timing);
lazyMount('[data-interactive="s5"]', mountS5Fsm);

const misHost = qs('#m03-mis-cards');
if (misHost) {
  mountFlipcards(misHost, [
    {
      myth: 'Frekuensi clock CPU bisa dinaikkan sesukanya agar prosesor makin cepat.',
      fact: 'Frekuensi maksimum dibatasi oleh periode T yang harus lebih besar atau sama dengan total delay jalur kritis (clk→Q + logika + setup).',
    },
    {
      myth: 'Keluaran flip-flop (Q) langsung mengikuti perubahan masukan D kapan saja.',
      fact: 'D flip-flop pemicu tepi naik hanya menyalin masukan D ke Q pada momen tepi naik sinyal clock (0 → 1).',
    },
  ]);
}
