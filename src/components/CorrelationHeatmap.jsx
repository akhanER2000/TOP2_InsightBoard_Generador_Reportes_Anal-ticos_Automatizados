// src/components/CorrelationHeatmap.jsx
// Colors aligned with branding-guidelines.md (teal positive, red negative)
// Hardcoded values mirror CSS :root vars — Recharts/SVG cannot read CSS custom properties

// ── Design tokens (mirrored from CSS :root for inline SVG/style usage) ──
const TOKENS = {
  textMuted:     '#52525B',   // --text-muted
  textSecondary: '#A0A0AB',   // --text-secondary
  corrPositive:  [0,163,150], // --corr-positive (#00A396) as RGB tuple
  corrNegative:  [239,68,68], // --corr-negative (#EF4444) as RGB tuple
  corrNeutral:   'rgba(255,255,255,0.04)', // --corr-neutral
};

function corrColor(val) {
  if (val === null) return { bg: TOKENS.corrNeutral, text: TOKENS.textMuted };
  const abs = Math.abs(val);
  if (val > 0) {
    const [r,g,b] = TOKENS.corrPositive;
    const alpha = 0.12 + abs * 0.72;
    return { bg: `rgba(${r},${g},${b},${alpha})`, text: abs > 0.5 ? '#e6fff8' : TOKENS.textSecondary };
  } else {
    const [r,g,b] = TOKENS.corrNegative;
    const alpha = 0.12 + abs * 0.72;
    return { bg: `rgba(${r},${g},${b},${alpha})`, text: abs > 0.5 ? '#fce7e7' : TOKENS.textSecondary };
  }
}

function shortName(name, max = 10) {
  return name.length > max ? name.slice(0, max - 1) + '…' : name;
}

export default function CorrelationHeatmap({ correlationMatrix }) {
  if (!correlationMatrix?.columns?.length) {
    return (
      <div className="empty-state">
        <div className="empty-state-icon">🔗</div>
        <p>No hay suficientes columnas numéricas con ≥30 filas válidas para calcular correlaciones.</p>
        <p style={{ marginTop: 8, fontSize: '0.8rem', color: 'var(--text-muted)' }}>
          Revisa la pestaña Advertencias para más detalles.
        </p>
      </div>
    );
  }

  const { columns, matrix } = correlationMatrix;

  return (
    <div>
      <div style={{ marginBottom: 16 }}>
        <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
          Matriz de correlación de Pearson · {columns.length} columnas numéricas
        </p>
        <div style={{ display: 'flex', gap: 16, marginTop: 8, flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.72rem', color: 'var(--text-muted)' }}>
            <div style={{ width: 16, height: 16, borderRadius: 4, background: 'rgba(0,163,150,0.75)' }} />
            Correlación positiva fuerte (+1)
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.72rem', color: 'var(--text-muted)' }}>
            <div style={{ width: 16, height: 16, borderRadius: 4, background: 'rgba(239,68,68,0.75)' }} />
            Correlación negativa fuerte (−1)
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.72rem', color: 'var(--text-muted)' }}>
            <div style={{ width: 16, height: 16, borderRadius: 4, background: 'rgba(255,255,255,0.06)' }} />
            Sin correlación (0)
          </div>
        </div>
      </div>

      <div className="heatmap-grid">
        <table className="heatmap-table" aria-label="Matriz de correlación">
          <thead>
            <tr>
              <th style={{ width: 90 }}></th>
              {columns.map(c => (
                <th key={c} className="col-head" title={c}>{shortName(c, 8)}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {matrix.map((row, i) => (
              <tr key={columns[i]}>
                <th title={columns[i]}>{shortName(columns[i])}</th>
                {row.map((val, j) => {
                  const { bg, text } = corrColor(val);
                  const display = val === null ? '–' : val === 1 ? '1.00' : val?.toFixed(2);
                  return (
                    <td
                      key={j}
                      className="heatmap-cell"
                      style={{ background: bg, color: text }}
                      title={`${columns[i]} × ${columns[j]}: ${display}`}
                      aria-label={`Correlación entre ${columns[i]} y ${columns[j]}: ${display}`}
                    >
                      {display}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
