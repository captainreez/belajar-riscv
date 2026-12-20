import { initPage } from '../app/shell.js';
import { h, qs } from '../ui/dom.js';
import { INSTRUCTIONS, REGISTERS } from '../core/isa.js';
import { encode, fieldsOf } from '../core/encoder.js';
import { toHex } from '../core/bits.js';

initPage({ page: 'ref' });

function encodeB64Url(str) {
  const bytes = new TextEncoder().encode(str);
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function sampleSpec(instr) {
  if (instr.fmt === 'R') return { mnemonic: instr.mnemonic, rd: 5, rs1: 6, rs2: 7 };
  if (instr.fmt === 'I') {
    if (instr.mnemonic === 'ecall' || instr.mnemonic === 'ebreak') return { mnemonic: instr.mnemonic, rd: 0, rs1: 0, imm: instr.mnemonic === 'ebreak' ? 1 : 0 };
    return { mnemonic: instr.mnemonic, rd: 5, rs1: 6, imm: instr.category === 'shift' ? 2 : 8 };
  }
  if (instr.fmt === 'S') return { mnemonic: instr.mnemonic, rs1: 2, rs2: 5, imm: 0 };
  if (instr.fmt === 'B') return { mnemonic: instr.mnemonic, rs1: 5, rs2: 6, imm: 8 };
  if (instr.fmt === 'U') return { mnemonic: instr.mnemonic, rd: 5, imm: 0x12345 };
  if (instr.fmt === 'J') return { mnemonic: instr.mnemonic, rd: 1, imm: 8 };
  return { mnemonic: instr.mnemonic };
}

function sampleProgram(instr) {
  if (instr.fmt === 'R') return `.text\nli t1, 6\nli t2, 3\n${instr.mnemonic} a0, t1, t2\nli a7, 1\necall\nli a7, 10\necall`;
  if (instr.fmt === 'I' && instr.category === 'alu') return `.text\nli t1, 10\n${instr.mnemonic} a0, t1, 5\nli a7, 1\necall\nli a7, 10\necall`;
  return `.text\nli a0, 42\nli a7, 1\necall\nli a7, 10\necall`;
}

const root = qs('#ref-card-root');
if (root) {
  let fmtFilter = 'ALL';
  let query = '';
  let selected = INSTRUCTIONS.find((i) => i.mnemonic === 'addi') || INSTRUCTIONS[0];

  const searchIn = h('input', {
    type: 'search',
    class: 'ref-search',
    placeholder: 'Cari mnemonic atau deskripsi…',
    'aria-label': 'Cari instruksi RV32IM',
    'data-testid': 'ref-search',
  });

  const detailHost = h('div');
  const gridHost = h('div', { class: 'ref-grid', 'data-testid': 'ref-instr-grid' });
  const fmtBtns = ['ALL', 'R', 'I', 'S', 'B', 'U', 'J'].map((fmt) =>
    h('button', {
      type: 'button',
      class: `btn btn--sm ${fmt === 'ALL' ? '' : 'btn--ghost'}`,
      'data-testid': `ref-filter-${fmt}`,
      onClick: () => {
        fmtFilter = fmt;
        render();
      },
    }, fmt === 'ALL' ? 'Semua (48)' : `Format ${fmt}`)
  );

  function renderDetail() {
    if (!selected) return;
    const spec = sampleSpec(selected);
    const enc = encode(spec);
    const hex = enc.ok ? toHex(enc.word, 8) : '—';
    const fields = enc.ok ? fieldsOf(enc.word, selected.fmt) : [];
    const simHref = `../lab/simulator.html#src=${encodeB64Url(sampleProgram(selected))}`;

    detailHost.replaceChildren(
      h('div', { class: 'ref-detail', 'data-testid': 'ref-detail' },
        h('div', { class: 'ref-controls', style: 'margin-bottom:0; justify-content:space-between;' },
          h('strong', null, `${selected.mnemonic} (${selected.fmt}-type · ${selected.ext})`),
          h('span', { class: 'reg' }, `Contoh encoding: ${hex}`)
        ),
        h('p', { style: 'margin:0; font-size:var(--fs-sm);' }, selected.desc || selected.summary || ''),
        h('div', { class: 'ref-controls', style: 'margin-bottom:0;' },
          ...fields.map((f) => h('span', { class: 'reg' }, `${f.name}: ${f.value.toString(2).padStart(f.hi - f.lo + 1, '0')}`))
        ),
        h('div', { class: 'ref-controls', style: 'margin-bottom:0;' },
          h('a', { class: 'btn btn--sm', href: simHref, 'data-testid': 'ref-try-sim' }, 'Coba di Simulator →')
        )
      )
    );
  }

  function render() {
    const q = query.trim().toLowerCase();
    const list = INSTRUCTIONS.filter((i) => {
      if (fmtFilter !== 'ALL' && i.fmt !== fmtFilter) return false;
      if (!q) return true;
      return i.mnemonic.toLowerCase().includes(q) || (i.desc || i.summary || '').toLowerCase().includes(q);
    });

    for (const b of fmtBtns) {
      const f = b.dataset.testid.replace('ref-filter-', '');
      b.className = `btn btn--sm ${f === fmtFilter ? '' : 'btn--ghost'}`;
    }

    gridHost.replaceChildren(
      ...list.map((instr) =>
        h('button', {
          type: 'button',
          class: `ref-card ${selected?.mnemonic === instr.mnemonic ? 'is-selected' : ''}`,
          'data-testid': `ref-card-${instr.mnemonic}`,
          onClick: () => {
            selected = instr;
            renderDetail();
            render();
          },
        },
          h('strong', null, `${instr.mnemonic} · ${instr.fmt}`),
          h('span', { style: 'font-size:var(--fs-xs); font-family:var(--font-mono);' }, instr.syntax || instr.mnemonic),
          h('span', { style: 'font-size:var(--fs-xs); color:var(--muted);' }, instr.summary || instr.desc || '')
        )
      )
    );
    renderDetail();
  }

  searchIn.addEventListener('input', () => {
    query = searchIn.value;
    render();
  });

  const regTable = h('div', { class: 'ref-table-wrap', tabindex: '0', role: 'region', 'aria-label': 'Tabel 32 register ABI RISC-V' },
    h('table', { class: 'ref-table' },
      h('thead', null, h('tr', null, h('th', null, 'Reg'), h('th', null, 'ABI'), h('th', null, 'Peran'), h('th', null, 'Penyimpan'))),
      h('tbody', null, ...REGISTERS.map((r) =>
        h('tr', null, h('td', null, `x${r.num}`), h('td', null, r.abi), h('td', null, r.desc || r.role || ''), h('td', null, r.saver || '—'))
      ))
    )
  );

  root.replaceChildren(
    h('div', { class: 'ref-controls' },
      ...fmtBtns,
      searchIn,
      h('button', { type: 'button', class: 'btn btn--ghost btn--sm', onClick: () => window.print() }, 'Cetak A4')
    ),
    detailHost,
    gridHost,
    h('h2', null, 'Tabel 32 Register & Konvensi ABI'),
    regTable
  );

  render();
}
