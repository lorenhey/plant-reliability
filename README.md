# plant-reliability

`plant-reliability` transforma registros imperfectos de mantenimiento (CSV o Excel exportados de CMMS, ERP o planillas de planta) en ingeniería de confiabilidad reproducible y auditable.

Interfaz web estática (procesamiento 100 % local en el navegador): [https://lorenhey.github.io/plant-reliability/](https://lorenhey.github.io/plant-reliability/)

## Principio fundamental

> «Una métrica de confiabilidad es inútil si el ingeniero no puede explicar exactamente cómo fue calculada.»

Cada resultado relevante expone su ecuación, ventana de análisis, variables intermedias, eventos incluidos y exclusiones («Modo Explicación» / `explain`). Si faltan datos necesarios (por ejemplo, fechas de puesta en servicio o factores de Rendimiento y Calidad para OEE), el motor lo informa en lugar de inventar supuestos ocultos.

## Capacidades principales

- **Auditoría de calidad de datos:** detecta fechas faltantes, duraciones negativas (`failure_end < failure_start`) y eventos sin modo de falla antes de confiar en las estadísticas.
- **Reconstrucción de líneas de tiempo:** calcula tiempos operativos y de parada a partir de los eventos registrados por activo.
- **Métricas ISO 14224 / SMRP:** MTBF, MTTR, disponibilidad, tasa de falla (`λ = 1 / MTBF`) y OEE (solo calcula Disponibilidad cuando no se proveen Rendimiento y Calidad).
- **Análisis de Weibull (2 parámetros):** estimación de factor de forma (`β`), vida característica (`η`), MTTF teórico, bondad de ajuste (`R²`) y gráficos de `R(t)`, `h(t)` y papel de probabilidad.
- **Políticas de mantenimiento (PM vs. RTF):** comparación de costo horario esperado entre operar hasta la falla y reemplazo preventivo por edad (`t_p*`).
- **Activos críticos (Bad Actors):** puntaje compuesto con pesos ajustables (frecuencia, downtime, costo y cronicidad) junto con las dimensiones crudas.
- **Pareto 80/20:** agrupación por activo, modo de falla o tipo de mantenimiento según horas de parada, costo o cantidad de eventos.
- **Fallas crónicas:** detección de recurrencia temporal de modos de falla dentro de una ventana configurable.
- **Informes HTML autónomos:** exportación local para compartir o imprimir, sin dependencias externas.

## Interfaz web (GitHub Pages)

Disponible en [https://lorenhey.github.io/plant-reliability/](https://lorenhey.github.io/plant-reliability/) en HTML, CSS y JavaScript puros, sin CDNs externos ni envío de datos a servidores:

1. **Resumen y métricas:** indicadores del activo en foco, parámetros opcionales de OEE, panel auditable «Auditar» y tabla comparativa de todos los activos.
2. **Análisis de Weibull:** parámetros `β`, `η`, `MTTF`, `R²`, advertencias por tamaño de muestra y exportación de gráficos en SVG.
3. **Políticas PM vs. RTF:** ajuste de costos `C_PM` y `C_CM` con curva de costo horario esperado `C(t_p)`.
4. **Activos críticos:** ponderación interactiva y tabla multidimensional.
5. **Pareto 80/20:** gráfico y tabla filtrables por dimensión y métrica.
6. **Fallas crónicas:** detección de repeticiones en ventana configurable.
7. **Datos e importación CSV:** reporte de calidad, carga de archivos `.csv` locales o pegado directo, y restauración del dataset sintético de demostración.
8. **Metodología y CLI:** definiciones matemáticas, convenciones adoptadas y comandos reales del paquete Python.

La interfaz incluye selector de apariencia **Sistema / Claro / Oscuro** (por defecto **Sistema**, con temas blanco y negro clásicos).

## Instalación local (Python)

Requiere Python 3.10+ (se recomienda `uv` o `pip`):

```bash
git clone https://github.com/lorenhey/plant-reliability.git
cd plant-reliability
pip install -e .
```

Con `uv`:

```bash
uv sync
uv run pytest
```

## Uso rápido desde CLI

```bash
# Generar y analizar el dataset sintético de demostración
plant-reliability demo

# Validar calidad de datos en un archivo propio (CSV o Excel)
plant-reliability validate mantenimiento.xlsx

# Ejecutar análisis de Bad Actors
plant-reliability analyze mantenimiento.csv

# Auditar paso a paso una métrica (MTBF, MTTR o AVAILABILITY)
plant-reliability explain MTBF P-101 demo_dataset.csv

# Generar un informe técnico HTML autónomo
plant-reliability report demo_dataset.csv --output informe.html

# Iniciar la interfaz local en Streamlit
plant-reliability serve
```

## Formato de datos de entrada (CSV / Excel)

Columnas reconocidas por defecto:

- `equipment`: identificador o tag del activo (ej. `P-101`, `C-201`).
- `failure_start`: inicio de falla (`YYYY-MM-DD HH:MM:SS`).
- `failure_end`: devolución a servicio / fin de reparación.
- `maintenance_type`: tipo de intervención (`CORRECTIVE`, `PREVENTIVE`, `INSPECTION`).
- `failure_mode`: código o descripción del modo de falla (ej. `BEARING_FAIL`, `SEAL_LEAK`).
- `cost`: costo total de la intervención.
- `work_order`: identificador de orden de trabajo (ej. `WO-94664`).

## Estructura del repositorio

- `index.html`, `css/style.css`, `js/`: aplicación web estática (GitHub Pages), 100 % código propio sin CDNs.
- `src/plant_reliability/core/`: modelo de dominio, reconstrucción de líneas de tiempo, métricas y validación de calidad.
- `src/plant_reliability/analysis/`: motores de Weibull, políticas de mantenimiento, Pareto, Bad Actors, tendencias y recurrencia.
- `src/plant_reliability/importers/`: importadores CSV y Excel con perfiles de mapeo.
- `src/plant_reliability/reporting/`: generador de informes técnicos HTML autónomos.
- `src/plant_reliability/cli/`: comandos de terminal `plant-reliability`.
- `src/plant_reliability/ui/`: interfaz local en Streamlit.
- `tests/`: pruebas unitarias y de regresión.

## Privacidad y datos de demostración

Todo el procesamiento ocurre localmente. El dataset incluido (`demo_dataset.csv` y `js/plant-data.js`) es completamente sintético y no corresponde a ninguna planta real.

## Licencia — Dominio Público (CC0 1.0 Universal)

Toda la obra original contenida en este repositorio (código fuente Python, tests, interfaz web estática HTML/CSS/JS, dataset sintético de demostración y documentación) se dedica al **Dominio Público** bajo **[CC0 1.0 Universal (CC0-1.0)](https://creativecommons.org/publicdomain/zero/1.0/)**. Consultá el texto legal completo en [LICENSE](LICENSE).

Las dependencias externas de Python declaradas en [pyproject.toml](pyproject.toml) (como `numpy`, `pandas`, `scipy`, `pydantic`, `openpyxl`, `jinja2`, `plotly`, `matplotlib`, `streamlit`, `typer`, `pyyaml`, `pytest` y `ruff`) no forman parte de esta dedicación y conservan sus respectivas licencias originales.
