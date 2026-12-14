import { DominantColor, ImageAnalysisResult, ThemeId } from '../types/calendar';
import { getThemePresetById, THEME_PRESETS } from '../data/themePresets';

interface RgbTuple {
  r: number;
  g: number;
  b: number;
}

const NAMED_PALETTE: { name: string; rgb: RgbTuple }[] = [
  { name: 'Ocean Blue', rgb: { r: 28, g: 102, b: 158 } },
  { name: 'Royal Blue', rgb: { r: 37, g: 99, b: 235 } },
  { name: 'Aqua', rgb: { r: 78, g: 178, b: 190 } },
  { name: 'Turquoise', rgb: { r: 44, g: 150, b: 148 } },
  { name: 'Sky Blue', rgb: { r: 138, g: 190, b: 224 } },
  { name: 'Midnight Navy', rgb: { r: 18, g: 32, b: 60 } },
  { name: 'Sandy Beige', rgb: { r: 218, g: 198, b: 164 } },
  { name: 'Warm Sand', rgb: { r: 192, g: 166, b: 132 } },
  { name: 'Driftwood', rgb: { r: 156, g: 132, b: 102 } },
  { name: 'Warm Cream', rgb: { r: 242, g: 234, b: 218 } },
  { name: 'Snow White', rgb: { r: 238, g: 241, b: 246 } },
  { name: 'Warm Gold', rgb: { r: 204, g: 162, b: 78 } },
  { name: 'Amber', rgb: { r: 200, g: 120, b: 42 } },
  { name: 'Sunset Coral', rgb: { r: 214, g: 112, b: 84 } },
  { name: 'Crimson Red', rgb: { r: 168, g: 38, b: 48 } },
  { name: 'Holiday Berry', rgb: { r: 136, g: 28, b: 42 } },
  { name: 'Blossom Pink', rgb: { r: 222, g: 140, b: 168 } },
  { name: 'Rose Petal', rgb: { r: 178, g: 76, b: 108 } },
  { name: 'Soft Lavender', rgb: { r: 176, g: 158, b: 204 } },
  { name: 'Evergreen', rgb: { r: 30, g: 76, b: 56 } },
  { name: 'Forest Green', rgb: { r: 48, g: 106, b: 74 } },
  { name: 'Sage Green', rgb: { r: 124, g: 152, b: 126 } },
  { name: 'Warm Earth', rgb: { r: 112, g: 82, b: 56 } },
  { name: 'Espresso', rgb: { r: 52, g: 34, b: 18 } },
  { name: 'Charcoal', rgb: { r: 48, g: 56, b: 68 } },
  { name: 'Slate Gray', rgb: { r: 124, g: 136, b: 152 } },
];

function toHex({ r, g, b }: RgbTuple): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  return (
    '#' +
    [clamp(r), clamp(g), clamp(b)]
      .map((v) => v.toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase()
  );
}

function colorDistance(a: RgbTuple, b: RgbTuple): number {
  const dr = a.r - b.r;
  const dg = a.g - b.g;
  const db = a.b - b.b;
  return Math.sqrt(dr * dr + dg * dg + db * db);
}

function findClosestColorName(rgb: RgbTuple): string {
  let best = NAMED_PALETTE[0];
  let bestDist = Infinity;
  for (const candidate of NAMED_PALETTE) {
    const d = colorDistance(rgb, candidate.rgb);
    if (d < bestDist) {
      bestDist = d;
      best = candidate;
    }
  }
  return best.name;
}

function rgbToHsl({ r, g, b }: RgbTuple): { h: number; s: number; l: number } {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case rn:
        h = (gn - bn) / d + (gn < bn ? 6 : 0);
        break;
      case gn:
        h = (bn - rn) / d + 2;
        break;
      case bn:
        h = (rn - gn) / d + 4;
        break;
    }
    h *= 60;
  }

  return { h, s, l };
}

interface ExtractedPixelStats {
  dominantColors: DominantColor[];
  avgLuminance: number; // 0..1
  avgWarmth: number; // -1..1 (R-B)
  avgSaturation: number; // 0..1
  topHalfLuminance: number;
  hasRedGreenContrast: boolean;
  coastalScore: number;
  floralScore: number;
  forestScore: number;
  warmAutumnScore: number;
  coolWinterScore: number;
}

