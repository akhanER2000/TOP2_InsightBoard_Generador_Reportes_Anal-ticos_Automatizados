// src/components/OutliersAndTrends.jsx
import {
  ScatterChart, Scatter, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, ReferenceLine
} from 'recharts';

const TREND_META = {
  increasing: { label: '↑ Creciente', emoji: '📈' },
  decreasing: { label: '↓ Decreciente', emoji: '📉' },
  stable: { label: '→ Estable', emoji: '➡️' },
  volatile: { label: '≋ Volátil', emoji: '〰️' },
};

export function TrendPanel({ trends }) {
  if (!trends?.length) {
    return (
      <div className="empty-state">
        <div className="empty-state-icon">📈</div>
        <p>No hay columnas numéricas con suficientes datos para detectar tendencias.</p>
      </div>
    );
  }

  return (
    <div className="trend-grid">
      {trends.map(t => {
        const meta = TREND_META[t.direction] ?? TREND_META.volatile;
        return (
          <div key={t.column} className="trend-card">
            <div className="trend-name" title={t.column}>
              {t.column.length > 26 ? t.column.slice(0, 24) + '…' : t.column}
            </div>
            <div className={`trend-direction ${t.direction}`}>
              <span>{meta.emoji}</span> {meta.label}
            </div>
            <div className="trend-r2">
              slope: {t.slope.toFixed(4)} · R²: {t.rSquared.toFixed(3)}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function OutlierPanel({ outliers }) {
  if (!outliers?.length) {
    return (
      <div className="empty-state">
        <div className="empty-state-icon">🎯</div>
        <p>No se detectaron outliers en las columnas numéricas.</p>
      </div>
    );
  }

  return (
    <div className="charts-grid">
      {outliers.map(o => (
        <div key={o.column} className="outlier-card chart-wrap">
          <div className="outlier-header">
            <div>
              <div className="chart-title">{o.column}</div>
              <div className="chart-sub">Método: {o.method}</div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div className="outlier-count">{o.count}</div>
              <div className={`alert-tag ${o.count === 0 ? 'none' : ''}`}>
                {o.count === 0 ? 'sin outliers' : `outlier${o.count !== 1 ? 's' : ''}`}
              </div>
            </div>
          </div>
          <div className="outlier-bounds">
            límite inf: {o.bounds.lower.toLocaleString('es-CL', { maximumFractionDigits: 2 })} ·{' '}
            límite sup: {o.bounds.upper.toLocaleString('es-CL', { maximumFractionDigits: 2 })}
          </div>
        </div>
      ))}
    </div>
  );
}
