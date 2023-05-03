/**
 * plant-reliability - Controlador de la interfaz web local
 * Coordina tema Sistema/Claro/Oscuro, auditoría de calidad, métricas,
 * Explain Mode, Weibull, políticas PM/RTF, Bad Actors, Pareto, fallas crónicas e importación CSV.
 */

const THEME_STORAGE_KEY = "pr-theme";

const appState = {
  rawEvents: DEMO_MAINTENANCE_EVENTS,
  events: [],
  timelines: {},
  metrics: {},
  selectedAsset: "P-101",
  oeeInputs: null,
  weibull: null,
  policy: null,
  badActors: [],
  badActorWeights: { freq: 0.3, dt: 0.4, cost: 0.2, chronicity: 0.1 },
  paretoDim: "asset_id",
  paretoMetric: "downtime_hours",
  chronicWindowDays: 30,
  activeExplainMetric: null
};

document.addEventListener("DOMContentLoaded", () => {
  initThemeControls();
  initReliabilityApp();
});

function initThemeControls() {
  let current = "system";
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === "light" || saved === "dark" || saved === "system") {
      current = saved;
    }
  } catch (_) {}

  applyTheme(current, false);

  document.querySelectorAll("[data-theme-choice]").forEach(btn => {
    btn.addEventListener("click", () => {
      const choice = btn.getAttribute("data-theme-choice");
      applyTheme(choice, true);
    });
  });

  if (window.matchMedia) {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => {
      if ((document.documentElement.getAttribute("data-theme") || "system") === "system") {
        renderActiveCharts();
      }
    };
    if (mq.addEventListener) mq.addEventListener("change", onChange);
    else if (mq.addListener) mq.addListener(onChange);
  }
}

function applyTheme(choice, persist) {
  const valid = choice === "light" || choice === "dark" ? choice : "system";
  document.documentElement.setAttribute("data-theme", valid);
  if (persist) {
    try {
      localStorage.setItem(THEME_STORAGE_KEY, valid);
    } catch (_) {}
  }

  document.querySelectorAll("[data-theme-choice]").forEach(btn => {
    const isSelected = btn.getAttribute("data-theme-choice") === valid;
    btn.setAttribute("aria-pressed", isSelected ? "true" : "false");
  });

  if (appState.events.length > 0) {
    renderActiveCharts();
  }
}

function initReliabilityApp() {
  processDataset(appState.rawEvents);
  setupNavigation();
  setupEventListeners();
  window.addEventListener("resize", debounce(() => renderActiveCharts(), 180));
}

function readOeeInputsFromDom() {
  const pRaw = document.getElementById("inputOeePerf")?.value.trim();
  const qRaw = document.getElementById("inputOeeQual")?.value.trim();
  if (!pRaw || !qRaw) return null;
  const p = Number(pRaw);
  const q = Number(qRaw);
  if (!isFinite(p) || !isFinite(q) || p < 0 || p > 100 || q < 0 || q > 100) return null;
  return { performance: p / 100, quality: q / 100 };
}

function processDataset(rawList) {
  appState.rawEvents = rawList;
  appState.events = ReliabilityEngine.processRawEvents(rawList);
  appState.timelines = ReliabilityEngine.reconstructTimelines(appState.events);
  appState.oeeInputs = readOeeInputsFromDom();

  recalculateAllMetrics();

  appState.badActors = ReliabilityEngine.identifyBadActors(
    appState.events,
    appState.timelines,
    appState.badActorWeights
  );

  const assets = Object.keys(appState.timelines);
  if (!assets.includes(appState.selectedAsset) && assets.length > 0) {
    appState.selectedAsset = assets[0];
  }

  updateDatasetHeaderMeta();
  populateAssetSelectors();
  updateAssetView(appState.selectedAsset);
  updateMetricsSummaryTable();
  updateBadActorsTable();
  updateParetoView();
  updateChronicTable();
  populateDataEditorTable();
  updateQualityCard();
}

