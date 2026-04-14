/**
 * Example: Complete CSV Processing Pipeline (Node.js)
 * 
 * Demonstrates:
 * - CSV parsing with PapaParse
 * - Data cleaning and transformation
 * - Statistical analysis with simple-statistics
 * - Grouped aggregation
 * - JSON/CSV export
 * 
 * Install: npm install papaparse simple-statistics
 */

import Papa from 'papaparse';
import ss from 'simple-statistics';
import fs from 'fs';

// ─── Step 1: Parse ───────────────────────────────────────────
function parseCSV(filePath) {
  const content = fs.readFileSync(filePath, 'utf-8');
  const result = Papa.parse(content, {
    header: true,
    dynamicTyping: true,
    skipEmptyLines: true,
    transformHeader: (h) => h.trim().toLowerCase().replace(/\s+/g, '_'),
  });

  console.log(`[INFO] Parsed ${result.data.length} rows from ${filePath}`);
  if (result.errors.length) {
    console.warn(`[WARN] ${result.errors.length} parse errors encountered`);
  }
  return result.data;
}

// ─── Step 2: Clean ───────────────────────────────────────────
function cleanData(rows) {
  const nullMarkers = ['', 'N/A', 'n/a', 'NA', 'null', 'NULL', '-', '--', 'undefined'];

  let cleaned = rows
    // Replace null markers
    .map(row => {
      const out = {};
      for (const [k, v] of Object.entries(row)) {
        out[k] = nullMarkers.includes(String(v).trim()) ? null : v;
      }
      return out;
    })
    // Trim strings
    .map(row => {
      const out = {};
      for (const [k, v] of Object.entries(row)) {
        out[k] = typeof v === 'string' ? v.trim() : v;
      }
      return out;
    })
    // Remove fully empty rows
    .filter(row => Object.values(row).some(v => v !== null));

  // Deduplicate
  const seen = new Set();
  cleaned = cleaned.filter(row => {
    const key = JSON.stringify(row);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  console.log(`[INFO] Cleaned: ${cleaned.length} rows (removed ${rows.length - cleaned.length} rows)`);
  return cleaned;
}

// ─── Step 3: Analyze ─────────────────────────────────────────
function describeColumn(rows, column) {
  const values = rows
    .map(r => r[column])
    .filter(v => v !== null && v !== undefined && !isNaN(v))
    .map(Number);

  if (values.length === 0) {
    return { column, type: 'non-numeric', unique: new Set(rows.map(r => r[column])).size };
  }

  return {
    column,
    type: 'numeric',
    count: values.length,
    missing: rows.length - values.length,
    mean: Number(ss.mean(values).toFixed(4)),
    median: ss.median(values),
    mode: ss.mode(values),
    stdDev: Number(ss.standardDeviation(values).toFixed(4)),
    min: ss.min(values),
    max: ss.max(values),
    q1: ss.quantile(values, 0.25),
    q3: ss.quantile(values, 0.75),
    iqr: ss.interquartileRange(values),
    skewness: Number(ss.sampleSkewness(values).toFixed(4)),
  };
}

function profileDataset(rows) {
  const columns = Object.keys(rows[0] || {});
  const profile = {
    totalRows: rows.length,
    totalColumns: columns.length,
    columns: columns.map(col => describeColumn(rows, col)),
  };

  return profile;
}

// ─── Step 4: Transform ───────────────────────────────────────
function groupBy(rows, groupCol, aggregations) {
  const groups = {};
  for (const row of rows) {
    const key = row[groupCol];
    if (!groups[key]) groups[key] = [];
    groups[key].push(row);
  }

  return Object.entries(groups).map(([key, groupRows]) => {
    const result = { [groupCol]: key, count: groupRows.length };
    for (const [name, { column, fn }] of Object.entries(aggregations)) {
      const vals = groupRows.map(r => r[column]).filter(v => v != null).map(Number);
      if (fn === 'sum') result[name] = vals.reduce((a, b) => a + b, 0);
      else if (fn === 'mean') result[name] = vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : 0;
      else if (fn === 'min') result[name] = Math.min(...vals);
      else if (fn === 'max') result[name] = Math.max(...vals);
      else if (fn === 'count') result[name] = vals.length;
    }
    return result;
  });
}

// ─── Step 5: Export ──────────────────────────────────────────
function exportCSV(data, outputPath) {
  const csv = Papa.unparse(data);
  fs.writeFileSync(outputPath, csv, 'utf-8');
  console.log(`[INFO] Exported ${data.length} rows to ${outputPath}`);
}

function exportJSON(data, outputPath) {
  fs.writeFileSync(outputPath, JSON.stringify(data, null, 2), 'utf-8');
  console.log(`[INFO] Exported ${data.length} records to ${outputPath}`);
}

// ─── Main Pipeline ───────────────────────────────────────────
function run(inputFile) {
  console.log('\n═══════════════════════════════════════');
  console.log('  Data Processing Pipeline');
  console.log('═══════════════════════════════════════\n');

  // Parse
  const raw = parseCSV(inputFile);

  // Clean
  const clean = cleanData(raw);

  // Profile
  const profile = profileDataset(clean);
  console.log('\n[INFO] Dataset Profile:');
  console.log(`  Rows: ${profile.totalRows} | Columns: ${profile.totalColumns}`);
  for (const col of profile.columns) {
    if (col.type === 'numeric') {
      console.log(`  ${col.column}: mean=${col.mean}, median=${col.median}, std=${col.stdDev}`);
    } else {
      console.log(`  ${col.column}: ${col.unique} unique values`);
    }
  }

  // Export profile
  exportJSON(profile, inputFile.replace(/\.\w+$/, '_profile.json'));

  console.log('\n[INFO] Pipeline complete!\n');
  return { raw, clean, profile };
}

// Usage: node csv-pipeline.mjs ./data/sales.csv
const inputArg = process.argv[2];
if (inputArg) {
  run(inputArg);
} else {
  console.log('Usage: node csv-pipeline.mjs <input-file.csv>');
}

export { parseCSV, cleanData, profileDataset, groupBy, exportCSV, exportJSON };
