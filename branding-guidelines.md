# 🎨 InsightBoard — Branding Guidelines
> Extracted from: **Weights & Biases** (wandb.ai) + **Dribbble References**  
> Applied: 2026-04-14 — Phase S (Stylize)

---

## 1. Color Palette

### 1.1 Brand Colors

| Token | Hex | Usage |
|---|---|---|
| `--brand-primary` | `#FFBE44` | Primary CTA buttons, active states, logo accent |
| `--brand-secondary` | `#00A396` | Secondary actions, success indicators, teal accent |
| `--brand-tertiary` | `#4D7CFF` | Links, interactive highlights, selected tabs |

### 1.2 Background Colors

| Token | Hex | Usage |
|---|---|---|
| `--bg-base` | `#09090B` | Page root background (near-black) |
| `--bg-surface` | `#111113` | Header, sidebar, elevated navigation |
| `--bg-card` | `#16161A` | Card backgrounds, panels |
| `--bg-card-hover` | `#1C1C21` | Card hover state |
| `--bg-input` | `#111113` | Input fields, dropdowns |
| `--bg-elevated` | `#1E1E24` | Modals, tooltips, overlays |
| `--bg-glass` | `rgba(22,22,26,0.65)` | Glassmorphism panels (with backdrop-filter) |

### 1.3 Text Colors

| Token | Hex | Usage |
|---|---|---|
| `--text-primary` | `#F0F0F3` | Headings, primary content, metric values |
| `--text-secondary` | `#A0A0AB` | Body text, descriptions |
| `--text-muted` | `#52525B` | Hints, placeholders, timestamps |
| `--text-inverse` | `#09090B` | Text on gold/bright backgrounds |

### 1.4 Border Colors

| Token | Hex | Usage |
|---|---|---|
| `--border` | `rgba(255,255,255,0.07)` | Default card/section borders |
| `--border-hover` | `rgba(255,255,255,0.13)` | Hover state borders |
| `--border-active` | `rgba(255,190,68,0.45)` | Active/focused borders (brand gold) |

### 1.5 Semantic Colors

| Token | Hex | Usage |
|---|---|---|
| `--semantic-success` | `#00A396` | Success states, positive values, "clean" |
| `--semantic-warning` | `#FFBE44` | Warnings, high nulls, caution |
| `--semantic-danger` | `#EF4444` | Errors, PII alerts, critical |
| `--semantic-info` | `#4D7CFF` | Informational, links, insufficient data |
| `--semantic-muted` | `#6B7280` | Disabled, neutral warning state |

---

## 2. Chart Palette (Data Series)

### 2.1 Sequential Colors (8 series minimum)

| Index | Token | Hex | Name |
|---|---|---|---|
| 1 | `--chart-1` | `#FFBE44` | Gold |
| 2 | `--chart-2` | `#00A396` | Teal |
| 3 | `--chart-3` | `#4D7CFF` | Blue |
| 4 | `--chart-4` | `#9D50FF` | Purple |
| 5 | `--chart-5` | `#FF6B6B` | Coral |
| 6 | `--chart-6` | `#7AFBC3` | Mint |
| 7 | `--chart-7` | `#FF9E44` | Orange |
| 8 | `--chart-8` | `#7CD4FD` | Sky |

### 2.2 Correlation Heatmap Colors

| Token | Hex | Usage |
|---|---|---|
| `--corr-positive` | `#00A396` | Positive correlations (teal tones) |
| `--corr-negative` | `#EF4444` | Negative correlations (red tones) |
| `--corr-neutral` | `rgba(255,255,255,0.04)` | Zero/no correlation |

### 2.3 Chart Styling Rules

