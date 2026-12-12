import { useEffect, useState } from 'react';
import { Download, FlipHorizontal2, FlipVertical2, RotateCcw, RotateCw } from 'lucide-react';
import { ImageDropzone } from '@/src/components/ImageDropzone';
import type { ToolEngineProps } from '@/src/types/tool';
import {
  detectBestOutputFormat,
  downloadBlob,
  FORMAT_META,
  getOutputFilename,
  loadImageFromFile,
  type ImageOutputFormat,
  type LoadedImage,
} from '@/src/utils/canvasImage';
import { formatBytes } from '@/src/utils/format';

interface EffectsState {
  grayscale: number;
  sepia: number;
  invert: number;
  blur: number;
  brightness: number;
  contrast: number;
  saturate: number;
  rotate: 0 | 90 | 180 | 270;
  flipH: boolean;
  flipV: boolean;
  cropRatio: 'none' | '16:9' | '1:1' | '4:3' | '9:16';
}

function getInitialEffects(presetKey?: string): EffectsState {
  const base: EffectsState = {
    grayscale: 0,
    sepia: 0,
    invert: 0,
    blur: 0,
    brightness: 100,
    contrast: 100,
    saturate: 100,
    rotate: 0,
    flipH: false,
    flipV: false,
    cropRatio: 'none',
  };
  switch (presetKey) {
    case 'grayscale-image-converter':
      return { ...base, grayscale: 100 };
    case 'sepia-photo-filter':
      return { ...base, sepia: 100 };
    case 'invert-image-colors':
      return { ...base, invert: 100 };
    case 'blur-image-online':
      return { ...base, blur: 6 };
    case 'image-brightness-adjuster':
      return { ...base, brightness: 120 };
    case 'image-contrast-enhancer':
      return { ...base, contrast: 125 };
    case 'image-saturation-editor':
      return { ...base, saturate: 135 };
    case 'rotate-image-90':
      return { ...base, rotate: 90 };
    case 'rotate-image-180':
      return { ...base, rotate: 180 };
    case 'flip-image-horizontal':
      return { ...base, flipH: true };
    case 'flip-image-vertical':
      return { ...base, flipV: true };
    case 'crop-image-16-9':
      return { ...base, cropRatio: '16:9' };
    case 'crop-image-1-1':
      return { ...base, cropRatio: '1:1' };
    case 'crop-image-4-3':
      return { ...base, cropRatio: '4:3' };
    case 'crop-image-9-16':
      return { ...base, cropRatio: '9:16' };
    default:
      return base;
  }
}

