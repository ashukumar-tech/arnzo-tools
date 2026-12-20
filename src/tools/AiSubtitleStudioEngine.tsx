import { useEffect, useMemo, useRef, useState } from 'react';
import type { ChangeEvent, PointerEvent } from 'react';
import type { ToolEngineProps } from '@/src/types/tool';

interface SubtitleSegment {
  id: string;
  start: number;
  end: number;
  speaker: string;
  text: string;
}

interface CaptionStyle {
  preset: 'modern' | 'netflix' | 'podcast' | 'karaoke';
  fontFamily: string;
  fontSize: number;
  fontWeight: '400' | '600' | '700' | '800';
  letterSpacing: number;
  textColor: string;
  strokeColor: string;
  strokeWidth: number;
  shadowBlur: number;
  bgEnabled: boolean;
  bgColor: string;
  position: 'bottom' | 'center' | 'top' | 'safe-zone' | 'custom';
  yPct: number;
  maxCharsPerLine: number;
  maxLines: number;
  karaoke: boolean;
  highlightColor: string;
}

type StageId = 'idle' | 'download' | 'extract' | 'transcribe' | 'burn';

const MODELS = [
  { id: 'Xenova/whisper-tiny.en', label: 'Whisper Tiny (English, ~40 MB — Fast)', slowWarning: false },
  { id: 'Xenova/whisper-tiny', label: 'Whisper Tiny (Multilingual HI/EN, ~45 MB — Fast)', slowWarning: false },
  { id: 'Xenova/whisper-base.en', label: 'Whisper Base (English, ~75 MB — Slower in browser)', slowWarning: true },
] as const;

const FONT_OPTIONS = ['Inter', 'Montserrat', 'Roboto', 'Poppins', 'Space Grotesk', 'system-ui'] as const;

const PANEL = 'rounded-xl border border-[#292929] bg-[#141414] p-4 sm:p-5 space-y-4';
const FIELD = 'w-full rounded-lg border border-[#292929] bg-[#0E1116] px-3 py-2 text-xs text-[#E6E9EF]';
const BTN_PRIMARY =
  'rounded-lg bg-[#FF0033] hover:bg-[#B80024] px-3.5 py-2 text-xs font-semibold text-white disabled:opacity-40 transition-colors';
const BTN_SECONDARY =
  'rounded-lg border border-[#292929] bg-[#0E1116] hover:border-white/25 px-3 py-2 text-xs font-medium text-[#E6E9EF] disabled:opacity-40 transition-colors';