function recalculateAllMetrics() {
  appState.metrics = {};
  Object.keys(appState.timelines).forEach(assetId => {
    const tl = appState.timelines[assetId];
    appState.metrics[assetId] = ReliabilityEngine.calculateMetrics(tl, tl.events, appState.oeeInputs);
  });
}

function updateDatasetHeaderMeta() {
  const anyTl = Object.values(appState.timelines)[0];
  if (!anyTl) {
    setElemText("datasetWindowMeta", "Sin registros válidos");
    return;
  }
  const startStr = anyTl.windowStart.toISOString().slice(0, 10);
  const endStr = anyTl.windowEnd.toISOString().slice(0, 10);
  setElemText("datasetWindowMeta", `${appState.events.length} órdenes · ${startStr} a ${endStr}`);
}

function populateAssetSelectors() {
  const selectors = document.querySelectorAll(".asset-select");
  selectors.forEach(sel => {
    sel.innerHTML = "";
    Object.keys(appState.timelines).forEach(assetId => {
      const opt = document.createElement("option");
      opt.value = assetId;
      const meta = EQUIPMENT_CATALOG[assetId];
      opt.textContent = meta ? `${assetId} — ${meta.name}` : assetId;
      if (assetId === appState.selectedAsset) opt.selected = true;
      sel.appendChild(opt);
    });
  });
}

function updateAssetView(assetId) {
  appState.selectedAsset = assetId;
  document.querySelectorAll(".asset-select").forEach(sel => {
    if (sel.value !== assetId) sel.value = assetId;
  });

  const m = appState.metrics[assetId];
  const tl = appState.timelines[assetId];
  if (!m || !tl) return;

  const meta = EQUIPMENT_CATALOG[assetId] || {
    name: `Activo ${assetId}`,
    type: "Equipo industrial",
    area: "Planta",
    pm_cost: 500,
    cm_cost: 3500
  };

  setElemText("activeAssetTag", assetId);
  setElemText("activeAssetName", meta.name);
  setElemText("activeAssetType", `${meta.type} · Área: ${meta.area}`);

  setElemText("kpiMtbf", m.mtbf !== null ? `${ChartRenderer.fmt(m.mtbf, 1)} h` : "N/D");
  setElemText(
    "kpiFailureRate",
    m.failureRate !== null ? `λ = ${m.failureRate.toExponential(2)} fallas/h` : "Sin tasa estimable"
  );

  setElemText("kpiMttr", m.mttr !== null ? `${ChartRenderer.fmt(m.mttr, 1)} h` : "N/D");
  setElemText(
    "mttrSampleNote",
    m.excludedRepairsCount > 0
      ? `${m.numValidRepairs} válidas (${m.excludedRepairsCount} excluidas)`
      : `${m.numValidRepairs} reparaciones válidas`
  );

  setElemText("kpiAvailability", m.availability !== null ? `${m.availability.toFixed(2)}%` : "N/D");

  const aBadge = document.getElementById("badgeAvailability");
  if (aBadge) {
    if (m.availability === null) {
      aBadge.className = "muted";
      aBadge.textContent = "No calculable";
    } else if (m.availability >= 95.0) {
      aBadge.className = "tag-ok";
      aBadge.textContent = "Alta (≥ 95 %)";
    } else if (m.availability >= 90.0) {
      aBadge.className = "tag-warn";
      aBadge.textContent = "Moderada (90–95 %)";
    } else {
      aBadge.className = "tag-danger";
      aBadge.textContent = "Baja (< 90 %)";
    }
  }

  if (m.oeeStatus === "complete" && m.oee !== null) {
    setElemText("kpiOee", `${m.oee.toFixed(2)}%`);
    setElemText(
      "oeeStatusNote",
      `P = ${(m.performance * 100).toFixed(1)} %, Q = ${(m.quality * 100).toFixed(1)} % (ingresados)`
    );
  } else {
    setElemText("kpiOee", "Solo A");
    setElemText(
      "oeeStatusNote",
      m.availability !== null
        ? `Sin datos de P y Q; solo Disponibilidad (${m.availability.toFixed(2)}%)`
        : "Sin datos de A, P ni Q"
    );
  }

  setElemText("kpiFailures", `${m.numFailures}`);
  setElemText("kpiTotalDowntime", `${ChartRenderer.fmt(m.downtime, 1)} h`);
  setElemText("kpiTotalCost", `$${ChartRenderer.fmt(m.totalCost, 0)}`);

  // Actualizar costos sugeridos al cambiar de activo
  const pmInput = document.getElementById("inputCostPm");
  const cmInput = document.getElementById("inputCostCm");
  if (pmInput && pmInput.dataset.asset !== assetId) {
    pmInput.value = meta.pm_cost;
    pmInput.dataset.asset = assetId;
  }
  if (cmInput && cmInput.dataset.asset !== assetId) {
    cmInput.value = meta.cm_cost;
    cmInput.dataset.asset = assetId;
  }

  // Weibull
  appState.weibull = ReliabilityEngine.analyzeWeibull(tl.events);
  updateWeibullDOM(appState.weibull);

  // Política de mantenimiento
  const pmCost = Number(pmInput?.value) || meta.pm_cost;
  const cmCost = Number(cmInput?.value) || meta.cm_cost;
  appState.policy = ReliabilityEngine.evaluateMaintenancePolicy(appState.weibull, pmCost, cmCost);
  updatePolicyDOM(appState.policy);

  // Si el panel de auditoría estaba abierto, actualizarlo con el nuevo activo
  if (appState.activeExplainMetric) {
    showExplainPanel(appState.activeExplainMetric);
  }

  highlightSelectedSummaryRow();
  renderActiveCharts();
}

