import { h, on } from './dom.js';
import { mountBitRow } from './bitrow.js';
import { grade } from '../core/quiz-logic.js';
import { hashString, mulberry32, shuffle } from '../core/rng.js';
import { saveQuizResult } from '../app/progress.js';

/**
 * Merender kuis interaktif (checkpoint atau final) untuk semua 7 tipe soal.
 * @param {HTMLElement} el - Kontainer [data-quiz].
 * @param {object} opts - Konfigurasi kuis.
 * @param {string} opts.id - ID unik kuis.
 * @param {'checkpoint'|'final'} [opts.mode='checkpoint'] - Mode kuis.
 * @param {Array<object>} opts.items - Daftar soal kuis.
 * @param {number} [opts.passScore=70] - Ambang batas kelulusan (%).
 * @param {string} [opts.moduleId=''] - ID modul pemilik kuis.
 * @param {number} [opts.totalSections=0] - Jumlah section modul untuk evaluasi selesai.
 * @param {(result: { score: number, passed: boolean, correctFirst: number, total: number }) => void} [opts.onFinish] - Callback selesai.
 * @returns {{ reset: () => void, destroy: () => void }} API kuis.
 */
export function mountQuiz(el, opts) {
  const items = Array.isArray(opts?.items) ? opts.items : [];
  const passScore = Number(opts?.passScore ?? 70);
  const mode = opts?.mode === 'final' ? 'final' : 'checkpoint';
  const quizId = opts?.id || 'quiz';
  const offs = [];
  const childCleanups = [];

  const firstAttemptCorrect = new Array(items.length).fill(null);
  const solvedItems = new Array(items.length).fill(false);

  const heading = mode === 'final'
    ? h('h2', { id: `${quizId}-title` }, 'Kuis akhir')
    : h('h3', { id: `${quizId}-title` }, 'Cek pemahaman');

  const itemsWrap = h('div', { class: 'quiz__items' });
  const summaryEl = h('div', { class: 'quiz__summary', hidden: true });

  function updateSummary() {
    if (items.length === 0) return;
    const answeredCount = firstAttemptCorrect.filter((v) => v !== null).length;
    if (answeredCount < items.length) {
      summaryEl.hidden = true;
      return;
    }
    const correctFirst = firstAttemptCorrect.filter((v) => v === true).length;
    const score = Math.round((correctFirst / items.length) * 100);
    const passed = score >= passScore;

    if (opts?.moduleId) {
      saveQuizResult(opts.moduleId, mode, quizId, score, opts.totalSections || 0);
    }

    const msg = mode === 'final'
      ? `Skor percobaan pertama: ${score}% (${correctFirst}/${items.length} benar). ${passed ? 'Lulus! Modul siap ditandai selesai.' : `Belum mencapai ${passScore}%. Coba ulangi untuk meningkatkan skor.`}`
      : `Hasil cek pemahaman: ${correctFirst}/${items.length} benar pada percobaan pertama (${score}%).`;

    const retryBtn = h('button', {
      type: 'button',
      class: 'btn btn--ghost',
      'data-testid': `${quizId}-retry`,
      onClick: () => reset(),
    }, 'Ulangi kuis');

    summaryEl.hidden = false;
    summaryEl.replaceChildren(h('p', { style: { margin: 0, fontWeight: '600' } }, msg), retryBtn);

    if (typeof opts?.onFinish === 'function') {
      opts.onFinish({ score, passed, correctFirst, total: items.length });
    }
  }

  function renderItems() {
    offs.splice(0).forEach((off) => off());
    childCleanups.splice(0).forEach((fn) => fn());
    itemsWrap.replaceChildren();

    items.forEach((item, idx) => {
      const itemEl = h('div', { class: 'quiz__item', 'data-quiz-item': idx });
      itemEl.appendChild(h('p', { class: 'quiz__prompt' }, `${idx + 1}. ${item.prompt}`));

      const feedbackEl = h('div', { class: 'quiz__feedback', role: 'status', hidden: true });
      let getResponse = () => null;
      let resetItemInput = () => {};

      if (item.type === 'mcq' || item.type === 'predict' || item.type === 'hotspot') {
        const list = item.type === 'hotspot'
          ? (item.regions || []).map((r) => ({ key: r.id, label: r.label }))
          : (item.options || []).map((o, i) => ({ key: i, label: o }));
        let selected = null;
        const optBtns = list.map((opt, oi) => {
          const btn = h('button', {
            type: 'button',
            class: 'btn btn--ghost quiz__opt',
            role: 'radio',
            'aria-checked': 'false',
            'data-testid': `${quizId}-q${idx}-opt-${oi}`,
          }, opt.label);
          offs.push(on(btn, 'click', () => {
            selected = opt.key;
            optBtns.forEach((b, bi) => b.setAttribute('aria-checked', bi === oi ? 'true' : 'false'));
          }));
          return btn;
        });
        itemEl.appendChild(h('div', { class: 'quiz__options', role: 'radiogroup', 'aria-label': item.prompt }, optBtns));
        getResponse = () => selected;
        resetItemInput = () => {
          selected = null;
          optBtns.forEach((b) => b.setAttribute('aria-checked', 'false'));
        };
      } else if (item.type === 'multi') {
        const picked = new Set();
        const optBtns = (item.options || []).map((label, oi) => {
          const btn = h('button', {
            type: 'button',
            class: 'btn btn--ghost quiz__opt',
            'aria-pressed': 'false',
            'data-testid': `${quizId}-q${idx}-opt-${oi}`,
          }, label);
          offs.push(on(btn, 'click', () => {
            if (picked.has(oi)) picked.delete(oi);
            else picked.add(oi);
            btn.setAttribute('aria-pressed', picked.has(oi) ? 'true' : 'false');
          }));
          return btn;
        });
        itemEl.appendChild(h('div', { class: 'quiz__options' }, optBtns));
        getResponse = () => Array.from(picked);
        resetItemInput = () => {
          picked.clear();
          optBtns.forEach((b) => b.setAttribute('aria-pressed', 'false'));
        };
      } else if (item.type === 'order') {
        const rand = mulberry32(hashString(`${quizId}:${idx}`));
        let currentOrder = shuffle(item.items || [], rand);
        const orderHost = h('div', { class: 'quiz__options' });
        let dragIdx = null;

        const drawOrder = () => {
          orderHost.replaceChildren(
            ...currentOrder.map((text, pos) => {
              const row = h('div', {
                class: 'quiz__order-row',
                draggable: 'true',
                'data-pos': pos,
              },
                h('span', null, `${pos + 1}. ${text}`),
                h('div', { class: 'quiz__order-btns' },
                  h('button', {
                    type: 'button',
                    class: 'btn btn--ghost btn--sm',
                    'aria-label': `Naikkan ${text}`,
                    disabled: pos === 0,
                    onClick: () => {
                      if (pos === 0) return;
                      [currentOrder[pos - 1], currentOrder[pos]] = [currentOrder[pos], currentOrder[pos - 1]];
                      drawOrder();
                    },
                  }, '▲'),
                  h('button', {
                    type: 'button',
                    class: 'btn btn--ghost btn--sm',
                    'aria-label': `Turunkan ${text}`,
                    disabled: pos === currentOrder.length - 1,
                    onClick: () => {
                      if (pos >= currentOrder.length - 1) return;
                      [currentOrder[pos + 1], currentOrder[pos]] = [currentOrder[pos], currentOrder[pos + 1]];
                      drawOrder();
                    },
                  }, '▼')
                )
              );

              row.addEventListener('dragstart', () => { dragIdx = pos; row.classList.add('is-dragging'); });
              row.addEventListener('dragend', () => { dragIdx = null; row.classList.remove('is-dragging'); });
              row.addEventListener('dragover', (ev) => ev.preventDefault());
              row.addEventListener('drop', (ev) => {
                ev.preventDefault();
                if (dragIdx === null || dragIdx === pos) return;
                const moved = currentOrder.splice(dragIdx, 1)[0];
                currentOrder.splice(pos, 0, moved);
                drawOrder();
              });
              return row;
            })
          );
        };
        drawOrder();
        itemEl.appendChild(orderHost);
        getResponse = () => currentOrder.slice();
        resetItemInput = () => {
          currentOrder = shuffle(item.items || [], mulberry32(hashString(`${quizId}:${idx}`)));
          drawOrder();
        };
      } else if (item.type === 'match') {
        const pairs = item.pairs || [];
        const rand = mulberry32(hashString(`${quizId}:${idx}:match`));
        const rights = shuffle(pairs.map((p) => p[1]), rand);
        const mapping = {};
        let activeLeft = pairs[0]?.[0] || null;
        const leftHost = h('div', { class: 'quiz__match-col' });
        const rightHost = h('div', { class: 'quiz__match-col' });

        const drawMatch = () => {
          leftHost.replaceChildren(...pairs.map(([left]) => {
            const paired = mapping[left];
            const btn = h('button', {
              type: 'button',
              class: 'btn btn--ghost quiz__opt',
              'aria-pressed': activeLeft === left ? 'true' : 'false',
              onClick: () => { activeLeft = left; drawMatch(); },
            }, paired ? `${left} → ${paired}` : `${left} → (pilih pasangan)`);
            btn.addEventListener('dragover', (ev) => ev.preventDefault());
            btn.addEventListener('drop', (ev) => {
              ev.preventDefault();
              const val = ev.dataTransfer?.getData('text/plain');
              if (val) {
                mapping[left] = val;
                drawMatch();
              }
            });
            return btn;
          }));

          rightHost.replaceChildren(...rights.map((right) => {
            const btn = h('button', {
              type: 'button',
              class: 'btn btn--ghost quiz__opt',
              draggable: 'true',
              onClick: () => {
                if (activeLeft) {
                  mapping[activeLeft] = right;
                  const nextUnpaired = pairs.find(([l]) => !mapping[l]);
                  activeLeft = nextUnpaired ? nextUnpaired[0] : activeLeft;
                  drawMatch();
                }
              },
            }, right);
            btn.addEventListener('dragstart', (ev) => ev.dataTransfer?.setData('text/plain', right));
            return btn;
          }));
        };
        drawMatch();
        itemEl.appendChild(h('div', { class: 'quiz__match-grid' }, leftHost, rightHost));
        getResponse = () => ({ ...mapping });
        resetItemInput = () => {
          for (const k of Object.keys(mapping)) delete mapping[k];
          activeLeft = pairs[0]?.[0] || null;
          drawMatch();
        };
      } else if (item.type === 'bits') {
        const bitHost = h('div');
        const bitApi = mountBitRow(bitHost, {
          width: item.width || 8,
          value: 0,
          editable: true,
          showIndex: true,
          testIdPrefix: `${quizId}-q${idx}-bit`,
        });
        childCleanups.push(() => bitApi.destroy());
        itemEl.appendChild(bitHost);
        getResponse = () => bitApi.get();
        resetItemInput = () => bitApi.set(0);
      }

      const submitBtn = h('button', {
        type: 'button',
        class: 'btn',
        style: { marginTop: 'var(--sp-3)' },
        'data-testid': `${quizId}-q${idx}-submit`,
      }, 'Periksa jawaban');

      offs.push(on(submitBtn, 'click', () => {
        const response = getResponse();
        if (response === null || response === undefined || (Array.isArray(response) && response.length === 0)) {
          feedbackEl.className = 'quiz__feedback quiz__feedback--err';
          feedbackEl.textContent = 'Pilih atau atur jawabanmu terlebih dahulu.';
          feedbackEl.hidden = false;
          return;
        }

        const res = grade(item, response);
        if (firstAttemptCorrect[idx] === null) {
          firstAttemptCorrect[idx] = res.correct;
        }
        solvedItems[idx] = res.correct;

        feedbackEl.className = `quiz__feedback ${res.correct ? 'quiz__feedback--ok' : 'quiz__feedback--err'}`;
        feedbackEl.replaceChildren(
          h('strong', null, res.correct ? 'Tepat! ' : 'Belum tepat. '),
          document.createTextNode(`${item.explain || res.detail}`)
        );
        feedbackEl.hidden = false;

        if (item.type === 'predict' && item.reveal) {
          el.dispatchEvent(new CustomEvent('quiz:reveal', { bubbles: true, detail: { reveal: item.reveal, correct: res.correct } }));
        }
        updateSummary();
      }));

      itemEl.appendChild(submitBtn);
      itemEl.appendChild(feedbackEl);
      itemEl.__resetInput = resetItemInput;
      itemsWrap.appendChild(itemEl);
    });
  }

  function reset() {
    firstAttemptCorrect.fill(null);
    solvedItems.fill(false);
    summaryEl.hidden = true;
    renderItems();
  }

  el.replaceChildren(heading, itemsWrap, summaryEl);
  renderItems();

  return {
    reset,
    destroy() {
      offs.forEach((off) => off());
      childCleanups.forEach((fn) => fn());
      el.replaceChildren();
    },
  };
}
