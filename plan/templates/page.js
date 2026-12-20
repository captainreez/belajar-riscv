// site/assets/js/pages/m07.js — TEMPLATE halaman modul (sesuaikan id & widget)
import { initPage } from '../app/shell.js';
import { lazyMount } from '../ui/dom.js';
import { QUIZ_M07 } from './m07/quiz-data.js';
import { mountBits32 } from './m07/bits32.js';
import { mountEncoderLab } from './m07/encoder-lab.js';

// header, footer, TOC, tracker, glosarium, prev/next, dan kuis [data-quiz]
initPage({ moduleId: 'm07', quizzes: QUIZ_M07 });

// Mount widget secara lazy; error satu widget tidak mematikan halaman.
lazyMount('[data-interactive="bits32"]', mountBits32);
lazyMount('[data-interactive="encoder"]', mountEncoderLab);

/*
Kontrak lazyMount(selector, mountFn, opts) di ui/dom.js:
- Cari elemen; pasang IntersectionObserver (rootMargin '200px').
- Saat terlihat: try { const api = mountFn(el, opts) } catch (e) { console.error(e); tampilkan kartu error }.
- Simpan api pada el.__widget agar tes/halaman bisa memanggilnya.

Kontrak widget:
export function mountEncoderLab(el, opts = {}) {
  const narrator = createNarrator(el.closest('.scene').querySelector('[data-narrator]'));
  // render DOM dengan h(), pasang listener lewat on() dan simpan fungsi off-nya
  // semua kontrol yang diuji E2E diberi data-testid="m07-…"
  return { destroy() { offs.forEach(off => off()); el.replaceChildren(); } };
}
*/
