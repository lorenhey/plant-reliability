/**
 * plant-reliability - Dataset sintético de demostración y catálogo de equipos
 * Datos generados sintéticamente (semilla reproducible, equivalentes a demo_generator.py).
 * No corresponden a ninguna instalación industrial real.
 */

const EQUIPMENT_CATALOG = {
  'P-101': { name: 'Bomba centrífuga de recirculación', type: 'Bomba centrífuga 22 kW', area: 'Proceso térmico', pm_cost: 450, cm_cost: 3200 },
  'P-102': { name: 'Bomba de transferencia de proceso', type: 'Bomba de cavidad progresiva 15 kW', area: 'Transferencia de fluidos', pm_cost: 500, cm_cost: 3800 },
  'P-103': { name: 'Bomba de agua de proceso', type: 'Bomba centrífuga multietapa 18 kW', area: 'Servicios / Agua', pm_cost: 350, cm_cost: 2500 },
  'P-104': { name: 'Bomba dosificadora de reactivos', type: 'Bomba dosificadora de membrana', area: 'Dosificación', pm_cost: 300, cm_cost: 2100 },
  'P-105': { name: 'Bomba de efluentes', type: 'Bomba sumergible de lodos', area: 'Tratamiento de efluentes', pm_cost: 600, cm_cost: 4200 },
  'C-201': { name: 'Compresor de aire principal', type: 'Compresor de tornillo rotativo 90 kW', area: 'Central neumática', pm_cost: 850, cm_cost: 5500 },
  'C-202': { name: 'Compresor de aire secundario', type: 'Compresor de tornillo rotativo 75 kW', area: 'Central neumática', pm_cost: 750, cm_cost: 4800 },
  'C-203': { name: 'Compresor de aire de respaldo', type: 'Compresor de tornillo rotativo 75 kW', area: 'Central neumática', pm_cost: 750, cm_cost: 4800 },
  'M-301': { name: 'Prensa hidráulica de conformado', type: 'Prensa hidráulica 120 t', area: 'Línea de prensado', pm_cost: 950, cm_cost: 6200 },
  'M-302': { name: 'Secador industrial al vacío', type: 'Sistema de secado al vacío 6 platos', area: 'Secado', pm_cost: 1100, cm_cost: 7500 }
};

