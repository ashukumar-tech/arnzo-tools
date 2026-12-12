import { useEffect, useState } from 'react';
import { Download, RotateCcw } from 'lucide-react';
import { ImageDropzone } from '@/src/components/ImageDropzone';
import type { ToolEngineProps } from '@/src/types/tool';
import {
  downloadBlob,
  FORMAT_META,
  getOutputFilename,
  loadImageFromFile,
  renderImageToBlob,
  type ImageOutputFormat,
  type LoadedImage,
} from '@/src/utils/canvasImage';
import { formatBytes } from '@/src/utils/format';

const MATTE_SWATCHES = [
  { label: 'White', color: '#FFFFFF' },
  { label: 'Black', color: '#000000' },
  { label: 'Obsidian', color: '#0B0D10' },
];

function resolvePresetFormat(presetKey?: string): ImageOutputFormat {
  if (!presetKey) return 'image/webp';
  if (presetKey.includes('avif')) return 'image/avif';
  if (presetKey.endsWith('-to-png')) return 'image/png';
  if (presetKey.endsWith('-to-jpeg')) return 'image/jpeg';
  return 'image/webp';
}

export default function ImageFormatConverterTool({ tool }: Partial<ToolEngineProps>) {
  const [source, setSource] = useState<LoadedImage | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [targetFormat, setTargetFormat] = useState<ImageOutputFormat>(() =>
    resolvePresetFormat(tool?.presetKey),
  );
  const [quality, setQuality] = useState<number>(0.9);
  const [backgroundFill, setBackgroundFill] = useState<string>('#FFFFFF');

  const [outputBlob, setOutputBlob] = useState<Blob | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processError, setProcessError] = useState<string | null>(null);

  useEffect(() => {
    setTargetFormat(resolvePresetFormat(tool?.presetKey));
  }, [tool?.id, tool?.presetKey]);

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
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Could not load image.');
    }
  };

  useEffect(() => {
    if (!source) {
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
        width: source.width,
        height: source.height,
        format: targetFormat,
        quality,
        backgroundFill,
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
          setProcessError(err instanceof Error ? err.message : 'Conversion failed.');
          setIsProcessing(false);
        });
    }, 60);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [source, targetFormat, quality, backgroundFill]);

  const handleDownload = () => {
    if (!source || !outputBlob) return;
    const filename = getOutputFilename(source.file.name, 'converted', targetFormat);
    downloadBlob(outputBlob, filename);
  };

  const handleClear = () => {
    setSource(null);
    setOutputBlob(null);
    setPreviewUrl(null);
    setLoadError(null);
    setProcessError(null);
  };

  return (
    <div className="space-y-6">
      <ImageDropzone
        onFileSelect={handleFileSelect}
        error={loadError}
        compact={Boolean(source)}
        currentFileName={source?.file.name}
      />

      {source && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 rounded-xl bg-[#14181F] border border-white/[0.08] p-5 space-y-5">
            <div>
              <label className="block text-xs font-medium text-[#94A3B8] mb-2">
                Convert to format
              </label>
              <div className="grid grid-cols-4 gap-1 p-1 rounded-lg bg-[#0E1116] border border-white/[0.06]">
                {(['image/png', 'image/jpeg', 'image/webp', 'image/avif'] as ImageOutputFormat[]).map((fmt) => (
                  <button
                    key={fmt}
                    type="button"
                    onClick={() => setTargetFormat(fmt)}
                    className={`px-3 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                      targetFormat === fmt
                        ? 'bg-[#1E2530] text-[#F8FAFC]'
                        : 'text-[#8A94A6] hover:text-[#E6E9EF]'
                    }`}
                  >
                    {FORMAT_META[fmt].label}
                  </button>
                ))}
              </div>
            </div>

            {FORMAT_META[targetFormat].supportsQuality && (
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label htmlFor="convert-quality" className="text-xs font-medium text-[#94A3B8]">
                    Encoding quality
                  </label>
                  <span className="font-mono text-xs tabular-nums text-[#E6E9EF]">
                    {Math.round(quality * 100)}%
                  </span>
                </div>
                <input
                  id="convert-quality"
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

            {!FORMAT_META[targetFormat].supportsAlpha && (
              <div>
                <label className="block text-xs font-medium text-[#94A3B8] mb-2">
                  Transparency matte (JPEG has no alpha)
                </label>
                <div className="flex flex-wrap items-center gap-2">
                  {MATTE_SWATCHES.map((swatch) => (
                    <button
                      key={swatch.color}
                      type="button"
                      onClick={() => setBackgroundFill(swatch.color)}
                      className={`inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                        backgroundFill.toUpperCase() === swatch.color
                          ? 'border-[#38BDF8]/60 bg-[#38BDF8]/10 text-[#F8FAFC]'
                          : 'border-white/[0.08] bg-[#0E1116] text-[#94A3B8] hover:text-[#E6E9EF]'
                      }`}
                    >
                      <span
                        className="h-3.5 w-3.5 rounded-sm border border-white/20"
                        style={{ backgroundColor: swatch.color }}
                      />
                      {swatch.label}
                    </button>
                  ))}
                  <label className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-[#0E1116] px-2.5 py-1.5 text-xs text-[#94A3B8] cursor-pointer hover:text-[#E6E9EF]">
                    <input
                      type="color"
                      value={backgroundFill}
                      onChange={(e) => setBackgroundFill(e.target.value)}
                      className="h-5 w-5 cursor-pointer bg-transparent border-0 p-0"
                    />
                    <span className="font-mono text-[11px] uppercase">{backgroundFill}</span>
                  </label>
                </div>
              </div>
            )}

            <div className="pt-4 border-t border-white/[0.08] space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-[#8A94A6]">Source</span>
                <span className="font-mono tabular-nums text-[#E6E9EF]">
                  {source.file.type || 'image'} · {formatBytes(source.file.size)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#8A94A6]">Converted ({FORMAT_META[targetFormat].label})</span>
                <span className="font-mono tabular-nums text-[#E6E9EF]">
                  {isProcessing
                    ? 'Converting…'
                    : outputBlob
                    ? `${formatBytes(outputBlob.size)} · ${source.width} × ${source.height}`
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
                Download {FORMAT_META[targetFormat].label}
              </button>
              <button
                type="button"
                onClick={handleClear}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-white/[0.1] bg-[#1A2029] px-3.5 py-2.5 text-xs font-medium text-[#CBD5E1] hover:text-white hover:border-white/20 transition-colors whitespace-nowrap shrink-0"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
            </div>
          </div>

          <div className="lg:col-span-7 rounded-xl bg-[#14181F] border border-white/[0.08] p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-medium text-[#94A3B8]">
                Converted preview ({FORMAT_META[targetFormat].label})
              </h3>
              <span className="font-mono text-xs tabular-nums text-[#8A94A6]">
                {source.width} × {source.height} px
              </span>
            </div>
            <div className="flex items-center justify-center min-h-[300px] max-h-[480px] overflow-hidden rounded-lg bg-[#0B0D10] border border-white/[0.06] p-4">
              {previewUrl ? (
                <img
                  src={previewUrl}
                  alt="Converted format preview"
                  referrerPolicy="no-referrer"
                  className="max-h-[440px] max-w-full object-contain rounded"
                />
              ) : (
                <span className="text-xs text-[#8A94A6]">Converting…</span>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
