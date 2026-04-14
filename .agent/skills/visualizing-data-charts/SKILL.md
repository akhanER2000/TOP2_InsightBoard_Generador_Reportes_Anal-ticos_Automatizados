---
name: visualizing-data-charts
description: >
  Generates interactive charts, graphs, and data visualizations using
  modern libraries like Chart.js, Recharts, D3.js, or vanilla SVG/Canvas.
  Use when the user asks to "create a chart", "build a graph", "visualize data",
  "add a dashboard", "plot results", or mentions data-viz, bar chart, line chart,
  pie chart, heatmap, scatter plot, or any graphical data representation.
---

# Visualizing Data with Charts

## When to use this skill

- User asks to create a chart, graph, or plot
- User wants to visualize data from an API, JSON, CSV, or array
- User mentions dashboard, data visualization, or data-viz
- User requests specific chart types (bar, line, pie, area, scatter, heatmap, radar, treemap)
- User asks to add interactive or animated charts to a web app
- User wants to compare datasets or show trends visually

## Pre-flight Checklist

- [ ] **Data Source**: Identify where the data comes from (API, file, inline, state)
- [ ] **Chart Type**: Confirm the appropriate visualization type for the data
- [ ] **Framework**: Detect the project's frontend framework (React, Vue, vanilla JS, etc.)
- [ ] **Library Preference**: Check if the project already uses a charting library
- [ ] **Interactivity**: Determine if tooltips, zoom, click handlers, or animations are needed
- [ ] **Responsiveness**: Confirm the chart must adapt to different screen sizes

## Workflow

### Step 1: Analyze the Data

- Examine the data structure (shape, types, cardinality)
- Identify the independent variable (x-axis / categories) and dependent variables (y-axis / values)
- Detect if data is time-series, categorical, hierarchical, or relational
- Determine the optimal chart type based on data characteristics:

| Data Pattern | Recommended Chart |
|---|---|
| Trend over time | Line chart, Area chart |
| Category comparison | Bar chart (vertical/horizontal) |
| Part-of-whole | Pie chart, Donut chart, Treemap |
| Distribution | Histogram, Box plot |
| Correlation | Scatter plot, Bubble chart |
| Multi-dimensional | Radar chart, Parallel coordinates |
| Geographic | Choropleth map, Bubble map |
| Hierarchical | Treemap, Sunburst |
| Real-time | Streaming line chart, Gauge |

### Step 2: Select Library

Choose the library based on the project context:

| Library | Best For | Framework |
|---|---|---|
| **Recharts** | React apps, declarative API, quick setup | React |
| **Chart.js** | Vanilla JS, lightweight, Canvas-based | Any |
| **D3.js** | Maximum control, custom visualizations, SVG | Any |
| **Nivo** | React, server-side rendering, rich presets | React |
| **ECharts** | Large datasets, complex interactions | Any |
| **Vanilla SVG/Canvas** | Zero dependencies, maximum performance | Any |

**Decision rules:**
- If `react` is in dependencies → prefer **Recharts** (or Nivo for advanced)
- If no framework or vanilla JS → prefer **Chart.js**
- If user needs extreme customization → suggest **D3.js**
- If SSR is needed → prefer **Nivo** or server-rendered SVG
- If the user explicitly requests a library → use that library

### Step 3: Install Dependencies

```bash
# Recharts (React)
npm install recharts

# Chart.js (any framework)
npm install chart.js
# For React wrapper:
npm install react-chartjs-2 chart.js

# D3.js
npm install d3

# Nivo (React)
npm install @nivo/core @nivo/bar @nivo/line @nivo/pie
```

### Step 4: Implement the Chart

Follow these design principles:

- **Responsive by default**: Use container queries or percentage-based dimensions
- **Accessible**: Include `aria-label`, `role="img"`, and `<desc>` for SVG charts
- **Themed**: Match the application's design system (colors, fonts, spacing)
- **Animated**: Add smooth entry animations and transition effects
- **Interactive**: Include tooltips, legends, and hover states as standard

### Step 5: Polish & Optimize

- Add loading states for async data
- Implement error boundaries for chart rendering failures
- Optimize re-renders (memoize data transformations)
- Test at multiple viewport sizes
- Ensure color contrast meets WCAG AA standards

## Instructions

### Color Palettes

Use curated, professional palettes instead of default library colors:

```javascript
// Premium chart color palettes
const palettes = {
  vibrant: ['#6366f1', '#8b5cf6', '#ec4899', '#f43f5e', '#f97316', '#eab308', '#22c55e', '#06b6d4'],
  ocean: ['#0ea5e9', '#06b6d4', '#14b8a6', '#10b981', '#059669', '#047857', '#0d9488', '#0891b2'],
  sunset: ['#f97316', '#f59e0b', '#ef4444', '#ec4899', '#a855f7', '#8b5cf6', '#6366f1', '#3b82f6'],
  monochrome: ['#1e293b', '#334155', '#475569', '#64748b', '#94a3b8', '#cbd5e1', '#e2e8f0', '#f1f5f9'],
  dark: ['#818cf8', '#a78bfa', '#f472b6', '#fb7185', '#fb923c', '#facc15', '#4ade80', '#22d3ee'],
};
```

### Recharts Template (React)

