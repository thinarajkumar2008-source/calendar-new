import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Crop, RotateCcw, X, Check } from 'lucide-react';

interface ImageCropModalProps {
  isOpen: boolean;
  imageUrl: string | null;
  fileName: string;
  onCancel: () => void;
  onApplyCrop: (croppedDataUrl: string) => void;
}

const TARGET_WIDTH = 1600;
const TARGET_HEIGHT = 860; // Matches LandscapeCalendarCard upper canvas ~16:8.6

function renderCoverCropToCanvas(
  canvas: HTMLCanvasElement,
  img: HTMLImageElement,
  zoom: number,
  offsetX: number,
  offsetY: number
) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const w = canvas.width;
  const h = canvas.height;
  const targetRatio = w / h;
  const imgRatio = img.naturalWidth / img.naturalHeight;

  let drawWidth: number;
  let drawHeight: number;
  if (imgRatio > targetRatio) {
    drawHeight = h * zoom;
    drawWidth = drawHeight * imgRatio;
  } else {
    drawWidth = w * zoom;
    drawHeight = drawWidth / imgRatio;
  }

  const maxShiftX = Math.max(0, (drawWidth - w) / 2);
  const maxShiftY = Math.max(0, (drawHeight - h) / 2);

  const dx = (w - drawWidth) / 2 + (offsetX / 100) * maxShiftX;
  const dy = (h - drawHeight) / 2 + (offsetY / 100) * maxShiftY;

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, w, h);
  ctx.drawImage(img, dx, dy, drawWidth, drawHeight);
}

export const ImageCropModal: React.FC<ImageCropModalProps> = ({
  isOpen,
  imageUrl,
  fileName,
  onCancel,
  onApplyCrop,
}) => {
  const [zoom, setZoom] = useState(1);
  const [offsetX, setOffsetX] = useState(0); // -100..100
  const [offsetY, setOffsetY] = useState(0); // -100..100
  const [isApplying, setIsApplying] = useState(false);
  const [loadedImg, setLoadedImg] = useState<HTMLImageElement | null>(null);
  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!isOpen || !imageUrl) {
      setLoadedImg(null);
      return;
    }
    setZoom(1);
    setOffsetX(0);
    setOffsetY(0);

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => setLoadedImg(img);
    img.src = imageUrl;
  }, [isOpen, imageUrl]);

  useEffect(() => {
    if (!loadedImg || !previewCanvasRef.current) return;
    renderCoverCropToCanvas(
      previewCanvasRef.current,
      loadedImg,
      zoom,
      offsetX,
      offsetY
    );
  }, [loadedImg, zoom, offsetX, offsetY]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onCancel]);

  const handleReset = () => {
    setZoom(1);
    setOffsetX(0);
    setOffsetY(0);
  };

  const handleApply = async () => {
    if (!imageUrl) return;
    setIsApplying(true);
    try {
      const img =
        loadedImg ??
        (await new Promise<HTMLImageElement>((resolve, reject) => {
          const i = new Image();
          i.crossOrigin = 'anonymous';
          i.onload = () => resolve(i);
          i.onerror = () => reject(new Error('Failed to load image for cropping.'));
          i.src = imageUrl;
        }));

      const canvas = document.createElement('canvas');
      canvas.width = TARGET_WIDTH;
      canvas.height = TARGET_HEIGHT;
      renderCoverCropToCanvas(canvas, img, zoom, offsetX, offsetY);

      const croppedUrl = canvas.toDataURL('image/jpeg', 0.92);
      onApplyCrop(croppedUrl);
    } finally {
      setIsApplying(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && imageUrl && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onCancel}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1528]/75 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Crop Image"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.18 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-3xl overflow-hidden rounded-2xl border border-[#DCE3EE] bg-white shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#E6EBF2] px-5 py-3.5">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0B1528] text-[#D8B768]">
                  <Crop className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="font-serif text-lg font-bold text-[#0B1528]">
                    Crop Panoramic Photograph
                  </h3>
                  <p className="text-xs text-[#5F6C82]">{fileName}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={onCancel}
                aria-label="Close crop dialog"
                className="rounded-lg p-2 text-[#5F6C82] transition-colors hover:bg-[#F4F6F9] hover:text-[#0B1528]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* WYSIWYG Canvas Crop Frame */}
            <div className="bg-[#F4F6F9] p-4 sm:p-6">
              <div className="relative mx-auto aspect-[16/8.6] w-full overflow-hidden rounded-xl border-2 border-[#1D4ED8]/60 bg-[#0B1528]/10 shadow-inner">
                <canvas
                  ref={previewCanvasRef}
                  width={800}
                  height={430}
                  className="h-full w-full block"
                />
                <div className="pointer-events-none absolute inset-0 border border-white/40" />
                <div className="pointer-events-none absolute inset-x-0 top-1/3 border-t border-dashed border-white/40" />
                <div className="pointer-events-none absolute inset-x-0 top-2/3 border-t border-dashed border-white/40" />
                <div className="pointer-events-none absolute inset-y-0 left-1/3 border-l border-dashed border-white/40" />
                <div className="pointer-events-none absolute inset-y-0 left-2/3 border-l border-dashed border-white/40" />
              </div>

              {/* Sliders */}
              <div className="mt-5 grid gap-4 sm:grid-cols-3">
                <label className="space-y-1.5 text-xs font-semibold text-[#0B1528]">
                  <span className="flex items-center justify-between">
                    <span>Zoom</span>
                    <span className="text-[#1D4ED8]">{zoom.toFixed(2)}×</span>
                  </span>
                  <input
                    type="range"
                    min={1}
                    max={2.5}
                    step={0.05}
                    value={zoom}
                    onChange={(e) => setZoom(Number(e.target.value))}
                    className="w-full accent-[#1D4ED8]"
                  />
                </label>

                <label className="space-y-1.5 text-xs font-semibold text-[#0B1528]">
                  <span className="flex items-center justify-between">
                    <span>Horizontal</span>
                    <span className="text-[#5F6C82]">{offsetX}%</span>
                  </span>
                  <input
                    type="range"
                    min={-100}
                    max={100}
                    step={1}
                    value={offsetX}
                    onChange={(e) => setOffsetX(Number(e.target.value))}
                    className="w-full accent-[#1D4ED8]"
                  />
                </label>

                <label className="space-y-1.5 text-xs font-semibold text-[#0B1528]">
                  <span className="flex items-center justify-between">
                    <span>Vertical</span>
                    <span className="text-[#5F6C82]">{offsetY}%</span>
                  </span>
                  <input
                    type="range"
                    min={-100}
                    max={100}
                    step={1}
                    value={offsetY}
                    onChange={(e) => setOffsetY(Number(e.target.value))}
                    className="w-full accent-[#1D4ED8]"
                  />
                </label>
              </div>
            </div>

            {/* Footer Actions */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E6EBF2] px-5 py-3.5">
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#DCE3EE] bg-white px-4 py-2 text-xs font-semibold text-[#5F6C82] transition-colors hover:border-[#1D4ED8]/50 hover:text-[#0B1528]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={onCancel}
                  className="rounded-xl border border-[#DCE3EE] bg-white px-4 py-2 text-xs font-semibold text-[#0B1528] transition-colors hover:bg-[#F4F6F9]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleApply}
                  disabled={isApplying}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B1528] px-5 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-white transition-colors hover:bg-[#1D4ED8] disabled:opacity-60"
                >
                  <Check className="h-3.5 w-3.5 text-[#D8B768]" />
                  {isApplying ? 'Applying...' : 'Apply Crop'}
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
