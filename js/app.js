/**
 * plant-reliability - Web Application Controller
 * Handles UI interactions, reactive metrics recalculation, Weibull fitting,
 * policy optimization, Explain Mode drawer, and CLI terminal emulator.
 */

// Application State
const appState = {
  rawEvents: DEMO_MAINTENANCE_EVENTS,
  events: [],
  timelines: {},
  metrics: {},
  selectedAsset: "P-101",
  weibull: null,
  policy: null,
  badActors: [],
  badActorWeights: { freq: 0.3, dt: 0.4, cost: 0.2, chronicity: 0.1 },
  paretoDim: "asset_id",
  paretoMetric: "downtime_hours",
  chronicWindowDays: 30
};

// Initialize Application
document.addEventListener("DOMContentLoaded", () => {
  initReliabilityApp();
});

function initReliabilityApp() {
  processDataset(appState.rawEvents);
  setupNavigation();
  setupEventListeners();
  setupCliTerminal();
  window.addEventListener("resize", debounce(() => renderActiveCharts(), 200));
}

function processDataset(rawList) {
  appState.events = ReliabilityEngine.processRawEvents(rawList);
  appState.timelines = ReliabilityEngine.reconstructTimelines(appState.events);

  // Calculate metrics for all assets
  appState.metrics = {};
  Object.keys(appState.timelines).forEach(assetId => {
    const tl = appState.timelines[assetId];
    appState.metrics[assetId] = ReliabilityEngine.calculateMetrics(tl, tl.events);
  });

  // Calculate Bad Actors
  appState.badActors = ReliabilityEngine.identifyBadActors(
    appState.events,
    appState.timelines,
    appState.badActorWeights
  );

  // Set selected asset if not existing
  const assets = Object.keys(appState.timelines);
  if (!assets.includes(appState.selectedAsset) && assets.length > 0) {
    appState.selectedAsset = assets[0];
  }

  // Populate UI dropdowns and tables
  populateAssetSelectors();
  updateAssetView(appState.selectedAsset);
  updateBadActorsTable();
  updateParetoView();
  updateChronicTable();
  populateDataEditorTable();
  updateQualityCard();
}

function populateAssetSelectors() {
  const selectors = document.querySelectorAll(".asset-select");
  selectors.forEach(sel => {
    sel.innerHTML = "";
    Object.keys(appState.timelines).forEach(assetId => {
      const opt = document.createElement("option");
      opt.value = assetId;
      const meta = EQUIPMENT_CATALOG[assetId];
      opt.textContent = meta ? `${assetId} - ${meta.name}` : assetId;
      if (assetId === appState.selectedAsset) opt.selected = true;
      sel.appendChild(opt);
    });
  });
}

function updateAssetView(assetId) {
  appState.selectedAsset = assetId;
  const m = appState.metrics[assetId];
  const tl = appState.timelines[assetId];
  if (!m || !tl) return;

  const meta = EQUIPMENT_CATALOG[assetId] || { name: assetId, type: "Equipo Industrial", area: "Planta", pm_cost: 500, cm_cost: 3500 };

  // Asset Info Header
  setElemText("activeAssetTag", assetId);
  setElemText("activeAssetName", meta.name);
  setElemText("activeAssetType", `${meta.type} | Área: ${meta.area}`);

  // KPI Metrics
  setElemText("kpiMtbf", `${ChartRenderer.fmt(m.mtbf, 1)} h`);
  setElemText("kpiMttr", `${ChartRenderer.fmt(m.mttr, 1)} h`);
  setElemText("kpiAvailability", `${m.availability.toFixed(2)}%`);
  setElemText("kpiOee", `${m.oee.toFixed(2)}%`);
  setElemText("kpiFailures", `${m.numFailures}`);
  setElemText("kpiTotalDowntime", `${ChartRenderer.fmt(m.downtime, 1)} h`);
  setElemText("kpiTotalCost", `$${ChartRenderer.fmt(m.totalCost, 0)}`);

  // Availability badge
  const aBadge = document.getElementById("badgeAvailability");
  if (aBadge) {
    if (m.availability >= 95.0) {
      aBadge.className = "compliance-badge pass";
      aBadge.textContent = "Excelente (≥ 95%)";
    } else if (m.availability >= 90.0) {
      aBadge.className = "compliance-badge pass";
      aBadge.textContent = "Aceptable (≥ 90%)";
    } else {
      aBadge.className = "compliance-badge fail";
      aBadge.textContent = "Crítico (< 90%)";
    }
  }

  // Weibull Analysis for this asset
  appState.weibull = ReliabilityEngine.analyzeWeibull(tl.events);
  updateWeibullDOM(appState.weibull);

  // Maintenance Policy Evaluation
  const pmCost = Number(document.getElementById("inputCostPm")?.value) || meta.pm_cost;
  const cmCost = Number(document.getElementById("inputCostCm")?.value) || meta.cm_cost;
  appState.policy = ReliabilityEngine.evaluateMaintenancePolicy(appState.weibull, pmCost, cmCost);
  updatePolicyDOM(appState.policy);

  // Render asset specific charts
  renderActiveCharts();
}

