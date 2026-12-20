import { h } from '../../ui/dom.js';
import { createNarrator } from '../../ui/narrator.js';

const TIERS = [
  { name: 'Register CPU', cap: '~128 B', lat: '1 siklus (~0,3 ns)', human: '1 detik (di tanganmu)', w: 30 },
  { name: 'Cache L1', cap: '32–64 KiB', lat: '~4 siklus (~1 ns)', human: '4 detik (di meja kerja)', w: 42 },
  { name: 'Cache L2', cap: '256 KiB–1 MiB', lat: '~12 siklus (~4 ns)', human: '12 detik (di rak buku)', w: 54 },
  { name: 'Cache L3', cap: '4–32 MiB', lat: '~40 siklus (~15 ns)', human: '40 detik (di ruangan sebelah)', w: 66 },
  { name: 'DRAM (RAM)', cap: '8–64 GiB', lat: '~200 siklus (~70 ns)', human: '3,3 menit (ke minimarket)', w: 78 },
  { name: 'SSD NVMe', cap: '512 GiB–4 TiB', lat: '~100.000 siklus (~30 µs)', human: '1,1 hari (perkiraan)', w: 90 },
  { name: 'HDD', cap: '2–20 TiB', lat: '~10.000.000 siklus (~4 ms)', human: '4 bulan (perkiraan)', w: 100 },
];

/**
 * Memasang stage S1 (Piramida memori & analogi waktu manusiawi) untuk M17.
 * @param {HTMLElement} el - Kontainer stage S1.
 * @returns {{ destroy: () => void }} API widget.
 */
export function mountS1Pyramid(el) {
  const scene = el.closest('.scene');
  const narrator = createNarrator(
    scene?.querySelector('[data-narrator]'),
    'Klik salah satu tingkat piramida atau aktifkan analogi 1 siklus = 1 detik.'
  );

  let humanMode = false;
  let activeIdx = 1;
  const pyrHost = h('div', { class: 'm17-pyramid' });
  const modeBtn = h('button', {
    type: 'button',
    class: 'btn btn--ghost btn--sm',
    'aria-pressed': 'false',
    onClick: () => {
      humanMode = !humanMode;
      modeBtn.setAttribute('aria-pressed', humanMode ? 'true' : 'false');
      modeBtn.textContent = humanMode ? 'Analogi 1 siklus = 1 dtk: ON' : 'Analogi 1 siklus = 1 dtk: OFF';
      render();
    },
  }, 'Analogi 1 siklus = 1 dtk: OFF');

  function render() {
    pyrHost.replaceChildren(
      ...TIERS.map((t, i) =>
        h('button', {
          type: 'button',
          class: `m17-tier ${i === activeIdx ? 'is-active' : ''}`,
          style: `width:${t.w}%;`,
          onClick: () => {
            activeIdx = i;
            render();
            narrator.say(`${t.name} (${t.cap}): latensi ${humanMode ? t.human : t.lat}.`, 'info');
          },
        }, `${t.name} · ${t.cap} · ${humanMode ? t.human : t.lat}`)
      )
    );
  }

  el.replaceChildren(
    h('div', { class: 'm17-controls' }, modeBtn),
    pyrHost
  );
  render();

  return {
    destroy() {
      narrator.destroy();
      el.replaceChildren();
    },
  };
}
