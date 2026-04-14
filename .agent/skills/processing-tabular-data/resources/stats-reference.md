# Statistical Formulas Quick Reference

## Descriptive Statistics

### Central Tendency

| Measure | Formula | Use Case |
|---|---|---|
| **Mean** | `Σx / n` | Symmetric distributions, no outliers |
| **Median** | Middle value when sorted | Skewed data, outlier-resistant |
| **Mode** | Most frequent value | Categorical data, discrete distributions |
| **Weighted Mean** | `Σ(w·x) / Σw` | When observations have different importance |
| **Trimmed Mean** | Mean after removing top/bottom k% | Robust against outliers |

### Dispersion

| Measure | Formula | Use Case |
|---|---|---|
| **Range** | `max - min` | Quick spread overview |
| **Variance (σ²)** | `Σ(x - μ)² / n` | Population variance |
| **Sample Variance (s²)** | `Σ(x - x̄)² / (n-1)` | Sample variance (Bessel's correction) |
| **Standard Deviation** | `√variance` | Same units as data |
| **IQR** | `Q3 - Q1` | Outlier-resistant spread |
| **MAD** | `median(|x - median(x)|)` | Robust dispersion metric |
| **CV** | `σ / μ × 100%` | Relative variability (comparing groups) |

### Shape

| Measure | Interpretation |
|---|---|
| **Skewness** | `< 0`: left-skewed, `0`: symmetric, `> 0`: right-skewed |
| **Kurtosis** | `< 3`: platykurtic (flat), `3`: mesokurtic (normal), `> 3`: leptokurtic (peaked) |

## Inferential Statistics

### Hypothesis Testing

| Test | Use Case | Assumptions |
|---|---|---|
| **t-test (1-sample)** | Compare mean to known value | Normal distribution |
| **t-test (2-sample)** | Compare means of 2 groups | Normal, equal variance |
| **Welch's t-test** | Compare means, unequal variance | Normal, unequal variance OK |
| **Paired t-test** | Before/after measurements | Paired observations, normal differences |
| **Chi-square** | Association between categoricals | Expected freq ≥ 5 |
| **ANOVA** | Compare means of 3+ groups | Normal, equal variance |
| **Kruskal-Wallis** | Non-parametric ANOVA alternative | Ordinal or non-normal data |
| **Mann-Whitney U** | Non-parametric 2-group comparison | Ordinal or non-normal data |
| **Shapiro-Wilk** | Test for normality | n < 5000 |

### Correlation

| Method | Use Case | Range |
|---|---|---|
| **Pearson (r)** | Linear relationship, continuous data | [-1, 1] |
| **Spearman (ρ)** | Monotonic relationship, ordinal OK | [-1, 1] |
| **Kendall (τ)** | Small samples, many ties | [-1, 1] |
| **Point-biserial** | Continuous vs. binary variable | [-1, 1] |

### Interpretation Guide

| p-value | Significance |
|---|---|
| `p < 0.001` | Very strong evidence against H₀ |
| `p < 0.01` | Strong evidence |
| `p < 0.05` | Moderate evidence (common threshold) |
| `p < 0.10` | Weak evidence |
| `p ≥ 0.10` | No significant evidence |

| Correlation (|r|) | Strength |
|---|---|
| 0.00 – 0.19 | Very weak |
| 0.20 – 0.39 | Weak |
| 0.40 – 0.59 | Moderate |
| 0.60 – 0.79 | Strong |
| 0.80 – 1.00 | Very strong |

## Regression

### Linear Regression
```
y = β₀ + β₁x + ε

β₁ = Σ(x - x̄)(y - ȳ) / Σ(x - x̄)²
β₀ = ȳ - β₁x̄
R² = 1 - (SS_res / SS_tot)
```

### Key Metrics

| Metric | Formula | Interpretation |
|---|---|---|
| **R²** | `1 - SS_res/SS_tot` | Proportion of variance explained (0–1) |
| **Adjusted R²** | Penalizes extra predictors | Use for multiple regression |
| **RMSE** | `√(Σ(y - ŷ)² / n)` | Average prediction error (same units) |
| **MAE** | `Σ|y - ŷ| / n` | Robust average error |
| **MAPE** | `Σ|y - ŷ|/|y| / n × 100` | Percentage error |

## Effect Size

| Measure | Small | Medium | Large |
|---|---|---|---|
| **Cohen's d** | 0.2 | 0.5 | 0.8 |
| **η² (eta-squared)** | 0.01 | 0.06 | 0.14 |
| **Cramér's V** | 0.1 | 0.3 | 0.5 |