const DEMO_MAINTENANCE_EVENTS = [
  {
    "equipment": "P-102",
    "failure_start": "2023-01-04 19:08:42",
    "failure_end": "2023-01-05 00:28:17",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "VIBRATION",
    "cost": 3910.31,
    "work_order": "WO-94664"
  },
  {
    "equipment": "P-101",
    "failure_start": "2023-01-08 00:56:11",
    "failure_end": "2023-01-09 13:03:28",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "VIBRATION",
    "cost": 3193.96,
    "work_order": "WO-64886"
  },
  {
    "equipment": "C-202",
    "failure_start": "2023-01-08 02:18:33",
    "failure_end": "2023-01-08 05:39:48",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "VIBRATION",
    "cost": 2894.51,
    "work_order": "WO-98869"
  },
  {
    "equipment": "P-101",
    "failure_start": "2023-01-18 09:33:42",
    "failure_end": "2023-01-18 10:49:33",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "BEARING_FAIL",
    "cost": 2001.69,
    "work_order": "WO-70263"
  },
  {
    "equipment": "P-101",
    "failure_start": "2023-02-05 22:04:33",
    "failure_end": "2023-02-05 22:19:31",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "SENSOR_FAULT",
    "cost": 4245.99,
    "work_order": "WO-77969"
  },
  {
    "equipment": "P-102",
    "failure_start": "2023-02-06 12:23:48",
    "failure_end": "2023-02-06 13:00:40",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "SEAL_LEAK",
    "cost": 1901.36,
    "work_order": "WO-88781"
  },
  {
    "equipment": "P-101",
    "failure_start": "2023-02-08 22:34:11",
    "failure_end": "2023-02-09 01:00:04",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "SEAL_LEAK",
    "cost": 2861.4,
    "work_order": "WO-35658"
  },
  {
    "equipment": "C-202",
    "failure_start": "2023-02-15 00:28:11",
    "failure_end": "2023-02-15 01:16:17",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "SEAL_LEAK",
    "cost": 3818.32,
    "work_order": "WO-20267"
  },
  {
    "equipment": "C-202",
    "failure_start": "2023-02-16 01:26:38",
    "failure_end": "2023-02-16 02:33:57",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "BEARING_FAIL",
    "cost": 2909.01,
    "work_order": "WO-14632"
  },
  {
    "equipment": "P-101",
    "failure_start": "2023-02-16 16:48:54",
    "failure_end": "2023-02-16 17:23:18",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "SENSOR_FAULT",
    "cost": 1547.47,
    "work_order": "WO-94654"
  },
  {
    "equipment": "P-101",
    "failure_start": "2023-03-03 04:11:34",
    "failure_end": "2023-03-03 09:58:37",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": null,
    "cost": 2600.43,
    "work_order": "WO-79092"
  },
  {
    "equipment": "C-201",
    "failure_start": "2023-03-08 12:54:24",
    "failure_end": "2023-03-09 22:52:02",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "VIBRATION",
    "cost": 1613.07,
    "work_order": "WO-66397"
  },
  {
    "equipment": "C-203",
    "failure_start": "2023-03-14 15:07:41",
    "failure_end": "2023-03-14 18:51:32",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "SENSOR_FAULT",
    "cost": 3788.9,
    "work_order": "WO-80792"
  },
  {
    "equipment": "M-302",
    "failure_start": "2023-03-17 09:27:42",
    "failure_end": "2023-03-17 11:21:58",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "OVERHEATING",
    "cost": 4279.05,
    "work_order": "WO-95382"
  },
  {
    "equipment": "P-101",
    "failure_start": "2023-03-17 10:41:49",
    "failure_end": "2023-03-17 12:56:26",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "SEAL_LEAK",
    "cost": 4769.98,
    "work_order": "WO-83969"
  },
  {
    "equipment": "P-101",
    "failure_start": "2023-03-24 20:11:32",
    "failure_end": "2023-03-24 20:23:07",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "SEAL_LEAK",
    "cost": 1584.61,
    "work_order": "WO-33483"
  },
  {
    "equipment": "M-301",
    "failure_start": "2023-03-26 04:33:05",
    "failure_end": "2023-03-26 07:16:19",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "VIBRATION",
    "cost": 3814.0,
    "work_order": "WO-54327"
  },
  {
    "equipment": "P-101",
    "failure_start": "2023-03-26 19:14:25",
    "failure_end": "2023-03-27 03:26:34",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "SEAL_LEAK",
    "cost": 4591.94,
    "work_order": "WO-77121"
  },
  {
    "equipment": "C-203",
    "failure_start": "2023-03-26 22:41:20",
    "failure_end": "2023-03-27 02:04:34",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "SEAL_LEAK",
    "cost": 3835.04,
    "work_order": "WO-53925"
  },
  {
    "equipment": "C-203",
    "failure_start": "2023-03-29 16:46:31",
    "failure_end": "2023-03-30 03:34:53",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "VIBRATION",
    "cost": 4078.7,
    "work_order": "WO-40523"
  },
  {
    "equipment": "C-203",
    "failure_start": "2023-04-08 14:55:03",
    "failure_end": "2023-04-08 16:11:33",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "SENSOR_FAULT",
    "cost": 1560.61,
    "work_order": "WO-10077"
  },
  {
    "equipment": "C-201",
    "failure_start": "2023-04-12 06:03:46",
    "failure_end": "2023-04-12 13:00:48",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "SENSOR_FAULT",
    "cost": 3227.79,
    "work_order": "WO-31949"
  },
  {
    "equipment": "P-101",
    "failure_start": "2023-04-12 10:29:42",
    "failure_end": "2023-04-12 14:58:39",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "BEARING_FAIL",
    "cost": 2960.2,
    "work_order": "WO-50757"
  },
  {
    "equipment": "P-101",
    "failure_start": "2023-04-13 02:25:50",
    "failure_end": "2023-04-14 00:35:39",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "BEARING_FAIL",
    "cost": 2278.18,
    "work_order": "WO-42606"
  },
  {
    "equipment": "P-104",
    "failure_start": "2023-05-03 10:26:07",
    "failure_end": "2023-05-03 22:51:46",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "SEAL_LEAK",
    "cost": 3163.5,
    "work_order": "WO-45909"
  },
  {
    "equipment": "P-105",
    "failure_start": "2023-05-10 22:48:30",
    "failure_end": "2023-05-11 09:26:03",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "BEARING_FAIL",
    "cost": 4776.85,
    "work_order": "WO-31447"
  },
  {
    "equipment": "P-102",
    "failure_start": "2023-05-12 00:20:25",
    "failure_end": "2023-05-12 04:26:29",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "BEARING_FAIL",
    "cost": 3935.14,
    "work_order": "WO-72752"
  },
  {
    "equipment": "C-203",
    "failure_start": "2023-05-17 21:59:39",
    "failure_end": "2023-05-18 01:09:06",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "SENSOR_FAULT",
    "cost": 3147.38,
    "work_order": "WO-53303"
  },
  {
    "equipment": "P-101",
    "failure_start": "2023-05-22 06:23:27",
    "failure_end": "2023-05-22 07:30:10",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "SEAL_LEAK",
    "cost": 703.52,
    "work_order": "WO-65591"
  },
  {
    "equipment": "M-302",
    "failure_start": "2023-06-03 23:51:29",
    "failure_end": "2023-06-03 23:57:28",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "VIBRATION",
    "cost": 1539.84,
    "work_order": "WO-86218"
  },
  {
    "equipment": "C-202",
    "failure_start": "2023-06-05 23:50:22",
    "failure_end": "2023-06-06 02:26:19",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "OVERHEATING",
    "cost": 2097.97,
    "work_order": "WO-92152"
  },
  {
    "equipment": "C-203",
    "failure_start": "2023-06-18 22:09:01",
    "failure_end": "2023-06-19 07:02:16",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "VIBRATION",
    "cost": 3308.46,
    "work_order": "WO-81520"
  },
  {
    "equipment": "P-101",
    "failure_start": "2023-06-19 05:34:50",
    "failure_end": "2023-06-19 22:05:17",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "BEARING_FAIL",
    "cost": 3140.38,
    "work_order": "WO-73704"
  },
  {
    "equipment": "P-101",
    "failure_start": "2023-06-24 20:49:01",
    "failure_end": "2023-06-25 06:12:21",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "SEAL_LEAK",
    "cost": 4109.89,
    "work_order": "WO-58984"
  },
  {
    "equipment": "P-105",
    "failure_start": "2023-06-29 04:43:16",
    "failure_end": "2023-06-29 05:12:25",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "SENSOR_FAULT",
    "cost": 1748.22,
    "work_order": "WO-56427"
  },
  {
    "equipment": "P-102",
    "failure_start": "2023-06-29 17:20:53",
    "failure_end": "2023-06-30 00:02:31",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "BEARING_FAIL",
    "cost": 3271.33,
    "work_order": "WO-78385"
  },
  {
    "equipment": "C-201",
    "failure_start": "2023-07-02 08:35:45",
    "failure_end": "2023-07-03 18:32:54",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "BEARING_FAIL",
    "cost": 2111.73,
    "work_order": "WO-17239"
  },
  {
    "equipment": "C-202",
    "failure_start": "2023-07-10 09:06:36",
    "failure_end": "2023-07-10 09:22:21",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "BEARING_FAIL",
    "cost": 3009.84,
    "work_order": "WO-87735"
  },
  {
    "equipment": "C-201",
    "failure_start": "2023-07-16 21:51:08",
    "failure_end": "2023-07-17 14:24:00",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "VIBRATION",
    "cost": 2840.74,
    "work_order": "WO-47131"
  },
  {
    "equipment": "P-102",
    "failure_start": "2023-07-23 11:37:05",
    "failure_end": "2023-07-23 11:42:59",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "VIBRATION",
    "cost": 2764.11,
    "work_order": "WO-70160"
  },
  {
    "equipment": "M-302",
    "failure_start": "2023-07-25 09:43:40",
    "failure_end": "2023-07-25 13:00:15",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "SEAL_LEAK",
    "cost": 4099.62,
    "work_order": "WO-82258"
  },
  {
    "equipment": "P-104",
    "failure_start": "2023-08-01 22:44:35",
    "failure_end": "2023-08-02 01:31:07",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "OVERHEATING",
    "cost": 3012.82,
    "work_order": "WO-35289"
  },
  {
    "equipment": "C-202",
    "failure_start": "2023-08-07 11:00:53",
    "failure_end": "2023-08-07 11:24:32",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "SEAL_LEAK",
    "cost": 2018.51,
    "work_order": "WO-94659"
  },
  {
    "equipment": "P-103",
    "failure_start": "2023-08-25 13:09:47",
    "failure_end": "2023-08-25 15:00:21",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "SEAL_LEAK",
    "cost": 1940.22,
    "work_order": "WO-76234"
  },
  {
    "equipment": "P-101",
    "failure_start": "2023-08-29 06:29:55",
    "failure_end": "2023-08-30 00:15:09",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "SEAL_LEAK",
    "cost": 524.85,
    "work_order": "WO-15258"
  },
  {
    "equipment": "C-203",
    "failure_start": "2023-08-31 06:22:46",
    "failure_end": "2023-08-31 11:20:33",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "SEAL_LEAK",
    "cost": 2099.13,
    "work_order": "WO-21246"
  },
  {
    "equipment": "P-101",
    "failure_start": "2023-09-02 08:03:49",
    "failure_end": "2023-09-02 22:58:25",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "VIBRATION",
    "cost": 3226.82,
    "work_order": "WO-13561"
  },
  {
    "equipment": "P-103",
    "failure_start": "2023-09-05 07:51:09",
    "failure_end": "2023-09-05 07:59:47",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "SENSOR_FAULT",
    "cost": 4574.22,
    "work_order": "WO-46939"
  },
  {
    "equipment": "P-101",
    "failure_start": "2023-09-09 14:46:30",
    "failure_end": "2023-09-09 16:15:10",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "OVERHEATING",
    "cost": 3304.84,
    "work_order": "WO-62256"
  },
  {
    "equipment": "P-101",
    "failure_start": "2023-09-10 15:53:36",
    "failure_end": "2023-09-10 20:21:48",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "SEAL_LEAK",
    "cost": 3783.23,
    "work_order": "WO-73335"
  },
  {
    "equipment": "P-101",
    "failure_start": "2023-09-15 15:59:43",
    "failure_end": "2023-09-16 01:52:51",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "SEAL_LEAK",
    "cost": 4872.7,
    "work_order": "WO-37266"
  },
  {
    "equipment": "P-102",
    "failure_start": "2023-09-21 16:48:32",
    "failure_end": "2023-09-22 00:09:30",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "BEARING_FAIL",
    "cost": 619.3,
    "work_order": "WO-98223"
  },
  {
    "equipment": "M-301",
    "failure_start": "2023-09-22 05:51:53",
    "failure_end": "2023-09-22 12:54:24",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "SEAL_LEAK",
    "cost": 1009.57,
    "work_order": "WO-46244"
  },
  {
    "equipment": "C-203",
    "failure_start": "2023-09-26 03:26:27",
    "failure_end": "2023-09-26 09:00:46",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "VIBRATION",
    "cost": 2942.82,
    "work_order": "WO-51157"
  },
  {
    "equipment": "C-202",
    "failure_start": "2023-09-28 01:11:43",
    "failure_end": "2023-09-28 03:38:11",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "VIBRATION",
    "cost": 4939.32,
    "work_order": "WO-13812"
  },
  {
    "equipment": "C-201",
    "failure_start": "2023-09-29 16:46:10",
    "failure_end": "2023-10-03 03:21:29",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "VIBRATION",
    "cost": 2315.67,
    "work_order": "WO-63871"
  },
  {
    "equipment": "P-101",
    "failure_start": "2023-10-07 12:49:20",
    "failure_end": "2023-10-07 22:42:32",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "VIBRATION",
    "cost": 2722.08,
    "work_order": "WO-10206"
  },
  {
    "equipment": "P-105",
    "failure_start": "2023-10-08 11:03:11",
    "failure_end": "2023-10-08 13:10:08",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "OVERHEATING",
    "cost": 3126.45,
    "work_order": "WO-37355"
  },
  {
    "equipment": "M-301",
    "failure_start": "2023-10-10 06:40:50",
    "failure_end": "2023-10-10 07:16:54",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "SEAL_LEAK",
    "cost": 1994.66,
    "work_order": "WO-63173"
  },
  {
    "equipment": "P-101",
    "failure_start": "2023-10-16 07:31:20",
    "failure_end": "2023-10-16 07:49:52",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "SEAL_LEAK",
    "cost": 641.43,
    "work_order": "WO-64268"
  },
  {
    "equipment": "P-103",
    "failure_start": "2023-10-19 20:47:27",
    "failure_end": "2023-10-20 05:01:08",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "OVERHEATING",
    "cost": 3080.47,
    "work_order": "WO-15486"
  },
  {
    "equipment": "P-101",
    "failure_start": "2023-10-26 23:35:18",
    "failure_end": "2023-10-28 04:09:49",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "SEAL_LEAK",
    "cost": 2346.72,
    "work_order": "WO-43827"
  },
  {
    "equipment": "P-103",
    "failure_start": "2023-10-29 01:02:16",
    "failure_end": "2023-10-29 01:17:23",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "OVERHEATING",
    "cost": 1978.99,
    "work_order": "WO-21130"
  },
  {
    "equipment": "P-105",
    "failure_start": "2023-11-21 00:16:11",
    "failure_end": "2023-11-21 01:33:57",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "VIBRATION",
    "cost": 3641.73,
    "work_order": "WO-48088"
  },
  {
    "equipment": "P-103",
    "failure_start": "2023-11-22 08:27:22",
    "failure_end": "2023-11-22 16:06:33",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "SEAL_LEAK",
    "cost": 1010.59,
    "work_order": "WO-99780"
  },
  {
    "equipment": "C-201",
    "failure_start": "2023-11-22 18:25:03",
    "failure_end": "2023-11-23 07:30:48",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "SENSOR_FAULT",
    "cost": 3291.39,
    "work_order": "WO-47441"
  },
  {
    "equipment": "P-101",
    "failure_start": "2023-12-10 02:32:00",
    "failure_end": "2023-12-10 13:29:42",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "BEARING_FAIL",
    "cost": 4462.11,
    "work_order": "WO-74044"
  },
  {
    "equipment": "P-101",
    "failure_start": "2023-12-15 19:39:34",
    "failure_end": "2023-12-15 20:59:50",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "BEARING_FAIL",
    "cost": 1482.98,
    "work_order": "WO-35939"
  },
  {
    "equipment": "M-301",
    "failure_start": "2023-12-21 00:38:37",
    "failure_end": "2023-12-21 03:15:07",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "SENSOR_FAULT",
    "cost": 2206.88,
    "work_order": "WO-85060"
  },
  {
    "equipment": "P-105",
    "failure_start": "2023-12-27 02:12:12",
    "failure_end": "2023-12-27 09:26:24",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "OVERHEATING",
    "cost": 1719.31,
    "work_order": "WO-37532"
  },
  {
    "equipment": "M-302",
    "failure_start": "2024-01-01 00:04:04",
    "failure_end": "2024-01-01 03:00:59",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "BEARING_FAIL",
    "cost": 4123.92,
    "work_order": "WO-97127"
  },
  {
    "equipment": "P-101",
    "failure_start": "2024-01-18 08:05:24",
    "failure_end": "2024-01-18 17:23:28",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "OVERHEATING",
    "cost": 4532.41,
    "work_order": "WO-54262"
  },
  {
    "equipment": "P-104",
    "failure_start": "2024-01-22 02:40:02",
    "failure_end": "2024-01-22 03:09:55",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "VIBRATION",
    "cost": 1641.57,
    "work_order": "WO-96769"
  },
  {
    "equipment": "M-301",
    "failure_start": "2024-01-30 03:54:41",
    "failure_end": "2024-01-30 08:38:42",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "SENSOR_FAULT",
    "cost": 3216.75,
    "work_order": "WO-50738"
  },
  {
    "equipment": "P-103",
    "failure_start": "2024-01-30 23:04:01",
    "failure_end": "2024-01-30 23:13:20",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "BEARING_FAIL",
    "cost": 2486.89,
    "work_order": "WO-48102"
  },
  {
    "equipment": "C-201",
    "failure_start": "2024-02-04 08:27:25",
    "failure_end": "2024-02-06 16:29:15",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "OVERHEATING",
    "cost": 4912.08,
    "work_order": "WO-65393"
  },
  {
    "equipment": "C-202",
    "failure_start": "2024-02-09 22:38:29",
    "failure_end": "2024-02-09 22:39:47",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "SENSOR_FAULT",
    "cost": 1187.87,
    "work_order": "WO-81158"
  },
  {
    "equipment": "C-203",
    "failure_start": "2024-02-22 08:16:55",
    "failure_end": "2024-02-22 15:18:06",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "BEARING_FAIL",
    "cost": 1126.72,
    "work_order": "WO-90910"
  },
  {
    "equipment": "P-101",
    "failure_start": "2024-02-23 07:47:02",
    "failure_end": "2024-02-23 11:35:44",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "BEARING_FAIL",
    "cost": 502.34,
    "work_order": "WO-65016"
  },
  {
    "equipment": "P-101",
    "failure_start": "2024-02-28 22:27:57",
    "failure_end": "2024-02-29 00:37:29",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "BEARING_FAIL",
    "cost": 2681.73,
    "work_order": "WO-23545"
  },
  {
    "equipment": "P-101",
    "failure_start": "2024-03-06 04:54:43",
    "failure_end": "2024-03-07 15:16:09",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "SEAL_LEAK",
    "cost": 2834.56,
    "work_order": "WO-78840"
  },
  {
    "equipment": "P-104",
    "failure_start": "2024-03-08 08:07:02",
    "failure_end": "2024-03-08 08:21:43",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "OVERHEATING",
    "cost": 3952.38,
    "work_order": "WO-35470"
  },
  {
    "equipment": "C-202",
    "failure_start": "2024-03-14 04:19:31",
    "failure_end": "2024-03-14 09:49:01",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "SEAL_LEAK",
    "cost": 861.05,
    "work_order": "WO-34818"
  },
  {
    "equipment": "C-202",
    "failure_start": "2024-03-15 07:46:00",
    "failure_end": "2024-03-15 11:12:46",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "BEARING_FAIL",
    "cost": 3091.99,
    "work_order": "WO-38746"
  },
  {
    "equipment": "P-101",
    "failure_start": "2024-03-15 09:28:32",
    "failure_end": "2024-03-15 10:16:51",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "SEAL_LEAK",
    "cost": 1610.94,
    "work_order": "WO-75318"
  },
  {
    "equipment": "M-301",
    "failure_start": "2024-03-20 03:27:43",
    "failure_end": "2024-03-20 05:42:33",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "VIBRATION",
    "cost": 4653.32,
    "work_order": "WO-18070"
  },
  {
    "equipment": "P-101",
    "failure_start": "2024-03-25 17:50:17",
    "failure_end": "2024-03-25 22:08:00",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "SEAL_LEAK",
    "cost": 665.99,
    "work_order": "WO-36736"
  },
  {
    "equipment": "M-302",
    "failure_start": "2024-04-03 15:26:21",
    "failure_end": "2024-04-03 22:27:20",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "VIBRATION",
    "cost": 4831.92,
    "work_order": "WO-64771"
  },
  {
    "equipment": "C-201",
    "failure_start": "2024-04-06 23:35:17",
    "failure_end": "2024-04-07 19:00:38",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "VIBRATION",
    "cost": 4568.71,
    "work_order": "WO-93251"
  },
  {
    "equipment": "P-103",
    "failure_start": "2024-04-20 04:05:46",
    "failure_end": "2024-04-20 07:18:02",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "OVERHEATING",
    "cost": 3596.14,
    "work_order": "WO-92873"
  },
  {
    "equipment": "P-102",
    "failure_start": "2024-04-27 20:07:03",
    "failure_end": "2024-04-28 01:35:02",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "BEARING_FAIL",
    "cost": 3080.15,
    "work_order": "WO-14000"
  },
  {
    "equipment": "P-103",
    "failure_start": "2024-05-01 00:00:00",
    "failure_end": "2024-04-30 22:00:00",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "UNKNOWN",
    "cost": 1000.0,
    "work_order": "WO-99999"
  },
  {
    "equipment": "M-301",
    "failure_start": "2024-05-01 00:21:01",
    "failure_end": "2024-05-01 04:14:58",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "SEAL_LEAK",
    "cost": 3141.81,
    "work_order": "WO-51914"
  },
  {
    "equipment": "P-101",
    "failure_start": "2024-05-21 06:10:13",
    "failure_end": "2024-05-21 12:31:23",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "SEAL_LEAK",
    "cost": 2052.82,
    "work_order": "WO-65680"
  },
  {
    "equipment": "P-104",
    "failure_start": "2024-05-23 21:28:10",
    "failure_end": "2024-05-24 03:15:31",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "SENSOR_FAULT",
    "cost": 1568.78,
    "work_order": "WO-76040"
  },
  {
    "equipment": "P-101",
    "failure_start": "2024-05-25 15:06:46",
    "failure_end": "2024-05-25 16:59:28",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "BEARING_FAIL",
    "cost": 4935.43,
    "work_order": "WO-97455"
  },
  {
    "equipment": "C-201",
    "failure_start": "2024-06-01 11:19:38",
    "failure_end": "2024-06-02 01:42:54",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "OVERHEATING",
    "cost": 1840.82,
    "work_order": "WO-62329"
  },
  {
    "equipment": "P-101",
    "failure_start": "2024-06-08 04:20:32",
    "failure_end": "2024-06-08 05:21:14",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "SEAL_LEAK",
    "cost": 1589.72,
    "work_order": "WO-47157"
  },
  {
    "equipment": "C-203",
    "failure_start": "2024-06-13 09:57:05",
    "failure_end": "2024-06-13 14:48:40",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "VIBRATION",
    "cost": 4048.69,
    "work_order": "WO-20789"
  },
  {
    "equipment": "P-101",
    "failure_start": "2024-06-15 02:25:20",
    "failure_end": "2024-06-15 14:25:41",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "BEARING_FAIL",
    "cost": 2910.99,
    "work_order": "WO-90623"
  },
  {
    "equipment": "C-202",
    "failure_start": "2024-06-23 03:05:10",
    "failure_end": "2024-06-23 07:59:21",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "SEAL_LEAK",
    "cost": 2708.37,
    "work_order": "WO-23234"
  },
  {
    "equipment": "M-302",
    "failure_start": "2024-06-23 10:38:53",
    "failure_end": "2024-06-23 11:28:46",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "BEARING_FAIL",
    "cost": 558.51,
    "work_order": "WO-26032"
  },
  {
    "equipment": "P-104",
    "failure_start": "2024-06-27 11:08:06",
    "failure_end": "2024-06-27 12:33:22",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "SEAL_LEAK",
    "cost": 1506.18,
    "work_order": "WO-77641"
  },
  {
    "equipment": "P-104",
    "failure_start": "2024-06-28 10:00:07",
    "failure_end": "2024-06-29 00:47:46",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "SENSOR_FAULT",
    "cost": 1952.09,
    "work_order": "WO-30559"
  },
  {
    "equipment": "M-301",
    "failure_start": "2024-06-29 05:26:16",
    "failure_end": "2024-06-29 05:52:49",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "SEAL_LEAK",
    "cost": 2742.65,
    "work_order": "WO-55765"
  },
  {
    "equipment": "M-301",
    "failure_start": "2024-07-02 14:58:50",
    "failure_end": "2024-07-02 16:04:07",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "SENSOR_FAULT",
    "cost": 3112.65,
    "work_order": "WO-14757"
  },
  {
    "equipment": "P-101",
    "failure_start": "2024-07-09 14:51:33",
    "failure_end": "2024-07-09 16:49:11",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "BEARING_FAIL",
    "cost": 3631.16,
    "work_order": "WO-59811"
  },
  {
    "equipment": "M-302",
    "failure_start": "2024-07-10 11:46:24",
    "failure_end": "2024-07-10 11:52:15",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "SENSOR_FAULT",
    "cost": 4444.0,
    "work_order": "WO-60460"
  },
  {
    "equipment": "P-101",
    "failure_start": "2024-07-15 14:49:36",
    "failure_end": "2024-07-15 17:48:43",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "VIBRATION",
    "cost": 4142.75,
    "work_order": "WO-21411"
  },
  {
    "equipment": "M-301",
    "failure_start": "2024-07-27 00:59:56",
    "failure_end": "2024-07-27 01:41:45",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "SEAL_LEAK",
    "cost": 1301.16,
    "work_order": "WO-56163"
  },
  {
    "equipment": "P-103",
    "failure_start": "2024-07-27 03:02:06",
    "failure_end": "2024-07-27 03:18:51",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "SENSOR_FAULT",
    "cost": 1501.59,
    "work_order": "WO-72856"
  },
  {
    "equipment": "P-101",
    "failure_start": "2024-07-31 06:49:00",
    "failure_end": "2024-07-31 09:06:58",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "BEARING_FAIL",
    "cost": 2240.31,
    "work_order": "WO-21111"
  },
  {
    "equipment": "P-101",
    "failure_start": "2024-08-02 14:22:34",
    "failure_end": "2024-08-02 19:22:54",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "SEAL_LEAK",
    "cost": 4661.12,
    "work_order": "WO-95981"
  },
  {
    "equipment": "P-105",
    "failure_start": "2024-08-18 14:52:46",
    "failure_end": "2024-08-18 22:19:23",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "BEARING_FAIL",
    "cost": 2374.88,
    "work_order": "WO-80340"
  },
  {
    "equipment": "M-302",
    "failure_start": "2024-08-19 10:31:04",
    "failure_end": "2024-08-19 18:36:25",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "SENSOR_FAULT",
    "cost": 2038.18,
    "work_order": "WO-25358"
  },
  {
    "equipment": "C-201",
    "failure_start": "2024-08-19 23:23:00",
    "failure_end": "2024-08-22 23:03:07",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "OVERHEATING",
    "cost": 2567.06,
    "work_order": "WO-95392"
  },
  {
    "equipment": "P-101",
    "failure_start": "2024-08-20 15:47:18",
    "failure_end": "2024-08-20 18:54:08",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "SEAL_LEAK",
    "cost": 4919.76,
    "work_order": "WO-26371"
  },
  {
    "equipment": "P-104",
    "failure_start": "2024-08-22 20:18:46",
    "failure_end": "2024-08-23 17:14:59",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "SENSOR_FAULT",
    "cost": 1638.46,
    "work_order": "WO-40354"
  },
  {
    "equipment": "C-203",
    "failure_start": "2024-08-26 14:32:44",
    "failure_end": "2024-08-26 23:15:59",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "VIBRATION",
    "cost": 3847.76,
    "work_order": "WO-77779"
  },
  {
    "equipment": "P-101",
    "failure_start": "2024-09-01 02:26:34",
    "failure_end": "2024-09-01 05:45:55",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "SEAL_LEAK",
    "cost": 4537.47,
    "work_order": "WO-39855"
  },
  {
    "equipment": "P-102",
    "failure_start": "2024-09-04 13:23:25",
    "failure_end": "2024-09-05 00:21:13",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "OVERHEATING",
    "cost": 2237.46,
    "work_order": "WO-48304"
  },
  {
    "equipment": "P-101",
    "failure_start": "2024-09-16 06:43:35",
    "failure_end": "2024-09-16 11:41:42",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "SEAL_LEAK",
    "cost": 3766.8,
    "work_order": "WO-76690"
  },
  {
    "equipment": "C-202",
    "failure_start": "2024-09-16 18:06:58",
    "failure_end": "2024-09-16 21:46:29",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "VIBRATION",
    "cost": 3072.26,
    "work_order": "WO-56514"
  },
  {
    "equipment": "M-302",
    "failure_start": "2024-09-23 15:14:10",
    "failure_end": "2024-09-23 18:28:13",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "OVERHEATING",
    "cost": 4237.95,
    "work_order": "WO-43572"
  },
  {
    "equipment": "M-301",
    "failure_start": "2024-09-25 07:11:56",
    "failure_end": "2024-09-25 09:34:28",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "OVERHEATING",
    "cost": 2907.81,
    "work_order": "WO-72823"
  },
  {
    "equipment": "C-203",
    "failure_start": "2024-10-10 16:31:10",
    "failure_end": "2024-10-11 02:43:53",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "VIBRATION",
    "cost": 3895.86,
    "work_order": "WO-56197"
  },
  {
    "equipment": "C-201",
    "failure_start": "2024-10-13 07:22:54",
    "failure_end": "2024-10-13 14:33:04",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "SENSOR_FAULT",
    "cost": 4910.15,
    "work_order": "WO-24388"
  },
  {
    "equipment": "P-101",
    "failure_start": "2024-10-15 14:09:57",
    "failure_end": "2024-10-15 20:23:10",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "OVERHEATING",
    "cost": 4329.18,
    "work_order": "WO-42711"
  },
  {
    "equipment": "M-302",
    "failure_start": "2024-11-01 05:06:50",
    "failure_end": "2024-11-01 08:01:28",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "BEARING_FAIL",
    "cost": 4374.81,
    "work_order": "WO-27771"
  },
  {
    "equipment": "P-101",
    "failure_start": "2024-11-07 22:19:09",
    "failure_end": "2024-11-08 11:35:11",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "BEARING_FAIL",
    "cost": 2175.27,
    "work_order": "WO-48360"
  },
  {
    "equipment": "M-302",
    "failure_start": "2024-11-12 08:29:25",
    "failure_end": "2024-11-12 15:50:33",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "VIBRATION",
    "cost": 4525.49,
    "work_order": "WO-96143"
  },
  {
    "equipment": "P-105",
    "failure_start": "2024-11-19 09:00:29",
    "failure_end": "2024-11-19 11:20:25",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "BEARING_FAIL",
    "cost": 2982.15,
    "work_order": "WO-47892"
  },
  {
    "equipment": "P-105",
    "failure_start": "2024-11-22 01:43:09",
    "failure_end": "2024-11-22 03:45:10",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "SEAL_LEAK",
    "cost": 2661.67,
    "work_order": "WO-72292"
  },
  {
    "equipment": "P-101",
    "failure_start": "2024-11-24 19:41:05",
    "failure_end": "2024-11-24 19:44:45",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "SEAL_LEAK",
    "cost": 2969.3,
    "work_order": "WO-12869"
  },
  {
    "equipment": "C-201",
    "failure_start": "2024-11-25 06:55:17",
    "failure_end": "2024-11-25 12:33:08",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "VIBRATION",
    "cost": 1580.66,
    "work_order": "WO-16254"
  },
  {
    "equipment": "P-102",
    "failure_start": "2024-11-25 21:22:09",
    "failure_end": "2024-11-25 22:50:47",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "SENSOR_FAULT",
    "cost": 812.13,
    "work_order": "WO-48494"
  },
  {
    "equipment": "M-302",
    "failure_start": "2024-11-27 08:01:40",
    "failure_end": "2024-11-27 10:25:53",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "SEAL_LEAK",
    "cost": 1709.05,
    "work_order": "WO-45367"
  },
  {
    "equipment": "M-301",
    "failure_start": "2024-12-02 18:55:22",
    "failure_end": "2024-12-02 21:33:38",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "SENSOR_FAULT",
    "cost": 2287.93,
    "work_order": "WO-12482"
  },
  {
    "equipment": "P-101",
    "failure_start": "2024-12-03 17:56:13",
    "failure_end": "2024-12-06 08:16:51",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "SEAL_LEAK",
    "cost": 581.34,
    "work_order": "WO-96831"
  },
  {
    "equipment": "C-202",
    "failure_start": "2024-12-16 12:05:22",
    "failure_end": "2024-12-16 12:45:07",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "BEARING_FAIL",
    "cost": 1956.56,
    "work_order": "WO-68067"
  },
  {
    "equipment": "C-201",
    "failure_start": "2024-12-22 16:36:19",
    "failure_end": "2024-12-22 19:53:38",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "VIBRATION",
    "cost": 1124.72,
    "work_order": "WO-34071"
  },
  {
    "equipment": "M-301",
    "failure_start": "2024-12-25 23:56:27",
    "failure_end": "2024-12-26 06:35:50",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "SENSOR_FAULT",
    "cost": 3312.39,
    "work_order": "WO-52460"
  },
  {
    "equipment": "P-101",
    "failure_start": "2024-12-26 22:19:46",
    "failure_end": "2024-12-27 10:54:53",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "OVERHEATING",
    "cost": 3459.26,
    "work_order": "WO-54064"
  },
  {
    "equipment": "P-102",
    "failure_start": "2025-01-01 17:46:58",
    "failure_end": "2025-01-01 18:02:11",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "BEARING_FAIL",
    "cost": 3573.53,
    "work_order": "WO-35351"
  },
  {
    "equipment": "P-101",
    "failure_start": "2025-01-08 04:27:31",
    "failure_end": "2025-01-08 12:59:23",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "BEARING_FAIL",
    "cost": 1627.08,
    "work_order": "WO-89909"
  },
  {
    "equipment": "C-203",
    "failure_start": "2025-01-10 08:58:20",
    "failure_end": "2025-01-10 09:48:18",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "OVERHEATING",
    "cost": 2556.5,
    "work_order": "WO-74435"
  },
  {
    "equipment": "P-103",
    "failure_start": "2025-01-18 09:37:23",
    "failure_end": "2025-01-18 12:49:52",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "SENSOR_FAULT",
    "cost": 2809.97,
    "work_order": "WO-64693"
  },
  {
    "equipment": "C-202",
    "failure_start": "2025-01-20 17:25:04",
    "failure_end": "2025-01-20 18:13:09",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "SEAL_LEAK",
    "cost": 3247.79,
    "work_order": "WO-52533"
  },
  {
    "equipment": "C-201",
    "failure_start": "2025-01-23 06:06:34",
    "failure_end": "2025-01-24 10:43:36",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "SEAL_LEAK",
    "cost": 4535.55,
    "work_order": "WO-43434"
  },
  {
    "equipment": "C-203",
    "failure_start": "2025-02-06 05:52:01",
    "failure_end": "2025-02-06 17:12:20",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "SENSOR_FAULT",
    "cost": 2688.61,
    "work_order": "WO-94291"
  },
  {
    "equipment": "P-102",
    "failure_start": "2025-02-08 13:29:37",
    "failure_end": "2025-02-08 20:47:45",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "BEARING_FAIL",
    "cost": 1673.13,
    "work_order": "WO-30358"
  },
  {
    "equipment": "P-102",
    "failure_start": "2025-02-18 15:13:14",
    "failure_end": "2025-02-18 22:49:59",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "SENSOR_FAULT",
    "cost": 4714.92,
    "work_order": "WO-17543"
  },
  {
    "equipment": "M-302",
    "failure_start": "2025-02-23 01:00:45",
    "failure_end": "2025-02-23 02:52:46",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "SEAL_LEAK",
    "cost": 1127.1,
    "work_order": "WO-61693"
  },
  {
    "equipment": "M-301",
    "failure_start": "2025-02-26 21:40:45",
    "failure_end": "2025-02-27 00:06:17",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "BEARING_FAIL",
    "cost": 1823.2,
    "work_order": "WO-48258"
  },
  {
    "equipment": "C-202",
    "failure_start": "2025-03-04 23:59:09",
    "failure_end": "2025-03-05 00:28:11",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "OVERHEATING",
    "cost": 1942.89,
    "work_order": "WO-57362"
  },
  {
    "equipment": "P-101",
    "failure_start": "2025-03-07 09:55:18",
    "failure_end": "2025-03-07 17:55:31",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "SENSOR_FAULT",
    "cost": 2454.77,
    "work_order": "WO-58404"
  },
  {
    "equipment": "C-202",
    "failure_start": "2025-03-07 15:54:47",
    "failure_end": "2025-03-07 17:05:52",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "BEARING_FAIL",
    "cost": 2968.71,
    "work_order": "WO-19865"
  },
  {
    "equipment": "P-101",
    "failure_start": "2025-03-18 05:21:43",
    "failure_end": "2025-03-18 15:41:02",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "BEARING_FAIL",
    "cost": 1378.59,
    "work_order": "WO-50764"
  },
  {
    "equipment": "C-201",
    "failure_start": "2025-03-27 19:23:10",
    "failure_end": "2025-03-27 23:55:31",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "BEARING_FAIL",
    "cost": 1507.32,
    "work_order": "WO-67108"
  },
  {
    "equipment": "P-101",
    "failure_start": "2025-03-29 00:38:12",
    "failure_end": "2025-03-29 10:49:13",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "VIBRATION",
    "cost": 696.22,
    "work_order": "WO-66491"
  },
  {
    "equipment": "P-105",
    "failure_start": "2025-04-05 20:04:26",
    "failure_end": "2025-04-05 22:13:24",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "VIBRATION",
    "cost": 4289.54,
    "work_order": "WO-56540"
  },
  {
    "equipment": "P-105",
    "failure_start": "2025-04-12 07:24:25",
    "failure_end": "2025-04-12 07:34:07",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "SEAL_LEAK",
    "cost": 561.52,
    "work_order": "WO-57926"
  },
  {
    "equipment": "C-203",
    "failure_start": "2025-04-15 14:46:03",
    "failure_end": "2025-04-15 23:48:43",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "VIBRATION",
    "cost": 3622.77,
    "work_order": "WO-81315"
  },
  {
    "equipment": "C-203",
    "failure_start": "2025-04-26 14:44:03",
    "failure_end": "2025-04-27 07:43:12",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "BEARING_FAIL",
    "cost": 4762.78,
    "work_order": "WO-12443"
  },
  {
    "equipment": "M-301",
    "failure_start": "2025-04-27 04:56:44",
    "failure_end": "2025-04-27 07:06:43",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "OVERHEATING",
    "cost": 2664.9,
    "work_order": "WO-21485"
  },
  {
    "equipment": "C-201",
    "failure_start": "2025-04-27 13:12:54",
    "failure_end": "2025-04-27 21:03:08",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "SENSOR_FAULT",
    "cost": 643.12,
    "work_order": "WO-49749"
  },
  {
    "equipment": "P-104",
    "failure_start": "2025-05-05 06:21:07",
    "failure_end": "2025-05-05 09:28:46",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "SEAL_LEAK",
    "cost": 1475.64,
    "work_order": "WO-62638"
  },
  {
    "equipment": "P-101",
    "failure_start": "2025-05-10 18:24:37",
    "failure_end": "2025-05-12 07:20:27",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "SENSOR_FAULT",
    "cost": 2165.71,
    "work_order": "WO-73208"
  },
  {
    "equipment": "C-201",
    "failure_start": "2025-05-24 06:55:17",
    "failure_end": "2025-05-24 21:44:40",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "BEARING_FAIL",
    "cost": 4523.98,
    "work_order": "WO-91818"
  },
  {
    "equipment": "P-102",
    "failure_start": "2025-06-02 03:03:11",
    "failure_end": "2025-06-02 13:26:01",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "SEAL_LEAK",
    "cost": 2965.87,
    "work_order": "WO-48756"
  },
  {
    "equipment": "C-201",
    "failure_start": "2025-06-10 11:31:35",
    "failure_end": "2025-06-12 02:04:57",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "SEAL_LEAK",
    "cost": 3595.03,
    "work_order": "WO-65645"
  },
  {
    "equipment": "P-101",
    "failure_start": "2025-06-27 04:37:50",
    "failure_end": "2025-06-27 09:26:59",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "BEARING_FAIL",
    "cost": 3075.32,
    "work_order": "WO-76235"
  },
  {
    "equipment": "C-201",
    "failure_start": "2025-07-11 16:10:53",
    "failure_end": "2025-07-12 03:32:57",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "SEAL_LEAK",
    "cost": 1745.95,
    "work_order": "WO-89104"
  },
  {
    "equipment": "M-301",
    "failure_start": "2025-07-16 16:58:51",
    "failure_end": "2025-07-16 17:28:22",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "SEAL_LEAK",
    "cost": 2004.63,
    "work_order": "WO-22342"
  },
  {
    "equipment": "P-101",
    "failure_start": "2025-07-26 03:42:32",
    "failure_end": "2025-07-26 07:53:39",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "SEAL_LEAK",
    "cost": 4330.12,
    "work_order": "WO-95314"
  },
  {
    "equipment": "P-101",
    "failure_start": "2025-07-29 02:45:11",
    "failure_end": "2025-07-29 12:31:04",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "SENSOR_FAULT",
    "cost": 3632.13,
    "work_order": "WO-61885"
  },
  {
    "equipment": "P-101",
    "failure_start": "2025-07-31 01:19:12",
    "failure_end": "2025-07-31 12:46:28",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "SENSOR_FAULT",
    "cost": 1130.38,
    "work_order": "WO-92074"
  },
  {
    "equipment": "C-201",
    "failure_start": "2025-08-03 20:59:52",
    "failure_end": "2025-08-04 18:49:33",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "OVERHEATING",
    "cost": 1442.07,
    "work_order": "WO-92558"
  },
  {
    "equipment": "P-101",
    "failure_start": "2025-08-05 18:45:48",
    "failure_end": "2025-08-05 23:26:11",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "OVERHEATING",
    "cost": 1114.8,
    "work_order": "WO-88069"
  },
  {
    "equipment": "P-101",
    "failure_start": "2025-08-12 15:48:49",
    "failure_end": "2025-08-12 19:59:04",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "OVERHEATING",
    "cost": 4145.51,
    "work_order": "WO-39592"
  },
  {
    "equipment": "P-101",
    "failure_start": "2025-08-27 00:21:49",
    "failure_end": "2025-08-27 01:23:06",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "SEAL_LEAK",
    "cost": 3325.52,
    "work_order": "WO-12368"
  },
  {
    "equipment": "P-101",
    "failure_start": "2025-08-28 03:52:29",
    "failure_end": "2025-08-28 09:56:26",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "SEAL_LEAK",
    "cost": 4489.78,
    "work_order": "WO-23403"
  },
  {
    "equipment": "C-203",
    "failure_start": "2025-09-03 01:13:23",
    "failure_end": "2025-09-03 02:17:14",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "BEARING_FAIL",
    "cost": 3251.54,
    "work_order": "WO-66942"
  },
  {
    "equipment": "P-101",
    "failure_start": "2025-09-10 09:16:09",
    "failure_end": "2025-09-10 16:11:39",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "BEARING_FAIL",
    "cost": 1976.69,
    "work_order": "WO-62921"
  },
  {
    "equipment": "P-102",
    "failure_start": "2025-09-18 10:22:08",
    "failure_end": "2025-09-18 20:51:33",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "SEAL_LEAK",
    "cost": 3792.41,
    "work_order": "WO-27955"
  },
  {
    "equipment": "P-101",
    "failure_start": "2025-09-22 09:49:13",
    "failure_end": "2025-09-22 13:52:19",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "BEARING_FAIL",
    "cost": 637.25,
    "work_order": "WO-80313"
  },
  {
    "equipment": "P-101",
    "failure_start": "2025-10-18 12:26:18",
    "failure_end": "2025-10-18 17:47:51",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "SEAL_LEAK",
    "cost": 2850.09,
    "work_order": "WO-29508"
  },
  {
    "equipment": "C-202",
    "failure_start": "2025-10-22 06:42:59",
    "failure_end": "2025-10-22 07:50:22",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "BEARING_FAIL",
    "cost": 895.41,
    "work_order": "WO-11342"
  },
  {
    "equipment": "P-101",
    "failure_start": "2025-10-23 11:51:18",
    "failure_end": "2025-10-25 04:10:14",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "BEARING_FAIL",
    "cost": 4289.1,
    "work_order": "WO-68335"
  },
  {
    "equipment": "P-105",
    "failure_start": "2025-10-23 21:29:37",
    "failure_end": "2025-10-24 04:42:35",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "SENSOR_FAULT",
    "cost": 4984.87,
    "work_order": "WO-60612"
  },
  {
    "equipment": "P-102",
    "failure_start": "2025-10-25 00:10:20",
    "failure_end": "2025-10-25 09:43:46",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "SENSOR_FAULT",
    "cost": 1573.69,
    "work_order": "WO-30150"
  },
  {
    "equipment": "C-201",
    "failure_start": "2025-10-31 09:51:44",
    "failure_end": "2025-10-31 16:19:35",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "OVERHEATING",
    "cost": 2160.11,
    "work_order": "WO-54247"
  },
  {
    "equipment": "P-101",
    "failure_start": "2025-11-05 13:01:04",
    "failure_end": "2025-11-05 22:21:10",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "BEARING_FAIL",
    "cost": 3767.41,
    "work_order": "WO-27019"
  },
  {
    "equipment": "C-203",
    "failure_start": "2025-11-10 17:34:22",
    "failure_end": "2025-11-10 23:57:31",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "OVERHEATING",
    "cost": 3043.1,
    "work_order": "WO-74644"
  },
  {
    "equipment": "P-101",
    "failure_start": "2025-11-24 17:44:14",
    "failure_end": "2025-11-24 18:14:26",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "SEAL_LEAK",
    "cost": 2450.84,
    "work_order": "WO-35945"
  },
  {
    "equipment": "P-101",
    "failure_start": "2025-11-25 03:29:04",
    "failure_end": "2025-11-26 18:55:59",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "OVERHEATING",
    "cost": 3631.88,
    "work_order": "WO-84740"
  },
  {
    "equipment": "P-101",
    "failure_start": "2025-11-27 16:31:01",
    "failure_end": "2025-11-28 22:07:43",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "BEARING_FAIL",
    "cost": 1579.04,
    "work_order": "WO-15237"
  },
  {
    "equipment": "P-101",
    "failure_start": "2025-12-17 17:30:51",
    "failure_end": "2025-12-18 06:28:01",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "SEAL_LEAK",
    "cost": 4796.89,
    "work_order": "WO-63222"
  },
  {
    "equipment": "C-202",
    "failure_start": "2025-12-18 03:54:05",
    "failure_end": "2025-12-18 08:01:24",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "VIBRATION",
    "cost": 2629.25,
    "work_order": "WO-36614"
  },
  {
    "equipment": "M-302",
    "failure_start": "2025-12-23 20:06:47",
    "failure_end": "2025-12-23 22:49:00",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "SENSOR_FAULT",
    "cost": 3610.5,
    "work_order": "WO-84532"
  },
  {
    "equipment": "M-302",
    "failure_start": "2025-12-25 07:20:10",
    "failure_end": "2025-12-25 16:14:28",
    "maintenance_type": "CORRECTIVE",
    "failure_mode": "SENSOR_FAULT",
    "cost": 4167.74,
    "work_order": "WO-67384"
  }
];

const PRESET_CASES = {
  default_plant: {
    id: 'default_plant',
    name: 'Planta de procesos (dataset sintético de demostración)',
    description: 'Historial sintético de 3 años (2023-2025) con 201 registros de mantenimiento correctivo en bombas, compresores y equipos de proceso, con imperfecciones intencionales para probar la auditoría de calidad.',
    events: DEMO_MAINTENANCE_EVENTS
  }
};
