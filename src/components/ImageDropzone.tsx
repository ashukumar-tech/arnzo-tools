import { useRef, useState } from 'react';
import { ImagePlus, Upload } from 'lucide-react';

interface ImageDropzoneProps {
  onFileSelect: (file: File) => void;
  error?: string | null;
  compact?: boolean;
  currentFileName?: string;
}

export function ImageDropzone({
  onFileSelect,
  error,
  compact = false,
  currentFileName,
}: ImageDropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    onFileSelect(files[0]);
  };

  return (
    <div className="space-y-2">
      <div
        role="button"
        tabIndex={0}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          handleFiles(e.dataTransfer.files);
        }}
        className={`group cursor-pointer rounded-xl border border-dashed transition-colors duration-150 ${
          compact ? 'px-4 py-3.5' : 'px-6 py-12'
        } ${
          isDragging
            ? 'border-[#38BDF8] bg-[#38BDF8]/[0.06]'
            : 'border-white/[0.14] bg-[#14181F] hover:border-white/30 hover:bg-[#171C24]'
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml"
          className="hidden"
          onChange={(e) => {
            handleFiles(e.target.files);
            e.target.value = '';
          }}
        />

        {compact ? (
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#1A2029] border border-white/[0.08] text-[#94A3B8] group-hover:text-[#38BDF8] transition-colors">
                <Upload className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-medium text-[#E6E9EF] truncate">
                  {currentFileName || 'Choose another image'}
                </p>
                <p className="text-xs text-[#8A94A6]">
                  Drop file here or click to replace
                </p>
              </div>
            </div>
            <span className="text-xs font-medium text-[#38BDF8] whitespace-nowrap shrink-0">
              Replace file
            </span>
          </div>
        ) : (
          <div className="flex flex-col items-center text-center">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-[#1A2029] border border-white/[0.08] text-[#94A3B8] group-hover:text-[#38BDF8] transition-colors">
              <ImagePlus className="h-5 w-5" />
            </div>
            <p className="text-sm font-medium text-[#E6E9EF]">
              Drop an image here, or click to browse
            </p>
            <p className="mt-1 text-xs text-[#8A94A6]">
              Supports PNG, JPEG, WebP, GIF, and SVG · Processed locally in memory
            </p>
          </div>
        )}
      </div>

      {error && (
        <p role="alert" className="text-xs font-medium text-[#F87171]">
          {error}
        </p>
      )}
    </div>
  );
}
