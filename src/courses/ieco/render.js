/* ===== IEco diagrams: supply and demand plots, drawn as SVG =====
   d = { sd: {
     r:  [qmax, pmax]                      axis ranges (both start at 0)
     ax: ['Q', 'P']                        axis names (default Q and P)
     ln: [{ n: 'D', p: [[q, p], [q, p]], c: 'd' | 's' | 'x', dash: true }]
                                           straight lines (polyline if more points); c picks the colour, at: [q, p] places its name:
                                           d demand (blue), s supply (orange), m purple, g green, x other (ink)
     a:  [{ p: [[q, p], ...], c: 'cs' | 'ps' | 'gov' | 'dwl' | 'ext', l: 'EC' }]
                                           shaded areas: consumer surplus, producer surplus, tax revenue, deadweight loss,
                                           external cost (grey)
     g:  [[q, p], ...]                     guide points: dashed lines to both axes, values written on the axes
     pt: [{ q, p, l }]                     marked points with a label
     aria: '…'                             what the chart shows, for screen readers
   } }
   d = { bars: { max, step, g: ['EUA', …] groups, s: [{ n: series, c: 'd' | 's' | 'g', v: [one value per group] }], aria } } */
const ECD = (() => {
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const num = v => typeof v === 'number' ? String(Math.round(v * 100) / 100).replace('.', ',') : String(v);

  function sd(d) {
    const P = d.sd, [qm, pm] = P.r, [aq, ap] = P.ax || ['Q', 'P'];
    const W = 320, H = 240, L = 42, R = 26, T = 18, B = 30;
    const sx = q => L + q / qm * (W - L - R), sy = p => H - B - p / pm * (H - T - B);
    const pts = a => a.map(([q, p]) => `${sx(q).toFixed(1)},${sy(p).toFixed(1)}`).join(' ');
    let out = '';
    (P.a || []).forEach(a => {
      out += `<polygon points="${pts(a.p)}" class="ar ${a.c}"/>`;
      if (a.l) { const cq = a.p.reduce((s, x) => s + x[0], 0) / a.p.length, cp = a.p.reduce((s, x) => s + x[1], 0) / a.p.length;
        out += `<text x="${sx(cq)}" y="${sy(cp)}" text-anchor="middle" dominant-baseline="central" font-size="11" font-weight="700" class="tx lbl mono">${esc(a.l)}</text>`; }
    });
    // axes
    out += `<path d="M${sx(0)} ${sy(pm) - 8}V${sy(0)}H${sx(qm) + 10}" class="s" stroke-width="1.5"/>`;
    out += `<path d="M${sx(0) - 4} ${sy(pm) - 3}l4 -6 4 6M${sx(qm) + 5} ${sy(0) - 4}l6 4 -6 4" class="s" stroke-width="1.5"/>`;
    out += `<text x="${aq.length > 3 ? W - 4 : sx(qm) + 4}" y="${sy(0) + 20}" ${aq.length > 3 ? 'text-anchor="end" ' : ''}font-size="12" class="tx sub">${esc(aq)}</text><text x="${ap.length > 5 ? sx(0) + 10 : sx(0) - 8}" y="${sy(pm) - 8}" ${ap.length > 5 ? '' : 'text-anchor="end" '}font-size="12" class="tx sub">${esc(ap)}</text>`;
    out += `<text x="${sx(0) - 5}" y="${sy(0) + 14}" text-anchor="end" font-size="11" class="tx sub">0</text>`;
    // guides
    const qs = new Set(), ps = new Set();
    (P.g || []).forEach(([q, p]) => {
      out += `<path d="M${sx(0)} ${sy(p)}H${sx(q)}V${sy(0)}" class="s dash guide" stroke-width="1"/>`;
      if (!ps.has(p)) { ps.add(p); out += `<text x="${sx(0) - 5}" y="${sy(p)}" text-anchor="end" dominant-baseline="central" font-size="11" class="tx mono">${esc(num(p))}</text>`; }
      if (!qs.has(q)) { qs.add(q); out += `<text x="${sx(q)}" y="${sy(0) + 14}" text-anchor="middle" font-size="11" class="tx mono">${esc(num(q))}</text>`; }
    });
    // lines
    (P.ln || []).forEach(l => {
      out += `<polyline points="${pts(l.p)}" class="s cv k-${l.c || 'x'}${l.dash ? ' dash' : ''}" stroke-width="2.4"/>`;
      // label a little before the line's end, so it never sits on the Q axis
      if (l.n && l.at) out += `<text x="${sx(l.at[0])}" y="${sy(l.at[1])}" text-anchor="middle" dominant-baseline="central" font-size="12" font-weight="700" class="tx lbl lab k-${l.c || 'x'}">${esc(l.n)}</text>`;
      else if (l.n) { const [q0, p0] = l.p[l.p.length - 2], [q1, p1] = l.p[l.p.length - 1], q = q0 + (q1 - q0) * .9, p = p0 + (p1 - p0) * .9;
        out += `<text x="${sx(q) + 6}" y="${sy(p) - 6}" font-size="12" font-weight="700" class="tx lbl lab k-${l.c || 'x'}">${esc(l.n)}</text>`; }
    });
    (P.pt || []).forEach(p => {
      out += `<circle cx="${sx(p.q)}" cy="${sy(p.p)}" r="4" class="fi"/>`;
      if (p.l) out += `<text x="${sx(p.q) + 7}" y="${sy(p.p) - 7}" font-size="12" font-weight="700" class="tx lbl mono">${esc(p.l)}</text>`;
    });
    return `<svg class="dg ec sd" viewBox="0 0 ${W} ${H}" style="max-width:${W * 1.35}px" role="img" aria-label="${esc(P.aria || 'Gráfico de oferta e procura')}">${out}</svg>`;
  }

  // grouped bars, with the value on top of each one and the series named below
  function bars(d) {
    const P = d.bars, W = 384, L = 34, T = 14, PH = 180, B = T + PH, H = B + 26 + P.s.length * 17, gw = (W - L - 8) / P.g.length, bw = Math.min(33, (gw - 12) / P.s.length);
    const sy = v => B - v / P.max * PH; let out = '';
    for (let v = 0; v <= P.max + 1e-9; v += P.step) out += `<path d="M${L} ${sy(v)}H${W - 8}" class="s" stroke-width="${v ? .6 : 1.4}" opacity="${v ? .3 : 1}"/><text x="${L - 6}" y="${sy(v)}" text-anchor="end" dominant-baseline="central" font-size="11" class="tx mono">${esc(num(v))}</text>`;
    P.g.forEach((g, i) => { const x0 = L + gw * i + (gw - bw * P.s.length) / 2;
      P.s.forEach((s, j) => { const v = s.v[i], x = x0 + bw * j; out += `<rect x="${(x + 1).toFixed(1)}" y="${sy(v).toFixed(1)}" width="${(bw - 2).toFixed(1)}" height="${(B - sy(v)).toFixed(1)}" class="bar k-${s.c}"/><text x="${(x + bw / 2).toFixed(1)}" y="${(sy(v) - 4).toFixed(1)}" text-anchor="middle" font-size="9.5" class="tx mono">${esc(num(v))}</text>`; });
      out += `<text x="${(L + gw * (i + .5)).toFixed(1)}" y="${B + 16}" text-anchor="middle" font-size="12" font-weight="700" class="tx">${esc(g)}</text>`; });
    P.s.forEach((s, j) => { const y = B + 34 + j * 17; out += `<rect x="${L}" y="${y - 5}" width="10" height="10" class="bar k-${s.c}"/><text x="${L + 16}" y="${y}" dominant-baseline="central" font-size="11.5" class="tx">${esc(s.n)}</text>`; });
    return `<svg class="dg ec sd" viewBox="0 0 ${W} ${H}" style="max-width:${W * 1.35}px" role="img" aria-label="${esc(P.aria || 'Gráfico de barras')}">${out}</svg>`;
  }

  return { render: d => d.sd ? sd(d) : d.bars ? bars(d) : '' };
})();
