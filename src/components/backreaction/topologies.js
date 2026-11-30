/* ---------------------------------------------------------
 * Wavy graviton path generator (straight & quadratic arc)
 * --------------------------------------------------------- */
function wavyLinePath(x1, y1, x2, y2, cycles = 5, amp = 2.6) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  const steps = cycles * 8;
  let d = `M ${x1.toFixed(1)} ${y1.toFixed(1)}`;
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    const env = Math.sin(Math.PI * Math.min(1, Math.max(0, t))) > 0.15 ? 1 : Math.sin(Math.PI * t) / 0.15;
    const w = Math.sin(t * cycles * Math.PI * 2) * amp * Math.min(1, env);
    const px = x1 + dx * t + nx * w;
    const py = y1 + dy * t + ny * w;
    d += ` L ${px.toFixed(1)} ${py.toFixed(1)}`;
  }
  return d;
}

function wavyQuadPath(x1, y1, cx, cy, x2, y2, cycles = 6, amp = 2.5) {
  const steps = cycles * 8;
  let d = `M ${x1.toFixed(1)} ${y1.toFixed(1)}`;
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    const mt = 1 - t;
    const bx = mt * mt * x1 + 2 * mt * t * cx + t * t * x2;
    const by = mt * mt * y1 + 2 * mt * t * cy + t * t * y2;
    const tx = 2 * mt * (cx - x1) + 2 * t * (x2 - cx);
    const ty = 2 * mt * (cy - y1) + 2 * t * (y2 - cy);
    const tl = Math.hypot(tx, ty) || 1;
    const nx = -ty / tl;
    const ny = tx / tl;
    const taper = Math.sin(Math.PI * t);
    const w = Math.sin(t * cycles * Math.PI * 2) * amp * Math.min(1, taper * 3.5);
    d += ` L ${(bx + nx * w).toFixed(1)} ${(by + ny * w).toFixed(1)}`;
  }
  return d;
}

function wavyLoopPath(cx, cy, rx, ry, cycles = 12, amp = 2.1, startAngle = -Math.PI / 2) {
  const steps = cycles * 6;
  let d = '';
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const ang = startAngle + t * Math.PI * 2;
    const w = Math.sin(t * cycles * Math.PI * 2) * amp * Math.min(1, Math.sin(Math.PI * t) * 5);
    const px = cx + (rx + w) * Math.cos(ang);
    const py = cy + (ry + w) * Math.sin(ang);
    d += (i === 0 ? 'M ' : ' L ') + `${px.toFixed(1)} ${py.toFixed(1)}`;
  }
  return d + ' Z';
}

/* ---------------------------------------------------------
 * Handcrafted SVG Feynman Topologies (redrawn from TW Fig. 2)
 * --------------------------------------------------------- */
