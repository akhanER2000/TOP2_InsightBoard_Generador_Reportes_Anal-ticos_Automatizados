// src/components/ExportToolbar.jsx
// Export toolbar — PDF & PNG export using html2canvas + jsPDF
// All processing is 100% client-side (no data leaves the browser)
import { useState, useCallback } from 'react';
import { Download, FileImage, FileText, Loader2, Check } from 'lucide-react';

/**
 * Captures a DOM element as a canvas image, then exports as PNG or multi-page PDF.
 * @param {'pdf'|'png'} format
 * @param {HTMLElement} targetEl — the DOM node to capture
 * @param {string} filename — base name (without extension)
 */
async function exportReport(format, targetEl, filename) {
  const html2canvas = (await import('html2canvas')).default;

  // Temporarily expand the element so nothing is clipped
  const original = {
    maxHeight: targetEl.style.maxHeight,
    overflow: targetEl.style.overflow,
  };
  targetEl.style.maxHeight = 'none';
  targetEl.style.overflow = 'visible';

  const canvas = await html2canvas(targetEl, {
    backgroundColor: '#060608',
    scale: 2,               // retina-quality
    useCORS: true,
    logging: false,
    windowWidth: targetEl.scrollWidth,
    windowHeight: targetEl.scrollHeight,
  });

  // Restore
  targetEl.style.maxHeight = original.maxHeight;
  targetEl.style.overflow = original.overflow;

  if (format === 'png') {
    const link = document.createElement('a');
    link.download = `${filename}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
    return;
  }

  // PDF — fit canvas into A4 pages
  const { jsPDF } = await import('jspdf');
  const imgData = canvas.toDataURL('image/png');
  const imgW = canvas.width;
  const imgH = canvas.height;

  // A4 dimensions in points (portrait)
  const pdfW = 595.28;
  const pdfH = 841.89;
  const margin = 28;
  const usableW = pdfW - margin * 2;
  const usableH = pdfH - margin * 2;

  // Scale image to fit page width
  const ratio = usableW / imgW;
  const scaledH = imgH * ratio;

  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'pt',
    format: 'a4',
  });

  // Header on first page
  pdf.setFillColor(6, 6, 8);
  pdf.rect(0, 0, pdfW, pdfH, 'F');
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(14);
  pdf.setTextColor(240, 240, 243);
  pdf.text('InsightBoard — Reporte Analítico', margin, margin + 2);
  pdf.setFontSize(8);
  pdf.setTextColor(160, 160, 171);
  pdf.text(`Generado: ${new Date().toLocaleString('es-CL')}  ·  ${filename}`, margin, margin + 16);

  const headerH = 36;
  let remainingH = scaledH;
  let srcY = 0;
  let page = 0;

  while (remainingH > 0) {
    const startY = page === 0 ? margin + headerH : margin;
    const slotH = page === 0 ? usableH - headerH : usableH;
    const drawH = Math.min(slotH, remainingH);

    // Source slice coordinates
    const srcSliceH = drawH / ratio;

    if (page > 0) {
      pdf.addPage();
      pdf.setFillColor(6, 6, 8);
      pdf.rect(0, 0, pdfW, pdfH, 'F');
    }

    pdf.addImage(
      imgData, 'PNG',
      margin, startY,
      usableW, drawH,
      undefined, 'FAST',
      0,
    );

    remainingH -= drawH;
    srcY += srcSliceH;
    page++;

    // Safety: max 20 pages
    if (page > 20) break;
  }

  // Footer on last page
  pdf.setFontSize(7);
  pdf.setTextColor(82, 82, 91);
  pdf.text(
    'Generado por InsightBoard · 100% procesamiento local · github.com/akhanER2000',
    margin,
    pdfH - 14,
  );

  pdf.save(`${filename}.pdf`);
}

export default function ExportToolbar({ reportRef, filename = 'InsightBoard_Reporte' }) {
  const [exporting, setExporting] = useState(null); // null | 'pdf' | 'png'
  const [done, setDone] = useState(null);

  const handleExport = useCallback(async (format) => {
    if (exporting) return;
    const el = reportRef?.current;
    if (!el) return;

    setExporting(format);
    setDone(null);

    try {
      const safeName = filename.replace(/[^a-zA-Z0-9_.-]/g, '_');
      await exportReport(format, el, safeName);
      setDone(format);
      setTimeout(() => setDone(null), 2200);
    } catch (err) {
      console.error('[ExportToolbar] Export error:', err);
    } finally {
      setExporting(null);
    }
  }, [exporting, reportRef, filename]);

  return (
    <div className="export-toolbar" role="toolbar" aria-label="Exportar reporte">
      <span className="export-label">
        <Download size={14} /> Exportar
      </span>
      <button
        id="export-png-btn"
        className="export-btn"
        onClick={() => handleExport('png')}
        disabled={!!exporting}
        title="Descargar como imagen PNG"
      >
        {exporting === 'png' ? (
          <Loader2 size={15} className="spin-icon" />
        ) : done === 'png' ? (
          <Check size={15} className="check-icon" />
        ) : (
          <FileImage size={15} />
        )}
        PNG
      </button>
      <button
        id="export-pdf-btn"
        className="export-btn"
        onClick={() => handleExport('pdf')}
        disabled={!!exporting}
        title="Descargar como documento PDF"
      >
        {exporting === 'pdf' ? (
          <Loader2 size={15} className="spin-icon" />
        ) : done === 'pdf' ? (
          <Check size={15} className="check-icon" />
        ) : (
          <FileText size={15} />
        )}
        PDF
      </button>
    </div>
  );
}