export default function ImageEffectsTool({ tool }: Partial<ToolEngineProps>) {
  const [source, setSource] = useState<LoadedImage | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [effects, setEffects] = useState<EffectsState>(() => getInitialEffects(tool?.presetKey));
  const [format, setFormat] = useState<ImageOutputFormat>('image/png');

  const [outputBlob, setOutputBlob] = useState<Blob | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [outputDims, setOutputDims] = useState<{ width: number; height: number } | null>(null);

  useEffect(() => {
    setEffects(getInitialEffects(tool?.presetKey));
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
    try {
      const loaded = await loadImageFromFile(file);
      setSource(loaded);
      setFormat(detectBestOutputFormat(file.type));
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
    const timer = window.setTimeout(() => {
      const img = source.image;
      let sx = 0;
      let sy = 0;
      let sw = source.width;
      let sh = source.height;

      if (effects.cropRatio !== 'none') {
        const [rw, rh] = effects.cropRatio.split(':').map(Number);
        const targetRatio = rw / rh;
        const currentRatio = sw / sh;
        if (currentRatio > targetRatio) {
          sw = Math.round(sh * targetRatio);
          sx = Math.round((source.width - sw) / 2);
        } else {
          sh = Math.round(sw / targetRatio);
          sy = Math.round((source.height - sh) / 2);
        }
      }

      const rotated90 = effects.rotate === 90 || effects.rotate === 270;
      const outW = rotated90 ? sh : sw;
      const outH = rotated90 ? sw : sh;

      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, outW);
      canvas.height = Math.max(1, outH);
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      if (format === 'image/jpeg') {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }

      ctx.filter = [
        `grayscale(${effects.grayscale}%)`,
        `sepia(${effects.sepia}%)`,
        `invert(${effects.invert}%)`,
        `blur(${effects.blur}px)`,
        `brightness(${effects.brightness}%)`,
        `contrast(${effects.contrast}%)`,
        `saturate(${effects.saturate}%)`,
      ].join(' ');

      ctx.translate(canvas.width / 2, canvas.height / 2);
      ctx.rotate((effects.rotate * Math.PI) / 180);
      ctx.scale(effects.flipH ? -1 : 1, effects.flipV ? -1 : 1);
      ctx.drawImage(img, sx, sy, sw, sh, -sw / 2, -sh / 2, sw, sh);

      canvas.toBlob(
        (blob) => {
          if (cancelled || !blob) return;
          setOutputBlob(blob);
          setPreviewUrl(URL.createObjectURL(blob));
          setOutputDims({ width: canvas.width, height: canvas.height });
        },
        format,
        format === 'image/png' ? undefined : 0.9,
      );
    }, 50);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [source, effects, format]);

  const handleDownload = () => {
    if (!source || !outputBlob) return;
    downloadBlob(outputBlob, getOutputFilename(source.file.name, 'edited', format));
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
          <div className="lg:col-span-5 rounded-xl bg-[#14181F] border border-white/[0.08] p-5 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[#94A3B8]">Transform & Crop</span>
              <button
                type="button"
                onClick={() => setEffects(getInitialEffects())}
                className="inline-flex items-center gap-1 text-xs text-[#8A94A6] hover:text-white"
              >
                <RotateCcw className="h-3 w-3" />
                Reset all
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() =>
                  setEffects((prev) => ({
                    ...prev,
                    rotate: (((prev.rotate + 90) % 360) as 0 | 90 | 180 | 270),
                  }))
                }
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-[#0E1116] px-3 py-2 text-xs text-[#E6E9EF] hover:border-white/25"
              >
                <RotateCw className="h-3.5 w-3.5" />
                Rotate ({effects.rotate}°)
              </button>
              <button
                type="button"
                onClick={() => setEffects((prev) => ({ ...prev, flipH: !prev.flipH }))}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs ${
                  effects.flipH
                    ? 'border-[#38BDF8]/60 bg-[#38BDF8]/10 text-[#38BDF8]'
                    : 'border-white/[0.08] bg-[#0E1116] text-[#E6E9EF]'
                }`}
              >
                <FlipHorizontal2 className="h-3.5 w-3.5" />
                Flip H
              </button>
              <button
                type="button"
                onClick={() => setEffects((prev) => ({ ...prev, flipV: !prev.flipV }))}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs ${
                  effects.flipV
                    ? 'border-[#38BDF8]/60 bg-[#38BDF8]/10 text-[#38BDF8]'
                    : 'border-white/[0.08] bg-[#0E1116] text-[#E6E9EF]'
                }`}
              >
                <FlipVertical2 className="h-3.5 w-3.5" />
                Flip V
              </button>
            </div>

            <div>
              <span className="block text-xs text-[#8A94A6] mb-1.5">Center crop aspect</span>
              <div className="grid grid-cols-5 gap-1">
                {(['none', '1:1', '16:9', '4:3', '9:16'] as const).map((ratio) => (
                  <button
                    key={ratio}
                    type="button"
                    onClick={() => setEffects((prev) => ({ ...prev, cropRatio: ratio }))}
                    className={`rounded-md py-1.5 text-xs font-mono border ${
                      effects.cropRatio === ratio
                        ? 'border-[#38BDF8]/60 bg-[#38BDF8]/10 text-[#F8FAFC]'
                        : 'border-white/[0.08] bg-[#0E1116] text-[#8A94A6]'
                    }`}
                  >
                    {ratio === 'none' ? 'Full' : ratio}
                  </button>
                ))}
              </div>
            </div>

            {[
              { label: 'Brightness', key: 'brightness' as const, min: 30, max: 200, unit: '%' },
              { label: 'Contrast', key: 'contrast' as const, min: 30, max: 200, unit: '%' },
              { label: 'Saturation', key: 'saturate' as const, min: 0, max: 200, unit: '%' },
              { label: 'Grayscale', key: 'grayscale' as const, min: 0, max: 100, unit: '%' },
              { label: 'Sepia', key: 'sepia' as const, min: 0, max: 100, unit: '%' },
              { label: 'Invert', key: 'invert' as const, min: 0, max: 100, unit: '%' },
              { label: 'Blur', key: 'blur' as const, min: 0, max: 20, unit: 'px' },
            ].map((slider) => (
              <div key={slider.key}>
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="text-[#94A3B8]">{slider.label}</span>
                  <span className="font-mono tabular-nums text-[#E6E9EF]">
                    {effects[slider.key]}{slider.unit}
                  </span>
                </div>
                <input
                  type="range"
                  min={slider.min}
                  max={slider.max}
                  value={effects[slider.key]}
                  onChange={(e) =>
                    setEffects((prev) => ({ ...prev, [slider.key]: Number(e.target.value) }))
                  }
                  className="w-full accent-[#38BDF8] cursor-pointer"
                />
              </div>
            ))}

            <div className="pt-3 border-t border-white/[0.08] space-y-3">
              <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-[#0E1116] border border-white/[0.06]">
                {(['image/png', 'image/jpeg', 'image/webp'] as ImageOutputFormat[]).map((fmt) => (
                  <button
                    key={fmt}
                    type="button"
                    onClick={() => setFormat(fmt)}
                    className={`py-1.5 text-xs font-medium rounded-md ${
                      format === fmt ? 'bg-[#1E2530] text-[#F8FAFC]' : 'text-[#8A94A6]'
                    }`}
                  >
                    {FORMAT_META[fmt].label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={handleDownload}
                disabled={!outputBlob}
                className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#38BDF8] px-4 py-2.5 text-xs font-semibold text-[#081018] hover:bg-[#7DD3FC] disabled:opacity-50"
              >
                <Download className="h-4 w-4" />
                Download {FORMAT_META[format].label}
                {outputBlob ? ` (${formatBytes(outputBlob.size)})` : ''}
              </button>
            </div>
          </div>

          <div className="lg:col-span-7 rounded-xl bg-[#14181F] border border-white/[0.08] p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-medium text-[#94A3B8]">Edited preview</h3>
              <span className="font-mono text-xs tabular-nums text-[#8A94A6]">
                {outputDims ? `${outputDims.width} × ${outputDims.height} px` : ''}
              </span>
            </div>
            <div className="flex items-center justify-center min-h-[320px] max-h-[500px] overflow-hidden rounded-lg bg-[#0B0D10] border border-white/[0.06] p-4">
              {previewUrl && (
                <img
                  src={previewUrl}
                  alt="Filtered image preview"
                  referrerPolicy="no-referrer"
                  className="max-h-[460px] max-w-full object-contain rounded"
                />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
