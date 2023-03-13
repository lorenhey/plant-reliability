/**
 * plant-reliability - Core Reliability Engineering Engine
 * Faithful JavaScript implementation of Weibull analysis, maintenance policy optimization,
 * ISO 14224 / SMRP metrics (MTBF, MTTR, Availability, OEE), Bad Actors, and Pareto.
 */

class MathUtils {
  // Lanczos approximation of Gamma function
  static gamma(z) {
    const g = 7;
    const C = [
      0.99999999999980993,
      676.5203681218851,
      -1259.1392167224028,
      771.32342877765313,
      -176.61502916214059,
      12.507343278686905,
      -0.138571095836524,
      9.9843695780195716e-6,
      1.5056327351493116e-7
    ];
    if (z < 0.5) {
      return Math.PI / (Math.sin(Math.PI * z) * this.gamma(1 - z));
    }
    z -= 1;
    let base = C[0];
    for (let i = 1; i < g + 2; i++) {
      base += C[i] / (z + i);
    }
    const t = z + g + 0.5;
    return Math.sqrt(2 * Math.PI) * Math.pow(t, z + 0.5) * Math.exp(-t) * base;
  }

  // Linear regression fit: y = m*x + b
  static linearFit(xs, ys) {
    const n = xs.length;
    if (n < 2) return { m: 1, b: 0, r2: 0 };
    let sumX = 0, sumY = 0, sumXY = 0, sumX2 = 0, sumY2 = 0;
    for (let i = 0; i < n; i++) {
      sumX += xs[i];
      sumY += ys[i];
      sumXY += xs[i] * ys[i];
      sumX2 += xs[i] * xs[i];
      sumY2 += ys[i] * ys[i];
    }
    const denom = n * sumX2 - sumX * sumX;
    if (Math.abs(denom) < 1e-12) return { m: 1, b: 0, r2: 0 };

    const m = (n * sumXY - sumX * sumY) / denom;
    const b = (sumY - m * sumX) / n;

    // R2 calculation
    const yMean = sumY / n;
    let ssTot = 0, ssRes = 0;
    for (let i = 0; i < n; i++) {
      const pred = m * xs[i] + b;
      ssTot += (ys[i] - yMean) * (ys[i] - yMean);
      ssRes += (ys[i] - pred) * (ys[i] - pred);
    }
    const r2 = ssTot > 0 ? 1 - (ssRes / ssTot) : 0;
    return { m, b, r2: Math.max(0, r2) };
  }

  // Numerical trapezoidal integration of an array of (x, y) points
  static trapezoid(xs, ys) {
    let sum = 0;
    for (let i = 0; i < xs.length - 1; i++) {
      const dx = xs[i + 1] - xs[i];
      const avgY = (ys[i] + ys[i + 1]) / 2;
      sum += dx * avgY;
    }
    return sum;
  }
}

class ReliabilityEngine {
  /**
   * Parse raw events into normalized event objects with duration in hours
   */
  static processRawEvents(rawList) {
    return rawList.map((row, idx) => {
      const start = row.failure_start ? new Date(row.failure_start.replace(" ", "T")) : null;
      const end = row.failure_end ? new Date(row.failure_end.replace(" ", "T")) : null;
      
      let durationHours = 0;
      if (start && end && !isNaN(start.getTime()) && !isNaN(end.getTime())) {
        durationHours = Math.max(0, (end.getTime() - start.getTime()) / (1000 * 3600));
      }

      return {
        id: row.work_order || `EV-${idx + 1}`,
        asset_id: row.equipment || "UNKNOWN",
        start_time: start,
        end_time: end,
        duration_hours: durationHours,
        maintenance_type: row.maintenance_type ? row.maintenance_type.toUpperCase() : "CORRECTIVE",
        failure_mode: row.failure_mode || "SIN_CLASIFICAR",
        cost: Number(row.cost) || 0,
        work_order: row.work_order || `WO-${idx + 1}`
      };
    });
  }

