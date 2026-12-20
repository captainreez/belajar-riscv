import { mountSimulator } from '../../ui/simulator.js';
import { createNarrator } from '../../ui/narrator.js';

/**
 * Memasang stage S1 (Simulator penuh interaktif) untuk M13.
 * @param {HTMLElement} el - Kontainer stage S1.
 * @returns {{ destroy: () => void }} API widget.
 */
export function mountS1Sim(el) {
  const scene = el.closest('.scene');
  const narrator = createNarrator(
    scene?.querySelector('[data-narrator]'),
    'Coba pilih P04-factorial, pasang breakpoint di baris loop P02, atau uji loop tak berujung (main: j main).'
  );

  const simApi = mountSimulator(el, { testIdPrefix: 'm13', saveDraft: false });

  return {
    destroy() {
      simApi.destroy();
      narrator.destroy();
    },
  };
}