async function extractImagePixelStats(imageUrl: string): Promise<ExtractedPixelStats> {
  const img = new Image();
  img.crossOrigin = 'anonymous';
  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve();
    img.onerror = () => reject(new Error('Unable to load image for color analysis.'));
    img.src = imageUrl;
  });

  const sampleSize = 64;
  const canvas = document.createElement('canvas');
  canvas.width = sampleSize;
  canvas.height = sampleSize;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D context unavailable.');
  }

  ctx.drawImage(img, 0, 0, sampleSize, sampleSize);
  const { data } = ctx.getImageData(0, 0, sampleSize, sampleSize);

  const buckets = new Map<string, { count: number; rSum: number; gSum: number; bSum: number }>();

  let totalPixels = 0;
  let lumSum = 0;
  let topLumSum = 0;
  let topCount = 0;
  let warmthSum = 0;
  let satSum = 0;

  let redCount = 0;
  let greenCount = 0;
  let aquaBlueCount = 0;
  let sandBeigeCount = 0;
  let pinkMagentaCount = 0;
  let amberOrangeCount = 0;
  let coolPaleCount = 0;

  for (let y = 0; y < sampleSize; y++) {
    for (let x = 0; x < sampleSize; x++) {
      const idx = (y * sampleSize + x) * 4;
      const a = data[idx + 3];
      if (a < 128) continue;

      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];

      const { h, s, l } = rgbToHsl({ r, g, b });
      lumSum += l;
      warmthSum += (r - b) / 255;
      satSum += s;
      totalPixels++;

      if (y < sampleSize / 2) {
        topLumSum += l;
        topCount++;
      }

      // Color-family counters
      if ((h >= 340 || h <= 16) && s > 0.35 && l > 0.15 && l < 0.72) redCount++;
      if (h >= 75 && h <= 165 && s > 0.18 && l > 0.12 && l < 0.75) greenCount++;
      if (h >= 165 && h <= 228 && s > 0.16 && l > 0.25 && l < 0.88) aquaBlueCount++;
      if (h >= 24 && h <= 54 && s > 0.12 && s < 0.65 && l > 0.55 && l < 0.92) sandBeigeCount++;
      if (h >= 295 && h <= 345 && s > 0.22 && l > 0.32 && l < 0.88) pinkMagentaCount++;
      if (h >= 16 && h <= 46 && s > 0.35 && l > 0.25 && l < 0.68) amberOrangeCount++;
      if (s < 0.2 && l > 0.68) coolPaleCount++;

      // Bucket quantization (step 32)
      const qr = Math.round(r / 32) * 32;
      const qg = Math.round(g / 32) * 32;
      const qb = Math.round(b / 32) * 32;
      const key = `${qr}-${qg}-${qb}`;
      const existing = buckets.get(key);
      if (existing) {
        existing.count++;
        existing.rSum += r;
        existing.gSum += g;
        existing.bSum += b;
      } else {
        buckets.set(key, { count: 1, rSum: r, gSum: g, bSum: b });
      }
    }
  }

  const safeTotal = Math.max(1, totalPixels);

  // Sort buckets & merge identical color names to show distinct named swatches
  const sortedBuckets = Array.from(buckets.values()).sort((a, b) => b.count - a.count);
  const picked: DominantColor[] = [];
  const usedNames = new Set<string>();

  for (const bucket of sortedBuckets) {
    const rgb = {
      r: bucket.rSum / bucket.count,
      g: bucket.gSum / bucket.count,
      b: bucket.bSum / bucket.count,
    };
    const name = findClosestColorName(rgb);
    if (usedNames.has(name)) continue;
    usedNames.add(name);
    picked.push({
      name,
      hex: toHex(rgb),
      percentage: Math.max(1, Math.round((bucket.count / safeTotal) * 100)),
    });
    if (picked.length === 4) break;
  }

  const redRatio = redCount / safeTotal;
  const greenRatio = greenCount / safeTotal;
  const aquaRatio = aquaBlueCount / safeTotal;
  const sandRatio = sandBeigeCount / safeTotal;
  const pinkRatio = pinkMagentaCount / safeTotal;
  const amberRatio = amberOrangeCount / safeTotal;
  const coolPaleRatio = coolPaleCount / safeTotal;

  return {
    dominantColors: picked,
    avgLuminance: lumSum / safeTotal,
    avgWarmth: warmthSum / safeTotal,
    avgSaturation: satSum / safeTotal,
    topHalfLuminance: topLumSum / Math.max(1, topCount),
    hasRedGreenContrast: redRatio > 0.06 && greenRatio > 0.06,
    coastalScore: aquaRatio * 1.4 + sandRatio * 1.2,
    floralScore: pinkRatio * 2.2 + (greenRatio > 0.08 ? 0.25 : 0),
    forestScore: greenRatio * 1.5,
    warmAutumnScore: amberRatio * 1.8,
    coolWinterScore: coolPaleRatio * 1.2 + (lumSum / safeTotal > 0.6 && warmthSum / safeTotal < 0.03 ? 0.35 : 0),
  };
}

