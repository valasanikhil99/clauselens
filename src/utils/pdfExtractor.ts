/// <reference types="vite/client" />
/**
 * PDF Text Extraction Utility via pdfjs-dist
 * Rejects scanned / image-only PDFs with helpful error guidance.
 */

import * as pdfjsLib from 'pdfjs-dist';

import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';

// Use the worker from the same package version, including during local demos.
pdfjsLib.GlobalWorkerOptions.workerSrc = workerUrl;

/**
 * Extracts raw textual content from an uploaded PDF file
 * Throws a descriptive error if the PDF contains no extractable text (e.g. rasterized scan).
 */
export async function extractTextFromPdf(file: File): Promise<string> {
  try {
    const arrayBuffer = await file.arrayBuffer();
    const loadingTask = pdfjsLib.getDocument({
      data: new Uint8Array(arrayBuffer),
      useWorkerFetch: false,
      useSystemFonts: true,
    });

    const pdf = await loadingTask.promise;
    if (pdf.numPages === 0) {
      throw new Error('The uploaded PDF has 0 pages.');
    }

    let fullText = '';
    let hasAnyGlyphs = false;

    for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
      const page = await pdf.getPage(pageNum);
      const textContent = await page.getTextContent();
      let previousY: number | undefined;
      let pageText = '';
      for (const item of textContent.items) {
        if (!('str' in item)) continue;
        const y = item.transform[5];
        if (previousY !== undefined && Math.abs(y - previousY) > 3 && !pageText.endsWith('\n')) pageText += '\n';
        if (item.str.trim()) {
          hasAnyGlyphs = true;
          if (pageText && !/\s$/.test(pageText) && !/^\s/.test(item.str)) pageText += ' ';
          pageText += item.str;
        }
        if (item.hasEOL && !pageText.endsWith('\n')) pageText += '\n';
        previousY = y;
      }
      fullText += pageText.trim() + '\n\n';
      page.cleanup();
    }
    await loadingTask.destroy();

    const cleanedText = fullText.trim();

    // Check if total extractable content is negligible (sign of scanned document without OCR)
    if (!hasAnyGlyphs || !cleanedText.length) {
      throw new Error(
        'Scanned or image-only PDF detected. ClauseLens requires selectable text documents. Please use a text-based PDF or copy-paste text directly.'
      );
    }

    return cleanedText;
  } catch (err: any) {
    if (err.message && err.message.includes('Scanned or image-only')) {
      throw err;
    }
    throw new Error(
      `Unable to parse PDF: ${err.message || 'Corrupted or unsupported format'}. Please use a .txt or .md file or paste text.`
    );
  }
}
