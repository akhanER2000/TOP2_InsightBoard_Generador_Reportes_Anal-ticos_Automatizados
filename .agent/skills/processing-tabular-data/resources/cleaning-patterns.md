# Data Cleaning Patterns Reference

## Common Issues and Solutions

### 1. Missing Values

| Pattern | Detection | Strategy |
|---|---|---|
| Empty strings | `v === ''` | Replace with `null` |
| Explicit markers | `N/A`, `NA`, `null`, `-`, `--` | Map to `null` |
| Implicit (no column) | Field absent in some rows | Default value or `null` |

**Filling strategies:**
- **Drop**: Remove rows with any/all missing values
- **Mean/Median**: For numeric columns with normal/skewed distributions
- **Mode**: For categorical columns
- **Forward fill**: For time-series data
- **Interpolate**: For continuous time-series

### 2. Duplicate Detection

```javascript
// Simple full-row dedup
const unique = [...new Map(rows.map(r => [JSON.stringify(r), r])).values()];

// Key-based dedup (keep first)
const seen = new Set();
const deduped = rows.filter(r => {
  const key = r.id; // or composite key
  if (seen.has(key)) return false;
  seen.add(key);
  return true;
});
```

### 3. Type Coercion

| From | To | Regex / Pattern |
|---|---|---|
| `"1,234.56"` | `1234.56` | Strip commas, parse float |
| `"$1,234"` | `1234` | Strip `$` and commas |
| `"45%"` | `0.45` | Strip `%`, divide by 100 |
| `"2024-01-15"` | `Date` | `new Date()` or `Date.parse()` |
| `"01/15/2024"` | `Date` | Parse with format awareness |
| `"true"/"yes"/"1"` | `true` | Normalize to boolean |

```javascript
function coerceNumber(value) {
  if (value === null || value === undefined) return null;
  const cleaned = String(value).replace(/[$,%\s]/g, '').replace(/,/g, '');
  const num = Number(cleaned);
  return isNaN(num) ? null : num;
}
```

### 4. String Normalization

```javascript
function normalizeString(value) {
  if (typeof value !== 'string') return value;
  return value
    .trim()                          // Remove whitespace
    .replace(/\s+/g, ' ')           // Collapse multiple spaces
    .normalize('NFKC');             // Unicode normalization
}

function normalizeHeader(header) {
  return header
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '_')
    .replace(/[^a-z0-9_]/g, '');
}
```

### 5. Date Parsing

```javascript
// Common date formats (try in order)
const dateFormats = [
  /^\d{4}-\d{2}-\d{2}$/,                    // 2024-01-15
  /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/,  // ISO 8601
  /^\d{2}\/\d{2}\/\d{4}$/,                  // 01/15/2024
  /^\d{2}-\d{2}-\d{4}$/,                    // 15-01-2024
  /^\w+ \d{1,2}, \d{4}$/,                   // January 15, 2024
];

function parseDate(value) {
  if (!value) return null;
  const d = new Date(value);
  return isNaN(d.getTime()) ? null : d.toISOString();
}
```

### 6. Outlier Detection

```javascript
// IQR method
function detectOutliers(values, multiplier = 1.5) {
  const sorted = [...values].sort((a, b) => a - b);
  const q1 = sorted[Math.floor(sorted.length * 0.25)];
  const q3 = sorted[Math.floor(sorted.length * 0.75)];
  const iqr = q3 - q1;
  const lower = q1 - multiplier * iqr;
  const upper = q3 + multiplier * iqr;
  
  return values.map((v, i) => ({
    index: i,
    value: v,
    isOutlier: v < lower || v > upper,
  }));
}

// Z-score method
function zScoreOutliers(values, threshold = 3) {
  const mean = values.reduce((a, b) => a + b, 0) / values.length;
  const std = Math.sqrt(values.reduce((a, b) => a + (b - mean) ** 2, 0) / values.length);
  
  return values.map((v, i) => ({
    index: i,
    value: v,
    zScore: (v - mean) / std,
    isOutlier: Math.abs((v - mean) / std) > threshold,
  }));
}
```

## Encoding Issues

| Symptom | Likely Cause | Fix |
|---|---|---|
| `Ã©` instead of `é` | UTF-8 read as Latin-1 | Re-read with `utf-8` |
| `\uFEFF` at file start | BOM (Byte Order Mark) | Strip BOM or use `utf-8-sig` |
| `?` or `□` for characters | Encoding mismatch | Try `latin1`, `cp1252`, `iso-8859-1` |
| Mojibake in Asian text | Wrong CJK encoding | Try `shift_jis`, `gb2312`, `euc-kr` |

## Delimiter Detection

```javascript
function detectDelimiter(firstLine) {
  const candidates = [',', ';', '\t', '|'];
  const counts = candidates.map(d => ({
    delimiter: d,
    count: (firstLine.match(new RegExp(`\\${d}`, 'g')) || []).length,
  }));
  return counts.sort((a, b) => b.count - a.count)[0].delimiter;
}
```