  /**
   * Validate dataset data quality (missing dates, negative durations, unclassified records)
   */
  static checkDataQuality(events) {
    let missingEndDates = 0;
    let zeroOrNegativeDurations = 0;
    let unclassifiedModes = 0;
    let totalCost = 0;

    events.forEach(e => {
      if (!e.end_time || isNaN(e.end_time.getTime())) missingEndDates++;
      if (e.duration_hours <= 0) zeroOrNegativeDurations++;
      if (!e.failure_mode || e.failure_mode === "SIN_CLASIFICAR" || e.failure_mode === "UNKNOWN") unclassifiedModes++;
      totalCost += e.cost;
    });

    return {
      totalRecords: events.length,
      missingEndDates,
      zeroOrNegativeDurations,
      unclassifiedModes,
      totalCost,
      isClean: missingEndDates === 0 && zeroOrNegativeDurations === 0
    };
  }

  /**
   * Reconstruct Asset Timelines: Calculate uptime and downtime
   */
  static reconstructTimelines(events, customWindowHours = null) {
    const timelines = {};
    const validDates = events.flatMap(e => [e.start_time, e.end_time].filter(d => d && !isNaN(d.getTime())));
    if (validDates.length === 0) return timelines;

    let minDate = new Date(Math.min(...validDates.map(d => d.getTime())));
    let maxDate = new Date(Math.max(...validDates.map(d => d.getTime())));

    const totalWindowHours = customWindowHours || Math.max(1, (maxDate.getTime() - minDate.getTime()) / (1000 * 3600));

    // Group events by asset
    const byAsset = {};
    events.forEach(e => {
      if (!byAsset[e.asset_id]) byAsset[e.asset_id] = [];
      byAsset[e.asset_id].push(e);
    });

    Object.keys(byAsset).forEach(assetId => {
      const assetEvents = byAsset[assetId];
      const downtimeHours = assetEvents.reduce((acc, e) => acc + e.duration_hours, 0);
      const uptimeHours = Math.max(0, totalWindowHours - downtimeHours);

      timelines[assetId] = {
        asset_id: assetId,
        totalWindowHours,
        downtimeHours,
        uptimeHours,
        eventCount: assetEvents.length,
        events: assetEvents
      };
    });

    return timelines;
  }

  /**
   * Calculate ISO 14224 / SMRP standard metrics for an asset
   */
  static calculateMetrics(timeline, assetEvents) {
    const uptime = timeline.uptimeHours;
    const downtime = timeline.downtimeHours;
    const totalTime = uptime + downtime;

    // Failures: CORRECTIVE maintenance events
    const failures = assetEvents.filter(e => e.maintenance_type === "CORRECTIVE" || e.maintenance_type === "FAILED");
    const numFailures = failures.length;

    // Repairs with valid end time
    const validRepairs = failures.filter(e => e.duration_hours > 0);
    const numValidRepairs = validRepairs.length;
    const totalRepairHours = validRepairs.reduce((acc, e) => acc + e.duration_hours, 0);

    // 1. Availability A (%)
    const availability = totalTime > 0 ? (uptime / totalTime) * 100 : 0;

    // 2. MTBF (hours)
    const mtbf = numFailures > 0 ? uptime / numFailures : (uptime > 0 ? uptime : 0);

    // 3. MTTR (hours)
    const mttr = numValidRepairs > 0 ? totalRepairHours / numValidRepairs : 0;

    // 4. Failure rate lambda (1/hours)
    const failureRate = mtbf > 0 ? 1 / mtbf : 0;

    // 5. OEE (Overall Equipment Effectiveness)
    const performance = 0.95; // 95% nominal performance
    const quality = 0.98;     // 98% nominal quality
    const oee = (availability / 100) * performance * quality * 100;

    return {
      asset_id: timeline.asset_id,
      availability,
      mtbf,
      mttr,
      failureRate,
      oee,
      uptime,
      downtime,
      numFailures,
      numValidRepairs,
      totalRepairHours,
      totalCost: assetEvents.reduce((acc, e) => acc + e.cost, 0)
    };
  }

