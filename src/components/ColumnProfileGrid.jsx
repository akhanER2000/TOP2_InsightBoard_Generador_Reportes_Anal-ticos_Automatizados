// src/components/ColumnProfileGrid.jsx
import { Activity, Hash, AlignLeft, Calendar, ToggleLeft } from 'lucide-react';

const TYPE_META = {
  numeric:     { label: 'Numérico',      icon: <Hash size={11} />,        cls: 'numeric' },
  categorical: { label: 'Categórico',    icon: <AlignLeft size={11} />,   cls: 'categorical' },
  datetime:    { label: 'Fecha/Hora',    icon: <Calendar size={11} />,    cls: 'datetime' },
  text:        { label: 'Texto',         icon: <Activity size={11} />,    cls: 'text' },
  boolean:     { label: 'Booleano',      icon: <ToggleLeft size={11} />,  cls: 'boolean' },
};

function NullBar({ pct }) {
  const cls = pct > 80 ? 'danger' : pct > 40 ? 'warn' : '';
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', marginBottom: 3 }}>
        <span style={{ color: 'var(--text-muted)' }}>Nulos</span>
        <span style={{ color: cls === 'danger' ? 'var(--semantic-danger)' : cls === 'warn' ? 'var(--semantic-warning)' : 'var(--brand-secondary)', fontWeight: 600 }}>
          {pct}%
        </span>
      </div>
      <div className="null-bar-track">
        <div className={`null-bar-fill ${cls}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

function StatItem({ k, v }) {
  if (v === undefined || v === null) return null;
  return (
    <div className="profile-kv">
      <span className="profile-kv-key">{k}: </span>
      <span className="profile-kv-val">{typeof v === 'number' ? v.toLocaleString('es-CL', { maximumFractionDigits: 4 }) : String(v)}</span>
    </div>
  );
}

export default function ColumnProfileGrid({ columns }) {
  return (
    <div className="profile-grid">
      {columns.map(col => {
        const meta = TYPE_META[col.detectedType] ?? TYPE_META.text;
        const s = col.stats ?? {};

        return (
          <div key={col.name} className="profile-card fade-in">
            <div className="profile-col-name" title={col.name}>
              {col.name.length > 28 ? col.name.slice(0, 26) + '…' : col.name}
            </div>
            <div className="profile-meta">
              <span className={`type-badge ${meta.cls}`}>{meta.icon}&nbsp;{meta.label}</span>
              <span className="profile-stat">{col.uniqueCount.toLocaleString()} únicos</span>
            </div>

            <NullBar pct={col.nullPercent} />

            <div className="profile-stats-grid" style={{ marginTop: 10 }}>
              {col.detectedType === 'numeric' && (
                <>
                  <StatItem k="mín" v={s.min} />
                  <StatItem k="máx" v={s.max} />
                  <StatItem k="media" v={s.mean} />
                  <StatItem k="mediana" v={s.median} />
                  <StatItem k="σ" v={s.stdDev} />
                  <StatItem k="IQR" v={s.q1 !== undefined ? `${s.q1} – ${s.q3}` : undefined} />
                </>
              )}
              {col.detectedType === 'categorical' && (
                <>
                  <StatItem k="moda" v={s.mode} />
                  {s.topValues?.slice(0, 3).map(tv => (
                    <StatItem key={tv.value} k={`"${String(tv.value).slice(0, 12)}"`} v={`${tv.count} (${tv.percent}%)`} />
                  ))}
                </>
              )}
              {col.detectedType === 'datetime' && (
                <>
                  <StatItem k="inicio" v={s.earliest} />
                  <StatItem k="fin" v={s.latest} />
                  <StatItem k="rango" v={s.range} />
                </>
              )}
              {col.detectedType === 'boolean' && s.topValues?.map(tv => (
                <StatItem key={tv.value} k={tv.value} v={`${tv.count} (${tv.percent}%)`} />
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