function updateMetricsSummaryTable() {
  const tbody = document.getElementById("metricsSummaryTableBody");
  if (!tbody) return;

  tbody.innerHTML = "";
  const assetIds = Object.keys(appState.metrics).sort();
  assetIds.forEach(assetId => {
    const m = appState.metrics[assetId];
    const meta = EQUIPMENT_CATALOG[assetId] || { name: `Activo ${assetId}`, area: "-" };
    const tr = document.createElement("tr");
    tr.dataset.assetRow = assetId;
    if (assetId === appState.selectedAsset) tr.className = "row-selected";

    tr.innerHTML = `
      <td class="code-cell"><strong>${escapeHtml(assetId)}</strong></td>
      <td>${escapeHtml(meta.name)}</td>
      <td class="num">${m.availability !== null ? m.availability.toFixed(2) + "%" : "N/D"}</td>
      <td class="num">${m.mtbf !== null ? ChartRenderer.fmt(m.mtbf, 1) : "N/D"}</td>
      <td class="num">${m.mttr !== null ? ChartRenderer.fmt(m.mttr, 1) : "N/D"}</td>
      <td class="num">${m.numFailures}</td>
      <td class="num">${ChartRenderer.fmt(m.downtime, 1)}</td>
      <td class="num">$${ChartRenderer.fmt(m.totalCost, 0)}</td>
      <td><button type="button" class="btn-inline btn-select-asset" data-asset="${escapeHtml(assetId)}">Enfocar</button></td>
    `;
    tbody.appendChild(tr);
  });

  tbody.querySelectorAll(".btn-select-asset").forEach(btn => {
    btn.addEventListener("click", () => {
      const asset = btn.getAttribute("data-asset");
      updateAssetView(asset);
    });
  });
}

function highlightSelectedSummaryRow() {
  document.querySelectorAll("#metricsSummaryTableBody tr").forEach(tr => {
    tr.classList.toggle("row-selected", tr.dataset.assetRow === appState.selectedAsset);
  });
}

