---
name: processing-tabular-data
description: >
  Processes, parses, and analyzes tabular data from CSV, TSV, JSON, and
  Excel files. Performs statistical analysis, data cleaning, transformations,
  and generates summary reports. Use when the user asks to "parse a CSV",
  "process data", "analyze a spreadsheet", "calculate statistics", "clean data",
  "transform a dataset", or mentions data wrangling, ETL, or tabular analysis.
---

# Processing Tabular Data

## When to use this skill

- User asks to parse, read, or import a CSV, TSV, JSON, or Excel file
- User wants to clean, filter, transform, or aggregate tabular data
- User requests statistical analysis (mean, median, std, correlation, etc.)
- User mentions data wrangling, ETL, or data pipeline operations
- User needs to merge, join, or reshape datasets
- User asks to export or convert data between formats
- User wants to generate summary statistics or data profiles

## Pre-flight Checklist

- [ ] **Data Source**: Identify the file path, URL, or inline data
- [ ] **Format**: Confirm the data format (CSV, TSV, JSON, XLSX, etc.)
- [ ] **Environment**: Detect if working in Node.js, browser, or Python
- [ ] **Volume**: Estimate the dataset size (rows × columns) to choose appropriate tools
- [ ] **Goal**: Clarify the desired output (cleaned data, statistics, transformed file, report)
- [ ] **Encoding**: Check file encoding (UTF-8, Latin-1, etc.) for non-ASCII data

## Workflow

### Step 1: Inspect the Data

Before processing, always inspect:

1. Read the first 5–10 rows to understand structure
2. Identify column names, types, and patterns
3. Check for common issues:
   - Missing values (`null`, `undefined`, empty strings, `N/A`, `NaN`)
   - Inconsistent formatting (dates, numbers with commas, mixed types)
   - Duplicate rows or headers
   - Encoding issues (mojibake, BOM characters)
   - Delimiter ambiguity (comma vs semicolon in CSV)

### Step 2: Choose the Right Tool

| Environment | Library | Best For |
|---|---|---|
| **Node.js** | `papaparse` | CSV parsing, streaming large files |
| **Node.js** | `xlsx` / `exceljs` | Excel file read/write |
| **Node.js** | `d3-dsv` | Lightweight CSV/TSV parsing |
| **Node.js** | `simple-statistics` | Statistical calculations |
| **Node.js** | `arquero` | SQL-like data transformations |
| **Browser** | `papaparse` | Client-side CSV parsing |
| **Browser** | `arquero` | In-browser data wrangling |
| **Python** | `pandas` | Full-featured data analysis |
| **Python** | `polars` | High-performance large datasets |
| **Python** | `scipy.stats` | Statistical testing |

**Decision rules:**
- For CSV/TSV in JavaScript → **PapaParse** (handles edge cases, streaming, encoding)
- For Excel files → **ExcelJS** (read/write with formatting) or **xlsx** (lightweight)
- For SQL-like operations in JS → **Arquero** (filter, group, join, pivot)
- For statistics in JS → **simple-statistics** (mean, median, regression, etc.)
- For Python projects → **Pandas** (under 1M rows) or **Polars** (performance-critical)

### Step 3: Clean the Data

Apply these transformations in order:

1. **Normalize headers**: lowercase, trim whitespace, replace spaces with underscores
2. **Remove duplicates**: based on key columns or full-row dedup
3. **Handle missing values**: drop, fill with default, interpolate, or flag
4. **Parse types**: convert strings to numbers, dates, booleans
5. **Trim whitespace**: in all string fields
6. **Validate ranges**: flag or clamp outliers
7. **Standardize formats**: dates to ISO 8601, numbers to consistent decimal places

### Step 4: Transform & Analyze

Perform the requested operations:

- **Filtering**: Select rows matching conditions
- **Grouping**: Aggregate by category (sum, count, mean, min, max)
- **Sorting**: Order by one or more columns
- **Joining**: Merge datasets on shared keys
- **Pivoting**: Reshape long-to-wide or wide-to-long
- **Computed columns**: Derive new fields from existing data
- **Statistical analysis**: Descriptive stats, hypothesis testing, correlation

### Step 5: Export Results

Output the processed data in the requested format:

```javascript
// CSV output
const csv = Papa.unparse(data);
fs.writeFileSync('output.csv', csv, 'utf-8');

// JSON output
fs.writeFileSync('output.json', JSON.stringify(data, null, 2), 'utf-8');

// Formatted console table
console.table(data.slice(0, 10));
```

## Instructions

### PapaParse (CSV Parsing — JavaScript)

```bash
npm install papaparse
```

