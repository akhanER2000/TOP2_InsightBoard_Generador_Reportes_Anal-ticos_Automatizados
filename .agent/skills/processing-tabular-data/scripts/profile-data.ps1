# scripts/profile-data.ps1
# Automated data profiling script — reads a data file and outputs a summary report
param(
    [string]$FilePath,
    [string]$OutputFormat = "console",
    [int]$SampleRows = 10,
    [switch]$Help
)

if ($Help -or [string]::IsNullOrWhiteSpace($FilePath)) {
    Write-Host @"
Usage: ./scripts/profile-data.ps1 -FilePath <path> [options]

Options:
  -FilePath       Required. Path to the data file (CSV, TSV, JSON)
  -OutputFormat   Output format: console | json | markdown (default: console)
  -SampleRows     Number of sample rows to display (default: 10)
  -Help           Show this help message

Description:
  Reads a tabular data file and generates a comprehensive profile including:
  - Row and column counts
  - Column types (inferred)
  - Missing value analysis
  - Unique value counts
  - Sample data preview

Supported Formats:
  .csv   Comma-separated values
  .tsv   Tab-separated values
  .json  JSON array of objects

Examples:
  ./scripts/profile-data.ps1 -FilePath "./data/sales.csv"
  ./scripts/profile-data.ps1 -FilePath "./data.tsv" -OutputFormat markdown
  ./scripts/profile-data.ps1 -FilePath "./records.json" -SampleRows 5
"@
    exit 0
}

# Validate file exists
if (-not (Test-Path $FilePath)) {
    Write-Host "[ERROR] File not found: $FilePath"
    exit 1
}

$extension = [System.IO.Path]::GetExtension($FilePath).ToLower()
Write-Host "[INFO] Profiling: $FilePath"
Write-Host "[INFO] Format: $extension"

try {
    # Parse based on format
    switch ($extension) {
        ".csv" {
            $data = Import-Csv -Path $FilePath
        }
        ".tsv" {
            $data = Import-Csv -Path $FilePath -Delimiter "`t"
        }
        ".json" {
            $raw = Get-Content -Path $FilePath -Raw | ConvertFrom-Json
            if ($raw -is [array]) {
                $data = $raw
            } else {
                Write-Host "[ERROR] JSON file must contain an array of objects"
                exit 1
            }
        }
        default {
            Write-Host "[ERROR] Unsupported format: $extension. Use .csv, .tsv, or .json"
            exit 1
        }
    }

    $rowCount = $data.Count
    $columns = if ($rowCount -gt 0) { $data[0].PSObject.Properties.Name } else { @() }
    $colCount = $columns.Count

    Write-Host ""
    Write-Host "=========================================="
    Write-Host "  Data Profile Report"
    Write-Host "=========================================="
    Write-Host ""
    Write-Host "  File:    $FilePath"
    Write-Host "  Rows:    $rowCount"
    Write-Host "  Columns: $colCount"
    Write-Host ""

    # Column analysis
    Write-Host "  Column Analysis:"
    Write-Host "  ─────────────────────────────────────────"
    
    foreach ($col in $columns) {
        $values = $data | ForEach-Object { $_.$col }
        $nonNull = $values | Where-Object { $_ -ne $null -and $_ -ne "" }
        $missing = $rowCount - $nonNull.Count
        $unique = ($nonNull | Sort-Object -Unique).Count
        
        # Infer type
        $isNumeric = ($nonNull | Where-Object { $_ -match '^\s*-?\d+(\.\d+)?\s*$' }).Count -eq $nonNull.Count -and $nonNull.Count -gt 0
        $type = if ($isNumeric) { "numeric" } else { "string" }

        $missingPct = if ($rowCount -gt 0) { [math]::Round(($missing / $rowCount) * 100, 1) } else { 0 }
        
        Write-Host "  $col"
        Write-Host "    Type: $type | Non-null: $($nonNull.Count) | Missing: $missing ($missingPct%) | Unique: $unique"
        
        if ($isNumeric -and $nonNull.Count -gt 0) {
            $nums = $nonNull | ForEach-Object { [double]$_ }
            $stats = $nums | Measure-Object -Minimum -Maximum -Average -Sum
            Write-Host "    Min: $($stats.Minimum) | Max: $($stats.Maximum) | Avg: $([math]::Round($stats.Average, 2)) | Sum: $($stats.Sum)"
        } else {
            $top = $nonNull | Group-Object | Sort-Object Count -Descending | Select-Object -First 3
            if ($top) {
                $topStr = ($top | ForEach-Object { "$($_.Name) ($($_.Count))" }) -join ", "
                Write-Host "    Top values: $topStr"
            }
        }
        Write-Host ""
    }

    # Sample rows
    Write-Host "  Sample Data (first $SampleRows rows):"
    Write-Host "  ─────────────────────────────────────────"
    $data | Select-Object -First $SampleRows | Format-Table -AutoSize | Out-String | Write-Host

    Write-Host "[INFO] Profiling complete."
    exit 0

} catch {
    Write-Host "[ERROR] Failed to profile data: $($_.Exception.Message)"
    exit 2
}
