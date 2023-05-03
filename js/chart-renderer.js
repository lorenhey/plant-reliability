/**
 * plant-reliability - Renderizador SVG de gráficos técnicos de confiabilidad
 * Lee la paleta desde las variables CSS activas (Claro / Oscuro / Sistema)
 * para mantener contraste nítido en blanco y negro clásicos sin degradados decorativos.
 */

class ChartRenderer {
  static fmt(num, decimals = 1) {
    if (num === null || num === undefined || isNaN(num)) return "N/D";
    return Number(num).toLocaleString("es-AR", {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals
    });
  }

  static palette() {
    const cs = getComputedStyle(document.documentElement);
    const get = (v, fb) => (cs.getPropertyValue(v) || "").trim() || fb;
    return {
      bg: get("--bg", "#ffffff"),
      surface: get("--surface", "#f4f4f4"),
      ink: get("--ink", "#111111"),
      muted: get("--muted", "#4a4a4a"),
      grid: get("--chart-grid", "#d8d8d8"),
      axis: get("--chart-axis", "#222222"),
      primary: get("--accent", "#003d7a"),
      secondary: get("--danger", "#9b1c1c"),
      cumCurve: get("--ink", "#111111"),
      danger: get("--danger", "#9b1c1c"),
      ok: get("--ok", "#14532d"),
      neutralBar: get("--chart-neutral", "#8a8a8a"),
      fontMono: '"DejaVu Sans Mono", "Liberation Mono", "Courier New", monospace',
      fontSans: 'Arial, Helvetica, sans-serif'
    };
  }

