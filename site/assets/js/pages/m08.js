import { initPage } from '../app/shell.js';
import { lazyMount, qs } from '../ui/dom.js';
import { mountFlipcards } from '../ui/flipcard.js';
import { QUIZ_M08 } from './m08/quiz-data.js';
import { mountS1Rtype } from './m08/s1-rtype.js';
import { mountS2Itype } from './m08/s2-itype.js';
import { mountS3LuiAddi } from './m08/s3-lui-addi.js';
import { mountS4Masking } from './m08/s4-masking.js';
import { mountS5ShiftMath } from './m08/s5-shift.js';
import { mountS6SltAuipc } from './m08/s6-slt-auipc.js';
import { mountS7MExt } from './m08/s7-m-ext.js';
import { mountS8Puzzle } from './m08/s8-puzzle.js';

initPage({ moduleId: 'm08', quizzes: QUIZ_M08 });

lazyMount('[data-interactive="s1"]', mountS1Rtype);
lazyMount('[data-interactive="s2"]', mountS2Itype);
lazyMount('[data-interactive="s3"]', mountS3LuiAddi);
lazyMount('[data-interactive="s4"]', mountS4Masking);
lazyMount('[data-interactive="s5"]', mountS5ShiftMath);
lazyMount('[data-interactive="s6"]', mountS6SltAuipc);
lazyMount('[data-interactive="s7"]', mountS7MExt);
lazyMount('[data-interactive="s8"]', mountS8Puzzle);

const misHost = qs('#m08-mis-cards');
if (misHost) {
  mountFlipcards(misHost, [
    {
      myth: 'addi bisa menambahkan konstanta berapa pun langsung dalam satu instruksi.',
      fact: 'addi hanya menampung immediate 12-bit bertanda (−2048…2047); konstanta lebih besar dirakit lewat lui + addi.',
    },
    {
      myth: 'lui + addi selalu memakai 20 bit atas konstanta apa adanya tanpa perubahan.',
      fact: 'Jika bit ke-11 bernilai 1, immediate 12-bit addi menjadi negatif sehingga 20 bit atas pada lui harus ditambah +1.',
    },
    {
      myth: 'Membagi dengan nol selalu menghentikan program RISC-V.',
      fact: 'Ekstensi M RISC-V mendefinisikan nilai keluaran aman tanpa trap (div x/0 = −1, divu x/0 = 0xFFFFFFFF, rem x/0 = x).',
    },
  ]);
}
