// src/components/ProcessingView.jsx
import { useState, useEffect } from 'react';

const STEPS = [
  { id: 'parse',    label: 'Parseando CSV' },
  { id: 'profile',  label: 'Perfilando columnas' },
  { id: 'warnings', label: 'Detectando alertas' },
  { id: 'analyze',  label: 'Analizando datos' },
];

export default function ProcessingView({ currentStep }) {
  const currentIdx = STEPS.findIndex(s => s.id === currentStep);
  const progress = ((currentIdx + 1) / STEPS.length) * 100;

  return (
    <div className="progress-wrap fade-in">
      <div style={{ fontSize: 40, marginBottom: 16 }}>⚙️</div>
      <h3 className="progress-title">Procesando tu dataset</h3>
      <p className="progress-sub">Analizando datos de forma segura en tu navegador...</p>

      <div className="progress-bar-track" style={{ maxWidth: 400, margin: '0 auto 24px' }}>
        <div className="progress-bar-fill" style={{ width: `${progress}%`, transition: 'width 0.4s ease' }} />
      </div>

      <div className="progress-steps">
        {STEPS.map((step, i) => {
          const state = i < currentIdx ? 'done' : i === currentIdx ? 'active' : '';
          return (
            <div key={step.id} className={`progress-step ${state}`}>
              <div className={`step-dot ${state === 'active' ? 'spinning' : ''}`}
                style={{ borderRadius: state === 'active' ? '1px' : '50%' }}
              />
              {step.label}
            </div>
          );
        })}
      </div>
    </div>
  );
}
