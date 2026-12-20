import { initPage } from '../app/shell.js';
import { h, qs } from '../ui/dom.js';
import { GLOSSARY } from '../data/glossary.js';
import { MODULES } from '../data/modules.js';

initPage({ page: 'ref' });

const root = qs('#glos-root');
if (root) {
  let query = '';
  const searchIn = h('input', {
    type: 'search',
    class: 'ref-search',
    placeholder: 'Cari istilah (mis. pipeline, register, ALU)…',
    'aria-label': 'Cari istilah di glosarium',
    'data-testid': 'glos-search',
  });
  const countEl = h('span', { class: 'reg' }, `${GLOSSARY.length} istilah`);
  const listHost = h('div', { class: 'ref-grid' });

  function render() {
    const q = query.trim().toLowerCase();
    const items = GLOSSARY.filter((g) => {
      if (!q) return true;
      return g.term.toLowerCase().includes(q)
        || g.en.toLowerCase().includes(q)
        || g.def.toLowerCase().includes(q)
        || g.id.toLowerCase().includes(q);
    });
    countEl.textContent = `${items.length} istilah`;

    listHost.replaceChildren(
      ...items.map((g) => {
        const modLinks = (g.modules || []).map((mid) => {
          const m = MODULES.find((x) => x.id === mid);
          return m ? h('a', { href: `../${m.file}`, style: 'font-size:var(--fs-xs); margin-right:6px;' }, m.id.toUpperCase()) : null;
        }).filter(Boolean);

        return h('article', {
          id: g.id,
          class: 'ref-card',
          style: 'cursor:default;',
          'data-testid': `glos-${g.id}`,
        },
          h('strong', null, g.term),
          h('span', { style: 'font-size:var(--fs-xs); color:var(--muted); font-style:italic;' }, g.en),
          h('p', { style: 'margin:4px 0; font-size:var(--fs-xs);' }, g.def),
          modLinks.length ? h('div', null, h('span', { style: 'font-size:var(--fs-xs);' }, 'Dipelajari di: '), ...modLinks) : null
        );
      })
    );
  }

  searchIn.addEventListener('input', () => {
    query = searchIn.value;
    render();
  });

  root.replaceChildren(
    h('div', { class: 'ref-controls' }, searchIn, countEl),
    listHost
  );
  render();
}
