import { jsPDF } from 'jspdf';
import {
  CalendarBottomLayout,
  DynamicCalendarTheme,
  MonthCustomization,
  MonthPhotoEntry,
} from '../types/calendar';
import { GeneratedMonth } from './calendarGenerator';
import { DEFAULT_STUDIO_THEME, resolveMonthTheme } from './dynamicThemeGenerator';
import { getThemePresetById } from '../data/themePresets';
import { getMonthKey } from './monthKey';

const EXPORT_WIDTH = 2400;
const EXPORT_HEIGHT = 1500; // Crisp 16:10 panoramic print resolution

const WEEKDAYS_MON_FIRST = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'] as const;
const WEEKDAYS_SUN_FIRST = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'] as const;

export interface ExportMonthInput {
  month: GeneratedMonth;
  year: number;
  photo?: MonthPhotoEntry;
  customization?: MonthCustomization;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

async function loadImage(url: string): Promise<HTMLImageElement> {
  const img = new Image();
  img.crossOrigin = 'anonymous';
  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve();
    img.onerror = () => reject(new Error('Failed to load image for export.'));
    img.src = url;
  });
  return img;
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  dx: number,
  dy: number,
  dw: number,
  dh: number
) {
  const targetRatio = dw / dh;
  const imgRatio = img.naturalWidth / img.naturalHeight;
  let sx = 0;
  let sy = 0;
  let sw = img.naturalWidth;
  let sh = img.naturalHeight;

  if (imgRatio > targetRatio) {
    sw = img.naturalHeight * targetRatio;
    sx = (img.naturalWidth - sw) / 2;
  } else {
    sh = img.naturalWidth / targetRatio;
    sy = (img.naturalHeight - sh) / 2;
  }

  ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);
}

