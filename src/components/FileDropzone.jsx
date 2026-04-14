// src/components/FileDropzone.jsx
// Dropzone with drag-and-drop, click-to-upload, and demo file quick-load
import { useState, useRef, useCallback } from 'react';
import { Upload, FileText, AlertCircle, Loader } from 'lucide-react';

const DEMO_FILES = [
  { name: 'datos_ventas.csv',        desc: '500 filas · limpio · tendencias', color: 'var(--brand-secondary)' },
  { name: 'datos_encuesta.csv',      desc: '200 filas · nulos · mixto',       color: 'var(--chart-8)'         },
  { name: 'datos_problematicos.csv', desc: '150 filas · PII · duplicados',    color: 'var(--semantic-danger)' },
];

export default function FileDropzone({ onFile, error, onClearError }) {
  const [dragging, setDragging] = useState(false);
  const [loadingDemo, setLoadingDemo] = useState(null);
  const inputRef = useRef(null);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) onFile(file);
  }, [onFile]);

  const handleDragOver = (e) => { e.preventDefault(); setDragging(true); };
  const handleDragLeave = () => setDragging(false);
  const handleClick = () => inputRef.current?.click();
  const handleChange = (e) => {
    const file = e.target.files?.[0];
    if (file) onFile(file);
    e.target.value = '';
  };

  /** Load a demo CSV from public/ folder */
  const loadDemoFile = useCallback(async (filename) => {
    try {
      setLoadingDemo(filename);
      onClearError?.();
      const response = await fetch(`/${filename}`);
      if (!response.ok) throw new Error(`No se pudo cargar ${filename} (${response.status})`);
      const text = await response.text();
      const blob = new Blob([text], { type: 'text/csv' });
      const file = new File([blob], filename, { type: 'text/csv', lastModified: Date.now() });
      onFile(file);
    } catch (err) {
      console.error('[InsightBoard] Demo load error:', err);
    } finally {
      setLoadingDemo(null);
    }
  }, [onFile, onClearError]);

  return (
    <div>
      {error && (
        <div className="error-banner fade-in" role="alert">
          <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 1 }} />
          <div>
            <strong>Error al cargar el archivo</strong>
            <p style={{ marginTop: 4, fontWeight: 400 }}>{error}</p>
          </div>
          <button
            onClick={onClearError}
            style={{ marginLeft: 'auto', background: 'none', border: 'none', color: 'inherit', cursor: 'pointer', flexShrink: 0 }}
            aria-label="Cerrar error"
          >✕</button>
        </div>
      )}

      <div
        id="file-dropzone"
        className={`dropzone-area ${dragging ? 'drag-over' : ''}`}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onClick={handleClick}
        role="button"
        tabIndex={0}
        aria-label="Área de carga de archivos CSV. Haz clic o arrastra un archivo aquí."
        onKeyDown={(e) => e.key === 'Enter' && handleClick()}
      >
        <div className="dropzone-icon">
          {dragging ? '🎯' : '📊'}
        </div>
        <h2 className="dropzone-title">
          {dragging ? 'Suelta el archivo aquí' : 'Sube tu archivo CSV'}
        </h2>
        <p className="dropzone-sub">
          Arrastra y suelta tu archivo, o haz clic para seleccionarlo
        </p>
        <button className="dropzone-btn" type="button">
          <Upload size={16} />
          Seleccionar archivo CSV
        </button>
        <p className="dropzone-limit">Tamaño máximo: 50 MB · Solo archivos .csv</p>

        <input
          ref={inputRef}
          type="file"
          accept=".csv"
          onChange={handleChange}
          style={{ display: 'none' }}
          id="csv-file-input"
          aria-label="Selector de archivo CSV"
        />
      </div>

      {/* Demo file cards — CLICKABLE to auto-load test data */}
      <div style={{ marginTop: 20, padding: '16px 20px', background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)' }}>
        <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: 10, textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 600 }}>
          ⚡ Archivos de prueba — haz clic para cargar
        </p>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {DEMO_FILES.map(f => (
            <button
              key={f.name}
              id={`demo-${f.name.replace('.csv', '')}`}
              onClick={(e) => {
                e.stopPropagation();
                loadDemoFile(f.name);
              }}
              disabled={loadingDemo !== null}
              style={{
                display: 'flex', alignItems: 'center', gap: 7,
                padding: '8px 14px',
                background: loadingDemo === f.name ? 'rgba(255,190,68,0.1)' : 'var(--bg-card)',
                borderRadius: 'var(--radius-sm)',
                border: `1px solid ${loadingDemo === f.name ? 'var(--border-active)' : 'var(--border)'}`,
                cursor: loadingDemo !== null ? 'wait' : 'pointer',
                transition: 'all 0.2s ease',
                color: 'var(--text-primary)',
                textAlign: 'left',
              }}
              onMouseEnter={(e) => { if (!loadingDemo) { e.currentTarget.style.borderColor = 'var(--border-active)'; e.currentTarget.style.transform = 'translateY(-1px)'; }}}
              onMouseLeave={(e) => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.transform = 'none'; }}
              aria-label={`Cargar archivo de prueba: ${f.name}`}
            >
              {loadingDemo === f.name
                ? <Loader size={13} style={{ color: f.color, animation: 'spin 0.8s linear infinite' }} />
                : <FileText size={13} style={{ color: f.color }} />
              }
              <div>
                <div style={{ fontSize: '0.75rem', fontWeight: 600 }}>{f.name}</div>
                <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>{f.desc}</div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
