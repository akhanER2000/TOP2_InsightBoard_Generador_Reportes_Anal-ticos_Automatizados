# 🔍 findings.md — Research, Discoveries & Constraints
> **InsightBoard: Generador de Reportes Analíticos Automatizados**  
> Last Updated: 2026-04-14

---

## Research Log

### 2026-04-14 — Project Initialization
- **Discovery**: Workspace initialized at `j:\Code\InsightBoard_Generador_Reportes_Analiticos_Automatizados`
- **Finding**: Clean workspace — no pre-existing code, configs, or data.

### 2026-04-14 — Discovery Answers Received
- **Architecture Decision**: 100% client-side processing. No backend. No external APIs.
- **Input Source**: User-uploaded CSV files via browser file picker.
- **Output Target**: React web application rendering dynamic visual reports.
- **Key Discovery**: Session isolation required — data must never persist beyond browser memory.
- **Data Flow**: CSV Upload → Parse → Profile (DatasetMeta) → Analyze (AnalysisResult) → Render Report

### 2026-04-14 — Skills Verification (Phase L)
- **Skill: `processing-tabular-data`** — Verified ✅ (444 lines)
  - PapaParse patterns, data cleaning pipelines, `simple-statistics` integration
  - `profileDataset()` and `correlationMatrix()` function patterns adopted
- **Skill: `visualizing-data-charts`** — Verified ✅ (362 lines)
  - Recharts templates (primary for React), premium color palettes
  - CSS chart container templates with glassmorphism styling
- **Firecrawl**: MCP server tool — available for Phase S (visual identity extraction)

### 2026-04-14 — Phase A Build Discoveries
- **simple-statistics ESM**: Does NOT export a default — must use `import * as ss from 'simple-statistics'`
- **PapaParse in browser**: Works without `header: true` when using manual header resolution (needed for duplicate header detection)
- **Demo file loading**: Native `<input type="file">` can't be programmatically triggered with specific files in modern browsers. Solution: `fetch()` + `new File()` + `DataTransfer` API
- **Phone PII false positives**: The phone regex may match large numeric values (e.g., Chilean phone format +569XXXXXXXX matches similar patterns). For datos_ventas.csv, detected 2 PII warnings which may include false positives from numeric data — acceptable behavior per SOP (flag, don't redact)
- **Correlation guard**: Successfully excludes columns with <30 valid rows. In datos_problematicos.csv, `columna_casi_vacia` (18 valid rows) was correctly excluded from correlation matrix
- **Type detection heuristics**: Mixed-type columns (valor_mixto) correctly classified as 'text' when no single type dominates >80%

---

## Technology Stack (Confirmed & Deployed)

| Component | Technology | Version | Status |
|---|---|---|---|
| **Framework** | React + Vite | React 19, Vite 8 | ✅ Deployed |
| **CSV Parsing** | PapaParse | Latest | ✅ Working |
| **Charting** | Recharts | Latest | ✅ Working |
| **Statistics** | simple-statistics | Latest | ✅ Working (ESM named imports) |
| **Icons** | Lucide React | Latest | ✅ Working |
| **PII Detection** | Custom regex | — | ✅ Working |
| **UUID** | `crypto.randomUUID()` | Native | ✅ Working |
| **Styling** | Vanilla CSS | — | ✅ 400+ lines design system |

---

## Constraints & Limitations (Verified)

1. ~~Protocol Constraint~~ → LIFTED — schemas approved, code written.
2. **File Size**: Max 50MB — reject before parse. ✅ Implemented
3. **Memory**: Large CSVs in browser memory — works fine for test sizes (150–500 rows). Performance testing needed for 100K+ rows.
4. **Browser Compatibility**: Tested in Chromium-based browsers. No known issues.
5. **No Persistence**: Page refresh = data loss. By design (Rule 8: Memory-Only Data).
6. **Statistical Validity**: Correlation ≥30 rows enforced. Outlier detection requires numeric columns.
7. **PII False Positives**: Phone regex may match large numbers — acceptable per SOP.

---

## External Resources & References

- Skill resources: `.agent/skills/processing-tabular-data/resources/`
- Skill resources: `.agent/skills/visualizing-data-charts/resources/`
- Color palettes: `.agent/skills/visualizing-data-charts/resources/color-palettes.json`
- 21st.dev patterns: Tabs, dropzone, metric cards — adapted into custom components
