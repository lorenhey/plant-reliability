/**
 * plant-reliability - High-Fidelity Interactive SVG Chart Renderer
 * Renders Weibull reliability curves, failure rate hazard functions,
 * Weibull probability paper, Pareto 80/20 diagrams, and maintenance cost optimization curves.
 */

class ChartRenderer {
  static fmt(num, decimals = 1) {
    if (num === null || num === undefined || isNaN(num)) return "-";
    return Number(num).toLocaleString("es-AR", {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals
    });
  }

  /**
   * Render Weibull Reliability R(t) & Hazard Rate h(t) curves
   */
  static renderWeibullCurves(containerId, weibullRes) {
    const container = document.getElementById(containerId);
    if (!container) return;

    if (!weibullRes || !weibullRes.hasData) {
      container.innerHTML = '<div class="chart-empty">Se requieren más datos de falla para graficar las curvas de Weibull</div>';
      return;
    }

    const width = container.clientWidth || 800;
    const height = 340;
    const pad = { top: 35, right: 65, bottom: 50, left: 65 };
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
      // Hazard rate: h(t) = (beta / eta) * (t / eta)^(beta - 1)
      let h = 0;
      if (t > 0) {
        h = (beta / eta) * Math.pow(t / eta, beta - 1);
      }
      if (t > 0 && isFinite(h)) {
        maxH = Math.max(maxH, h);
      }
      curvePoints.push({ t, r, h });
    }

    // Scale helpers
    const scaleX = t => pad.left + (t / maxT) * chartW;
    const scaleYR = r => pad.top + chartH - r * chartH; // R is [0, 1]
    const maxHScale = maxH > 0 ? maxH * 1.2 : 0.01;
    const scaleYH = h => pad.top + chartH - (h / maxHScale) * chartH;

    let svg = `<svg viewBox="0 0 ${width} ${height}" class="chart-svg" preserveAspectRatio="xMidYMid meet">`;

    // Definitions for gradients
    svg += `
      <defs>
        <linearGradient id="relGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#38bdf8" stop-opacity="0.25"/>
          <stop offset="100%" stop-color="#38bdf8" stop-opacity="0.0"/>
        </linearGradient>
      </defs>
    `;

    // Grid lines for Reliability (left axis: 0%, 25%, 50%, 75%, 100%)
    for (let i = 0; i <= 4; i++) {
      const pct = i * 25;
      const yPos = scaleYR(pct / 100);
      svg += `<line x1="${pad.left}" y1="${yPos}" x2="${pad.left + chartW}" y2="${yPos}" stroke="rgba(255,255,255,0.08)" stroke-dasharray="3,3"/>`;
      svg += `<text x="${pad.left - 10}" y="${yPos + 4}" fill="#94a3b8" font-size="11" text-anchor="end">${pct}%</text>`;
      // Hazard rate tick on right axis
      const hVal = (pct / 100) * maxHScale;
      svg += `<text x="${pad.left + chartW + 10}" y="${yPos + 4}" fill="#f59e0b" font-size="10.5" text-anchor="start">${hVal.toExponential(1)}</text>`;
    }

    // X-axis grid lines (time in hours)
    for (let i = 0; i <= 5; i++) {
      const tVal = (i / 5) * maxT;
      const xPos = scaleX(tVal);
      svg += `<line x1="${xPos}" y1="${pad.top}" x2="${xPos}" y2="${pad.top + chartH}" stroke="rgba(255,255,255,0.06)" stroke-dasharray="3,3"/>`;
      svg += `<text x="${xPos}" y="${pad.top + chartH + 18}" fill="#94a3b8" font-size="10.5" text-anchor="middle">${this.fmt(tVal, 0)} h</text>`;
    }

    // Eta line marker (Characteristic Life where R = 36.8%)
    const etaX = scaleX(eta);
    if (eta <= maxT) {
      svg += `<line x1="${etaX}" y1="${pad.top}" x2="${etaX}" y2="${pad.top + chartH}" stroke="#a855f7" stroke-width="1.8" stroke-dasharray="4,4"/>`;
      svg += `<text x="${etaX}" y="${pad.top - 8}" fill="#c084fc" font-size="10" font-weight="600" text-anchor="middle">η = ${this.fmt(eta, 0)} h (R=36.8%)</text>`;
    }

