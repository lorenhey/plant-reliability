/**
 * plant-reliability - Motor de Ingeniería de Confiabilidad (cliente local)
 * Implementación en JavaScript puro de auditoría de calidad de datos, líneas de tiempo,
 * métricas ISO 14224 / SMRP (MTBF, MTTR, Disponibilidad, OEE), Weibull (2 parámetros),
 * optimización de políticas de mantenimiento, Bad Actors, Pareto y fallas crónicas.
 */

class MathUtils {
  // Aproximación de Lanczos para la función Gamma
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

  // Regresión lineal por mínimos cuadrados: y = m*x + b
  static linearFit(xs, ys) {
    const n = xs.length;
    if (n < 2) return { m: 1, b: 0, r2: 0 };
    let sumX = 0, sumY = 0, sumXY = 0, sumX2 = 0;
    for (let i = 0; i < n; i++) {
      sumX += xs[i];
      sumY += ys[i];
      sumXY += xs[i] * ys[i];
      sumX2 += xs[i] * xs[i];
    }
    const denom = n * sumX2 - sumX * sumX;
    if (Math.abs(denom) < 1e-12) return { m: 1, b: 0, r2: 0 };

    const m = (n * sumXY - sumX * sumY) / denom;
    const b = (sumY - m * sumX) / n;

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

  // Integración numérica por regla del trapecio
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
   * Normaliza registros crudos preservando flags de integridad (duraciones negativas o faltantes).
   */
  static processRawEvents(rawList) {
    return rawList.map((row, idx) => {
      const rawStart = row.failure_start ? String(row.failure_start).trim() : "";
      const rawEnd = row.failure_end ? String(row.failure_end).trim() : "";
      const start = rawStart ? new Date(rawStart.replace(" ", "T")) : null;
      const end = rawEnd ? new Date(rawEnd.replace(" ", "T")) : null;

      const validStart = start && !isNaN(start.getTime()) ? start : null;
      const validEnd = end && !isNaN(end.getTime()) ? end : null;

      let rawDurationHours = null;
      let durationHours = 0;
      let hasNegativeDuration = false;

      if (validStart && validEnd) {
        rawDurationHours = (validEnd.getTime() - validStart.getTime()) / (1000 * 3600);
        if (rawDurationHours < 0) {
          hasNegativeDuration = true;
          durationHours = 0;
        } else {
          durationHours = rawDurationHours;
        }
      }

      const rawMode = row.failure_mode !== null && row.failure_mode !== undefined
        ? String(row.failure_mode).trim()
        : "";

      return {
        id: row.work_order || `EV-${idx + 1}`,
        asset_id: row.equipment ? String(row.equipment).trim() : "UNKNOWN",
        start_time: validStart,
        end_time: validEnd,
        raw_duration_hours: rawDurationHours,
        duration_hours: durationHours,
        has_negative_duration: hasNegativeDuration,
        maintenance_type: row.maintenance_type ? String(row.maintenance_type).trim().toUpperCase() : "CORRECTIVE",
        failure_mode: rawMode || "SIN_CLASIFICAR",
        cost: Number(row.cost) || 0,
        work_order: row.work_order ? String(row.work_order).trim() : `WO-${idx + 1}`
      };
    });
  }

  /**
   * Evalúa la calidad de datos antes de confiar en las métricas.
   */
  static checkDataQuality(events) {
    let missingStartDates = 0;
    let missingEndDates = 0;
    let negativeDurations = 0;
    let zeroDurations = 0;
    let unclassifiedModes = 0;
    let missingAssetIds = 0;
    let totalCost = 0;
    const issues = [];

    events.forEach(e => {
      if (!e.start_time) missingStartDates++;
      if (!e.end_time) missingEndDates++;
      if (e.has_negative_duration) negativeDurations++;
      else if (e.start_time && e.end_time && e.duration_hours === 0) zeroDurations++;
      if (!e.failure_mode || e.failure_mode === "SIN_CLASIFICAR" || e.failure_mode === "UNKNOWN") unclassifiedModes++;
      if (!e.asset_id || e.asset_id === "UNKNOWN") missingAssetIds++;
      totalCost += e.cost;
    });

    if (negativeDurations > 0) {
      issues.push({
        severity: "ERROR",
        description: `${negativeDurations} registro(s) con fecha de fin anterior al inicio (duración negativa). Excluidos del cálculo de MTTR.`,
        remediation: "Verificá el orden de failure_start y failure_end en las órdenes afectadas."
      });
    }
    if (missingStartDates > 0) {
      issues.push({
        severity: "ERROR",
        description: `${missingStartDates} registro(s) sin fecha de inicio válida.`,
        remediation: "Completá failure_start con formato ISO (YYYY-MM-DD HH:MM:SS)."
      });
    }
    if (missingEndDates > 0) {
      issues.push({
        severity: "WARNING",
        description: `${missingEndDates} registro(s) sin fecha de fin de reparación. Excluidos de MTTR.`,
        remediation: "Registrá la puesta en servicio (failure_end) para calcular MTTR sin sesgo."
      });
    }
    if (unclassifiedModes > 0) {
      issues.push({
        severity: "WARNING",
        description: `${unclassifiedModes} evento(s) sin modo de falla clasificado (vacío o UNKNOWN).`,
        remediation: "Asigná códigos de modo de falla según taxonomía ISO 14224."
      });
    }
    if (missingAssetIds > 0) {
      issues.push({
        severity: "ERROR",
        description: `${missingAssetIds} registro(s) sin identificador de activo.`,
        remediation: "Completá la columna equipment/activo antes de analizar por equipo."
      });
    }

    const validRecords = events.length - missingStartDates - missingAssetIds;
    const timestampCompleteness = events.length > 0 ? ((events.length - missingStartDates) / events.length) * 100 : 0;
    const modeCompleteness = events.length > 0 ? ((events.length - unclassifiedModes) / events.length) * 100 : 0;

    return {
      totalRecords: events.length,
      validRecords: Math.max(0, validRecords),
      missingStartDates,
      missingEndDates,
      negativeDurations,
      zeroOrNegativeDurations: negativeDurations + zeroDurations,
      unclassifiedModes,
      missingAssetIds,
      timestampCompleteness,
      modeCompleteness,
      totalCost,
      issues,
      isClean: issues.filter(i => i.severity === "ERROR").length === 0 && missingEndDates === 0
    };
  }

  /**
   * Reconstruye la línea de tiempo por activo sobre la ventana calendario común del dataset.
   */
  static reconstructTimelines(events, customWindowHours = null) {
    const timelines = {};
    const validDates = events.flatMap(e => [e.start_time, e.end_time].filter(d => d && !isNaN(d.getTime())));
    if (validDates.length === 0) return timelines;

    const minDate = new Date(Math.min(...validDates.map(d => d.getTime())));
    const maxDate = new Date(Math.max(...validDates.map(d => d.getTime())));
    const totalWindowHours = customWindowHours || Math.max(1, (maxDate.getTime() - minDate.getTime()) / (1000 * 3600));

    const byAsset = {};
    events.forEach(e => {
      if (!byAsset[e.asset_id]) byAsset[e.asset_id] = [];
      byAsset[e.asset_id].push(e);
    });

    Object.keys(byAsset).sort().forEach(assetId => {
      const assetEvents = byAsset[assetId];
      // Solo duraciones válidas no negativas contribuyen al downtime; negativas se auditan como excluidas
      const downtimeHours = assetEvents.reduce((acc, e) => acc + (e.has_negative_duration ? 0 : e.duration_hours), 0);
      const uptimeHours = Math.max(0, totalWindowHours - downtimeHours);

      timelines[assetId] = {
        asset_id: assetId,
        windowStart: minDate,
        windowEnd: maxDate,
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
   * Calcula métricas ISO 14224 / SMRP para un activo.
   * No fabrica Performance ni Quality para OEE si no fueron provistos por el usuario.
   */
  static calculateMetrics(timeline, assetEvents, oeeInputs = null) {
    const uptime = timeline.uptimeHours;
    const downtime = timeline.downtimeHours;
    const totalTime = uptime + downtime;

    const failures = assetEvents.filter(e => e.maintenance_type === "CORRECTIVE" || e.maintenance_type === "FAILED");
    const numFailures = failures.length;

    const validRepairs = failures.filter(e => e.end_time && !e.has_negative_duration && e.duration_hours > 0);
    const excludedRepairs = failures.filter(e => !e.end_time || e.has_negative_duration || e.duration_hours <= 0);
    const numValidRepairs = validRepairs.length;
    const totalRepairHours = validRepairs.reduce((acc, e) => acc + e.duration_hours, 0);

    const availability = totalTime > 0 ? (uptime / totalTime) * 100 : null;
    const mtbf = (uptime > 0 && numFailures > 0) ? (uptime / numFailures) : null;
    const mttr = numValidRepairs > 0 ? (totalRepairHours / numValidRepairs) : null;
    const failureRate = (mtbf !== null && mtbf > 0) ? (1 / mtbf) : null;

    let performance = null;
    let quality = null;
    let oee = null;
    let oeeStatus = "availability_only";

    if (oeeInputs && typeof oeeInputs.performance === "number" && typeof oeeInputs.quality === "number") {
      performance = oeeInputs.performance;
      quality = oeeInputs.quality;
      if (availability !== null) {
        oee = (availability / 100) * performance * quality * 100;
        oeeStatus = "complete";
      }
    }

    return {
      asset_id: timeline.asset_id,
      availability,
      mtbf,
      mttr,
      failureRate,
      oee,
      oeeStatus,
      performance,
      quality,
      uptime,
      downtime,
      totalTime,
      numFailures,
      numValidRepairs,
      excludedRepairsCount: excludedRepairs.length,
      excludedWorkOrders: excludedRepairs.map(e => e.work_order),
      includedWorkOrders: failures.map(e => e.work_order),
      totalRepairHours,
      totalCost: assetEvents.reduce((acc, e) => acc + e.cost, 0)
    };
  }

  /**
   * Desglose auditable paso a paso ("Modo Explicación") para cualquier métrica.
   */
  static explainMetric(metricName, metricData, timeline) {
    const key = String(metricName || "").toUpperCase();
    const wStart = timeline.windowStart ? timeline.windowStart.toISOString().slice(0, 10) : "N/D";
    const wEnd = timeline.windowEnd ? timeline.windowEnd.toISOString().slice(0, 10) : "N/D";
    const sampleWOs = metricData.includedWorkOrders.slice(0, 8).join(", ") +
      (metricData.includedWorkOrders.length > 8 ? ` (+${metricData.includedWorkOrders.length - 8} más)` : "");

    if (key === "MTBF") {
      const steps = [
        `Período calendario analizado: ${wStart} a ${wEnd} (${timeline.totalWindowHours.toFixed(1)} h).`,
        `Tiempo acumulado fuera de servicio (Downtime válido): ${metricData.downtime.toFixed(1)} h.`,
        `Tiempo neto de operación estimado (Uptime): ${timeline.totalWindowHours.toFixed(1)} − ${metricData.downtime.toFixed(1)} = ${metricData.uptime.toFixed(1)} h.`,
        `Eventos correctivos contabilizados como fallas (N): ${metricData.numFailures}.`,
        metricData.mtbf !== null
          ? `Resultado: ${metricData.uptime.toFixed(1)} h / ${metricData.numFailures} = ${metricData.mtbf.toFixed(2)} h (λ = ${metricData.failureRate.toExponential(3)} fallas/h).`
          : "Resultado: N/D (sin fallas registradas o sin tiempo operativo positivo)."
      ];
      return {
        metric: `MTBF — ${metricData.asset_id}`,
        definition: "Tiempo medio de operación entre fallas reparables (ISO 14224).",
        equation: "MTBF = Uptime / N_fallas",
        steps,
        exclusions: metricData.excludedRepairsCount > 0
          ? `${metricData.excludedRepairsCount} evento(s) con fin faltante o duración negativa (${metricData.excludedWorkOrders.join(", ")}) siguen contando como falla en N pero no aportan duración inválida al downtime.`
          : "Sin exclusiones de eventos correctivos en esta ventana.",
        records: sampleWOs || "Ninguna orden registrada.",
        interpretation: metricData.mtbf !== null
          ? `Con base en el historial calendario disponible, el activo acumula un promedio de ${metricData.mtbf.toFixed(1)} h entre paradas correctivas. Supuesto: operación continua fuera de los intervalos de parada registrados (si el equipo trabaja por turnos, el MTBF operativo real será proporcionalmente menor).`
          : "No hay suficientes fallas o tiempo operativo positivo para estimar el MTBF."
      };
    }

    if (key === "MTTR") {
      const steps = [
        `Órdenes correctivas del activo: ${metricData.numFailures}.`,
        `Reparaciones con inicio y fin válidos (duración > 0): ${metricData.numValidRepairs}.`,
        `Excluidas por fecha faltante o duración ≤ 0: ${metricData.excludedRepairsCount}.`,
        `Suma de horas efectivas de reparación: ${metricData.totalRepairHours.toFixed(2)} h.`,
        metricData.mttr !== null
          ? `Resultado: ${metricData.totalRepairHours.toFixed(2)} h / ${metricData.numValidRepairs} = ${metricData.mttr.toFixed(2)} h.`
          : "Resultado: N/D (no existen reparaciones con duración válida)."
      ];
      return {
        metric: `MTTR — ${metricData.asset_id}`,
        definition: "Tiempo medio requerido para restituir el activo fallado al estado operativo.",
        equation: "MTTR = Σ t_reparación / N_reparaciones_válidas",
        steps,
        exclusions: metricData.excludedRepairsCount > 0
          ? `Excluidas del denominador y numerador: ${metricData.excludedWorkOrders.join(", ")}.`
          : "Todas las órdenes correctivas tienen duración válida y fueron incluidas.",
        records: sampleWOs || "Ninguna orden registrada.",
        interpretation: metricData.mttr !== null
          ? `Cada intervención correctiva válida demoró en promedio ${metricData.mttr.toFixed(2)} h desde el inicio de falla hasta la devolución a servicio.`
          : "No puede calcularse el MTTR porque no hay registros con fecha de devolución a servicio válida."
      };
    }

    if (key === "AVAILABILITY") {
      const steps = [
        `Período calendario: ${wStart} a ${wEnd}.`,
        `Tiempo operativo estimado (Uptime): ${metricData.uptime.toFixed(1)} h.`,
        `Tiempo fuera de servicio válido (Downtime): ${metricData.downtime.toFixed(1)} h.`,
        `Tiempo base total (Uptime + Downtime): ${metricData.totalTime.toFixed(1)} h.`,
        metricData.availability !== null
          ? `Resultado: (${metricData.uptime.toFixed(1)} / ${metricData.totalTime.toFixed(1)}) × 100 = ${metricData.availability.toFixed(2)}%.`
          : "Resultado: N/D (tiempo base igual a cero)."
      ];
      return {
        metric: `Disponibilidad (A) — ${metricData.asset_id}`,
        definition: "Fracción del tiempo base en la que el activo permanece disponible para operar.",
        equation: "A = [ Uptime / (Uptime + Downtime) ] × 100%",
        steps,
        exclusions: metricData.excludedRepairsCount > 0
          ? `Las duraciones negativas o nulas (${metricData.excludedWorkOrders.join(", ")}) no se sumaron al downtime; revisá la pestaña de Datos para corregir los timestamps.`
          : "No se excluyeron paradas programadas porque el dataset no incluye paradas planificadas.",
        records: sampleWOs || "Ninguna orden registrada.",
        interpretation: metricData.availability !== null
          ? `El activo registró una disponibilidad basada en paradas de ${metricData.availability.toFixed(2)}% sobre el período calendario analizado.`
          : "No es posible calcular disponibilidad sin un horizonte de tiempo positivo."
      };
    }

    if (key === "OEE") {
      if (metricData.oeeStatus !== "complete") {
        return {
          metric: `OEE — ${metricData.asset_id}`,
          definition: "Efectividad global del equipo (Overall Equipment Effectiveness).",
          equation: "OEE = Disponibilidad × Rendimiento × Calidad",
          steps: [
            `Disponibilidad calculada a partir de registros de mantenimiento: ${metricData.availability !== null ? metricData.availability.toFixed(2) + "%" : "N/D"}.`,
            "Rendimiento (Performance): NO INFORMADO en el dataset de mantenimiento.",
            "Calidad (Quality): NO INFORMADO en el dataset de mantenimiento.",
            "Por integridad de cálculo, no se fabrican valores nominales por defecto. Solo el factor de Disponibilidad es calculable hasta ingresar P y Q."
          ],
          exclusions: "Sin datos de producción (velocidad real vs. nominal y tasa de piezas conformes).",
          records: "Ingresá Rendimiento (%) y Calidad (%) en los controles opcionales de la ficha si disponés de datos reales de producción.",
          interpretation: "Cuando únicamente existen registros de mantenimiento, reportar un OEE completo inventando P y Q distorsiona el diagnóstico. Usá Disponibilidad o cargá los factores medidos en planta."
        };
      }
      return {
        metric: `OEE — ${metricData.asset_id}`,
        definition: "Efectividad global del equipo combinando disponibilidad medida y factores de producción provistos por el usuario.",
        equation: "OEE = Disponibilidad × Rendimiento × Calidad",
        steps: [
          `Disponibilidad (A, medida de registros): ${metricData.availability.toFixed(2)}% (${(metricData.availability / 100).toFixed(4)}).`,
          `Rendimiento (P, ingresado por el usuario): ${(metricData.performance * 100).toFixed(1)}% (${metricData.performance.toFixed(4)}).`,
          `Calidad (Q, ingresada por el usuario): ${(metricData.quality * 100).toFixed(1)}% (${metricData.quality.toFixed(4)}).`,
          `Resultado: ${(metricData.availability / 100).toFixed(4)} × ${metricData.performance.toFixed(4)} × ${metricData.quality.toFixed(4)} × 100 = ${metricData.oee.toFixed(2)}%.`
        ],
        exclusions: "Rendimiento y Calidad provienen de parámetros manuales, no de registros de producción importados.",
        records: sampleWOs || "Ninguna orden registrada.",
        interpretation: `Con los factores P y Q informados, el OEE resultante es ${metricData.oee.toFixed(2)}%.`
      };
    }

    return null;
  }

  /**
   * Ajuste de distribución de Weibull de 2 parámetros mediante rangos medianos de Bernard.
   */
  static analyzeWeibull(assetEvents) {
    const validEvents = assetEvents.filter(e => e.start_time && !isNaN(e.start_time.getTime()));
    const sorted = [...validEvents].sort((a, b) => a.start_time.getTime() - b.start_time.getTime());
    const ttfs = [];

    for (let i = 1; i < sorted.length; i++) {
      const prevEnd = (!sorted[i - 1].has_negative_duration && sorted[i - 1].end_time)
        ? sorted[i - 1].end_time
        : sorted[i - 1].start_time;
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
        warning: `Muestra insuficiente (${ttfs.length} intervalos positivos entre fallas). El ajuste Weibull no es estadísticamente confiable con menos de 3 eventos (se recomiendan al menos 10 para inferencia sólida).`
      };
    }

    ttfs.sort((a, b) => a - b);
    const n = ttfs.length;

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

    const fit = MathUtils.linearFit(xs, ys);
    const beta = fit.m;
    const intercept = fit.b;
    const eta = beta > 0 ? Math.exp(-intercept / beta) : ttfs[Math.floor(n * 0.632)];
    const mttf = beta > 0 ? eta * MathUtils.gamma(1 + 1 / beta) : eta;

    const warnings = [];
    if (n < 10) {
      warnings.push(`Tamaño de muestra reducido (n = ${n}). La incertidumbre en β y η es alta; interpretá los resultados con cautela.`);
    }
    if (fit.r2 < 0.85) {
      warnings.push(`Ajuste lineal moderado o bajo (R² = ${fit.r2.toFixed(3)}). Es posible que coexistan múltiples modos de falla mezclados en el mismo activo.`);
    }

    let interpretation = "";
    let regime = "";
    if (beta < 0.95) {
      regime = "Tasa decreciente (β < 0,95)";
      interpretation = "Compatible con comportamiento de mortalidad infantil o fallas tempranas (defectos de montaje, puesta en marcha o reparaciones defectuosas). El reemplazo preventivo a intervalo fijo no reduce la tasa de falla.";
    } else if (beta >= 0.95 && beta <= 1.05) {
      regime = "Tasa aproximadamente constante (β ≈ 1)";
      interpretation = "Compatible con fallas aleatorias (tasa de riesgo constante). La edad operativa no explica la ocurrencia de falla; conviene priorizar monitoreo de condición o análisis de causas externas antes que reemplazos por horas.";
    } else {
      regime = "Tasa creciente (β > 1,05)";
      interpretation = "Compatible con comportamiento de desgaste, fatiga o envejecimiento progresivo. En esta región una política de reemplazo preventivo por edad puede reducir el costo esperado si el costo correctivo supera suficientemente al preventivo.";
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
      warnings,
      points,
      ttfs
    };
  }

  /**
   * Evalúa Run-to-Failure frente a reemplazo preventivo por edad (Age Replacement Policy).
   */
  static evaluateMaintenancePolicy(weibullResult, costPM = 500, costCM = 3500) {
    if (!weibullResult || !weibullResult.hasData) return null;

    const beta = weibullResult.beta;
    const eta = weibullResult.eta;
    const mttf = weibullResult.mttf;
    const costRtfRate = mttf > 0 ? costCM / mttf : 0;

    if (beta <= 1.0) {
      return {
        policyRecommended: "Operar hasta la falla (Run-to-Failure) o monitoreo de condición",
        reason: `Con β = ${beta.toFixed(3)} ≤ 1,0 la tasa de falla no crece con la edad operativa. Reemplazar preventivamente por horas no reduce el costo esperado.`,
        costRtfRate,
        costOptimalPmRate: costRtfRate,
        optimalIntervalTp: 0,
        costSavingsPct: 0,
        costCurve: []
      };
    }

    if (costPM >= costCM) {
      return {
        policyRecommended: "Operar hasta la falla (Run-to-Failure)",
        reason: `El costo preventivo (${costPM}) es igual o superior al costo correctivo (${costCM}). Económicamente no existe un intervalo preventivo que reduzca el costo horario esperado.`,
        costRtfRate,
        costOptimalPmRate: costRtfRate,
        optimalIntervalTp: 0,
        costSavingsPct: 0,
        costCurve: []
      };
    }

    const steps = 150;
    const tMin = eta * 0.05;
    const tMax = eta * 2.5;
    let bestTp = tMin;
    let bestRate = Infinity;
    const costCurve = [];

    for (let i = 0; i < steps; i++) {
      const tp = tMin + (i / (steps - 1)) * (tMax - tMin);
      const z = Math.pow(tp / eta, beta);
      const rTp = Math.exp(-z);
      const fTp = 1 - rTp;
      const cycleCost = costPM * rTp + costCM * fTp;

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

    if (savingsPct <= 0.1) {
      return {
        policyRecommended: "Operar hasta la falla (sin ahorro neto significativo)",
        reason: `Para β = ${beta.toFixed(2)} y la relación de costos C_CM / C_PM = ${(costCM / costPM).toFixed(2)}, el reemplazo preventivo por edad no mejora de forma relevante el costo horario respecto a operar hasta la falla.`,
        costRtfRate,
        costOptimalPmRate: bestRate,
        optimalIntervalTp: bestTp,
        costSavingsPct: Math.max(0, savingsPct),
        costCurve
      };
    }

    return {
      policyRecommended: "Reemplazo preventivo por edad (Age Replacement)",
      reason: `Con β = ${beta.toFixed(2)} y relación C_CM / C_PM = ${(costCM / costPM).toFixed(2)}, reemplazar preventivamente cerca de ${bestTp.toFixed(0)} h minimiza el costo esperado por hora de operación (bajo supuesto de renovación completa del componente).`,
      costRtfRate,
      costOptimalPmRate: bestRate,
      optimalIntervalTp: bestTp,
      costSavingsPct: Math.max(0, savingsPct),
      costCurve
    };
  }

  /**
   * Ranking de activos críticos (Bad Actors) con pesos configurables.
   */
  static identifyBadActors(events, timelines, weights = { freq: 0.3, dt: 0.4, cost: 0.2, chronicity: 0.1 }) {
    const assetStats = {};
    const totalFailuresAll = events.filter(e => e.maintenance_type === "CORRECTIVE" || e.maintenance_type === "FAILED").length;
    const totalDowntimeAll = Object.values(timelines).reduce((acc, tl) => acc + tl.downtimeHours, 0);

    Object.keys(timelines).forEach(assetId => {
      const tl = timelines[assetId];
      const assetEvents = tl.events;
      const failures = assetEvents.filter(e => e.maintenance_type === "CORRECTIVE" || e.maintenance_type === "FAILED");

      const freq = failures.length;
      const dt = tl.downtimeHours;
      const cost = assetEvents.reduce((acc, e) => acc + e.cost, 0);
      const modes = new Set(failures.map(e => e.failure_mode).filter(Boolean));
      const chronicity = modes.size > 0 ? freq / modes.size : (freq > 0 ? 1 : 0);

      assetStats[assetId] = { freq, dt, cost, chronicity };
    });

    const assets = Object.keys(assetStats);
    if (assets.length === 0) return [];

    const wSum = (weights.freq + weights.dt + weights.cost + weights.chronicity) || 1;
    const maxFreq = Math.max(...assets.map(a => assetStats[a].freq), 1);
    const maxDt = Math.max(...assets.map(a => assetStats[a].dt), 1);
    const maxCost = Math.max(...assets.map(a => assetStats[a].cost), 1);
    const maxChr = Math.max(...assets.map(a => assetStats[a].chronicity), 1);

    const scores = assets.map(assetId => {
      const s = assetStats[assetId];
      const compositeScore = (
        (s.freq / maxFreq) * weights.freq +
        (s.dt / maxDt) * weights.dt +
        (s.cost / maxCost) * weights.cost +
        (s.chronicity / maxChr) * weights.chronicity
      ) / wSum;

      return {
        asset_id: assetId,
        compositeScore,
        failureFrequency: s.freq,
        failureSharePct: totalFailuresAll > 0 ? (s.freq / totalFailuresAll) * 100 : 0,
        downtimeHours: s.dt,
        downtimeSharePct: totalDowntimeAll > 0 ? (s.dt / totalDowntimeAll) * 100 : 0,
        maintenanceCost: s.cost,
        chronicityIndex: s.chronicity
      };
    });

    return scores.sort((a, b) => b.compositeScore - a.compositeScore);
  }

  /**
   * Análisis de Pareto 80/20.
   */
  static analyzePareto(events, dimension = "asset_id", metric = "downtime_hours") {
    const groups = {};

    events.forEach(e => {
      const key = e[dimension] || "SIN_CLASIFICAR";
      let val = 0;
      if (metric === "downtime_hours") val = e.has_negative_duration ? 0 : e.duration_hours;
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

    return { dimension, metric, total, items };
  }

  /**
   * Detección de patrones de recurrencia y fallas crónicas por activo y modo de falla.
   */
  static detectChronicFailures(events, windowDays = 30) {
    const grouped = {};
    events.forEach(e => {
      if (!e.start_time) return;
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
          let repeatsInWindow = 0;
          let minIntervalDays = Infinity;
          for (let i = 1; i < modeEvents.length; i++) {
            const prevRef = (!modeEvents[i - 1].has_negative_duration && modeEvents[i - 1].end_time)
              ? modeEvents[i - 1].end_time
              : modeEvents[i - 1].start_time;
            const daysDiff = (modeEvents[i].start_time.getTime() - prevRef.getTime()) / (1000 * 3600 * 24);
            if (daysDiff >= 0 && daysDiff < minIntervalDays) {
              minIntervalDays = daysDiff;
            }
            if (daysDiff >= 0 && daysDiff <= windowDays) {
              repeatsInWindow++;
            }
          }
          if (repeatsInWindow > 0 || modeEvents.length >= 3) {
            chronicList.push({
              asset_id: assetId,
              failure_mode: mode,
              totalOccurrences: modeEvents.length,
              repeatsInWindow,
              minIntervalDays: isFinite(minIntervalDays) ? minIntervalDays : null,
              totalDowntime: modeEvents.reduce((acc, e) => acc + (e.has_negative_duration ? 0 : e.duration_hours), 0),
              totalCost: modeEvents.reduce((acc, e) => acc + e.cost, 0),
              events: modeEvents
            });
          }
        }
      });
    });

    return chronicList.sort((a, b) => b.repeatsInWindow - a.repeatsInWindow || b.totalOccurrences - a.totalOccurrences);
  }
}