```jsx
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';

function DataChart({ data, xKey, yKeys, colors }) {
  return (
    <div style={{ width: '100%', height: 400 }}>
      <ResponsiveContainer>
        <LineChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis
            dataKey={xKey}
            tick={{ fill: '#64748b', fontSize: 12 }}
            axisLine={{ stroke: '#cbd5e1' }}
          />
          <YAxis
            tick={{ fill: '#64748b', fontSize: 12 }}
            axisLine={{ stroke: '#cbd5e1' }}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: '#1e293b',
              border: 'none',
              borderRadius: '8px',
              color: '#f1f5f9',
              boxShadow: '0 10px 25px rgba(0,0,0,0.3)',
            }}
          />
          <Legend />
          {yKeys.map((key, i) => (
            <Line
              key={key}
              type="monotone"
              dataKey={key}
              stroke={colors[i % colors.length]}
              strokeWidth={2}
              dot={{ r: 4, fill: colors[i % colors.length] }}
              activeDot={{ r: 6, strokeWidth: 2 }}
              animationDuration={1200}
              animationEasing="ease-in-out"
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
```

### Chart.js Template (Vanilla JS)

```javascript
import { Chart, registerables } from 'chart.js';
Chart.register(...registerables);

function createChart(canvasId, { labels, datasets, type = 'bar' }) {
  const ctx = document.getElementById(canvasId).getContext('2d');
  
  return new Chart(ctx, {
    type,
    data: { labels, datasets },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: {
        duration: 1000,
        easing: 'easeInOutQuart',
      },
      plugins: {
        legend: {
          position: 'top',
          labels: { 
            font: { family: "'Inter', sans-serif", size: 12 },
            usePointStyle: true,
            padding: 20,
          },
        },
        tooltip: {
          backgroundColor: '#1e293b',
          titleFont: { family: "'Inter', sans-serif" },
          bodyFont: { family: "'Inter', sans-serif" },
          cornerRadius: 8,
          padding: 12,
        },
      },
      scales: {
        x: {
          grid: { color: '#e2e8f0' },
          ticks: { font: { family: "'Inter', sans-serif", size: 11 } },
        },
        y: {
          grid: { color: '#e2e8f0' },
          ticks: { font: { family: "'Inter', sans-serif", size: 11 } },
        },
      },
    },
  });
}
```

### D3.js Template (SVG)

```javascript
import * as d3 from 'd3';

function createD3Chart(container, data, { width = 800, height = 400, margin = { top: 20, right: 30, bottom: 40, left: 50 } } = {}) {
  const svg = d3.select(container)
    .append('svg')
    .attr('viewBox', `0 0 ${width} ${height}`)
    .attr('role', 'img')
    .attr('aria-label', 'Data visualization chart');

  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;

  const g = svg.append('g')
    .attr('transform', `translate(${margin.left},${margin.top})`);

  // Scales
  const x = d3.scaleBand()
    .domain(data.map(d => d.label))
    .range([0, innerWidth])
    .padding(0.2);

  const y = d3.scaleLinear()
    .domain([0, d3.max(data, d => d.value)])
    .nice()
    .range([innerHeight, 0]);

  // Bars with animation
  g.selectAll('rect')
    .data(data)
    .join('rect')
    .attr('x', d => x(d.label))
    .attr('width', x.bandwidth())
    .attr('y', innerHeight)
    .attr('height', 0)
    .attr('rx', 4)
    .attr('fill', (d, i) => d3.schemeTableau10[i % 10])
    .transition()
    .duration(800)
    .delay((d, i) => i * 100)
    .attr('y', d => y(d.value))
    .attr('height', d => innerHeight - y(d.value));

  // Axes
  g.append('g')
    .attr('transform', `translate(0,${innerHeight})`)
    .call(d3.axisBottom(x));

  g.append('g')
    .call(d3.axisLeft(y));

  return svg.node();
}
```

### CSS for Chart Containers

```css
.chart-wrapper {
  position: relative;
  width: 100%;
  background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
  border-radius: 16px;
  padding: 24px;
  box-shadow: 0 4px 24px rgba(0, 0, 0, 0.12);
  overflow: hidden;
}

.chart-wrapper::before {
  content: '';
  position: absolute;
  inset: 0;
  background: radial-gradient(circle at 20% 80%, rgba(99, 102, 241, 0.08) 0%, transparent 50%);
  pointer-events: none;
}

.chart-title {
  font-family: 'Inter', sans-serif;
  font-size: 1.125rem;
  font-weight: 600;
  color: #f1f5f9;
  margin-bottom: 16px;
}

.chart-subtitle {
  font-size: 0.875rem;
  color: #94a3b8;
  margin-bottom: 24px;
}

.chart-container {
  position: relative;
  width: 100%;
  min-height: 300px;
}

/* Loading state */
.chart-loading {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 300px;
  color: #94a3b8;
}

.chart-loading::after {
  content: '';
  width: 32px;
  height: 32px;
  border: 3px solid #334155;
  border-top-color: #6366f1;
  border-radius: 50%;
  animation: chart-spin 0.8s linear infinite;
}

@keyframes chart-spin {
  to { transform: rotate(360deg); }
}
```

## Error Handling

- If the charting library is not installed, install it automatically with `npm install`
- If data is empty or malformed, render a styled empty state ("No data available") instead of crashing
- If Canvas context fails in Chart.js, fall back to SVG-based rendering
- If SSR environment detected with Chart.js, dynamically import with `{ ssr: false }`
- If chart does not render, check that the container element has explicit width/height
- If colors are not visible against the background, switch to the appropriate palette (dark vs light)

## Resources

- [Chart type selection guide](resources/chart-selection-guide.md)
- [Premium color palettes](resources/color-palettes.json)
- Run `./scripts/generate-chart.ps1 --help` for chart scaffolding utility