    // Reliability Area fill
    let relAreaD = `M ${scaleX(0)} ${scaleYR(1.0)}`;
    curvePoints.forEach(p => {
      relAreaD += ` L ${scaleX(p.t)} ${scaleYR(p.r)}`;
    });
    relAreaD += ` L ${scaleX(maxT)} ${scaleYR(0)} L ${scaleX(0)} ${scaleYR(0)} Z`;
    svg += `<path d="${relAreaD}" fill="url(#relGrad)"/>`;

    // Reliability Line (Cyan)
    let relPath = "";
    curvePoints.forEach((p, i) => {
      relPath += `${i === 0 ? 'M' : 'L'} ${scaleX(p.t)} ${scaleYR(p.r)} `;
    });
    svg += `<path d="${relPath}" fill="none" stroke="#38bdf8" stroke-width="3"/>`;

    // Hazard Rate Line (Amber)
    let hazPath = "";
    curvePoints.forEach((p, i) => {
      const yH = Math.max(pad.top, Math.min(pad.top + chartH, scaleYH(p.h)));
      hazPath += `${i === 0 ? 'M' : 'L'} ${scaleX(p.t)} ${yH} `;
    });
    svg += `<path d="${hazPath}" fill="none" stroke="#f59e0b" stroke-width="2.5" stroke-dasharray="5,3"/>`;

    // Titles & Legend
    svg += `<text x="${pad.left}" y="${pad.top - 12}" fill="#38bdf8" font-size="11" font-weight="600">Confiabilidad R(t) [%]</text>`;
    svg += `<text x="${pad.left + chartW}" y="${pad.top - 12}" fill="#f59e0b" font-size="11" font-weight="600" text-anchor="end">Tasa h(t) [fallas/h]</text>`;

    // Legend
    svg += `
      <g transform="translate(${pad.left + chartW / 2 - 130}, ${pad.top + 8})">
        <line x1="0" y1="0" x2="22" y2="0" stroke="#38bdf8" stroke-width="3"/>
        <text x="28" y="4" fill="#e2e8f0" font-size="11">R(t) Confiabilidad</text>

        <line x1="140" y1="0" x2="162" y2="0" stroke="#f59e0b" stroke-width="2.5" stroke-dasharray="4,3"/>
        <text x="168" y="4" fill="#e2e8f0" font-size="11">h(t) Tasa Falla</text>
      </g>
    `;