  /**
   * Generate step-by-step mathematical breakdown for "Explain Mode"
   */
  static explainMetric(metricName, metricData, timeline) {
    if (metricName.toUpperCase() === "MTBF") {
      return {
        metric: "MTBF (Mean Time Between Failures)",
        equation: "MTBF = Tiempo Total de Operación (Uptime) / Cantidad de Fallas",
        steps: [
          `1. Ventana total de análisis: ${timeline.totalWindowHours.toFixed(1)} horas.`,
          `2. Tiempo total fuera de servicio (Downtime acumulado): ${metricData.downtime.toFixed(1)} horas.`,
          `3. Tiempo neto de operación (Uptime): ${metricData.uptime.toFixed(1)} h = ${timeline.totalWindowHours.toFixed(1)} h - ${metricData.downtime.toFixed(1)} h.`,
          `4. Conteo de órdenes correctivas clasificadas como fallas: ${metricData.numFailures} eventos.`,
          `5. MTBF = ${metricData.uptime.toFixed(1)} / ${metricData.numFailures} = ${metricData.mtbf.toFixed(1)} horas.`
        ],
        interpretation: `En promedio, este activo opera ${metricData.mtbf.toFixed(1)} horas de forma ininterrumpida antes de sufrir una parada no programada.`
      };
    } else if (metricName.toUpperCase() === "MTTR") {
      return {
        metric: "MTTR (Mean Time To Repair)",
        equation: "MTTR = Tiempo Total de Reparación / Cantidad de Reparaciones Válidas",
        steps: [
          `1. Reparaciones con fecha de inicio y fin válidas: ${metricData.numValidRepairs} de ${metricData.numFailures} fallas.`,
          `2. Suma de horas efectivas de trabajo de mantenimiento: ${metricData.totalRepairHours.toFixed(1)} horas.`,
          `3. MTTR = ${metricData.totalRepairHours.toFixed(1)} / ${metricData.numValidRepairs} = ${metricData.mttr.toFixed(1)} horas.`
        ],
        interpretation: `El equipo de mantenimiento demora un promedio de ${metricData.mttr.toFixed(1)} horas (incluyendo diagnóstico, recambio de piezas y puesta en marcha) en restituir el equipo al estado operativo.`
      };
    } else if (metricName.toUpperCase() === "AVAILABILITY") {
      return {
        metric: "Disponibilidad Técnica Inherente (Availability)",
        equation: "A = Uptime / (Uptime + Downtime) × 100%",
        steps: [
          `1. Horas operando satisfactoriamente (Uptime): ${metricData.uptime.toFixed(1)} horas.`,
          `2. Horas en estado de falla o reparación (Downtime): ${metricData.downtime.toFixed(1)} horas.`,
          `3. Denominador (Tiempo total calendario): ${(metricData.uptime + metricData.downtime).toFixed(1)} horas.`,
          `4. Disponibilidad = (${metricData.uptime.toFixed(1)} / ${(metricData.uptime + metricData.downtime).toFixed(1)}) × 100% = ${metricData.availability.toFixed(2)}%.`
        ],
        interpretation: `Existe un ${metricData.availability.toFixed(2)}% de probabilidad de que el equipo esté disponible para operar cuando producción lo requiera.`
      };
    } else if (metricName.toUpperCase() === "OEE") {
      return {
        metric: "OEE (Overall Equipment Effectiveness)",
        equation: "OEE = Disponibilidad × Rendimiento × Calidad",
        steps: [
          `1. Factor de Disponibilidad: ${metricData.availability.toFixed(2)}% (${(metricData.availability / 100).toFixed(4)}).`,
          `2. Factor de Rendimiento (Performance estándar): 95.0% (0.9500).`,
          `3. Factor de Calidad (Quality estándar sin defectos): 98.0% (0.9800).`,
          `4. OEE = ${(metricData.availability / 100).toFixed(4)} × 0.9500 × 0.9800 × 100 = ${metricData.oee.toFixed(2)}%.`
        ],
        interpretation: `Mide la productividad global del activo considerando pérdidas por paradas de máquina, microparadas de velocidad y piezas defectuosas.`
      };
    }
    return null;
  }

