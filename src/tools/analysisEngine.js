// tools/analysisEngine.js — Statistical Analysis Engine
// SOP: architecture/analysis-engine.md

import * as ss from 'simple-statistics';

const MIN_ROWS_FOR_CORRELATION = 30;
const HISTOGRAM_BINS_DEFAULT = 10;

/** Extract numeric valid values from rows for a column */
function getNumericValues(rows, colName) {
  return rows
    .map(r => r[colName])
    .filter(v => v !== null && v !== undefined && !isNaN(Number(String(v).replace(/,/g, ''))))
    .map(v => Number(String(v).replace(/,/g, '')));
}

// ── CORRELATION MATRIX ──────────────────────────────────────────────────────

/**
 * Build Pearson correlation matrix for numeric columns with ≥30 valid rows.
 * Columns with < 30 valid rows are excluded (warned separately).
 */
export function buildCorrelationMatrix(rows, datasetMeta) {
  const eligibleCols = datasetMeta.columns.filter(col => {
    if (col.detectedType !== 'numeric') return false;
    const validCount = datasetMeta.rowCount - col.nullCount;
    return validCount >= MIN_ROWS_FOR_CORRELATION;
  });

  if (eligibleCols.length < 2) {
    return { columns: [], matrix: [] };
  }

  const colNames = eligibleCols.map(c => c.name);
  const vectors = colNames.map(name => getNumericValues(rows, name));

  const matrix = colNames.map((_, i) =>
    colNames.map((__, j) => {
      if (i === j) return 1;
      // Use paired values only (both non-null)
      const pairs = rows
        .map(r => [
          Number(String(r[colNames[i]] ?? '').replace(/,/g, '')),
          Number(String(r[colNames[j]] ?? '').replace(/,/g, '')),
        ])
        .filter(([a, b]) => !isNaN(a) && !isNaN(b));
      if (pairs.length < MIN_ROWS_FOR_CORRELATION) return null;
      try {
        return +ss.sampleCorrelation(pairs.map(p => p[0]), pairs.map(p => p[1])).toFixed(4);
      } catch {
        return null;
      }
    })
  );

  return { columns: colNames, matrix };
}

// ── OUTLIER DETECTION ────────────────────────────────────────────────────────

/** IQR-based outlier detection for a numeric column */
function detectOutliersIQR(rows, colName, colProfile) {
  const values = getNumericValues(rows, colName);
  if (values.length < 4) return null;

  const sorted = [...values].sort((a, b) => a - b);
  const q1 = ss.quantile(sorted, 0.25);
  const q3 = ss.quantile(sorted, 0.75);
  const iqr = q3 - q1;
  const lower = q1 - 1.5 * iqr;
  const upper = q3 + 1.5 * iqr;

  const indices = [];
  rows.forEach((r, idx) => {
    const v = Number(String(r[colName] ?? '').replace(/,/g, ''));
    if (!isNaN(v) && (v < lower || v > upper)) {
      indices.push(idx);
    }
  });

  return {
    column: colName,
    method: 'IQR',
    count: indices.length,
    indices: indices.slice(0, 100), // cap for performance
    bounds: { lower: +lower.toFixed(4), upper: +upper.toFixed(4) },
  };
}

export function detectOutliers(rows, datasetMeta) {
  return datasetMeta.columns
    .filter(col => col.detectedType === 'numeric' && (datasetMeta.rowCount - col.nullCount) >= 4)
    .map(col => detectOutliersIQR(rows, col.name, col))
    .filter(Boolean);
}

// ── DISTRIBUTIONS ────────────────────────────────────────────────────────────

/** Sturges' rule for bin count */
function sturgesBins(n) {
  return Math.max(5, Math.min(HISTOGRAM_BINS_DEFAULT, Math.ceil(1 + 3.322 * Math.log10(n))));
}

function buildHistogram(rows, colName) {
  const values = getNumericValues(rows, colName);
  if (values.length < 3) return null;

  const min = Math.min(...values);
  const max = Math.max(...values);
  const binCount = sturgesBins(values.length);
  const binWidth = (max - min) / binCount || 1;

  const bins = Array.from({ length: binCount }, (_, i) => {
    const start = min + i * binWidth;
    const end = start + binWidth;
    return {
      label: `${start.toFixed(1)}–${end.toFixed(1)}`,
      count: values.filter(v => i === binCount - 1 ? v >= start && v <= end : v >= start && v < end).length,
    };
  });

  let skewness = 0, kurtosis = 0;
  try {
    skewness = values.length > 2 ? +ss.sampleSkewness(values).toFixed(4) : 0;
    kurtosis = values.length > 3 ? +ss.sampleKurtosis(values).toFixed(4) : 0;
  } catch { /* insufficient data */ }

  return { column: colName, type: 'histogram', bins, skewness, kurtosis };
}

function buildFrequencyChart(rows, colName, topValues) {
  const bins = (topValues || []).slice(0, 15).map(({ value, count }) => ({
    label: String(value).slice(0, 30),
    count,
  }));
  return { column: colName, type: 'frequency', bins, skewness: 0, kurtosis: 0 };
}

export function buildDistributions(rows, datasetMeta) {
  return datasetMeta.columns
    .map(col => {
      if (col.detectedType === 'numeric') return buildHistogram(rows, col.name);
      if (['categorical', 'boolean'].includes(col.detectedType)) {
        return buildFrequencyChart(rows, col.name, col.stats?.topValues);
      }
      return null;
    })
    .filter(Boolean);
}

// ── TRENDS ───────────────────────────────────────────────────────────────────

function classifyTrend(slope, rSquared) {
  if (rSquared < 0.1) return 'volatile';
  if (Math.abs(slope) < 0.001) return 'stable';
  return slope > 0 ? 'increasing' : 'decreasing';
}

export function detectTrends(rows, datasetMeta) {
  return datasetMeta.columns
    .filter(col => col.detectedType === 'numeric' && (datasetMeta.rowCount - col.nullCount) >= 10)
    .map(col => {
      const paired = rows
        .map((r, i) => [i, Number(String(r[col.name] ?? '').replace(/,/g, ''))])
        .filter(([, v]) => !isNaN(v));
      if (paired.length < 3) return null;

      try {
        const lr = ss.linearRegression(paired);
        const predicted = paired.map(([x]) => lr.m * x + lr.b);
        const actual = paired.map(([, y]) => y);
        const rSquared = +ss.rSquared(paired, lr).toFixed(4);
        return {
          column: col.name,
          direction: classifyTrend(lr.m, rSquared),
          slope: +lr.m.toFixed(6),
          rSquared,
        };
      } catch {
        return null;
      }
    })
    .filter(Boolean);
}

// ── FULL ANALYSIS ─────────────────────────────────────────────────────────────

export function runAnalysis(rows, datasetMeta, warnings) {
  return {
    correlationMatrix: buildCorrelationMatrix(rows, datasetMeta),
    outliers: detectOutliers(rows, datasetMeta),
    distributions: buildDistributions(rows, datasetMeta),
    trends: detectTrends(rows, datasetMeta),
    warnings,
  };
}