  static exportSvg(containerId, filename) {
    const container = document.getElementById(containerId);
    const svgEl = container?.querySelector("svg");
    if (!svgEl) return;
    const clone = svgEl.cloneNode(true);
    clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    const blob = new Blob([clone.outerHTML], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename || `${containerId}.svg`;
    a.click();
    URL.revokeObjectURL(url);
  }

  /**
   * Curvas de Confiabilidad R(t) y Tasa Instantánea de Falla h(t)
   */
  static renderWeibullCurves(containerId, weibullRes) {
    const container = document.getElementById(containerId);
    if (!container) return;

    if (!weibullRes || !weibullRes.hasData) {
      container.innerHTML = '<div class="chart-empty">No hay suficientes intervalos entre fallas para ajustar Weibull (mínimo 3).</div>';
      return;
    }

    const c = this.palette();
    const width = Math.max(460, container.clientWidth || 640);
    const height = 340;
    const pad = { top: 44, right: 76, bottom: 52, left: 60 };
    const chartW = width - pad.left - pad.right;
    const chartH = height - pad.top - pad.bottom;

    const beta = weibullRes.beta;
    const eta = weibullRes.eta;
    const maxT = Math.max(eta * 2.2, ...weibullRes.ttfs) * 1.1;

    const steps = 100;
    const curvePoints = [];
    let maxH = 0;

    for (let i = 0; i <= steps; i++) {
      const t = (i / steps) * maxT;
      const z = Math.pow(t / eta, beta);
      const r = Math.exp(-z);
      let h = 0;
      if (t > 0) {
        h = (beta / eta) * Math.pow(t / eta, beta - 1);
      }
      if (t > 0 && isFinite(h)) {
        maxH = Math.max(maxH, h);
      }
      curvePoints.push({ t, r, h });
    }

    const scaleX = t => pad.left + (t / maxT) * chartW;
    const scaleYR = r => pad.top + chartH - r * chartH;
    const maxHScale = maxH > 0 ? maxH * 1.15 : 0.01;
    const scaleYH = h => pad.top + chartH - (h / maxHScale) * chartH;

    let svg = `<svg viewBox="0 0 ${width} ${height}" class="chart-svg" role="img" aria-label="Curvas R(t) y h(t) de Weibull">`;
    svg += `<rect x="0" y="0" width="${width}" height="${height}" fill="${c.bg}"/>`;

    // Marco del área de ploteo
    svg += `<rect x="${pad.left}" y="${pad.top}" width="${chartW}" height="${chartH}" fill="none" stroke="${c.axis}" stroke-width="1"/>`;

    // Grilla horizontal (0%..100%) y ticks izquierdo/derecho
    for (let i = 0; i <= 4; i++) {
      const pct = i * 25;
      const yPos = scaleYR(pct / 100);
      if (i > 0 && i < 4) {
        svg += `<line x1="${pad.left}" y1="${yPos}" x2="${pad.left + chartW}" y2="${yPos}" stroke="${c.grid}" stroke-width="1" stroke-dasharray="2,3"/>`;
      }
      svg += `<text x="${pad.left - 8}" y="${yPos + 4}" fill="${c.ink}" font-family="${c.fontMono}" font-size="11" text-anchor="end">${pct}%</text>`;
      const hVal = (pct / 100) * maxHScale;
      svg += `<text x="${pad.left + chartW + 8}" y="${yPos + 4}" fill="${c.secondary}" font-family="${c.fontMono}" font-size="10.5" text-anchor="start">${hVal.toExponential(1)}</text>`;
    }

    // Grilla vertical (horas)
    for (let i = 0; i <= 5; i++) {
      const tVal = (i / 5) * maxT;
      const xPos = scaleX(tVal);
      if (i > 0 && i < 5) {
        svg += `<line x1="${xPos}" y1="${pad.top}" x2="${xPos}" y2="${pad.top + chartH}" stroke="${c.grid}" stroke-width="1" stroke-dasharray="2,3"/>`;
      }
      svg += `<text x="${xPos}" y="${pad.top + chartH + 18}" fill="${c.ink}" font-family="${c.fontMono}" font-size="11" text-anchor="middle">${this.fmt(tVal, 0)}</text>`;
    }

    // Marca vertical de vida característica η (ubicada dentro del gráfico sin pisar el título)
    const etaX = scaleX(eta);
    if (eta <= maxT) {
      svg += `<line x1="${etaX}" y1="${pad.top}" x2="${etaX}" y2="${pad.top + chartH}" stroke="${c.muted}" stroke-width="1.2" stroke-dasharray="4,3"/>`;
      const etaLabel = `η = ${this.fmt(eta, 0)} h (R = 36,8%)`;
      const placeRight = etaX + 145 < pad.left + chartW;
      const textX = placeRight ? etaX + 6 : etaX - 6;
      const anchor = placeRight ? "start" : "end";
      svg += `<text x="${textX}" y="${pad.top + 16}" fill="${c.muted}" font-family="${c.fontMono}" font-size="10.5" font-weight="700" text-anchor="${anchor}">${etaLabel}</text>`;
    }

    // Curva R(t) sólida
    let relPath = "";
    curvePoints.forEach((p, i) => {
      relPath += `${i === 0 ? "M" : "L"} ${scaleX(p.t).toFixed(2)} ${scaleYR(p.r).toFixed(2)} `;
    });
    svg += `<path d="${relPath}" fill="none" stroke="${c.primary}" stroke-width="2.2"/>`;

    // Curva h(t) punteada
    let hazPath = "";
    curvePoints.forEach((p, i) => {
      const yH = Math.max(pad.top, Math.min(pad.top + chartH, scaleYH(p.h)));
      hazPath += `${i === 0 ? "M" : "L"} ${scaleX(p.t).toFixed(2)} ${yH.toFixed(2)} `;
    });
    svg += `<path d="${hazPath}" fill="none" stroke="${c.secondary}" stroke-width="2" stroke-dasharray="6,3"/>`;

    // Títulos de ejes (banda superior limpia, sin colisiones)
    svg += `<text x="${pad.left}" y="18" fill="${c.primary}" font-family="${c.fontSans}" font-size="11.5" font-weight="700">Confiabilidad R(t) [%]</text>`;
    svg += `<text x="${pad.left + chartW}" y="18" fill="${c.secondary}" font-family="${c.fontSans}" font-size="11.5" font-weight="700" text-anchor="end">Tasa h(t) [fallas/h]</text>`;
    svg += `<text x="${pad.left + chartW / 2}" y="${height - 10}" fill="${c.muted}" font-family="${c.fontSans}" font-size="11.5" text-anchor="middle">Tiempo de operación t [horas]</text>`;

    // Leyenda compacta centrada en la banda superior (y = 34)
    const legX = pad.left + chartW / 2 - 120;
    svg += `
      <g transform="translate(${legX}, 34)">
        <line x1="0" y1="0" x2="20" y2="0" stroke="${c.primary}" stroke-width="2.2"/>
        <text x="26" y="4" fill="${c.ink}" font-family="${c.fontSans}" font-size="11">R(t) Confiabilidad</text>
        <line x1="138" y1="0" x2="158" y2="0" stroke="${c.secondary}" stroke-width="2" stroke-dasharray="5,3"/>
        <text x="164" y="4" fill="${c.ink}" font-family="${c.fontSans}" font-size="11">h(t) Riesgo</text>
      </g>
    `;

    svg += "</svg>";
    container.innerHTML = svg;
  }

  /**
   * Papel de Probabilidad de Weibull (ajuste lineal con rangos medianos de Bernard)
   */
  static renderWeibullProbabilityPlot(containerId, weibullRes) {
    const container = document.getElementById(containerId);
    if (!container) return;

    if (!weibullRes || !weibullRes.hasData) {
      container.innerHTML = '<div class="chart-empty">Sin datos suficientes para el papel de probabilidad de Weibull.</div>';
      return;
    }

    const c = this.palette();
    const width = Math.max(460, container.clientWidth || 640);
    const height = 340;
    const pad = { top: 44, right: 28, bottom: 52, left: 64 };
    const chartW = width - pad.left - pad.right;
    const chartH = height - pad.top - pad.bottom;

    const pts = weibullRes.points;
    const minX = Math.min(...pts.map(p => p.x));
    const maxX = Math.max(...pts.map(p => p.x));
    const minY = Math.min(...pts.map(p => p.y));
    const maxY = Math.max(...pts.map(p => p.y));

    const xMargin = (maxX - minX) * 0.14 || 0.5;
    const yMargin = (maxY - minY) * 0.14 || 0.5;
    const x0 = minX - xMargin;
    const x1 = maxX + xMargin;
    const y0 = minY - yMargin;
    const y1 = maxY + yMargin;

    const scaleX = x => pad.left + ((x - x0) / (x1 - x0)) * chartW;
    const scaleY = y => pad.top + chartH - ((y - y0) / (y1 - y0)) * chartH;

    let svg = `<svg viewBox="0 0 ${width} ${height}" class="chart-svg" role="img" aria-label="Papel de probabilidad de Weibull">`;
    svg += `<rect x="0" y="0" width="${width}" height="${height}" fill="${c.bg}"/>`;
    svg += `<rect x="${pad.left}" y="${pad.top}" width="${chartW}" height="${chartH}" fill="none" stroke="${c.axis}" stroke-width="1"/>`;

    for (let i = 0; i <= 4; i++) {
      const yVal = y0 + (i / 4) * (y1 - y0);
      const yPos = scaleY(yVal);
      if (i > 0 && i < 4) {
        svg += `<line x1="${pad.left}" y1="${yPos}" x2="${pad.left + chartW}" y2="${yPos}" stroke="${c.grid}" stroke-width="1" stroke-dasharray="2,3"/>`;
      }
      svg += `<text x="${pad.left - 8}" y="${yPos + 4}" fill="${c.ink}" font-family="${c.fontMono}" font-size="10.5" text-anchor="end">${yVal.toFixed(1)}</text>`;
    }

    for (let i = 0; i <= 4; i++) {
      const xVal = x0 + (i / 4) * (x1 - x0);
      const xPos = scaleX(xVal);
      if (i > 0 && i < 4) {
        svg += `<line x1="${xPos}" y1="${pad.top}" x2="${xPos}" y2="${pad.top + chartH}" stroke="${c.grid}" stroke-width="1" stroke-dasharray="2,3"/>`;
      }
      svg += `<text x="${xPos}" y="${pad.top + chartH + 18}" fill="${c.ink}" font-family="${c.fontMono}" font-size="10.5" text-anchor="middle">${Math.exp(xVal).toFixed(0)} h</text>`;
    }

    // Recta ajustada
    const beta = weibullRes.beta;
    const eta = weibullRes.eta;
    const yStart = beta * x0 - beta * Math.log(eta);
    const yEnd = beta * x1 - beta * Math.log(eta);
    const clipY = y => Math.max(pad.top, Math.min(pad.top + chartH, scaleY(y)));

    svg += `<line x1="${scaleX(x0)}" y1="${clipY(yStart)}" x2="${scaleX(x1)}" y2="${clipY(yEnd)}" stroke="${c.primary}" stroke-width="2"/>`;

    // Puntos empíricos
    pts.forEach(p => {
      const cx = scaleX(p.x);
      const cy = scaleY(p.y);
      svg += `
        <circle cx="${cx.toFixed(2)}" cy="${cy.toFixed(2)}" r="3.8" fill="${c.bg}" stroke="${c.ink}" stroke-width="1.6">
          <title>Falla #${p.rank} · t = ${this.fmt(p.t, 1)} h · F(t) = ${(p.f * 100).toFixed(1)}%</title>
        </circle>
      `;
    });

    svg += `<text x="${pad.left}" y="18" fill="${c.ink}" font-family="${c.fontSans}" font-size="11.5" font-weight="700">y = ln(ln(1 / (1 − F)))</text>`;
    const statTxt = `β = ${beta.toFixed(3)} · η = ${this.fmt(eta, 0)} h · R² = ${weibullRes.r2.toFixed(3)} · n = ${weibullRes.sampleSize}`;
    svg += `<text x="${pad.left + chartW}" y="18" fill="${c.muted}" font-family="${c.fontMono}" font-size="10.5" text-anchor="end">${statTxt}</text>`;
    svg += `<text x="${pad.left + chartW / 2}" y="${height - 10}" fill="${c.muted}" font-family="${c.fontSans}" font-size="11.5" text-anchor="middle">Tiempo entre fallas t (escala logarítmica, horas)</text>`;

    svg += "</svg>";
    container.innerHTML = svg;
  }

  /**
   * Diagrama de Pareto 80/20 con curva acumulada
   */
  static renderPareto(containerId, paretoResult, unitLabel = "Horas") {
    const container = document.getElementById(containerId);
    if (!container) return;

    const items = paretoResult.items;
    if (!items || items.length === 0) {
      container.innerHTML = '<div class="chart-empty">No hay datos para construir el diagrama de Pareto.</div>';
      return;
    }

    const c = this.palette();
    const width = Math.max(520, container.clientWidth || 780);
    const height = 350;
    const pad = { top: 40, right: 58, bottom: 82, left: 74 };
    const chartW = width - pad.left - pad.right;
    const chartH = height - pad.top - pad.bottom;

    const maxVal = Math.max(...items.map(d => d.value), 1) * 1.15;
    const numBars = items.length;
    const gap = chartW / numBars;
    const barWidth = Math.max(12, Math.min(44, gap * 0.62));

    const scaleYVal = val => pad.top + chartH - (val / maxVal) * chartH;
    const scaleYPct = pct => pad.top + chartH - (pct / 100) * chartH;

    let svg = `<svg viewBox="0 0 ${width} ${height}" class="chart-svg" role="img" aria-label="Diagrama de Pareto">`;
    svg += `<rect x="0" y="0" width="${width}" height="${height}" fill="${c.bg}"/>`;
    svg += `<rect x="${pad.left}" y="${pad.top}" width="${chartW}" height="${chartH}" fill="none" stroke="${c.axis}" stroke-width="1"/>`;

    for (let i = 0; i <= 4; i++) {
      const pct = i * 25;
      const yPos = scaleYPct(pct);
      if (i > 0 && i < 4) {
        svg += `<line x1="${pad.left}" y1="${yPos}" x2="${pad.left + chartW}" y2="${yPos}" stroke="${c.grid}" stroke-width="1" stroke-dasharray="2,3"/>`;
      }
      svg += `<text x="${pad.left + chartW + 8}" y="${yPos + 4}" fill="${c.cumCurve}" font-family="${c.fontMono}" font-size="10.5" text-anchor="start">${pct}%</text>`;
      const v = (pct / 100) * maxVal;
      svg += `<text x="${pad.left - 8}" y="${yPos + 4}" fill="${c.ink}" font-family="${c.fontMono}" font-size="10.5" text-anchor="end">${this.fmt(v, 0)}</text>`;
    }

    // Umbral 80%
    const y80 = scaleYPct(80);
    svg += `<line x1="${pad.left}" y1="${y80}" x2="${pad.left + chartW}" y2="${y80}" stroke="${c.danger}" stroke-width="1.3" stroke-dasharray="5,3"/>`;
    svg += `<text x="${pad.left + chartW - 6}" y="${y80 - 6}" fill="${c.danger}" font-family="${c.fontSans}" font-size="10.5" font-weight="700" text-anchor="end">Umbral 80%</text>`;

    // Barras
    items.forEach((item, i) => {
      const xCenter = pad.left + i * gap + gap / 2;
      const xBar = xCenter - barWidth / 2;
      const yBar = scaleYVal(item.value);
      const bHeight = Math.max(0, pad.top + chartH - yBar);
      const isVital = item.cumulativePercentage <= 82 || i === 0;
      const barFill = isVital ? c.primary : c.neutralBar;

      svg += `
        <rect x="${xBar.toFixed(1)}" y="${yBar.toFixed(1)}" width="${barWidth.toFixed(1)}" height="${bHeight.toFixed(1)}" fill="${barFill}">
          <title>${item.category} · ${this.fmt(item.value, 1)} ${unitLabel} (${item.percentage.toFixed(1)}%) · Acumulado: ${item.cumulativePercentage.toFixed(1)}%</title>
        </rect>
      `;

      svg += `
        <g transform="translate(${xCenter.toFixed(1)}, ${pad.top + chartH + 12}) rotate(-32)">
          <text x="0" y="0" fill="${c.ink}" font-family="${c.fontMono}" font-size="10.5" text-anchor="end">${item.category}</text>
        </g>
      `;
    });

    // Curva acumulada
    let cumPath = "";
    items.forEach((item, i) => {
      const xCenter = pad.left + i * gap + gap / 2;
      const yPos = scaleYPct(item.cumulativePercentage);
      cumPath += `${i === 0 ? "M" : "L"} ${xCenter.toFixed(1)} ${yPos.toFixed(1)} `;
    });
    svg += `<path d="${cumPath}" fill="none" stroke="${c.cumCurve}" stroke-width="2.2"/>`;

    items.forEach((item, i) => {
      const xCenter = pad.left + i * gap + gap / 2;
      const yPos = scaleYPct(item.cumulativePercentage);
      svg += `
        <circle cx="${xCenter.toFixed(1)}" cy="${yPos.toFixed(1)}" r="3.6" fill="${c.bg}" stroke="${c.cumCurve}" stroke-width="2">
          <title>${item.category} · Acumulado: ${item.cumulativePercentage.toFixed(1)}%</title>
        </circle>
      `;
    });

    svg += `<text x="${pad.left}" y="22" fill="${c.primary}" font-family="${c.fontSans}" font-size="11.5" font-weight="700">${unitLabel}</text>`;
    svg += `<text x="${pad.left + chartW}" y="22" fill="${c.cumCurve}" font-family="${c.fontSans}" font-size="11.5" font-weight="700" text-anchor="end">Acumulado [%]</text>`;

    svg += "</svg>";
    container.innerHTML = svg;
  }

  /**
   * Curva de costo horario esperado C(t_p) frente a Run-to-Failure
   */
  static renderMaintenanceCostCurve(containerId, policyResult) {
    const container = document.getElementById(containerId);
    if (!container) return;

    if (!policyResult || !policyResult.costCurve || policyResult.costCurve.length === 0) {
      container.innerHTML = '<div class="chart-empty">No corresponde curva de reemplazo preventivo por edad para este activo con los parámetros actuales (β ≤ 1,0 o C_PM ≥ C_CM).</div>';
      return;
    }

    const c = this.palette();
    const width = Math.max(520, container.clientWidth || 780);
    const height = 310;
    const pad = { top: 40, right: 32, bottom: 50, left: 82 };
    const chartW = width - pad.left - pad.right;
    const chartH = height - pad.top - pad.bottom;

    const curve = policyResult.costCurve;
    const maxTp = curve[curve.length - 1].tp;
    const rtfCost = policyResult.costRtfRate;
    const minCost = policyResult.costOptimalPmRate;
    const optimalTp = policyResult.optimalIntervalTp;

    let maxY = Math.max(rtfCost * 1.3, ...curve.map(p => p.rate).filter(r => isFinite(r)));
    let minY = Math.min(minCost * 0.85, ...curve.map(p => p.rate).filter(r => isFinite(r)));
    if (!isFinite(maxY)) maxY = rtfCost * 1.5;
    if (!isFinite(minY) || minY < 0) minY = 0;

    const scaleX = tp => pad.left + (tp / maxTp) * chartW;
    const scaleY = cost => pad.top + chartH - ((cost - minY) / (maxY - minY)) * chartH;

    let svg = `<svg viewBox="0 0 ${width} ${height}" class="chart-svg" role="img" aria-label="Curva de costo esperado C(tp)">`;
    svg += `<rect x="0" y="0" width="${width}" height="${height}" fill="${c.bg}"/>`;
    svg += `<rect x="${pad.left}" y="${pad.top}" width="${chartW}" height="${chartH}" fill="none" stroke="${c.axis}" stroke-width="1"/>`;

    for (let i = 0; i <= 4; i++) {
      const val = minY + (i / 4) * (maxY - minY);
      const yPos = scaleY(val);
      if (i > 0 && i < 4) {
        svg += `<line x1="${pad.left}" y1="${yPos}" x2="${pad.left + chartW}" y2="${yPos}" stroke="${c.grid}" stroke-width="1" stroke-dasharray="2,3"/>`;
      }
      svg += `<text x="${pad.left - 8}" y="${yPos + 4}" fill="${c.ink}" font-family="${c.fontMono}" font-size="10.5" text-anchor="end">${this.fmt(val, 2)}</text>`;
    }

    for (let i = 0; i <= 5; i++) {
      const tpVal = (i / 5) * maxTp;
      const xPos = scaleX(tpVal);
      if (i > 0 && i < 5) {
        svg += `<line x1="${xPos}" y1="${pad.top}" x2="${xPos}" y2="${pad.top + chartH}" stroke="${c.grid}" stroke-width="1" stroke-dasharray="2,3"/>`;
      }
      svg += `<text x="${xPos}" y="${pad.top + chartH + 18}" fill="${c.ink}" font-family="${c.fontMono}" font-size="10.5" text-anchor="middle">${this.fmt(tpVal, 0)}</text>`;
    }

    // Línea Run-to-Failure
    const yRtf = scaleY(rtfCost);
    svg += `<line x1="${pad.left}" y1="${yRtf}" x2="${pad.left + chartW}" y2="${yRtf}" stroke="${c.danger}" stroke-width="1.6" stroke-dasharray="5,3"/>`;
    svg += `<text x="${pad.left + chartW - 6}" y="${yRtf - 6}" fill="${c.danger}" font-family="${c.fontMono}" font-size="10.5" text-anchor="end">RTF: ${this.fmt(rtfCost, 2)} $/h</text>`;

    // Curva C(tp)
    let cPath = "";
    curve.forEach((p, i) => {
      const yVal = Math.max(pad.top, Math.min(pad.top + chartH, scaleY(p.rate)));
      cPath += `${i === 0 ? "M" : "L"} ${scaleX(p.tp).toFixed(2)} ${yVal.toFixed(2)} `;
    });
    svg += `<path d="${cPath}" fill="none" stroke="${c.primary}" stroke-width="2.2"/>`;

    // Punto óptimo
    const optX = scaleX(optimalTp);
    const optY = scaleY(minCost);
    svg += `<line x1="${optX}" y1="${pad.top}" x2="${optX}" y2="${pad.top + chartH}" stroke="${c.ok}" stroke-width="1.3" stroke-dasharray="3,3"/>`;
    svg += `
      <circle cx="${optX.toFixed(2)}" cy="${optY.toFixed(2)}" r="5" fill="${c.ok}" stroke="${c.bg}" stroke-width="1.5">
        <title>Óptimo t_p* = ${this.fmt(optimalTp, 0)} h · Costo mínimo = ${this.fmt(minCost, 2)} $/h</title>
      </circle>
    `;

    const placeRight = optX + 195 < pad.left + chartW;
    const lblX = placeRight ? optX + 7 : optX - 7;
    const lblAnchor = placeRight ? "start" : "end";
    svg += `<text x="${lblX}" y="${pad.top + 16}" fill="${c.ok}" font-family="${c.fontMono}" font-size="11" font-weight="700" text-anchor="${lblAnchor}">t_p* = ${this.fmt(optimalTp, 0)} h (${this.fmt(minCost, 2)} $/h)</text>`;

    svg += `<text x="${pad.left}" y="22" fill="${c.ink}" font-family="${c.fontSans}" font-size="11.5" font-weight="700">Costo horario esperado C(t_p) [$/h]</text>`;
    svg += `<text x="${pad.left + chartW / 2}" y="${height - 10}" fill="${c.muted}" font-family="${c.fontSans}" font-size="11.5" text-anchor="middle">Intervalo preventivo t_p [horas de operación]</text>`;

    svg += "</svg>";
    container.innerHTML = svg;
  }
}