function updateWeibullDOM(w) {
  const warnList = document.getElementById("weibullWarningsList");
  if (warnList) warnList.innerHTML = "";

  if (!w || !w.hasData) {
    setElemText("weibullBetaVal", "N/D");
    setElemText("weibullEtaVal", "N/D");
    setElemText("weibullMttfVal", "N/D");
    setElemText("weibullR2Val", "N/D");
    setElemText("weibullSampleVal", String(w?.sampleSize ?? 0));
    setElemText("weibullRegimeTitle", "Muestra insuficiente");
    setElemText("weibullInterpretationText", w?.warning || "Se requieren al menos 3 intervalos positivos entre fallas.");
    return;
  }

  setElemText("weibullBetaVal", w.beta.toFixed(3));
  setElemText("weibullEtaVal", `${ChartRenderer.fmt(w.eta, 0)} h`);
  setElemText("weibullMttfVal", `${ChartRenderer.fmt(w.mttf, 0)} h`);
  setElemText("weibullR2Val", w.r2.toFixed(3));
  setElemText("weibullSampleVal", String(w.sampleSize));
  setElemText("weibullRegimeTitle", w.regime);
  setElemText("weibullInterpretationText", w.interpretation);

  if (warnList && w.warnings && w.warnings.length > 0) {
    w.warnings.forEach(msg => {
      const li = document.createElement("li");
      li.className = "tag-warn";
      li.textContent = msg;
      warnList.appendChild(li);
    });
  }
}

function updatePolicyDOM(p) {
  if (!p) {
    setElemText("policyRecommendationTitle", "No evaluable");
    setElemText("policyRecommendationReason", "Se requiere un ajuste Weibull válido para evaluar políticas de reemplazo.");
    setElemText("policyRtfCost", "N/D");
    setElemText("policyOptimalCost", "N/D");
    setElemText("policyOptimalTp", "N/D");
    setElemText("policySavingsPct", "N/D");
    return;
  }

  setElemText("policyRecommendationTitle", p.policyRecommended);
  setElemText("policyRecommendationReason", p.reason);
  setElemText("policyRtfCost", `${ChartRenderer.fmt(p.costRtfRate, 2)} $/h`);
  setElemText("policyOptimalCost", `${ChartRenderer.fmt(p.costOptimalPmRate, 2)} $/h`);
  setElemText("policyOptimalTp", p.optimalIntervalTp > 0 ? `${ChartRenderer.fmt(p.optimalIntervalTp, 0)} h` : "No aplica");
  setElemText("policySavingsPct", p.costSavingsPct > 0 ? `−${p.costSavingsPct.toFixed(1)}%` : "0,0%");
}

