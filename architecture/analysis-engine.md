# SOP: Statistical Analysis Engine

## Goal
Perform correlation, outlier detection, distribution analysis, and trend detection on profiled data.

## Input
- Parsed row data + DatasetMeta

## Output
- `AnalysisResult` object per schema in gemini.md §2.2

## Logic

### Correlation Matrix
1. Select numeric columns with ≥30 valid (non-null) rows
2. Calculate Pearson correlation for each pair
3. Columns with <30 valid rows → generate `insufficient_data` warning, exclude from matrix

### Outlier Detection
1. For each numeric column, apply IQR method:
   - Q1, Q3, IQR = Q3 - Q1
   - Lower bound = Q1 - 1.5 * IQR
   - Upper bound = Q3 + 1.5 * IQR
   - Values outside bounds are outliers
2. Record count, indices, and bounds

### Distribution Analysis
1. For numeric columns → histogram with auto-binning (Sturges' rule)
2. For categorical columns → frequency distribution
3. Calculate skewness and kurtosis for numeric columns

### Trend Detection
1. For numeric columns, perform linear regression (index as X)
2. Calculate slope and R²
3. Classify: increasing (slope > 0, R² > 0.3), decreasing, stable, volatile

## Edge Cases
- Constant columns → skip correlation, mark as stable trend
- Columns with <2 unique values → skip distribution analysis
