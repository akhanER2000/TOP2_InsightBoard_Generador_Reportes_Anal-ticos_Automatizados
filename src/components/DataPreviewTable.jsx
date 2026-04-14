// src/components/DataPreviewTable.jsx
import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const PAGE_SIZE = 20;

export default function DataPreviewTable({ rows, headers }) {
  const [page, setPage] = useState(0);
  const totalPages = Math.ceil(rows.length / PAGE_SIZE);
  const pageRows = rows.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);

  return (
    <div className="table-outer">
      <div className="table-scroll">
        <table className="data-table" aria-label="Vista previa de datos del CSV">
          <thead>
            <tr>
              <th style={{ width: 50 }}>#</th>
              {headers.map(h => <th key={h} title={h}>{h}</th>)}
            </tr>
          </thead>
          <tbody>
            {pageRows.map((row, i) => (
              <tr key={page * PAGE_SIZE + i}>
                <td style={{ color: 'var(--text-muted)' }}>{page * PAGE_SIZE + i + 1}</td>
                {headers.map(h => {
                  const val = row[h];
                  return (
                    <td key={h} title={val ?? ''}>
                      {val === null || val === undefined || val === ''
                        ? <span style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>null</span>
                        : String(val)}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="table-footer">
        <span>
          Mostrando {page * PAGE_SIZE + 1}–{Math.min((page + 1) * PAGE_SIZE, rows.length)} de{' '}
          <strong>{rows.length.toLocaleString()}</strong> filas · {headers.length} columnas
        </span>
        {totalPages > 1 && (
          <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
            <button
              id="prev-page-btn"
              onClick={() => setPage(p => Math.max(0, p - 1))}
              disabled={page === 0}
              style={{ background: 'none', border: '1px solid var(--border)', color: 'var(--text-secondary)', borderRadius: 6, cursor: 'pointer', padding: '3px 8px', display: 'flex', alignItems: 'center' }}
              aria-label="Página anterior"
            >
              <ChevronLeft size={14} />
            </button>
            <span style={{ fontSize: '0.75rem' }}>Página {page + 1} / {totalPages}</span>
            <button
              id="next-page-btn"
              onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))}
              disabled={page === totalPages - 1}
              style={{ background: 'none', border: '1px solid var(--border)', color: 'var(--text-secondary)', borderRadius: 6, cursor: 'pointer', padding: '3px 8px', display: 'flex', alignItems: 'center' }}
              aria-label="Página siguiente"
            >
              <ChevronRight size={14} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
