# 📜 gemini.md — Project Constitution
> **InsightBoard: Generador de Reportes Analíticos Automatizados**  
> Last Updated: 2026-04-14  
> Status: 🟢 PROJECT COMPLETE — All Phases Done (0, B, L, A, S, T)

---

## 1. Project Identity

| Field | Value |
|---|---|
| **Project Name** | InsightBoard — Generador de Reportes Analíticos Automatizados |
| **Created** | 2026-04-14 |
| **Phase** | Phase T (Trigger) Complete — PROJECT DELIVERED |
| **Owner** | User |
| **North Star** | Herramienta web que transforma cualquier CSV en un reporte analítico visual automatizado |
| **Architecture** | 100% client-side React app — no backend, no external APIs |

---

## 2. Data Schema

> ✅ **APPROVED** — Schemas confirmed by user on 2026-04-14. Development unlocked.

### 2.1 Input Schema — `DatasetMeta`

The raw shape of the data after a CSV file is parsed and profiled.

```json
{
  "DatasetMeta": {
    "filename": "string — original CSV filename",
    "rowCount": "number — total rows in the dataset",
    "columnCount": "number — total columns in the dataset",
    "columns": [
      {
        "name": "string — column header name",
        "detectedType": "string — 'numeric' | 'categorical' | 'datetime' | 'text' | 'boolean'",
        "nullCount": "number — count of null/empty values",
        "nullPercent": "number — percentage of null values (0-100)",
        "uniqueCount": "number — count of distinct values",
        "stats": {
          "// NUMERIC COLUMNS": {
            "min": "number",
            "max": "number",
            "mean": "number",
            "median": "number",
            "stdDev": "number",
            "q1": "number — 25th percentile",
            "q3": "number — 75th percentile"
          },
          "// CATEGORICAL COLUMNS": {
            "topValues": [
              { "value": "string", "count": "number", "percent": "number" }
            ],
            "mode": "string"
          },
          "// DATETIME COLUMNS": {
            "earliest": "string — ISO date",
            "latest": "string — ISO date",
            "range": "string — human-readable range"
          }
        }
      }
    ],
    "uploadedAt": "string — ISO 8601 timestamp",
    "sessionId": "string — UUID v4, unique per browser session"
  }
}
```

### 2.2 Output Schema — `AnalysisResult`

The processed analysis payload rendered in the report.

```json
{
  "AnalysisResult": {
    "correlationMatrix": {
      "columns": ["string — column names included"],
      "matrix": "number[][] — NxN correlation coefficients (-1 to 1)"
    },
    "outliers": [
      {
        "column": "string",
        "method": "string — 'IQR' | 'Z-Score'",
        "count": "number",
        "indices": "number[] — row indices of outlier values",
        "bounds": {
          "lower": "number",
          "upper": "number"
        }
      }
    ],
    "distributions": [
      {
        "column": "string",
        "type": "string — 'histogram' | 'frequency'",
        "bins": [
          { "label": "string", "count": "number" }
        ],
        "skewness": "number",
        "kurtosis": "number"
      }
    ],
    "trends": [
      {
        "column": "string",
        "direction": "string — 'increasing' | 'decreasing' | 'stable' | 'volatile'",
        "slope": "number",
        "rSquared": "number"
      }
    ],
    "warnings": [
      {
        "type": "string — 'pii' | 'high_nulls' | 'duplicate_header' | 'insufficient_data'",
        "column": "string — affected column name",
        "message": "string — human-readable warning message"
      }
    ]
  }
}
```

### 2.3 Warning Types Reference

| Type | Trigger Condition | Severity |
|---|---|---|
| `pii` | Column contains emails, phone numbers, RUTs/DNIs | 🔴 High |
| `high_nulls` | Column has >80% null values | 🟡 Medium |
| `duplicate_header` | Two or more columns share the same header name | 🟡 Medium |
| `insufficient_data` | Column has <30 valid (non-null) rows for statistical operations | 🟠 Medium-High |

---

## 3. Behavioral Rules

> Rules governing how the system must act — derived from Discovery Q5.

1. **File Size Limit**: Reject CSV files >50MB with a clear, user-friendly error message before any processing begins.
2. **High Null Warning**: Columns with >80% null values must be flagged with a `high_nulls` warning in the analysis output. They should still be included but visually marked.
3. **Correlation Guard**: Correlation must NOT be calculated between columns with fewer than 30 valid (non-null) rows. These must generate an `insufficient_data` warning instead.
4. **Duplicate Header Resolution**: If duplicate column headers are detected, they must be automatically renamed (e.g., `col`, `col_1`, `col_2`) and a `duplicate_header` warning must be generated.
5. **PII Detection**: The system must scan column values for patterns matching emails, phone numbers, and national IDs (RUTs/DNIs) and generate a `pii` warning. Data is NOT redacted — only flagged.
6. **Session Isolation**: Each user session gets a unique `sessionId` (UUID v4). All data is scoped to the session and lives only in browser memory. Two simultaneous users must never see each other's data.
7. **Client-Side Only**: All processing happens in the browser. No data leaves the client machine. No server calls for data processing.

---

## 4. Architectural Invariants

1. **3-Layer Architecture**: All logic is separated into `architecture/` (SOPs), Navigation (reasoning/routing), and `tools/` (deterministic scripts).
2. **Data-First**: No tool script is written before its input/output schema is defined here.
3. **Self-Annealing**: Every failure triggers Analyze → Patch → Test → Update Architecture.
4. **Intermediates vs. Deliverables**: `.tmp/` for ephemeral data; cloud/final destination for payloads.
5. **SOP Before Code**: If logic changes, update the SOP in `architecture/` before updating `tools/`.
6. **Environment Isolation**: All secrets/tokens live in `.env` — never hardcoded.
7. **Zero Backend**: This project has NO server component. All logic is client-side JavaScript/React.
8. **Memory-Only Data**: CSV data exists only in browser memory during the session. No localStorage, no IndexedDB for raw data.

---

## 5. Integrations & External Services

> Confirmed: No external integrations required.

| Service | Purpose | Credentials Ready? |
|---|---|---|
| *None* | 100% client-side processing | N/A |

---

## 6. Skills Registry

> Verified and available for development.

| Skill | Status | Purpose |
|---|---|---|
| `processing-tabular-data` | ✅ Verified | CSV parsing, data cleaning, statistical analysis, profiling |
| `visualizing-data-charts` | ✅ Verified | Charts, graphs, dashboards (Recharts, Chart.js, D3.js) |

---

## 7. Change Log

| Date | Change | Reason |
|---|---|---|
| 2026-04-14 | Initial constitution created | Protocol 0 initialization |
| 2026-04-14 | Discovery answers recorded, schemas defined | Phase 1 Blueprint — Discovery complete |
| 2026-04-14 | Schemas approved, blueprint approved by user | Phase 1 Blueprint — APPROVED |
| 2026-04-14 | Skills verified, Phase L complete | Phase 2 Link — connectivity confirmed |
| 2026-04-14 | Full 3-layer build: 5 SOPs, 4 tools, 9 components, 3 test CSVs. All 7 behavioral rules verified. | Phase 3 Architect — COMPLETE |
