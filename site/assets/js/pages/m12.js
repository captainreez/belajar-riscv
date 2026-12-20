import { initPage } from '../app/shell.js';
import { lazyMount, qs } from '../ui/dom.js';
import { mountFlipcards } from '../ui/flipcard.js';
import { QUIZ_M12 } from './m12/quiz-data.js';
import { mountS1Toolchain } from './m12/s1-toolchain.js';
import { mountS2TwoPass } from './m12/s2-twopass.js';
import { mountS3Pseudo } from './m12/s3-pseudo.js';
import { mountS4Data } from './m12/s4-data.js';
import { mountS5Listing } from './m12/s5-listing.js';

initPage({ moduleId: 'm12', quizzes: QUIZ_M12 });

lazyMount('[data-interactive="s1"]', mountS1Toolchain);
lazyMount('[data-interactive="s2"]', mountS2TwoPass);
lazyMount('[data-interactive="s3"]', mountS3Pseudo);
lazyMount('[data-interactive="s4"]', mountS4Data);
lazyMount('[data-interactive="s5"]', mountS5Listing);

const misHost = qs('#m12-mis-cards');
if (misHost) {
  mountFlipcards(misHost, [
    {
      myth: 'Pseudo-instruksi dijalankan langsung oleh perangkat keras CPU.',
      fact: 'CPU hanya mengenali instruksi dasar RV32IM. Assembler mengekspansi pseudo-instruksi menjadi instruksi asli sebelum dijalankan.',
    },
    {
      myth: 'Label di kode assembly memakan ruang memori di .text.',
      fact: 'Label hanyalah nama simbolik untuk sebuah alamat di tabel simbol selama proses perakitan.',
    },
  ]);
}
