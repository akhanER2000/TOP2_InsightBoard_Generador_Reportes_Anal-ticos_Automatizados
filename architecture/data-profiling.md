# SOP: Data Profiling & Column Analysis

## Goal
Analyze parsed CSV data to generate a DatasetMeta object with column-level profiles.

## Input
- Parsed array of row objects from PapaParse

## Output
- `DatasetMeta` object per schema in gemini.md §2.1

## Logic
1. Count rows and columns
2. Detect duplicate headers → rename with `_1`, `_2` suffix, generate warning
3. For each column:
   a. Detect type: numeric, categorical, datetime, text, boolean
   b. Count nulls and calculate null percentage
   c. Count unique values
   d. Generate type-specific stats:
      - Numeric: min, max, mean, median, stdDev, q1, q3
      - Categorical: topValues (top 10), mode
      - Datetime: earliest, latest, range
4. Generate sessionId (UUID v4) and uploadedAt timestamp

## Edge Cases
- Columns with >80% nulls → flag with `high_nulls` warning
- Mixed-type columns → classify as most frequent type, flag ambiguity
- All-null columns → type = 'text', stats = empty
