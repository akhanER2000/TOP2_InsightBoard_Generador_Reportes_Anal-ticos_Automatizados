// src/App.jsx — InsightBoard Main Application
// Uses: Tabs, TabsList, TabsTrigger, TabsContent from 21st.dev (https://21st.dev/r/shadcn/tabs)
// Uses: Badge from 21st.dev (https://21st.dev/r/shadcn/badge)
import { useState, useCallback, useRef } from 'react';
import { LayoutDashboard, Table, GitBranch, TrendingUp, ShieldAlert, BarChart2, RefreshCw } from 'lucide-react';
import { Tabs, TabsList, TabsTrigger, TabsContent } from './components/ui/tabs';
import { Badge } from './components/ui/badge';

import FileDropzone from './components/FileDropzone';
import ProcessingView from './components/ProcessingView';
import MetricCards from './components/MetricCards';
import DataPreviewTable from './components/DataPreviewTable';
import ColumnProfileGrid from './components/ColumnProfileGrid';
import DistributionCharts from './components/DistributionCharts';
import CorrelationHeatmap from './components/CorrelationHeatmap';
import { TrendPanel, OutlierPanel } from './components/OutliersAndTrends';
import WarningsPanel from './components/WarningsPanel';
import ExportToolbar from './components/ExportToolbar';

import { validateFile, parseCSVFile } from './tools/csvParser';
import { profileDataset } from './tools/dataProfiler';
import { detectWarnings } from './tools/warningDetector';
import { runAnalysis } from './tools/analysisEngine';

// ── STATE MACHINE ──────────────────────────────────────────────────────────────
// idle → processing → done | error

const TABS = [
  { id: 'overview',       label: 'Resumen',        Icon: LayoutDashboard },
  { id: 'preview',        label: 'Datos',          Icon: Table },
  { id: 'distributions',  label: 'Distribuciones', Icon: BarChart2 },
  { id: 'correlations',   label: 'Correlaciones',  Icon: GitBranch },
  { id: 'outliers',       label: 'Outliers',       Icon: TrendingUp },
  { id: 'warnings',       label: 'Alertas',        Icon: ShieldAlert },
];

