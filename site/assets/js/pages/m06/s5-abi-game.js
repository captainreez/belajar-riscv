import { h } from '../../ui/dom.js';
import { createNarrator } from '../../ui/narrator.js';
import { mountStepper } from '../../ui/stepper.js';

const CHIPS = [
  { name: 'ra', owner: 'caller' },
  { name: 'sp', owner: 'callee' },
  { name: 't0', owner: 'caller' },
  { name: 't1', owner: 'caller' },
  { name: 't5', owner: 'caller' },
  { name: 's0', owner: 'callee' },
  { name: 's1', owner: 'callee' },
  { name: 's5', owner: 'callee' },
  { name: 'a0', owner: 'caller' },
  { name: 'a1', owner: 'caller' },
  { name: 'a5', owner: 'caller' },
  { name: 'a7', owner: 'caller' },
];

const STORY = [
  '1. main menyimpan nilai penting di s0 = 99 dan sementara di t0 = 5.',
  '2. main memanggil fungsi hitung().',
  '3. hitung() bebas mengubah t0 = 123, namun wajib menyimpan & memulihkan s0 ke stack.',
  '4. Kembali ke main: s0 tetap 99 (utuh!), sedangkan t0 berubah menjadi 123.',
];

/**
 * Memasang stage S5 (Game kontrak caller-saved vs callee-saved dengan keyboard & seret) untuk M06 S5.
 * @param {HTMLElement} el - Kontainer stage S5.
 * @returns {{ destroy: () => void }} API widget.
 */
