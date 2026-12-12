export type ImageOutputFormat = 'image/webp' | 'image/avif' | 'image/jpeg' | 'image/png';

export interface LoadedImage {
  file: File;
  objectUrl: string;
  width: number;
  height: number;
  image: HTMLImageElement;
}

export const FORMAT_META: Record<
  ImageOutputFormat,
  { label: string; ext: string; supportsQuality: boolean; supportsAlpha: boolean }
> = {
  'image/webp': { label: 'WebP', ext: 'webp', supportsQuality: true, supportsAlpha: true },
  'image/avif': { label: 'AVIF', ext: 'avif', supportsQuality: true, supportsAlpha: true },
  'image/jpeg': { label: 'JPEG', ext: 'jpg', supportsQuality: true, supportsAlpha: false },
  'image/png': { label: 'PNG', ext: 'png', supportsQuality: false, supportsAlpha: true },
};

export function loadImageFromFile(file: File): Promise<LoadedImage> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('Please select a valid image file (PNG, JPEG, WebP, GIF, or SVG).'));
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    const img = new Image();

    img.onload = () => {
      resolve({
        file,
        objectUrl,
        width: img.naturalWidth || img.width,
        height: img.naturalHeight || img.height,
        image: img,
      });
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Unable to decode this image in the browser.'));
    };

    img.src = objectUrl;
  });
}

export interface RenderCanvasOptions {
  image: HTMLImageElement;
  width: number;
  height: number;
  format: ImageOutputFormat;
  quality?: number;
  backgroundFill?: string;
  smoothing?: ImageSmoothingQuality;
}

export function renderImageToBlob(options: RenderCanvasOptions): Promise<Blob> {
  const {
    image,
    width,
    height,
    format,
    quality = 0.82,
    backgroundFill = '#ffffff',
    smoothing = 'high',
  } = options;

  return new Promise((resolve, reject) => {
    const targetWidth = Math.max(1, Math.round(width));
    const targetHeight = Math.max(1, Math.round(height));

    const canvas = document.createElement('canvas');
    canvas.width = targetWidth;
    canvas.height = targetHeight;

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      reject(new Error('HTML5 Canvas 2D context is unavailable in this browser.'));
      return;
    }

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = smoothing;

    if (!FORMAT_META[format].supportsAlpha) {
      ctx.fillStyle = backgroundFill;
      ctx.fillRect(0, 0, targetWidth, targetHeight);
    }

    ctx.drawImage(image, 0, 0, targetWidth, targetHeight);

    const normalizedQuality = FORMAT_META[format].supportsQuality
      ? Math.min(1, Math.max(0.05, quality))
      : undefined;

    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error('Canvas export failed for the selected format.'));
          return;
        }
        if (blob.type !== format) {
          reject(new Error(`${FORMAT_META[format].label} encoding is not supported by this browser. Try a current version of Chrome, Edge, or Firefox, or choose WebP.`));
          return;
        }
        resolve(blob);
      },
      format,
      normalizedQuality,
    );
  });
}

export function getOutputFilename(originalName: string, suffix: string, format: ImageOutputFormat): string {
  const dotIndex = originalName.lastIndexOf('.');
  const baseName = dotIndex > 0 ? originalName.slice(0, dotIndex) : originalName;
  const cleanBase = baseName.replace(/[^a-zA-Z0-9_-]+/g, '-').replace(/^-+|-+$/g, '') || 'image';
  return `${cleanBase}-${suffix}.${FORMAT_META[format].ext}`;
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function detectBestOutputFormat(mimeType: string): ImageOutputFormat {
  if (mimeType === 'image/png') return 'image/png';
  if (mimeType === 'image/webp') return 'image/webp';
  return 'image/jpeg';
}
