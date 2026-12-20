import { h, on } from './dom.js';

let tabsSeq = 0;

/**
 * Merender komponen tab aksesibel dengan navigasi panah kiri/kanan.
 * @param {HTMLElement} el - Kontainer target.
 * @param {object} opts - Opsi tab.
 * @param {Array<{ id: string, label: string, content: Node | string | (() => Node) }>} opts.tabs - Daftar tab.
 * @param {string} [opts.activeId] - ID tab aktif awal.
 * @param {string} [opts.ariaLabel='Pilihan tampilan'] - Label daftar tab.
 * @param {(id: string) => void} [opts.onChange] - Callback saat tab berpindah.
 * @returns {{ activate: (id: string) => void, destroy: () => void }} API tab.
 */
export function mountTabs(el, opts) {
  const tabs = Array.isArray(opts?.tabs) ? opts.tabs : [];
  if (tabs.length === 0) return { activate() {}, destroy() {} };

  tabsSeq += 1;
  const uid = `rv-tabs-${tabsSeq}`;
  let activeId = opts.activeId || tabs[0].id;
  const offs = [];
  const btnMap = new Map();
  const panelMap = new Map();

  const tablist = h('div', {
    class: 'tabs__list',
    role: 'tablist',
    'aria-label': opts.ariaLabel || 'Pilihan tampilan',
  });

  const panelsWrap = h('div', { class: 'tabs__panels' });

  tabs.forEach((t, idx) => {
    const tabBtnId = `${uid}-t-${idx}`;
    const panelId = `${uid}-p-${idx}`;
    const isSel = t.id === activeId;

    const btn = h('button', {
      type: 'button',
      id: tabBtnId,
      class: 'tabs__tab',
      role: 'tab',
      'aria-selected': isSel ? 'true' : 'false',
      'aria-controls': panelId,
      tabindex: isSel ? '0' : '-1',
    }, t.label);

    const bodyNode = typeof t.content === 'function' ? t.content() : t.content;
    const panel = h('div', {
      id: panelId,
      class: 'tabs__panel',
      role: 'tabpanel',
      'aria-labelledby': tabBtnId,
      hidden: !isSel,
    }, bodyNode);

    btnMap.set(t.id, btn);
    panelMap.set(t.id, panel);
    tablist.appendChild(btn);
    panelsWrap.appendChild(panel);

    offs.push(
      on(btn, 'click', () => activate(t.id)),
      on(btn, 'keydown', (ev) => {
        if (ev.key !== 'ArrowLeft' && ev.key !== 'ArrowRight') return;
        ev.preventDefault();
        const dir = ev.key === 'ArrowRight' ? 1 : -1;
        const nextIdx = (idx + dir + tabs.length) % tabs.length;
        const nextTab = tabs[nextIdx];
        activate(nextTab.id);
        btnMap.get(nextTab.id)?.focus();
      })
    );
  });

  function activate(id) {
    if (!btnMap.has(id)) return;
    activeId = id;
    for (const t of tabs) {
      const sel = t.id === id;
      const btn = btnMap.get(t.id);
      const panel = panelMap.get(t.id);
      btn.setAttribute('aria-selected', sel ? 'true' : 'false');
      btn.setAttribute('tabindex', sel ? '0' : '-1');
      panel.hidden = !sel;
    }
    if (typeof opts.onChange === 'function') opts.onChange(id);
  }

  el.replaceChildren(h('div', { class: 'tabs' }, tablist, panelsWrap));

  return {
    activate,
    destroy() {
      offs.forEach((off) => off());
      el.replaceChildren();
    },
  };
}
