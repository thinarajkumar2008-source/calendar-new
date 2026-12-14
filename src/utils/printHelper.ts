export type PrintPaperSize = 'A4' | 'A3' | 'Letter';
export type PrintOrientation = 'landscape' | 'portrait';
export type PrintMode = 'individual' | 'selected' | 'year';

export interface PaperDimensionSpec {
  widthMm: number;
  heightMm: number;
  label: string;
}

const PAPER_DIMENSIONS_PORTRAIT_MM: Record<PrintPaperSize, PaperDimensionSpec> = {
  A4: { widthMm: 210, heightMm: 297, label: 'A4 (210 × 297 mm)' },
  A3: { widthMm: 297, heightMm: 420, label: 'A3 (297 × 420 mm)' },
  Letter: { widthMm: 215.9, heightMm: 279.4, label: 'Letter (8.5 × 11 in)' },
};

export function getPaperDimensions(
  paperSize: PrintPaperSize,
  orientation: PrintOrientation
): PaperDimensionSpec {
  const base = PAPER_DIMENSIONS_PORTRAIT_MM[paperSize];
  if (orientation === 'landscape') {
    return {
      widthMm: base.heightMm,
      heightMm: base.widthMm,
      label: `${paperSize} Landscape`,
    };
  }
  return {
    widthMm: base.widthMm,
    heightMm: base.heightMm,
    label: `${paperSize} Portrait`,
  };
}

const DYNAMIC_STYLE_ID = 'calendra-dynamic-page-style';

/**
 * Injects or updates the dynamic @page rule for the user's selected
 * paper size and orientation prior to calling window.print().
 */
export function applyPrintPageStyle(
  paperSize: PrintPaperSize,
  orientation: PrintOrientation
): void {
  const dims = getPaperDimensions(paperSize, orientation);
  let styleEl = document.getElementById(DYNAMIC_STYLE_ID) as HTMLStyleElement | null;
  if (!styleEl) {
    styleEl = document.createElement('style');
    styleEl.id = DYNAMIC_STYLE_ID;
    document.head.appendChild(styleEl);
  }

  styleEl.textContent = `
    @media print {
      @page {
        size: ${paperSize} ${orientation};
        margin: 0;
      }
      #calendra-print-root .calendra-print-page {
        width: ${dims.widthMm}mm !important;
        height: ${dims.heightMm}mm !important;
      }
    }
  `;
}

/**
 * Waits until web fonts and all <img> elements inside the print container
 * have completely loaded so photographs and typography never disappear on print.
 */
export async function waitForPrintAssets(container: HTMLElement | null): Promise<void> {
  if (document.fonts?.ready) {
    await document.fonts.ready;
  }

  if (!container) return;

  const images = Array.from(container.querySelectorAll('img'));
  await Promise.all(
    images.map(
      (img) =>
        new Promise<void>((resolve) => {
          if (img.complete && img.naturalWidth > 0) {
            resolve();
            return;
          }
          const done = () => {
            img.removeEventListener('load', done);
            img.removeEventListener('error', done);
            resolve();
          };
          img.addEventListener('load', done, { once: true });
          img.addEventListener('error', done, { once: true });
        })
    )
  );
}