export function mountS5AbiGame(el) {
  const scene = el.closest('.scene');
  const narrator = createNarrator(
    scene?.querySelector('[data-narrator]'),
    'Pilih chip register (klik atau keyboard), lalu tempatkan ke ember Caller-saved atau Callee-saved.'
  );

  const placement = Object.fromEntries(CHIPS.map((c) => [c.name, 'pool']));
  let selectedChip = 's0';
  let checked = false;

  const poolHost = h('div', { class: 'm06-bucket' });
  const callerHost = h('div', { class: 'm06-bucket', 'data-testid': 'm06-bucket-caller' });
  const calleeHost = h('div', { class: 'm06-bucket', 'data-testid': 'm06-bucket-callee' });
  const resultBox = h('div', { class: 'mono', style: { fontSize: 'var(--fs-sm)', marginTop: 'var(--sp-2)' }, 'data-testid': 'm06-bucket-result' }, 'Belum diperiksa.');
  const storyBox = h('div', { class: 'callout callout--info', style: { marginTop: 'var(--sp-3)' } });
  const stepperHost = h('div');

  function moveChip(chipName, targetBucket) {
    if (!chipName || !placement[chipName]) return;
    placement[chipName] = targetBucket;
    checked = false;
    render();
  }

  function makeDropZone(zone, targetBucket) {
    zone.addEventListener('dragover', (e) => { e.preventDefault(); zone.classList.add('is-target'); });
    zone.addEventListener('dragleave', () => { zone.classList.remove('is-target'); });
    zone.addEventListener('drop', (e) => {
      e.preventDefault();
      zone.classList.remove('is-target');
      const chip = e.dataTransfer?.getData('text/plain') || selectedChip;
      moveChip(chip, targetBucket);
    });
    zone.addEventListener('click', (e) => {
      if (e.target === zone && selectedChip) {
        moveChip(selectedChip, targetBucket);
      }
    });
  }

  makeDropZone(poolHost, 'pool');
  makeDropZone(callerHost, 'caller');
  makeDropZone(calleeHost, 'callee');

  function render() {
    const groups = { pool: [], caller: [], callee: [] };
    let correct = 0;
    let placed = 0;

    for (const c of CHIPS) {
      const loc = placement[c.name];
      if (loc !== 'pool') placed += 1;
      const isOk = checked && loc !== 'pool' && loc === c.owner;
      const isErr = checked && loc !== 'pool' && loc !== c.owner;
      if (isOk) correct += 1;

      const chipEl = h('button', {
        type: 'button',
        class: `m06-chip ${selectedChip === c.name ? 'is-selected' : ''} ${isOk ? 'is-ok' : isErr ? 'is-err' : ''}`,
        draggable: 'true',
        'aria-pressed': selectedChip === c.name ? 'true' : 'false',
        'data-testid': `m06-chip-${c.name}`,
        onDragStart: (e) => { selectedChip = c.name; e.dataTransfer?.setData('text/plain', c.name); },
        onClick: () => {
          selectedChip = c.name;
          render();
          narrator.say(`Chip ${c.name} dipilih — tekan tombol ember Caller-saved atau Callee-saved untuk memindahkannya.`);
        },
      }, c.name);
      groups[loc].push(chipEl);
    }

    poolHost.replaceChildren(...groups.pool);
    callerHost.replaceChildren(...groups.caller);
    calleeHost.replaceChildren(...groups.callee);

    if (checked) {
      resultBox.textContent = placed === 0
        ? 'Tempatkan minimal satu chip sebelum memeriksa.'
        : `Benar ${correct} dari ${placed} chip yang ditempatkan (ra, t*, a* = Caller; sp, s* = Callee).`;
    } else {
      resultBox.textContent = `Chip terpilih: ${selectedChip || '—'}. Gunakan tombol di atas atau seret ke ember.`;
    }
  }

  const stepperApi = mountStepper(stepperHost, {
    total: 4,
    autoplayMs: 900,
    label: (i) => `Cerita panggilan fungsi: ${i + 1}/4`,
    onStep: (i) => {
      storyBox.replaceChildren(
        h('div', null,
          h('div', { class: 'callout__title' }, 'Alur Kontrak main() → hitung()'),
          h('p', { style: { margin: 0, fontSize: 'var(--fs-sm)' } }, STORY[i] || STORY[0])
        )
      );
    },
  });
  stepperApi.goto(0);

  el.replaceChildren(
    h('div', { class: 'm06-controls' },
      h('button', {
        type: 'button', class: 'btn btn--ghost btn--sm',
        onClick: () => moveChip(selectedChip, 'caller'),
      }, '→ Taruh di Caller-saved'),
      h('button', {
        type: 'button', class: 'btn btn--ghost btn--sm',
        onClick: () => moveChip(selectedChip, 'callee'),
      }, '→ Taruh di Callee-saved'),
      h('button', {
        type: 'button', class: 'btn btn--sm',
        onClick: () => {
          checked = true;
          render();
          narrator.say('Pemeriksaan selesai: ra, t*, dan a* adalah caller-saved; sp dan s* adalah callee-saved.', 'ok');
        },
      }, 'Periksa Penempatan'),
      h('button', {
        type: 'button', class: 'btn btn--ghost btn--sm',
        onClick: () => {
          for (const c of CHIPS) placement[c.name] = 'pool';
          checked = false;
          selectedChip = 's0';
          render();
          narrator.say('Daftar chip diatur ulang.');
        },
      }, 'Reset')
    ),
    h('div', { style: { marginBottom: 'var(--sp-3)' } },
      h('div', { class: 'mono', style: { fontSize: 'var(--fs-xs)', marginBottom: '4px' } }, 'Daftar Register (pilih atau seret):'),
      poolHost
    ),
    h('div', { class: 'm06-two-col' },
      h('div', { class: 'm06-panel' },
        h('strong', null, 'Disimpan Pemanggil (Caller-saved)'),
        h('span', { style: { fontSize: 'var(--fs-xs)', color: 'var(--text-muted)' } }, 'Boleh dirusak oleh fungsi yang dipanggil (ra, t*, a*).'),
        callerHost
      ),
      h('div', { class: 'm06-panel' },
        h('strong', null, 'Disimpan Terpanggil (Callee-saved)'),
        h('span', { style: { fontSize: 'var(--fs-xs)', color: 'var(--text-muted)' } }, 'Harus tetap utuh setelah fungsi kembali (sp, s*).'),
        calleeHost
      )
    ),
    resultBox,
    storyBox,
    h('div', { style: { marginTop: 'var(--sp-2)' } }, stepperHost)
  );
  render();

  return {
    destroy() {
      stepperApi.destroy();
      narrator.destroy();
      el.replaceChildren();
    },
  };
}
