import { initPage } from '../app/shell.js';
import { lazyMount, qs } from '../ui/dom.js';
import { mountFlipcards } from '../ui/flipcard.js';
import { QUIZ_M11 } from './m11/quiz-data.js';
import { mountS1Call } from './m11/s1-call.js';
import { mountS2Abi } from './m11/s2-abi.js';
import { mountS3Prolog } from './m11/s3-prolog.js';
import { mountS4Recursion } from './m11/s4-recursion.js';
import { mountS5Bugs } from './m11/s5-bugs.js';
import { mountS6Leaf } from './m11/s6-leaf.js';

initPage({ moduleId: 'm11', quizzes: QUIZ_M11 });

lazyMount('[data-interactive="s1"]', mountS1Call);
lazyMount('[data-interactive="s2"]', mountS2Abi);
lazyMount('[data-interactive="s3"]', mountS3Prolog);
lazyMount('[data-interactive="s4"]', mountS4Recursion);
lazyMount('[data-interactive="s5"]', mountS5Bugs);
lazyMount('[data-interactive="s6"]', mountS6Leaf);

const misHost = qs('#m11-mis-cards');
if (misHost) {
  mountFlipcards(misHost, [
    {
      myth: 'Instruksi ret tahu sendiri harus kembali ke mana.',
      fact: 'ret hanyalah jalr x0, 0(ra). Jika register ra tertimpa dan tidak disimpan di stack, ret akan melompat ke alamat yang salah.',
    },
    {
      myth: 'Stack hanya digunakan untuk fungsi rekursif.',
      fact: 'Setiap fungsi non-leaf maupun fungsi yang membutuhkan register s* atau variabel lokal berlebih memakai stack frame.',
    },
  ]);
}
