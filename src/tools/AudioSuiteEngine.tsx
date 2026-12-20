import { useEffect, useRef, useState } from 'react';
import type { ChangeEvent } from 'react';
import type { ToolEngineProps } from '@/src/types/tool';

type Analysis = { duration: number; sampleRate: number; channels: number; samples: number; peak: number; rms: number; waveform: Float32Array };
const panel = 'rounded-xl border border-[#292929] bg-[#141414] p-4 sm:p-5 space-y-3';
const field = 'w-full rounded-lg border border-[#292929] bg-[#0E1116] px-3 py-2 text-sm text-[#E6E9EF]';
const button = 'rounded-lg bg-[#FF0033] px-4 py-2.5 text-sm font-semibold text-[#081018] disabled:opacity-40';
const db = (v: number) => v <= 0 ? '−∞ dBFS' : `${(20 * Math.log10(v)).toFixed(2)} dBFS`;
const time = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

export default function AudioSuiteEngine({ tool }: ToolEngineProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const preset = tool.presetKey ?? '';
  const inspect = preset === 'audio-metadata-inspector';
  const waveform = preset === 'audio-waveform-visualizer';

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !analysis || !waveform) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const w = canvas.width, h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#0E1116'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#FF0033'; ctx.lineWidth = 1;
    const mid = h / 2, data = analysis.waveform;
    ctx.beginPath();
    for (let x = 0; x < w; x++) {
      const i = Math.min(data.length - 1, Math.floor(x / w * data.length));
      const y = Math.max(1, Math.abs(data[i]) * (h * 0.46));
      ctx.moveTo(x, mid - y); ctx.lineTo(x, mid + y);
    }
    ctx.stroke();
  }, [analysis, waveform]);

  const analyze = async (event: ChangeEvent<HTMLInputElement>) => {
    const next = event.target.files?.[0] ?? null;
    setFile(next); setAnalysis(null); setMessage('');
    if (!next) return;
    setBusy(true); setMessage('Decoding audio locally…');
    let context: AudioContext | null = null;
    try {
      const bytes = await next.arrayBuffer();
      context = new AudioContext();
      const buffer = await context.decodeAudioData(bytes);
      const channels = Array.from({ length: buffer.numberOfChannels }, (_, i) => buffer.getChannelData(i));
      let peak = 0, sumSquares = 0, count = 0;
      for (const channel of channels) for (let i = 0; i < channel.length; i++) {
        const value = channel[i]; const abs = Math.abs(value);
        if (abs > peak) peak = abs;
        sumSquares += value * value; count++;
      }
      const rms = count ? Math.sqrt(sumSquares / count) : 0;
      const bins = 1800, mono = new Float32Array(bins);
      for (let b = 0; b < bins; b++) {
        const start = Math.floor(b / bins * buffer.length), end = Math.max(start + 1, Math.floor((b + 1) / bins * buffer.length));
        let max = 0;
        for (const channel of channels) for (let i = start; i < Math.min(end, channel.length); i++) max = Math.max(max, Math.abs(channel[i]));
        mono[b] = max;
      }
      setAnalysis({ duration: buffer.duration, sampleRate: buffer.sampleRate, channels: buffer.numberOfChannels, samples: buffer.length, peak, rms, waveform: mono });
      setMessage('Analysis complete. The file was processed in this browser.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'This browser could not decode the selected audio file.');
    } finally {
      if (context && context.state !== 'closed') await context.close();
      setBusy(false);
    }
  };

  const exportPng = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.toBlob(blob => {
      if (!blob) { setMessage('Could not export waveform.'); return; }
      const url = URL.createObjectURL(blob), a = document.createElement('a');
      a.href = url; a.download = 'arnzo-audio-waveform.png'; a.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    }, 'image/png');
  };

  return <section className={panel}>
    <div><h2 className="text-sm font-semibold text-white">{tool.name}</h2><p className="mt-1 text-xs text-[#A3A3A3]">Local audio decoding · No upload</p></div>
    <label className="block text-xs text-[#A3A3A3]">Choose an audio or video file
      <input className={field + ' mt-2'} type="file" accept="audio/*,video/*,.mp3,.wav,.m4a,.aac,.ogg,.oga,.opus,.flac,.wma,.aiff,.aif,.alac,.amr,.ac3,.webm,.weba,.caf,.mp4,.mov,.mkv,.avi,.flv,.wmv,.m4v,.3gp,.ts,.mts,.ogv" onChange={analyze} />
    </label>
    {file && <p className="text-xs text-[#A3A3A3] break-all">{file.name} · {(file.size / 1048576).toFixed(2)} MB</p>}
    {busy && <p className="text-sm text-[#F5F5F5]">Decoding…</p>}
    {analysis && <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
      {[
        ['Duration', time(analysis.duration)],
        ['Sample rate', `${analysis.sampleRate.toLocaleString()} Hz`],
        ['Channels', String(analysis.channels)],
        ['Decoded samples', analysis.samples.toLocaleString()],
        ['Peak', db(analysis.peak)],
        ['RMS', db(analysis.rms)],
      ].filter((_, i) => !inspect || i < 4).map(([label, value]) => <div key={label} className="rounded-lg bg-[#0E1116] p-3"><p className="text-[11px] text-[#A3A3A3]">{label}</p><p className="mt-1 text-sm font-semibold text-white">{value}</p></div>)}
    </div>}
    {waveform && analysis && <><canvas ref={canvasRef} width={1200} height={260} className="w-full rounded-lg border border-white/10" /><button className={button} onClick={exportPng}>Export waveform PNG</button></>}
    {!waveform && <canvas ref={canvasRef} className="hidden" />}
    {preset === 'audio-level-analyzer' && analysis && <p className="text-xs text-[#A3A3A3]">Peak and RMS are sample-based dBFS estimates. This is not LUFS or true-peak metering.</p>}
    {message && <p role="status" className="text-xs text-[#F5F5F5]">{message}</p>}
  </section>;
}