```javascript
import Papa from 'papaparse';
import fs from 'fs';

// Parse CSV file
function parseCSV(filePath, options = {}) {
  const fileContent = fs.readFileSync(filePath, 'utf-8');
  
  const result = Papa.parse(fileContent, {
    header: true,          // Use first row as column names
    dynamicTyping: true,   // Auto-convert numbers and booleans
    skipEmptyLines: true,  // Ignore blank rows
    trimHeaders: true,     // Trim whitespace from headers
    transformHeader: (h) => h.trim().toLowerCase().replace(/\s+/g, '_'),
    ...options,
  });

  if (result.errors.length > 0) {
    console.warn('[WARN] Parse errors:', result.errors);
  }

  console.log(`[INFO] Parsed ${result.data.length} rows, ${Object.keys(result.data[0] || {}).length} columns`);
  return result.data;
}

// Stream large CSV files
function streamCSV(filePath, onRow, onComplete) {
  const fileStream = fs.createReadStream(filePath);
  
  Papa.parse(fileStream, {
    header: true,
    dynamicTyping: true,
    step: (result) => onRow(result.data),
    complete: () => onComplete(),
    error: (err) => console.error('[ERROR]', err.message),
  });
}
```

### Data Cleaning Utilities (JavaScript)

```javascript
/**
 * Comprehensive data cleaning pipeline
 */
function cleanDataset(rows) {
  return rows
    // Remove completely empty rows
    .filter(row => Object.values(row).some(v => v !== null && v !== undefined && v !== ''))
    // Trim string values
    .map(row => {
      const cleaned = {};
      for (const [key, value] of Object.entries(row)) {
        cleaned[key] = typeof value === 'string' ? value.trim() : value;
      }
      return cleaned;
    })
    // Replace common null representations
    .map(row => {
      const cleaned = {};
      const nullValues = ['', 'N/A', 'n/a', 'NA', 'null', 'NULL', 'undefined', '-', '--'];
      for (const [key, value] of Object.entries(row)) {
        cleaned[key] = nullValues.includes(String(value)) ? null : value;
      }
      return cleaned;
    });
}

/**
 * Remove duplicate rows based on specified key columns
 */
function deduplicateRows(rows, keyColumns = null) {
  const seen = new Set();
  return rows.filter(row => {
    const key = keyColumns
      ? keyColumns.map(c => row[c]).join('|')
      : JSON.stringify(row);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

/**
 * Fill missing values with a strategy
 */
function fillMissing(rows, column, strategy = 'mean') {
  const values = rows.map(r => r[column]).filter(v => v !== null && v !== undefined);
  
  let fillValue;
  switch (strategy) {
    case 'mean':
      fillValue = values.reduce((a, b) => a + b, 0) / values.length;
      break;
    case 'median':
      const sorted = [...values].sort((a, b) => a - b);
      const mid = Math.floor(sorted.length / 2);
      fillValue = sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
      break;
    case 'mode':
      const freq = {};
      values.forEach(v => freq[v] = (freq[v] || 0) + 1);
      fillValue = Object.entries(freq).sort((a, b) => b[1] - a[1])[0][0];
      break;
    case 'zero':
      fillValue = 0;
      break;
    default:
      fillValue = strategy; // Use as literal value
  }

  return rows.map(row => ({
    ...row,
    [column]: row[column] === null || row[column] === undefined ? fillValue : row[column],
  }));
}
```

### Statistical Analysis (JavaScript)

```bash
npm install simple-statistics
```

```javascript
import ss from 'simple-statistics';

/**
 * Generate descriptive statistics for numeric columns
 */
function describeColumn(rows, column) {
  const values = rows
    .map(r => r[column])
    .filter(v => v !== null && v !== undefined && !isNaN(v))
    .map(Number);

  if (values.length === 0) return { column, error: 'No numeric values found' };

  return {
    column,
    count: values.length,
    missing: rows.length - values.length,
    mean: ss.mean(values),
    median: ss.median(values),
    mode: ss.mode(values),
    stdDev: ss.standardDeviation(values),
    variance: ss.variance(values),
    min: ss.min(values),
    max: ss.max(values),
    q1: ss.quantile(values, 0.25),
    q3: ss.quantile(values, 0.75),
    iqr: ss.interquartileRange(values),
    skewness: ss.sampleSkewness(values),
    kurtosis: ss.sampleKurtosis(values),
  };
}

/**
 * Generate a full data profile report
 */
function profileDataset(rows) {
  if (!rows.length) return { error: 'Empty dataset' };

  const columns = Object.keys(rows[0]);
  const profile = {
    rowCount: rows.length,
    columnCount: columns.length,
    columns: {},
  };

  for (const col of columns) {
    const values = rows.map(r => r[col]);
    const nonNull = values.filter(v => v !== null && v !== undefined);
    const uniqueValues = new Set(nonNull);
    const isNumeric = nonNull.every(v => !isNaN(v));

    profile.columns[col] = {
      type: isNumeric ? 'numeric' : 'string',
      nonNull: nonNull.length,
      missing: values.length - nonNull.length,
      missingPct: ((values.length - nonNull.length) / values.length * 100).toFixed(1) + '%',
      unique: uniqueValues.size,
      ...(isNumeric ? describeColumn(rows, col) : {
        topValues: Object.entries(
          nonNull.reduce((acc, v) => ({ ...acc, [v]: (acc[v] || 0) + 1 }), {})
        ).sort((a, b) => b[1] - a[1]).slice(0, 5),
      }),
    };
  }

  return profile;
}

/**
 * Correlation matrix for numeric columns
 */
function correlationMatrix(rows, numericColumns) {
  const matrix = {};
  for (const col1 of numericColumns) {
    matrix[col1] = {};
    for (const col2 of numericColumns) {
      const pairs = rows
        .filter(r => r[col1] != null && r[col2] != null)
        .map(r => [Number(r[col1]), Number(r[col2])]);
      
      matrix[col1][col2] = pairs.length > 2
        ? ss.sampleCorrelation(pairs.map(p => p[0]), pairs.map(p => p[1]))
        : null;
    }
  }
  return matrix;
}
```

