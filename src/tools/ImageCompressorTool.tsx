import { useEffect, useState } from 'react';
import { Download, RotateCcw } from 'lucide-react';
import { ImageDropzone } from '@/src/components/ImageDropzone';
import { COMPRESS_PRESETS } from '@/src/data/catalog/imageTools';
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

const MAX_WIDTH_OPTIONS = [
  { label: 'Original', value: 0 },
  { label: '1920 px', value: 1920 },
  { label: '1280 px', value: 1280 },
  { label: '800 px', value: 800 },
];

export default function ImageCompressorTool({ tool }: Partial<ToolEngineProps>) {
  const preset = tool?.presetKey ? COMPRESS_PRESETS[tool.presetKey] : undefined;

  const [source, setSource] = useState<LoadedImage | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [format, setFormat] = useState<ImageOutputFormat>(preset?.format ?? 'image/webp');
  const [quality, setQuality] = useState<number>(preset?.quality ?? 0.78);
  const [maxWidth, setMaxWidth] = useState<number>(preset?.maxWidth ?? 0);

  const [outputBlob, setOutputBlob] = useState<Blob | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [outputDims, setOutputDims] = useState<{ width: number; height: number } | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processError, setProcessError] = useState<string | null>(null);

  useEffect(() => {
    if (preset) {
      setFormat(preset.format);
      setQuality(preset.quality);
      setMaxWidth(preset.maxWidth);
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
      if (!preset) {
        const bestFormat = file.type === 'image/png' ? 'image/webp' : detectBestOutputFormat(file.type);
        setFormat(bestFormat);
        setQuality(0.78);
        setMaxWidth(0);
      }
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Could not load image.');
    }
  };

  useEffect(() => {
    if (!source) {
      setOutputBlob(null);
      setPreviewUrl(null);
      setOutputDims(null);
      return;
    }

    let cancelled = false;
    setIsProcessing(true);
    setProcessError(null);

    const scale = maxWidth > 0 && source.width > maxWidth ? maxWidth / source.width : 1;
    const targetWidth = Math.max(1, Math.round(source.width * scale));
    const targetHeight = Math.max(1, Math.round(source.height * scale));

    const timer = window.setTimeout(() => {
      renderImageToBlob({
        image: source.image,
        width: targetWidth,
        height: targetHeight,
        format,
        quality,
      })
        .then((blob) => {
          if (cancelled) return;
          const url = URL.createObjectURL(blob);
          setOutputBlob(blob);
          setPreviewUrl(url);
          setOutputDims({ width: targetWidth, height: targetHeight });
          setIsProcessing(false);
        })
        .catch((err) => {
          if (cancelled) return;
          setProcessError(err instanceof Error ? err.message : 'Compression failed.');
          setIsProcessing(false);
        });
    }, 60);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [source, format, quality, maxWidth]);

  const handleClear = () => {
    setSource(null);
    setOutputBlob(null);
    setPreviewUrl(null);
    setOutputDims(null);
    setLoadError(null);
    setProcessError(null);
  };

  const handleDownload = () => {
    if (!source || !outputBlob) return;
    const filename = getOutputFilename(source.file.name, 'compressed', format);
    downloadBlob(outputBlob, filename);
  };

  const savingsPct =
    source && outputBlob ? ((source.file.size - outputBlob.size) / source.file.size) * 100 : 0;

  return (
    <div className="space-y-6">
      {preset && tool?.presetKey && tool.presetKey !== 'image-compressor' && !source && (
        <div className="rounded-lg bg-[#14181F] border border-white/[0.08] px-4 py-3 text-xs text-[#CBD5E1] flex flex-wrap items-center justify-between gap-2">
          <span>Target preset: {tool.name}</span>
          <span className="font-mono tabular-nums text-[#38BDF8]">
            {FORMAT_META[preset.format].label} · {Math.round(preset.quality * 100)}% quality ·{' '}
            {preset.maxWidth > 0 ? `max ${preset.maxWidth}px wide` : 'original dimensions'}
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
            <div>
              <label className="block text-xs font-medium text-[#94A3B8] mb-2">
                Output format
              </label>
              <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-[#0E1116] border border-white/[0.06]">
                {(['image/webp', 'image/jpeg', 'image/png'] as ImageOutputFormat[]).map((fmt) => (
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

            <div>
              <div className="flex items-center justify-between mb-2">
                <label htmlFor="compressor-quality" className="text-xs font-medium text-[#94A3B8]">
                  Compression quality
                </label>
                <span className="font-mono text-xs tabular-nums text-[#E6E9EF]">
                  {FORMAT_META[format].supportsQuality ? `${Math.round(quality * 100)}%` : 'Lossless'}
                </span>
              </div>
              <input
                id="compressor-quality"
                type="range"
                min={0.1}
                max={1}
                step={0.02}
                value={quality}
                disabled={!FORMAT_META[format].supportsQuality}
                onChange={(e) => setQuality(parseFloat(e.target.value))}
                className="w-full accent-[#38BDF8] cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#94A3B8] mb-2">
                Maximum width constraint
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                {MAX_WIDTH_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setMaxWidth(opt.value)}
                    className={`px-2.5 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                      maxWidth === opt.value
                        ? 'border-[#38BDF8]/60 bg-[#38BDF8]/10 text-[#F8FAFC]'
                        : 'border-white/[0.08] bg-[#0E1116] text-[#8A94A6] hover:text-[#E6E9EF]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-white/[0.08] space-y-2.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-[#8A94A6]">Original size</span>
                <span className="font-mono tabular-nums text-[#E6E9EF]">
                  {formatBytes(source.file.size)} · {source.width} × {source.height}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#8A94A6]">Compressed output</span>
                <span className="font-mono tabular-nums text-[#E6E9EF]">
                  {isProcessing
                    ? 'Calculating…'
                    : outputBlob && outputDims
                    ? `${formatBytes(outputBlob.size)} · ${outputDims.width} × ${outputDims.height}`
                    : '—'}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#8A94A6]">Size change</span>
                <span
                  className={`font-mono tabular-nums font-medium ${
                    savingsPct > 0 ? 'text-[#34D399]' : savingsPct < 0 ? 'text-[#FBBF24]' : 'text-[#8A94A6]'
                  }`}
                >
                  {outputBlob
                    ? savingsPct >= 0
                      ? `-${savingsPct.toFixed(1)}% smaller`
                      : `+${Math.abs(savingsPct).toFixed(1)}% larger`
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
                Download {FORMAT_META[format].label}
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
              <h3 className="text-xs font-medium text-[#94A3B8]">Compressed preview</h3>
              <span className="font-mono text-xs tabular-nums text-[#8A94A6]">
                {outputDims ? `${outputDims.width} × ${outputDims.height} px` : ''}
              </span>
            </div>
            <div className="flex items-center justify-center min-h-[300px] max-h-[480px] overflow-hidden rounded-lg bg-[#0B0D10] border border-white/[0.06] p-4">
              {previewUrl ? (
                <img
                  src={previewUrl}
                  alt="Compressed output preview"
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
