/*
 * Example: Chart.js Bar Chart (Vanilla JavaScript)
 *
 * Demonstrates:
 * - Canvas-based rendering
 * - Custom plugin for gradient backgrounds
 * - Responsive design
 * - Premium tooltip styling
 */

import { Chart, registerables } from 'chart.js';
Chart.register(...registerables);

const data = {
  labels: ['Q1 2024', 'Q2 2024', 'Q3 2024', 'Q4 2024', 'Q1 2025', 'Q2 2025'],
  datasets: [
    {
      label: 'Product A',
      data: [12400, 15800, 18200, 21000, 24500, 28100],
      backgroundColor: 'rgba(99, 102, 241, 0.8)',
      borderColor: '#6366f1',
      borderWidth: 1,
      borderRadius: 6,
      borderSkipped: false,
    },
    {
      label: 'Product B',
      data: [8200, 9400, 11800, 14200, 16800, 19500],
      backgroundColor: 'rgba(34, 197, 94, 0.8)',
      borderColor: '#22c55e',
      borderWidth: 1,
      borderRadius: 6,
      borderSkipped: false,
    },
    {
      label: 'Product C',
      data: [5100, 6200, 7800, 9100, 10500, 12200],
      backgroundColor: 'rgba(244, 63, 94, 0.8)',
      borderColor: '#f43f5e',
      borderWidth: 1,
      borderRadius: 6,
      borderSkipped: false,
    },
  ],
};

const config = {
  type: 'bar',
  data,
  options: {
    responsive: true,
    maintainAspectRatio: false,
    animation: {
      duration: 1200,
      easing: 'easeInOutQuart',
    },
    plugins: {
      legend: {
        position: 'top',
        align: 'end',
        labels: {
          font: { family: "'Inter', sans-serif", size: 12, weight: '500' },
          color: '#94a3b8',
          usePointStyle: true,
          pointStyle: 'rectRounded',
          padding: 20,
        },
      },
      tooltip: {
        backgroundColor: '#0f172a',
        titleFont: { family: "'Inter', sans-serif", size: 13, weight: '600' },
        bodyFont: { family: "'Inter', sans-serif", size: 12 },
        titleColor: '#f1f5f9',
        bodyColor: '#cbd5e1',
        borderColor: '#334155',
        borderWidth: 1,
        cornerRadius: 10,
        padding: 14,
        displayColors: true,
        callbacks: {
          label: (context) => ` ${context.dataset.label}: $${context.parsed.y.toLocaleString()}`,
        },
      },
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: {
          font: { family: "'Inter', sans-serif", size: 11 },
          color: '#64748b',
        },
        border: { color: '#334155' },
      },
      y: {
        grid: { color: '#1e293b', drawBorder: false },
        ticks: {
          font: { family: "'Inter', sans-serif", size: 11 },
          color: '#64748b',
          callback: (v) => `$${v / 1000}k`,
        },
        border: { display: false },
      },
    },
  },
};

// Initialize
export function initProductChart(canvasId) {
  const ctx = document.getElementById(canvasId);
  if (!ctx) {
    console.error('[ERROR] Canvas element not found:', canvasId);
    return null;
  }

  // Set dark background on container
  ctx.parentElement.style.cssText = `
    background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
    border-radius: 16px;
    padding: 24px;
    box-shadow: 0 4px 24px rgba(0, 0, 0, 0.12);
  `;

  return new Chart(ctx.getContext('2d'), config);
}
