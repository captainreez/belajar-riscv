import { initPage } from '../app/shell.js';
import { lazyMount, qs } from '../ui/dom.js';
import { mountFlipcards } from '../ui/flipcard.js';
import { QUIZ_M19 } from './m19/quiz-data.js';
import { mountS1ExtC } from './m19/s1-extc.js';
import { mountS2ExtOther } from './m19/s2-extother.js';
import { mountS3Trap } from './m19/s3-trap.js';
import { mountS4Vm } from './m19/s4-vm.js';
import { mountS5Roadmap } from './m19/s5-roadmap.js';

initPage({ moduleId: 'm19', quizzes: QUIZ_M19 });

lazyMount('[data-interactive="s1"]', mountS1ExtC);
lazyMount('[data-interactive="s2"]', mountS2ExtOther);
lazyMount('[data-interactive="s3"]', mountS3Trap);
lazyMount('[data-interactive="s4"]', mountS4Vm);
lazyMount('[data-interactive="s5"]', mountS5Roadmap);

const misHost = qs('#m19-mis-cards');
if (misHost) {
  mountFlipcards(misHost, [
    {
      myth: 'Mode privilege adalah akun login atau pengguna seperti Administrator di sistem operasi.',
      fact: 'Mode privilege M/S/U adalah tingkat hak akses perangkat keras CPU yang membatasi instruksi dan wilayah memori tertentu.',
    },
    {
      myth: 'Virtual memory hanyalah fitur untuk memindahkan data RAM ke disk (swap).',
      fact: 'Inti virtual memory adalah terjemahan alamat virtual ke fisik dan isolasi antar proses; swap ke disk hanyalah salah satu pemanfaatannya.',
    },
  ]);
}
