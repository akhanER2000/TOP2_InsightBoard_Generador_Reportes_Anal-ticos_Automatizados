// tools/warningDetector.js — Warning Detection System
// SOP: architecture/warning-detection.md

const PII_PATTERNS = {
  email: /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/,
  phone: /(\+?56\s?)?(\+?\d{1,3}[-.\s]?)?\(?\d{2,4}\)?[-.\s]?\d{3,4}[-.\s]?\d{3,4}/,
  rut: /\b\d{1,2}\.?\d{3}\.?\d{3}[-]?[0-9kK]\b/,
};

const PII_THRESHOLD = 3; // Minimum matches to trigger warning
const HIGH_NULL_THRESHOLD = 80;
const MIN_ROWS_FOR_STATS = 30;

/**
 * Scan a set of sample values for PII patterns.
 * Returns the type of PII found, or null.
 */
function detectPII(values) {
  const sample = values.filter(v => v !== null).slice(0, 100);
  const results = [];
  for (const [piiType, pattern] of Object.entries(PII_PATTERNS)) {
    const matches = sample.filter(v => pattern.test(String(v))).length;
    if (matches >= PII_THRESHOLD) {
      results.push({ piiType, matches });
    }
  }
  return results;
}

/**
 * Generate all warnings for a dataset.
 * Returns Warning[]
 */
export function detectWarnings(datasetMeta, rows) {
  const warnings = [];

  // 1. Pass through duplicate header warnings from parser
  if (datasetMeta._duplicateWarnings?.length > 0) {
    warnings.push(...datasetMeta._duplicateWarnings);
  }

  for (const col of datasetMeta.columns) {
    // 2. High nulls warning
    if (col.nullPercent > HIGH_NULL_THRESHOLD) {
      warnings.push({
        type: 'high_nulls',
        column: col.name,
        message: `La columna "${col.name}" tiene un ${col.nullPercent}% de valores nulos (umbral: 80%). Los resultados estadísticos pueden no ser representativos.`,
      });
    }

    // 3. Insufficient data warning
    const validCount = datasetMeta.rowCount - col.nullCount;
    if (validCount < MIN_ROWS_FOR_STATS) {
      warnings.push({
        type: 'insufficient_data',
        column: col.name,
        message: `La columna "${col.name}" solo tiene ${validCount} valores válidos (mínimo requerido: ${MIN_ROWS_FOR_STATS}). Las estadísticas de correlación no serán calculadas.`,
      });
    }

    // 4. PII detection
    const columnValues = rows.map(r => r[col.name]);
    const piiFound = detectPII(columnValues);
    for (const { piiType, matches } of piiFound) {
      const labels = { email: 'correos electrónicos', phone: 'números de teléfono', rut: 'RUTs/DNIs' };
      warnings.push({
        type: 'pii',
        column: col.name,
        message: `⚠️ PII detectado en "${col.name}": se encontraron ${matches} ${labels[piiType]} en los primeros 100 registros. Los datos NO han sido redactados — solo marcados como sensibles.`,
        piiType,
      });
    }
  }

  return warnings;
}

/** Get severity level for sorting/display */
export function getWarningSeverity(type) {
  const levels = { pii: 3, insufficient_data: 2, high_nulls: 1, duplicate_header: 1 };
  return levels[type] ?? 0;
}

/** Group warnings by type */
export function groupWarnings(warnings) {
  return warnings.reduce((acc, w) => {
    if (!acc[w.type]) acc[w.type] = [];
    acc[w.type].push(w);
    return acc;
  }, {});
}
