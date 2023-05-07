# plant-reliability

[Español](#español) · [English](#english)

---

## Español

Herramienta local en Python para analizar registros de mantenimiento industrial (CSV y Excel) y calcular indicadores de confiabilidad.

Todo el procesamiento se ejecuta de forma local, sin servicios externos.

### Funcionalidades

- Validación básica de datos de entrada (fechas faltantes, duraciones negativas, modos de falla sin clasificar).
- Reconstrucción de líneas de tiempo por equipo (operación y parada).
- Cálculo de MTBF, MTTR, disponibilidad y OEE (solo disponibilidad si faltan rendimiento y calidad).
- Ajuste de distribución de Weibull de 2 parámetros (`beta`, `eta`, MTTF).
- Comparación económica entre mantenimiento correctivo (run-to-failure) y reemplazo preventivo por edad.
- Ranking de equipos críticos (bad actors), análisis de Pareto, tendencias periódicas y detección de fallas recurrentes.
- Exportación de reportes en HTML e interfaz local en Streamlit.

### Requisitos e instalación

Python 3.10 o superior.

```bash
git clone https://github.com/lorenhey/plant-reliability.git
cd plant-reliability
pip install -e .
```

Con `uv`:

```bash
uv sync
```

### Uso (CLI)

```bash
# Generar y analizar el conjunto de datos sintético de ejemplo
plant-reliability demo

# Validar un archivo CSV o Excel
plant-reliability validate mantenimiento.xlsx

# Calcular ranking de equipos críticos
plant-reliability analyze mantenimiento.csv

# Mostrar el desglose del cálculo de una métrica (MTBF, MTTR o AVAILABILITY)
plant-reliability explain MTBF P-101 demo_dataset.csv

# Generar un reporte HTML
plant-reliability report demo_dataset.csv --output reporte.html

# Abrir la interfaz local (Streamlit)
plant-reliability serve
```

### Formato de entrada

Columnas reconocidas por defecto en CSV y Excel:

- `equipment`: identificador del equipo (ej. `P-101`)
- `failure_start`: inicio de falla (`YYYY-MM-DD HH:MM:SS`)
- `failure_end`: fin de reparación / vuelta a servicio
- `maintenance_type`: `CORRECTIVE`, `PREVENTIVE` o `INSPECTION`
- `failure_mode`: código o nombre del modo de falla
- `cost`: costo de la intervención
- `work_order`: número de orden de trabajo

El archivo `demo_dataset.csv` incluido contiene únicamente datos sintéticos.

### Pruebas

```bash
uv run pytest
```

### Licencia

El código propio, tests, datos sintéticos y documentación de este repositorio se dedican al dominio público bajo [CC0 1.0 Universal](https://creativecommons.org/publicdomain/zero/1.0/) (ver [LICENSE](LICENSE)).

Las dependencias externas declaradas en [pyproject.toml](pyproject.toml) conservan sus respectivas licencias originales.

---

## English

Local Python tool for analyzing industrial maintenance logs (CSV and Excel) and computing reliability indicators.

All processing runs locally with no external services.

### Features

- Basic input data validation (missing timestamps, negative durations, unclassified failure modes).
- Per-asset timeline reconstruction (running and downtime intervals).
- Calculation of MTBF, MTTR, availability, and OEE (availability-only when performance and quality are missing).
- Two-parameter Weibull distribution fitting (`beta`, `eta`, MTTF).
- Economic comparison between run-to-failure corrective maintenance and age-based preventive replacement.
- Critical asset ranking (bad actors), Pareto analysis, periodic trends, and chronic/recurrent failure detection.
- HTML report export and local Streamlit interface.

### Requirements and installation

Python 3.10 or higher.

```bash
git clone https://github.com/lorenhey/plant-reliability.git
cd plant-reliability
pip install -e .
```

With `uv`:

```bash
uv sync
```

### Usage (CLI)

```bash
# Generate and analyze the synthetic sample dataset
plant-reliability demo

# Validate a CSV or Excel file
plant-reliability validate mantenimiento.xlsx

# Compute the critical asset (bad actors) ranking
plant-reliability analyze mantenimiento.csv

# Show the step-by-step calculation breakdown for a metric (MTBF, MTTR, or AVAILABILITY)
plant-reliability explain MTBF P-101 demo_dataset.csv

# Generate an HTML report
plant-reliability report demo_dataset.csv --output reporte.html

# Launch the local web interface (Streamlit)
plant-reliability serve
```

### Input format

Default recognized columns in CSV and Excel:

- `equipment`: asset identifier (e.g. `P-101`)
- `failure_start`: failure start timestamp (`YYYY-MM-DD HH:MM:SS`)
- `failure_end`: repair end / return to service timestamp
- `maintenance_type`: `CORRECTIVE`, `PREVENTIVE`, or `INSPECTION`
- `failure_mode`: failure mode code or name
- `cost`: intervention cost
- `work_order`: work order number

The included `demo_dataset.csv` file contains synthetic data only.

### Tests

```bash
uv run pytest
```

### License

Original code, tests, synthetic data, and documentation in this repository are dedicated to the public domain under [CC0 1.0 Universal](https://creativecommons.org/publicdomain/zero/1.0/) (see [LICENSE](LICENSE)).

External dependencies declared in [pyproject.toml](pyproject.toml) retain their respective original licenses.
