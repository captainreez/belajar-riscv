import { h } from '../../ui/dom.js';
import { createNarrator } from '../../ui/narrator.js';

const FACTORS = [
  { name: 'Algoritma', ic: true, cpi: true, t: false, note: 'Algoritma menentukan banyak & jenis operasi (IC dan CPI).' },
  { name: 'Compiler', ic: true, cpi: true, t: false, note: 'Optimasi compiler mengurangi IC dan memilih urutan instruksi ber-CPI lebih rendah.' },
  { name: 'ISA', ic: true, cpi: true, t: true, note: 'ISA memengaruhi jumlah instruksi, kompleksitas decode (CPI), dan periode clock.' },
  { name: 'Mikroarsitektur', ic: false, cpi: true, t: true, note: 'Pipeline, cache, dan forwarding menentukan CPI dan periode clock T.' },
  { name: 'Teknologi Silikon', ic: false, cpi: false, t: true, note: 'Teknologi transistor lebih kecil mempercepat T (frekuensi GHz lebih tinggi).' },
];

/**
 * Memasang stage S2 (Tabel interaktif faktor yang memengaruhi IC, CPI, T) untuk M18.
 * @param {HTMLElement} el - Kontainer stage S2.
 * @returns {{ destroy: () => void }} API widget.
 */
export function mountS2Factors(el) {
  const scene = el.closest('.scene');
  const narrator = createNarrator(
    scene?.querySelector('[data-narrator]'),
    'Tandai sel mana yang dipengaruhi tiap faktor, lalu klik Periksa atau Tampilkan Kunci.'
  );

  const state = FACTORS.map(() => ({ ic: false, cpi: false, t: false }));
  const tbody = h('tbody');

  function render() {
    tbody.replaceChildren(
      ...FACTORS.map((f, i) =>
        h('tr', null,
          h('th', { scope: 'row', style: 'text-align:left;' }, f.name),
          ...['ic', 'cpi', 't'].map((col) =>
            h('td', null,
              h('button', {
                type: 'button',
                class: `m18-cell-btn ${state[i][col] ? 'is-on' : ''}`,
                'aria-pressed': state[i][col] ? 'true' : 'false',
                onClick: () => {
                  state[i][col] = !state[i][col];
                  render();
                },
              }, state[i][col] ? '✔' : '—')
            )
          )
        )
      )
    );
  }

  function showKey() {
    FACTORS.forEach((f, i) => {
      state[i].ic = f.ic;
      state[i].cpi = f.cpi;
      state[i].t = f.t;
    });
    render();
    narrator.say('Kunci ditampilkan: Teknologi hanya memengaruhi T, sedangkan Mikroarsitektur memengaruhi CPI & T.', 'ok');
  }

  function check() {
    let score = 0;
    FACTORS.forEach((f, i) => {
      if (state[i].ic === f.ic && state[i].cpi === f.cpi && state[i].t === f.t) score += 1;
    });
    narrator.say(
      score === FACTORS.length
        ? 'Semua 5 baris benar!'
        : `${score}/5 baris cocok. Ingat: Teknologi hanya memengaruhi T; Mikroarsitektur memengaruhi CPI & T.`,
      score === FACTORS.length ? 'ok' : 'info'
    );
  }

  el.replaceChildren(
    h('div', { class: 'm18-panel' },
      h('table', { class: 'm18-table' },
        h('thead', null, h('tr', null, h('th', null, 'Faktor'), h('th', null, 'IC'), h('th', null, 'CPI'), h('th', null, 'T'))),
        tbody
      ),
      h('div', { class: 'm18-controls', style: 'margin-bottom:0;' },
        h('button', { type: 'button', class: 'btn btn--sm', onClick: check }, 'Periksa'),
        h('button', { type: 'button', class: 'btn btn--ghost btn--sm', onClick: showKey }, 'Tampilkan Kunci')
      )
    )
  );
  render();

  return {
    destroy() {
      narrator.destroy();
      el.replaceChildren();
    },
  };
}
