// src/components/DistributionCharts.jsx
// Chart palette mirrors CSS variables --chart-1..--chart-8 from index.css
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Cell
} from 'recharts';

// ── Design tokens (mirrored from CSS :root for Recharts which can't read CSS vars) ──
const TOKENS = {
  bgElevated:    '#1E1E24',   // --bg-elevated
  border:        'rgba(255,255,255,0.06)',  // --border
  textPrimary:   '#F0F0F3',   // --text-primary
  textSecondary: '#A0A0AB',   // --text-secondary
  textMuted:     '#52525B',   // --text-muted
  gridStroke:    'rgba(255,255,255,0.05)',
  cursorFill:    'rgba(255,255,255,0.02)',
};

// Chart palette aligned with --chart-1..--chart-8
const CHART_COLORS = ['#FFBE44', '#00A396', '#4D7CFF', '#9D50FF', '#FF6B6B', '#7AFBC3', '#FF9E44', '#7CD4FD'];

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: TOKENS.bgElevated,
      border: `1px solid ${TOKENS.border}`,
      borderRadius: 10,
      padding: '10px 14px',
      fontSize: '0.8rem',
      boxShadow: '0 8px 24px rgba(0,0,0,0.4)',
    }}>
      <p style={{ color: TOKENS.textSecondary, marginBottom: 4, fontSize: '0.72rem' }}>{label}</p>
      <p style={{ color: TOKENS.textPrimary, fontWeight: 700 }}>{payload[0].value.toLocaleString()} registros</p>
    </div>
  );
};

function DistChart({ dist }) {
  const isHisto = dist.type === 'histogram';
  const skewLabel = dist.skewness !== 0
    ? `Sesgo: ${dist.skewness > 0 ? 'positivo' : 'negativo'} (${dist.skewness.toFixed(2)})`
    : '';

  return (
    <div className="chart-wrap">
      <div className="chart-title">{dist.column}</div>
      <div className="chart-sub">
        {isHisto ? `Histograma · ${dist.bins.length} bins` : `Frecuencia · Top ${dist.bins.length}`}
        {skewLabel && ` · ${skewLabel}`}
      </div>
      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={dist.bins} margin={{ top: 4, right: 8, left: -16, bottom: 4 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={TOKENS.gridStroke} />
          <XAxis
            dataKey="label"
            tick={{ fill: TOKENS.textMuted, fontSize: 10 }}
            axisLine={false}
            tickLine={false}
            interval={isHisto ? 2 : 0}
            angle={isHisto ? -20 : -30}
            textAnchor="end"
            height={40}
          />
          <YAxis tick={{ fill: TOKENS.textMuted, fontSize: 10 }} axisLine={false} tickLine={false} />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: TOKENS.cursorFill }} />
          <Bar dataKey="count" radius={[4, 4, 0, 0]} maxBarSize={48} animationDuration={800}>
            {dist.bins.map((_, i) => (
              <Cell key={i} fill={isHisto ? CHART_COLORS[0] : CHART_COLORS[i % CHART_COLORS.length]} fillOpacity={0.85} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export default function DistributionCharts({ distributions }) {
  if (!distributions?.length) {
    return (
      <div className="empty-state">
        <div className="empty-state-icon">📊</div>
        <p>No hay columnas con distribuciones calculables.</p>
      </div>
    );
  }
  return (
    <div className="charts-grid">
      {distributions.map(d => <DistChart key={d.column} dist={d} />)}
    </div>
  );
}
