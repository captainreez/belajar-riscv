import { DATAPATH_LAYOUT } from '../data/datapath-layout.js';
import { h } from './dom.js';

const SVG_NS = 'http://www.w3.org/2000/svg';

function svgEl(tag, attrs = {}, text = null) {
  const node = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v !== undefined && v !== null) node.setAttribute(k, String(v));
  }
  if (text !== null) node.textContent = text;
  return node;
}

/**
 * Merender diagram SVG datapath single-cycle sepenuhnya dari DATAPATH_LAYOUT.
 * @param {HTMLElement} el - Kontainer target.
 * @param {{
 *   activeWires?: string[],
 *   highlightComp?: string | null,
 *   signals?: Record<string, string|number> | null,
 *   pcSrc?: string,
 *   testIdPrefix?: string,
 *   onComponentClick?: (comp: object) => void,
 *   onTagClick?: (signal: string) => void
 * }} [opts] - Opsi tampilan datapath.
 * @returns {{
 *   update: (patch: object) => void,
 *   destroy: () => void
 * }} API komponen.
 */
export function mountDatapathView(el, opts = {}) {
  const prefix = opts.testIdPrefix || 'dp';
  let state = {
    activeWires: new Set(opts.activeWires || []),
    highlightComp: opts.highlightComp || null,
    signals: opts.signals || null,
    pcSrc: opts.pcSrc || 'PC+4',
  };

  const [vx, vy, vw, vh] = DATAPATH_LAYOUT.viewBox;
  const svg = svgEl('svg', {
    viewBox: `${vx} ${vy} ${vw} ${vh}`,
    class: 'dp-svg',
    'aria-label': 'Diagram datapath prosesor RISC-V single-cycle',
  });

  const stageGroup = svgEl('g', { class: 'dp-stages' });
  const wireGroup = svgEl('g', { class: 'dp-wires' });
  const compGroup = svgEl('g', { class: 'dp-comps' });
  const juncGroup = svgEl('g', { class: 'dp-junctions' });
  const tagGroup = svgEl('g', { class: 'dp-tags' });
  svg.append(stageGroup, wireGroup, juncGroup, compGroup, tagGroup);

  for (const st of DATAPATH_LAYOUT.stages || []) {
    const sx = st.x0 + 4;
    const sw = st.x1 - st.x0 - 8;
    stageGroup.append(
      svgEl('rect', { x: sx, y: 12, width: sw, height: 24, rx: 4, class: 'dp-stage-pill' }),
      svgEl('text', { x: (st.x0 + st.x1) / 2, y: 28, 'text-anchor': 'middle', class: 'dp-stage-text' }, st.id)
    );
  }

  for (const j of DATAPATH_LAYOUT.junctions || []) {
    juncGroup.append(svgEl('circle', { cx: j[0], cy: j[1], r: 3.5, class: 'dp-junction' }));
  }

  const wireEls = new Map();
  for (const w of DATAPATH_LAYOUT.wires || []) {
    const pts = w.points.map((p) => `${p[0]},${p[1]}`).join(' ');
    const pl = svgEl('polyline', {
      points: pts,
      fill: 'none',
      class: 'dp-wire',
      'data-wire': w.id,
    });
    wireEls.set(w.id, pl);
    wireGroup.appendChild(pl);
  }

  const compEls = new Map();
  const muxLines = new Map();
  for (const c of DATAPATH_LAYOUT.components || []) {
    const g = svgEl('g', {
      class: 'dp-comp',
      tabindex: '0',
      role: 'button',
      'aria-label': `Komponen ${c.label} (${c.stage})`,
      'data-comp': c.id,
      'data-testid': `${prefix}-comp-${c.id}`,
    });
    if (c.type === 'mux') {
      const pts = `${c.x},${c.y} ${c.x + c.w},${c.y + 10} ${c.x + c.w},${c.y + c.h - 10} ${c.x},${c.y + c.h}`;
      g.appendChild(svgEl('polygon', { points: pts, class: 'dp-shape' }));
      const selLine = svgEl('line', { x1: c.x, y1: c.y, x2: c.x + c.w, y2: c.y + c.h / 2, class: 'dp-mux-sel' });
      muxLines.set(c.id, selLine);
      g.appendChild(selLine);
    } else if (c.type === 'alu') {
      const pts = `${c.x},${c.y} ${c.x + c.w},${c.y + 24} ${c.x + c.w},${c.y + c.h - 24} ${c.x},${c.y + c.h} ${c.x},${c.y + c.h * 0.62} ${c.x + 14},${c.y + c.h * 0.5} ${c.x},${c.y + c.h * 0.38}`;
      g.appendChild(svgEl('polygon', { points: pts, class: 'dp-shape' }));
    } else if (c.type === 'control') {
      g.appendChild(svgEl('ellipse', { cx: c.x + c.w / 2, cy: c.y + c.h / 2, rx: c.w / 2, ry: c.h / 2, class: 'dp-shape dp-shape--ctrl' }));
    } else {
      g.appendChild(svgEl('rect', { x: c.x, y: c.y, width: c.w, height: c.h, rx: 6, class: 'dp-shape' }));
    }

    g.appendChild(
      svgEl('text', {
        x: c.x + c.w / 2,
        y: c.y + c.h / 2 + 4,
        'text-anchor': 'middle',
        class: 'dp-comp-label',
      }, c.label)
    );

    const onSelect = () => { if (opts.onComponentClick) opts.onComponentClick(c); };
    g.addEventListener('click', onSelect);
    g.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSelect(); }
    });

    compEls.set(c.id, g);
    compGroup.appendChild(g);
  }

  const tagEls = new Map();
  for (const c of DATAPATH_LAYOUT.components || []) {
    for (const t of c.tags || []) {
      const txt = svgEl('text', {
        x: t.x,
        y: t.y,
        'text-anchor': 'middle',
        class: 'dp-tag',
        tabindex: '0',
        role: 'button',
        'data-testid': `${prefix}-tag-${t.signal}`,
      }, t.signal);
      const onTag = () => { if (opts.onTagClick) opts.onTagClick(t.signal); };
      txt.addEventListener('click', onTag);
      txt.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onTag(); }
      });
      tagEls.set(t.signal, txt);
      tagGroup.appendChild(txt);
    }
  }

  function render() {
    for (const [id, pl] of wireEls.entries()) {
      pl.classList.toggle('is-active', state.activeWires.has(id));
    }
    for (const [id, g] of compEls.entries()) {
      g.classList.toggle('is-highlight', state.highlightComp === id);
    }
    for (const [sig, txt] of tagEls.entries()) {
      const val = sig === 'PCSrc' ? state.pcSrc : (state.signals ? state.signals[sig] : undefined);
      txt.textContent = val !== undefined ? `${sig} = ${val}` : sig;
    }
    for (const [muxId, selLine] of muxLines.entries()) {
      const comp = (DATAPATH_LAYOUT.components || []).find((x) => x.id === muxId);
      const map = (DATAPATH_LAYOUT.muxSelect || {})[muxId];
      if (!comp || !map) continue;
      let val = null;
      if (muxId === 'mux_pc') val = state.pcSrc;
      else if (muxId === 'mux_a' && state.signals) val = state.signals.ALUSrcA;
      else if (muxId === 'mux_b' && state.signals) val = state.signals.ALUSrcB;
      else if (muxId === 'mux_res' && state.signals) val = state.signals.ResultSrc;
      const portName = val && map[val] ? map[val] : 'in0';
      const pIn = comp.ports?.[portName] || [comp.x, comp.y + comp.h / 2];
      const pOut = comp.ports?.out || [comp.x + comp.w, comp.y + comp.h / 2];
      selLine.setAttribute('x1', String(pIn[0]));
      selLine.setAttribute('y1', String(pIn[1]));
      selLine.setAttribute('x2', String(pOut[0]));
      selLine.setAttribute('y2', String(pOut[1]));
    }
  }

  const wrap = h('div', { class: 'dp-wrap', tabindex: '0', role: 'region', 'aria-label': 'Diagram datapath single-cycle' }, svg);
  el.replaceChildren(wrap);
  render();

  return {
    update(patch = {}) {
      if (patch.activeWires !== undefined) state.activeWires = new Set(patch.activeWires);
      if (patch.highlightComp !== undefined) state.highlightComp = patch.highlightComp;
      if (patch.signals !== undefined) state.signals = patch.signals;
      if (patch.pcSrc !== undefined) state.pcSrc = patch.pcSrc;
      render();
    },
    destroy() {
      el.replaceChildren();
    },
  };
}
