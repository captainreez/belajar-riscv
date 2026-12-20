import { initPage } from '../app/shell.js';
import { lazyMount, qs } from '../ui/dom.js';
import { mountFlipcards } from '../ui/flipcard.js';
import { QUIZ_M02 } from './m02/quiz-data.js';
import { mountS1Gates } from './m02/s1-gates.js';
import { mountS2Mystery } from './m02/s2-mystery.js';
import { mountS3Adders } from './m02/s3-adders.js';
import { mountS4Ripple } from './m02/s4-ripple.js';
import { mountS5Mux } from './m02/s5-mux.js';
import { mountS6Decoder } from './m02/s6-decoder.js';

initPage({ moduleId: 'm02', quizzes: QUIZ_M02 });

lazyMount('[data-interactive="s1"]', mountS1Gates);
lazyMount('[data-interactive="s2"]', mountS2Mystery);
lazyMount('[data-interactive="s3"]', mountS3Adders);
lazyMount('[data-interactive="s4"]', mountS4Ripple);
lazyMount('[data-interactive="s5"]', mountS5Mux);
lazyMount('[data-interactive="s6"]', mountS6Decoder);

const misHost = qs('#m02-mis-cards');
if (misHost) {
  mountFlipcards(misHost, [
    {
      myth: 'Rangkaian penjumlah menghitung seluruh bit secara serentak tanpa menunggu bit sebelumnya.',
      fact: 'Pada ripple-carry adder, bit yang lebih tinggi harus menunggu carry dari bit di kanannya sehingga total delay bertambah sesuai lebar bit.',
    },
    {
      myth: 'Multiplexer mencampur atau menjumlahkan seluruh sinyal masukannya.',
      fact: 'Multiplexer bekerja seperti saklar pemilih: hanya satu masukan sesuai sinyal select yang diteruskan ke output, sisanya diabaikan.',
    },
  ]);
}
