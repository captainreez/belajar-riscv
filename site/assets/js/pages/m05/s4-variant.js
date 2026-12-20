import { h } from '../../ui/dom.js';
import { createNarrator } from '../../ui/narrator.js';
import { buildRiscvVariant } from '../../core/isa.js';

const EXTENSIONS = [
  { id: 'M', title: 'M — Perkalian & Pembagian', ex: 'mul, div, rem (+8 instruksi di atas 40 instruksi RV32I)' },
  { id: 'A', title: 'A — Operasi Atomik', ex: 'amoadd.w, lr.w, sc.w (sinkronisasi multi-core)' },
  { id: 'F', title: 'F — Floating-Point Tunggal', ex: 'fadd.s, fmul.s (32-bit IEEE 754)' },
  { id: 'D', title: 'D — Floating-Point Ganda', ex: 'fadd.d (64-bit IEEE 754; otomatis mewajibkan F)' },
  { id: 'C', title: 'C — Instruksi Terkompresi', ex: 'c.addi, c.lw 16-bit (biasa menghemat 25–30% ukuran kode)' },
  { id: 'V', title: 'V — Ekstensi Vektor', ex: 'vadd.vv (pemrosesan vektor SIMD)' },
  { id: 'Zicsr', title: 'Zicsr — Register Kontrol', ex: 'csrrw, csrrs (akses CSR trap & penghitung)' },
  { id: 'Zifencei', title: 'Zifencei — Sinkronisasi Instruksi', ex: 'fence.i (menyelaraskan cache instruksi)' },
];

/**
 * Memasang stage S4 (Pembangun varian ISA RISC-V interaktif) untuk M05 S4.
 * @param {HTMLElement} el - Kontainer stage S4.
 * @returns {{ destroy: () => void }} API widget.
 */