  /**
   * 2-Parameter Weibull Distribution Analysis: Beta (Shape) & Eta (Scale)
   */
  static analyzeWeibull(assetEvents) {
    // Sort events chronologically to extract Time Between Failures (TBF / TTF)
    const sorted = [...assetEvents].sort((a, b) => a.start_time.getTime() - b.start_time.getTime());
    const ttfs = [];

    for (let i = 1; i < sorted.length; i++) {
      const prevEnd = sorted[i - 1].end_time || sorted[i - 1].start_time;
      const currStart = sorted[i].start_time;
      const diffHours = (currStart.getTime() - prevEnd.getTime()) / (1000 * 3600);
      if (diffHours > 0) {
        ttfs.push(diffHours);
      }
    }

    if (ttfs.length < 3) {
      return {
        hasData: false,
        sampleSize: ttfs.length,
        warning: `Muestra insuficiente (${ttfs.length} fallas consecutivas). Se requieren al menos 3 a 5 fallas para ajustar Weibull.`
      };
    }

    // Sort TTFs in ascending order: t_(1) <= t_(2) <= ... <= t_(n)
    ttfs.sort((a, b) => a - b);
    const n = ttfs.length;

    // Bernard median ranks: F(i) = (i - 0.3) / (n + 0.4)
    // Linear coordinates: x_i = ln(t_i), y_i = ln(ln(1 / (1 - F_i)))
    const xs = [];
    const ys = [];
    const points = [];

    for (let i = 0; i < n; i++) {
      const t = ttfs[i];
      const rank = i + 1;
      const f = (rank - 0.3) / (n + 0.4);
      const x = Math.log(t);
      const y = Math.log(Math.log(1 / (1 - f)));
      xs.push(x);
      ys.push(y);
      points.push({ rank, t, f, x, y });
    }

    // Linear fit: y = beta * x - beta * ln(eta)
    // => beta = slope, intercept = -beta * ln(eta) => ln(eta) = -intercept / beta => eta = exp(-intercept / beta)
    const fit = MathUtils.linearFit(xs, ys);
    const beta = fit.m;
    const intercept = fit.b;
    const eta = beta > 0 ? Math.exp(-intercept / beta) : ttfs[Math.floor(n * 0.632)];

    // Theoretical MTTF = eta * Gamma(1 + 1/beta)
    const mttf = beta > 0 ? eta * MathUtils.gamma(1 + 1 / beta) : eta;

    // Physical Interpretation according to the Bathtub Curve
    let interpretation = "";
    let regime = "";
    if (beta < 0.95) {
      regime = "Fallas Tempranas (Mortalidad Infantil)";
      interpretation = "β < 0.95: Tasa de falla decreciente h(t). Compatible con fallas de arranque, defectos de fabricación, montaje incorrecto o componentes nuevos defectuosos. Las tareas de mantenimiento preventivo son ineficaces o perjudiciales.";
    } else if (beta >= 0.95 && beta <= 1.05) {
      regime = "Fallas Aleatorias (Vida Útil Normal)";
      interpretation = "β ≈ 1.0: Tasa de falla constante h(t) = λ. Las fallas ocurren por eventos operacionales impredecibles (golpes de ariete, sobrecargas, cortes de energía). El mantenimiento preventivo sistemático por tiempo NO reduce la probabilidad de falla.";
    } else {
      regime = "Zona de Desgaste (Envejecimiento / Fatiga)";
      interpretation = "β > 1.05: Tasa de falla creciente h(t). Desgaste predecible por fricción, cavitación o fatiga de materiales. Este activo se beneficia DIRECTAMENTE de una política de reemplazo preventivo a intervalos óptimos.";
    }

    return {
      hasData: true,
      sampleSize: n,
      beta,
      eta,
      mttf,
      r2: fit.r2,
      regime,
      interpretation,
      points,
      ttfs
    };
  }

