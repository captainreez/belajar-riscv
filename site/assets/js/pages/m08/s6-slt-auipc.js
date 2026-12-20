import { h } from '../../ui/dom.js';
import { createNarrator } from '../../ui/narrator.js';
import { mountMiniSim } from '../../ui/mini-sim.js';

const AUIPC_PROG = `auipc a5, 0
auipc t0, 1`;

/**
 * Memasang stage S6 (slt/slti/sltiu boolean + auipc membaca PC) untuk M08 S6.
 * @param {HTMLElement} el - Kontainer stage S6.
 * @returns {{ destroy: () => void }} API widget.
 */
export function mountS6SltAuipc(el) {
  const scene = el.closest('.scene');
  const narrator = createNarrator(
    scene?.querySelector('[data-narrator]'),
    'Jalankan mini-sim auipc atau uji seqz (sltiu rd, rs, 1) untuk melihat cara membuat nilai boolean.'
  );

  let xVal = 0;
  const simHost = h('div');
  const seqzOut = h('strong', { class: 'mono' }, '1');

  const simApi = mountMiniSim(simHost, {
    source: AUIPC_PROG,
    abi: true,
    showRegisters: false,
    testIdPrefix: 'm08-auipc',
    onStep: (res, st) => {
      if (!res) return;
      if (res.decoded?.mnemonic === 'auipc') {
        const rd = res.decoded.rd;
        narrator.say(`auipc mengisi register x${rd} berdasarkan PC saat instruksi itu dijalankan (${st.regs[rd]}).`, 'ok');
      }
    },
  });

  el.replaceChildren(
    h('div', { class: 'm08-panel', style: { marginBottom: 'var(--sp-3)' } },
      h('strong', null, 'Membuat Boolean dengan slt / sltiu (seqz)'),
      h('div', { class: 'm08-controls', style: { marginBottom: 0 } },
        h('button', {
          type: 'button', class: 'btn btn--ghost btn--sm',
          onClick: () => { xVal = 0; seqzOut.textContent = '1'; narrator.say('x = 0: sltiu rd, rs, 1 → 0 < 1 = 1 (true, seqz!).'); },
        }, 'Set x = 0'),
        h('button', {
          type: 'button', class: 'btn btn--ghost btn--sm',
          onClick: () => { xVal = 5; seqzOut.textContent = '0'; narrator.say('x = 5: sltiu rd, rs, 1 → 5 < 1 = 0 (false).'); },
        }, 'Set x = 5'),
        h('span', { class: 'reg' }, h('span', null, 'seqz = sltiu rd, x, 1'), seqzOut)
      )
    ),
    simHost
  );

  return {
    destroy() {
      simApi.destroy();
      narrator.destroy();
      el.replaceChildren();
    },
  };
}
