import { h, qsa } from '../ui/dom.js';
import { attachTooltip } from '../ui/tooltip.js';
import { getGlossaryEntry } from '../data/glossary.js';

/**
 * Memasang tooltip glosarium pada semua elemen .term[data-term] di halaman.
 * @param {ParentNode} [root=document] - Akar DOM pencarian istilah.
 * @returns {{ destroy: () => void }} API cleanup tooltip glosarium.
 */
export function initGlossaryTooltips(root = document) {
  const cleanups = [];
  for (const el of qsa('.term[data-term]', root)) {
    const id = el.getAttribute('data-term');
    const entry = getGlossaryEntry(id);
    if (!entry) continue;
    const tipBody = h('div', null,
      h('strong', null, entry.term),
      entry.en && entry.en !== entry.term ? h('span', null, ` (${entry.en})`) : null,
      h('div', { style: { marginTop: '4px' } }, entry.def)
    );
    const tip = attachTooltip(el, tipBody);
    cleanups.push(() => tip.destroy());
  }
  return {
    destroy() {
      cleanups.forEach((fn) => fn());
    },
  };
}
