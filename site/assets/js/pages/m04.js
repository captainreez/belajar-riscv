import { initPage } from '../app/shell.js';
import { lazyMount, qs } from '../ui/dom.js';
import { mountFlipcards } from '../ui/flipcard.js';
import { QUIZ_M04 } from './m04/quiz-data.js';
import { mountS1Blackbox } from './m04/s1-blackbox.js';
import { mountS2Internal } from './m04/s2-internal.js';
import { mountS3Sub } from './m04/s3-sub.js';
import { mountS4Slt } from './m04/s4-slt.js';
import { mountS5Shift } from './m04/s5-shift.js';
import { mountS6NoFlags } from './m04/s6-noflags.js';
import { mountS7Playground } from './m04/s7-playground.js';

initPage({ moduleId: 'm04', quizzes: QUIZ_M04 });

lazyMount('[data-interactive="s1"]', mountS1Blackbox);
lazyMount('[data-interactive="s2"]', mountS2Internal);
lazyMount('[data-interactive="s3"]', mountS3Sub);
lazyMount('[data-interactive="s4"]', mountS4Slt);
lazyMount('[data-interactive="s5"]', mountS5Shift);
lazyMount('[data-interactive="s6"]', mountS6NoFlags);
lazyMount('[data-interactive="s7"]', mountS7Playground);

const misHost = qs('#m04-mis-cards');
if (misHost) {
  mountFlipcards(misHost, [
    {
      myth: 'ALU hanya menyalakan dan menghitung satu unit sesuai operasi yang diminta.',
      fact: 'Secara konsep, semua unit (adder, logika, shifter, pembanding) menghitung bersamaan lalu multiplexer akhir memilih satu hasilnya.',
    },
    {
      myth: 'Geser kanan aritmetika (SRA) selalu membagi bilangan bulat dengan hasil identik div.',
      fact: 'SRA pada bilangan negatif membulatkan hasil ke bawah (−5 SRA 1 = −3), bukan ke arah nol seperti pembagian bertanda div (−5 / 2 = −2).',
    },
  ]);
}