function updateBadActorsTable() {
  const tbody = document.getElementById("badActorsTableBody");
  if (!tbody) return;

  const insight = document.getElementById("badActorInsight");
  if (insight && appState.badActors.length > 0) {
    const top = appState.badActors[0];
    insight.innerHTML =
      `<strong>Lectura destacada:</strong> <code>${escapeHtml(top.asset_id)}</code> concentra ` +
      `<strong>${top.failureSharePct.toFixed(1)}%</strong> de las fallas y ` +
      `<strong>${top.downtimeSharePct.toFixed(1)}%</strong> del downtime acumulado de planta ` +
      `(${ChartRenderer.fmt(top.downtimeHours, 1)} h).`;
  }

  tbody.innerHTML = "";
  appState.badActors.forEach((ba, idx) => {
    const tr = document.createElement("tr");
    const meta = EQUIPMENT_CATALOG[ba.asset_id] || { name: ba.asset_id, area: "-" };
    tr.innerHTML = `
      <td class="num">${idx + 1}</td>
      <td class="code-cell"><strong>${escapeHtml(ba.asset_id)}</strong></td>
      <td>${escapeHtml(meta.name)} <span class="muted">(${escapeHtml(meta.area)})</span></td>
      <td class="num"><strong>${(ba.compositeScore * 100).toFixed(1)}</strong></td>
      <td class="num">${ba.failureFrequency}</td>
      <td class="num">${ChartRenderer.fmt(ba.downtimeHours, 1)}</td>
      <td class="num">$${ChartRenderer.fmt(ba.maintenanceCost, 0)}</td>
      <td class="num">${ba.chronicityIndex.toFixed(2)}</td>
      <td><button type="button" class="btn-inline btn-action-view" data-asset="${escapeHtml(ba.asset_id)}">Analizar</button></td>
    `;
    tbody.appendChild(tr);
  });

  tbody.querySelectorAll(".btn-action-view").forEach(btn => {
    btn.addEventListener("click", () => {
      const asset = btn.getAttribute("data-asset");
      updateAssetView(asset);
      activateTab("tab-metrics");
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
    downtime_hours: "Horas de parada",
    cost: "Costo ($)",
    event_count: "Eventos"
  };

  appState.paretoResult = ReliabilityEngine.analyzePareto(appState.events, dim, metric);
  ChartRenderer.renderPareto("chartPareto", appState.paretoResult, unitLabels[metric]);

  const tbody = document.getElementById("paretoTableBody");
  if (!tbody) return;
  tbody.innerHTML = "";

  appState.paretoResult.items.forEach((item, i) => {
    const tr = document.createElement("tr");
    const isVital = item.cumulativePercentage <= 82 || i === 0;
    tr.innerHTML = `
      <td class="num">${i + 1}</td>
      <td class="code-cell"><strong>${escapeHtml(item.category)}</strong></td>
      <td class="num">${ChartRenderer.fmt(item.value, metric === "event_count" ? 0 : 1)}</td>
      <td class="num">${item.percentage.toFixed(1)}%</td>
      <td class="num">${item.cumulativePercentage.toFixed(1)}%</td>
      <td>${isVital ? '<span class="tag-danger">80 % vital</span>' : '<span class="muted">Resto</span>'}</td>
    `;
    tbody.appendChild(tr);
  });
}

function updateChronicTable() {
  const tbody = document.getElementById("chronicTableBody");
  if (!tbody) return;

  const windowDays = Number(document.getElementById("inputChronicDays")?.value) || appState.chronicWindowDays;
  appState.chronicWindowDays = windowDays;
  appState.chronicFailures = ReliabilityEngine.detectChronicFailures(appState.events, windowDays);

  tbody.innerHTML = "";
  if (appState.chronicFailures.length === 0) {
    tbody.innerHTML = '<tr><td colspan="8" class="muted">No se detectaron patrones de recurrencia bajo esta ventana.</td></tr>';
    return;
  }

  appState.chronicFailures.forEach(c => {
    const tr = document.createElement("tr");
    const statusText = c.repeatsInWindow > 0
      ? '<span class="tag-danger">Recurrencia en ventana</span>'
      : '<span class="tag-warn">Modo repetitivo</span>';

    tr.innerHTML = `
      <td class="code-cell"><strong>${escapeHtml(c.asset_id)}</strong></td>
      <td class="code-cell">${escapeHtml(c.failure_mode)}</td>
      <td class="num">${c.totalOccurrences}</td>
      <td class="num">${c.repeatsInWindow}</td>
      <td class="num">${c.minIntervalDays !== null ? c.minIntervalDays.toFixed(1) : "N/D"}</td>
      <td class="num">${ChartRenderer.fmt(c.totalDowntime, 1)}</td>
      <td class="num">$${ChartRenderer.fmt(c.totalCost, 0)}</td>
      <td>${statusText}</td>
    `;
    tbody.appendChild(tr);
  });
}

function updateQualityCard() {
  const q = ReliabilityEngine.checkDataQuality(appState.events);
  setElemText("qualityTotalRecords", q.totalRecords);
  setElemText("qualityValidRecords", q.validRecords);
  setElemText("qualityMissingEnd", q.missingEndDates);
  setElemText("qualityNegativeDur", q.negativeDurations);
  setElemText("qualityUnclassified", q.unclassifiedModes);

  const banner = document.getElementById("qualityStatusBanner");
  if (banner) {
    if (q.issues.length === 0) {
      banner.innerHTML = '<span class="tag-ok">[OK]</span> Dataset consistente: sin duraciones negativas, fechas faltantes ni modos sin clasificar.';
    } else if (q.issues.some(i => i.severity === "ERROR")) {
      banner.innerHTML = `<span class="tag-danger">[ERRORES DE DATOS]</span> Se detectaron ${q.negativeDurations} duraciones negativas, ${q.missingEndDates} eventos sin fin y ${q.unclassifiedModes} sin clasificación. Revisá el detalle abajo antes de concluir.`;
    } else {
      banner.innerHTML = `<span class="tag-warn">[OBSERVACIONES]</span> ${q.unclassifiedModes} eventos sin modo de falla y ${q.missingEndDates} sin fecha de fin.`;
    }
  }

  const issuesBox = document.getElementById("qualityIssuesBox");
  const issuesList = document.getElementById("qualityIssuesList");
  if (issuesBox && issuesList) {
    issuesList.innerHTML = "";
    if (q.issues.length > 0) {
      issuesBox.hidden = false;
      q.issues.forEach(issue => {
        const li = document.createElement("li");
        const cls = issue.severity === "ERROR" ? "tag-danger" : "tag-warn";
        li.innerHTML = `<span class="${cls}">[${escapeHtml(issue.severity)}]</span> ${escapeHtml(issue.description)} <span class="muted">— ${escapeHtml(issue.remediation)}</span>`;
        issuesList.appendChild(li);
      });
    } else {
      issuesBox.hidden = true;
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
    const unitLabels = {
      downtime_hours: "Horas de parada",
      cost: "Costo ($)",
      event_count: "Eventos"
    };
    ChartRenderer.renderPareto("chartPareto", appState.paretoResult, unitLabels[appState.paretoMetric]);
  }
}

function activateTab(targetTab) {
  document.querySelectorAll(".nav-link").forEach(b => {
    b.classList.toggle("active", b.getAttribute("data-tab") === targetTab);
  });
  document.querySelectorAll(".tab-pane").forEach(pane => {
    pane.classList.toggle("active", pane.id === targetTab);
  });
  setTimeout(() => renderActiveCharts(), 30);
}

function setupNavigation() {
  document.querySelectorAll(".nav-link").forEach(btn => {
    btn.addEventListener("click", () => {
      activateTab(btn.getAttribute("data-tab"));
    });
  });
}

function setupEventListeners() {
  document.querySelectorAll(".asset-select").forEach(sel => {
    sel.addEventListener("change", e => updateAssetView(e.target.value));
  });

  // OEE opcional
  const onOeeChange = () => {
    appState.oeeInputs = readOeeInputsFromDom();
    recalculateAllMetrics();
    updateAssetView(appState.selectedAsset);
  };
  document.getElementById("inputOeePerf")?.addEventListener("input", onOeeChange);
  document.getElementById("inputOeeQual")?.addEventListener("input", onOeeChange);
  document.getElementById("btnClearOee")?.addEventListener("click", () => {
    const p = document.getElementById("inputOeePerf");
    const q = document.getElementById("inputOeeQual");
    if (p) p.value = "";
    if (q) q.value = "";
    onOeeChange();
  });

  // Políticas PM vs RTF
  document.getElementById("btnRecalculatePolicy")?.addEventListener("click", () => {
    const meta = EQUIPMENT_CATALOG[appState.selectedAsset] || { pm_cost: 500, cm_cost: 3500 };
    const pm = Number(document.getElementById("inputCostPm")?.value) || meta.pm_cost;
    const cm = Number(document.getElementById("inputCostCm")?.value) || meta.cm_cost;
    appState.policy = ReliabilityEngine.evaluateMaintenancePolicy(appState.weibull, pm, cm);
    updatePolicyDOM(appState.policy);
    ChartRenderer.renderMaintenanceCostCurve("chartPolicyCost", appState.policy);
  });

  // Pesos Bad Actors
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
      appState.badActors = ReliabilityEngine.identifyBadActors(
        appState.events,
        appState.timelines,
        appState.badActorWeights
      );
      updateBadActorsTable();
    });
  });

  // Pareto
  document.getElementById("paretoDimensionSelect")?.addEventListener("change", () => updateParetoView());
  document.getElementById("paretoMetricSelect")?.addEventListener("change", () => updateParetoView());

  // Fallas crónicas
  document.getElementById("inputChronicDays")?.addEventListener("change", () => updateChronicTable());

  // Auditar métrica (Explain Mode)
  document.querySelectorAll(".btn-explain").forEach(btn => {
    btn.addEventListener("click", () => {
      const metric = btn.getAttribute("data-metric");
      showExplainPanel(metric);
    });
  });

  document.getElementById("btnCloseExplainDrawer")?.addEventListener("click", () => {
    appState.activeExplainMetric = null;
    const panel = document.getElementById("explainPanel");
    if (panel) panel.hidden = true;
  });

  // Exportar SVG
  document.querySelectorAll(".btn-export-svg").forEach(btn => {
    btn.addEventListener("click", () => {
      ChartRenderer.exportSvg(
        btn.getAttribute("data-chart"),
        btn.getAttribute("data-filename")
      );
    });
  });

  // Importación CSV (archivo o texto)
  document.getElementById("inputCsvFile")?.addEventListener("change", e => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => {
      const ta = document.getElementById("customCsvTextarea");
      if (ta) ta.value = String(ev.target?.result || "");
      handleCustomCsvImport();
    };
    reader.readAsText(file);
  });

  document.getElementById("btnParseCsv")?.addEventListener("click", handleCustomCsvImport);

  document.getElementById("btnResetDemo")?.addEventListener("click", () => {
    processDataset(DEMO_MAINTENANCE_EVENTS);
    const ta = document.getElementById("customCsvTextarea");
    if (ta) ta.value = "";
    const fileIn = document.getElementById("inputCsvFile");
    if (fileIn) fileIn.value = "";
    setCsvFeedback("Dataset sintético de demostración restaurado (201 registros).", "tag-ok");
  });

  document.getElementById("btnExportReport")?.addEventListener("click", exportReliabilityReport);
}

