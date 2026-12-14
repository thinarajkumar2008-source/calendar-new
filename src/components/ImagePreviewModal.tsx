import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X, Image as ImageIcon } from 'lucide-react';

interface ImagePreviewModalProps {
  isOpen: boolean;
  imageUrl: string | null;
  fileName: string;
  label: string;
  subtitle?: string;
  onClose: () => void;
}

export const ImagePreviewModal: React.FC<ImagePreviewModalProps> = ({
  isOpen,
  imageUrl,
  fileName,
  label,
  subtitle,
  onClose,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && imageUrl && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1528]/75 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Preview Image"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.18 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-4xl overflow-hidden rounded-2xl border border-[#DCE3EE] bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#E6EBF2] px-5 py-3.5">
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#0B1528] text-[#D8B768]">
                  <ImageIcon className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <p className="truncate font-serif text-lg font-bold text-[#0B1528]">
                    {label}
                  </p>
                  <p className="truncate text-xs text-[#5F6C82]">
                    {fileName}
                    {subtitle ? ` · ${subtitle}` : ''}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close preview"
                className="rounded-lg p-2 text-[#5F6C82] transition-colors hover:bg-[#F4F6F9] hover:text-[#0B1528]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex max-h-[75vh] items-center justify-center bg-[#0B1528]/5 p-4 sm:p-6">
              <img
                src={imageUrl}
                alt={fileName}
                className="max-h-[65vh] w-auto max-w-full rounded-xl object-contain shadow-md"
              />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