function updateWeibullDOM(w) {
  if (!w || !w.hasData) {
    setElemText("weibullBetaVal", "-");
    setElemText("weibullEtaVal", "-");
    setElemText("weibullMttfVal", "-");
    setElemText("weibullR2Val", "-");
    setElemText("weibullRegimeTitle", "Sin datos suficientes");
    setElemText("weibullInterpretationText", w?.warning || "Se requieren más órdenes de trabajo para ajustar la distribución.");
    return;
  }

  setElemText("weibullBetaVal", w.beta.toFixed(3));
  setElemText("weibullEtaVal", `${ChartRenderer.fmt(w.eta, 0)} h`);
  setElemText("weibullMttfVal", `${ChartRenderer.fmt(w.mttf, 0)} h`);
  setElemText("weibullR2Val", w.r2.toFixed(3));
  setElemText("weibullRegimeTitle", w.regime);
  setElemText("weibullInterpretationText", w.interpretation);

  // Regime badge styling
  const badge = document.getElementById("badgeWeibullRegime");
  if (badge) {
    if (w.beta > 1.05) {
      badge.className = "compliance-badge pass";
      badge.textContent = "Desgaste / Envejecimiento (β > 1)";
    } else if (w.beta < 0.95) {
      badge.className = "compliance-badge fail";
      badge.textContent = "Mortalidad Infantil (β < 1)";
    } else {
      badge.className = "compliance-badge pass";
      badge.textContent = "Fallas Aleatorias (β ≈ 1)";
    }
  }
}

function updatePolicyDOM(p) {
  if (!p) return;

  setElemText("policyRecommendationTitle", p.policyRecommended);
  setElemText("policyRecommendationReason", p.reason);
  setElemText("policyRtfCost", `${ChartRenderer.fmt(p.costRtfRate, 2)} $/h`);
  setElemText("policyOptimalCost", `${ChartRenderer.fmt(p.costOptimalPmRate, 2)} $/h`);
  setElemText("policyOptimalTp", p.optimalIntervalTp > 0 ? `${ChartRenderer.fmt(p.optimalIntervalTp, 0)} horas` : "No aplica");
  setElemText("policySavingsPct", p.costSavingsPct > 0 ? `-${p.costSavingsPct.toFixed(1)}%` : "0.0%");

  const savingsBadge = document.getElementById("badgePolicySavings");
  if (savingsBadge) {
    if (p.costSavingsPct > 0) {
      savingsBadge.className = "compliance-badge pass";
      savingsBadge.textContent = `Ahorro ${p.costSavingsPct.toFixed(1)}%`;
    } else {
      savingsBadge.className = "compliance-badge fail";
      savingsBadge.textContent = "Sin Ahorro PM";
    }
  }
}