  /**
   * Maintenance Policy Evaluation: Run-to-Failure vs Preventive Maintenance
   */
  static evaluateMaintenancePolicy(weibullResult, costPM = 500, costCM = 3500) {
    if (!weibullResult || !weibullResult.hasData) return null;

    const beta = weibullResult.beta;
    const eta = weibullResult.eta;
    const mttf = weibullResult.mttf;

    // Cost rate of Run-to-Failure: C_rtf = Cost_CM / MTTF
    const costRtfRate = mttf > 0 ? costCM / mttf : 0;

    if (beta <= 1.0) {
      return {
        policyRecommended: "Run to Failure (Operar hasta la Falla)",
        reason: "Como el factor de forma β ≤ 1.0, la probabilidad de falla no aumenta con la edad. Reemplazar el componente preventivamente sólo introduce riesgos de mortalidad infantil sin reducir costos.",
        costRtfRate,
        costOptimalPmRate: costRtfRate,
        optimalIntervalTp: 0,
        costSavingsPct: 0,
        costCurve: []
      };
    }

    // Grid search for optimal age replacement interval Tp:
    // C(tp) = [Cost_PM * R(tp) + Cost_CM * F(tp)] / Integral_0^tp R(t) dt
    const steps = 150;
    const tMin = eta * 0.05;
    const tMax = eta * 2.5;
    let bestTp = tMin;
    let bestRate = Infinity;
    const costCurve = [];

    for (let i = 0; i < steps; i++) {
      const tp = tMin + (i / (steps - 1)) * (tMax - tMin);
      
      // Reliability and CDF at tp
      const z = Math.pow(tp / eta, beta);
      const rTp = Math.exp(-z);
      const fTp = 1 - rTp;

      // Expected cycle cost
      const cycleCost = costPM * rTp + costCM * fTp;

      // Numerical integration of R(t) from 0 to tp (expected cycle duration)
      const subSteps = 60;
      const subXs = [];
      const subYs = [];
      for (let s = 0; s <= subSteps; s++) {
        const t = (s / subSteps) * tp;
        subXs.push(t);
        subYs.push(Math.exp(-Math.pow(t / eta, beta)));
      }
      const cycleDuration = MathUtils.trapezoid(subXs, subYs);

      const rate = cycleDuration > 0 ? cycleCost / cycleDuration : Infinity;
      costCurve.push({ tp, rate, rTp, fTp });

      if (rate < bestRate) {
        bestRate = rate;
        bestTp = tp;
      }
    }

    const savingsPct = costRtfRate > 0 ? ((costRtfRate - bestRate) / costRtfRate) * 100 : 0;

    return {
      policyRecommended: "Reemplazo Preventivo por Edad (Optimal Age Replacement)",
      reason: `Debido al desgaste acelerado (β = ${beta.toFixed(2)}), planificar el cambio preventivo cada ${bestTp.toFixed(0)} horas de operación minimiza el costo total y reduce las paradas catastróficas.`,
      costRtfRate,
      costOptimalPmRate: bestRate,
      optimalIntervalTp: bestTp,
      costSavingsPct: Math.max(0, savingsPct),
      costCurve
    };
  }

