# 📋 task_plan.md — Project Plan & Blueprint
> **InsightBoard: Generador de Reportes Analíticos Automatizados**  
> Last Updated: 2026-04-14  
> Blueprint Status: 🟢 APPROVED · Phase A COMPLETE

---

## Phase 0: Protocol 0 — Initialization ✅

- [x] Create `gemini.md` (Project Constitution)
- [x] Create `task_plan.md` (this file)
- [x] Create `findings.md` (Research & Discoveries)
- [x] Create `progress.md` (Activity Log)
- [x] Define architectural invariants
- [x] **HALT**: Await Discovery Answers before proceeding

---

## Phase 1: B — Blueprint (Vision & Logic) ✅ COMPLETE

### Discovery Answers ✅

| # | Question | Answer |
|---|---|---|
| Q1 | **North Star** | Herramienta web que transforma cualquier CSV en un reporte analítico visual automatizado |
| Q2 | **Integraciones** | Ninguna externa; procesamiento 100% en el navegador (client-side) |
| Q3 | **Fuente de la Verdad** | El archivo CSV subido por el usuario |
| Q4 | **Payload de Entrega** | Aplicación web React que genera reportes dinámicos |
| Q5 | **Reglas de Comportamiento** | 7 reglas definidas — ver `gemini.md` §3 |

### Discovery Checklist
- [x] Q1–Q5 answered and recorded
- [x] Input JSON Schema defined (`DatasetMeta`)
- [x] Output JSON Schema defined (`AnalysisResult`)
- [x] Schemas confirmed/approved by user ✅
- [x] Blueprint approved by user ✅

---

## Phase 2: L — Link (Connectivity & Skills) ✅ COMPLETE

- [x] Skill `processing-tabular-data` verified
- [x] Skill `visualizing-data-charts` verified
- [x] No external APIs needed (100% client-side)
- [x] Firecrawl noted as MCP tool for Phase S

---

## Phase 3: A — Architect (3-Layer Build) ✅ COMPLETE

### Layer 1: Architecture (`architecture/`) ✅
- [x] SOP: CSV Upload & Validation (`csv-upload.md`)
- [x] SOP: Data Profiling & Column Analysis (`data-profiling.md`)
- [x] SOP: Statistical Analysis Engine (`analysis-engine.md`)
- [x] SOP: Warning Detection System (`warning-detection.md`)
- [x] SOP: Report Generation & Visualization (`report-generation.md`)

### Layer 2: Navigation (Decision Making) ✅
- [x] Data flow pipeline: Upload → Parse → Profile → Detect Warnings → Analyze → Render
- [x] State machine: idle → processing → done (with step indicators)
- [x] Tab-based routing: Resumen, Datos, Distribuciones, Correlaciones, Outliers, Alertas

### Layer 3: Tools (`src/tools/`) ✅
- [x] `csvParser.js` — PapaParse, validation (50MB), duplicate header resolution, null normalization
- [x] `dataProfiler.js` — 5-type detection, column stats, DatasetMeta generation, UUID session
- [x] `analysisEngine.js` — Pearson correlation (30-row guard), IQR outliers, histograms, linear trends
- [x] `warningDetector.js` — PII regex (email/phone/RUT), 80% null, insufficient data, duplicates

### React Components ✅
- [x] `FileDropzone.jsx` — Drag-and-drop + click upload + clickable demo files
- [x] `ProcessingView.jsx` — Animated progress with step indicators
- [x] `MetricCards.jsx` — File info, rows, columns, session, warning summary
- [x] `DataPreviewTable.jsx` — Paginated table with sticky headers
- [x] `ColumnProfileGrid.jsx` — Type badges, null bars, per-type stats
- [x] `DistributionCharts.jsx` — Recharts histograms + frequency bar charts
- [x] `CorrelationHeatmap.jsx` — Color-coded Pearson matrix (indigo/rose)
- [x] `OutliersAndTrends.jsx` — IQR cards + trend indicators
- [x] `WarningsPanel.jsx` — Severity-sorted warnings with color-coded cards

### Test Data ✅
- [x] `datos_ventas.csv` — 500 rows, clean, temporal trend ✅ TESTED
- [x] `datos_encuesta.csv` — 200 rows, mixed types, nulls ✅ GENERATED
- [x] `datos_problematicos.csv` — 150 rows, duplicate headers, 88% null column, PII, mixed types ✅ TESTED

### Behavioral Rules Verification ✅
- [x] Rule 1: File >50MB rejected before processing
- [x] Rule 2: Columns >80% nulls flagged with `high_nulls` warning
- [x] Rule 3: Correlation excluded for columns <30 valid rows
- [x] Rule 4: Duplicate headers auto-renamed + `duplicate_header` warning
- [x] Rule 5: PII (email, phone, RUT) detected + `pii` warning
- [x] Rule 6: Session isolation via UUID v4, data in memory only
- [x] Rule 7: 100% client-side processing, no server calls

---

## Phase 4: S — Stylize (Refinement & UI) ✅ COMPLETE

- [x] Firecrawl extraction of reference design identity (WandB palette extracted)
- [x] Visual refinements based on extracted design (Solis glassmorphism layout applied)
- [x] Component styling via CSS variables (`--brand-primary`, `--bg-panel`, etc.)
- [x] User feedback received and incorporated (UI fully approved)

---

## Phase 5: T — Trigger (Deployment & Verification) ✅ COMPLETE

- [x] Skills verification (`processing-tabular-data`, `visualizing-data-charts` active)
- [x] Branding guidelines verified at root `/branding-guidelines.md`
- [x] CSS tokens centralized in `:root` and used across all components
- [x] 21st.dev components integrated (Tabs, Card, Badge, Alert)
- [x] Behavioral tests passed (PII, nulls, session isolation)
- [x] Project finalized and marked as DELIVERED
