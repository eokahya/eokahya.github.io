import { companionData as DATA } from './data.js';
import { renderTopologySVG } from './topologies.js';

(function () {
  'use strict';

  const ELL = Math.log(3 / 16); // -1.67397643357...

  const state = {
    lang: document.documentElement.lang,
    mode: 'direct',        // 'tw' | 'direct' | 'unshifted'
    morph: 1,              // 0 = TW, 1 = Direct
    selectedDiag: '2a',
    pipeMode: 'tw-half',   // 'tw-good' | 'tw-half' | 'direct'
    kExp: -5,
    ht: 15,
    wardVariant: 'readA',  // 'readA' | 'readB' | 'cand'
    localTermsOn: false,
    showAll21: false,
    cutoffMode: 'comoving', // 'comoving' | 'physical'
    covMode: 'strict'      // 'strict' | 'arch'
  };

  const $ = (sel) => document.querySelector(sel);
  const announce = (msg) => {
    const lr = $('#live-region');
    if (lr) lr.textContent = msg;
  };

  /* ---------------------------------------------------------
   * Language & Static i18n Synchronization
   * --------------------------------------------------------- */
  function t(key) {
    return DATA.i18n[state.lang][key];
  }

  function applyStaticI18n() {

    // Scope chips
    const chipsWrap = $('#scope-chips-container');
    chipsWrap.innerHTML = t('scopeChips')
      .map((c) => `<span class="scope-chip">${c}</span>`)
      .join('');

    // Ward extra & candidate scope lists
    $('#ward-extra-list').innerHTML = t('wardExtraList').map((item) => `<li>${item}</li>`).join('');
    $('#cand-scope-list').innerHTML = t('candScopeList').map((item) => `<li>${item}</li>`).join('');

    // Limits 6 cards
    $('#limits-cards-grid').innerHTML = t('limitsCards')
      .map(
        (c) => `
      <article class="limit-card">
        <span class="limit-tag">${c.tag}</span>
        <h3>${c.title}</h3>
        <p>${c.body}</p>
      </article>`
      )
      .join('');
  }

  /* ---------------------------------------------------------
   * Section 1: Diagram Deck, Waterfall, Inspector, Phase Plane
   * --------------------------------------------------------- */
  function getActiveDiagramValues(d) {
    if (state.mode === 'unshifted') {
      return {
        alpha: d.unshifted.alpha,
        gamma: d.unshifted.gamma,
        hStr: d.unshifted.h,
        hVal: d.unshifted.hVal,
        lamStr: d.unshifted.lam,
        lamVal: d.unshifted.lamVal
      };
    }
    // Morph between TW (0) and Direct (1)
    if (d.id !== '2a' || state.morph === 1) {
      const src = state.morph === 0 ? d.tw : d.direct;
      return { alpha: src.alpha, gamma: src.gamma, hStr: src.h, hVal: src.hVal, lamStr: src.lam, lamVal: src.lamVal };
    }
    if (state.morph === 0) {
      return { alpha: d.tw.alpha, gamma: d.tw.gamma, hStr: d.tw.h, hVal: d.tw.hVal, lamStr: d.tw.lam, lamVal: d.tw.lamVal };
    }
    // Intermediate interpolation for visual morphing (explicitly labeled as interpolated!)
    const m = state.morph;
    const hInterp = d.tw.hVal + m * (d.direct.hVal - d.tw.hVal);
    const lamInterp = d.tw.lamVal + m * (d.direct.lamVal - d.tw.lamVal);
    const alInterp = -492 + m * (-84);
    const gaInterp = 1157 / 6 + m * (63 / 2);
    return {
      alpha: alInterp.toFixed(1),
      gamma: gaInterp.toFixed(1),
      hStr: `≈ ${hInterp.toFixed(2)}`,
      hVal: hInterp,
      lamStr: `≈ ${lamInterp.toFixed(2)}`,
      lamVal: lamInterp,
      interpolated: true
    };
  }

  function renderDiagramDeck() {
    const deck = $('#diagram-deck');
    deck.innerHTML = DATA.diagrams
      .map((d) => {
        const vals = getActiveDiagramValues(d);
        const loc = d[state.lang];
        const sel = d.id === state.selectedDiag;
        const hDisplay = vals.hVal > 0 && !String(vals.hStr).startsWith('+') && !String(vals.hStr).startsWith('≈')
          ? `+${vals.hStr}`
          : vals.hStr;
        return `
        <button type="button"
          class="diag-card role-${d.role}"
          role="tab"
          id="tab-${d.id}"
          aria-selected="${sel}"
          aria-controls="diagram-inspector"
          data-diag="${d.id}">
          <span class="diag-pill ${d.role}" aria-hidden="true"></span>
          ${renderTopologySVG(d.id)}
          <span class="diag-code">${d.code}</span>
          <span class="diag-name">${loc.name}</span>
          <span class="diag-h">h = ${hDisplay}</span>
        </button>`;
      })
      .join('');

    deck.querySelectorAll('.diag-card').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.selectedDiag = btn.dataset.diag;
        renderLab();
      });
      btn.addEventListener('keydown', (e) => {
        const ids = DATA.diagrams.map((x) => x.id);
        const idx = ids.indexOf(state.selectedDiag);
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
          e.preventDefault();
          state.selectedDiag = ids[(idx + 1) % ids.length];
          renderLab();
          $(`#tab-${state.selectedDiag}`).focus();
        } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
          e.preventDefault();
          state.selectedDiag = ids[(idx - 1 + ids.length) % ids.length];
          renderLab();
          $(`#tab-${state.selectedDiag}`).focus();
        }
      });
    });
  }

  function renderInspector() {
    const d = DATA.diagrams.find((x) => x.id === state.selectedDiag) || DATA.diagrams[0];
    const loc = d[state.lang];
    const vals = getActiveDiagramValues(d);
    const isTr = state.lang === 'tr';

    const badgeClass =
      d.role === 'changed' ? 'badge-changed' : d.role === 'control' ? 'badge-control' : d.role === 'zero' ? 'badge-zero' : 'badge-matched';

    $('#diagram-inspector').innerHTML = `
      <div class="inspector-head">
        <div>
          <span class="mono" style="font-size:1.05rem; font-weight:800; margin-right:0.4rem;">${d.code}</span>
          <strong style="font-family:var(--font-serif); font-size:1.15rem;">${loc.name}</strong>
        </div>
        <span class="badge ${badgeClass}">${loc.badge}</span>
      </div>
      <div style="display:flex; justify-content:center; padding:0.4rem 0 0.6rem; background:var(--surface-tint); border:1px solid var(--border); border-radius:var(--radius-sm); margin-bottom:0.8rem;">
        ${renderTopologySVG(d.id).replace('class="diag-svg" width="120" height="84"', 'width="170" height="118" style="width:170px; height:118px; display:block;"')}
      </div>
      <p style="margin:0 0 0.7rem; font-size:0.9rem; color:var(--ink-soft);">${loc.desc}</p>
      <div class="stat-grid">
        <div class="stat-box">
          <div class="k">TW (1996/97) (α, γ)</div>
          <div class="v">(${d.tw.alpha}, ${d.tw.gamma})</div>
        </div>
        <div class="stat-box">
          <div class="k">${isTr ? 'Doğrudan 4B (α, γ)' : 'Direct 4D (α, γ)'}</div>
          <div class="v">(${d.direct.alpha}, ${d.direct.gamma})</div>
        </div>
        <div class="stat-box">
          <div class="k">${isTr ? 'Etkin hᵢ katkısı' : 'Active hᵢ contribution'}</div>
          <div class="v">${vals.hStr} (${vals.hVal.toFixed(2)})</div>
        </div>
        <div class="stat-box">
          <div class="k">${isTr ? 'Korunum λᵢ' : 'Conservation λᵢ'}</div>
          <div class="v">${vals.lamStr}</div>
        </div>
      </div>
      <div class="callout" style="margin-top:0.65rem;">
        <p style="font-size:0.82rem;"><strong>${isTr ? 'Hacim / Temas & Alt Kanal:' : 'Volume / Contact & Subchannel:'}</strong> <span class="mono">${d.volContact}</span><br/>
        <span class="mono" style="color:var(--ink-muted);">${d.logSplit}</span></p>
      </div>
      <p style="margin:0.75rem 0 0; font-size:0.84rem; color:var(--ink-muted);">${loc.note}</p>
    `;
  }

  function renderWaterfallSVG() {
    const W = 680, H = 285;
    const padL = 54, padR = 24, padT = 26, padB = 46;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    const minY = -65, maxY = 105;
    const yScale = (v) => padT + ((maxY - v) / (maxY - minY)) * plotH;

    // Build waterfall steps
    const steps = [];
    let running = 0;
    const order = ['2a', '2b', '2c', '2d', '2e']; // combine 2e,2f visually as (2e,f)
    order.forEach((id) => {
      const d = DATA.diagrams.find((x) => x.id === id);
      const v = getActiveDiagramValues(d);
      const start = running;
      const end = running + v.hVal;
      steps.push({
        id,
        label: id === '2e' ? '(2e,f)' : d.code,
        start,
        end,
        delta: v.hVal,
        str: v.hStr,
        role: d.role
      });
      running = end;
    });

    const totalVal = running;
    let totalExactStr = '';
    if (state.mode === 'unshifted') {
      totalExactStr = '−3769/72';
    } else if (state.morph === 0) {
      totalExactStr = '1/6';
    } else if (state.morph === 1) {
      totalExactStr = '13';
    } else {
      totalExactStr = `≈ ${totalVal.toFixed(2)}`;
    }

    const cols = steps.length + 1;
    const colW = plotW / cols;
    const barW = Math.min(64, colW * 0.62);

    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${t('waterfallTitle')}">`;

    // Horizontal grid lines
    [-50, -25, 0, 25, 50, 75, 100].forEach((tick) => {
      const yy = yScale(tick);
      const isZero = tick === 0;
      svg += `<line x1="${padL}" y1="${yy.toFixed(1)}" x2="${W - padR}" y2="${yy.toFixed(1)}" stroke="${isZero ? '#142130' : '#e2ddd2'}" stroke-width="${isZero ? 1.5 : 1}"/>`;
      svg += `<text x="${padL - 8}" y="${(yy + 4).toFixed(1)}" text-anchor="end" font-size="10.5" font-family="ui-monospace, monospace" fill="#5b6b7d">${tick}</text>`;
    });

    // Draw steps
    steps.forEach((s, idx) => {
      const cx = padL + idx * colW + colW / 2;
      const x = cx - barW / 2;
      const yTop = yScale(Math.max(s.start, s.end));
      const yBot = yScale(Math.min(s.start, s.end));
      const h = Math.max(3, yBot - yTop);
      const isSel = s.id === state.selectedDiag || (s.id === '2e' && state.selectedDiag === '2f');

      let fill = '#64748b';
      if (s.id === '2a') fill = '#b53e1e';
      else if (s.id === '2b') fill = '#0d6e6e';
      else if (s.id === '2c') fill = '#2b7a78';
      else if (s.id === '2d') fill = '#c97a2b';
      else fill = '#94a3b8';

      // Connector dashed line to next column
      if (idx < steps.length) {
        const nextCx = padL + (idx + 1) * colW + colW / 2;
        const yConn = yScale(s.end);
        svg += `<line x1="${(x + barW).toFixed(1)}" y1="${yConn.toFixed(1)}" x2="${(nextCx - barW / 2).toFixed(1)}" y2="${yConn.toFixed(1)}" stroke="#9ca3af" stroke-dasharray="3 3" stroke-width="1"/>`;
      }

      svg += `<g class="wf-bar" data-diag="${s.id}" style="cursor:pointer;">`;
      svg += `<rect x="${x.toFixed(1)}" y="${yTop.toFixed(1)}" width="${barW.toFixed(1)}" height="${h.toFixed(1)}" rx="4" fill="${fill}" opacity="${isSel ? 1 : 0.85}" stroke="${isSel ? '#142130' : 'none'}" stroke-width="${isSel ? 2 : 0}"/>`;

      const lblY = s.delta >= 0 ? yTop - 6 : yBot + 13;
      const valText = s.delta === 0 ? '0' : (s.delta > 0 && !String(s.str).startsWith('≈') ? `+${s.str}` : s.str);
      svg += `<text x="${cx.toFixed(1)}" y="${lblY.toFixed(1)}" text-anchor="middle" font-size="10.5" font-weight="700" font-family="ui-monospace, monospace" fill="#142130">${valText}</text>`;
      svg += `<text x="${cx.toFixed(1)}" y="${H - 16}" text-anchor="middle" font-size="11.5" font-weight="700" fill="${isSel ? '#b53e1e' : '#3c4d60'}">${s.label}</text>`;
      svg += `</g>`;
    });

    // Total pillar
    const tIdx = steps.length;
    const tCx = padL + tIdx * colW + colW / 2;
    const tX = tCx - barW / 2;
    const tyTop = yScale(Math.max(0, totalVal));
    const tyBot = yScale(Math.min(0, totalVal));
    const tH = Math.max(4, tyBot - tyTop);
    const totalFill = state.mode === 'unshifted' ? '#9a5204' : state.morph > 0.5 ? '#1d4ed8' : '#334155';

    svg += `<rect x="${tX.toFixed(1)}" y="${tyTop.toFixed(1)}" width="${barW.toFixed(1)}" height="${tH.toFixed(1)}" rx="4" fill="${totalFill}"/>`;
    const tLblY = totalVal >= 0 ? tyTop - 7 : tyBot + 14;
    svg += `<text x="${tCx.toFixed(1)}" y="${tLblY.toFixed(1)}" text-anchor="middle" font-size="12" font-weight="800" font-family="ui-monospace, monospace" fill="${totalFill}">h = ${totalExactStr}</text>`;
    svg += `<text x="${tCx.toFixed(1)}" y="${H - 16}" text-anchor="middle" font-size="11.5" font-weight="800" fill="#142130">${state.lang === 'tr' ? 'TOPLAM' : 'TOTAL'}</text>`;

    // Reference dashed marker at TW 1/6 when viewing Direct
    if (state.mode !== 'unshifted' && state.morph > 0.05) {
      const yDirect = yScale(13);
      svg += `<line x1="${(tX - 8).toFixed(1)}" y1="${yDirect.toFixed(1)}" x2="${(tX + barW + 6).toFixed(1)}" y2="${yDirect.toFixed(1)}" stroke="#1d4ed8" stroke-dasharray="2 2" stroke-width="1" opacity="0.5"/>`;
    }

    svg += `</svg>`;
    const wrap = $('#waterfall-svg-wrap');
    wrap.innerHTML = svg;
    wrap.querySelectorAll('.wf-bar').forEach((g) => {
      g.addEventListener('click', () => {
        state.selectedDiag = g.dataset.diag;
        renderLab();
      });
    });
  }

  function renderArithmeticBox() {
    const isTr = state.lang === 'tr';
    const lines = [
      [isTr ? 'Formül (Denk. 5)' : 'Formula (Eq. 5)', 'hᵢ = (αᵢ + 10γᵢ) / 18'],
      [isTr ? 'TW (2a) vs Doğrudan (2a)' : 'TW (2a) vs Direct (2a)', '(−492, 1157/6) → (−576, 673/3)'],
      [isTr ? 'İzdüşüm farkı Δ(2a)' : 'Projection shift Δ(2a)', 'Δα = −84 ,  Δγ = +63/2'],
      [isTr ? 'Δh hesabı' : 'Computing Δh', '(−84 + 10·63/2)/18 = 231/18 = +77/6'],
      [isTr ? 'Değişmeyen diğer 4 grafik' : 'Unchanged other 4 graphs', '(2b)+(2c)+(2d)+(2e,f) = −2150/27'],
      [isTr ? 'Toplam geçiş' : 'Total transition', 'h:  1/6 + 77/6 = 78/6 = 13  (78×)']
    ];
    $('#arith-lines').innerHTML = lines
      .map(([k, v]) => `<div class="arith-line"><span>${k}</span><span>${v}</span></div>`)
      .join('');
  }

  function renderPhasePlaneSVG() {
    const W = 560, H = 290;
    // Plot (Δα, Δγ) with Δα in [-195, 115], Δγ in [-26, 56]
    const padL = 44, padR = 24, padT = 26, padB = 30;
    const minX = -195, maxX = 115, minY = -26, maxY = 56;
    const xS = (x) => padL + ((x - minX) / (maxX - minX)) * (W - padL - padR);
    const yS = (y) => padT + ((maxY - y) / (maxY - minY)) * (H - padT - padB);
    const ox = xS(0), oy = yS(0);

    const vLam = [70, -7];
    const vH = [-154, 38.5];
    const vTot = [-84, 31.5];

    const isTr = state.lang === 'tr';

    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${t('phaseTitle')}">
      <defs>
        <marker id="arr-teal" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#0d6e6e"/>
        </marker>
        <marker id="arr-cobalt" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#1d4ed8"/>
        </marker>
        <marker id="arr-grav" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#b53e1e"/>
        </marker>
      </defs>`;

    // Axes
    svg += `<line x1="${padL}" y1="${oy.toFixed(1)}" x2="${W - padR}" y2="${oy.toFixed(1)}" stroke="#9ca3af" stroke-width="1.2"/>`;
    svg += `<line x1="${ox.toFixed(1)}" y1="${padT}" x2="${ox.toFixed(1)}" y2="${H - padB}" stroke="#9ca3af" stroke-width="1.2"/>`;
    svg += `<text x="${W - padR - 2}" y="${(oy - 6).toFixed(1)}" text-anchor="end" font-size="11" font-family="ui-monospace, monospace" fill="#5b6b7d">Δα</text>`;
    svg += `<text x="${(ox + 8).toFixed(1)}" y="${padT + 8}" font-size="11" font-family="ui-monospace, monospace" fill="#5b6b7d">Δγ</text>`;

    // Parallelogram guide lines
    svg += `<line x1="${xS(vLam[0]).toFixed(1)}" y1="${yS(vLam[1]).toFixed(1)}" x2="${xS(vTot[0]).toFixed(1)}" y2="${yS(vTot[1]).toFixed(1)}" stroke="#94a3b8" stroke-dasharray="4 3" stroke-width="1.2"/>`;
    svg += `<line x1="${xS(vH[0]).toFixed(1)}" y1="${yS(vH[1]).toFixed(1)}" x2="${xS(vTot[0]).toFixed(1)}" y2="${yS(vTot[1]).toFixed(1)}" stroke="#94a3b8" stroke-dasharray="4 3" stroke-width="1.2"/>`;

    // Vector 1: v_lam (70, -7)
    svg += `<line x1="${ox.toFixed(1)}" y1="${oy.toFixed(1)}" x2="${xS(vLam[0]).toFixed(1)}" y2="${yS(vLam[1]).toFixed(1)}" stroke="#0d6e6e" stroke-width="2.6" marker-end="url(#arr-teal)"/>`;
    svg += `<text x="${xS(vLam[0]).toFixed(1)}" y="${(yS(vLam[1]) + 18).toFixed(1)}" text-anchor="middle" font-size="10.5" font-weight="700" font-family="ui-monospace, monospace" fill="#0d6e6e">(70, −7)</text>`;
    svg += `<text x="${xS(vLam[0]).toFixed(1)}" y="${(yS(vLam[1]) + 32).toFixed(1)}" text-anchor="middle" font-size="9.5" fill="#0d6e6e">Δλ=−14, Δh=0</text>`;

    // Vector 2: v_h (-154, 77/2) — label cleanly above-left, far from Δ(2a)
    svg += `<line x1="${ox.toFixed(1)}" y1="${oy.toFixed(1)}" x2="${xS(vH[0]).toFixed(1)}" y2="${yS(vH[1]).toFixed(1)}" stroke="#1d4ed8" stroke-width="2.6" marker-end="url(#arr-cobalt)"/>`;
    svg += `<text x="${(xS(vH[0]) - 6).toFixed(1)}" y="${(yS(vH[1]) - 22).toFixed(1)}" text-anchor="start" font-size="10.5" font-weight="700" font-family="ui-monospace, monospace" fill="#1d4ed8">(−154, 77/2)</text>`;
    svg += `<text x="${(xS(vH[0]) - 6).toFixed(1)}" y="${(yS(vH[1]) - 8).toFixed(1)}" text-anchor="start" font-size="9.5" fill="#1d4ed8">${isTr ? 'Δλ=0 (korunum-kör), Δh=+77/6' : 'Δλ=0 (cons.-blind), Δh=+77/6'}</text>`;

    // Resultant Δ(2a) = (-84, 63/2) — label cleanly to the right of arrowhead with generous clearance
    svg += `<line x1="${ox.toFixed(1)}" y1="${oy.toFixed(1)}" x2="${xS(vTot[0]).toFixed(1)}" y2="${yS(vTot[1]).toFixed(1)}" stroke="#b53e1e" stroke-width="3.2" marker-end="url(#arr-grav)"/>`;
    svg += `<text x="${(xS(vTot[0]) + 24).toFixed(1)}" y="${(yS(vTot[1]) + 4).toFixed(1)}" text-anchor="start" font-size="11" font-weight="800" font-family="ui-monospace, monospace" fill="#b53e1e">Δ(2a) = (−84, 63/2)</text>`;

    // Origin dot
    svg += `<circle cx="${ox.toFixed(1)}" cy="${oy.toFixed(1)}" r="3.5" fill="#142130"/>`;
    svg += `</svg>`;
    $('#phase-svg-wrap').innerHTML = svg;
  }

  function renderDiagramsTable() {
    const tbody = $('#diagrams-tbody');
    const isTr = state.lang === 'tr';
    const tot = state.mode === 'unshifted' ? DATA.totals.unshifted : state.morph === 0 ? DATA.totals.tw : DATA.totals.direct;
    const rows = DATA.diagrams
      .map((d) => {
        const v = getActiveDiagramValues(d);
        const cls = d.id === '2a' ? 'row-highlight' : d.id === '2b' ? 'row-control' : '';
        return `<tr class="${cls}">
          <td class="mono">${d.code}</td>
          <td class="num">(${v.alpha}, ${v.gamma})</td>
          <td class="num">${v.hStr}</td>
          <td class="num">${v.lamStr}</td>
        </tr>`;
      })
      .join('');

    const totRow =
      state.mode !== 'unshifted' && state.morph > 0 && state.morph < 1
        ? `<tr class="row-total"><td>${isTr ? 'Ara geçiş' : 'Interpolated'}</td><td class="num">—</td><td class="num">≈ ${(1 / 6 + state.morph * (77 / 6)).toFixed(2)}</td><td class="num">≈ ${(14 * (1 - state.morph)).toFixed(2)}</td></tr>`
        : `<tr class="row-total"><td>${isTr ? 'Toplam' : 'Total'}</td><td class="num">(${tot.alpha}, ${tot.gamma})</td><td class="num">${tot.h}</td><td class="num">${tot.lam}</td></tr>`;

    tbody.innerHTML = rows + totRow;
  }

  function renderLab() {
    $('#mode-tw').setAttribute('aria-pressed', String(state.mode === 'tw'));
    $('#mode-direct').setAttribute('aria-pressed', String(state.mode === 'direct'));
    $('#mode-unshifted').setAttribute('aria-pressed', String(state.mode === 'unshifted'));
    $('#btn-snap-tw').setAttribute('aria-pressed', String(state.mode === 'tw'));
    $('#btn-snap-direct').setAttribute('aria-pressed', String(state.mode === 'direct' && state.morph === 1));
    $('#unshifted-alert').hidden = state.mode !== 'unshifted';
    $('#morph-slider').disabled = state.mode === 'unshifted';
    $('#morph-slider').value = String(Math.round(state.morph * 100));

    renderDiagramDeck();
    renderWaterfallSVG();
    renderInspector();
    renderArithmeticBox();
    renderPhasePlaneSVG();
    renderDiagramsTable();
  }

  /* ---------------------------------------------------------
   * Section 2: Retarded Propagation & Eq. (5.2b) + Curve
   * --------------------------------------------------------- */
  function renderPropagation() {
    $('#pipe-tw-good').setAttribute('aria-pressed', String(state.pipeMode === 'tw-good'));
    $('#pipe-tw-half').setAttribute('aria-pressed', String(state.pipeMode === 'tw-half'));
    $('#pipe-direct').setAttribute('aria-pressed', String(state.pipeMode === 'direct'));

    const isTr = state.lang === 'tr';
    let s1, s2, s3a, s3b, s4a, s4b, accentC2 = '#1d4ed8', accentH = '#142130', warnTag = '';
    if (state.pipeMode === 'tw-good') {
      s1 = '(α, γ) = (−72, 15/2)';
      s2 = '(â, ĉ) = (−43, 15)';
      s3a = 'A₃ = 172/9';
      s3b = 'C₂ = 57';
      s4a = 'h = 1/6';
      s4b = isTr ? '(TW Denk. 5.3)' : '(TW Eq. 5.3)';
      accentC2 = '#0d6e6e';
      accentH = '#0d6e6e';
    } else if (state.pipeMode === 'tw-half') {
      s1 = '(α, γ) = (−72, 15/2)';
      s2 = '(â, ĉ) = (−43, 15)';
      s3a = 'A₃ = 172/9';
      s3b = 'C₂ = 57/2 (!)';
      s4a = 'h = 173/12';
      s4b = '≠ 1/6 (≠ 13)';
      accentC2 = '#b53e1e';
      accentH = '#9a5204';
      warnTag = isTr ? 'Yarım katsayı baskı tutarsızlığı!' : 'Factor-of-half printing error!';
    } else {
      s1 = '(α, γ) = (−156, 39)';
      s2 = '(â, ĉ) = (−78, 78)';
      s3a = 'A₃ = 104/3';
      s3b = 'C₂ = 78';
      s4a = 'h = 13';
      s4b = isTr ? '(Doğrudan 4B)' : '(Direct 4D)';
      accentC2 = '#1d4ed8';
      accentH = '#b53e1e';
    }

    const W = 900, H = 140;
    const boxes = [
      { x: 10, w: 202, title: isTr ? '1. Ampute Kaynak' : '1. Amputated Source', l1: s1, l2: '', col: '#3c4d60' },
      { x: 238, w: 186, title: isTr ? '2. TW (5.1) Birimi' : '2. TW (5.1) Unit', l1: s2, l2: '', col: '#3c4d60' },
      { x: 450, w: 208, title: isTr ? '3. Gecikmeli G_A, G_C' : '3. Retarded G_A, G_C', l1: s3a, l2: s3b, col: accentC2 },
      { x: 684, w: 206, title: '4. h = (3A₃ − C₂)/2', l1: s4a, l2: s4b, col: accentH }
    ];

    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${t('sec2Title')}">
      <defs>
        <marker id="p-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#64748b"/>
        </marker>
      </defs>`;

    boxes.forEach((b, i) => {
      svg += `<rect x="${b.x}" y="14" width="${b.w}" height="86" rx="8" fill="#ffffff" stroke="${b.col}" stroke-width="${i >= 2 ? 2.2 : 1.3}"/>`;
      svg += `<text x="${b.x + 12}" y="36" font-size="11.5" font-weight="700" fill="${b.col}">${b.title}</text>`;
      if (b.l2) {
        svg += `<text x="${b.x + 12}" y="62" font-size="13" font-weight="800" font-family="ui-monospace, monospace" fill="#142130">${b.l1}</text>`;
        svg += `<text x="${b.x + 12}" y="84" font-size="13" font-weight="800" font-family="ui-monospace, monospace" fill="${b.col}">${b.l2}</text>`;
      } else {
        svg += `<text x="${b.x + 12}" y="70" font-size="13" font-weight="800" font-family="ui-monospace, monospace" fill="#142130">${b.l1}</text>`;
      }
      if (i < boxes.length - 1) {
        const x1 = b.x + b.w + 2;
        const x2 = boxes[i + 1].x - 4;
        svg += `<line x1="${x1}" y1="57" x2="${x2}" y2="57" stroke="#64748b" stroke-width="2" marker-end="url(#p-arr)"/>`;
      }
    });

    if (warnTag) {
      svg += `<text x="554" y="124" text-anchor="middle" font-size="11.5" font-weight="700" fill="#b53e1e">${warnTag}</text>`;
    } else if (state.pipeMode === 'tw-good') {
      svg += `<text x="554" y="124" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0d6e6e">${isTr ? 'TW’nin kendi kaynağı doğru taşınınca h = 1/6 aynen çıkar.' : 'Propagating TW’s own source cleanly reproduces h = 1/6.'}</text>`;
    } else {
      svg += `<text x="554" y="124" text-anchor="middle" font-size="11.5" font-weight="700" fill="#1d4ed8">${isTr ? '(2a) güncellendiğinde A₃ = 104/3, C₂ = 78 → h = 13 ve λ = 0.' : 'With revised (2a), A₃ = 104/3, C₂ = 78 → h = 13 and λ = 0.'}</text>`;
    }
    svg += `</svg>`;
    $('#pipeline-svg-wrap').innerHTML = svg;

    // Populate (5.2b) comparison table
    const pipeRows = [
      ['(2a)', '7180/81', '319/3', '319/6', '1/2'],
      ['(2b)', '−2416/81', '98/3', '49/3', '1/2'],
      ['(2c)', '−1280/27', '−104', '−52', '1/2'],
      ['(2d)', '208/27', '22', '11', '1/2']
    ];
    $('#pipe-tbody').innerHTML =
      pipeRows
        .map(
          (r) => `<tr>
            <td class="mono">${r[0]}</td>
            <td class="num">${r[1]}</td>
            <td class="num">${r[2]}</td>
            <td class="num" style="color:var(--graviton); font-weight:700;">${r[3]}</td>
            <td class="num">${r[4]}</td>
          </tr>`
        )
        .join('') +
      `<tr class="row-total">
        <td>${isTr ? 'TW Toplamı' : 'TW Sum'}</td>
        <td class="num">172/9</td>
        <td class="num">57</td>
        <td class="num" style="color:var(--graviton);">57/2</td>
        <td class="num">1/2</td>
      </tr>`;
  }

  function renderPerturbativeCurve() {
    const K = Math.pow(10, state.kExp);
    const ht = state.ht;
    const isTr = state.lang === 'tr';

    const expStr = Math.floor(state.kExp);
    const mant = K / Math.pow(10, expStr);
    $('#val-k').textContent = `${mant.toFixed(2)} × 10^(${expStr})`;
    $('#val-ht').textContent = ht.toFixed(1);

    const drop13 = 13 * K * ht * ht;
    const dropTW = (1 / 6) * K * ht * ht;
    const invalid = drop13 >= 0.1;

    const banner = $('#validity-banner');
    banner.className = `callout ${invalid ? 'warn' : 'cobalt'}`;
    banner.innerHTML = `<p><strong>${invalid ? t('validityWarn') : t('validityOk')}</strong> &nbsp;·&nbsp; <span class="mono">K(Ht)²/6 = ${dropTW.toExponential(2)}</span> &nbsp;|&nbsp; <span class="mono">13K(Ht)² = ${drop13.toExponential(2)}</span> (78×)</p>`;

    const W = 740, H = 220;
    const padL = 58, padR = 24, padT = 20, padB = 36;
    const maxHt = 35;
    const minY = 0.85, maxY = 1.005;
    const xS = (x) => padL + (x / maxHt) * (W - padL - padR);
    const yS = (y) => padT + ((maxY - Math.max(minY, Math.min(maxY, y))) / (maxY - minY)) * (H - padT - padB);

    const htLimit = Math.sqrt(0.1 / (13 * K));

    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${t('curveTitle')}">
      <defs>
        <pattern id="hatch" width="8" height="8" patternTransform="rotate(45)" patternUnits="userSpaceOnUse">
          <line x1="0" y1="0" x2="0" y2="8" stroke="#ecc88b" stroke-width="2"/>
        </pattern>
      </defs>`;

    // Hatched breakdown region (13K(Ht)^2 >= 0.1)
    if (htLimit < maxHt) {
      const xl = xS(htLimit);
      svg += `<rect x="${xl.toFixed(1)}" y="${padT}" width="${(W - padR - xl).toFixed(1)}" height="${H - padT - padB}" fill="url(#hatch)" opacity="0.55"/>`;
      svg += `<line x1="${xl.toFixed(1)}" y1="${padT}" x2="${xl.toFixed(1)}" y2="${H - padB}" stroke="#9a5204" stroke-dasharray="4 3" stroke-width="1.5"/>`;
      const nearRight = xl > W - padR - 205;
      const lblX = nearRight ? xl - 8 : xl + 6;
      const anchor = nearRight ? 'end' : 'start';
      svg += `<text x="${lblX.toFixed(1)}" y="${padT + 14}" text-anchor="${anchor}" font-size="10" font-weight="700" fill="#9a5204">${isTr ? 'Pertürbatif sınır (13K(Ht)² = 0.1)' : 'Perturbative wall (13K(Ht)² = 0.1)'}</text>`;
    }

    // Gridlines
    [1.0, 0.95, 0.9, 0.85].forEach((val) => {
      const yy = yS(val);
      svg += `<line x1="${padL}" y1="${yy.toFixed(1)}" x2="${W - padR}" y2="${yy.toFixed(1)}" stroke="#e2ddd2" stroke-width="1"/>`;
      svg += `<text x="${padL - 8}" y="${(yy + 4).toFixed(1)}" text-anchor="end" font-size="10.5" font-family="ui-monospace, monospace" fill="#5b6b7d">${val.toFixed(2)}</text>`;
    });
    [0, 5, 10, 15, 20, 25, 30, 35].forEach((tx) => {
      const xx = xS(tx);
      svg += `<text x="${xx.toFixed(1)}" y="${H - 12}" text-anchor="middle" font-size="10.5" font-family="ui-monospace, monospace" fill="#5b6b7d">${tx}</text>`;
    });
    svg += `<text x="${(padL + W - padR) / 2}" y="${H - 1}" text-anchor="middle" font-size="10.5" font-weight="700" fill="#3c4d60">Ht</text>`;

    // Build curve paths
    let pathTW = '', path13 = '';
    for (let i = 0; i <= 70; i++) {
      const x = (i / 70) * maxHt;
      const ytw = 1 - (1 / 6) * K * x * x;
      const y13 = 1 - 13 * K * x * x;
      pathTW += (i === 0 ? 'M ' : ' L ') + `${xS(x).toFixed(1)} ${yS(ytw).toFixed(1)}`;
      path13 += (i === 0 ? 'M ' : ' L ') + `${xS(x).toFixed(1)} ${yS(y13).toFixed(1)}`;
    }
    svg += `<path d="${pathTW}" fill="none" stroke="#475569" stroke-width="2.2" stroke-dasharray="6 4"/>`;
    svg += `<path d="${path13}" fill="none" stroke="#b53e1e" stroke-width="2.8"/>`;

    // Current Ht vertical marker
    const curX = xS(ht);
    svg += `<line x1="${curX.toFixed(1)}" y1="${padT}" x2="${curX.toFixed(1)}" y2="${H - padB}" stroke="#1d4ed8" stroke-width="1.4" stroke-dasharray="3 3"/>`;
    svg += `<circle cx="${curX.toFixed(1)}" cy="${yS(1 - dropTW).toFixed(1)}" r="4.5" fill="#475569"/>`;
    svg += `<circle cx="${curX.toFixed(1)}" cy="${yS(1 - drop13).toFixed(1)}" r="5" fill="#b53e1e"/>`;

    // Legend
    svg += `<rect x="${padL + 10}" y="${H - padB - 48}" width="215" height="40" rx="6" fill="#ffffff" stroke="#d8d2c5"/>`;
    svg += `<line x1="${padL + 20}" y1="${H - padB - 34}" x2="${padL + 44}" y2="${H - padB - 34}" stroke="#475569" stroke-width="2.2" stroke-dasharray="5 3"/>`;
    svg += `<text x="${padL + 50}" y="${H - padB - 30}" font-size="10.5" fill="#3c4d60">TW: 1 − (1/6) K (Ht)²</text>`;
    svg += `<line x1="${padL + 20}" y1="${H - padB - 18}" x2="${padL + 44}" y2="${H - padB - 18}" stroke="#b53e1e" stroke-width="2.8"/>`;
    svg += `<text x="${padL + 50}" y="${H - padB - 14}" font-size="10.5" font-weight="700" fill="#b53e1e">${isTr ? 'Doğrudan' : 'Direct'}: 1 − 13 K (Ht)²</text>`;

    svg += `</svg>`;
    $('#curve-svg-wrap').innerHTML = svg;
  }

  /* ---------------------------------------------------------
   * Section 3: Dedicated One-Loop YTW v1 Ward Test Module
   * --------------------------------------------------------- */
  function renderSpacetimeSVG() {
    const W = 520, H = 285;
    const cx = 175, cy = 162, scale = 112; // 1 unit = 112px
    const isTr = state.lang === 'tr';

    // Test point: Δη = +1/2, Δx¹ = +1 -> screen (cx + 112, cy - 56)
    const tx = cx + 1 * scale;
    const ty = cy - 0.5 * scale;

    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${t('wardGeoTitle')}">`;

    // Timelike cones shaded
    svg += `<polygon points="${cx},${cy} ${cx - 140},${cy - 140} ${cx + 140},${cy - 140}" fill="#e2e8f0" opacity="0.65"/>`;
    svg += `<polygon points="${cx},${cy} ${cx - 108},${cy + 108} ${cx + 108},${cy + 108}" fill="#e2e8f0" opacity="0.65"/>`;

    // Light cone lines Δx² = 0
    svg += `<line x1="${cx - 142}" y1="${cy - 142}" x2="${cx + 108}" y2="${cy + 108}" stroke="#64748b" stroke-width="1.5" stroke-dasharray="5 4"/>`;
    svg += `<line x1="${cx - 108}" y1="${cy + 108}" x2="${cx + 142}" y2="${cy - 142}" stroke="#64748b" stroke-width="1.5" stroke-dasharray="5 4"/>`;

    // Axes
    svg += `<line x1="20" y1="${cy}" x2="${W - 18}" y2="${cy}" stroke="#94a3b8" stroke-width="1.2"/>`;
    svg += `<line x1="${cx}" y1="16" x2="${cx}" y2="${H - 16}" stroke="#94a3b8" stroke-width="1.2"/>`;
    svg += `<text x="${W - 22}" y="${cy - 6}" text-anchor="end" font-size="11" font-family="ui-monospace, monospace" fill="#3c4d60">Δx¹</text>`;
    svg += `<text x="${cx + 8}" y="26" font-size="11" font-family="ui-monospace, monospace" fill="#3c4d60">Δη</text>`;
    svg += `<text x="${cx}" y="48" text-anchor="middle" font-size="10" fill="#5b6b7d">${isTr ? 'Zaman-benzeri (Δx² < 0)' : 'Timelike (Δx² < 0)'}</text>`;
    svg += `<text x="410" y="186" text-anchor="middle" font-size="10" font-weight="700" fill="#1d4ed8">${isTr ? 'Uzay-benzeri (Δx² > 0)' : 'Spacelike (Δx² > 0)'}</text>`;

    // Local counterterm pulse at coincidence x = x'
    if (state.localTermsOn) {
      svg += `<circle cx="${cx}" cy="${cy}" r="22" fill="#b53e1e" opacity="0.18"/>`;
      svg += `<circle cx="${cx}" cy="${cy}" r="13" fill="#b53e1e" opacity="0.32"/>`;
      svg += `<text x="${cx - 12}" y="${cy + 34}" text-anchor="end" font-size="10.5" font-weight="800" fill="#b53e1e">supp(δ⁴(x−x′)) = {x = x′}</text>`;
    }

    // Origin coincidence dot
    svg += `<circle cx="${cx}" cy="${cy}" r="5" fill="${state.localTermsOn ? '#b53e1e' : '#142130'}"/>`;
    svg += `<text x="${cx - 10}" y="${cy - 8}" text-anchor="end" font-size="10" font-family="ui-monospace, monospace" fill="#142130">x = x′ (Δx²=0)</text>`;

    // Spacelike test point & open neighborhood halo
    svg += `<circle cx="${tx}" cy="${ty}" r="24" fill="#1d4ed8" opacity="0.14" stroke="#1d4ed8" stroke-dasharray="3 2"/>`;
    svg += `<circle cx="${tx}" cy="${ty}" r="5.5" fill="#1d4ed8"/>`;
    svg += `<text x="${tx + 14}" y="${ty - 24}" font-size="10.5" font-weight="800" font-family="ui-monospace, monospace" fill="#1d4ed8">x  = (−½, 1, 0, 0)</text>`;
    svg += `<text x="${tx + 14}" y="${ty - 10}" font-size="10.5" font-weight="800" font-family="ui-monospace, monospace" fill="#1d4ed8">x′ = (−1, 0, 0, 0)</text>`;
    svg += `<text x="${tx + 14}" y="${ty + 6}" font-size="10" font-family="ui-monospace, monospace" fill="#142130">Δx² = +3/4, ℓ = ln(3/16)</text>`;

    if (state.localTermsOn) {
      svg += `<rect x="${tx + 10}" y="${ty + 14}" width="152" height="22" rx="4" fill="#ebf7f0" stroke="#9bd3b5"/>`;
      svg += `<text x="${tx + 86}" y="${ty + 29}" text-anchor="middle" font-size="10" font-weight="800" fill="#146c43">${isTr ? 'Burada yerel katkı = 0!' : 'Local term here = 0!'}</text>`;
    }

    svg += `</svg>`;
    $('#spacetime-svg-wrap').innerHTML = svg;

    $('#btn-toggle-local').setAttribute('aria-pressed', String(state.localTermsOn));
    $('#local-status-text').textContent = state.localTermsOn ? t('localStatusOn') : t('localStatusOff');
    $('#local-status-box').className = `callout ${state.localTermsOn ? 'graviton' : 'cobalt'}`;
  }

  function renderWardModule() {
    $('#ward-read-a').setAttribute('aria-pressed', String(state.wardVariant === 'readA'));
    $('#ward-read-b').setAttribute('aria-pressed', String(state.wardVariant === 'readB'));
    $('#ward-read-cand').setAttribute('aria-pressed', String(state.wardVariant === 'cand'));

    const isTr = state.lang === 'tr';
    const readout = $('#ward-residual-readout');

    let exactFormula, approxVal, statusText, pass = false;
    let barData = [];

    if (state.wardVariant === 'readA') {
      exactFormula = '10965700/2187 − (310672/729)·ln(3/16)';
      approxVal = '+5727.422414';
      statusText = isTr ? 'BAŞARISIZ (ℛ⁰⁰ > 0 · kesin pozitif)' : 'FAILS Eq. (86) (ℛ⁰⁰ > 0 · strictly positive)';
      barData = [
        { lbl: '1–17', val: 879728 / 729 + (69848 / 243) * ELL },
        { lbl: '18', val: -2906588 / 2187 + (-81112 / 729) * ELL },
        { lbl: '19', val: -145280 / 729 + (47008 / 243) * ELL },
        { lbl: '20', val: 126448 / 729 + (-193376 / 243) * ELL },
        { lbl: '21', val: 1254400 / 243 },
        { lbl: isTr ? 'TOPLAM' : 'TOTAL', val: 5727.422414, isTot: true }
      ];
    } else if (state.wardVariant === 'readB') {
      exactFormula = '−9401300/2187 − (310672/729)·ln(3/16)';
      approxVal = '−3585.334788';
      statusText = isTr ? 'BAŞARISIZ (ℛ⁰⁰ < 0 · kesin negatif)' : 'FAILS Eq. (86) (ℛ⁰⁰ < 0 · strictly negative)';
      barData = [
        { lbl: '1–17', val: 879728 / 729 + (69848 / 243) * ELL },
        { lbl: '18', val: -23273588 / 2187 + (-81112 / 729) * ELL },
        { lbl: '19', val: -145280 / 729 + (47008 / 243) * ELL },
        { lbl: '20', val: 126448 / 729 + (-193376 / 243) * ELL },
        { lbl: '21', val: 1254400 / 243 },
        { lbl: isTr ? 'TOPLAM' : 'TOTAL', val: -3585.334788, isTot: true }
      ];
    } else {
      exactFormula = '0 + 0·ln(3/16) = 0';
      approxVal = '0';
      statusText = isTr ? 'GEÇER (sabit ve log katsayıları ayrı ayrı 0)' : 'PASSES (constant & log parts vanish separately)';
      pass = true;
      barData = [
        { lbl: '1–17', val: 879728 / 729 + (69848 / 243) * ELL },
        { lbl: '18', val: -1876336 / 729 + (76520 / 243) * ELL },
        { lbl: '19', val: -249968 / 729 + (47008 / 243) * ELL },
        { lbl: '20', val: 493936 / 729 + (-193376 / 243) * ELL },
        { lbl: '21', val: 250880 / 243 },
        { lbl: isTr ? 'TOPLAM' : 'TOTAL', val: 0, isTot: true }
      ];
    }

    readout.className = `residual-readout ${pass ? 'pass' : 'fail'}`;
    readout.innerHTML = `
      <div>
        <div style="font-size:0.74rem; font-weight:700; text-transform:uppercase; color:var(--ink-muted);">${isTr ? 'Kesin Rasyonel Kalıntı ℛ⁰⁰' : 'Exact Rational Residual ℛ⁰⁰'}</div>
        <div class="mono" style="font-size:0.88rem; font-weight:700; margin-top:0.2rem;">${exactFormula}</div>
      </div>
      <div style="text-align:right;">
        <div class="residual-val">${approxVal}</div>
        <div style="font-size:0.78rem; font-weight:700;">${statusText}</div>
      </div>
    `;

    // Draw Ward group bar SVG
    const W = 540, H = 195;
    const padL = 56, padR = 16, padT = 20, padB = 34;
    const minY = -11000, maxY = 7000;
    const yS = (v) => padT + ((maxY - v) / (maxY - minY)) * (H - padT - padB);
    const colW = (W - padL - padR) / barData.length;
    const barW = Math.min(54, colW * 0.62);

    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${t('navWard')}">`;
    [-10000, -5000, 0, 5000].forEach((tick) => {
      const yy = yS(tick);
      svg += `<line x1="${padL}" y1="${yy.toFixed(1)}" x2="${W - padR}" y2="${yy.toFixed(1)}" stroke="${tick === 0 ? '#142130' : '#e2ddd2'}" stroke-width="${tick === 0 ? 1.4 : 1}"/>`;
      svg += `<text x="${padL - 6}" y="${(yy + 3.5).toFixed(1)}" text-anchor="end" font-size="9.5" font-family="ui-monospace, monospace" fill="#5b6b7d">${tick}</text>`;
    });

    barData.forEach((b, idx) => {
      const cx = padL + idx * colW + colW / 2;
      const x = cx - barW / 2;
      const yTop = yS(Math.max(0, b.val));
      const yBot = yS(Math.min(0, b.val));
      const bh = Math.max(3, yBot - yTop);
      const col = b.isTot ? (pass ? '#146c43' : '#b53e1e') : b.lbl === '18' ? '#1d4ed8' : '#64748b';
      svg += `<rect x="${x.toFixed(1)}" y="${yTop.toFixed(1)}" width="${barW.toFixed(1)}" height="${bh.toFixed(1)}" rx="3" fill="${col}"/>`;
      const ly = b.val >= 0 ? yTop - 5 : yBot + 11;
      svg += `<text x="${cx.toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="middle" font-size="9.5" font-weight="700" font-family="ui-monospace, monospace" fill="${col}">${b.val === 0 ? '0' : b.val.toFixed(0)}</text>`;
      svg += `<text x="${cx.toFixed(1)}" y="${H - 12}" text-anchor="middle" font-size="10.5" font-weight="${b.isTot ? 800 : 600}" fill="#142130">${b.lbl}</text>`;
    });

    svg += `</svg>`;
    $('#ward-bars-svg-wrap').innerHTML = svg;

    // Populate expandable 21-row exact table once
    const tbody21 = $('#ward-all21-tbody');
    if (!tbody21.children.length) {
      tbody21.innerHTML = DATA.wardRows
        .map(
          (r) => `<tr class="${r.changed ? 'row-highlight' : ''}">
            <td class="num">${r.i}</td>
            <td class="num">${r.c0A}</td>
            <td class="num">${r.c0B}</td>
            <td class="num">${r.c0C}</td>
            <td class="num">${r.c1A}</td>
            <td class="num">${r.c1C}</td>
          </tr>`
        )
        .join('');
    }
  }

  /* ---------------------------------------------------------
   * Section 4: Cutoff Sum-Rule & Numerical Coverage
   * --------------------------------------------------------- */
  function renderLimitsPanels() {
    $('#cut-comoving').setAttribute('aria-pressed', String(state.cutoffMode === 'comoving'));
    $('#cut-physical').setAttribute('aria-pressed', String(state.cutoffMode === 'physical'));

    const noteBox = $('#cutoff-note-box');
    noteBox.className = `callout ${state.cutoffMode === 'comoving' ? 'cobalt' : 'warn'}`;
    $('#cutoff-note-text').textContent = state.cutoffMode === 'comoving' ? t('cutoffComovingNote') : t('cutoffPhysicalNote');

    const isTr = state.lang === 'tr';
    $('#cutoff-tbody').innerHTML = DATA.cutoffRows
      .map((r) => {
        const cls = r.isTotal ? 'row-total' : r.isNote ? 'row-note' : '';
        const lbl = isTr ? r.labelTr : r.labelEn;
        const sumCell = r.sumZero ? '0' : '≠ 0';
        return `<tr class="${cls}">
          <td>${lbl}</td>
          <td class="num">(${r.aL2}, ${r.aLE}, ${r.aE2})</td>
          <td class="num">(${r.gL2}, ${r.gLE}, ${r.gE2})</td>
          <td class="num">${sumCell}</td>
        </tr>`;
      })
      .join('');

    // Coverage bars
    $('#cov-strict').setAttribute('aria-pressed', String(state.covMode === 'strict'));
    $('#cov-arch').setAttribute('aria-pressed', String(state.covMode === 'arch'));

    const alphaPct = state.covMode === 'strict' ? 41.0 : 55.8;
    const alphaNum = state.covMode === 'strict' ? '12856.96 / ≥31367 (10 tip)' : '17499.67 / ≥31367 (11 tip)';
    const gammaPct = 50.5;
    const gammaNum = '11276.31 / ≥22311 (6 tip)';

    $('#coverage-bars').innerHTML = `
      <div class="cov-bar-row">
        <div class="cov-bar-head">
          <span>${isTr ? 'α tek-log ağırlık kapsaması (üst sınır)' : 'α single-log weight coverage (upper bound)'}</span>
          <span class="mono">≤ ${alphaPct.toFixed(1)}% &nbsp;(${alphaNum})</span>
        </div>
        <div class="cov-track"><div class="cov-fill" style="width:${alphaPct}%;"></div></div>
      </div>
      <div class="cov-bar-row">
        <div class="cov-bar-head">
          <span>${isTr ? 'γ tek-log ağırlık kapsaması (üst sınır)' : 'γ single-log weight coverage (upper bound)'}</span>
          <span class="mono">≤ ${gammaPct.toFixed(1)}% &nbsp;(${gammaNum})</span>
        </div>
        <div class="cov-track"><div class="cov-fill ghost" style="width:${gammaPct}%;"></div></div>
      </div>
    `;
  }

  /* ---------------------------------------------------------
   * Master Render & Event Wiring
   * --------------------------------------------------------- */
  function renderAll() {
    applyStaticI18n();
    renderLab();
    renderPropagation();
    renderPerturbativeCurve();
    renderSpacetimeSVG();
    renderWardModule();
    renderLimitsPanels();
  }

  function bindEvents() {
    // Mode buttons
    $('#mode-tw').addEventListener('click', () => {
      state.mode = 'tw';
      state.morph = 0;
      renderLab();
      announce(t('modeTW') + ': h = 1/6.');
    });
    $('#mode-direct').addEventListener('click', () => {
      state.mode = 'direct';
      state.morph = 1;
      renderLab();
      announce(t('modeDirect') + ': h = 13.');
    });
    $('#mode-unshifted').addEventListener('click', () => {
      state.mode = 'unshifted';
      renderLab();
      announce(t('modeUnshifted') + ': h = −3769/72.');
    });

    // Morph controls
    $('#morph-slider').addEventListener('input', (e) => {
      state.mode = Number(e.target.value) === 0 ? 'tw' : 'direct';
      state.morph = Number(e.target.value) / 100;
      renderLab();
    });
    $('#btn-snap-tw').addEventListener('click', () => {
      state.mode = 'tw';
      state.morph = 0;
      renderLab();
    });
    $('#btn-snap-direct').addEventListener('click', () => {
      state.mode = 'direct';
      state.morph = 1;
      renderLab();
    });

    // Propagation modes
    $('#pipe-tw-good').addEventListener('click', () => { state.pipeMode = 'tw-good'; renderPropagation(); });
    $('#pipe-tw-half').addEventListener('click', () => { state.pipeMode = 'tw-half'; renderPropagation(); });
    $('#pipe-direct').addEventListener('click', () => { state.pipeMode = 'direct'; renderPropagation(); });

    // Perturbative sliders
    $('#slider-k').addEventListener('input', (e) => { state.kExp = Number(e.target.value); renderPerturbativeCurve(); });
    $('#slider-ht').addEventListener('input', (e) => { state.ht = Number(e.target.value); renderPerturbativeCurve(); });

    // Ward controls
    $('#btn-toggle-local').addEventListener('click', () => {
      state.localTermsOn = !state.localTermsOn;
      renderSpacetimeSVG();
    });
    $('#ward-read-a').addEventListener('click', () => { state.wardVariant = 'readA'; renderWardModule(); });
    $('#ward-read-b').addEventListener('click', () => { state.wardVariant = 'readB'; renderWardModule(); });
    $('#ward-read-cand').addEventListener('click', () => { state.wardVariant = 'cand'; renderWardModule(); });
    $('#btn-toggle-21').addEventListener('click', () => {
      state.showAll21 = !state.showAll21;
      $('#ward-all21-wrap').hidden = !state.showAll21;
      $('#btn-toggle-21').setAttribute('aria-expanded', String(state.showAll21));
    });

    // Limits controls
    $('#cut-comoving').addEventListener('click', () => { state.cutoffMode = 'comoving'; renderLimitsPanels(); });
    $('#cut-physical').addEventListener('click', () => { state.cutoffMode = 'physical'; renderLimitsPanels(); });
    $('#cov-strict').addEventListener('click', () => { state.covMode = 'strict'; renderLimitsPanels(); });
    $('#cov-arch').addEventListener('click', () => { state.covMode = 'arch'; renderLimitsPanels(); });
  }

  document.addEventListener('DOMContentLoaded', () => {
    bindEvents();
    renderAll();
  });
})();
