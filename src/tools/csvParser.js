// tools/csvParser.js — CSV Parsing & Validation
// SOP: architecture/csv-upload.md

import Papa from 'papaparse';

const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB
const NULL_VALUES = new Set(['', 'n/a', 'na', 'null', 'none', 'undefined', '-', '--', 'nan', '#n/a', '#na']);

/**
 * Validate a File object before parsing.
 * Returns { valid: true } or { valid: false, error: string }
 */
export function validateFile(file) {
  if (!file) return { valid: false, error: 'No se seleccionó ningún archivo.' };
  if (!file.name.toLowerCase().endsWith('.csv')) {
    return { valid: false, error: `Formato no soportado: "${file.name.split('.').pop()}". Solo se aceptan archivos CSV.` };
  }
  if (file.size === 0) {
    return { valid: false, error: 'El archivo está vacío.' };
  }
  if (file.size > MAX_FILE_SIZE) {
    const sizeMB = (file.size / (1024 * 1024)).toFixed(1);
    return { valid: false, error: `El archivo pesa ${sizeMB} MB y supera el límite de 50 MB. Por favor, usa un archivo más pequeño.` };
  }
  return { valid: true };
}

/**
 * Resolve duplicate column headers by appending _1, _2, etc.
 * Returns { headers: string[], duplicateWarnings: Warning[] }
 */
function resolveDuplicateHeaders(rawHeaders) {
  const seen = new Map();
  const resolved = [];
  const duplicateWarnings = [];

  for (let i = 0; i < rawHeaders.length; i++) {
    const h = rawHeaders[i].trim() || `columna_${i + 1}`;
    if (seen.has(h)) {
      const count = seen.get(h) + 1;
      seen.set(h, count);
      const newName = `${h}_${count}`;
      resolved.push(newName);
      // Only generate one warning per original duplicate name
      if (count === 2) {
        duplicateWarnings.push({
          type: 'duplicate_header',
          column: h,
          message: `Header duplicado detectado: "${h}". Las columnas con el mismo nombre fueron renombradas automáticamente (${h}, ${h}_2, ...).`,
        });
      }
    } else {
      seen.set(h, 1);
      resolved.push(h);
    }
  }
  return { headers: resolved, duplicateWarnings };
}

/**
 * Normalize a raw cell value to null or a clean string/number.
 */
function normalizeValue(v) {
  if (v === null || v === undefined) return null;
  const str = String(v).trim();
  if (NULL_VALUES.has(str.toLowerCase())) return null;
  return str;
}

/**
 * Parse a CSV File object. Returns a Promise resolving to:
 * { rows, headers, duplicateWarnings, errors }
 */
export function parseCSVFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      const text = e.target.result;

      Papa.parse(text, {
        header: false,
        skipEmptyLines: true,
        complete: (result) => {
          if (!result.data || result.data.length < 2) {
            reject(new Error('El archivo CSV no contiene datos suficientes (mínimo 1 fila de encabezado + 1 fila de datos).'));
            return;
          }

          const rawHeaders = result.data[0].map(h => String(h ?? '').trim());
          const { headers, duplicateWarnings } = resolveDuplicateHeaders(rawHeaders);

          const rows = result.data.slice(1).map(rawRow => {
            const row = {};
            headers.forEach((h, i) => {
              row[h] = normalizeValue(rawRow[i]);
            });
            return row;
          });

          resolve({ rows, headers, duplicateWarnings, errors: result.errors });
        },
        error: (err) => reject(new Error(`Error al parsear el CSV: ${err.message}`)),
      });
    };

    reader.onerror = () => reject(new Error('Error al leer el archivo.'));
    reader.readAsText(file, 'utf-8');
  });
}
