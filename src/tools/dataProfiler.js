// tools/dataProfiler.js — Column Profiling & Type Detection
// SOP: architecture/data-profiling.md

import * as ss from 'simple-statistics';

/** Generate a UUID v4 for session isolation */
export function generateSessionId() {
  return crypto.randomUUID();
}

/** Detect the dominant type of a column's non-null values */
function detectType(values) {
  const nonNull = values.filter(v => v !== null && v !== undefined);
  if (nonNull.length === 0) return 'text';

  // Boolean check
  const boolSet = new Set(['true', 'false', 'yes', 'no', 'sí', 'si', '1', '0', 'verdadero', 'falso']);
  const boolCount = nonNull.filter(v => boolSet.has(String(v).toLowerCase())).length;
  if (boolCount / nonNull.length > 0.8) return 'boolean';

  // Datetime check
  const dateRe = /^\d{4}[-/]\d{1,2}[-/]\d{1,2}|^\d{1,2}[-/]\d{1,2}[-/]\d{2,4}/;
  const dateCount = nonNull.filter(v => dateRe.test(String(v))).length;
  if (dateCount / nonNull.length > 0.7) return 'datetime';

  // Numeric check
  const numCount = nonNull.filter(v => v !== '' && !isNaN(Number(String(v).replace(/,/g, '')))).length;
  if (numCount / nonNull.length > 0.8) return 'numeric';

  // Categorical vs text (low vs high uniqueness)
  const uniqueRatio = new Set(nonNull).size / nonNull.length;
  if (uniqueRatio < 0.5) return 'categorical';

  return 'text';
}

/** Compute numeric stats for an array of valid numbers */
function numericStats(nums) {
  if (nums.length === 0) return {};
  const sorted = [...nums].sort((a, b) => a - b);
  return {
    min: ss.min(nums),
    max: ss.max(nums),
    mean: +ss.mean(nums).toFixed(4),
    median: +ss.median(nums).toFixed(4),
    stdDev: nums.length > 1 ? +ss.standardDeviation(nums).toFixed(4) : 0,
    q1: +ss.quantile(sorted, 0.25).toFixed(4),
    q3: +ss.quantile(sorted, 0.75).toFixed(4),
  };
}

/** Compute categorical top-values and mode */
function categoricalStats(values) {
  const freq = {};
  for (const v of values) {
    const key = String(v);
    freq[key] = (freq[key] || 0) + 1;
  }
  const sorted = Object.entries(freq).sort((a, b) => b[1] - a[1]);
  return {
    mode: sorted[0]?.[0] ?? null,
    topValues: sorted.slice(0, 10).map(([value, count]) => ({
      value,
      count,
      percent: +((count / values.length) * 100).toFixed(1),
    })),
  };
}

/** Compute datetime stats */
function datetimeStats(values) {
  const dates = values
    .map(v => new Date(v))
    .filter(d => !isNaN(d.getTime()))
    .sort((a, b) => a - b);
  if (dates.length === 0) return {};
  const earliest = dates[0].toISOString().split('T')[0];
  const latest = dates[dates.length - 1].toISOString().split('T')[0];
  const diffDays = Math.round((dates[dates.length - 1] - dates[0]) / (1000 * 60 * 60 * 24));
  const range = diffDays > 365
    ? `${(diffDays / 365).toFixed(1)} años`
    : `${diffDays} días`;
  return { earliest, latest, range };
}

/**
 * Profile a single column and return a ColumnProfile object.
 */
function profileColumn(name, values, totalRows) {
  const nonNull = values.filter(v => v !== null && v !== undefined && v !== '');
  const nullCount = totalRows - nonNull.length;
  const nullPercent = +((nullCount / totalRows) * 100).toFixed(1);
  const uniqueCount = new Set(nonNull.map(v => String(v))).size;
  const detectedType = detectType(values);

  let stats = {};
  if (detectedType === 'numeric') {
    const nums = nonNull.map(v => Number(String(v).replace(/,/g, ''))).filter(n => !isNaN(n));
    stats = numericStats(nums);
  } else if (detectedType === 'categorical' || detectedType === 'boolean') {
    stats = categoricalStats(nonNull);
  } else if (detectedType === 'datetime') {
    stats = datetimeStats(nonNull);
  } else {
    stats = categoricalStats(nonNull);
  }

  return { name, detectedType, nullCount, nullPercent, uniqueCount, stats };
}

/**
 * Profile an entire dataset. Returns DatasetMeta.
 */
export function profileDataset(rows, headers, filename, duplicateWarnings = []) {
  const totalRows = rows.length;
  const columnCount = headers.length;
  const sessionId = generateSessionId();

  const columns = headers.map(h => {
    const values = rows.map(r => r[h] ?? null);
    return profileColumn(h, values, totalRows);
  });

  return {
    filename,
    rowCount: totalRows,
    columnCount,
    columns,
    uploadedAt: new Date().toISOString(),
    sessionId,
    _duplicateWarnings: duplicateWarnings, // passed through to warning detector
  };
}
