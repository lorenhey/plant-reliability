# plant-reliability

[![GitHub Pages](https://img.shields.io/badge/GitHub%20Pages-Live%20Suite-emerald?style=for-the-badge&logo=github)](https://lorenhey.github.io/plant-reliability/)
[![ISO Standard](https://img.shields.io/badge/Norma-ISO%2014224-blue?style=for-the-badge)](https://www.iso.org/standard/64076.html)
[![SMRP Standard](https://img.shields.io/badge/Standard-SMRP%20Best%20Practices-orange?style=for-the-badge)](https://smrp.org/)
[![License](https://img.shields.io/badge/License-MIT-amber?style=for-the-badge)](LICENSE)

`plant-reliability` transforma registros imperfectos de mantenimiento (CMMS / SAP PM / Maximo) en ingeniería de confiabilidad rigurosa, reproducible y auditable.

## Principio Fundamental

> **«Una métrica de confiabilidad es inútil si el ingeniero de planta no puede explicar exactamente cómo fue calculada.»**

En `plant-reliability`, cada resultado es auditable. Para cualquier métrica calculada podés inspeccionar sus fórmulas, deducciones aritméticas paso a paso, exclusiones de datos y supuestos normativos ("Explain Mode").

🌐 **Suite Web Interactiva en Vivo en GitHub Pages:** [https://lorenhey.github.io/plant-reliability/](https://lorenhey.github.io/plant-reliability/)

---

## Características Principales

*   **Centro de Confiabilidad y Métricas (ISO 14224 / SMRP)**:
    *   $MTBF$ (Mean Time Between Failures): tiempo neto de operación ($Uptime$) por falla reparable.
    *   $MTTR$ (Mean Time To Repair): tiempo medio de reparación efectiva en eventos con fecha de fin válida.
    *   Disponibilidad Técnica Inherente ($A = \frac{Uptime}{Uptime + Downtime} \times 100\%$).
    *   $OEE$ (Overall Equipment Effectiveness) con descomposición en Disponibilidad, Rendimiento y Calidad.
    *   Tasa instantánea de falla $\lambda = 1 / MTBF$.
*   **Explain Mode (Modo Explicación)**:
    *   Desglose transparente paso a paso de cada cálculo para auditorías internas y certificaciones.
*   **Análisis de Distribución de Weibull (2 Parámetros)**:
    *   Estimación del factor de forma $\beta$ (Shape) y vida característica $\eta$ (Scale) mediante rangos medianos de Bernard.
    *   Diagnóstico automático del régimen físico en la Curva de la Bañera:
        *   $\beta < 0.95$: Mortalidad infantil / fallas tempranas de arranque.
        *   $0.95 \le \beta \le 1.05$: Fallas aleatorias operacionales ($\lambda$ constante).
        *   $\beta > 1.05$: Zona de desgaste, envejecimiento y fatiga de materiales.
    *   Graficación interactiva de $R(t)$, $h(t)$ y papel de probabilidad linealizado.
*   **Optimización de Políticas de Mantenimiento Preventivo**:
    *   Evaluación económica de *Run-to-Failure* vs *Optimal Age Replacement*.
    *   Determinación del intervalo óptimo $t_p^*$ que minimiza el costo horario total $C(t_p)$.
    *   Cuantificación del ahorro porcentual frente al mantenimiento reactivo.
*   **Bad Actors & Activos Críticos**:
    *   Score compuesto multidimensional ponderado (Frecuencia 30%, Downtime 40%, Costo 20%, Cronicidad 10%).
*   **Diagrama de Pareto 80/20**:
    *   Análisis por equipo, modo de falla o tipo de mantenimiento con curva acumulada de Lorenz.
*   **Detección de Fallas Crónicas**:
    *   Identificación de modos de falla repetidos en ventanas cortas (evidencia de que no se resolvió la causa raíz).
*   **Multi-interfaz**: API de Python, CLI interactiva (`plant-reliability`), dashboard local en Streamlit y suite web zero-backend en GitHub Pages.

---

## Suite Web Interactiva (GitHub Pages)

Accedé directamente desde el navegador sin instalar librerías:
👉 **[https://lorenhey.github.io/plant-reliability/](https://lorenhey.github.io/plant-reliability/)**

1. **Centro de Confiabilidad**: Selector de activos, KPIs y drawer lateral "Explain Mode".
2. **Análisis de Weibull**: Curvas de confiabilidad $R(t)$, tasa de falla $h(t)$ y papel de probabilidad.
3. **Políticas de Mantenimiento**: Ajuste de costos $C_{PM}$ y $C_{CM}$ con curva de optimización de ciclo de vida.
4. **Bad Actors**: Sliders de ponderación y ranking interactivo de equipos críticos.
5. **Pareto 80/20**: Filtrado por horas, costos o frecuencia.
6. **Fallas Crónicas**: Detección de repeticiones en ventanas configurables.
7. **Datos & CMMS / SAP**: Importador de CSVs propios y validación de calidad.
8. **Terminal CLI**: Emulador de comandos en el navegador.
9. **Tratado ISO 14224**: Fundamentos matemáticos con renderizado KaTeX.

---

## Instalación Local (Python)

```bash
git clone https://github.com/lorenhey/plant-reliability.git
cd plant-reliability
pip install -e .
```

---

## Uso Rápido (CLI)

```bash
# Cargar el dataset de demostración
plant-reliability demo

# Analizar un archivo de mantenimiento
plant-reliability analyze maintenance.csv

# Explicar paso a paso una métrica para un activo
plant-reliability explain MTBF P-101 maintenance.csv

# Ejecutar el ajuste de Weibull
plant-reliability weibull P-101

# Identificar los activos más críticos (Bad Actors)
plant-reliability bad-actors

# Generar un reporte HTML autónomo
plant-reliability report maintenance.csv --output report.html

# Iniciar el dashboard local interactivo
plant-reliability serve
```

---

## Formato de Datos de Entrada (CSV / Excel)

El importador estándar reconoce automáticamente las siguientes columnas:
* `equipment`: Tag o identificador del activo (ej. `P-101`, `C-202`).
* `failure_start`: Fecha y hora de inicio de la falla (`YYYY-MM-DD HH:MM:SS`).
* `failure_end`: Fecha y hora de fin de reparación / puesta en marcha.
* `maintenance_type`: Tipo de intervención (`CORRECTIVE`, `PREVENTIVE`, `INSPECTION`).
* `failure_mode`: Modo de falla (`BEARING_FAIL`, `SEAL_LEAK`, `VIBRATION`, etc.).
* `cost`: Costo total de repuestos y mano de obra.
* `work_order`: Número de orden de trabajo (ej. `WO-94664`).

---

## Estructura del Repositorio

*   `index.html`: Suite web interactiva para GitHub Pages.
*   `css/style.css`: Estilos visuales de control room industrial.
*   `js/`: Motor analítico de confiabilidad, Weibull, datasets demo y renderizador SVG.
*   `src/plant_reliability/core/`: Dominio, métricas auditables y reconstrucción de líneas de tiempo.
*   `src/plant_reliability/analysis/`: Weibull, políticas de mantenimiento, Pareto, Bad Actors y tendencias.
*   `src/plant_reliability/cli/`: Interfaz de línea de comandos `plant-reliability`.
*   `src/plant_reliability/ui/`: Interfaz gráfica interactiva en Streamlit.
*   `tests/`: Pruebas unitarias completas de análisis y métricas de confiabilidad.
*   `.github/workflows/deploy.yml`: Automatización de despliegue a GitHub Pages en branch `master`.

---

## Licencia

[MIT License](LICENSE) &mdash; Desarrollado por **Loren** ([@lorenhey](https://github.com/lorenhey)).