### Pandas Template (Python)

```python
import pandas as pd
import numpy as np

def load_and_clean(filepath, **kwargs):
    """Load a data file with automatic format detection and cleaning."""
    ext = filepath.rsplit('.', 1)[-1].lower()
    
    loaders = {
        'csv': pd.read_csv,
        'tsv': lambda f, **kw: pd.read_csv(f, sep='\t', **kw),
        'xlsx': pd.read_excel,
        'xls': pd.read_excel,
        'json': pd.read_json,
        'parquet': pd.read_parquet,
    }
    
    loader = loaders.get(ext)
    if not loader:
        raise ValueError(f"Unsupported format: .{ext}")
    
    df = loader(filepath, **kwargs)
    
    # Normalize column names
    df.columns = (
        df.columns.str.strip()
        .str.lower()
        .str.replace(r'\s+', '_', regex=True)
        .str.replace(r'[^\w]', '', regex=True)
    )
    
    # Basic cleaning
    df = df.drop_duplicates()
    df = df.replace(r'^\s*$', np.nan, regex=True)
    
    print(f"[INFO] Loaded {len(df)} rows × {len(df.columns)} columns from {filepath}")
    print(f"[INFO] Missing values:\n{df.isnull().sum()[df.isnull().sum() > 0]}")
    
    return df

def full_profile(df):
    """Generate a complete statistical profile of a DataFrame."""
    profile = {
        'shape': df.shape,
        'dtypes': df.dtypes.value_counts().to_dict(),
        'missing': df.isnull().sum().to_dict(),
        'missing_pct': (df.isnull().sum() / len(df) * 100).round(2).to_dict(),
        'numeric_summary': df.describe().to_dict(),
        'categorical_summary': {
            col: df[col].value_counts().head(5).to_dict()
            for col in df.select_dtypes(include='object').columns
        },
        'correlations': df.select_dtypes(include='number').corr().to_dict(),
    }
    return profile
```

### Grouping & Aggregation Patterns

```javascript
/**
 * Group rows by a column and aggregate values
 */
function groupBy(rows, groupColumn, aggregations) {
  const groups = {};
  
  for (const row of rows) {
    const key = row[groupColumn];
    if (!groups[key]) groups[key] = [];
    groups[key].push(row);
  }

  return Object.entries(groups).map(([key, groupRows]) => {
    const result = { [groupColumn]: key, count: groupRows.length };
    
    for (const [outputName, { column, fn }] of Object.entries(aggregations)) {
      const values = groupRows.map(r => r[column]).filter(v => v != null).map(Number);
      switch (fn) {
        case 'sum': result[outputName] = values.reduce((a, b) => a + b, 0); break;
        case 'mean': result[outputName] = values.reduce((a, b) => a + b, 0) / values.length; break;
        case 'min': result[outputName] = Math.min(...values); break;
        case 'max': result[outputName] = Math.max(...values); break;
        case 'count': result[outputName] = values.length; break;
      }
    }
    
    return result;
  });
}

// Usage:
// groupBy(data, 'category', {
//   total_sales: { column: 'sales', fn: 'sum' },
//   avg_price: { column: 'price', fn: 'mean' },
// });
```

## Error Handling

- If CSV parsing fails, try different delimiters (`,`, `;`, `\t`, `|`) and encodings (`utf-8`, `latin1`, `cp1252`)
- If numeric conversion fails with commas (`1,234.56`), strip commas before parsing
- If date parsing fails, try common formats: `YYYY-MM-DD`, `MM/DD/YYYY`, `DD-MM-YYYY`, `ISO 8601`
- If file is too large for memory, use streaming (PapaParse stream mode or Pandas `chunksize`)
- If column names have special characters, normalize them before processing
- If BOM (`\uFEFF`) is detected at file start, read with `encoding: 'utf-8-sig'` (Python) or strip manually

## Resources

- [Data cleaning patterns](resources/cleaning-patterns.md)
- [Statistical formulas reference](resources/stats-reference.md)
- Run `./scripts/profile-data.ps1 --help` for automated data profiling
