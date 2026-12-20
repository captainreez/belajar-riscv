import { h } from './dom.js';
import { mountCodeEditor } from './code-editor.js';
import { mountRegisterView } from './register-view.js';
import { mountMemoryView } from './memory-view.js';
import { assemble } from '../core/assembler.js';
import { createCPU } from '../core/cpu.js';
import { explainStep } from '../core/explain.js';
import { toHex } from '../core/bits.js';
import { SIM_EXAMPLES } from '../data/examples.js';

const DRAFT_KEY = 'rvlab:sim:draft';

function encodeBase64Url(str) {
  const bytes = new TextEncoder().encode(str);
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function decodeBase64Url(b64) {
  const pad = b64.replace(/-/g, '+').replace(/_/g, '/');
  const bin = atob(pad);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}

/**
 * Memasang simulator RV32IM penuh (editor, register, memori, listing, konsol, breakpoint, bagikan).
 * @param {HTMLElement} el - Kontainer target.
 * @param {{
 *   initialSource?: string,
 *   testIdPrefix?: string,
 *   saveDraft?: boolean
 * }} [opts] - Opsi simulator.
 * @returns {{
 *   setSource: (src: string) => void,
 *   assembleProgram: () => boolean,
 *   destroy: () => void
 * }} API simulator.
 */
export function mountSimulator(el, opts = {}) {
  const prefix = opts.testIdPrefix || 'sim';
  let abi = true;
  let hexMode = true;
  let activeTab = 'reg';
  let memSeg = 'data';
  let program = null;
  let cpu = null;
  let dirty = false;
  let running = false;
  let lastStepResult = null;

  let startSrc = opts.initialSource || SIM_EXAMPLES[1]?.source || '';
  if (!opts.initialSource && typeof location !== 'undefined' && location.hash.startsWith('#src=')) {
    try {
      startSrc = decodeBase64Url(location.hash.slice(5));
    } catch {
      // Abaikan hash rusak
    }
  } else if (!opts.initialSource && opts.saveDraft !== false) {
    try {
      const saved = localStorage.getItem(DRAFT_KEY);
      if (saved && saved.trim()) startSrc = saved;
    } catch {
      // Abaikan kegagalan storage
    }
  }

  const exampleSelect = h('select', {
    class: 'sim-select',
    'aria-label': 'Pilih contoh program',
    'data-testid': `${prefix}-example`,
  },
    ...SIM_EXAMPLES.map((ex) => h('option', { value: ex.id }, ex.title))
  );
  exampleSelect.value = SIM_EXAMPLES[1]?.id || SIM_EXAMPLES[0]?.id;

  const dirtyBanner = h('div', { class: 'sim-banner', hidden: true }, 'Kode berubah — klik Rakit ulang sebelum menjalankan.');
  const statusEl = h('div', { class: 'sim-status', 'aria-live': 'polite', 'data-testid': `${prefix}-status` }, 'Siap dirakit.');
  const consoleEl = h('pre', { class: 'sim-console', 'data-testid': `${prefix}-console` }, '');
  const explainEl = h('div', { class: 'sim-status', 'aria-live': 'polite' }, 'Penjelasan langkah akan muncul di sini.');
  const shareNote = h('span', { class: 'sim-status' }, '');

  const editorHost = h('div');
  const editor = mountCodeEditor(editorHost, {
    value: startSrc,
    testId: `${prefix}-editor`,
    ariaLabel: 'Editor kode assembly simulator',
    onChange: (val) => {
      dirty = true;
      dirtyBanner.hidden = false;
      if (opts.saveDraft !== false) {
        try { localStorage.setItem(DRAFT_KEY, val); } catch {}
      }
    },
  });

  const regHost = h('div');
  const memHost = h('div');
  const listingHost = h('div', { style: 'display:flex; flex-direction:column; gap:4px; max-height:260px; overflow-y:auto;' });
  let regApi = null;
  let memApi = null;

  function pcToLine(pc) {
    if (!program) return null;
    const hit = program.text.find((t) => (t.addr >>> 0) === (pc >>> 0));
    return hit ? hit.line : null;
  }

  function getBreakpointPcs() {
    const bps = new Set();
    if (!program) return bps;
    const lines = editor.getBreakpoints();
    for (const t of program.text) {
      if (lines.has(t.line)) bps.add(t.addr >>> 0);
    }
    return bps;
  }

  function syncViews(changedRegs = []) {
    if (!cpu || !program) return;
    const st = cpu.state;
    const pc = st.pc >>> 0;
    editor.setActiveLine(pcToLine(pc));

    if (!regApi) {
      regApi = mountRegisterView(regHost, {
        regs: st.regs,
        abi,
        format: hexMode ? 'hex' : 'dec',
        testIdPrefix: `${prefix}-reg`,
      });
    } else {
      regApi.update(st.regs, changedRegs);
    }

    const baseAddr = memSeg === 'stack' ? Math.max(0x7FFFE000, ((st.regs[2] >>> 0) - 16) & ~3) : 0x10010000;
    if (!memApi) {
      memApi = mountMemoryView(memHost, {
        memory: cpu.memory,
        base: baseAddr,
        rows: 4,
        testIdPrefix: `${prefix}-mem`,
      });
    } else {
      memApi.update({ memory: cpu.memory, base: baseAddr });
    }

    listingHost.replaceChildren(
      ...program.text.map((t) =>
        h('div', { class: `sim-listing-row ${(t.addr >>> 0) === pc ? 'is-active' : ''}` },
          h('span', null, toHex(t.addr, 8)),
          h('span', null, toHex(t.word, 8)),
          h('span', null, t.source.trim())
        )
      )
    );

    const rawOut = Array.isArray(st.output) ? st.output.join('') : String(st.output ?? '');
    consoleEl.textContent = rawOut;
    if (lastStepResult) {
      explainEl.textContent = explainStep(lastStepResult, { abi }) || '';
    }
  }

  function assembleProgram() {
    running = false;
    const res = assemble(editor.getValue());
    if (!res.ok) {
      editor.setErrors(res.errors);
      const first = res.errors[0] || { line: 1, code: 'error', message: 'Gagal merakit' };
      statusEl.textContent = `Error baris ${first.line} (${first.code}): ${first.message}`;
      return false;
    }
    editor.setErrors([]);
    program = res;
    cpu = createCPU({ program });
    dirty = false;
    dirtyBanner.hidden = true;
    lastStepResult = null;
    statusEl.textContent = `Berhasil dirakit: ${program.text.length} instruksi.`;
    syncViews();
    return true;
  }

  function doStep() {
    if (!cpu || dirty) {
      if (!assembleProgram()) return;
    }
    const r = cpu.step();
    lastStepResult = r;
    const changed = (r.changes?.regs || []).map((c) => c.r);
    syncViews(changed);
    if (r.status === 'exit') {
      statusEl.textContent = `Program selesai (exit ${cpu.state.exitCode}) setelah ${cpu.state.steps} langkah.`;
    } else if (r.status === 'end-of-text') {
      statusEl.textContent = `Akhir .text tercapai (${cpu.state.steps} langkah). Tambahkan li a7, 10 + ecall untuk keluar rapi.`;
    } else if (r.status === 'error') {
      statusEl.textContent = `Runtime error: ${r.error?.message || 'kesalahan eksekusi'}`;
    } else {
      statusEl.textContent = `Langkah ${cpu.state.steps} · PC = ${toHex(cpu.state.pc >>> 0, 8)}`;
    }
  }

  async function doRun() {
    if (running) return;
    if (!cpu || dirty) {
      if (!assembleProgram()) return;
    }
    running = true;
    statusEl.textContent = 'Menjalankan program…';
    const bps = getBreakpointPcs();
    const res = await cpu.run({ maxSteps: 100_000, breakpoints: bps, chunk: 2000 });
    running = false;
    syncViews();
    if (res.status === 'exit') {
      statusEl.textContent = `Program selesai (exit ${res.exitCode}) setelah ${res.steps} langkah.`;
    } else if (res.status === 'breakpoint') {
      statusEl.textContent = `Berhenti di breakpoint (${toHex(res.pc >>> 0, 8)}) pada langkah ${res.steps}.`;
    } else if (res.status === 'step-limit') {
      statusEl.textContent = 'Batas langkah tercapai (100.000 langkah) — kemungkinan loop tak berujung.';
    } else if (res.status === 'end-of-text') {
      statusEl.textContent = `Akhir .text tercapai setelah ${res.steps} langkah.`;
    } else if (res.status === 'error') {
      statusEl.textContent = `Runtime error: ${res.error?.message || 'kesalahan eksekusi'}`;
    }
  }

  function doStepBack() {
    if (!cpu) return;
    if (cpu.undo()) {
      lastStepResult = null;
      syncViews();
      statusEl.textContent = `Mundur ke langkah ${cpu.state.steps} · PC = ${toHex(cpu.state.pc >>> 0, 8)}`;
    } else {
      statusEl.textContent = 'Sudah di awal eksekusi (tidak bisa mundur lagi).';
    }
  }

  function doReset() {
    if (!cpu) return;
    running = false;
    cpu.reset();
    lastStepResult = null;
    syncViews();
    statusEl.textContent = 'CPU di-reset ke awal program.';
  }

  function doShare() {
    const src = editor.getValue();
    if (src.length > 6000) {
      shareNote.textContent = 'Program terlalu panjang untuk tautan (>6000 karakter).';
      return;
    }
    const url = `${location.pathname}#src=${encodeBase64Url(src)}`;
    history.replaceState(null, '', url);
    shareNote.textContent = 'Tautan diperbarui di address bar (#src=…).';
  }

  exampleSelect.addEventListener('change', () => {
    const found = SIM_EXAMPLES.find((x) => x.id === exampleSelect.value);
    if (found) {
      editor.setValue(found.source);
      assembleProgram();
    }
  });

  const regPane = h('div', null, regHost);
  const memPane = h('div', { hidden: true },
    h('div', { class: 'sim-tabs', style: 'margin-bottom: var(--sp-2);' },
      h('button', { type: 'button', class: 'sim-tab-btn is-active', onClick: () => { memSeg = 'data'; syncViews(); } }, '.data (0x10010000)'),
      h('button', { type: 'button', class: 'sim-tab-btn', onClick: () => { memSeg = 'stack'; syncViews(); } }, 'Stack (sp)')
    ),
    memHost
  );
  const listPane = h('div', { hidden: true }, listingHost);

  const tabBtns = [
    { id: 'reg', label: 'Register' },
    { id: 'mem', label: 'Memori' },
    { id: 'list', label: 'Listing' },
  ].map((t) =>
    h('button', {
      type: 'button',
      class: `sim-tab-btn ${t.id === 'reg' ? 'is-active' : ''}`,
      onClick: () => {
        activeTab = t.id;
        regPane.hidden = activeTab !== 'reg';
        memPane.hidden = activeTab !== 'mem';
        listPane.hidden = activeTab !== 'list';
        for (const b of tabBtns) b.classList.toggle('is-active', b.textContent === t.label);
      },
    }, t.label)
  );

  el.replaceChildren(
    h('div', { class: 'sim-wrap' },
      h('div', { class: 'sim-toolbar' },
        exampleSelect,
        h('button', { type: 'button', class: 'btn btn--sm', 'data-testid': `${prefix}-assemble`, onClick: assembleProgram }, 'Rakit'),
        h('button', { type: 'button', class: 'btn btn--sm', 'data-testid': `${prefix}-run`, onClick: doRun }, '▶ Jalankan'),
        h('button', { type: 'button', class: 'btn btn--ghost btn--sm', 'data-testid': `${prefix}-step`, onClick: doStep }, '▶| Langkah'),
        h('button', { type: 'button', class: 'btn btn--ghost btn--sm', 'data-testid': `${prefix}-step-back`, onClick: doStepBack }, '◀ Mundur'),
        h('button', { type: 'button', class: 'btn btn--ghost btn--sm', 'data-testid': `${prefix}-reset`, onClick: doReset }, '⏮ Reset'),
        h('button', {
          type: 'button', class: 'btn btn--ghost btn--sm',
          onClick: () => { abi = !abi; if (regApi) regApi.setOptions({ abi }); },
        }, 'ABI/x'),
        h('button', {
          type: 'button', class: 'btn btn--ghost btn--sm',
          onClick: () => { hexMode = !hexMode; if (regApi) regApi.setOptions({ format: hexMode ? 'hex' : 'dec' }); },
        }, 'Hex/Des'),
        h('button', { type: 'button', class: 'btn btn--ghost btn--sm', 'data-testid': `${prefix}-share`, onClick: doShare }, 'Bagikan'),
        shareNote
      ),
      dirtyBanner,
      h('div', { class: 'sim-grid' },
        h('div', { class: 'sim-panel' },
          h('strong', null, 'Editor Kode (klik nomor baris untuk breakpoint)'),
          editorHost
        ),
        h('div', { class: 'sim-panel' },
          h('div', { class: 'sim-tabs' }, ...tabBtns),
          regPane,
          memPane,
          listPane
        )
      ),
      h('div', { class: 'sim-panel' },
        h('strong', null, 'Konsol & Penjelasan Langkah'),
        statusEl,
        consoleEl,
        explainEl
      )
    )
  );

  assembleProgram();

  return {
    setSource(src) {
      editor.setValue(src);
      assembleProgram();
    },
    assembleProgram,
    destroy() {
      running = false;
      if (regApi) regApi.destroy();
      if (memApi) memApi.destroy();
      editor.destroy();
      el.replaceChildren();
    },
  };
}