| Property | Value |
|---|---|
| Grid lines | `rgba(255,255,255,0.05)` — near-invisible |
| Axis text | `--text-muted` (#52525B) |
| Tooltip background | `--bg-elevated` (#1E1E24) |
| Tooltip border | `--border` |
| Bar radius | `4px` top corners |
| Area fill opacity | `0.08` (gradient from line color → transparent) |
| Animation duration | `800ms` ease |
| Bar max width | `48px` |

---

## 3. Typography

### 3.1 Font Stack

| Role | Font | Fallback |
|---|---|---|
| **Headings** | `Source Serif 4` | `Georgia, serif` |
| **Interface / Body** | `Inter` | `system-ui, -apple-system, sans-serif` |
| **Mono / Code** | `JetBrains Mono` | `Consolas, monospace` |

### 3.2 Type Scale

| Element | Size | Weight | Letter-Spacing |
|---|---|---|---|
| Page title (h1) | `2rem` | 800 | `-0.03em` |
| Section title (h2) | `1.25rem` | 700 | `-0.02em` |
| Card title (h3) | `1rem` | 600 | `normal` |
| Label text | `0.75rem` | 600 | `0.06em` (uppercase) |
| Body | `0.875rem` | 400 | `normal` |
| Small / Meta | `0.72rem` | 500 | `0.03em` |
| Metric value | `1.75rem` | 800 | `-0.02em` |

---

## 4. Component Styling

### 4.1 Cards & Panels

| Property | Value |
|---|---|
| Border radius | `16px` (large), `12px` (medium), `6px` (small) |
| Border | `1px solid var(--border)` |
| Background | `var(--bg-card)` |
| Hover effect | `translateY(-2px)`, border → `var(--border-hover)` |
| Shadow (hover) | `0 8px 32px rgba(255,190,68,0.06)` |

### 4.2 Glass Panels

| Property | Value |
|---|---|
| Background | `var(--bg-glass)` |
| Backdrop filter | `blur(16px)` |
| Border | `1px solid var(--border)` |

### 4.3 Buttons

| Variant | Style |
|---|---|
| Primary | `background: var(--brand-primary)`, `color: var(--text-inverse)`, radius: `999px` |
| Secondary | `border: 1px solid var(--border)`, `color: var(--text-secondary)`, radius: `999px` |
| Ghost | `background: transparent`, `color: var(--text-secondary)`, hover: `bg opacity 0.04` |

### 4.4 Badges

| Property | Value |
|---|---|
| Border radius | `999px` |
| Padding | `3px 10px` |
| Font size | `0.7rem` |
| Font weight | `600` |
| Background | Color-specific at 15% opacity |
| Text | Color-specific at full opacity |

### 4.5 Spacing System

| Token | Value |
|---|---|
| `--space-xs` | `4px` |
| `--space-sm` | `8px` |
| `--space-md` | `16px` |
| `--space-lg` | `24px` |
| `--space-xl` | `32px` |
| `--space-2xl` | `48px` |

---

## 5. Iconography

| Property | Value |
|---|---|
| Library | Lucide React |
| Default size | `16px` body, `20px` cards, `32px` hero |
| Stroke width | `1.5` (default Lucide) |
| Color | Contextual — inherits from text/accent |
| Style | Outline only — no filled icons |

---

## 6. Warning Cards Color Map

| Warning Type | Left Border | Background | Icon |
|---|---|---|---|
| `pii` | `var(--semantic-danger)` | `rgba(239,68,68,0.06)` | 🔐 |
| `high_nulls` | `var(--semantic-warning)` | `rgba(255,190,68,0.06)` | ⚠️ |
| `duplicate_header` | `var(--chart-4)` (#9D50FF) | `rgba(157,80,255,0.06)` | 🔁 |
| `insufficient_data` | `var(--semantic-info)` | `rgba(77,124,255,0.06)` | 📊 |

---

## 7. Motion & Animation

| Property | Value |
|---|---|
| Default transition | `0.2s ease` |
| Fade-in animation | `0.35s ease` translateY(8px→0) |
| Float animation | `3s ease-in-out infinite` translateY(0→-6px→0) |
| Progress shimmer | `1.5s linear infinite` gradient shift |
| Chart animation | `800ms` ease (Recharts default) |

---

## Sources

| Source | Purpose |
|---|---|
| [WandB](https://wandb.ai) | Brand gold, teal, dark backgrounds, serif headings, chart colors |
| [Dribbble — Business Analytics](https://dribbble.com/shots/27171828) | Layout structure, metric cards, subtle grid, pastel accents |
| [Dribbble — AI Finance Dashboard](https://dribbble.com/shots/27105343) | Glassmorphism, purple/blue accents, deep background gradients |