export default function App() {
  const [phase, setPhase] = useState('idle');       // idle | processing | done
  const [procStep, setProcStep] = useState('parse');
  const reportRef = useRef(null);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');

  // Data state — scoped to this session in browser memory
  const [rows, setRows] = useState(null);
  const [headers, setHeaders] = useState(null);
  const [meta, setMeta] = useState(null);
  const [analysis, setAnalysis] = useState(null);

  // ── PIPELINE ─────────────────────────────────────────────────────────────────
  const processFile = useCallback(async (file) => {
    // Step 0: Validate
    const validation = validateFile(file);
    if (!validation.valid) {
      setError(validation.error);
      return;
    }

    setError(null);
    setPhase('processing');

    try {
      // Step 1: Parse CSV
      setProcStep('parse');
      await new Promise(r => setTimeout(r, 200)); // allow UI to update
      const { rows: parsedRows, headers: parsedHeaders, duplicateWarnings } = await parseCSVFile(file);

      // Step 2: Profile columns
      setProcStep('profile');
      await new Promise(r => setTimeout(r, 100));
      const datasetMeta = profileDataset(parsedRows, parsedHeaders, file.name, duplicateWarnings);

      // Step 3: Detect warnings
      setProcStep('warnings');
      await new Promise(r => setTimeout(r, 100));
      const warnings = detectWarnings(datasetMeta, parsedRows);

      // Step 4: Statistical analysis
      setProcStep('analyze');
      await new Promise(r => setTimeout(r, 150));
      const analysisResult = runAnalysis(parsedRows, datasetMeta, warnings);

      // ✅ Done — store in session memory
      setRows(parsedRows);
      setHeaders(parsedHeaders);
      setMeta(datasetMeta);
      setAnalysis(analysisResult);
      setActiveTab('overview');
      setPhase('done');

    } catch (err) {
      console.error('[InsightBoard] Pipeline error:', err);
      setError(err.message ?? 'Error inesperado durante el procesamiento.');
      setPhase('idle');
    }
  }, []);

  const resetSession = useCallback(() => {
    setPhase('idle');
    setRows(null);
    setHeaders(null);
    setMeta(null);
    setAnalysis(null);
    setError(null);
    setProcStep('parse');
    setActiveTab('overview');
  }, []);

  // ── WARNINGS COUNT ────────────────────────────────────────────────────────────
  const warnings = analysis?.warnings ?? [];
  const piiCount = warnings.filter(w => w.type === 'pii').length;
  const warnCount = warnings.length;

  // ── RENDER ────────────────────────────────────────────────────────────────────
  return (
    <div className="app-shell">
      {/* Header */}
      <header className="app-header">
        <div className="logo-icon" aria-hidden="true">📊</div>
        <h1>InsightBoard</h1>
        <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem', marginLeft: 4, paddingTop: 2 }}>
          Analítica de CSV Automatizada
        </span>
        {phase === 'done' && (
          <>
            <span className="header-session" title="Session ID (aislamiento por sesión)">
              session: {meta?.sessionId?.slice(0, 8)}…
            </span>
            <ExportToolbar
              reportRef={reportRef}
              filename={meta?.filename?.replace(/\.csv$/i, '') ?? 'InsightBoard_Reporte'}
            />
            <button
              id="new-analysis-btn"
              className="new-analysis-btn"
              onClick={resetSession}
              aria-label="Iniciar nuevo análisis"
            >
              <RefreshCw size={14} /> Nuevo análisis
            </button>
          </>
        )}
      </header>

      {/* Main */}
      <main className="main-content">

        {/* ── IDLE: Upload ── */}
        {phase === 'idle' && (
          <div className="fade-in">
            <div style={{ textAlign: 'center', marginBottom: 40 }}>
              <h2 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: 10 }}>
                Transforma tu CSV en un reporte analítico
              </h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '1rem', maxWidth: 520, margin: '0 auto' }}>
                Sube cualquier archivo CSV y genera automáticamente perfiles de columnas, 
                correlaciones, outliers, distribuciones y alertas de calidad — todo en tu navegador.
              </p>
            </div>
            <FileDropzone
              onFile={processFile}
              error={error}
              onClearError={() => setError(null)}
            />
          </div>
        )}

        {/* ── PROCESSING ── */}
        {phase === 'processing' && (
          <ProcessingView currentStep={procStep} />
        )}

        {/* ── DONE: Report ── */}
        {phase === 'done' && meta && analysis && (
          <div className="fade-in" ref={reportRef}>
            {/* Metric Cards */}
            <MetricCards meta={meta} warnings={warnings} />

            {/* Tab Bar — 21st.dev Tabs (https://21st.dev/r/shadcn/tabs) */}
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList aria-label="Secciones del reporte">
                {TABS.map(tab => (
                  <TabsTrigger
                    key={tab.id}
                    value={tab.id}
                    id={`tab-${tab.id}`}
                    data-state={activeTab === tab.id ? 'active' : 'inactive'}
                    className={activeTab === tab.id ? 'tab-btn active' : 'tab-btn'}
                  >
                    <tab.Icon size={15} />
                    {tab.label}
                    {tab.id === 'warnings' && warnCount > 0 && (
                      <Badge variant={piiCount > 0 ? 'danger' : 'warning'}>{warnCount}</Badge>
                    )}
                  </TabsTrigger>
                ))}
              </TabsList>

            {/* Tab Panels */}
            <TabsContent value={activeTab}>

              {/* OVERVIEW */}
              {activeTab === 'overview' && (
                <div>
                  <div className="section-header">
                    <LayoutDashboard size={18} style={{ color: 'var(--brand-primary)' }} />
                    <div>
                      <h2>Resumen del Dataset</h2>
                      <p>Perfil completo de todas las columnas detectadas</p>
                    </div>
                  </div>

                  {/* Type distribution mini-summary */}
                  <div style={{ display: 'flex', gap: 10, marginBottom: 20, flexWrap: 'wrap' }}>
                    {['numeric', 'categorical', 'datetime', 'text', 'boolean'].map(type => {
                      const count = meta.columns.filter(c => c.detectedType === type).length;
                      if (!count) return null;
                      return (
                        <span key={type} className={`type-badge ${type}`} style={{ padding: '5px 14px', fontSize: '0.78rem' }}>
                          {count} {type === 'numeric' ? 'numéricas' : type === 'categorical' ? 'categóricas' : type === 'datetime' ? 'fechas' : type === 'boolean' ? 'booleanas' : 'texto'}
                        </span>
                      );
                    })}
                  </div>

                  <ColumnProfileGrid columns={meta.columns} />
                </div>
              )}

              {/* DATA PREVIEW */}
              {activeTab === 'preview' && (
                <div>
                  <div className="section-header">
                    <Table size={18} style={{ color: 'var(--chart-4)' }} />
                    <div>
                      <h2>Vista Previa de Datos</h2>
                      <p>Primeras filas del CSV parseado con encabezados resueltos</p>
                    </div>
                  </div>
                  <DataPreviewTable rows={rows} headers={headers} />
                </div>
              )}

              {/* DISTRIBUTIONS */}
              {activeTab === 'distributions' && (
                <div>
                  <div className="section-header">
                    <BarChart2 size={18} style={{ color: 'var(--chart-8)' }} />
                    <div>
                      <h2>Distribuciones</h2>
                      <p>Histogramas para columnas numéricas · Frecuencias para categóricas</p>
                    </div>
                  </div>
                  <DistributionCharts distributions={analysis.distributions} />
                </div>
              )}

              {/* CORRELATIONS */}
              {activeTab === 'correlations' && (
                <div>
                  <div className="section-header">
                    <GitBranch size={18} style={{ color: 'var(--brand-secondary)' }} />
                    <div>
                      <h2>Matriz de Correlaciones</h2>
                      <p>Correlación de Pearson entre columnas numéricas (mín. 30 filas válidas)</p>
                    </div>
                  </div>
                  <div className="chart-wrap">
                    <CorrelationHeatmap correlationMatrix={analysis.correlationMatrix} />
                  </div>
                </div>
              )}

              {/* OUTLIERS & TRENDS */}
              {activeTab === 'outliers' && (
                <div>
                  <div className="section-header">
                    <TrendingUp size={18} style={{ color: 'var(--brand-primary)' }} />
                    <div>
                      <h2>Outliers y Tendencias</h2>
                      <p>Detección IQR de valores atípicos · Regresión lineal por columna</p>
                    </div>
                  </div>

                  <h3 style={{ marginBottom: 12, color: 'var(--text-secondary)', fontSize: '0.9rem', fontWeight: 600 }}>
                    📦 Valores Atípicos (IQR)
                  </h3>
                  <OutlierPanel outliers={analysis.outliers} />

                  <h3 style={{ margin: '24px 0 12px', color: 'var(--text-secondary)', fontSize: '0.9rem', fontWeight: 600 }}>
                    📈 Tendencias Temporales
                  </h3>
                  <TrendPanel trends={analysis.trends} />
                </div>
              )}

              {/* WARNINGS */}
              {activeTab === 'warnings' && (
                <div>
                  <div className="section-header">
                    <ShieldAlert size={18} style={{ color: 'var(--semantic-danger)' }} />
                    <div>
                      <h2>Alertas de Calidad</h2>
                      <p>PII detectado · Nulos excesivos · Headers duplicados · Datos insuficientes</p>
                    </div>
                  </div>
                  <WarningsPanel warnings={warnings} />
                </div>
              )}
            </TabsContent>
            </Tabs>
          </div>
        )}
      </main>
    </div>
  );
}
