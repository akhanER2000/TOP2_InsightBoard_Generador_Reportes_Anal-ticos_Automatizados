// src/components/MetricCards.jsx
// Uses: Card, CardTitle, CardDescription from 21st.dev (https://21st.dev/r/shadcn/card)
import { FileText, Rows, Columns, Clock, ShieldAlert } from 'lucide-react';
import { Card, CardTitle, CardDescription } from './ui/card';

function fmt(n) {
  return n >= 1_000_000
    ? `${(n / 1_000_000).toFixed(1)}M`
    : n >= 1_000
    ? `${(n / 1_000).toFixed(1)}K`
    : String(n);
}

export default function MetricCards({ meta, warnings }) {
  const piiWarnings = warnings.filter(w => w.type === 'pii').length;
  const highNulls = warnings.filter(w => w.type === 'high_nulls').length;

  const uploadDate = new Date(meta.uploadedAt).toLocaleString('es-CL', {
    day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit'
  });

  return (
    <div className="metric-grid">
      <Card>
        <div className="metric-icon indigo"><FileText size={20} /></div>
        <CardTitle>Archivo</CardTitle>
        <div className="metric-value" style={{ fontSize: '1rem', marginTop: 4 }} title={meta.filename}>
          {meta.filename.length > 20 ? meta.filename.slice(0, 18) + '…' : meta.filename}
        </div>
        <CardDescription>{(meta.filename.split('.').pop() ?? 'csv').toUpperCase()}</CardDescription>
      </Card>

      <Card>
        <div className="metric-icon violet"><Rows size={20} /></div>
        <CardTitle>Filas</CardTitle>
        <div className="metric-value">{fmt(meta.rowCount)}</div>
        <CardDescription>registros totales</CardDescription>
      </Card>

      <Card>
        <div className="metric-icon cyan"><Columns size={20} /></div>
        <CardTitle>Columnas</CardTitle>
        <div className="metric-value">{meta.columnCount}</div>
        <CardDescription>
          {meta.columns.filter(c => c.detectedType === 'numeric').length} numéricas ·{' '}
          {meta.columns.filter(c => c.detectedType === 'categorical').length} categóricas
        </CardDescription>
      </Card>

      <Card>
        <div className="metric-icon emerald"><Clock size={20} /></div>
        <CardTitle>Cargado</CardTitle>
        <div className="metric-value" style={{ fontSize: '0.95rem', marginTop: 4 }}>{uploadDate}</div>
        <CardDescription className="mono" style={{ fontSize: '0.68rem' }}>
          {meta.sessionId.slice(0, 16)}…
        </CardDescription>
      </Card>

      {warnings.length > 0 && (
        <Card style={{ borderColor: piiWarnings > 0 ? 'rgba(239,68,68,0.25)' : 'rgba(255,190,68,0.25)' }}>
          <div className={`metric-icon ${piiWarnings > 0 ? 'rose' : 'amber'}`}>
            <ShieldAlert size={20} />
          </div>
          <CardTitle>Alertas</CardTitle>
          <div className="metric-value" style={{ color: piiWarnings > 0 ? 'var(--semantic-danger)' : 'var(--semantic-warning)' }}>
            {warnings.length}
          </div>
          <CardDescription>
            {piiWarnings > 0 && `${piiWarnings} PII · `}
            {highNulls > 0 && `${highNulls} nulos altos`}
          </CardDescription>
        </Card>
      )}
    </div>
  );
}