function showExplainPanel(metricName) {
  const m = appState.metrics[appState.selectedAsset];
  const tl = appState.timelines[appState.selectedAsset];
  const explanation = ReliabilityEngine.explainMetric(metricName, m, tl);
  if (!explanation) return;

  appState.activeExplainMetric = metricName;
  setElemText("explainDrawerTitle", explanation.metric);
  setElemText("explainDrawerDefinition", explanation.definition);
  setElemText("explainDrawerEquation", explanation.equation);
  setElemText("explainDrawerExclusions", explanation.exclusions);
  setElemText("explainDrawerRecords", explanation.records);
  setElemText("explainDrawerInterpretation", explanation.interpretation);

  const stepsList = document.getElementById("explainDrawerSteps");
  if (stepsList) {
    stepsList.innerHTML = "";
    explanation.steps.forEach(s => {
      const li = document.createElement("li");
      li.textContent = s;
      stepsList.appendChild(li);
    });
  }

  const panel = document.getElementById("explainPanel");
  if (panel) {
    panel.hidden = false;
    panel.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }
}

function populateDataEditorTable() {
  const container = document.getElementById("dataEditorWrapper");
  if (!container) return;

  let html = '<table class="data-table"><thead><tr>';
  html += '<th>Orden (WO)</th><th>Activo</th><th>Inicio</th><th>Fin</th><th class="num">Duración (h)</th><th>Tipo</th><th>Modo de falla</th><th class="num">Costo ($)</th>';
  html += '</tr></thead><tbody>';

  const displayRows = appState.events.slice(0, 50);
  displayRows.forEach(e => {
    const sStr = e.start_time ? e.start_time.toISOString().replace("T", " ").substring(0, 19) : "N/D";
    const eStr = e.end_time ? e.end_time.toISOString().replace("T", " ").substring(0, 19) : "N/D";
    const durCell = e.has_negative_duration
      ? `<span class="tag-danger">${e.raw_duration_hours.toFixed(1)} (neg)</span>`
      : e.duration_hours.toFixed(1);

    html += `<tr>
      <td class="code-cell">${escapeHtml(e.work_order)}</td>
      <td class="code-cell"><strong>${escapeHtml(e.asset_id)}</strong></td>
      <td class="code-cell">${sStr}</td>
      <td class="code-cell">${eStr}</td>
      <td class="num">${durCell}</td>
      <td class="code-cell">${escapeHtml(e.maintenance_type)}</td>
      <td class="code-cell">${escapeHtml(e.failure_mode)}</td>
      <td class="num">$${ChartRenderer.fmt(e.cost, 0)}</td>
    </tr>`;
  });

  html += "</tbody></table>";
  container.innerHTML = html;
}

