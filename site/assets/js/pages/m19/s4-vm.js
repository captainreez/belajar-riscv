import { h } from '../../ui/dom.js';
import { createNarrator } from '../../ui/narrator.js';

const ADDRS = [
  { va: '0x00400123', prog: 'Program A', vpn: '0x00400', offset: '0x123', ppn: '0x00012', pa: '0x00012123', valid: true },
  { va: '0x00400123-B', label: '0x00400123 (Program B)', prog: 'Program B', vpn: '0x00400', offset: '0x123', ppn: '0x00089', pa: '0x00089123', valid: true },
  { va: '0x00401040', prog: 'Program A', vpn: '0x00401', offset: '0x040', ppn: '—', pa: 'Page Fault!', valid: false },
];

/**
 * Memasang stage S4 (Terjemahan Virtual Address -> Physical Address) untuk M19.
 * @param {HTMLElement} el - Kontainer stage S4.
 * @returns {{ destroy: () => void }} API widget.
 */
export function mountS4Vm(el) {
  const scene = el.closest('.scene');
  const narrator = createNarrator(
    scene?.querySelector('[data-narrator]'),
    'Pilih alamat virtual untuk melihat pemecahan VPN + offset (12 bit) dan hasil terjemahan ke alamat fisik.'
  );

  const sel = h('select', {
    class: 'btn btn--ghost btn--sm',
    'aria-label': 'Pilih alamat virtual',
    'data-testid': 'm19-vm-addr',
  }, ...ADDRS.map((a) => h('option', { value: a.va }, a.label || `${a.va} (${a.prog})`)));

  const vpnEl = h('span', { class: 'reg' }, '0x00400');
  const offEl = h('span', { class: 'reg', 'data-testid': 'm19-vm-offset' }, '0x123');
  const paEl = h('span', { class: 'reg' }, '0x00012123');

  function render() {
    const cur = ADDRS.find((a) => a.va === sel.value) || ADDRS[0];
    vpnEl.textContent = cur.vpn;
    offEl.textContent = cur.offset;
    paEl.textContent = cur.pa;
    narrator.say(
      cur.valid
        ? `${cur.prog}: VPN ${cur.vpn} dipetakan ke PPN ${cur.ppn}; offset ${cur.offset} tetap → alamat fisik ${cur.pa}. (TLB mempercepat pencarian ini.)`
        : 'Entri tabel halaman tidak valid → memicu Page Fault agar OS menanganinya.',
      cur.valid ? 'ok' : 'warn'
    );
  }

  sel.addEventListener('change', render);

  el.replaceChildren(
    h('div', { class: 'm19-controls' }, h('label', null, 'Alamat Virtual: ', sel)),
    h('div', { class: 'm19-controls', style: 'margin-bottom:0;' },
      h('span', null, 'VPN (20 bit): ', vpnEl),
      h('span', null, 'Offset (12 bit): ', offEl),
      h('span', null, 'Alamat Fisik: ', paEl)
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
