import { h } from '../../ui/dom.js';
import { createNarrator } from '../../ui/narrator.js';
import { mountStepper } from '../../ui/stepper.js';
import { svgEl } from '../../ui/svg.js';
import { encode } from '../../core/encoder.js';
import { toHex } from '../../core/bits.js';

const PROG = [
  { addr: 0x00400000, asm: 'addi t0, zero, 5', spec: { mnemonic: 'addi', rd: 5, rs1: 0, imm: 5 } },
  { addr: 0x00400004, asm: 'addi t1, zero, 7', spec: { mnemonic: 'addi', rd: 6, rs1: 0, imm: 7 } },
  { addr: 0x00400008, asm: 'add t2, t0, t1', spec: { mnemonic: 'add', rd: 7, rs1: 5, rs2: 6 } },
];

const PHASES = ['Fetch', 'Decode', 'Execute', 'Update PC'];

function buildSteps() {
  const steps = [{
    instIdx: -1,
    phaseIdx: -1,
    pc: 0x00400000,
    ir: '—',
    t0: 0,
    t1: 0,
    t2: 0,
    narration: 'Keadaan awal: PC menunjuk 0x00400000, seluruh register t0–t2 bernilai 0. Klik Maju untuk memulai siklus pertama.',
  }];

  let t0 = 0;
  let t1 = 0;
  let t2 = 0;

  PROG.forEach((inst, i) => {
    const addrHex = toHex(inst.addr, 8);
    const wordHex = toHex(encode(inst.spec).word, 8);
    steps.push({
      instIdx: i, phaseIdx: 0, pc: inst.addr, ir: wordHex, t0, t1, t2,
      narration: `Fetch: ambil word ${wordHex} di alamat PC = ${addrHex} ke IR.`,
    });
    steps.push({
      instIdx: i, phaseIdx: 1, pc: inst.addr, ir: wordHex, t0, t1, t2,
      narration: `Decode: terjemahkan bit instruksi menjadi ${inst.asm}.`,
    });
    if (i === 0) t0 = 5;
    if (i === 1) t1 = 7;
    if (i === 2) t2 = t0 + t1;
    steps.push({
      instIdx: i, phaseIdx: 2, pc: inst.addr, ir: wordHex, t0, t1, t2,
      narration: `Execute: jalankan ${inst.asm} → ${i === 0 ? 't0 = 5' : i === 1 ? 't1 = 7' : 't2 = 5 + 7 = 12'}.`,
    });
    const nextPc = inst.addr + 4;
    steps.push({
      instIdx: i, phaseIdx: 3, pc: nextPc, ir: wordHex, t0, t1, t2,
      narration: `Update PC: PC bertambah 4 menjadi ${toHex(nextPc, 8)}.`,
    });
  });

  return steps;
}

/**
 * Memasang visual siklus fetch–decode–execute 12 fase untuk M00 S3.
 * @param {HTMLElement} el - Kontainer stage S3.
 * @returns {{ destroy: () => void }} API widget.
 */
export function mountS3Cycle(el) {
  const scene = el.closest('.scene');
  const steps = buildSteps();
  const narrator = createNarrator(scene?.querySelector('[data-narrator]'), steps[0].narration);

  const stepperHost = h('div', { 'data-testid': 'm00-cycle-stepper' });
  const pcVal = h('span', null, '0x00400000');
  const irVal = h('span', null, '—');
  const t0Val = h('span', null, '0');
  const t1Val = h('span', null, '0');
  const t2Val = h('span', { 'data-testid': 'm00-reg-t2' }, '0');

  const phaseRects = [];
  const phaseTexts = [];
  const circleSvg = svgEl('svg', { viewBox: '0 0 250 180', role: 'img', 'aria-label': 'Lingkaran empat tahap siklus instruksi' },
    svgEl('title', null, 'Siklus Fetch Decode Execute Update PC')
  );

  const coords = [
    [15, 16, '1. Fetch', '--st-if'],
    [135, 16, '2. Decode', '--st-id'],
    [135, 114, '3. Execute', '--st-ex'],
    [15, 114, '4. Update PC', '--st-wb'],
  ];
  circleSvg.appendChild(svgEl('path', {
    d: 'M115 41H135M185 66V114M135 139H115M65 114V66',
    fill: 'none', stroke: 'var(--wire-off)', 'stroke-width': 2.5,
  }));
  coords.forEach(([x, y, label, colVar]) => {
    const r = svgEl('rect', { x, y, width: 100, height: 50, rx: 8, fill: `var(${colVar})`, opacity: 0.45, stroke: 'var(--border)', 'stroke-width': 1.5 });
    const t = svgEl('text', { x: x + 50, y: y + 29, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 700, fill: 'var(--field-text)' }, label);
    phaseRects.push(r);
    phaseTexts.push(t);
    circleSvg.appendChild(r);
    circleSvg.appendChild(t);
  });

  const codeRows = PROG.map((p) =>
    h('div', { class: 'm00-code-line' }, `${toHex(p.addr, 8)}  ${p.asm}`)
  );

  function renderStep(idx) {
    const st = steps[idx];
    pcVal.textContent = toHex(st.pc, 8);
    irVal.textContent = st.ir;
    t0Val.textContent = String(st.t0);
    t1Val.textContent = String(st.t1);
    t2Val.textContent = String(st.t2);

    phaseRects.forEach((r, pi) => {
      const active = pi === st.phaseIdx;
      r.setAttribute('opacity', active ? '1' : '0.4');
      r.setAttribute('stroke', active ? 'var(--primary)' : 'var(--border)');
      r.setAttribute('stroke-width', active ? '3' : '1.5');
    });

    codeRows.forEach((row, ri) => row.classList.toggle('is-active', ri === st.instIdx));
    narrator.say(st.narration, idx === steps.length - 1 ? 'ok' : 'info');
  }

  const stepperApi = mountStepper(stepperHost, {
    total: steps.length,
    autoplayMs: 650,
    keyTarget: el,
    label: (i) => i === 0 ? 'Siap (0/12)' : `Fase ${i}/12 · ${PHASES[steps[i].phaseIdx]}`,
    onStep: renderStep,
  });

  const btnPreset = h('button', {
    type: 'button',
    class: 'btn btn--ghost btn--sm',
    onClick: () => stepperApi.goto(steps.length - 1),
  }, 'Contoh: langsung ke akhir');

  const btnReset = h('button', {
    type: 'button',
    class: 'btn btn--ghost btn--sm',
    onClick: () => stepperApi.reset(),
  }, 'Reset');

  el.replaceChildren(
    h('div', { class: 'm00-controls' }, btnPreset, btnReset),
    stepperHost,
    h('div', { class: 'm00-cycle-wrap', style: { marginTop: 'var(--sp-3)' } },
      circleSvg,
      h('div', { style: { display: 'flex', flexDirection: 'column', gap: 'var(--sp-2)' } },
        h('div', { class: 'm00-code-box' }, codeRows),
        h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: 'var(--sp-2)' } },
          h('span', { class: 'reg' }, h('span', null, 'PC'), pcVal),
          h('span', { class: 'reg' }, h('span', null, 'IR'), irVal),
          h('span', { class: 'reg' }, h('span', null, 't0'), t0Val),
          h('span', { class: 'reg' }, h('span', null, 't1'), t1Val),
          h('span', { class: 'reg' }, h('span', null, 't2'), t2Val)
        )
      )
    )
  );

  return {
    destroy() {
      stepperApi.destroy();
      narrator.destroy();
      el.replaceChildren();
    },
  };
}