  /**
   * Identify Bad Actors (Critical Assets) using Weighted Composite Score
   */
  static identifyBadActors(events, timelines, weights = { freq: 0.3, dt: 0.4, cost: 0.2, chronicity: 0.1 }) {
    const assetStats = {};

    Object.keys(timelines).forEach(assetId => {
      const tl = timelines[assetId];
      const assetEvents = tl.events;
      const failures = assetEvents.filter(e => e.maintenance_type === "CORRECTIVE" || e.maintenance_type === "FAILED");

      const freq = failures.length;
      const dt = tl.downtimeHours;
      const cost = assetEvents.reduce((acc, e) => acc + e.cost, 0);

      // Chronicity: count unique modes vs total failures
      const modes = new Set(failures.map(e => e.failure_mode).filter(Boolean));
      const chronicity = modes.size > 0 ? freq / modes.size : (freq > 0 ? 1 : 0);

      assetStats[assetId] = { freq, dt, cost, chronicity };
    });

    const assets = Object.keys(assetStats);
    if (assets.length === 0) return [];

    const maxFreq = Math.max(...assets.map(a => assetStats[a].freq), 1);
    const maxDt = Math.max(...assets.map(a => assetStats[a].dt), 1);
    const maxCost = Math.max(...assets.map(a => assetStats[a].cost), 1);
    const maxChr = Math.max(...assets.map(a => assetStats[a].chronicity), 1);

    const scores = assets.map(assetId => {
      const s = assetStats[assetId];
      const nFreq = s.freq / maxFreq;
      const nDt = s.dt / maxDt;
      const nCost = s.cost / maxCost;
      const nChr = s.chronicity / maxChr;

      const compositeScore = (
        nFreq * weights.freq +
        nDt * weights.dt +
        nCost * weights.cost +
        nChr * weights.chronicity
      );

      return {
        asset_id: assetId,
        compositeScore,
        failureFrequency: s.freq,
        downtimeHours: s.dt,
        maintenanceCost: s.cost,
        chronicityIndex: s.chronicity
      };
    });

    return scores.sort((a, b) => b.compositeScore - a.compositeScore);
  }

  /**
   * Pareto Analysis (80/20 Rule)
   * dimension: "asset_id" | "failure_mode" | "maintenance_type"
   * metric: "downtime_hours" | "cost" | "event_count"
   */
  static analyzePareto(events, dimension = "asset_id", metric = "downtime_hours") {
    const groups = {};

    events.forEach(e => {
      const key = e[dimension] || "SIN_CLASIFICAR";
      let val = 0;
      if (metric === "downtime_hours") val = e.duration_hours;
      else if (metric === "cost") val = e.cost;
      else if (metric === "event_count") val = 1;

      groups[key] = (groups[key] || 0) + val;
    });

    const sorted = Object.keys(groups)
      .map(k => ({ category: k, value: groups[k] }))
      .sort((a, b) => b.value - a.value);

    const total = sorted.reduce((acc, item) => acc + item.value, 0);
    let cum = 0;

    const items = sorted.map(item => {
      cum += item.value;
      return {
        category: item.category,
        value: item.value,
        percentage: total > 0 ? (item.value / total) * 100 : 0,
        cumulativePercentage: total > 0 ? (cum / total) * 100 : 0
      };
    });

    return {
      dimension,
      metric,
      total,
      items
    };
  }

  /**
   * Detect Chronic Recurring Failures on the same equipment
   */
  static detectChronicFailures(events, windowDays = 30) {
    const grouped = {};
    events.forEach(e => {
      if (!grouped[e.asset_id]) grouped[e.asset_id] = {};
      const mode = e.failure_mode || "SIN_CLASIFICAR";
      if (!grouped[e.asset_id][mode]) grouped[e.asset_id][mode] = [];
      grouped[e.asset_id][mode].push(e);
    });

    const chronicList = [];

    Object.keys(grouped).forEach(assetId => {
      Object.keys(grouped[assetId]).forEach(mode => {
        const modeEvents = grouped[assetId][mode].sort((a, b) => a.start_time.getTime() - b.start_time.getTime());
        if (modeEvents.length >= 2) {
          // Check intervals between consecutive events
          let repeatsInWindow = 0;
          for (let i = 1; i < modeEvents.length; i++) {
            const daysDiff = (modeEvents[i].start_time.getTime() - modeEvents[i - 1].end_time.getTime()) / (1000 * 3600 * 24);
            if (daysDiff <= windowDays) {
              repeatsInWindow++;
            }
          }
          if (repeatsInWindow > 0 || modeEvents.length >= 3) {
            chronicList.push({
              asset_id: assetId,
              failure_mode: mode,
              totalOccurrences: modeEvents.length,
              repeatsInWindow,
              totalDowntime: modeEvents.reduce((acc, e) => acc + e.duration_hours, 0),
              totalCost: modeEvents.reduce((acc, e) => acc + e.cost, 0),
              events: modeEvents
            });
          }
        }
      });
    });

    return chronicList.sort((a, b) => b.totalOccurrences - a.totalOccurrences);
  }
}
