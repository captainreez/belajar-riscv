import { h } from '../../ui/dom.js';
import { createNarrator } from '../../ui/narrator.js';
import { svgEl } from '../../ui/svg.js';

/**
 * Memasang stage S2 (Penggaris panjang instruksi & perbandingan dekoder RISC vs CISC) untuk M05 S2.
 * @param {HTMLElement} el - Kontainer stage S2.
 * @returns {{ destroy: () => void }} API widget.
 */
export function mountS2RiscCisc(el) {
  const scene = el.closest('.scene');
  const narrator = createNarrator(
    scene?.querySelector('[data-narrator]'),
    'Bandingkan panjang instruksi tetap RISC-V (4 byte) dengan panjang bervariasi x86 (1–15 byte).'
  );

  let showDecode = false;
  const svgHost = h('div');
  const btnDecode = h('button', {
    type: 'button',
    class: 'btn btn--ghost btn--sm',
    'aria-pressed': 'false',
    onClick: () => {
      showDecode = !showDecode;
      render();
      narrator.say(
        showDecode
          ? 'RISC: batas instruksi langsung diketahui tiap 4 byte (dekoder sederhana). CISC: harus memindai panjang tiap instruksi (kode lebih padat).'
          : 'Penggaris menampilkan perbedaan ukuran instruksi di memori.'
      );
    },
  }, 'Tampilkan siklus pemrosesan');

  function render() {
    btnDecode.className = `btn btn--sm ${showDecode ? '' : 'btn--ghost'}`;
    btnDecode.setAttribute('aria-pressed', showDecode ? 'true' : 'false');

    const ciscWidths = [16, 48, 32, 88, 24, 56];
    let cx = 20;
    const ciscRects = ciscWidths.map((w, i) => {
      const rx = cx;
      cx += w + 4;
      const bytes = Math.round(w / 8);
      return [
        svgEl('rect', {
          x: rx, y: 88, width: w, height: 26, rx: 4,
          fill: showDecode && i % 2 === 1 ? 'var(--f-rd)' : 'var(--surface-2)',
          stroke: 'var(--border)', 'stroke-width': 1.5,
        }),
        svgEl('text', { x: rx + w / 2, y: 105, 'text-anchor': 'middle', 'font-size': 8.5, fill: 'var(--text)', class: 'mono' }, `${bytes}B`),
      ];
    });

    const svg = svgEl('svg', { viewBox: '0 0 380 142', role: 'img', 'aria-label': 'Perbandingan panjang instruksi RISC-V vs x86' },
      svgEl('title', null, 'RISC-V selalu 4 byte; CISC x86 1 sampai 15 byte'),
      svgEl('text', { x: 20, y: 18, 'font-size': 10, 'font-weight': 700, fill: 'var(--text)' },
        `RISC-V (tanpa C): selalu 4 byte/instruksi${showDecode ? ' — batas instan di +4' : ''}`
      ),
      ...[0, 1, 2, 3, 4].map((i) => {
        const rx = 20 + i * 68;
        return [
          svgEl('rect', {
            x: rx, y: 26, width: 64, height: 26, rx: 4,
            fill: showDecode ? 'var(--f-imm)' : 'var(--surface)',
            stroke: showDecode ? 'var(--warning)' : 'var(--primary)', 'stroke-width': 1.5,
          }),
          svgEl('text', {
            x: rx + 32, y: 43, 'text-anchor': 'middle', 'font-size': 9, 'font-weight': 700,
            fill: showDecode ? 'var(--field-text)' : 'var(--text)', class: 'mono',
          }, '4B'),
        ];
      }),
      svgEl('text', { x: 20, y: 78, 'font-size': 10, 'font-weight': 700, fill: 'var(--text)' },
        `CISC (x86): bervariasi 1–15 byte${showDecode ? ' — dekoder baca berurutan' : ''}`
      ),
      ...ciscRects
    );
    svgHost.replaceChildren(svg);
  }

  el.replaceChildren(
    h('div', { class: 'm05-controls' },
      btnDecode,
      h('button', {
        type: 'button', class: 'btn btn--ghost btn--sm',
        onClick: () => { showDecode = false; render(); narrator.say('RISC: dekoder sederhana. CISC: kode lebih padat. Prosesor modern saling meminjam ide.'); },
      }, 'Reset')
    ),
    svgHost,
    h('div', { class: 'm05-impl-grid', style: { marginTop: 'var(--sp-3)' } },
      h('div', { class: 'm05-card' },
        h('strong', null, 'Gaya CISC: Tambah Langsung di Memori'),
        h('pre', { class: 'mono', style: { fontSize: 'var(--fs-xs)', margin: '6px 0' } }, 'add [ebx], eax   ; baca + tambah + simpan'),
        h('p', { style: { margin: 0, fontSize: 'var(--fs-xs)', color: 'var(--text-muted)' } }, 'Lebih ringkas di file kode, namun dekoder harus memecah panjang instruksi.')
      ),
      h('div', { class: 'm05-card' },
        h('strong', null, 'Gaya RISC-V: Arsitektur Load-Store'),
        h('pre', { class: 'mono', style: { fontSize: 'var(--fs-xs)', margin: '6px 0' } }, 'lw  t0, 0(a1)\nadd a0, a0, t0\nsw  a0, 0(a1)'),
        h('p', { style: { margin: 0, fontSize: 'var(--fs-xs)', color: 'var(--text-muted)' } }, 'ALU hanya menyentuh register; akses memori terpisah di load/store.')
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