    svg += '</svg>';
    container.innerHTML = svg;
  }

  /**
   * Render Weibull Probability Paper Plot (Linearized fit)
   */
  static renderWeibullProbabilityPlot(containerId, weibullRes) {
    const container = document.getElementById(containerId);
    if (!container) return;

    if (!weibullRes || !weibullRes.hasData) {
      container.innerHTML = '<div class="chart-empty">Sin datos suficientes para papel de Weibull</div>';
      return;
    }

    const width = container.clientWidth || 800;
    const height = 300;
    const pad = { top: 30, right: 30, bottom: 45, left: 65 };
    const chartW = width - pad.left - pad.right;
    const chartH = height - pad.top - pad.bottom;

    const pts = weibullRes.points;
    let minX = Math.min(...pts.map(p => p.x));
    let maxX = Math.max(...pts.map(p => p.x));
    let minY = Math.min(...pts.map(p => p.y));
    let maxY = Math.max(...pts.map(p => p.y));

    const xMargin = (maxX - minX) * 0.15 || 0.5;
    const yMargin = (maxY - minY) * 0.15 || 0.5;
    const x0 = minX - xMargin;
    const x1 = maxX + xMargin;
    const y0 = minY - yMargin;
    const y1 = maxY + yMargin;

    const scaleX = x => pad.left + ((x - x0) / (x1 - x0)) * chartW;
    const scaleY = y => pad.top + chartH - ((y - y0) / (y1 - y0)) * chartH;

    let svg = `<svg viewBox="0 0 ${width} ${height}" class="chart-svg" preserveAspectRatio="xMidYMid meet">`;

    // Grid lines
    for (let i = 0; i <= 4; i++) {
      const yVal = y0 + (i / 4) * (y1 - y0);
      const yPos = scaleY(yVal);
      svg += `<line x1="${pad.left}" y1="${yPos}" x2="${pad.left + chartW}" y2="${yPos}" stroke="rgba(255,255,255,0.06)" stroke-dasharray="3,3"/>`;
      svg += `<text x="${pad.left - 10}" y="${yPos + 4}" fill="#94a3b8" font-size="10" text-anchor="end">${yVal.toFixed(1)}</text>`;
    }
    for (let i = 0; i <= 5; i++) {
      const xVal = x0 + (i / 5) * (x1 - x0);
      const xPos = scaleX(xVal);
      svg += `<line x1="${xPos}" y1="${pad.top}" x2="${xPos}" y2="${pad.top + chartH}" stroke="rgba(255,255,255,0.06)" stroke-dasharray="3,3"/>`;
      svg += `<text x="${xPos}" y="${pad.top + chartH + 16}" fill="#94a3b8" font-size="10" text-anchor="middle">${Math.exp(xVal).toFixed(0)} h</text>`;
    }

    // Fitted straight line: y = beta * x - beta * ln(eta)
    const beta = weibullRes.beta;
    const eta = weibullRes.eta;
    const yStart = beta * x0 - beta * Math.log(eta);
    const yEnd = beta * x1 - beta * Math.log(eta);

    svg += `<line x1="${scaleX(x0)}" y1="${scaleY(yStart)}" x2="${scaleX(x1)}" y2="${scaleY(yEnd)}" stroke="#38bdf8" stroke-width="2.5"/>`;

    // Scatter Points (empirical Bernard median ranks)
    pts.forEach(p => {
      const cx = scaleX(p.x);
      const cy = scaleY(p.y);
      svg += `
        <circle cx="${cx}" cy="${cy}" r="4.5" fill="#10b981" stroke="#ffffff" stroke-width="1.2">
          <title>Falla #${p.rank}\nTiempo t: ${this.fmt(p.t, 1)} h\nF(t) Rango: ${(p.f * 100).toFixed(1)}%</title>
        </circle>
      `;
    });

    // Titles and Fit stats
    svg += `<text x="${pad.left}" y="${pad.top - 10}" fill="#94a3b8" font-size="10.5" font-weight="600">Papel de Probabilidad de Weibull [ln(ln(1/(1-F))) vs ln(t)]</text>`;
    
    const statTxt = `β = ${beta.toFixed(3)} | η = ${this.fmt(eta, 0)} h | R² = ${weibullRes.r2.toFixed(3)}`;
    svg += `
      <g transform="translate(${pad.left + chartW - 220}, ${pad.top + 6})">
        <rect width="215" height="24" rx="4" fill="#0f172a" stroke="#38bdf8" stroke-width="1"/>
        <text x="107" y="16" fill="#38bdf8" font-size="10.5" font-weight="600" text-anchor="middle">${statTxt}</text>
      </g>
    `;

    svg += '</svg>';
    container.innerHTML = svg;
  }

  /**
   * Render Pareto 80/20 Diagram with Lorenz Cumulative Curve
   */
  static renderPareto(containerId, paretoResult, unitLabel = "Horas") {
    const container = document.getElementById(containerId);
    if (!container) return;

    const items = paretoResult.items;
    if (!items || items.length === 0) {
      container.innerHTML = '<div class="chart-empty">No hay datos para el análisis de Pareto</div>';
      return;
    }

    const width = container.clientWidth || 800;
    const height = 340;
    const pad = { top: 35, right: 60, bottom: 65, left: 70 };
    const chartW = width - pad.left - pad.right;
    const chartH = height - pad.top - pad.bottom;

    const maxVal = Math.max(...items.map(d => d.value)) * 1.15;
    const numBars = items.length;
    const barWidth = Math.min(48, (chartW / numBars) * 0.65);
    const gap = chartW / numBars;

    const scaleYVal = val => pad.top + chartH - (val / maxVal) * chartH;
    const scaleYPct = pct => pad.top + chartH - (pct / 100) * chartH;

    let svg = `<svg viewBox="0 0 ${width} ${height}" class="chart-svg" preserveAspectRatio="xMidYMid meet">`;

    // Y Grid lines
    for (let i = 0; i <= 4; i++) {
      const pct = i * 25;
      const yPos = scaleYPct(pct);
      svg += `<line x1="${pad.left}" y1="${yPos}" x2="${pad.left + chartW}" y2="${yPos}" stroke="rgba(255,255,255,0.06)" stroke-dasharray="3,3"/>`;
      // Right axis tick (%)
      svg += `<text x="${pad.left + chartW + 10}" y="${yPos + 4}" fill="#f59e0b" font-size="10.5" text-anchor="start">${pct}%</text>`;
      // Left axis tick (values)
      const v = (pct / 100) * maxVal;
      svg += `<text x="${pad.left - 10}" y="${yPos + 4}" fill="#94a3b8" font-size="10.5" text-anchor="end">${this.fmt(v, 0)}</text>`;
    }

    // 80% Threshold Line
    const y80 = scaleYPct(80);
    svg += `<line x1="${pad.left}" y1="${y80}" x2="${pad.left + chartW}" y2="${y80}" stroke="#ef4444" stroke-width="1.8" stroke-dasharray="4,4"/>`;
    svg += `<text x="${pad.left + 5}" y="${y80 - 6}" fill="#f87171" font-size="10" font-weight="700">Límite 80% (Pocos Vitales)</text>`;

    // Render Bars
    items.forEach((item, i) => {
      const xCenter = pad.left + i * gap + gap / 2;
      const xBar = xCenter - barWidth / 2;
      const yBar = scaleYVal(item.value);
      const bHeight = pad.top + chartH - yBar;

      // Color: highlight top contributors under 80%
      const isCritical = item.cumulativePercentage <= 82 || (i === 0);
      const barColor = isCritical ? "#38bdf8" : "#64748b";

      svg += `
        <rect x="${xBar}" y="${yBar}" width="${barWidth}" height="${bHeight}" rx="4" fill="${barColor}" opacity="0.85">
          <title>${item.category}\nValor: ${this.fmt(item.value, 1)} ${unitLabel} (${item.percentage.toFixed(1)}%)\nAcumulado: ${item.cumulativePercentage.toFixed(1)}%</title>
        </rect>
      `;

      // Category label (tilted if long)
      svg += `
        <g transform="translate(${xCenter}, ${pad.top + chartH + 16}) rotate(-28)">
          <text x="0" y="0" fill="#cbd5e1" font-size="10.5" font-weight="500" text-anchor="end">${item.category}</text>
        </g>
      `;
    });

    // Render Cumulative Lorenz Curve (Amber)
    let cumPath = "";
    items.forEach((item, i) => {
      const xCenter = pad.left + i * gap + gap / 2;
      const yPos = scaleYPct(item.cumulativePercentage);
      cumPath += `${i === 0 ? 'M' : 'L'} ${xCenter} ${yPos} `;
    });
    svg += `<path d="${cumPath}" fill="none" stroke="#f59e0b" stroke-width="3"/>`;

    // Points on cumulative curve
    items.forEach((item, i) => {
      const xCenter = pad.left + i * gap + gap / 2;
      const yPos = scaleYPct(item.cumulativePercentage);
      svg += `
        <circle cx="${xCenter}" cy="${yPos}" r="4.5" fill="#f59e0b" stroke="#ffffff" stroke-width="1.2">
          <title>${item.category}\nAcumulado: ${item.cumulativePercentage.toFixed(1)}%</title>
        </circle>
      `;
    });

    // Titles
    svg += `<text x="${pad.left}" y="${pad.top - 12}" fill="#38bdf8" font-size="11" font-weight="600">${unitLabel} Impacto Directo</text>`;
    svg += `<text x="${pad.left + chartW}" y="${pad.top - 12}" fill="#f59e0b" font-size="11" font-weight="600" text-anchor="end">Porcentaje Acumulado [%]</text>`;

    svg += '</svg>';
    container.innerHTML = svg;
  }

  /**
   * Render Maintenance Policy Cost Curve C(tp) vs Run-to-Failure
   */
  static renderMaintenanceCostCurve(containerId, policyResult) {
    const container = document.getElementById(containerId);
    if (!container) return;

    if (!policyResult || !policyResult.costCurve || policyResult.costCurve.length === 0) {
      container.innerHTML = '<div class="chart-empty">La política de reemplazo preventivo no es aplicable para este activo (β ≤ 1.0)</div>';
      return;
    }

    const width = container.clientWidth || 800;
    const height = 300;
    const pad = { top: 35, right: 30, bottom: 45, left: 75 };
    const chartW = width - pad.left - pad.right;
    const chartH = height - pad.top - pad.bottom;

    const curve = policyResult.costCurve;
    const maxTp = curve[curve.length - 1].tp;
    const rtfCost = policyResult.costRtfRate;
    const minCost = policyResult.costOptimalPmRate;
    const optimalTp = policyResult.optimalIntervalTp;

    let maxY = Math.max(rtfCost * 1.3, ...curve.map(p => p.rate).filter(r => isFinite(r)));
    let minY = Math.min(minCost * 0.8, ...curve.map(p => p.rate).filter(r => isFinite(r)));
    if (!isFinite(maxY)) maxY = rtfCost * 1.5;
    if (!isFinite(minY) || minY < 0) minY = 0;

    const scaleX = tp => pad.left + (tp / maxTp) * chartW;
    const scaleY = cost => pad.top + chartH - ((cost - minY) / (maxY - minY)) * chartH;

    let svg = `<svg viewBox="0 0 ${width} ${height}" class="chart-svg" preserveAspectRatio="xMidYMid meet">`;

    // Grid lines
    for (let i = 0; i <= 4; i++) {
      const val = minY + (i / 4) * (maxY - minY);
      const yPos = scaleY(val);
      svg += `<line x1="${pad.left}" y1="${yPos}" x2="${pad.left + chartW}" y2="${yPos}" stroke="rgba(255,255,255,0.06)" stroke-dasharray="3,3"/>`;
      svg += `<text x="${pad.left - 10}" y="${yPos + 4}" fill="#94a3b8" font-size="10.5" text-anchor="end">${this.fmt(val, 2)} $/h</text>`;
    }
    for (let i = 0; i <= 5; i++) {
      const tpVal = (i / 5) * maxTp;
      const xPos = scaleX(tpVal);
      svg += `<line x1="${xPos}" y1="${pad.top}" x2="${xPos}" y2="${pad.top + chartH}" stroke="rgba(255,255,255,0.06)" stroke-dasharray="3,3"/>`;
      svg += `<text x="${xPos}" y="${pad.top + chartH + 16}" fill="#94a3b8" font-size="10.5" text-anchor="middle">${this.fmt(tpVal, 0)} h</text>`;
    }

    // Run-to-Failure reference line (Red dashed)
    const yRtf = scaleY(rtfCost);
    svg += `<line x1="${pad.left}" y1="${yRtf}" x2="${pad.left + chartW}" y2="${yRtf}" stroke="#ef4444" stroke-width="2" stroke-dasharray="4,4"/>`;
    svg += `<text x="${pad.left + chartW - 5}" y="${yRtf - 6}" fill="#f87171" font-size="10.5" font-weight="600" text-anchor="end">Costo Run-to-Failure: ${this.fmt(rtfCost, 2)} $/h</text>`;

    // Cost Curve C(tp)
    let cPath = "";
    curve.forEach((p, i) => {
      const yVal = Math.max(pad.top, Math.min(pad.top + chartH, scaleY(p.rate)));
      cPath += `${i === 0 ? 'M' : 'L'} ${scaleX(p.tp)} ${yVal} `;
    });
    svg += `<path d="${cPath}" fill="none" stroke="#10b981" stroke-width="3"/>`;

    // Optimal Tp Minimum Marker (Emerald dot and vertical line)
    const optX = scaleX(optimalTp);
    const optY = scaleY(minCost);

    svg += `<line x1="${optX}" y1="${pad.top}" x2="${optX}" y2="${pad.top + chartH}" stroke="#10b981" stroke-width="1.8" stroke-dasharray="3,3"/>`;
    svg += `
      <circle cx="${optX}" cy="${optY}" r="6.5" fill="#10b981" stroke="#ffffff" stroke-width="2">
        <title>Mínimo de Costo: ${this.fmt(minCost, 2)} $/h\nIntervalo óptimo Tp: ${this.fmt(optimalTp, 0)} horas\nAhorro vs Correctivo: ${policyResult.costSavingsPct.toFixed(1)}%</title>
      </circle>
    `;

    // Marker badge
    svg += `
      <g transform="translate(${Math.min(pad.left + chartW - 170, Math.max(pad.left + 10, optX - 85))}, ${Math.max(pad.top + 10, optY - 38)})">
        <rect width="170" height="26" rx="5" fill="#0f172a" stroke="#10b981" stroke-width="1.5"/>
        <text x="85" y="17" fill="#10b981" font-size="10.5" font-weight="700" text-anchor="middle">Óptimo: ${this.fmt(optimalTp, 0)} h (-${policyResult.costSavingsPct.toFixed(1)}%)</text>
      </g>
    `;

    // Titles
    svg += `<text x="${pad.left}" y="${pad.top - 12}" fill="#94a3b8" font-size="11" font-weight="600">Costo Horario Esperado C(t_p) [$/hora]</text>`;
    svg += `<text x="${pad.left + chartW / 2}" y="${height - 8}" fill="#94a3b8" font-size="11" text-anchor="middle">Intervalo Preventivo t_p [horas de operación]</text>`;

    svg += '</svg>';
    container.innerHTML = svg;
  }
}
