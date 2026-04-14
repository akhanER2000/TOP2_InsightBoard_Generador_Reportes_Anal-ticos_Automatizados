# SOP: CSV Upload & Validation

## Goal
Accept CSV files via drag-and-drop or file picker, validate size and format, and pass raw text to the parser.

## Input
- User-selected file (File object from browser)

## Output
- Raw CSV string if valid
- Error message if rejected

## Logic
1. User drops/selects a file
2. Check file extension is `.csv`
3. Check file size ≤ 50MB (50 * 1024 * 1024 bytes)
4. Read file content via `FileReader.readAsText()`
5. Pass raw text to CSV parser

## Edge Cases
- File > 50MB → reject with clear error message before reading
- Non-CSV file → reject with format error
- Empty file → reject with empty file error
- Multiple files → only accept first, ignore rest
- Encoding issues → default to UTF-8, fallback to Latin-1
