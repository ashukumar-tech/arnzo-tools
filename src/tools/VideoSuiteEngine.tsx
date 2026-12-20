import { useEffect, useMemo, useRef, useState } from 'react';
import type { ChangeEvent } from 'react';
import type { ToolEngineProps } from '@/src/types/tool';

const panel = 'rounded-xl border border-[#292929] bg-[#141414] p-4 sm:p-5 space-y-3';
const field = 'w-full rounded-lg border border-[#292929] bg-[#0E1116] px-3 py-2 text-sm text-[#E6E9EF] focus:border-[#FF0033] focus:outline-none';
const action = 'rounded-lg bg-[#FF0033] px-4 py-2.5 text-sm font-semibold text-[#081018] disabled:opacity-40';

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds)) return '—';
  const whole = Math.floor(seconds);
  const h = Math.floor(whole / 3600);
  const m = Math.floor((whole % 3600) / 60);
  const s = whole % 60;
  return h ? `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}` : `${m}:${String(s).padStart(2, '0')}`;
}

export default function VideoSuiteEngine({ tool }: ToolEngineProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [sourceUrl, setSourceUrl] = useState('');
  const [duration, setDuration] = useState(0);
  const [width, setWidth] = useState(0);
  const [height, setHeight] = useState(0);
  const [timestamp, setTimestamp] = useState('0');
  const [status, setStatus] = useState('');
  const [ratio, setRatio] = useState('16:9');
  const [dimension, setDimension] = useState('1920');
  const [dimensionMode, setDimensionMode] = useState<'width' | 'height'>('width');

  useEffect(() => {
    if (!file) { setSourceUrl(''); return; }
    const url = URL.createObjectURL(file);
    setSourceUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const isFrameTool = tool.presetKey === 'video-frame-extractor';
  const isDimensionTool = tool.presetKey === 'video-dimension-calculator';
  const aspectRatio = width && height ? (width / height) : 0;
  const ratioParts = ratio.split(':').map(Number);
  const calculated = useMemo(() => {
    const n = Math.max(1, Number(dimension) || 1);
    const [rw, rh] = ratioParts;
    if (!rw || !rh) return { width: 0, height: 0 };
    return dimensionMode === 'width'
      ? { width: Math.round(n), height: Math.round(n * rh / rw) }
      : { width: Math.round(n * rw / rh), height: Math.round(n) };
  }, [dimension, dimensionMode, ratio]);

  const handleFile = (event: ChangeEvent<HTMLInputElement>) => {
    const next = event.target.files?.[0] ?? null;
    setFile(next);
    setDuration(0);
    setWidth(0);
    setHeight(0);
    setStatus('');
  };

  const captureFrame = async () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas || !video.videoWidth || !video.videoHeight) return;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const context = canvas.getContext('2d');
    if (!context) { setStatus('Canvas is unavailable in this browser.'); return; }
    context.drawImage(video, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
    if (!blob) { setStatus('Could not export this frame.'); return; }
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `arnzo-video-frame-${Math.max(0, video.currentTime).toFixed(2)}s.png`;
    anchor.click();
    URL.revokeObjectURL(url);
    setStatus('PNG frame exported.');
  };

  const seekToTimestamp = () => {
    const video = videoRef.current;
    if (!video || !Number.isFinite(video.duration)) return;
    const target = Math.min(Math.max(0, Number(timestamp) || 0), Math.max(0, video.duration - 0.05));
    video.currentTime = target;
    setStatus(`Seeking to ${target.toFixed(2)} seconds…`);
  };

  return (
    <div className="space-y-4">
      <section className={panel}>
        <div>
          <h2 className="text-sm font-semibold text-white">{tool.name}</h2>
          <p className="mt-1 text-xs text-[#A3A3A3]">Local browser processing · Your video is not uploaded.</p>
        </div>
        {!isDimensionTool && (
          <>
            <label className="block text-xs font-medium text-[#A3A3A3]">Choose a video file (MP4, MOV, MKV, WebM, AVI, FLV, WMV, M4V, 3GP, TS, OGV)</label>
            <input className={field} type="file" accept="video/*,.mp4,.mov,.mkv,.webm,.avi,.flv,.wmv,.m4v,.3gp,.3g2,.ts,.mts,.m2ts,.ogv,.mpg,.mpeg,.vob" onChange={handleFile} />
            {file && <p className="text-xs text-[#A3A3A3] break-all">{file.name} · {(file.size / 1024 / 1024).toFixed(2)} MB</p>}
            {sourceUrl && (
              <video
                ref={videoRef}
                src={sourceUrl}
                controls
                playsInline
                preload="metadata"
                className="max-h-[420px] w-full rounded-lg bg-black"
                onLoadedMetadata={(event) => {
                  const v = event.currentTarget;
                  setDuration(v.duration);
                  setWidth(v.videoWidth);
                  setHeight(v.videoHeight);
                }}
                onSeeked={() => setStatus('Frame ready for preview/export.')}
                onError={() => setStatus('This browser could not decode the selected video format.')}
              />
            )}
          </>
        )}
        {!isDimensionTool && file && duration > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              ['Duration', formatTime(duration)],
              ['Resolution', `${width} × ${height}`],
              ['Aspect ratio', aspectRatio.toFixed(3)],
              ['File size', `${(file.size / 1024 / 1024).toFixed(2)} MB`],
            ].map(([label, value]) => (
              <div key={label} className="rounded-lg bg-[#0E1116] p-3">
                <p className="text-[11px] text-[#A3A3A3]">{label}</p>
                <p className="mt-1 text-sm font-semibold text-white">{value}</p>
              </div>
            ))}
          </div>
        )}
        {isFrameTool && sourceUrl && (
          <div className="flex flex-wrap items-end gap-2">
            <label className="min-w-40 flex-1 text-xs text-[#A3A3A3]">Timestamp (seconds)
              <input className={field + ' mt-1'} type="number" min="0" max={duration || undefined} step="0.01" value={timestamp} onChange={(e) => setTimestamp(e.target.value)} />
            </label>
            <button className={action} onClick={seekToTimestamp}>Seek to frame</button>
            <button className={action} onClick={captureFrame} disabled={!width || !height}>Export PNG</button>
          </div>
        )}
        <canvas ref={canvasRef} className="hidden" />
        {status && <p role="status" className="text-xs text-[#F5F5F5]">{status}</p>}
      </section>

      {isDimensionTool && (
        <section className={panel}>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="text-xs text-[#A3A3A3]">Aspect ratio
              <select className={field + ' mt-1'} value={ratio} onChange={(e) => setRatio(e.target.value)}>
                <option value="16:9">16:9 · Landscape</option>
                <option value="9:16">9:16 · Portrait</option>
                <option value="1:1">1:1 · Square</option>
                <option value="4:3">4:3 · Classic</option>
                <option value="3:2">3:2 · Photo</option>
                <option value="21:9">21:9 · Ultrawide</option>
              </select>
            </label>
            <label className="text-xs text-[#A3A3A3]">Calculate from
              <select className={field + ' mt-1'} value={dimensionMode} onChange={(e) => setDimensionMode(e.target.value as 'width' | 'height')}>
                <option value="width">Width</option><option value="height">Height</option>
              </select>
            </label>
            <label className="text-xs text-[#A3A3A3] sm:col-span-2">Pixels
              <input className={field + ' mt-1'} type="number" min="1" max="16384" value={dimension} onChange={(e) => setDimension(e.target.value)} />
            </label>
          </div>
          <div className="rounded-lg bg-[#0E1116] p-4">
            <p className="text-xs text-[#A3A3A3]">Calculated dimensions</p>
            <p className="mt-1 font-mono text-2xl font-semibold text-white">{calculated.width} × {calculated.height} px</p>
            <p className="mt-1 text-xs text-[#A3A3A3]">Ratio {ratio} · No video file is created or modified.</p>
          </div>
        </section>
      )}
    </div>
  );
}