export function renderTopologySVG(id) {
  const gCol = 'var(--diagram-graviton, #b53e1e)';
  const ghCol = '#0d6e6e';
  const vCol = 'var(--diagram-vertex, #142130)';
  let body = '';

  if (id === '2a' || id === '2b' || id === '2c') {
    const X = [60, 24], Y = [30, 52], Z = [90, 52];
    // External leg
    body += `<path d="${wavyLinePath(60, 4, X[0], X[1], 3, 2.2)}" fill="none" stroke="${gCol}" stroke-width="2" stroke-linecap="round"/>`;
    // Outer legs X-Y and X-Z
    if (id === '2c') {
      body += `<path d="M ${X[0]} ${X[1]} Q 34 26 ${Y[0]} ${Y[1]}" fill="none" stroke="${ghCol}" stroke-width="2" stroke-dasharray="4 3"/>`;
      body += `<path d="M ${X[0]} ${X[1]} Q 86 26 ${Z[0]} ${Z[1]}" fill="none" stroke="${ghCol}" stroke-width="2" stroke-dasharray="4 3"/>`;
      body += `<polygon points="81,34 74,31 77,39" fill="${ghCol}"/>`;
    } else {
      body += `<path d="${wavyQuadPath(X[0], X[1], 34, 26, Y[0], Y[1], 5, 2.2)}" fill="none" stroke="${gCol}" stroke-width="2"/>`;
      body += `<path d="${wavyQuadPath(X[0], X[1], 86, 26, Z[0], Z[1], 5, 2.2)}" fill="none" stroke="${gCol}" stroke-width="2"/>`;
    }
    // Inner top chord Y-Z
    if (id === '2b') {
      body += `<line x1="${Y[0]}" y1="${Y[1]}" x2="${Z[0]}" y2="${Z[1]}" stroke="${ghCol}" stroke-width="2" stroke-dasharray="4 3"/>`;
      body += `<polygon points="65,52 57,48 57,56" fill="${ghCol}"/>`;
    } else {
      body += `<path d="${wavyLinePath(Y[0], Y[1], Z[0], Z[1], 6, 2.2)}" fill="none" stroke="${gCol}" stroke-width="2"/>`;
    }
    // Inner bottom arc Z-Y
    if (id === '2a') {
      body += `<path d="${wavyQuadPath(Z[0], Z[1], 60, 86, Y[0], Y[1], 8, 2.3)}" fill="none" stroke="${gCol}" stroke-width="2"/>`;
    } else {
      body += `<path d="M ${Z[0]} ${Z[1]} Q 60 86 ${Y[0]} ${Y[1]}" fill="none" stroke="${ghCol}" stroke-width="2" stroke-dasharray="4 3"/>`;
      body += `<polygon points="55,69 63,65 63,73" fill="${ghCol}"/>`;
    }
    body += `<circle cx="${X[0]}" cy="${X[1]}" r="3.4" fill="${vCol}"/>`;
    body += `<circle cx="${Y[0]}" cy="${Y[1]}" r="3.4" fill="${vCol}"/>`;
    body += `<circle cx="${Z[0]}" cy="${Z[1]}" r="3.4" fill="${vCol}"/>`;
    body += `<text x="67" y="24" font-size="10" font-family="serif" font-style="italic" fill="${vCol}">x</text>`;
    body += `<text x="19" y="55" font-size="10" font-family="serif" font-style="italic" fill="${vCol}">y</text>`;
    body += `<text x="96" y="55" font-size="10" font-family="serif" font-style="italic" fill="${vCol}">z</text>`;
  } else if (id === '2d') {
    const X = [60, 24], Y = [60, 70];
    body += `<path d="${wavyLinePath(60, 4, X[0], X[1], 3, 2.2)}" fill="none" stroke="${gCol}" stroke-width="2"/>`;
    body += `<path d="${wavyQuadPath(X[0], X[1], 24, 47, Y[0], Y[1], 7, 2.1)}" fill="none" stroke="${gCol}" stroke-width="2"/>`;
    body += `<path d="${wavyLinePath(X[0], X[1], Y[0], Y[1], 5, 2.0)}" fill="none" stroke="${gCol}" stroke-width="2"/>`;
    body += `<path d="${wavyQuadPath(X[0], X[1], 96, 47, Y[0], Y[1], 7, 2.1)}" fill="none" stroke="${gCol}" stroke-width="2"/>`;
    body += `<circle cx="${X[0]}" cy="${X[1]}" r="3.4" fill="${vCol}"/>`;
    body += `<circle cx="${Y[0]}" cy="${Y[1]}" r="3.4" fill="${vCol}"/>`;
    body += `<text x="68" y="24" font-size="10" font-family="serif" font-style="italic" fill="${vCol}">x</text>`;
    body += `<text x="68" y="75" font-size="10" font-family="serif" font-style="italic" fill="${vCol}">y</text>`;
  } else if (id === '2e') {
    const X = [60, 22], Y = [60, 48];
    body += `<path d="${wavyLinePath(60, 4, X[0], X[1], 3, 2.1)}" fill="none" stroke="${gCol}" stroke-width="2"/>`;
    body += `<path d="${wavyQuadPath(X[0], X[1], 34, 35, Y[0], Y[1], 5, 2.0)}" fill="none" stroke="${gCol}" stroke-width="2"/>`;
    body += `<path d="${wavyQuadPath(X[0], X[1], 86, 35, Y[0], Y[1], 5, 2.0)}" fill="none" stroke="${gCol}" stroke-width="2"/>`;
    body += `<path d="${wavyLoopPath(60, 62, 16, 13, 10, 1.9, -Math.PI / 2)}" fill="none" stroke="${gCol}" stroke-width="2"/>`;
    body += `<circle cx="${X[0]}" cy="${X[1]}" r="3.4" fill="${vCol}"/>`;
    body += `<circle cx="${Y[0]}" cy="${Y[1]}" r="3.4" fill="${vCol}"/>`;
    body += `<text x="68" y="23" font-size="10" font-family="serif" font-style="italic" fill="${vCol}">x</text>`;
    body += `<text x="72" y="51" font-size="10" font-family="serif" font-style="italic" fill="${vCol}">y</text>`;
  } else if (id === '2f') {
    const X = [60, 46];
    body += `<path d="${wavyLinePath(60, 4, X[0], X[1], 5, 2.1)}" fill="none" stroke="${gCol}" stroke-width="2"/>`;
    body += `<path d="${wavyLoopPath(40, 46, 19, 18, 11, 1.9, 0)}" fill="none" stroke="${gCol}" stroke-width="2"/>`;
    body += `<path d="${wavyLoopPath(80, 46, 19, 18, 11, 1.9, Math.PI)}" fill="none" stroke="${gCol}" stroke-width="2"/>`;
    body += `<circle cx="${X[0]}" cy="${X[1]}" r="3.6" fill="${vCol}"/>`;
    body += `<text x="57" y="61" font-size="10" font-family="serif" font-style="italic" fill="${vCol}">x</text>`;
  }

  return `<svg class="diag-svg" width="120" height="84" viewBox="0 0 120 84" aria-hidden="true">${body}</svg>`;
}
