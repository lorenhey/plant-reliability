"""Interfaz web local en Streamlit para plant-reliability (ES / EN). / Local Streamlit web interface for plant-reliability (ES / EN)."""

import io
from datetime import datetime
from pathlib import Path

import pandas as pd
import plotly.express as px
import plotly.graph_objects as go
import streamlit as st

from plant_reliability.analysis.bad_actors.engine import (
    BadActorConfig,
    identify_bad_actors,
)
from plant_reliability.analysis.maintenance_policy.engine import (
    evaluate_maintenance_policies,
)
from plant_reliability.analysis.pareto.engine import analyze_pareto
from plant_reliability.analysis.recurrence.engine import detect_chronic_failures
from plant_reliability.analysis.trends.engine import analyze_trends
from plant_reliability.analysis.weibull.engine import analyze_weibull
from plant_reliability.core.metrics.definitions import (
    calculate_availability,
    calculate_mtbf,
    calculate_mttr,
    calculate_oee,
)
from plant_reliability.core.timeline.reconstruction import reconstruct_timeline
from plant_reliability.core.validation.data_quality import DataQualityEngine
from plant_reliability.importers.csv_importer import CsvImporter
from plant_reliability.importers.excel_importer import ExcelImporter
from plant_reliability.importers.mapping import ImportMapping