function updateBadActorsTable() {
  const tbody = document.getElementById("badActorsTableBody");
  if (!tbody) return;

  tbody.innerHTML = "";
  appState.badActors.forEach((ba, idx) => {
    const tr = document.createElement("tr");
    const meta = EQUIPMENT_CATALOG[ba.asset_id] || { name: ba.asset_id, area: "-" };
    const rankClass = idx === 0 ? "rank-1" : (idx < 3 ? "rank-top" : "");

    tr.innerHTML = `
      <td><span class="rank-badge ${rankClass}">#${idx + 1}</span></td>
      <td><strong>${ba.asset_id}</strong></td>
      <td>${meta.name} <span class="dim">(${meta.area})</span></td>
      <td class="num"><strong>${(ba.compositeScore * 100).toFixed(1)}</strong></td>
      <td class="num">${ba.failureFrequency}</td>
      <td class="num">${ChartRenderer.fmt(ba.downtimeHours, 1)} h</td>
      <td class="num">$${ChartRenderer.fmt(ba.maintenanceCost, 0)}</td>
      <td class="num">${ba.chronicityIndex.toFixed(2)}</td>
      <td>
        <button class="btn-action-view" data-asset="${ba.asset_id}">
          <i class="fa-solid fa-magnifying-glass-chart"></i> Analizar
        </button>
      </td>
    `;
    tbody.appendChild(tr);
  });

  // Attach button click handlers
  tbody.querySelectorAll(".btn-action-view").forEach(btn => {
    btn.addEventListener("click", () => {
      const asset = btn.getAttribute("data-asset");
      updateAssetView(asset);
      document.querySelector('.nav-tab-btn[data-tab="tab-metrics"]').click();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  });
}

function updateParetoView() {
  const dim = document.getElementById("paretoDimensionSelect")?.value || appState.paretoDim;
  const metric = document.getElementById("paretoMetricSelect")?.value || appState.paretoMetric;
  appState.paretoDim = dim;
  appState.paretoMetric = metric;

  const unitLabels = {
    downtime_hours: "Horas de Parada",
    cost: "Costo ($)",
    event_count: "Cantidad de Fallas"
  };

  appState.paretoResult = ReliabilityEngine.analyzePareto(appState.events, dim, metric);
  ChartRenderer.renderPareto("chartPareto", appState.paretoResult, unitLabels[metric]);

  // Populate Pareto summary table
  const tbody = document.getElementById("paretoTableBody");
  if (!tbody) return;
  tbody.innerHTML = "";
  appState.paretoResult.items.forEach((item, i) => {
    const tr = document.createElement("tr");
    const isCritical = item.cumulativePercentage <= 82 || (i === 0);
    tr.className = isCritical ? "pareto-vital" : "";
    tr.innerHTML = `
      <td>${i + 1}</td>
      <td><strong>${item.category}</strong></td>
      <td class="num">${ChartRenderer.fmt(item.value, 1)}</td>
      <td class="num">${item.percentage.toFixed(1)}%</td>
      <td class="num">${item.cumulativePercentage.toFixed(1)}%</td>
      <td>${isCritical ? '<span class="vital-badge">Poco Vital (80%)</span>' : '<span class="trivial-badge">Mucho Trivial</span>'}</td>
    `;
    tbody.appendChild(tr);
  });
}

function updateChronicTable() {
  const tbody = document.getElementById("chronicTableBody");
  if (!tbody) return;

  const windowDays = Number(document.getElementById("inputChronicDays")?.value) || appState.chronicWindowDays;
  appState.chronicFailures = ReliabilityEngine.detectChronicFailures(appState.events, windowDays);

  tbody.innerHTML = "";
  if (appState.chronicFailures.length === 0) {
    tbody.innerHTML = '<tr><td colspan="7" class="text-center" style="padding: 2rem;">No se detectaron fallas crónicas en la ventana seleccionada.</td></tr>';
    return;
  }

  appState.chronicFailures.forEach(c => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td><strong>${c.asset_id}</strong></td>
      <td><span class="failure-mode-tag">${c.failure_mode}</span></td>
      <td class="num"><strong>${c.totalOccurrences}</strong></td>
      <td class="num">${c.repeatsInWindow}</td>
      <td class="num">${ChartRenderer.fmt(c.totalDowntime, 1)} h</td>
      <td class="num">$${ChartRenderer.fmt(c.totalCost, 0)}</td>
      <td><span class="chronic-alert-badge"><i class="fa-solid fa-triangle-exclamation"></i> Causa Raíz Pendiente</span></td>
    `;
    tbody.appendChild(tr);
  });
}

function updateQualityCard() {
  const q = ReliabilityEngine.checkDataQuality(appState.events);
  setElemText("qualityTotalRecords", q.totalRecords);
  setElemText("qualityMissingEnd", q.missingEndDates);
  setElemText("qualityNegativeDur", q.zeroOrNegativeDurations);
  setElemText("qualityUnclassified", q.unclassifiedModes);
  setElemText("qualityTotalCost", `$${ChartRenderer.fmt(q.totalCost, 0)}`);

  const banner = document.getElementById("qualityStatusBanner");
  if (banner) {
    if (q.isClean) {
      banner.className = "status-banner valid";
      banner.innerHTML = '<i class="fa-solid fa-circle-check"></i> <strong>Dataset Válido y Auditable:</strong> Sin registros con duraciones negativas ni fechas faltantes.';
    } else {
      banner.className = "status-banner warning";
      banner.innerHTML = `<i class="fa-solid fa-triangle-exclamation"></i> <strong>Observaciones en Datos:</strong> Se detectaron ${q.missingEndDates} eventos sin fecha de fin y ${q.unclassifiedModes} modos de falla no clasificados.`;
    }
  }
}

function renderActiveCharts() {
  if (appState.weibull) {
    ChartRenderer.renderWeibullCurves("chartWeibullCurves", appState.weibull);
    ChartRenderer.renderWeibullProbabilityPlot("chartWeibullPlot", appState.weibull);
  }
  if (appState.policy) {
    ChartRenderer.renderMaintenanceCostCurve("chartPolicyCost", appState.policy);
  }
  if (appState.paretoResult) {
    updateParetoView();
  }
}

function setupNavigation() {
  const tabBtns = document.querySelectorAll(".nav-tab-btn");
  tabBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      tabBtns.forEach(b => b.classList.remove("active"));
      btn.classList.add("active");

      const targetTab = btn.getAttribute("data-tab");
      document.querySelectorAll(".tab-pane").forEach(pane => {
        pane.classList.remove("active");
      });
      const targetPane = document.getElementById(targetTab);
      if (targetPane) targetPane.classList.add("active");

      setTimeout(() => renderActiveCharts(), 50);
    });
  });
}

function setupEventListeners() {
  // Asset Selectors
  document.querySelectorAll(".asset-select").forEach(sel => {
    sel.addEventListener("change", (e) => {
      updateAssetView(e.target.value);
    });
  });

  // PM & CM Cost input changes
  document.getElementById("btnRecalculatePolicy")?.addEventListener("click", () => {
    const meta = EQUIPMENT_CATALOG[appState.selectedAsset] || { pm_cost: 500, cm_cost: 3500 };
    const pm = Number(document.getElementById("inputCostPm")?.value) || meta.pm_cost;
    const cm = Number(document.getElementById("inputCostCm")?.value) || meta.cm_cost;
    appState.policy = ReliabilityEngine.evaluateMaintenancePolicy(appState.weibull, pm, cm);
    updatePolicyDOM(appState.policy);
    ChartRenderer.renderMaintenanceCostCurve("chartPolicyCost", appState.policy);
  });

  // Bad Actor Weight sliders
  ["WeightFreq", "WeightDt", "WeightCost", "WeightChr"].forEach(id => {
    document.getElementById(`slider${id}`)?.addEventListener("input", () => {
      const wf = Number(document.getElementById("sliderWeightFreq")?.value) / 100;
      const wd = Number(document.getElementById("sliderWeightDt")?.value) / 100;
      const wc = Number(document.getElementById("sliderWeightCost")?.value) / 100;
      const wchr = Number(document.getElementById("sliderWeightChr")?.value) / 100;

      setElemText("lblWeightFreq", `${(wf * 100).toFixed(0)}%`);
      setElemText("lblWeightDt", `${(wd * 100).toFixed(0)}%`);
      setElemText("lblWeightCost", `${(wc * 100).toFixed(0)}%`);
      setElemText("lblWeightChr", `${(wchr * 100).toFixed(0)}%`);

      appState.badActorWeights = { freq: wf, dt: wd, cost: wc, chronicity: wchr };
      appState.badActors = ReliabilityEngine.identifyBadActors(appState.events, appState.timelines, appState.badActorWeights);
      updateBadActorsTable();
    });
  });

  // Pareto selectors
  document.getElementById("paretoDimensionSelect")?.addEventListener("change", () => updateParetoView());
  document.getElementById("paretoMetricSelect")?.addEventListener("change", () => updateParetoView());

  // Chronic failures window
  document.getElementById("inputChronicDays")?.addEventListener("change", () => updateChronicTable());

  // Explain Metric buttons
  document.querySelectorAll(".btn-explain").forEach(btn => {
    btn.addEventListener("click", () => {
      const metric = btn.getAttribute("data-metric");
      showExplainDrawer(metric);
    });
  });

  // Close Explain Drawer
  document.getElementById("btnCloseExplainDrawer")?.addEventListener("click", () => {
    document.getElementById("explainDrawer")?.classList.remove("open");
  });

  // Parse CSV Button
  document.getElementById("btnParseCsv")?.addEventListener("click", handleCustomCsvImport);

  // Reset to Demo Dataset Button
  document.getElementById("btnResetDemo")?.addEventListener("click", () => {
    processDataset(DEMO_MAINTENANCE_EVENTS);
    alert("¡Dataset de demostración restaurado correctamente!");
  });

  // Export JSON Report Button
  document.getElementById("btnExportReport")?.addEventListener("click", exportReliabilityReport);
}

function showExplainDrawer(metricName) {
  const m = appState.metrics[appState.selectedAsset];
  const tl = appState.timelines[appState.selectedAsset];
  const explanation = ReliabilityEngine.explainMetric(metricName, m, tl);
  if (!explanation) return;

  setElemText("explainDrawerTitle", explanation.metric);
  setElemText("explainDrawerEquation", explanation.equation);

  const stepsList = document.getElementById("explainDrawerSteps");
  if (stepsList) {
    stepsList.innerHTML = "";
    explanation.steps.forEach(s => {
      const li = document.createElement("li");
      li.textContent = s;
      stepsList.appendChild(li);
    });
  }

  setElemText("explainDrawerInterpretation", explanation.interpretation);

  const drawer = document.getElementById("explainDrawer");
  if (drawer) drawer.classList.add("open");
}

function populateDataEditorTable() {
  const container = document.getElementById("dataEditorWrapper");
  if (!container) return;

  let html = '<table class="editor-table"><thead><tr>';
  html += '<th>Orden (WO)</th><th>Activo</th><th>Inicio de Falla</th><th>Fin de Reparación</th><th>Duración (h)</th><th>Tipo</th><th>Modo de Falla</th><th>Costo ($)</th>';
  html += '</tr></thead><tbody>';

  // Display first 50 rows for performance
  const displayRows = appState.events.slice(0, 50);
  displayRows.forEach(e => {
    const sStr = e.start_time ? e.start_time.toISOString().replace("T", " ").substring(0, 19) : "";
    const eStr = e.end_time ? e.end_time.toISOString().replace("T", " ").substring(0, 19) : "";
    html += `<tr>
      <td>${e.work_order}</td>
      <td><strong>${e.asset_id}</strong></td>
      <td>${sStr}</td>
      <td>${eStr}</td>
      <td class="num">${e.duration_hours.toFixed(1)}</td>
      <td>${e.maintenance_type}</td>
      <td><span class="failure-mode-tag">${e.failure_mode}</span></td>
      <td class="num">$${ChartRenderer.fmt(e.cost, 0)}</td>
    </tr>`;
  });

  html += '</tbody></table>';
  container.innerHTML = html;
}

function handleCustomCsvImport() {
  const textarea = document.getElementById("customCsvTextarea");
  if (!textarea || !textarea.value.trim()) {
    alert("Pegá contenido CSV de órdenes de trabajo en el área de texto.");
    return;
  }

  try {
    const lines = textarea.value.trim().split("\n").map(l => l.trim()).filter(l => l.length > 0);
    if (lines.length < 3) throw new Error("El archivo CSV debe tener al menos 3 líneas de datos.");

    const delim = lines[0].includes(";") ? ";" : ",";
    const headers = lines[0].split(delim).map(h => h.trim().toLowerCase().replace(/"/g, ''));

    const eqIdx = headers.findIndex(h => h.includes("equip") || h.includes("activo") || h.includes("asset"));
    const startIdx = headers.findIndex(h => h.includes("start") || h.includes("inicio") || h.includes("desde"));
    const endIdx = headers.findIndex(h => h.includes("end") || h.includes("fin") || h.includes("hasta"));
    const typeIdx = headers.findIndex(h => h.includes("type") || h.includes("tipo"));
    const modeIdx = headers.findIndex(h => h.includes("mode") || h.includes("modo") || h.includes("falla"));
    const costIdx = headers.findIndex(h => h.includes("cost") || h.includes("costo"));
    const woIdx = headers.findIndex(h => h.includes("order") || h.includes("orden") || h.includes("wo"));

    if (eqIdx === -1 || startIdx === -1) {
      throw new Error("No se encontraron las columnas requeridas: 'equipment' y 'failure_start'.");
    }

    const imported = [];
    for (let i = 1; i < lines.length; i++) {
      const parts = lines[i].split(delim).map(p => p.trim().replace(/"/g, ''));
      if (parts.length >= headers.length) {
        imported.push({
          equipment: parts[eqIdx],
          failure_start: parts[startIdx],
          failure_end: endIdx !== -1 ? parts[endIdx] : "",
          maintenance_type: typeIdx !== -1 ? parts[typeIdx] : "CORRECTIVE",
          failure_mode: modeIdx !== -1 ? parts[modeIdx] : "SIN_CLASIFICAR",
          cost: costIdx !== -1 ? Number(parts[costIdx].replace(",", ".")) : 0,
          work_order: woIdx !== -1 ? parts[woIdx] : `WO-${i}`
        });
      }
    }

    processDataset(imported);
    alert(`¡Dataset importado con éxito! Se procesaron ${imported.length} órdenes de trabajo.`);
    document.querySelector('.nav-tab-btn[data-tab="tab-metrics"]').click();
  } catch (err) {
    alert("Error al importar CSV: " + err.message);
  }
}

function exportReliabilityReport() {
  const report = {
    standard: "ISO 14224 / SMRP / SAE JA1011 (RCM)",
    generated_at: new Date().toISOString(),
    total_events: appState.events.length,
    assets_analyzed: Object.keys(appState.metrics).map(id => ({
      asset_id: id,
      meta: EQUIPMENT_CATALOG[id] || {},
      metrics: appState.metrics[id],
      weibull: ReliabilityEngine.analyzeWeibull(appState.timelines[id].events)
    })),
    bad_actors: appState.badActors,
    chronic_failures: appState.chronicFailures
  };

  const blob = new Blob([JSON.stringify(report, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "informe_confiabilidad_planta.json";
  a.click();
  URL.revokeObjectURL(url);
}

// -------------------------------------------------------------
// Interactive Web CLI Terminal Emulator (`plant-reliability`)
// -------------------------------------------------------------
function setupCliTerminal() {
  const input = document.getElementById("cliInput");
  const output = document.getElementById("cliOutput");
  if (!input || !output) return;

  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      const cmd = input.value.trim();
      input.value = "";
      if (cmd) {
        executeCliCommand(cmd, output);
        output.scrollTop = output.scrollHeight;
      }
    }
  });
}

function executeCliCommand(cmd, output) {
  const line = document.createElement("div");
  line.className = "cli-cmd-line";
  line.innerHTML = `<span class="cli-prompt">plant-reliability:~$</span> ${escapeHtml(cmd)}`;
  output.appendChild(line);

  const parts = cmd.split(" ").filter(p => p.length > 0);
  const root = parts[0]?.toLowerCase();
  const sub = parts[1]?.toLowerCase();
  const arg1 = parts[2]?.toUpperCase();
  const arg2 = parts[3]?.toUpperCase();

  const res = document.createElement("div");
  res.className = "cli-result";

  if (root === "clear") {
    output.innerHTML = "";
    return;
  }

  if (root === "help" || (root === "plant-reliability" && (!sub || sub === "--help" || sub === "-h"))) {
    res.innerHTML = `
<span class="cli-info">plant-reliability CLI (v2.0.0)</span>
<span class="cli-dim">Auditoría y Análisis de Confiabilidad según ISO 14224 y SMRP</span>

Comandos disponibles:
  <span class="cli-cmd">plant-reliability demo</span>                 Carga el dataset demo de 201 órdenes
  <span class="cli-cmd">plant-reliability analyze</span>              Calcula métricas globales para toda la planta
  <span class="cli-cmd">plant-reliability explain &lt;METRIC&gt; &lt;ASSET&gt;</span> Muestra paso a paso MTBF, MTTR, AVAILABILITY, OEE
  <span class="cli-cmd">plant-reliability weibull &lt;ASSET&gt;</span>          Calcula β, η y régimen de falla
  <span class="cli-cmd">plant-reliability policy &lt;ASSET&gt;</span>           Optimiza el intervalo preventivo Tp
  <span class="cli-cmd">plant-reliability bad-actors</span>            Muestra el ranking de activos más críticos
  <span class="cli-cmd">plant-reliability pareto</span>                Ejecuta el Pareto 80/20 por horas de parada
  <span class="cli-cmd">plant-reliability chronic</span>               Lista fallas crónicas recurrentes
  <span class="cli-cmd">plant-reliability report --export</span>       Descarga el informe completo en JSON
  <span class="cli-cmd">clear</span>                                  Limpia la consola del terminal
`;
    output.appendChild(res);
    return;
  }

  if (root === "plant-reliability" && sub === "demo") {
    processDataset(DEMO_MAINTENANCE_EVENTS);
    res.innerHTML = `<span class="cli-good">✓ Dataset demo cargado con éxito (${appState.events.length} órdenes de trabajo).</span>`;
    output.appendChild(res);
    return;
  }

  if (root === "plant-reliability" && sub === "analyze") {
    let out = `\n=== RESUMEN GLOBAL DE CONFIABILIDAD DE PLANTA ===\n`;
    out += `Activo    Disponibilidad      MTBF (h)     MTTR (h)     Fallas    Costo Total\n`;
    out += `-------------------------------------------------------------------------\n`;
    Object.keys(appState.metrics).forEach(id => {
      const m = appState.metrics[id];
      out += `${id.padEnd(9)}  ${(m.availability.toFixed(1) + '%').padStart(14)}  ${m.mtbf.toFixed(1).padStart(12)}  ${m.mttr.toFixed(1).padStart(11)}  ${String(m.numFailures).padStart(8)}  ${('$' + ChartRenderer.fmt(m.totalCost, 0)).padStart(13)}\n`;
    });
    res.innerHTML = `<pre class="cli-pre">${out}</pre>`;
    output.appendChild(res);
    return;
  }

  if (root === "plant-reliability" && sub === "explain") {
    const metric = arg1;
    const asset = arg2 || appState.selectedAsset;
    const m = appState.metrics[asset];
    const tl = appState.timelines[asset];
    if (!m || !tl) {
      res.innerHTML = `<span class="cli-err">Activo no encontrado: ${asset}</span>`;
      output.appendChild(res);
      return;
    }
    const exp = ReliabilityEngine.explainMetric(metric, m, tl);
    if (!exp) {
      res.innerHTML = `<span class="cli-err">Métrica no soportada. Usá: MTBF | MTTR | AVAILABILITY | OEE</span>`;
      output.appendChild(res);
      return;
    }
    res.innerHTML = `
<span class="cli-info">=== MODO EXPLICACIÓN: ${exp.metric} [${asset}] ===</span>
Fórmula: <span class="cli-bold">${exp.equation}</span>

Pasos de cálculo:
${exp.steps.map(s => `  • ${s}`).join("\n")}

Interpretación:
  <span class="cli-good">${exp.interpretation}</span>
`;
    output.appendChild(res);
    return;
  }

  if (root === "plant-reliability" && sub === "weibull") {
    const asset = arg1 || appState.selectedAsset;
    const tl = appState.timelines[asset];
    if (!tl) {
      res.innerHTML = `<span class="cli-err">Activo no encontrado: ${asset}</span>`;
      output.appendChild(res);
      return;
    }
    const w = ReliabilityEngine.analyzeWeibull(tl.events);
    if (!w || !w.hasData) {
      res.innerHTML = `<span class="cli-warn">Muestra insuficiente para Weibull en ${asset} (${w?.sampleSize || 0} fallas).</span>`;
      output.appendChild(res);
      return;
    }
    res.innerHTML = `
<span class="cli-info">=== ANÁLISIS DE WEIBULL: ${asset} ===</span>
Tamaño de muestra (fallas): ${w.sampleSize}
Parámetro de Forma (β):    <span class="cli-val">${w.beta.toFixed(3)}</span>
Vida Característica (η):    <span class="cli-val">${ChartRenderer.fmt(w.eta, 1)} horas</span>
MTTF Teórico:              <span class="cli-bold">${ChartRenderer.fmt(w.mttf, 1)} horas</span>
Bondad de ajuste (R²):     <span class="cli-good">${w.r2.toFixed(3)}</span>
Régimen diagnosticado:     <span class="${w.beta > 1 ? 'cli-good' : 'cli-warn'}">${w.regime}</span>
Interpretación:            ${w.interpretation}
`;
    output.appendChild(res);
    return;
  }

  if (root === "plant-reliability" && sub === "bad-actors") {
    let out = `\n=== TOP BAD ACTORS (RANKING DE ACTIVOS CRÍTICOS) ===\n`;
    out += `Rank  Activo   Score     Frecuencia   Downtime (h)     Costo Total   Cronicidad\n`;
    out += `-------------------------------------------------------------------------------\n`;
    appState.badActors.forEach((ba, i) => {
      out += `#${String(i + 1).padEnd(4)}  ${ba.asset_id.padEnd(8)} ${(ba.compositeScore * 100).toFixed(1).padStart(7)}  ${String(ba.failureFrequency).padStart(12)}  ${ChartRenderer.fmt(ba.downtimeHours, 1).padStart(14)}  ${('$' + ChartRenderer.fmt(ba.maintenanceCost, 0)).padStart(14)}  ${ba.chronicityIndex.toFixed(2).padStart(10)}\n`;
    });
    res.innerHTML = `<pre class="cli-pre">${out}</pre>`;
    output.appendChild(res);
    return;
  }

  if (root === "plant-reliability" && sub === "report") {
    exportReliabilityReport();
    res.innerHTML = `<span class="cli-good">✓ Informe técnico descargado en formato JSON.</span>`;
    output.appendChild(res);
    return;
  }

  res.innerHTML = `<span class="cli-err">Comando no reconocido: '${escapeHtml(cmd)}'. Escribí 'help' para ver la lista de comandos.</span>`;
  output.appendChild(res);
}

function setElemText(id, txt) {
  const el = document.getElementById(id);
  if (el) el.textContent = txt;
}

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}