function describeAtmosphere(stats: ExtractedPixelStats): string {
  const brightness =
    stats.avgLuminance > 0.66
      ? 'Bright & Airy'
      : stats.avgLuminance > 0.44
        ? 'Balanced Natural Light'
        : 'Deep & Atmospheric';

  const tone =
    stats.avgWarmth > 0.08
      ? 'Warm Golden Tone'
      : stats.avgWarmth < -0.05
        ? 'Cool Crisp Tone'
        : 'Neutral Balanced Tone';

  const sat = stats.avgSaturation > 0.42 ? 'Vibrant' : 'Soft';
  return `${brightness} · ${tone} (${sat})`;
}

function inferFallbackTheme(
  stats: ExtractedPixelStats,
  fileName: string
): { themeId: ThemeId; usedFilenameHint: boolean } {
  const normalizedName = fileName.toLowerCase();

  // Check optional filename hints first (transparently disclosed in confidenceNote)
  for (const preset of THEME_PRESETS) {
    if (preset.filenameHints.some((hint) => normalizedName.includes(hint))) {
      return { themeId: preset.id, usedFilenameHint: true };
    }
  }

  // Otherwise choose best-matching preset purely from measurable color profile
  if (stats.hasRedGreenContrast) {
    return { themeId: 'christmas', usedFilenameHint: false };
  }
  const scores: { id: ThemeId; score: number }[] = [
    { id: 'beach-summer', score: stats.coastalScore },
    { id: 'floral', score: stats.floralScore },
    { id: 'nature', score: stats.forestScore },
    { id: 'autumn', score: stats.warmAutumnScore },
    { id: 'winter', score: stats.coolWinterScore },
  ];
  scores.sort((a, b) => b.score - a.score);

  if (scores[0].score > 0.18) {
    return { themeId: scores[0].id, usedFilenameHint: false };
  }

  return { themeId: 'travel', usedFilenameHint: false };
}

/**
 * Analyzes an uploaded photograph when the user clicks ADD TO CALENDAR.
 * - If `VITE_VISION_API_ENDPOINT` is configured, calls your secure backend Vision AI proxy.
 * - Otherwise runs an honest local fallback combining real HTML5 Canvas color extraction
 *   with theme presets and optional filename hints.
 */
export async function analyzeCalendarImage(
  imageUrl: string,
  fileName: string
): Promise<ImageAnalysisResult> {
  const visionEndpoint = import.meta.env.VITE_VISION_API_ENDPOINT as string | undefined;

  if (visionEndpoint) {
    try {
      const response = await fetch(visionEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageDataUrl: imageUrl, fileName }),
      });

      if (response.ok) {
        const data = (await response.json()) as Partial<ImageAnalysisResult>;
        const preset = getThemePresetById((data.themeId as ThemeId) ?? 'travel');
        return {
          themeId: preset.id,
          detectedThemeLabel: data.detectedThemeLabel ?? preset.label,
          source: 'vision-ai',
          confidenceNote:
            data.confidenceNote ??
            'Analyzed via configured backend Vision AI endpoint.',
          mainSubject: data.mainSubject ?? 'Detected by Vision AI',
          background: data.background ?? 'Detected by Vision AI',
          objects: Array.isArray(data.objects) ? data.objects : [],
          atmosphere: data.atmosphere ?? 'Detected by Vision AI',
          dominantColors: Array.isArray(data.dominantColors)
            ? data.dominantColors
            : [],
          analyzedAt: new Date().toISOString(),
        };
      }
    } catch {
      // Fall through cleanly to local color extraction fallback
    }
  }

  // Honest Local Fallback: real pixel color extraction + lighting analysis + theme preset
  const stats = await extractImagePixelStats(imageUrl);
  const { themeId, usedFilenameHint } = inferFallbackTheme(stats, fileName);
  const preset = getThemePresetById(themeId);

  const upperLightLabel =
    stats.topHalfLuminance > 0.62
      ? 'Bright upper frame (ideal for dark/accent header script)'
      : 'Rich/mid-tone upper frame (soft top wash applied for legibility)';

  return {
    themeId: preset.id,
    detectedThemeLabel: preset.label,
    source: 'local-fallback',
    confidenceNote: usedFilenameHint
      ? 'Estimated via dominant color extraction & filename hint (no Vision AI backend configured). Verify or change theme below.'
      : 'Estimated via dominant color extraction only (no Vision AI backend configured). Color alone cannot verify subjects — use CHANGE DETECTED THEME if needed.',
    mainSubject: 'Requires Vision AI backend for subject recognition',
    background: upperLightLabel,
    objects: [],
    atmosphere: describeAtmosphere(stats),
    dominantColors: stats.dominantColors,
    analyzedAt: new Date().toISOString(),
  };
}