function setCsvFeedback(message, className) {
  const el = document.getElementById("csvFeedback");
  if (!el) return;
  el.className = `inline-feedback ${className || ""}`;
  el.textContent = message;
}

function handleCustomCsvImport() {
  const textarea = document.getElementById("customCsvTextarea");
  if (!textarea || !textarea.value.trim()) {
    setCsvFeedback("Ingresá o cargá contenido CSV con al menos encabezado y registros.", "tag-warn");
    return;
  }

  try {
    const lines = textarea.value.trim().split(/\r?\n/).map(l => l.trim()).filter(l => l.length > 0);
    if (lines.length < 2) {
      throw new Error("El CSV debe tener encabezados y al menos una fila de datos.");
    }

    const delim = lines[0].includes(";") ? ";" : ",";
    const headers = lines[0].split(delim).map(h => h.trim().toLowerCase().replace(/^"|"$/g, ""));

    const eqIdx = headers.findIndex(h => h.includes("equip") || h.includes("activo") || h.includes("asset") || h === "tag");
    const startIdx = headers.findIndex(h => h.includes("start") || h.includes("inicio") || h.includes("desde"));
    const endIdx = headers.findIndex(h => h.includes("end") || h.includes("fin") || h.includes("hasta"));
    const typeIdx = headers.findIndex(h => h.includes("type") || h.includes("tipo"));
    const modeIdx = headers.findIndex(h => h.includes("mode") || h.includes("modo") || h.includes("causa"));
    const costIdx = headers.findIndex(h => h.includes("cost") || h.includes("costo"));
    const woIdx = headers.findIndex(h => h.includes("order") || h.includes("orden") || h === "wo" || h === "ot");

    if (eqIdx === -1 || startIdx === -1) {
      throw new Error("Faltan columnas obligatorias reconocibles: equipo (equipment/asset/activo) e inicio (failure_start/inicio).");
    }

    const imported = [];
    for (let i = 1; i < lines.length; i++) {
      const parts = lines[i].split(delim).map(p => p.trim().replace(/^"|"$/g, ""));
      if (parts.length >= 2) {
        imported.push({
          equipment: parts[eqIdx] || "",
          failure_start: parts[startIdx] || "",
          failure_end: endIdx !== -1 ? (parts[endIdx] || "") : "",
          maintenance_type: typeIdx !== -1 ? (parts[typeIdx] || "CORRECTIVE") : "CORRECTIVE",
          failure_mode: modeIdx !== -1 ? (parts[modeIdx] || "") : "",
          cost: costIdx !== -1 ? Number(String(parts[costIdx] || "0").replace(",", ".")) : 0,
          work_order: woIdx !== -1 && parts[woIdx] ? parts[woIdx] : `WO-${i}`
        });
      }
    }

    if (imported.length === 0) {
      throw new Error("No se pudieron extraer filas válidas del CSV.");
    }

    processDataset(imported);
    setCsvFeedback(`Importación completada: ${imported.length} registros procesados y auditados.`, "tag-ok");
  } catch (err) {
    setCsvFeedback(`Error al importar CSV: ${err.message}`, "tag-danger");
  }
}

function exportReliabilityReport() {
  const report = {
    standard: "ISO 14224 / SMRP",
    license: "CC0-1.0",
    generated_at: new Date().toISOString(),
    quality: ReliabilityEngine.checkDataQuality(appState.events),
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

function setElemText(id, txt) {
  const el = document.getElementById(id);
  if (el) el.textContent = String(txt);
}

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = String(text ?? "");
  return div.innerHTML;
}

function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
}
