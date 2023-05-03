from datetime import datetime

from jinja2 import BaseLoader, Environment

from plant_reliability.analysis.bad_actors.engine import BadActorScore
from plant_reliability.core.metrics.definitions import (
    calculate_availability,
    calculate_mtbf,
    calculate_mttr,
)
from plant_reliability.core.timeline.reconstruction import AssetTimeline
from plant_reliability.core.validation.data_quality import DataQualityReport

HTML_TEMPLATE = """<!DOCTYPE html>
<html lang="es" data-theme="system">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Informe de Confiabilidad — plant-reliability</title>
  <style>
    :root {
      color-scheme: light;
      --bg: #ffffff;
      --surface: #f4f4f4;
      --ink: #111111;
      --muted: #4a4a4a;
      --rule: #cccccc;
      --rule-strong: #222222;
      --accent: #003d7a;
      --warn: #3a3a3a;
      --danger: #9b1c1c;
    }
    @media (prefers-color-scheme: dark) {
      :root:not([data-theme="light"]) {
        color-scheme: dark;
        --bg: #000000;
        --surface: #111111;
        --ink: #f2f2f2;
        --muted: #a6a6a6;
        --rule: #333333;
        --rule-strong: #d4d4d4;
        --accent: #7ab8ff;
        --warn: #d4d4d4;
        --danger: #f08080;
      }
    }
    :root[data-theme="dark"] {
      color-scheme: dark;
      --bg: #000000;
      --surface: #111111;
      --ink: #f2f2f2;
      --muted: #a6a6a6;
      --rule: #333333;
      --rule-strong: #d4d4d4;
      --accent: #7ab8ff;
      --warn: #d4d4d4;
      --danger: #f08080;
    }
    * { box-sizing: border-box; }
    body {
      background: var(--bg);
      color: var(--ink);
      font-family: Georgia, "Liberation Serif", "Times New Roman", serif;
      font-size: 15px;
      line-height: 1.55;
      max-width: 980px;
      margin: 0 auto;
      padding: 1.75rem 1.5rem 2.5rem 1.5rem;
    }
    header {
      border-bottom: 2px solid var(--rule-strong);
      padding-bottom: 0.75rem;
      margin-bottom: 1.5rem;
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      flex-wrap: wrap;
      gap: 0.75rem;
    }
    h1 { margin: 0; font-size: 1.5rem; }
    h2 {
      margin: 1.75rem 0 0.65rem 0;
      font-size: 1.15rem;
      border-bottom: 1px solid var(--rule);
      padding-bottom: 0.25rem;
    }
    .meta { font-family: Arial, Helvetica, sans-serif; font-size: 0.85rem; color: var(--muted); }
    .theme-group { display: inline-flex; border: 1px solid var(--rule-strong); font-family: Arial, Helvetica, sans-serif; }
    .theme-btn {
      background: var(--bg); color: var(--ink); border: none; border-right: 1px solid var(--rule);
      padding: 0.25rem 0.55rem; font-size: 0.8rem; cursor: pointer;
    }
    .theme-btn:last-child { border-right: none; }
    .theme-btn[aria-pressed="true"] { background: var(--ink); color: var(--bg); font-weight: 700; }
    table {
      border-collapse: collapse; width: 100%; margin: 0.75rem 0 1.4rem 0;
      font-family: Arial, Helvetica, sans-serif; font-size: 0.88rem;
    }
    th, td { border-bottom: 1px solid var(--rule); padding: 0.5rem 0.65rem; text-align: left; }
    thead th {
      border-top: 1px solid var(--rule-strong);
      border-bottom: 1px solid var(--rule-strong);
      background: var(--surface);
      font-weight: 700;
    }
    td.num, th.num {
      text-align: right;
      font-family: "DejaVu Sans Mono", "Liberation Mono", "Courier New", monospace;
      font-variant-numeric: tabular-nums;
      white-space: nowrap;
    }
    .issue-list { list-style: none; padding: 0; margin: 0.5rem 0 1.25rem 0; font-family: Arial, Helvetica, sans-serif; font-size: 0.9rem; }
    .issue-list li { border: 1px solid var(--rule); padding: 0.55rem 0.75rem; margin-bottom: 0.45rem; background: var(--surface); }
    .sev-error, .sev-blocking { color: var(--danger); font-weight: 700; }
    .sev-warning { color: var(--warn); font-weight: 700; }
    .sev-info { color: var(--accent); font-weight: 700; }
    footer {
      margin-top: 2rem; padding-top: 0.85rem; border-top: 1px solid var(--rule);
      font-family: Arial, Helvetica, sans-serif; font-size: 0.82rem; color: var(--muted);
    }
    a { color: var(--accent); }
    @media print { .theme-group { display: none; } }
  </style>
</head>
<body>
  <header>
    <div>
      <h1>Informe Técnico de Confiabilidad de Planta</h1>
      <div class="meta">Generado el {{ generated_at }} con plant-reliability</div>
    </div>
    <div class="theme-group" role="group" aria-label="Tema del informe">
      <button type="button" class="theme-btn" data-theme-choice="system" aria-pressed="true">Sistema</button>
      <button type="button" class="theme-btn" data-theme-choice="light" aria-pressed="false">Claro</button>
      <button type="button" class="theme-btn" data-theme-choice="dark" aria-pressed="false">Oscuro</button>
    </div>
  </header>

  <h2>1. Evaluación de Calidad de Datos</h2>
  <table>
    <thead>
      <tr><th>Indicador de calidad</th><th class="num">Valor</th></tr>
    </thead>
    <tbody>
      <tr><td>Filas importadas</td><td class="num">{{ dq.rows_imported }}</td></tr>
      <tr><td>Registros válidos</td><td class="num">{{ dq.valid_records }}</td></tr>
      <tr><td>Completitud de fechas</td><td class="num">{{ "%.1f"|format(dq.timestamp_completeness) }} %</td></tr>
      <tr><td>Completitud de identificación de activos</td><td class="num">{{ "%.1f"|format(dq.asset_id_completeness) }} %</td></tr>
      <tr><td>Completitud de modos de falla</td><td class="num">{{ "%.1f"|format(dq.failure_mode_completeness) }} %</td></tr>
    </tbody>
  </table>

  {% if dq.issues %}
  <h3>Incidencias detectadas</h3>
  <ul class="issue-list">
    {% for issue in dq.issues %}
      <li>
        <span class="sev-{{ issue.severity.value | lower }}">[{{ issue.severity.value }}]</span>
        {{ issue.description }}
        {% if issue.remediation %}<br><span class="meta">Recomendación: {{ issue.remediation }}</span>{% endif %}
      </li>
    {% endfor %}
  </ul>
  {% endif %}

  <h2>2. Activos Críticos (Top 10 Bad Actors)</h2>
  <table>
    <thead>
      <tr>
        <th>Activo</th>
        <th class="num">Score compuesto</th>
        <th class="num">Fallas</th>
        <th class="num">Downtime (h)</th>
        <th class="num">Costo ($)</th>
      </tr>
    </thead>
    <tbody>
      {% for actor in bad_actors %}
      <tr>
        <td><strong>{{ actor.asset_id }}</strong></td>
        <td class="num">{{ "%.3f"|format(actor.composite_score) }}</td>
        <td class="num">{{ actor.failure_frequency }}</td>
        <td class="num">{{ "%.1f"|format(actor.downtime_hours) }}</td>
        <td class="num">${{ "%.2f"|format(actor.maintenance_cost) }}</td>
      </tr>
      {% endfor %}
    </tbody>
  </table>

  <h2>3. Métricas de Confiabilidad (Top 5 Activos)</h2>
  <table>
    <thead>
      <tr>
        <th>Activo</th>
        <th class="num">MTBF (h)</th>
        <th class="num">MTTR (h)</th>
        <th class="num">Disponibilidad (%)</th>
        <th>Observaciones</th>
      </tr>
    </thead>
    <tbody>
      {% for res in metrics %}
      <tr>
        <td><strong>{{ res.asset_id }}</strong></td>
        <td class="num">{{ "%.1f"|format(res.mtbf) if res.mtbf is not none else "N/D" }}</td>
        <td class="num">{{ "%.1f"|format(res.mttr) if res.mttr is not none else "N/D" }}</td>
        <td class="num">{{ "%.2f"|format(res.availability) if res.availability is not none else "N/D" }}</td>
        <td class="meta">{{ res.note or "OK" }}</td>
      </tr>
      {% endfor %}
    </tbody>
  </table>

  <footer>
    Generado localmente por <strong>plant-reliability</strong> — Obra propia dedicada al
    <a href="https://creativecommons.org/publicdomain/zero/1.0/">Dominio Público (CC0 1.0 Universal)</a>.
  </footer>

  <script>
    document.querySelectorAll("[data-theme-choice]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var choice = btn.getAttribute("data-theme-choice");
        document.documentElement.setAttribute("data-theme", choice);
        document.querySelectorAll("[data-theme-choice]").forEach(function (b) {
          b.setAttribute("aria-pressed", b === btn ? "true" : "false");
        });
      });
    });
  </script>
</body>
</html>
"""


def generate_html_report(
    dq_report: DataQualityReport,
    bad_actors: list[BadActorScore],
    timelines: dict[str, AssetTimeline],
    events: list,
    output_path: str,
):
    env = Environment(loader=BaseLoader(), autoescape=True)
    template = env.from_string(HTML_TEMPLATE)

    metrics = []
    for actor in bad_actors[:5]:
        tl = timelines.get(actor.asset_id)
        if tl:
            mtbf = calculate_mtbf(tl, events)
            mttr = calculate_mttr(events, actor.asset_id)
            avail = calculate_availability(tl)
            notes = [
                msg
                for msg in (
                    mtbf.error,
                    mtbf.warning,
                    mttr.error,
                    avail.error,
                )
                if msg
            ]
            metrics.append(
                {
                    "asset_id": actor.asset_id,
                    "mtbf": mtbf.value,
                    "mttr": mttr.value,
                    "availability": avail.value,
                    "note": " | ".join(notes),
                }
            )

    html_content = template.render(
        generated_at=datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
        dq=dq_report,
        bad_actors=bad_actors[:10],
        metrics=metrics,
    )

    with open(output_path, "w", encoding="utf-8") as f:
        f.write(html_content)

    return output_path
