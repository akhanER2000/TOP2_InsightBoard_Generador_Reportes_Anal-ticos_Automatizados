# SOP: Report Generation & Visualization

## Goal
Render a dynamic visual report from DatasetMeta and AnalysisResult using React + Recharts.

## Input
- DatasetMeta + AnalysisResult objects

## Output
- Interactive dashboard with tabs: Overview, Distributions, Correlations, Outliers, Warnings

## Layout

### Tab 1: Overview
- File info cards (filename, rows, columns, upload time)
- Column type distribution pie chart
- Quick stats summary per column

### Tab 2: Distributions
- Histogram for each numeric column
- Frequency bar chart for each categorical column

### Tab 3: Correlations
- Heatmap matrix for numeric columns
- Color scale: -1 (red) → 0 (white) → 1 (blue)

### Tab 4: Outliers & Trends
- Box plot or outlier summary per column
- Trend direction indicators with R² values

### Tab 5: Warnings
- Warning cards grouped by severity
- PII warnings in red, high_nulls in yellow, etc.

## Design
- Dark theme with glassmorphism effects
- Recharts for all charts
- Premium color palette from skill resources
- Responsive layout
- Smooth animations on tab switch
