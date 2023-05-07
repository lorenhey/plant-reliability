# Plantilla de Pull Request / Pull Request Template

[Español](#español) · [English](#english)

---

## Español

### Descripción
<!-- Describí los cambios introducidos por este pull request. -->

### Motivación y contexto
<!-- ¿Por qué es necesario este cambio? ¿Qué problema resuelve? -->

### Lista de verificación de integridad ingenieril
- [ ] Los cálculos son matemáticamente defendibles y están referenciados si son complejos.
- [ ] No se fabricó información faltante (por ejemplo, asumir 0 horas de parada cuando el dato es nulo).
- [ ] Los mensajes de error son accionables y guían al usuario sobre cómo corregir sus datos.
- [ ] Se incluyeron pruebas unitarias determinísticas para toda nueva métrica de confiabilidad.
- [ ] Se actualizó el modo Explain (si corresponde) para que el usuario pueda auditar el cálculo.
- [ ] El código es limpio, tipado y respeta la arquitectura existente.

---

## English

### Description
<!-- Describe the changes introduced by this pull request. -->

### Motivation and Context
<!-- Why is this change required? What problem does it solve? -->

### Engineering Integrity Checklist
- [ ] My calculations are mathematically defensible and referenced if complex.
- [ ] I have not fabricated missing information (e.g., assuming 0 downtime when null).
- [ ] Error messages are actionable and guide the user on how to fix their data.
- [ ] I have included deterministic unit tests for any new reliability metric.
- [ ] I have updated the Explain Mode (if applicable) so the user can audit the calculation.
- [ ] The code is clean, typed, and follows the existing architecture.
