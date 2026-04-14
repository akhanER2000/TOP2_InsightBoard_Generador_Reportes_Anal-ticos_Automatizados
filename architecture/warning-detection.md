# SOP: Warning Detection System

## Goal
Scan data for PII, high nulls, duplicate headers, and insufficient data conditions.

## Input
- Parsed row data + column names

## Output
- Array of warning objects per schema in gemini.md §2.2

## Logic

### PII Detection
- Email: `/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/`
- Phone: `/(\+?\d{1,3}[-.\s]?)?\(?\d{2,4}\)?[-.\s]?\d{3,4}[-.\s]?\d{3,4}/`
- RUT/DNI: `/\b\d{1,2}\.?\d{3}\.?\d{3}[-]?[0-9kK]\b/`
- Sample first 100 rows per column for performance
- If ≥3 matches found → generate `pii` warning

### High Nulls
- Column nullPercent > 80 → generate `high_nulls` warning

### Duplicate Headers
- Check original CSV headers before rename
- If duplicates found → generate `duplicate_header` warning per duplicate

### Insufficient Data
- Column with <30 valid rows → generate `insufficient_data` warning

## Edge Cases
- PII in numeric columns → still scan string representation
- All columns have warnings → still process, display prominently