TEXT = {
    "ES": {
        "title": "Análisis de Confiabilidad de Planta",
        "sidebar_header": "Carga de Datos",
        "sidebar_intro": "Para empezar, podés descargar la plantilla o subir tu propio Excel/CSV.",
        "download_template": "Descargar Plantilla Excel",
        "upload_label": "Subir Archivo de Mantenimiento",
        "mapping_subheader": "Mapeo de Columnas (Reconocimiento Automático)",
        "mapping_info": "Revisá que las columnas de tu archivo coincidan con lo que necesita el motor. Si alguna no coincide, cambiala en los selectores.",
        "none_opt": "-- Ninguno --",
        "col_asset": "Equipo / Activo (Obligatorio)",
        "col_start": "Inicio de Falla (Obligatorio)",
        "col_end": "Fin de Reparación (Opcional)",
        "col_type": "Tipo Mantenimiento (Opcional)",
        "col_mode": "Modo de Falla (Opcional)",
        "col_cost": "Costo (Opcional)",
        "run_btn": "Ejecutar Análisis",
        "tabs": [
            "Calidad de Datos",
            "Activos Críticos",
            "Análisis de Pareto",
            "Tendencias",
            "Weibull y Políticas",
            "Fallas Crónicas",
            "Modo Explain y OEE",
        ],
        "dq_header": "Motor de Calidad de Datos",
        "dq_rows": "Filas Importadas",
        "dq_valid": "Registros Válidos",
        "dq_ts": "Fechas Completas",
        "dq_ok": "No se detectaron problemas de calidad de datos. Listo para analizar.",
        "ba_header": "Activos Críticos (Bad Actors)",
        "ba_cols": {
            "asset": "Equipo",
            "score": "Score de Riesgo",
            "failures": "Fallas",
            "downtime": "Horas Parado",
            "cost": "Costo ($)",
        },
        "pareto_header": "Análisis de Pareto",
        "pareto_dim": "Dimensión",
        "pareto_metric": "Métrica",
        "pareto_val": "Valor",
        "pareto_cum": "% Acumulado",
        "pareto_title": "Pareto: {metric} por {dimension}",
        "trends_header": "Tendencias de Equipos",
        "trends_select": "Seleccionar Equipo",
        "trends_mtbf": "{asset} - MTBF Mensual (Horas)",
        "trends_dt": "{asset} - Horas Parado por Mes",
        "weibull_header": "Weibull y Mantenimiento Preventivo",
        "weibull_select": "Equipo para Análisis Weibull",
        "weibull_beta": "Beta (Forma)",
        "weibull_eta": "Eta (Escala)",
        "policy_sub": "Comparación de Políticas (LCC)",
        "pm_cost": "Costo Intervención Preventiva ($)",
        "cm_cost": "Costo Intervención Correctiva / Falla ($)",
        "policy_cols": {
            "policy": "Política",
            "cost_rate": "Costo Esperado / Hora",
            "interval": "Intervalo Óptimo PM (h)",
        },
        "weibull_warn": "No hay suficientes datos de falla para {asset}. Se requieren al menos 3 intervalos de tiempo de operación hasta la falla.",
        "chronic_header": "Detección de Fallas Crónicas (Recurrencia)",
        "chronic_info": "Identifica modos de falla repetitivos o intervenciones que fallaron en resolver el problema a corto plazo.",
        "chronic_input": "Intervalo corto (horas) para considerar re-falla:",
        "chronic_ok": "No se detectaron patrones crónicos bajo estos parámetros.",
        "explain_header": "Modo Explain y OEE",
        "explain_intro": "Una métrica de confiabilidad no sirve si el ingeniero no puede explicar exactamente cómo se calculó.",
        "explain_select": "Seleccionar Equipo para auditar",
        "perf_input": "Rendimiento / Performance % (Opcional)",
        "qual_input": "Calidad / Quality % (Opcional)",
        "def_label": "Definición:",
        "eq_label": "Ecuación:",
        "comp_label": "Componentes Intermedios:",
        "empty_info": "Subí un archivo CSV o Excel con registros de mantenimiento para empezar.",
    },
    "EN": {
        "title": "Plant Reliability Analysis",
        "sidebar_header": "Data Upload",
        "sidebar_intro": "To get started, download the Excel template or upload your own CSV/Excel file.",
        "download_template": "Download Excel Template",
        "upload_label": "Upload Maintenance File",
        "mapping_subheader": "Column Mapping (Auto-Detection)",
        "mapping_info": "Verify that your file columns match the engine fields. Adjust any selector if needed.",
        "none_opt": "-- None --",
        "col_asset": "Equipment / Asset (Required)",
        "col_start": "Failure Start (Required)",
        "col_end": "Repair End (Optional)",
        "col_type": "Maintenance Type (Optional)",
        "col_mode": "Failure Mode (Optional)",
        "col_cost": "Cost (Optional)",
        "run_btn": "Run Analysis",
        "tabs": [
            "Data Quality",
            "Bad Actors",
            "Pareto Analysis",
            "Asset Trends",
            "Weibull & Policy",
            "Chronic Failures",
            "Explain Mode & OEE",
        ],
        "dq_header": "Data Quality Engine",
        "dq_rows": "Imported Rows",
        "dq_valid": "Valid Records",
        "dq_ts": "Complete Timestamps",
        "dq_ok": "No data quality issues detected. Ready to analyze.",
        "ba_header": "Bad Actors",
        "ba_cols": {
            "asset": "Asset",
            "score": "Risk Score",
            "failures": "Failures",
            "downtime": "Downtime (h)",
            "cost": "Cost ($)",
        },
        "pareto_header": "Pareto Analysis",
        "pareto_dim": "Dimension",
        "pareto_metric": "Metric",
        "pareto_val": "Value",
        "pareto_cum": "Cumulative %",
        "pareto_title": "Pareto: {metric} by {dimension}",
        "trends_header": "Asset Trends",
        "trends_select": "Select Asset",
        "trends_mtbf": "{asset} - Monthly MTBF (Hours)",
        "trends_dt": "{asset} - Monthly Downtime (Hours)",
        "weibull_header": "Weibull & Preventive Maintenance",
        "weibull_select": "Asset for Weibull Analysis",
        "weibull_beta": "Beta (Shape)",
        "weibull_eta": "Eta (Scale)",
        "policy_sub": "Policy Comparison (LCC)",
        "pm_cost": "Preventive Maintenance Cost ($)",
        "cm_cost": "Corrective / Failure Cost ($)",
        "policy_cols": {
            "policy": "Policy",
            "cost_rate": "Expected Cost / Hour",
            "interval": "Optimal PM Interval (h)",
        },
        "weibull_warn": "Not enough failure data for {asset}. At least 3 time-to-failure operating intervals are required.",
        "chronic_header": "Chronic Failure Detection (Recurrence)",
        "chronic_info": "Identifies repetitive failure modes or interventions that failed to resolve the issue in the short term.",
        "chronic_input": "Short interval (hours) to flag repeat failure:",
        "chronic_ok": "No chronic patterns detected under these parameters.",
        "explain_header": "Explain Mode & OEE",
        "explain_intro": "A reliability metric is useless if the engineer cannot explain exactly how it was calculated.",
        "explain_select": "Select Asset to audit",
        "perf_input": "Performance % (Optional)",
        "qual_input": "Quality % (Optional)",
        "def_label": "Definition:",
        "eq_label": "Equation:",
        "comp_label": "Intermediate Components:",
        "empty_info": "Upload a CSV or Excel file with maintenance records to begin.",
    },
}


