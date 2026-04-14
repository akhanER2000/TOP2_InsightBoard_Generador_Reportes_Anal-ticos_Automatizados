"""
Example: Pandas Data Analysis Pipeline (Python)

Demonstrates:
- Multi-format loading (CSV, Excel, JSON)
- Automated cleaning and profiling
- Statistical analysis
- Group-by aggregation
- Correlation analysis
- Export to multiple formats

Install: pip install pandas numpy scipy openpyxl
"""

import pandas as pd
import numpy as np
from pathlib import Path


# ─── Step 1: Load ─────────────────────────────────────────────
def load_data(filepath, **kwargs):
    """Auto-detect format and load with sensible defaults."""
    filepath = Path(filepath)
    ext = filepath.suffix.lower()

    loaders = {
        '.csv': pd.read_csv,
        '.tsv': lambda f, **kw: pd.read_csv(f, sep='\t', **kw),
        '.xlsx': pd.read_excel,
        '.xls': pd.read_excel,
        '.json': pd.read_json,
        '.parquet': pd.read_parquet,
    }

    loader = loaders.get(ext)
    if not loader:
        raise ValueError(f"Unsupported format: {ext}")

    df = loader(str(filepath), **kwargs)

    # Normalize column names
    df.columns = (
        df.columns.str.strip()
        .str.lower()
        .str.replace(r'\s+', '_', regex=True)
        .str.replace(r'[^\w]', '', regex=True)
    )

    print(f"[INFO] Loaded {len(df):,} rows × {len(df.columns)} columns from {filepath.name}")
    return df


# ─── Step 2: Clean ────────────────────────────────────────────
def clean_data(df):
    """Apply standard cleaning pipeline."""
    initial_rows = len(df)

    # Replace common null markers
    null_markers = ['', 'N/A', 'n/a', 'NA', 'null', 'NULL', '-', '--', 'undefined']
    df = df.replace(null_markers, np.nan)
    df = df.replace(r'^\s*$', np.nan, regex=True)

    # Drop fully empty rows
    df = df.dropna(how='all')

    # Remove exact duplicates
    df = df.drop_duplicates()

    # Trim string columns
    str_cols = df.select_dtypes(include='object').columns
    df[str_cols] = df[str_cols].apply(lambda x: x.str.strip())

    removed = initial_rows - len(df)
    print(f"[INFO] Cleaned: {len(df):,} rows (removed {removed:,})")

    # Missing value summary
    missing = df.isnull().sum()
    if missing.any():
        print(f"[WARN] Missing values:")
        for col, count in missing[missing > 0].items():
            pct = count / len(df) * 100
            print(f"  {col}: {count:,} ({pct:.1f}%)")

    return df


# ─── Step 3: Profile ──────────────────────────────────────────
def profile_dataset(df):
    """Generate comprehensive dataset profile."""
    profile = {
        'shape': df.shape,
        'memory_mb': round(df.memory_usage(deep=True).sum() / 1024**2, 2),
        'dtypes': df.dtypes.value_counts().to_dict(),
    }

    # Numeric summary
    numeric_cols = df.select_dtypes(include='number').columns
    if len(numeric_cols) > 0:
        desc = df[numeric_cols].describe()
        desc.loc['skew'] = df[numeric_cols].skew()
        desc.loc['kurtosis'] = df[numeric_cols].kurtosis()
        profile['numeric'] = desc.round(4).to_dict()

    # Categorical summary
    cat_cols = df.select_dtypes(include='object').columns
    if len(cat_cols) > 0:
        profile['categorical'] = {
            col: {
                'unique': df[col].nunique(),
                'top_5': df[col].value_counts().head(5).to_dict(),
                'missing': int(df[col].isnull().sum()),
            }
            for col in cat_cols
        }

    return profile


# ─── Step 4: Analyze ──────────────────────────────────────────
def correlation_analysis(df, method='pearson', threshold=0.7):
    """Find strong correlations between numeric columns."""
    numeric_df = df.select_dtypes(include='number')
    corr = numeric_df.corr(method=method)

    # Find strong correlations (above threshold)
    strong = []
    for i in range(len(corr.columns)):
        for j in range(i + 1, len(corr.columns)):
            r = corr.iloc[i, j]
            if abs(r) >= threshold:
                strong.append({
                    'col_1': corr.columns[i],
                    'col_2': corr.columns[j],
                    'correlation': round(r, 4),
                    'strength': 'very strong' if abs(r) >= 0.8 else 'strong',
                })

    if strong:
        print(f"[INFO] Found {len(strong)} strong correlations (|r| >= {threshold}):")
        for s in strong:
            print(f"  {s['col_1']} ↔ {s['col_2']}: r={s['correlation']} ({s['strength']})")

    return corr, strong


def group_summary(df, group_col, agg_dict):
    """Group by a column and aggregate."""
    result = df.groupby(group_col).agg(agg_dict).reset_index()
    result.columns = ['_'.join(col).strip('_') for col in result.columns.values]
    print(f"[INFO] Grouped by '{group_col}': {len(result)} groups")
    return result


# ─── Step 5: Export ────────────────────────────────────────────
def export_data(df, output_path, format='csv'):
    """Export processed data."""
    output_path = Path(output_path)

    exporters = {
        'csv': lambda: df.to_csv(output_path, index=False),
        'xlsx': lambda: df.to_excel(output_path, index=False),
        'json': lambda: df.to_json(output_path, orient='records', indent=2),
        'parquet': lambda: df.to_parquet(output_path, index=False),
    }

    exporter = exporters.get(format)
    if not exporter:
        raise ValueError(f"Unsupported export format: {format}")

    exporter()
    print(f"[INFO] Exported {len(df):,} rows to {output_path}")


# ─── Main Pipeline ────────────────────────────────────────────
if __name__ == '__main__':
    import sys

    if len(sys.argv) < 2:
        print('Usage: python pandas-analysis.py <input-file>')
        sys.exit(1)

    filepath = sys.argv[1]

    print('\n═══════════════════════════════════════')
    print('  Pandas Data Analysis Pipeline')
    print('═══════════════════════════════════════\n')

    # Load
    df = load_data(filepath)

    # Clean
    df = clean_data(df)

    # Profile
    profile = profile_dataset(df)
    print(f"\n[INFO] Dataset: {profile['shape'][0]:,} rows × {profile['shape'][1]} cols ({profile['memory_mb']} MB)")

    # Correlations
    numeric_cols = df.select_dtypes(include='number').columns
    if len(numeric_cols) >= 2:
        corr, strong = correlation_analysis(df)

    # Print numeric summary
    print('\n[INFO] Numeric Summary:')
    print(df.describe().round(2).to_string())

    print('\n[INFO] Pipeline complete!\n')