export function mountS4Variant(el) {
  const scene = el.closest('.scene');
  const narrator = createNarrator(
    scene?.querySelector('[data-narrator]'),
    'Aktifkan XLEN, basis I/E, dan ekstensi untuk menyusun nama varian ISA RISC-V kanonik.'
  );

  let xlen = 32;
  let base = 'I';
  const activeExt = new Set(['M']);

  const banner = h('div', { class: 'm05-variant-banner', 'data-testid': 'm05-variant-name' }, 'RV32IM');
  const infoLine = h('div', { class: 'mono', style: { fontSize: 'var(--fs-xs)', color: 'var(--text-muted)', marginBottom: 'var(--sp-3)' } });

  const btnX32 = h('button', {
    type: 'button', class: 'btn btn--sm', 'aria-pressed': 'true', 'data-testid': 'm05-xlen-32',
    onClick: () => { xlen = 32; render('XLEN = 32 bit dipilih.'); },
  }, 'RV32');
  const btnX64 = h('button', {
    type: 'button', class: 'btn btn--ghost btn--sm', 'aria-pressed': 'false', 'data-testid': 'm05-xlen-64',
    onClick: () => { xlen = 64; if (base === 'E') base = 'I'; render('XLEN = 64 bit dipilih (basis I).'); },
  }, 'RV64');
  const btnBaseI = h('button', {
    type: 'button', class: 'btn btn--sm', 'aria-pressed': 'true',
    onClick: () => { base = 'I'; render('Basis Integer I (32 register, 40 instruksi dasar).'); },
  }, 'Basis I (32 reg)');
  const btnBaseE = h('button', {
    type: 'button', class: 'btn btn--ghost btn--sm', 'aria-pressed': 'false',
    onClick: () => { xlen = 32; base = 'E'; render('Basis Embedded E (16 register, khusus RV32).'); },
  }, 'Basis E (16 reg)');

  const extBtns = EXTENSIONS.map((ext) =>
    h('button', {
      type: 'button',
      class: `btn btn--sm ${activeExt.has(ext.id) ? '' : 'btn--ghost'}`,
      'aria-pressed': activeExt.has(ext.id) ? 'true' : 'false',
      'data-testid': `m05-ext-${ext.id}`,
      onClick: () => {
        if (activeExt.has(ext.id)) {
          activeExt.delete(ext.id);
          if (ext.id === 'F' && activeExt.has('D')) activeExt.delete('D');
        } else {
          activeExt.add(ext.id);
          if (ext.id === 'D' && !activeExt.has('F')) {
            activeExt.add('F');
            render('D (double) membutuhkan F (single) — ekstensi F otomatis ikut aktif!');
            return;
          }
        }
        render(`${ext.title}: ${ext.ex}.`);
      },
    }, ext.id)
  );

  function render(msg) {
    const res = buildRiscvVariant({ xlen, base, extensions: activeExt });
    if (res.autoAddedF) activeExt.add('F');
    banner.textContent = res.name;
    infoLine.textContent = res.usedG
      ? 'Singkatan G = IMAFD + Zicsr + Zifencei aktif secara kanonik!'
      : `Basis: ${res.effectiveBase} (${res.effectiveBase === 'E' ? '16 register embedded' : '32 register, 40 instruksi dasar'}) | Ekstensi: ${res.normalizedExtensions.join(', ') || 'tidak ada'}`;

    btnX32.className = `btn btn--sm ${xlen === 32 ? '' : 'btn--ghost'}`;
    btnX32.setAttribute('aria-pressed', xlen === 32 ? 'true' : 'false');
    btnX64.className = `btn btn--sm ${xlen === 64 ? '' : 'btn--ghost'}`;
    btnX64.setAttribute('aria-pressed', xlen === 64 ? 'true' : 'false');
    btnBaseI.className = `btn btn--sm ${res.effectiveBase === 'I' ? '' : 'btn--ghost'}`;
    btnBaseI.setAttribute('aria-pressed', res.effectiveBase === 'I' ? 'true' : 'false');
    btnBaseE.className = `btn btn--sm ${res.effectiveBase === 'E' ? '' : 'btn--ghost'}`;
    btnBaseE.setAttribute('aria-pressed', res.effectiveBase === 'E' ? 'true' : 'false');
    btnBaseE.disabled = xlen === 64;

    extBtns.forEach((btn, idx) => {
      const id = EXTENSIONS[idx].id;
      const on = activeExt.has(id);
      btn.className = `btn btn--sm ${on ? '' : 'btn--ghost'}`;
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    if (msg) narrator.say(msg);
  }

  el.replaceChildren(
    h('div', { class: 'm05-controls' }, btnX32, btnX64, btnBaseI, btnBaseE),
    h('div', { class: 'm05-controls', role: 'group', 'aria-label': 'Pilih ekstensi RISC-V' },
      ...extBtns,
      h('button', {
        type: 'button', class: 'btn btn--ghost btn--sm',
        onClick: () => {
          xlen = 64; base = 'I';
          ['M', 'A', 'F', 'D', 'C', 'Zicsr', 'Zifencei'].forEach((e) => activeExt.add(e));
          activeExt.delete('V');
          render('Preset Linux 64-bit populer: RV64GC (G = IMAFD + Zicsr + Zifencei, plus C).');
        },
      }, 'Contoh: RV64GC'),
      h('button', {
        type: 'button', class: 'btn btn--ghost btn--sm',
        onClick: () => {
          xlen = 32; base = 'I'; activeExt.clear(); activeExt.add('M');
          render('Dikembalikan ke varian simulator situs: RV32IM (40 + 8 = 48 instruksi).');
        },
      }, 'Reset (RV32IM)')
    ),
    banner,
    infoLine,
    h('div', { class: 'm05-cards-grid' },
      ...EXTENSIONS.map((ext) =>
        h('div', { class: 'm05-card' },
          h('strong', null, ext.title),
          h('p', { style: { margin: '4px 0 0', fontSize: 'var(--fs-xs)', color: 'var(--text-muted)' } }, ext.ex)
        )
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