def create_template_excel():
    df = pd.DataFrame(
        {
            "equipment": ["Bomba-01", "Motor-02"],
            "failure_start": ["2021-01-10 08:00", "2021-02-15 14:30"],
            "failure_end": ["2021-01-10 12:00", "2021-02-16 09:00"],
            "maintenance_type": ["CORRECTIVE", "PREVENTIVE"],
            "failure_mode": ["Rodamiento", "Lubricacion"],
            "cost": [1500, 200],
            "work_order": ["OT-101", "OT-102"],
        }
    )
    buffer = io.BytesIO()
    with pd.ExcelWriter(buffer, engine="openpyxl") as writer:
        df.to_excel(writer, index=False, sheet_name="Mantenimiento")
    return buffer.getvalue()


def run_ui():
    st.set_page_config(
        page_title="plant-reliability — Confiabilidad de Planta / Plant Reliability",
        layout="wide",
        initial_sidebar_state="expanded",
    )

    lang = st.sidebar.radio(
        "Idioma / Language", ["ES", "EN"], index=0, horizontal=True
    )
    t = TEXT[lang]

    st.title(t["title"])

    st.sidebar.header(t["sidebar_header"])
    st.sidebar.markdown(t["sidebar_intro"])
    st.sidebar.download_button(
        label=t["download_template"],
        data=create_template_excel(),
        file_name="plantilla_mantenimiento.xlsx",
        mime="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    )

    st.sidebar.divider()
    uploaded_file = st.sidebar.file_uploader(
        t["upload_label"], type=["csv", "xlsx", "xls"]
    )

    if uploaded_file is not None:
        file_ext = Path(uploaded_file.name).suffix.lower()

        # Read raw columns to map them
        if file_ext == ".csv":
            raw_df = pd.read_csv(uploaded_file, nrows=0)
        else:
            raw_df = pd.read_excel(uploaded_file, nrows=0)

        columns = list(raw_df.columns)
        none_opt = t["none_opt"]

        st.subheader(t["mapping_subheader"])
        st.info(t["mapping_info"])

        # Best-effort auto mapping
        def guess_col(possible_names):
            for p in possible_names:
                for c in columns:
                    if p.lower() in c.lower():
                        return c
            return None if columns else ""

        col1, col2, col3 = st.columns(3)
        with col1:
            asset_col = st.selectbox(
                t["col_asset"],
                columns,
                index=columns.index(guess_col(["equip", "asset", "maquina", "tag"]))
                if guess_col(["equip", "asset", "maquina", "tag"])
                else 0,
            )
            start_col = st.selectbox(
                t["col_start"],
                columns,
                index=columns.index(guess_col(["start", "inicio", "falla"]))
                if guess_col(["start", "inicio", "falla"])
                else 0,
            )
        with col2:
            end_col = st.selectbox(
                t["col_end"],
                [none_opt] + columns,
                index=(columns.index(guess_col(["end", "fin", "reparacion"])) + 1)
                if guess_col(["end", "fin", "reparacion"])
                else 0,
            )
            type_col = st.selectbox(
                t["col_type"],
                [none_opt] + columns,
                index=(columns.index(guess_col(["type", "tipo", "mantenimiento"])) + 1)
                if guess_col(["type", "tipo", "mantenimiento"])
                else 0,
            )
        with col3:
            mode_col = st.selectbox(
                t["col_mode"],
                [none_opt] + columns,
                index=(
                    columns.index(guess_col(["mode", "modo", "causa", "sintoma"])) + 1
                )
                if guess_col(["mode", "modo", "causa", "sintoma"])
                else 0,
            )
            cost_col = st.selectbox(
                t["col_cost"],
                [none_opt] + columns,
                index=(columns.index(guess_col(["cost", "precio"])) + 1)
                if guess_col(["cost", "precio"])
                else 0,
            )

        if st.button(t["run_btn"], type="primary"):
            # Prepare mapping
            mapping = ImportMapping(
                asset_id=asset_col,
                start_time=start_col,
                end_time=end_col if end_col != none_opt else None,
                maintenance_type=type_col if type_col != none_opt else None,
                failure_mode=mode_col if mode_col != none_opt else None,
                cost=cost_col if cost_col != none_opt else None,
            )

            temp_path = Path(f"temp_upload{file_ext}")
            with open(temp_path, "wb") as f:
                f.write(uploaded_file.getbuffer())

            importer = (
                CsvImporter(mapping) if file_ext == ".csv" else ExcelImporter(mapping)
            )
            events, raw_count = importer.read_file(str(temp_path))

            st.divider()

            tab1, tab2, tab3, tab4, tab5, tab6, tab7 = st.tabs(t["tabs"])

            start_time = min(
                (e.start_time for e in events if e.start_time), default=datetime.now()
            )
            end_time = max(
                (e.end_time or e.start_time for e in events if e.start_time),
                default=datetime.now(),
            )
            assets = list({e.asset_id for e in events if e.asset_id})
            timelines = {
                a: reconstruct_timeline(a, events, start_time, end_time) for a in assets
            }

            with tab1:
                st.header(t["dq_header"])
                engine = DataQualityEngine()
                dq = engine.evaluate_events(events, raw_count)

                c1, c2, c3 = st.columns(3)
                c1.metric(t["dq_rows"], dq.rows_imported)
                c2.metric(t["dq_valid"], dq.valid_records)
                c3.metric(t["dq_ts"], f"{dq.timestamp_completeness:.1f}%")

                if dq.issues:
                    for issue in dq.issues:
                        st.warning(f"**{issue.severity.value}**: {issue.description}")
                else:
                    st.success(t["dq_ok"])

            with tab2:
                st.header(t["ba_header"])
                bad_actors = identify_bad_actors(events, timelines, BadActorConfig())
                if bad_actors:
                    bc = t["ba_cols"]
                    df_actors = pd.DataFrame(
                        [
                            {
                                bc["asset"]: a.asset_id,
                                bc["score"]: round(a.composite_score, 3),
                                bc["failures"]: a.failure_frequency,
                                bc["downtime"]: round(a.downtime_hours, 1),
                                bc["cost"]: round(a.maintenance_cost, 2),
                            }
                            for a in bad_actors
                        ]
                    )
                    st.dataframe(df_actors, use_container_width=True)

            with tab3:
                st.header(t["pareto_header"])
                col_p1, col_p2 = st.columns(2)
                dimension = col_p1.selectbox(
                    t["pareto_dim"], ["asset_id", "failure_mode"]
                )
                metric = col_p2.selectbox(
                    t["pareto_metric"], ["downtime_hours", "event_count", "cost"]
                )

                pareto_res = analyze_pareto(events, dimension, metric)
                if pareto_res.items:
                    df_pareto = pd.DataFrame([i.model_dump() for i in pareto_res.items])

                    fig = go.Figure()
                    fig.add_trace(
                        go.Bar(
                            x=df_pareto["category"],
                            y=df_pareto["value"],
                            name=t["pareto_val"],
                            yaxis="y1",
                        )
                    )
                    fig.add_trace(
                        go.Scatter(
                            x=df_pareto["category"],
                            y=df_pareto["cumulative_percentage"],
                            name=t["pareto_cum"],
                            mode="lines+markers",
                            yaxis="y2",
                            line={"color": "red"},
                        )
                    )
                    fig.update_layout(
                        title=t["pareto_title"].format(
                            metric=metric, dimension=dimension
                        ),
                        yaxis={"title": t["pareto_val"], "side": "left"},
                        yaxis2={
                            "title": t["pareto_cum"],
                            "side": "right",
                            "overlaying": "y",
                            "range": [0, 105],
                        },
                        hovermode="x unified",
                    )
                    st.plotly_chart(fig, use_container_width=True)

            with tab4:
                st.header(t["trends_header"])
                selected_asset = st.selectbox(t["trends_select"], assets)

                if selected_asset:
                    trends = analyze_trends(
                        selected_asset, events, start_time, end_time, period="M"
                    )
                    if trends:
                        df_trends = pd.DataFrame([t_row.model_dump() for t_row in trends])

                        fig_mtbf = px.line(
                            df_trends,
                            x="period",
                            y="mtbf_hours",
                            title=t["trends_mtbf"].format(asset=selected_asset),
                            markers=True,
                        )
                        st.plotly_chart(fig_mtbf, use_container_width=True)

                        fig_dt = px.bar(
                            df_trends,
                            x="period",
                            y="downtime_hours",
                            title=t["trends_dt"].format(asset=selected_asset),
                            color_discrete_sequence=["indianred"],
                        )
                        st.plotly_chart(fig_dt, use_container_width=True)

            with tab5:
                st.header(t["weibull_header"])
                weibull_asset = st.selectbox(
                    t["weibull_select"], assets, key="w_asset"
                )

                tl = timelines[weibull_asset]
                ttf_list = [
                    i.duration_hours
                    for i in tl.intervals
                    if i.state == "RUNNING" and i.duration_hours > 0
                ]

                if len(ttf_list) >= 3:
                    weibull_res = analyze_weibull(ttf_list)
                    if weibull_res:
                        c1, c2 = st.columns(2)
                        c1.metric(t["weibull_beta"], f"{weibull_res.beta_shape:.3f}")
                        c2.metric(t["weibull_eta"], f"{weibull_res.eta_scale:.1f} h")
                        st.info(weibull_res.interpretation)
                        for w in weibull_res.warnings:
                            st.warning(w)

                        st.subheader(t["policy_sub"])
                        pm_cost = st.number_input(t["pm_cost"], value=1000.0)
                        cm_cost = st.number_input(t["cm_cost"], value=5000.0)

                        policies = evaluate_maintenance_policies(
                            weibull_res, pm_cost, cm_cost
                        )
                        pc = t["policy_cols"]
                        df_policies = pd.DataFrame(
                            [
                                {
                                    pc["policy"]: p.policy_name,
                                    pc["cost_rate"]: round(
                                        p.expected_cost_per_unit_time, 2
                                    ),
                                    pc["interval"]: round(p.optimal_pm_interval, 1)
                                    if p.optimal_pm_interval > 0
                                    else "N/A",
                                }
                                for p in policies
                            ]
                        )
                        st.dataframe(df_policies, use_container_width=True)
                else:
                    st.warning(t["weibull_warn"].format(asset=weibull_asset))

            with tab6:
                st.header(t["chronic_header"])
                st.info(t["chronic_info"])

                short_int = st.number_input(t["chronic_input"], value=72.0)

                patterns = detect_chronic_failures(
                    events, short_interval_hours=short_int
                )

                if patterns:
                    for p in patterns:
                        if p.severity == "ERROR":
                            st.error(
                                f"**{p.asset_id}** - {p.pattern_type}: {p.description}"
                            )
                        else:
                            st.warning(
                                f"**{p.asset_id}** - {p.pattern_type}: {p.description}"
                            )
                else:
                    st.success(t["chronic_ok"])

            with tab7:
                st.header(t["explain_header"])
                st.markdown(t["explain_intro"])

                explain_asset = st.selectbox(
                    t["explain_select"], assets, key="e_asset"
                )

                c_oee1, c_oee2 = st.columns(2)
                perf_input = c_oee1.number_input(
                    t["perf_input"],
                    min_value=0.0,
                    max_value=100.0,
                    value=100.0,
                )
                qual_input = c_oee2.number_input(
                    t["qual_input"], min_value=0.0, max_value=100.0, value=100.0
                )

                tl_exp = timelines[explain_asset]
                avail = calculate_availability(tl_exp)
                mtbf = calculate_mtbf(tl_exp, events)
                mttr = calculate_mttr(events, explain_asset)
                oee = calculate_oee(avail, perf_input / 100.0, qual_input / 100.0)

                st.divider()

                for metric_res in [avail, mtbf, mttr, oee]:
                    st.subheader(f"{metric_res.name} - {explain_asset}")
                    if metric_res.error:
                        st.error(metric_res.error)
                    else:
                        st.metric(
                            metric_res.name,
                            f"{metric_res.value:.2f} {metric_res.units}",
                        )
                        if metric_res.warning:
                            st.warning(metric_res.warning)

                        st.markdown(f"**{t['def_label']}** {metric_res.definition}")
                        st.markdown(f"**{t['eq_label']}** `{metric_res.equation}`")

                        st.markdown(f"**{t['comp_label']}**")
                        st.json(metric_res.components)
                        st.divider()

    else:
        st.info(t["empty_info"])


if __name__ == "__main__":
    run_ui()
