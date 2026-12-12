import { useEffect, useState } from 'react';
import { Download, Lock, RotateCcw, Unlock } from 'lucide-react';
import { ImageDropzone } from '@/src/components/ImageDropzone';
import { RESIZE_PRESETS } from '@/src/data/catalog/imageTools';
import type { ToolEngineProps } from '@/src/types/tool';
import {
  detectBestOutputFormat,
  downloadBlob,
  FORMAT_META,
  getOutputFilename,
  loadImageFromFile,
  renderImageToBlob,
  type ImageOutputFormat,
  type LoadedImage,
} from '@/src/utils/canvasImage';
import { formatBytes } from '@/src/utils/format';

const SCALE_PRESETS = [0.25, 0.5, 0.75, 1, 1.5];

export default function ImageResizerTool({ tool }: Partial<ToolEngineProps>) {
  const preset = tool?.presetKey ? RESIZE_PRESETS[tool.presetKey] : undefined;

  const [source, setSource] = useState<LoadedImage | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [width, setWidth] = useState<number>(preset?.width ?? 0);
  const [height, setHeight] = useState<number>(preset?.height ?? 0);
  const [lockAspect, setLockAspect] = useState<boolean>(!preset);
  const [format, setFormat] = useState<ImageOutputFormat>('image/png');
  const [quality, setQuality] = useState<number>(0.9);

  const [outputBlob, setOutputBlob] = useState<Blob | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processError, setProcessError] = useState<string | null>(null);

  useEffect(() => {
    if (preset) {
      setWidth(preset.width);
      setHeight(preset.height);
      setLockAspect(false);
    }
  }, [tool?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    return () => {
      if (source) URL.revokeObjectURL(source.objectUrl);
    };
  }, [source]);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const handleFileSelect = async (file: File) => {
    setLoadError(null);
    setProcessError(null);
    try {
      const loaded = await loadImageFromFile(file);
      setSource(loaded);
      if (preset) {
        setWidth(preset.width);
        setHeight(preset.height);
        setLockAspect(false);
      } else {
        setWidth(loaded.width);
        setHeight(loaded.height);
        setLockAspect(true);
      }
      setFormat(detectBestOutputFormat(file.type));
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Could not load image.');
    }
  };

  const handleWidthChange = (nextRaw: string) => {
    const parsed = Math.max(1, Math.min(10000, parseInt(nextRaw || '1', 10) || 1));
    setWidth(parsed);
    if (lockAspect && source && source.width > 0) {
      setHeight(Math.max(1, Math.round((parsed / source.width) * source.height)));
    }
  };

  const handleHeightChange = (nextRaw: string) => {
    const parsed = Math.max(1, Math.min(10000, parseInt(nextRaw || '1', 10) || 1));
    setHeight(parsed);
    if (lockAspect && source && source.height > 0) {
      setWidth(Math.max(1, Math.round((parsed / source.height) * source.width)));
    }
  };

  const applyScalePreset = (factor: number) => {
    if (!source) return;
    setWidth(Math.max(1, Math.round(source.width * factor)));
    setHeight(Math.max(1, Math.round(source.height * factor)));
  };

  useEffect(() => {
    if (!source || width <= 0 || height <= 0) {
      setOutputBlob(null);
      setPreviewUrl(null);
      return;
    }

    let cancelled = false;
    setIsProcessing(true);
    setProcessError(null);

    const timer = window.setTimeout(() => {
      renderImageToBlob({
        image: source.image,
        width,
        height,
        format,
        quality,
      })
        .then((blob) => {
          if (cancelled) return;
          const url = URL.createObjectURL(blob);
          setOutputBlob(blob);
          setPreviewUrl(url);
          setIsProcessing(false);
        })
        .catch((err) => {
          if (cancelled) return;
          setProcessError(err instanceof Error ? err.message : 'Resize failed.');
          setIsProcessing(false);
        });
    }, 90);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [source, width, height, format, quality]);

  const handleDownload = () => {
    if (!source || !outputBlob) return;
    const filename = getOutputFilename(source.file.name, `${width}x${height}`, format);
    downloadBlob(outputBlob, filename);
  };

  const handleResetDimensions = () => {
    if (preset) {
      setWidth(preset.width);
      setHeight(preset.height);
    } else if (source) {
      setWidth(source.width);
      setHeight(source.height);
    }
  };

  return (
    <div className="space-y-6">
      {preset && !source && (
        <div className="rounded-lg bg-[#14181F] border border-white/[0.08] px-4 py-3 text-xs text-[#CBD5E1] flex items-center justify-between">
          <span>Target preset: {preset.label}</span>
          <span className="font-mono tabular-nums text-[#38BDF8]">
            {preset.width} × {preset.height} px
          </span>
        </div>
      )}

      <ImageDropzone
        onFileSelect={handleFileSelect}
        error={loadError}
        compact={Boolean(source)}
        currentFileName={source?.file.name}
      />

      {source && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 rounded-xl bg-[#14181F] border border-white/[0.08] p-5 space-y-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[#94A3B8]">Dimensions (pixels)</span>
              <button
                type="button"
                onClick={() => setLockAspect((prev) => !prev)}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium border transition-colors whitespace-nowrap shrink-0 ${
                  lockAspect
                    ? 'border-[#38BDF8]/50 bg-[#38BDF8]/10 text-[#38BDF8]'
                    : 'border-white/[0.08] bg-[#0E1116] text-[#8A94A6] hover:text-[#E6E9EF]'
                }`}
              >
                {lockAspect ? <Lock className="h-3.5 w-3.5" /> : <Unlock className="h-3.5 w-3.5" />}
                {lockAspect ? 'Aspect locked' : 'Free aspect'}
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="resize-width" className="block text-xs text-[#8A94A6] mb-1.5">
                  Width
                </label>
                <input
                  id="resize-width"
                  type="number"
                  min={1}
                  max={10000}
                  value={width}
                  onChange={(e) => handleWidthChange(e.target.value)}
                  className="w-full rounded-lg bg-[#0E1116] border border-white/[0.1] px-3 py-2 font-mono text-sm tabular-nums text-[#F8FAFC] focus:border-[#38BDF8] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="resize-height" className="block text-xs text-[#8A94A6] mb-1.5">
                  Height
                </label>
                <input
                  id="resize-height"
                  type="number"
                  min={1}
                  max={10000}
                  value={height}
                  onChange={(e) => handleHeightChange(e.target.value)}
                  className="w-full rounded-lg bg-[#0E1116] border border-white/[0.1] px-3 py-2 font-mono text-sm tabular-nums text-[#F8FAFC] focus:border-[#38BDF8] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <span className="block text-xs font-medium text-[#94A3B8] mb-2">
                Scale presets
              </span>
              <div className="grid grid-cols-5 gap-1.5">
                {SCALE_PRESETS.map((factor) => (
                  <button
                    key={factor}
                    type="button"
                    onClick={() => applyScalePreset(factor)}
                    className="rounded-lg border border-white/[0.08] bg-[#0E1116] px-2 py-2 font-mono text-xs tabular-nums text-[#CBD5E1] hover:border-white/25 hover:text-white transition-colors whitespace-nowrap shrink-0"
                  >
                    {Math.round(factor * 100)}%
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#94A3B8] mb-2">
                Export format
              </label>
              <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-[#0E1116] border border-white/[0.06]">
                {(['image/png', 'image/jpeg', 'image/webp'] as ImageOutputFormat[]).map((fmt) => (
                  <button
                    key={fmt}
                    type="button"
                    onClick={() => setFormat(fmt)}
                    className={`px-3 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                      format === fmt
                        ? 'bg-[#1E2530] text-[#F8FAFC]'
                        : 'text-[#8A94A6] hover:text-[#E6E9EF]'
                    }`}
                  >
                    {FORMAT_META[fmt].label}
                  </button>
                ))}
              </div>
            </div>

            {FORMAT_META[format].supportsQuality && (
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label htmlFor="resize-quality" className="text-xs font-medium text-[#94A3B8]">
                    Export quality
                  </label>
                  <span className="font-mono text-xs tabular-nums text-[#E6E9EF]">
                    {Math.round(quality * 100)}%
                  </span>
                </div>
                <input
                  id="resize-quality"
                  type="range"
                  min={0.1}
                  max={1}
                  step={0.02}
                  value={quality}
                  onChange={(e) => setQuality(parseFloat(e.target.value))}
                  className="w-full accent-[#38BDF8] cursor-pointer"
                />
              </div>
            )}

            <div className="pt-4 border-t border-white/[0.08] space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-[#8A94A6]">Original</span>
                <span className="font-mono tabular-nums text-[#E6E9EF]">
                  {source.width} × {source.height} px · {formatBytes(source.file.size)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#8A94A6]">Resized output</span>
                <span className="font-mono tabular-nums text-[#E6E9EF]">
                  {isProcessing
                    ? 'Rendering…'
                    : outputBlob
                    ? `${width} × ${height} px · ${formatBytes(outputBlob.size)}`
                    : '—'}
                </span>
              </div>
            </div>

            {processError && (
              <p role="alert" className="text-xs font-medium text-[#F87171]">
                {processError}
              </p>
            )}

            <div className="flex items-center gap-3 pt-1">
              <button
                type="button"
                onClick={handleDownload}
                disabled={!outputBlob || isProcessing}
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg bg-[#38BDF8] px-4 py-2.5 text-xs font-semibold text-[#081018] hover:bg-[#7DD3FC] transition-colors disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap shrink-0"
              >
                <Download className="h-4 w-4" />
                Download Resized
              </button>
              <button
                type="button"
                onClick={handleResetDimensions}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-white/[0.1] bg-[#1A2029] px-3.5 py-2.5 text-xs font-medium text-[#CBD5E1] hover:text-white hover:border-white/20 transition-colors whitespace-nowrap shrink-0"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
            </div>
          </div>

          <div className="lg:col-span-7 rounded-xl bg-[#14181F] border border-white/[0.08] p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-medium text-[#94A3B8]">Output preview</h3>
              <span className="font-mono text-xs tabular-nums text-[#8A94A6]">
                {width} × {height} px
              </span>
            </div>
            <div className="flex items-center justify-center min-h-[300px] max-h-[480px] overflow-hidden rounded-lg bg-[#0B0D10] border border-white/[0.06] p-4">
              {previewUrl ? (
                <img
                  src={previewUrl}
                  alt="Resized image preview"
                  referrerPolicy="no-referrer"
                  className="max-h-[440px] max-w-full object-contain rounded"
                />
              ) : (
                <span className="text-xs text-[#8A94A6]">Rendering preview…</span>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