function fmtSrt(sec: number): string {
  const ms = Math.max(0, Math.round(sec * 1000));
  const h = Math.floor(ms / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  const s = Math.floor((ms % 60000) / 1000);
  const r = ms % 1000;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')},${String(r).padStart(3, '0')}`;
}

function fmtVtt(sec: number): string {
  return fmtSrt(sec).replace(',', '.');
}

function fmtAss(sec: number): string {
  const cs = Math.max(0, Math.round(sec * 100));
  const h = Math.floor(cs / 360000);
  const m = Math.floor((cs % 360000) / 6000);
  const s = Math.floor((cs % 6000) / 100);
  const c = cs % 100;
  return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}.${String(c).padStart(2, '0')}`;
}

function hexToAssBgr(hex: string): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return '&H00FFFFFF';
  return `&H00${clean.slice(4, 6)}${clean.slice(2, 4)}${clean.slice(0, 2)}`.toUpperCase();
}

function parseTsToSec(ts: string): number {
  const m = ts.trim().match(/^(?:(\d{1,2}):)?(\d{2}):(\d{2})[,.](\d{3})$/);
  if (!m) return 0;
  return Number(m[1] || 0) * 3600 + Number(m[2]) * 60 + Number(m[3]) + Number(m[4]) / 1000;
}

function parseSrtOrVtt(raw: string): SubtitleSegment[] {
  const blocks = raw.replace(/\r/g, '').replace(/^WEBVTT[^\n]*\n+/i, '').trim().split(/\n{2,}/);
  const out: SubtitleSegment[] = [];
  for (const blk of blocks) {
    const lines = blk.split('\n').map((l) => l.trim()).filter(Boolean);
    const tsIdx = lines.findIndex((l) => l.includes('-->'));
    if (tsIdx === -1) continue;
    const [a, b] = lines[tsIdx].split('-->').map((s) => s.trim().split(' ')[0]);
    const text = lines.slice(tsIdx + 1).join(' ').trim();
    if (!text) continue;
    const start = parseTsToSec(a);
    out.push({
      id: `seg-${out.length + 1}-${Date.now()}`,
      start,
      end: Math.max(start + 0.2, parseTsToSec(b)),
      speaker: '',
      text,
    });
  }
  return out;
}

function wrapCaptionLines(text: string, maxChars: number, maxLines: number): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let cur = '';
  for (const w of words) {
    const next = cur ? `${cur} ${w}` : w;
    if (next.length > maxChars && cur) {
      lines.push(cur);
      cur = w;
      if (lines.length >= maxLines) break;
    } else {
      cur = next;
    }
  }
  if (cur && lines.length < maxLines) lines.push(cur);
  return lines;
}

function downloadText(content: string, filename: string, mime = 'text/plain;charset=utf-8') {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1200);
}

async function decodeMediaTo16kMono(file: File): Promise<Float32Array> {
  const bytes = await file.arrayBuffer();
  const ctx = new AudioContext();
  try {
    const decoded = await ctx.decodeAudioData(bytes);
    const targetSr = 16000;
    const length = Math.max(1, Math.ceil(decoded.duration * targetSr));
    const offline = new OfflineAudioContext(1, length, targetSr);
    const src = offline.createBufferSource();
    src.buffer = decoded;
    src.connect(offline.destination);
    src.start(0);
    const resampled = await offline.startRendering();
    return resampled.getChannelData(0);
  } finally {
    if (ctx.state !== 'closed') await ctx.close();
  }
}

async function createSampleClipBlob(): Promise<Blob> {
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 360;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D unavailable.');

  const stream = canvas.captureStream(30);
  const actx = new AudioContext();
  const dest = actx.createMediaStreamDestination();
  const osc = actx.createOscillator();
  const gain = actx.createGain();
  osc.frequency.value = 330;
  gain.gain.value = 0.04;
  osc.connect(gain).connect(dest);
  dest.stream.getAudioTracks().forEach((t) => stream.addTrack(t));

  const mime = MediaRecorder.isTypeSupported('video/webm') ? 'video/webm' : 'video/mp4';
  const rec = new MediaRecorder(stream, { mimeType: mime });
  const chunks: BlobPart[] = [];
  rec.ondataavailable = (e) => { if (e.data.size > 0) chunks.push(e.data); };

  const done = new Promise<Blob>((resolve) => {
    rec.onstop = () => resolve(new Blob(chunks, { type: mime }));
  });

  osc.start();
  rec.start();

  const startMs = performance.now();
  await new Promise<void>((resolve) => {
    const draw = () => {
      const elapsed = (performance.now() - startMs) / 1000;
      const grad = ctx.createLinearGradient(0, 0, 640, 360);
      grad.addColorStop(0, '#0B0D10');
      grad.addColorStop(1, '#1E1118');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 640, 360);
      ctx.fillStyle = '#FF0033';
      ctx.fillRect(40 + ((elapsed * 90) % 520), 64, 40, 6);
      ctx.fillStyle = '#F8FAFC';
      ctx.font = '700 22px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('ARNZO Sample Studio Clip', 320, 165);
      ctx.fillStyle = '#94A3B8';
      ctx.font = '500 14px monospace';
      ctx.fillText(`00:0${Math.min(5, Math.floor(elapsed))} / 00:05`, 320, 195);
      if (elapsed < 4.5) requestAnimationFrame(draw);
      else resolve();
    };
    requestAnimationFrame(draw);
  });

  rec.stop();
  osc.stop();
  await actx.close();
  return done;
}

export default function AiSubtitleStudioEngine({ tool }: ToolEngineProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const cancelRef = useRef(false);
  const draggingRef = useRef(false);

  const [mediaFile, setMediaFile] = useState<File | null>(null);
  const [mediaUrl, setMediaUrl] = useState('');
  const [isVideo, setIsVideo] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);

  // Model & Cache
  const [modelId, setModelId] = useState<string>(MODELS[0].id);
  const [cacheStatus, setCacheStatus] = useState<'Checking...' | 'Cached' | 'Not Downloaded'>('Checking...');
  const [stage, setStage] = useState<StageId>('idle');
  const [progressPct, setProgressPct] = useState<number>(0);
  const [stageLabel, setStageLabel] = useState('');
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('');
  const [cdnFailed, setCdnFailed] = useState(false);
  const [audioTrackStatus, setAudioTrackStatus] = useState<string>('');

  // Guides & Manual SRT/VTT fallback
  const [safeGuide, setSafeGuide] = useState<'none' | '9:16' | '16:9'>('9:16');
  const [manualText, setManualText] = useState('');
  const [showManual, setShowManual] = useState(false);

  // Segments & Search
  const [segments, setSegments] = useState<SubtitleSegment[]>([
    { id: 'seg-1', start: 0.2, end: 2.3, speaker: 'Speaker 1', text: 'Welcome to ARNZO AI Subtitle Studio.' },
    { id: 'seg-2', start: 2.4, end: 4.5, speaker: 'Speaker 1', text: 'Drag captions, toggle karaoke, and export locally.' },
  ]);
  const [findText, setFindText] = useState('');
  const [replaceText, setReplaceText] = useState('');

  // Styling
  const [style, setStyle] = useState<CaptionStyle>({
    preset: 'modern',
    fontFamily: 'Inter',
    fontSize: 30,
    fontWeight: '700',
    letterSpacing: 0,
    textColor: '#FFFFFF',
    strokeColor: '#000000',
    strokeWidth: 3,
    shadowBlur: 6,
    bgEnabled: true,
    bgColor: 'rgba(11, 13, 16, 0.78)',
    position: 'bottom',
    yPct: 86,
    maxCharsPerLine: 38,
    maxLines: 2,
    karaoke: true,
    highlightColor: '#FF0033',
  });

  const selectedModel = MODELS.find((m) => m.id === modelId) ?? MODELS[0];

  const refreshCacheStatus = async (targetModel = modelId) => {
    if (typeof window === 'undefined' || !('caches' in window)) {
      setCacheStatus('Not Downloaded');
      return;
    }
    try {
      const cache = await caches.open('transformers-cache');
      const keys = await cache.keys();
      const short = targetModel.split('/')[1] || targetModel;
      setCacheStatus(keys.some((req) => req.url.includes(short)) ? 'Cached' : 'Not Downloaded');
    } catch {
      setCacheStatus('Not Downloaded');
    }
  };

  useEffect(() => {
    void refreshCacheStatus(modelId);
  }, [modelId]);

  useEffect(() => {
    if (style.fontFamily === 'system-ui') return;
    const id = `arnzo-gfont-${style.fontFamily.replace(/\s+/g, '-')}`;
    if (document.getElementById(id)) return;
    const link = document.createElement('link');
    link.id = id;
    link.rel = 'stylesheet';
    link.href = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(style.fontFamily)}:wght@400;600;700;800&display=swap`;
    document.head.appendChild(link);
  }, [style.fontFamily]);

  const clearModelCache = async () => {
    if ('caches' in window) await caches.delete('transformers-cache');
    setCacheStatus('Not Downloaded');
    setCdnFailed(false);
    setStatus('Cleared local Whisper model cache.');
  };

  const setPositionSnap = (pos: CaptionStyle['position']) => {
    const yMap: Record<CaptionStyle['position'], number> = {
      top: 14,
      center: 50,
      'safe-zone': 76,
      bottom: 86,
      custom: style.yPct,
    };
    setStyle((s) => ({ ...s, position: pos, yPct: yMap[pos] }));
  };

  const applyPreset = (preset: CaptionStyle['preset']) => {
    if (preset === 'modern') {
      setStyle((s) => ({ ...s, preset, fontFamily: 'Inter', fontSize: 30, fontWeight: '700', textColor: '#FFFFFF', bgEnabled: true, bgColor: 'rgba(11,13,16,0.78)', karaoke: true, highlightColor: '#FF0033' }));
    } else if (preset === 'netflix') {
      setStyle((s) => ({ ...s, preset, fontFamily: 'Roboto', fontSize: 28, fontWeight: '600', textColor: '#FFFFFF', bgEnabled: false, strokeWidth: 3, karaoke: false }));
    } else if (preset === 'podcast') {
      setStyle((s) => ({ ...s, preset, fontFamily: 'Montserrat', fontSize: 34, fontWeight: '800', textColor: '#FDE047', bgEnabled: true, bgColor: 'rgba(0,0,0,0.85)', karaoke: true, highlightColor: '#38BDF8' }));
    } else {
      setStyle((s) => ({ ...s, preset, fontFamily: 'Poppins', fontSize: 36, fontWeight: '800', textColor: '#FFFFFF', bgEnabled: false, strokeWidth: 4, karaoke: true, highlightColor: '#22C55E' }));
    }
  };

  const onMediaUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (mediaUrl) URL.revokeObjectURL(mediaUrl);
    setMediaFile(f);
    setMediaUrl(URL.createObjectURL(f));
    setIsVideo(f.type.startsWith('video/') || /\.(mp4|mov|mkv|webm|avi|m4v|ogv)$/i.test(f.name));
    setStatus(`Loaded ${f.name} (${(f.size / 1048576).toFixed(2)} MB) locally.`);
  };

  const loadSampleClip = async () => {
    if (typeof MediaRecorder === 'undefined' || !('captureStream' in HTMLCanvasElement.prototype)) {
      setStatus('Sample clip generator requires MediaRecorder + Canvas captureStream. Upload a local file or use Manual SRT/VTT.');
      return;
    }
    setBusy(true);
    setStatus('Creating 4.5s local sample clip in browser memory...');
    try {
      const blob = await createSampleClipBlob();
      const file = new File([blob], 'arnzo-sample-clip.webm', { type: blob.type });
      if (mediaUrl) URL.revokeObjectURL(mediaUrl);
      setMediaFile(file);
      setMediaUrl(URL.createObjectURL(file));
      setIsVideo(true);
      setSegments([
        { id: 'demo-1', start: 0.1, end: 2.2, speaker: 'Host', text: 'Welcome to ARNZO AI Subtitle Studio.' },
        { id: 'demo-2', start: 2.3, end: 4.5, speaker: 'Host', text: 'Drag captions, test safe zones, and export burned-in video.' },
      ]);
      setStatus('Sample clip ready. Play preview, drag caption position, or click Export Burned-In Video.');
    } catch (e) {
      setStatus(e instanceof Error ? e.message : 'Could not create sample clip.');
    } finally {
      setBusy(false);
    }
  };

  const handleCancel = () => {
    cancelRef.current = true;
    if (videoRef.current && stage === 'burn') {
      videoRef.current.pause();
    }
    setBusy(false);
    setStage('idle');
    setStatus('Operation cancelled.');
  };

  const runLocalWhisper = async () => {
    if (!mediaFile) {
      setStatus('Upload a video/audio file or click Try Sample Clip first.');
      return;
    }
    cancelRef.current = false;
    setCdnFailed(false);
    setBusy(true);
    setStage('extract');
    setProgressPct(10);
    setStageLabel('Extracting & resampling audio to 16 kHz mono...');
    try {
      const audio16k = await decodeMediaTo16kMono(mediaFile);
      if (cancelRef.current) return;

      setStage('download');
      setProgressPct(0);
      setStageLabel(`Loading ${modelId}...`);
      const { pipeline, env } = await import('@huggingface/transformers');
      env.allowLocalModels = false;
      env.useBrowserCache = true;
      if (env.backends?.onnx?.wasm) {
        env.backends.onnx.wasm.wasmPaths = 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3/dist/';
        env.backends.onnx.wasm.numThreads = 1;
      }

      const transcriber = await pipeline('automatic-speech-recognition', modelId, {
        dtype: 'q8',
        device: 'wasm',
        progress_callback: (info: { status?: string; file?: string; progress?: number }) => {
          if (cancelRef.current) return;
          if (typeof info.progress === 'number') setProgressPct(Math.round(info.progress));
          if (info.file) setStageLabel(`${info.status ?? 'Downloading'}: ${info.file}`);
        },
      });
      if (cancelRef.current) return;

      setStage('transcribe');
      setProgressPct(50);
      setStageLabel('Transcribing speech on-device (WASM)...');
      const result = (await transcriber(audio16k, {
        chunk_length_s: 30,
        stride_length_s: 5,
        return_timestamps: true,
      })) as { text?: string; chunks?: Array<{ timestamp: [number, number | null]; text: string }> };

      if (cancelRef.current) return;
      const chunks = result.chunks ?? [];
      if (chunks.length > 0) {
        setSegments(
          chunks.map((c, idx) => ({
            id: `wh-${idx + 1}`,
            start: Number((c.timestamp?.[0] ?? idx * 3).toFixed(2)),
            end: Number((c.timestamp?.[1] ?? (c.timestamp?.[0] ?? idx * 3) + 3).toFixed(2)),
            speaker: 'Speaker 1',
            text: c.text.trim(),
          })),
        );
        setStatus(`Transcribed ${chunks.length} subtitle segments locally.`);
      } else if (result.text) {
        setSegments([{ id: 'wh-1', start: 0, end: 5, speaker: 'Speaker 1', text: result.text.trim() }]);
        setStatus('Generated transcript locally.');
      }
      await refreshCacheStatus(modelId);
    } catch (err) {
      if (!cancelRef.current) {
        setCdnFailed(true);
        setStatus(err instanceof Error ? `${err.message}` : 'Model download or transcription failed.');
      }
    } finally {
      setBusy(false);
      setStage('idle');
    }
  };

  const handleImportSubtitleFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const parsed = parseSrtOrVtt(await f.text());
    if (parsed.length > 0) {
      setSegments(parsed);
      setStatus(`Imported ${parsed.length} segments from ${f.name}.`);
    } else {
      setStatus('No valid SRT/VTT timestamps found in file.');
    }
  };

  const handleApplyManualPaste = () => {
    const parsed = parseSrtOrVtt(manualText);
    if (parsed.length > 0) {
      setSegments(parsed);
      setShowManual(false);
      setStatus(`Loaded ${parsed.length} segments from pasted SRT/VTT.`);
    } else {
      setStatus('No valid SRT/VTT blocks found (expected 00:00:01,000 --> 00:00:04,000).');
    }
  };

  const activeSegment = useMemo(
    () => segments.find((s) => currentTime >= s.start && currentTime <= s.end) ?? null,
    [segments, currentTime],
  );

  const activeWords = useMemo(() => {
    if (!activeSegment) return [];
    const words = activeSegment.text.trim().split(/\s+/).filter(Boolean);
    const dur = Math.max(0.2, activeSegment.end - activeSegment.start);
    const progress = Math.min(1, Math.max(0, (currentTime - activeSegment.start) / dur));
    const activeIdx = Math.min(words.length - 1, Math.floor(progress * words.length));
    return words.map((w, i) => ({ word: w, active: i === activeIdx }));
  }, [activeSegment, currentTime]);

  const exportSrt = () => {
    const body = segments
      .map((s, i) => `${i + 1}\n${fmtSrt(s.start)} --> ${fmtSrt(s.end)}\n${s.speaker ? `[${s.speaker}] ` : ''}${s.text}\n`)
      .join('\n');
    downloadText(body, 'subtitles.srt');
  };

  const exportVtt = () => {
    const body = `WEBVTT\n\n` + segments
      .map((s) => `${fmtVtt(s.start)} --> ${fmtVtt(s.end)}\n${s.speaker ? `<v ${s.speaker}>` : ''}${s.text}\n`)
      .join('\n');
    downloadText(body, 'subtitles.vtt', 'text/vtt;charset=utf-8');
  };

  const exportAss = () => {
    const align = style.position === 'top' ? 8 : style.position === 'center' ? 5 : 2;
    const marginV = Math.round(((100 - style.yPct) / 100) * 1080 * 0.4);
    const header = `[Script Info]
Title: ARNZO Subtitle Studio Export
ScriptType: v4.00+
PlayResX: 1920
PlayResY: 1080

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Default,${style.fontFamily},${style.fontSize * 1.5},${hexToAssBgr(style.textColor)},${hexToAssBgr(style.highlightColor)},${hexToAssBgr(style.strokeColor)},&H80000000,${Number(style.fontWeight) >= 700 ? -1 : 0},0,0,0,100,100,${style.letterSpacing},0,${style.bgEnabled ? 3 : 1},${style.strokeWidth},${style.shadowBlur > 0 ? 1 : 0},${align},40,40,${marginV},1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
`;
    const events = segments
      .map((s) => `Dialogue: 0,${fmtAss(s.start)},${fmtAss(s.end)},Default,${s.speaker || 'Speaker'},0,0,0,,${s.text.replace(/\n/g, '\\N')}`)
      .join('\n');
    downloadText(header + events, 'subtitles.ass');
  };

  const exportBurnedVideo = async () => {
    const video = videoRef.current;
    if (!video || !mediaUrl || !isVideo) {
      setStatus('Upload a video file or click Try Sample Clip first.');
      return;
    }
    if (!('captureStream' in HTMLCanvasElement.prototype) || typeof MediaRecorder === 'undefined') {
      setStatus('Canvas captureStream / MediaRecorder unsupported in this browser. Download .SRT, .VTT, or .ASS above.');
      return;
    }

    cancelRef.current = false;
    setBusy(true);
    setStage('burn');
    setProgressPct(0);
    setStageLabel('Burning styled captions onto video frames...');

    try {
      const w = video.videoWidth || 1280;
      const h = video.videoHeight || 720;
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas 2D context unavailable.');

      const stream = canvas.captureStream(30);
      const vidStream = (video as unknown as { captureStream?: () => MediaStream }).captureStream?.();
      const audioTracks = vidStream?.getAudioTracks() ?? [];
      if (audioTracks.length > 0) {
        audioTracks.forEach((tr) => stream.addTrack(tr));
        setAudioTrackStatus(`Audio track muxed (${audioTracks.length} track)`);
      } else {
        setAudioTrackStatus('Video-only stream (no audio track captured by browser)');
      }

      const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9,opus')
        ? 'video/webm;codecs=vp9,opus'
        : MediaRecorder.isTypeSupported('video/webm')
        ? 'video/webm'
        : 'video/mp4';

      const chunks: BlobPart[] = [];
      const recorder = new MediaRecorder(stream, { mimeType });
      recorder.ondataavailable = (ev) => { if (ev.data.size > 0) chunks.push(ev.data); };
      const donePromise = new Promise<Blob>((resolve) => {
        recorder.onstop = () => resolve(new Blob(chunks, { type: mimeType }));
      });

      video.pause();
      video.currentTime = 0;
      await new Promise<void>((res) => { video.onseeked = () => res(); });

      recorder.start();
      await video.play();

      const drawFrame = () => {
        if (cancelRef.current) return;
        ctx.drawImage(video, 0, 0, w, h);
        const t = video.currentTime;
        const seg = segments.find((s) => t >= s.start && t <= s.end);
        if (seg) {
          const lines = wrapCaptionLines(seg.text, style.maxCharsPerLine, style.maxLines);
          const scale = w / 960;
          const fontPx = Math.round(style.fontSize * scale);
          ctx.font = `${style.fontWeight} ${fontPx}px "${style.fontFamily}", sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';

          const lineH = fontPx * 1.28;
          const totalH = lines.length * lineH;
          const baseY = (style.yPct / 100) * h - totalH / 2 + lineH / 2;

          lines.forEach((line, idx) => {
            const y = baseY + idx * lineH;
            const metrics = ctx.measureText(line);
            if (style.bgEnabled) {
              ctx.fillStyle = style.bgColor;
              const padX = 16 * scale;
              const padY = 6 * scale;
              ctx.fillRect(w / 2 - metrics.width / 2 - padX, y - fontPx / 2 - padY, metrics.width + padX * 2, fontPx + padY * 2);
            }
            if (style.strokeWidth > 0) {
              ctx.strokeStyle = style.strokeColor;
              ctx.lineWidth = style.strokeWidth * scale;
              ctx.strokeText(line, w / 2, y);
            }
            ctx.fillStyle = style.karaoke ? style.highlightColor : style.textColor;
            ctx.fillText(line, w / 2, y);
          });
        }
        setProgressPct(Math.min(99, Math.round((video.currentTime / Math.max(0.1, video.duration)) * 100)));
        if (!video.ended && !video.paused && !cancelRef.current) requestAnimationFrame(drawFrame);
      };

      requestAnimationFrame(drawFrame);
      await new Promise<void>((res) => { video.onended = () => res(); });
      recorder.stop();
      if (cancelRef.current) return;
      const outBlob = await donePromise;
      const url = URL.createObjectURL(outBlob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `arnzo-subtitled.${mimeType.includes('mp4') ? 'mp4' : 'webm'}`;
      a.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1500);
      setStatus(`Exported burned-in video (${(outBlob.size / 1048576).toFixed(2)} MB).`);
    } catch (err) {
      setStatus(err instanceof Error ? err.message : 'Burn-in export failed; download SRT/VTT/ASS instead.');
    } finally {
      setBusy(false);
      setStage('idle');
    }
  };

  const handleStagePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const rawPct = Math.round(((e.clientY - rect.top) / rect.height) * 100);
    const clamped = Math.max(10, Math.min(90, rawPct));
    const snaps: Array<{ y: number; pos: CaptionStyle['position'] }> = [
      { y: 14, pos: 'top' },
      { y: 50, pos: 'center' },
      { y: 76, pos: 'safe-zone' },
      { y: 86, pos: 'bottom' },
    ];
    const hit = snaps.find((s) => Math.abs(s.y - clamped) <= 4);
    setStyle((prev) => hit ? { ...prev, position: hit.pos, yPct: hit.y } : { ...prev, position: 'custom', yPct: clamped });
  };

  const replaceAllMatches = () => {
    if (!findText) return;
    setSegments((prev) => prev.map((s) => ({ ...s, text: s.text.split(findText).join(replaceText) })));
    setStatus(`Replaced "${findText}" across segments.`);
  };

  return (
    <div className="space-y-4">
      {/* 3-Step Instant First-Paint Workflow Header */}
      <section className={PANEL}>
        <div className="grid grid-cols-3 gap-2 text-center text-[11px]">
          <div className={`rounded-lg p-2 border ${mediaUrl ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300' : 'border-white/10 bg-[#0E1116] text-white'}`}>
            <strong>1. Upload / Sample Video</strong>
          </div>
          <div className="rounded-lg p-2 border border-white/10 bg-[#0E1116] text-white">
            <strong>2. Auto-Caption or Paste SRT</strong>
          </div>
          <div className="rounded-lg p-2 border border-white/10 bg-[#0E1116] text-white">
            <strong>3. Style &amp; Export</strong>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-white">{tool.name}</h2>
            <p className="text-xs text-[#A3A3A3]">Quantized Whisper WASM · Drag/snap live captions · SRT, VTT, ASS &amp; burned-in video.</p>
          </div>
          <span className="rounded-full border border-white/10 bg-[#0E1116] px-2.5 py-1 text-[11px] text-[#CBD5E1]">
            Model Cache: <strong>{cacheStatus}</strong>
          </span>
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          <label className="text-xs text-[#A3A3A3]">
            Upload Video or Audio (MP4, WebM, MOV, MKV, MP3, WAV, M4A)
            <input type="file" accept="video/*,audio/*,.mp4,.mov,.mkv,.webm,.avi,.mp3,.wav,.m4a,.ogg,.flac,.aac" onChange={onMediaUpload} className={FIELD + ' mt-1'} />
          </label>
          <label className="text-xs text-[#A3A3A3]">
            Local Whisper Model
            <select value={modelId} onChange={(e) => setModelId(e.target.value)} className={FIELD + ' mt-1'}>
              {MODELS.map((m) => <option key={m.id} value={m.id}>{m.label}</option>)}
            </select>
            {selectedModel.slowWarning && (
              <span className="mt-1 block text-[11px] text-amber-400">Warning: Base (~75 MB) is significantly slower on CPU WASM than Tiny.</span>
            )}
          </label>
        </div>

        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => void loadSampleClip()} disabled={busy} className={BTN_SECONDARY}>
            Try Sample Clip
          </button>
          <button type="button" onClick={() => void runLocalWhisper()} disabled={busy || !mediaFile} className={BTN_PRIMARY}>
            Generate AI Subtitles Locally
          </button>
          <label className={BTN_SECONDARY + ' cursor-pointer'}>
            Upload SRT / VTT
            <input type="file" accept=".srt,.vtt,text/vtt" onChange={(e) => void handleImportSubtitleFile(e)} className="hidden" />
          </label>
          <button type="button" onClick={() => setShowManual((v) => !v)} className={BTN_SECONDARY}>
            Paste SRT / VTT Fallback
          </button>
          <button type="button" onClick={() => void clearModelCache()} disabled={busy} className={BTN_SECONDARY}>
            Clear Model Cache
          </button>
          {busy && (
            <button type="button" onClick={handleCancel} className="rounded-lg border border-[#FF0033] px-3 py-2 text-xs font-semibold text-[#FF0033]">
              Cancel
            </button>
          )}
        </div>

        {stage !== 'idle' && (
          <div className="space-y-1.5 rounded-lg bg-[#0E1116] p-3 border border-white/10">
            <div className="flex justify-between text-[11px] text-[#CBD5E1]">
              <span>Stage: <strong className="uppercase">{stage}</strong> — {stageLabel}</span>
              <span>{progressPct}%</span>
            </div>
            <div className="h-2 w-full rounded bg-black overflow-hidden">
              <div className="h-full bg-[#FF0033] transition-all" style={{ width: `${progressPct}%` }} />
            </div>
          </div>
        )}

        {cdnFailed && (
          <div className="flex flex-wrap items-center gap-2 rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-xs text-amber-200">
            <span>Model download/cache failed. Recovery options:</span>
            <button type="button" onClick={() => void runLocalWhisper()} className={BTN_SECONDARY}>Retry Download</button>
            <button type="button" onClick={() => void clearModelCache()} className={BTN_SECONDARY}>Clear Cache</button>
            <button type="button" onClick={() => setShowManual(true)} className={BTN_PRIMARY}>Use Manual SRT/VTT</button>
          </div>
        )}

        {showManual && (
          <div className="space-y-2 rounded-lg border border-white/10 bg-[#0E1116] p-3">
            <textarea value={manualText} onChange={(e) => setManualText(e.target.value)} rows={4} placeholder="Paste SRT or WebVTT content here..." className={FIELD + ' font-mono'} />
            <button type="button" onClick={handleApplyManualPaste} className={BTN_PRIMARY}>Load Pasted Subtitles</button>
          </div>
        )}
      </section>

      {/* Studio Workspace: Stage + Controls */}
      <div className="grid gap-4 lg:grid-cols-12">
        <section className={PANEL + ' lg:col-span-7'}>
          <div className="flex items-center justify-between text-xs text-[#A3A3A3]">
            <span>Preview Stage (drag caption vertically to snap position: {style.yPct}%)</span>
            <select value={safeGuide} onChange={(e) => setSafeGuide(e.target.value as 'none' | '9:16' | '16:9')} className={FIELD + ' w-40'}>
              <option value="9:16">9:16 Safe-Zone Guide</option>
              <option value="16:9">16:9 Safe-Zone Guide</option>
              <option value="none">No Guide</option>
            </select>
          </div>

          <div
            ref={stageRef}
            onPointerMove={handleStagePointerMove}
            onPointerUp={() => { draggingRef.current = false; }}
            onPointerLeave={() => { draggingRef.current = false; }}
            className="relative aspect-video w-full overflow-hidden rounded-lg bg-black border border-white/10 flex items-center justify-center select-none"
          >
            {mediaUrl ? (
              isVideo ? (
                <video
                  ref={videoRef}
                  src={mediaUrl}
                  controls
                  playsInline
                  onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
                  className="h-full w-full object-contain"
                />
              ) : (
                <audio src={mediaUrl} controls onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)} className="w-11/12" />
              )
            ) : (
              <span className="text-xs text-[#7B8598]">Upload a video or click &ldquo;Try Sample Clip&rdquo; above</span>
            )}

            {safeGuide !== 'none' && (
              <div className={`pointer-events-none absolute inset-y-4 left-1/2 -translate-x-1/2 border border-dashed border-cyan-400/40 ${safeGuide === '9:16' ? 'w-[32%]' : 'w-[88%]'}`}>
                <span className="absolute top-1 left-1 text-[10px] text-cyan-300/70">{safeGuide} safe</span>
              </div>
            )}

            {activeSegment && (
              <div
                onPointerDown={() => { draggingRef.current = true; }}
                style={{
                  top: `${style.yPct}%`,
                  transform: 'translate(-50%, -50%)',
                  fontFamily: `"${style.fontFamily}", sans-serif`,
                  fontSize: `${Math.max(14, Math.round(style.fontSize * 0.65))}px`,
                  fontWeight: style.fontWeight,
                  letterSpacing: `${style.letterSpacing}px`,
                  textShadow: style.shadowBlur > 0 ? `0 2px ${style.shadowBlur}px rgba(0,0,0,0.9)` : 'none',
                  WebkitTextStroke: style.strokeWidth > 0 ? `${Math.max(1, style.strokeWidth * 0.4)}px ${style.strokeColor}` : undefined,
                }}
                className="cursor-ns-resize absolute left-1/2 w-[90%] text-center"
                title="Drag vertically to reposition caption"
              >
                <span className="inline-block rounded-md px-3 py-1" style={{ backgroundColor: style.bgEnabled ? style.bgColor : 'transparent', color: style.textColor }}>
                  {style.karaoke
                    ? activeWords.map((w, i) => <span key={i} style={{ color: w.active ? style.highlightColor : style.textColor }}>{w.word} </span>)
                    : wrapCaptionLines(activeSegment.text, style.maxCharsPerLine, style.maxLines).join(' ')}
                </span>
              </div>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={exportSrt} className={BTN_SECONDARY}>Download .SRT</button>
            <button type="button" onClick={exportVtt} className={BTN_SECONDARY}>Download .VTT</button>
            <button type="button" onClick={exportAss} className={BTN_SECONDARY}>Download Styled .ASS</button>
            <button type="button" onClick={() => void exportBurnedVideo()} disabled={busy || !mediaUrl || !isVideo} className={BTN_PRIMARY}>
              Export Video with Burned-In Subtitles
            </button>
          </div>
          {audioTrackStatus && <p className="text-[11px] text-[#94A3B8]">Export Audio Status: {audioTrackStatus}</p>}
          {status && <p role="status" className="text-xs text-[#CBD5E1]">{status}</p>}
        </section>

        <section className={PANEL + ' lg:col-span-5'}>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#A3A3A3]">Caption Style &amp; Typography</h3>
          <div className="flex flex-wrap gap-1.5">
            {(['modern', 'netflix', 'podcast', 'karaoke'] as const).map((p) => (
              <button key={p} type="button" onClick={() => applyPreset(p)} className={style.preset === p ? BTN_PRIMARY : BTN_SECONDARY}>
                {p.charAt(0).toUpperCase() + p.slice(1)}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <label className="text-[11px] text-[#A3A3A3]">Font
              <select value={style.fontFamily} onChange={(e) => setStyle({ ...style, fontFamily: e.target.value })} className={FIELD + ' mt-1'}>
                {FONT_OPTIONS.map((f) => <option key={f} value={f}>{f}</option>)}
              </select>
            </label>
            <label className="text-[11px] text-[#A3A3A3]">Snap Position
              <select value={style.position} onChange={(e) => setPositionSnap(e.target.value as CaptionStyle['position'])} className={FIELD + ' mt-1'}>
                <option value="bottom">Bottom (86%)</option>
                <option value="safe-zone">Safe Zone (76%)</option>
                <option value="center">Center (50%)</option>
                <option value="top">Top (14%)</option>
                <option value="custom">Custom ({style.yPct}%)</option>
              </select>
            </label>
            <label className="text-[11px] text-[#A3A3A3]">Size ({style.fontSize}px)
              <input type="range" min={16} max={64} value={style.fontSize} onChange={(e) => setStyle({ ...style, fontSize: Number(e.target.value) })} className="w-full" />
            </label>
            <label className="text-[11px] text-[#A3A3A3]">Weight
              <select value={style.fontWeight} onChange={(e) => setStyle({ ...style, fontWeight: e.target.value as CaptionStyle['fontWeight'] })} className={FIELD + ' mt-1'}>
                <option value="400">Regular (400)</option>
                <option value="600">SemiBold (600)</option>
                <option value="700">Bold (700)</option>
                <option value="800">ExtraBold (800)</option>
              </select>
            </label>
            <label className="text-[11px] text-[#A3A3A3]">Letter Spacing ({style.letterSpacing}px)
              <input type="range" min={-1} max={6} step={0.5} value={style.letterSpacing} onChange={(e) => setStyle({ ...style, letterSpacing: Number(e.target.value) })} className="w-full" />
            </label>
            <label className="text-[11px] text-[#A3A3A3]">Max Chars/Line ({style.maxCharsPerLine})
              <input type="range" min={20} max={60} value={style.maxCharsPerLine} onChange={(e) => setStyle({ ...style, maxCharsPerLine: Number(e.target.value) })} className="w-full" />
            </label>
          </div>

          <div className="flex flex-wrap gap-3 text-xs text-[#CBD5E1]">
            <label className="flex items-center gap-1.5">Text <input type="color" value={style.textColor} onChange={(e) => setStyle({ ...style, textColor: e.target.value })} /></label>
            <label className="flex items-center gap-1.5">Stroke <input type="color" value={style.strokeColor} onChange={(e) => setStyle({ ...style, strokeColor: e.target.value })} /></label>
            <label className="flex items-center gap-1.5">Highlight <input type="color" value={style.highlightColor} onChange={(e) => setStyle({ ...style, highlightColor: e.target.value })} /></label>
            <label className="flex items-center gap-1.5"><input type="checkbox" checked={style.bgEnabled} onChange={(e) => setStyle({ ...style, bgEnabled: e.target.checked })} /> Pill Bg</label>
            <label className="flex items-center gap-1.5"><input type="checkbox" checked={style.karaoke} onChange={(e) => setStyle({ ...style, karaoke: e.target.checked })} /> Karaoke</label>
          </div>
        </section>
      </div>

      {/* Segment Timeline Editor + Find/Replace */}
      <section className={PANEL}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#A3A3A3]">Subtitle Timeline &amp; Segment Editor ({segments.length})</h3>
          <div className="flex flex-wrap gap-2">
            <input value={findText} onChange={(e) => setFindText(e.target.value)} placeholder="Find..." className={FIELD + ' w-32'} />
            <input value={replaceText} onChange={(e) => setReplaceText(e.target.value)} placeholder="Replace..." className={FIELD + ' w-32'} />
            <button type="button" onClick={replaceAllMatches} className={BTN_SECONDARY}>Replace All</button>
            <button
              type="button"
              onClick={() => {
                const lastEnd = segments[segments.length - 1]?.end ?? 0;
                setSegments([...segments, { id: `seg-${Date.now()}`, start: lastEnd + 0.2, end: lastEnd + 3.2, speaker: 'Speaker 1', text: 'New caption line' }]);
              }}
              className={BTN_PRIMARY}
            >
              + Add Line
            </button>
          </div>
        </div>

        <div className="max-h-72 overflow-y-auto space-y-2 pr-1">
          {segments.map((seg, idx) => (
            <div key={seg.id} className="grid gap-2 sm:grid-cols-12 items-center rounded-lg bg-[#0E1116] p-2 border border-white/[0.06]">
              <button
                type="button"
                onClick={() => { if (videoRef.current) videoRef.current.currentTime = seg.start; setCurrentTime(seg.start); }}
                className="sm:col-span-1 text-[11px] font-mono text-[#FF0033] hover:underline text-left"
              >
                #{idx + 1}
              </button>
              <input type="number" step={0.1} value={seg.start} onChange={(e) => setSegments((p) => p.map((x) => x.id === seg.id ? { ...x, start: Number(e.target.value) } : x))} className={FIELD + ' sm:col-span-2 font-mono'} />
              <input type="number" step={0.1} value={seg.end} onChange={(e) => setSegments((p) => p.map((x) => x.id === seg.id ? { ...x, end: Number(e.target.value) } : x))} className={FIELD + ' sm:col-span-2 font-mono'} />
              <input value={seg.speaker} onChange={(e) => setSegments((p) => p.map((x) => x.id === seg.id ? { ...x, speaker: e.target.value } : x))} placeholder="Speaker" className={FIELD + ' sm:col-span-2'} />
              <input value={seg.text} onChange={(e) => setSegments((p) => p.map((x) => x.id === seg.id ? { ...x, text: e.target.value } : x))} className={FIELD + ' sm:col-span-4'} />
              <button type="button" onClick={() => setSegments((p) => p.filter((x) => x.id !== seg.id))} className="sm:col-span-1 text-xs text-[#7B8598] hover:text-[#FF0033]">Del</button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
