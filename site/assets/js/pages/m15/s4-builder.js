import { h } from '../../ui/dom.js';
import { createNarrator } from '../../ui/narrator.js';

const STAGES = ['IF', 'ID', 'EX', 'MEM', 'WB'];
const INSTRS = ['addi t0, zero, 1', 'addi t1, zero, 2', 'addi t2, zero, 3', 'addi t3, zero, 4'];

/**
 * Memasang stage S4 (Buat diagram pipeline 4×8 interaktif) untuk M15.
 * @param {HTMLElement} el - Kontainer stage S4.
 * @returns {{ destroy: () => void }} API widget.
 */
export function mountS4Builder(el) {
  const scene = el.closest('.scene');
  const narrator = createNarrator(
    scene?.querySelector('[data-narrator]'),
    'Pilih tahap dari palet lalu klik sel pada grid, atau klik Isi Otomatis Semua Baris lalu Periksa.'
  );

  let brush = 'IF';
  const grid = Array.from({ length: 4 }, () => Array(8).fill(''));
  const resultEl = h('span', { class: 'reg', 'data-testid': 'm15-check-result' }, 'Belum diperiksa');
  const tbody = h('tbody');
  const palBtns = [];

  function renderPalette() {
    for (const b of palBtns) {
      const act = b.dataset.st === brush;
      b.classList.toggle('is-active', act);
      b.setAttribute('aria-pressed', act ? 'true' : 'false');
    }
  }

  function renderGrid() {
    tbody.replaceChildren(
      ...INSTRS.map((asm, r) =>
        h('tr', null,
          h('th', { class: 'pl-asm-col', scope: 'row' }, asm),
          ...Array.from({ length: 8 }, (_, c) =>
            h('td', null,
              h('button', {
                type: 'button',
                class: `m15-paint-btn ${grid[r][c] ? 'is-filled' : ''}`,
                'aria-label': `Baris ${r + 1} Siklus ${c + 1}: ${grid[r][c] || 'kosong'}`,
                onClick: () => {
                  grid[r][c] = grid[r][c] === brush ? '' : brush;
                  renderGrid();
                },
              }, grid[r][c] || '·')
            )
          ),
          h('td', null,
            h('button', {
              type: 'button', class: 'btn btn--ghost btn--sm',
              onClick: () => {
                grid[r].fill('');
                for (let s = 0; s < 5; s++) grid[r][r + s] = STAGES[s];
                renderGrid();
              },
            }, 'Isi baris')
          )
        )
      )
    );
  }

  function checkGrid() {
    let ok = true;
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 8; c++) {
        const expected = (c >= r && c < r + 5) ? STAGES[c - r] : '';
        if (grid[r][c] !== expected) ok = false;
      }
    }
    resultEl.textContent = ok ? 'Benar!' : 'Belum tepat — pastikan tiap baris bergeser +1 siklus tanpa celah.';
    narrator.say(ok ? 'Benar! Keempat instruksi tersusun rapi IF→ID→EX→MEM→WB tanpa hazard.' : 'Periksa lagi: instruksi ke-k dimulai pada siklus ke-k.', ok ? 'ok' : 'warn');
  }

  const palRow = h('div', { class: 'm15-controls' });
  for (const st of STAGES) {
    const b = h('button', {
      type: 'button', class: 'btn btn--ghost btn--sm',
      'data-st': st, 'aria-pressed': 'false',
      onClick: () => { brush = st; renderPalette(); },
    }, st);
    palBtns.push(b);
    palRow.appendChild(b);
  }

  palRow.append(
    h('button', {
      type: 'button', class: 'btn btn--ghost btn--sm', 'data-testid': 'm15-auto-all',
      onClick: () => {
        for (let r = 0; r < 4; r++) {
          grid[r].fill('');
          for (let s = 0; s < 5; s++) grid[r][r + s] = STAGES[s];
        }
        renderGrid();
      },
    }, 'Isi otomatis semua'),
    h('button', { type: 'button', class: 'btn btn--sm', 'data-testid': 'm15-check', onClick: checkGrid }, 'Periksa'),
    resultEl
  );

  el.replaceChildren(
    palRow,
    h('div', { class: 'pl-wrap', tabindex: '0', role: 'region', 'aria-label': 'Latihan menyusun jadwal pipeline' },
      h('table', { class: 'pl-table' },
        h('thead', null, h('tr', null,
          h('th', null, 'Instruksi'),
          ...Array.from({ length: 8 }, (_, c) => h('th', null, `S${c + 1}`)),
          h('th', null, 'Aksi')
        )),
        tbody
      )
    )
  );

  renderPalette();
  renderGrid();

  return {
    destroy() {
      narrator.destroy();
      el.replaceChildren();
    },
  };
}
