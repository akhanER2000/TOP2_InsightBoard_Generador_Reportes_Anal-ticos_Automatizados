# Chart Type Selection Guide

## Quick Decision Tree

```
What do you want to show?
│
├─► Trend over time? ──────────────► Line Chart / Area Chart
│
├─► Compare categories? ───────────► Bar Chart (vertical or horizontal)
│
├─► Part of a whole? ──────────────► Pie / Donut / Treemap
│
├─► Distribution? ─────────────────► Histogram / Box Plot
│
├─► Relationship between vars? ────► Scatter Plot / Bubble Chart
│
├─► Multiple dimensions? ──────────► Radar / Parallel Coordinates
│
├─► Geographic data? ──────────────► Map (Choropleth / Bubble)
│
├─► Hierarchy? ────────────────────► Treemap / Sunburst
│
├─► Real-time metric? ────────────► Gauge / Streaming Line
│
└─► Flow / Process? ──────────────► Sankey / Funnel
```

## Detailed Recommendations

### Line Chart
- **Use when**: Showing continuous data over time (e.g., revenue, temperature)
- **Avoid when**: Fewer than 5 data points, categorical data
- **Variants**: Multi-line, stepped, area-filled

### Bar Chart
- **Use when**: Comparing discrete categories (e.g., sales by region)
- **Avoid when**: More than 15 categories (consider horizontal bars)
- **Variants**: Stacked, grouped, waterfall

### Pie / Donut Chart
- **Use when**: Showing proportions with ≤7 categories
- **Avoid when**: Categories are similar in size, more than 7 slices
- **Variants**: Semi-donut, nested donut

### Scatter Plot
- **Use when**: Exploring correlation between 2 numeric variables
- **Avoid when**: Data has no meaningful x-y relationship
- **Variants**: Bubble (3rd variable as size), colored by category

### Histogram
- **Use when**: Understanding the distribution of a single numeric variable
- **Avoid when**: Data is categorical
- **Variants**: Density plot, cumulative histogram

### Radar Chart
- **Use when**: Comparing entities across 3–8 dimensions
- **Avoid when**: Dimensions have vastly different scales
- **Variants**: Spider chart, polar area

### Heatmap
- **Use when**: Showing patterns in a 2D matrix (e.g., correlation, activity)
- **Avoid when**: Few data points, data isn't naturally grid-shaped
- **Variants**: Calendar heatmap, clustered heatmap

### Treemap
- **Use when**: Hierarchical data with quantitative values
- **Avoid when**: Hierarchy is flat or values are similar
- **Variants**: Squarified, sliced

## Data Size Guidelines

| Rows | Recommended Approach |
|---|---|
| < 100 | Any chart type, full interactivity |
| 100–1,000 | Aggregate or sample before charting |
| 1,000–10,000 | Use Canvas (Chart.js) over SVG for performance |
| 10,000–100,000 | Downsample, use WebGL (deck.gl) or streaming |
| > 100,000 | Server-side aggregation, progressive rendering |