function drawThemeCornerDecorations(
  ctx: CanvasRenderingContext2D,
  theme: DynamicCalendarTheme
) {
  const drawSnowflake = (cx: number, cy: number, r: number, color: string) => {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.globalAlpha = 0.72;
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
      ctx.stroke();
    }
    ctx.restore();
  };

  const drawFlower = (cx: number, cy: number, r: number, color: string) => {
    ctx.save();
    ctx.fillStyle = color;
    ctx.globalAlpha = 0.75;
    for (let i = 0; i < 5; i++) {
      const a = (i * Math.PI * 2) / 5;
      ctx.beginPath();
      ctx.arc(cx + Math.cos(a) * (r * 0.52), cy + Math.sin(a) * (r * 0.52), r * 0.36, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.24, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  const drawHeart = (cx: number, cy: number, s: number, color: string) => {
    ctx.save();
    ctx.fillStyle = color;
    ctx.globalAlpha = 0.72;
    ctx.beginPath();
    ctx.moveTo(cx, cy + s * 0.6);
    ctx.bezierCurveTo(cx - s * 1.2, cy - s * 0.2, cx - s * 0.6, cy - s * 1.0, cx, cy - s * 0.35);
    ctx.bezierCurveTo(cx + s * 0.6, cy - s * 1.0, cx + s * 1.2, cy - s * 0.2, cx, cy + s * 0.6);
    ctx.fill();
    ctx.restore();
  };

  const drawLeaf = (cx: number, cy: number, r: number, angle: number, color: string) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);
    ctx.fillStyle = color;
    ctx.globalAlpha = 0.72;
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 0.45, r, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  switch (theme.decorationStyle) {
    case 'christmas-snowflakes':
    case 'winter-frost':
      drawSnowflake(66, 66, 20, theme.accentPrimary);
      drawSnowflake(EXPORT_WIDTH - 66, 66, 20, theme.accentSecondary);
      break;
    case 'floral-petals':
      drawFlower(66, 66, 22, theme.accentPrimary);
      drawFlower(EXPORT_WIDTH - 66, 66, 22, theme.accentSecondary);
      break;
    case 'family-hearts':
      drawHeart(66, 66, 16, theme.accentSecondary);
      drawHeart(EXPORT_WIDTH - 66, 66, 16, theme.accentPrimary);
      break;
    case 'nature-leaves':
    case 'autumn-leaves':
      drawLeaf(66, 66, 18, -Math.PI / 4, theme.accentPrimary);
      drawLeaf(EXPORT_WIDTH - 66, 66, 18, Math.PI / 4, theme.accentSecondary);
      break;
    case 'birthday-balloons':
      ctx.save();
      ctx.globalAlpha = 0.8;
      ctx.fillStyle = theme.accentPrimary;
      ctx.beginPath();
      ctx.ellipse(58, 60, 12, 16, -0.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = theme.accentSecondary;
      ctx.beginPath();
      ctx.ellipse(84, 72, 11, 15, 0.15, 0, Math.PI * 2);
      ctx.fill();
      drawSnowflake(EXPORT_WIDTH - 66, 66, 18, theme.accentSecondary);
      ctx.restore();
      break;
    case 'coastal-shells':
      ctx.save();
      ctx.strokeStyle = theme.accentPrimary;
      ctx.lineWidth = 3;
      ctx.globalAlpha = 0.72;
      ctx.beginPath();
      ctx.arc(66, 74, 18, Math.PI, 0);
      ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(EXPORT_WIDTH - 88, 64);
      ctx.quadraticCurveTo(EXPORT_WIDTH - 76, 54, EXPORT_WIDTH - 64, 64);
      ctx.quadraticCurveTo(EXPORT_WIDTH - 52, 74, EXPORT_WIDTH - 40, 64);
      ctx.stroke();
      ctx.restore();
      break;
    default:
      break;
  }
}

/**
 * Renders a single monthly landscape photo calendar directly to a high-resolution
 * HTML5 Canvas (2400 x 1500) matching the live preview's typography, colors,
 * decorations, borders, photo, and exact calendar dates.
 */
export async function renderMonthToCanvas(
  input: ExportMonthInput
): Promise<HTMLCanvasElement> {
  if (document.fonts?.ready) {
    await document.fonts.ready;
  }

  const { month, year, photo, customization } = input;
  const resolvedTheme: DynamicCalendarTheme =
    resolveMonthTheme(
      photo?.analysis?.themeId,
      photo?.analysis?.dominantColors,
      customization
    ) ?? DEFAULT_STUDIO_THEME;

  const defaultSubtitle =
    (customization?.themeId
      ? getThemePresetById(customization.themeId).defaultTagline
      : photo?.analysis
        ? getThemePresetById(photo.analysis.themeId).defaultTagline
        : null) ?? month.defaultTagline;
  const subtitle = customization?.customSubtitle ?? defaultSubtitle;
  const bottomLayout: CalendarBottomLayout =
    customization?.bottomLayout ?? 'ribbon';
  const showDecorations = customization?.showDecorations ?? true;

  const canvas = document.createElement('canvas');
  canvas.width = EXPORT_WIDTH;
  canvas.height = EXPORT_HEIGHT;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable.');

  // Outer card background mat
  const outerGrad = ctx.createLinearGradient(0, 0, 0, EXPORT_HEIGHT);
  outerGrad.addColorStop(0, resolvedTheme.matBg);
  outerGrad.addColorStop(1, resolvedTheme.matBg);
  drawRoundedRect(ctx, 0, 0, EXPORT_WIDTH, EXPORT_HEIGHT, 36);
  ctx.fillStyle = outerGrad;
  ctx.fill();

  // Clip inner frame
  ctx.save();
  drawRoundedRect(ctx, 0, 0, EXPORT_WIDTH, EXPORT_HEIGHT, 36);
  ctx.clip();

  // Section 1: Upper landscape photograph
  const photoHeight = bottomLayout === 'grid' ? 980 : 1140;
  if (photo?.imageUrl) {
    try {
      const img = await loadImage(photo.imageUrl);
      drawCoverImage(ctx, img, 0, 0, EXPORT_WIDTH, photoHeight);
    } catch {
      ctx.fillStyle = '#EEF2F7';
      ctx.fillRect(0, 0, EXPORT_WIDTH, photoHeight);
    }
  } else {
    const emptyGrad = ctx.createLinearGradient(0, 0, 0, photoHeight);
    emptyGrad.addColorStop(0, '#EDF2F8');
    emptyGrad.addColorStop(1, resolvedTheme.matBg);
    ctx.fillStyle = emptyGrad;
    ctx.fillRect(0, 0, EXPORT_WIDTH, photoHeight);
  }

  // Luminous top atmosphere wash
  if (photo?.imageUrl) {
    const topWash = ctx.createLinearGradient(0, 0, 0, photoHeight * 0.56);
    topWash.addColorStop(0, resolvedTheme.headerWashTop);
    topWash.addColorStop(0.55, resolvedTheme.headerWashMid);
    topWash.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = topWash;
    ctx.fillRect(0, 0, EXPORT_WIDTH, photoHeight * 0.56);
  }

  // Soft bottom mat blend
  const bottomBlend = ctx.createLinearGradient(0, photoHeight - 130, 0, photoHeight);
  bottomBlend.addColorStop(0, 'rgba(255,255,255,0)');
  bottomBlend.addColorStop(1, resolvedTheme.matBg);
  ctx.fillStyle = bottomBlend;
  ctx.fillRect(0, photoHeight - 130, EXPORT_WIDTH, 130);

  // Theme-matched corner decorative elements when enabled
  if (showDecorations) {
    drawThemeCornerDecorations(ctx, resolvedTheme);
  }

  // Section 2: Month & Year Typography
  const centerX = EXPORT_WIDTH / 2;
  const isScript = resolvedTheme.titleFontClass === 'font-script';
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'center';

  const monthFont = isScript
    ? '172px "Great Vibes", cursive'
    : '700 132px "Cormorant Garamond", Georgia, serif';
  ctx.font = monthFont;
  const monthWidth = ctx.measureText(month.name).width;

  const yearFont = '600 48px "Cormorant Garamond", Georgia, serif';
  ctx.font = yearFont;
  const yearText = String(year);
  const yearWidth = ctx.measureText(yearText).width;
  const gap = 28;
  const totalHeaderWidth = monthWidth + gap + yearWidth;
  const headerStartX = centerX - totalHeaderWidth / 2;

  ctx.save();
  ctx.shadowColor = 'rgba(255,255,255,0.85)';
  ctx.shadowBlur = 12;
  ctx.font = monthFont;
  ctx.textAlign = 'left';
  ctx.fillStyle = resolvedTheme.titleColor;
  ctx.fillText(month.name, headerStartX, 195);
  ctx.font = yearFont;
  ctx.fillStyle = resolvedTheme.yearColor;
  ctx.fillText(yearText, headerStartX + monthWidth + gap, 192);
  ctx.restore();

  // Divider line + center motif diamond
  const divY = 232;
  ctx.strokeStyle = resolvedTheme.dividerColor;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(centerX - 240, divY);
  ctx.lineTo(centerX - 24, divY);
  ctx.moveTo(centerX + 24, divY);
  ctx.lineTo(centerX + 240, divY);
  ctx.stroke();

  ctx.fillStyle = resolvedTheme.dividerColor;
  ctx.beginPath();
  ctx.moveTo(centerX, divY - 10);
  ctx.lineTo(centerX + 10, divY);
  ctx.lineTo(centerX, divY + 10);
  ctx.lineTo(centerX - 10, divY);
  ctx.closePath();
  ctx.fill();

  // Section 3: Decorative Subtitle
  ctx.textAlign = 'center';
  ctx.font = 'italic 500 38px "Cormorant Garamond", Georgia, serif';
  ctx.fillStyle = resolvedTheme.taglineColor;
  ctx.fillText(subtitle, centerX, 290);

  // Section 4: Bottom Calendar Panel
  const panelMarginX = 72;
  const panelY = photoHeight + 12;
  const panelW = EXPORT_WIDTH - panelMarginX * 2;
  const panelH = EXPORT_HEIGHT - panelY - 56;

  drawRoundedRect(ctx, panelMarginX, panelY, panelW, panelH, 20);
  ctx.fillStyle = resolvedTheme.stripBg;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = resolvedTheme.stripBorder;
  ctx.stroke();

  const innerPad = 14;
  const gridX = panelMarginX + innerPad;
  const gridY = panelY + innerPad;
  const gridW = panelW - innerPad * 2;
  const gridH = panelH - innerPad * 2;

  drawRoundedRect(ctx, gridX, gridY, gridW, gridH, 12);
  ctx.strokeStyle = `${resolvedTheme.stripBorder}AA`;
  ctx.lineWidth = 2;
  ctx.stroke();

  if (bottomLayout === 'ribbon') {
    const cellW = gridW / month.daysInMonth;
    for (let idx = 0; idx < month.daysInMonth; idx++) {
      const dayNumber = idx + 1;
      const weekdayMonIdx = (month.firstDayMonIndex + idx) % 7;
      const isSat = weekdayMonIdx === 5;
      const isSun = weekdayMonIdx === 6;
      const x = gridX + idx * cellW;

      if (isSat || isSun) {
        ctx.fillStyle = resolvedTheme.weekendBoxTint;
        ctx.fillRect(x, gridY, cellW, gridH);
      }

      if (idx > 0) {
        ctx.strokeStyle = `${resolvedTheme.stripBorder}66`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(x, gridY);
        ctx.lineTo(x, gridY + gridH);
        ctx.stroke();
      }

      ctx.textAlign = 'center';
      ctx.font = '700 22px "Plus Jakarta Sans", sans-serif';
      ctx.fillStyle = isSat
        ? resolvedTheme.saturdayColor
        : isSun
          ? resolvedTheme.sundayColor
          : resolvedTheme.weekdayHeaderColor;
      ctx.fillText(WEEKDAYS_MON_FIRST[weekdayMonIdx], x + cellW / 2, gridY + 72);

      ctx.font = '600 54px "Cormorant Garamond", Georgia, serif';
      ctx.fillStyle = isSat
        ? resolvedTheme.saturdayColor
        : isSun
          ? resolvedTheme.sundayColor
          : resolvedTheme.dateNumberColor;
      ctx.fillText(String(dayNumber), x + cellW / 2, gridY + gridH - 72);
    }
  } else {
    // Classic 7-column SUN-SAT print grid
    const firstDaySunIdx = (month.firstDayMonIndex + 1) % 7;
    const totalCells = Math.ceil((firstDaySunIdx + month.daysInMonth) / 7) * 7;
    const rows = totalCells / 7;
    const headerH = 62;
    const colW = gridW / 7;
    const rowH = (gridH - headerH) / rows;

    // Header row
    WEEKDAYS_SUN_FIRST.forEach((wd, col) => {
      const x = gridX + col * colW;
      if (col === 0 || col === 6) {
        ctx.fillStyle = resolvedTheme.weekendBoxTint;
        ctx.fillRect(x, gridY, colW, headerH);
      }
      ctx.textAlign = 'center';
      ctx.font = '700 24px "Plus Jakarta Sans", sans-serif';
      ctx.fillStyle =
        col === 0
          ? resolvedTheme.sundayColor
          : col === 6
            ? resolvedTheme.saturdayColor
            : resolvedTheme.weekdayHeaderColor;
      ctx.fillText(wd, x + colW / 2, gridY + 40);
      if (col > 0) {
        ctx.strokeStyle = `${resolvedTheme.stripBorder}66`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(x, gridY);
        ctx.lineTo(x, gridY + gridH);
        ctx.stroke();
      }
    });

    ctx.strokeStyle = `${resolvedTheme.stripBorder}88`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(gridX, gridY + headerH);
    ctx.lineTo(gridX + gridW, gridY + headerH);
    ctx.stroke();

    for (let cellIdx = 0; cellIdx < totalCells; cellIdx++) {
      const col = cellIdx % 7;
      const row = Math.floor(cellIdx / 7);
      const dayNum = cellIdx - firstDaySunIdx + 1;
      const x = gridX + col * colW;
      const y = gridY + headerH + row * rowH;

      if (row > 0) {
        ctx.strokeStyle = `${resolvedTheme.stripBorder}55`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + colW, y);
        ctx.stroke();
      }

      if (dayNum >= 1 && dayNum <= month.daysInMonth) {
        if (col === 0 || col === 6) {
          ctx.fillStyle = resolvedTheme.weekendBoxTint;
          ctx.fillRect(x, y, colW, rowH);
        }
        ctx.textAlign = 'center';
        ctx.font = '600 42px "Cormorant Garamond", Georgia, serif';
        ctx.fillStyle =
          col === 0
            ? resolvedTheme.sundayColor
            : col === 6
              ? resolvedTheme.saturdayColor
              : resolvedTheme.dateNumberColor;
        ctx.fillText(String(dayNum), x + colW / 2, y + rowH / 2 + 14);
      }
    }
  }

  ctx.restore();

  // Subtle inner printed-mat hairline matching LandscapeCalendarCard
  drawRoundedRect(ctx, 14, 14, EXPORT_WIDTH - 28, EXPORT_HEIGHT - 28, 28);
  ctx.strokeStyle = `${resolvedTheme.stripBorder}77`;
  ctx.lineWidth = 2;
  ctx.stroke();

  // Outer card frame border
  drawRoundedRect(ctx, 4, 4, EXPORT_WIDTH - 8, EXPORT_HEIGHT - 8, 34);
  ctx.strokeStyle = resolvedTheme.cardBorderColor;
  ctx.lineWidth = resolvedTheme.cardBorderStyle === 'double' ? 10 : 5;
  ctx.stroke();

  if (resolvedTheme.cardBorderStyle === 'double') {
    drawRoundedRect(ctx, 18, 18, EXPORT_WIDTH - 36, EXPORT_HEIGHT - 36, 26);
    ctx.strokeStyle = resolvedTheme.stripBorder;
    ctx.lineWidth = 3;
    ctx.stroke();
  }

  return canvas;
}

/**
 * Downloads a single month as a high-resolution PNG (e.g. June_2026.png).
 */
export async function downloadMonthPng(input: ExportMonthInput): Promise<string> {
  const canvas = await renderMonthToCanvas(input);
  const fileName = `${input.month.name}_${input.year}.png`;
  const dataUrl = canvas.toDataURL('image/png');
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  return fileName;
}

/**
 * Exports all 12 months of the selected year as a single multi-page
 * landscape PDF (1 month per page, high resolution, professional margins).
 */
export async function downloadCompleteYearPdf(
  year: number,
  months: GeneratedMonth[],
  monthlyPhotos: Record<string, MonthPhotoEntry>,
  monthlyCustomizations: Record<string, MonthCustomization>,
  onProgress?: (current: number, total: number) => void
): Promise<string> {
  return downloadSelectedMonthsPdf(
    year,
    months,
    monthlyPhotos,
    monthlyCustomizations,
    `CALENDRA_${year}_Calendar.pdf`,
    onProgress
  );
}

/**
 * Exports a chosen subset of months (or all 12) as a multi-page
 * landscape A4 PDF (1 month per page, high resolution, professional margins).
 */
export async function downloadSelectedMonthsPdf(
  year: number,
  selectedMonths: GeneratedMonth[],
  monthlyPhotos: Record<string, MonthPhotoEntry>,
  monthlyCustomizations: Record<string, MonthCustomization>,
  customFileName?: string,
  onProgress?: (current: number, total: number) => void
): Promise<string> {
  if (selectedMonths.length === 0) {
    throw new Error('Select at least one month to export.');
  }

  const pdf = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  const pageWidth = pdf.internal.pageSize.getWidth(); // 297mm
  const pageHeight = pdf.internal.pageSize.getHeight(); // 210mm
  const marginX = 10;
  const marginY = 12;
  const availW = pageWidth - marginX * 2;
  const availH = pageHeight - marginY * 2;

  const targetRatio = EXPORT_WIDTH / EXPORT_HEIGHT; // 1.6
  let imgW = availW;
  let imgH = imgW / targetRatio;
  if (imgH > availH) {
    imgH = availH;
    imgW = imgH * targetRatio;
  }
  const offsetX = (pageWidth - imgW) / 2;
  const offsetY = (pageHeight - imgH) / 2;

  for (let i = 0; i < selectedMonths.length; i++) {
    const month = selectedMonths[i];
    const key = getMonthKey(year, month.monthIndex);
    onProgress?.(i + 1, selectedMonths.length);

    const canvas = await renderMonthToCanvas({
      month,
      year,
      photo: monthlyPhotos[key],
      customization: monthlyCustomizations[key],
    });
    const jpegUrl = canvas.toDataURL('image/jpeg', 0.92);

    if (i > 0) pdf.addPage('a4', 'landscape');
    pdf.addImage(jpegUrl, 'JPEG', offsetX, offsetY, imgW, imgH, undefined, 'FAST');
  }

  const defaultName =
    selectedMonths.length === 12
      ? `CALENDRA_${year}_Calendar.pdf`
      : selectedMonths.length === 1
        ? `CALENDRA_${selectedMonths[0].name}_${year}.pdf`
        : `CALENDRA_${year}_Selected_${selectedMonths.length}_Months.pdf`;
  const fileName = customFileName ?? defaultName;
  pdf.save(fileName);
  return fileName;
}
