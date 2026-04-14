// src/components/WarningsPanel.jsx
// Uses: Alert, AlertTitle, AlertDescription from 21st.dev (https://21st.dev/r/shadcn/alert)
// Uses: Badge from 21st.dev (https://21st.dev/r/shadcn/badge)
import { ShieldAlert, Info } from 'lucide-react';
import { Alert, AlertTitle, AlertDescription } from './ui/alert';
import { Badge } from './ui/badge';

const WARNING_META = {
  pii: {
    label: 'PII Detectado',
    icon: '🔐',
    cls: 'pii',
    desc: 'Datos personales identificables encontrados en esta columna.',
  },
  high_nulls: {
    label: 'Alto % de Nulos',
    icon: '⚠️',
    cls: 'high_nulls',
    desc: 'Columna con más del 80% de valores nulos.',
  },
  duplicate_header: {
    label: 'Header Duplicado',
    icon: '🔁',
    cls: 'duplicate_header',
    desc: 'Nombre de columna duplicado — renombrado automáticamente.',
  },
  insufficient_data: {
    label: 'Datos Insuficientes',
    icon: '📊',
    cls: 'insufficient_data',
    desc: 'Menos de 30 filas válidas — correlación excluida.',
  },
};

export default function WarningsPanel({ warnings }) {
  if (!warnings?.length) {
    return (
      <div className="no-warnings fade-in">
        <div className="no-warnings-icon">✅</div>
        <h3 style={{ color: 'var(--brand-secondary)', marginBottom: 8 }}>Dataset limpio</h3>
        <p>No se detectaron advertencias en este dataset. ¡Excelente calidad de datos!</p>
      </div>
    );
  }

  // Sort by severity: pii > insufficient_data > high_nulls > duplicate_header
  const order = { pii: 0, insufficient_data: 1, high_nulls: 2, duplicate_header: 3 };
  const sorted = [...warnings].sort((a, b) => (order[a.type] ?? 9) - (order[b.type] ?? 9));

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
        <ShieldAlert size={18} style={{ color: 'var(--semantic-danger)' }} />
        <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
          {warnings.length} alerta{warnings.length !== 1 ? 's' : ''} detectada{warnings.length !== 1 ? 's' : ''}
        </span>
      </div>
      <div className="warning-grid">
        {sorted.map((w, i) => {
          const meta = WARNING_META[w.type] ?? WARNING_META.insufficient_data;
          return (
            <Alert key={i} variant={w.type} className="fade-in" aria-label={`${meta.label}: ${w.column}`}>
              <div className="warning-icon">{meta.icon}</div>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 3 }}>
                  <AlertTitle>{w.column}</AlertTitle>
                  <Badge variant={w.type === 'pii' ? 'danger' : 'warning'}>{meta.label}</Badge>
                </div>
                <AlertDescription>{w.message}</AlertDescription>
              </div>
            </Alert>
          );
        })}
      </div>

      <div style={{ marginTop: 20, padding: '12px 16px', background: 'var(--bg-surface)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)', display: 'flex', gap: 10, alignItems: 'flex-start' }}>
        <Info size={15} style={{ color: 'var(--brand-tertiary)', flexShrink: 0, marginTop: 2 }} />
        <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', lineHeight: 1.6 }}>
          <strong style={{ color: 'var(--text-secondary)' }}>Nota:</strong> Los datos PII detectados NO han sido redactados ni modificados. 
          InsightBoard solo genera alertas informativas. Para datasets en producción, considera aplicar 
          técnicas de anonimización antes de compartir este reporte.
        </p>
      </div>
    </div>
  );
}
