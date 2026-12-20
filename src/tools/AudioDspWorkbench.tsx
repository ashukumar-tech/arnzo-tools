import { useEffect, useRef, useState } from 'react';
import type { ChangeEvent } from 'react';
import type { ToolDefinition } from '@/src/types/tool';

const PANEL = 'rounded-xl border border-[#292929] bg-[#141414] p-4 sm:p-5 space-y-4';
const FIELD = 'w-full rounded-lg border border-[#292929] bg-[#0E1116] px-3 py-2 text-sm text-[#E6E9EF]';
const BTN_PRIMARY =
  'rounded-lg bg-[#FF0033] hover:bg-[#B80024] px-4 py-2 text-xs font-semibold text-white disabled:opacity-40 transition-colors';
const BTN_SECONDARY =
  'rounded-lg border border-[#292929] bg-[#0E1116] hover:border-white/25 px-3.5 py-2 text-xs font-medium text-[#E6E9EF] disabled:opacity-40 transition-colors';

export const AUDIO_DSP_TOOL_IDS = new Set<string>([
  'audio-trimmer-cutter-wav-exporter',
  'audio-silence-trimmer-auto-cropper',
  'audio-channel-splitter-mono-stereo-conv',
  'audio-speed-pitch-semitone-time-calc',
  'audio-lufs-dynamic-range-crest-calc',
  'client-side-audio-voice-changer-pitch-fx',
  'audio-bpm-key-energy-waveform-analyzer',
  'audio-reverb-delay-eq-biquad-studio',
  'audio-waveform-png-transparent-exporter',
  'audio-parametric-eq-biquad-frequency-plot',
  'audio-compressor-limiter-threshold-ratio',
  'audio-tone-frequency-generator',
  'browser-digital-metronome-polyrhythm',
  'morse-code-audio-flash-player',
  'audio-binaural-beats-isochronic-gen',
  'dtmf-touch-tone-keypad-generator',
  'chord-progression-scale-finder-synth',
  'audio-white-pink-brown-rain-soundscape',
  'audio-sine-sweep-chirp-room-response-gen',
  'audio-adsr-envelope-visualizer-synth',
]);

const SYNTH_TOOL_IDS = new Set<string>([
  'audio-tone-frequency-generator',
  'browser-digital-metronome-polyrhythm',
  'morse-code-audio-flash-player',
  'audio-binaural-beats-isochronic-gen',
  'dtmf-touch-tone-keypad-generator',
  'chord-progression-scale-finder-synth',
  'audio-white-pink-brown-rain-soundscape',
  'audio-sine-sweep-chirp-room-response-gen',
  'audio-adsr-envelope-visualizer-synth',
]);

const MORSE_MAP: Record<string, string> = {
  A: '.-', B: '-...', C: '-.-.', D: '-..', E: '.', F: '..-.', G: '--.', H: '....',
  I: '..', J: '.---', K: '-.-', L: '.-..', M: '--', N: '-.', O: '---', P: '.--.',
  Q: '--.-', R: '.-.', S: '...', T: '-', U: '..-', V: '...-', W: '.--', X: '-..-',
  Y: '-.--', Z: '--..', '0': '-----', '1': '.----', '2': '..---', '3': '...--',
  '4': '....-', '5': '.....', '6': '-....', '7': '--...', '8': '---..', '9': '----.',
};

const DTMF_FREQS: Record<string, [number, number]> = {
  '1': [697, 1209], '2': [697, 1336], '3': [697, 1477],
  '4': [770, 1209], '5': [770, 1336], '6': [770, 1477],
  '7': [852, 1209], '8': [852, 1336], '9': [852, 1477],
  '*': [941, 1209], '0': [941, 1336], '#': [941, 1477],
};

function encodeWavFromBuffer(buffer: AudioBuffer): Blob {
  const numChannels = buffer.numberOfChannels;
  const sampleRate = buffer.sampleRate;
  const length = buffer.length;
  const bytesPerSample = 2;
  const dataSize = length * numChannels * bytesPerSample;
  const arrayBuf = new ArrayBuffer(44 + dataSize);
  const view = new DataView(arrayBuf);

  const writeStr = (offset: number, s: string) => {
    for (let i = 0; i < s.length; i++) view.setUint8(offset + i, s.charCodeAt(i));
  };
  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * numChannels * bytesPerSample, true);
  view.setUint16(32, numChannels * bytesPerSample, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, dataSize, true);

  const channels = Array.from({ length: numChannels }, (_, c) => buffer.getChannelData(c));
  let offset = 44;
  for (let i = 0; i < length; i++) {
    for (let c = 0; c < numChannels; c++) {
      const sample = Math.max(-1, Math.min(1, channels[c][i]));
      view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true);
      offset += 2;
    }
  }
  return new Blob([arrayBuf], { type: 'audio/wav' });
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1200);
}

function formatSec(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = (sec % 60).toFixed(2).padStart(5, '0');
  return `${m}:${s}`;
}

export function AudioDspWorkbench({ tool }: { tool: ToolDefinition }) {
  const key = tool.presetKey || tool.id;
  const isSynth = SYNTH_TOOL_IDS.has(key);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const activeCtxRef = useRef<AudioContext | null>(null);
  const activeSourceRef = useRef<AudioBufferSourceNode | null>(null);
  const metroTimerRef = useRef<number | null>(null);

  // File-based Audio Editor state
  const [file, setFile] = useState<File | null>(null);
  const [audioBuf, setAudioBuf] = useState<AudioBuffer | null>(null);
  const [busy, setBusy] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [status, setStatus] = useState('');

  // Trim / Edit parameters
  const [startSec, setStartSec] = useState(0);
  const [endSec, setEndSec] = useState(0);
  const [fadeInSec, setFadeInSec] = useState(0);
  const [fadeOutSec, setFadeOutSec] = useState(0);
  const [gainPct, setGainPct] = useState(100);
  const [normalize, setNormalize] = useState(false);
  const [reverse, setReverse] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [silenceDb, setSilenceDb] = useState(-40);

  // EQ / FX / Compressor parameters
  const [lowDb, setLowDb] = useState(0);
  const [midDb, setMidDb] = useState(0);
  const [highDb, setHighDb] = useState(0);
  const [delayMs, setDelayMs] = useState(0);
  const [compThresh, setCompThresh] = useState(-18);
  const [compRatio, setCompRatio] = useState(4);
  const [waveColor, setWaveColor] = useState('#FF0033');

  // Synth parameters
  const [freq, setFreq] = useState(440);
  const [waveType, setWaveType] = useState<OscillatorType>('sine');
  const [bpm, setBpm] = useState(120);
  const [beatFreq, setBeatFreq] = useState(10);
  const [morseText, setMorseText] = useState('ARNZO');
  const [noiseType, setNoiseType] = useState<'white' | 'pink' | 'brown'>('pink');
  const [adsr, setAdsr] = useState({ a: 0.05, d: 0.2, s: 0.6, r: 0.4 });
  const [chordRoot, setChordRoot] = useState('C Major');

  useEffect(() => {
    return () => {
      if (metroTimerRef.current) window.clearInterval(metroTimerRef.current);
      if (activeSourceRef.current) {
        try { activeSourceRef.current.stop(); } catch { /* ignore */ }
      }
      if (activeCtxRef.current && activeCtxRef.current.state !== 'closed') {
        void activeCtxRef.current.close();
      }
    };
  }, []);

  // Draw waveform for file-based tools
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !audioBuf || isSynth) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    const transparent = key === 'audio-waveform-png-transparent-exporter';
    if (!transparent) {
      ctx.fillStyle = '#0E1116';
      ctx.fillRect(0, 0, w, h);
    }

    const dur = audioBuf.duration || 1;
    const selStartX = Math.floor((startSec / dur) * w);
    const selEndX = Math.ceil((endSec / dur) * w);

    if (!transparent) {
      ctx.fillStyle = 'rgba(255, 0, 51, 0.14)';
      ctx.fillRect(selStartX, 0, Math.max(2, selEndX - selStartX), h);
    }

    const ch0 = audioBuf.getChannelData(0);
    const step = Math.max(1, Math.floor(ch0.length / w));
    const mid = h / 2;

    if (transparent) {
      ctx.fillStyle = waveColor;
      const barW = 4;
      const gap = 2;
      for (let x = 0; x < w; x += barW + gap) {
        const idx = Math.floor((x / w) * ch0.length);
        let peak = 0;
        for (let j = 0; j < step && idx + j < ch0.length; j++) {
          const a = Math.abs(ch0[idx + j]);
          if (a > peak) peak = a;
        }
        const barH = Math.max(4, peak * h * 0.85);
        ctx.fillRect(x, mid - barH / 2, barW, barH);
      }
    } else {
      ctx.strokeStyle = '#FF0033';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = 0; x < w; x++) {
        const idx = Math.floor((x / w) * ch0.length);
        let peak = 0;
        for (let j = 0; j < step && idx + j < ch0.length; j++) {
          const a = Math.abs(ch0[idx + j]);
          if (a > peak) peak = a;
        }
        const y = Math.max(1, peak * h * 0.45);
        ctx.moveTo(x, mid - y);
        ctx.lineTo(x, mid + y);
      }
      ctx.stroke();
    }
  }, [audioBuf, startSec, endSec, isSynth, key, waveColor]);

  const stopPlayback = () => {
    if (metroTimerRef.current) {
      window.clearInterval(metroTimerRef.current);
      metroTimerRef.current = null;
    }
    if (activeSourceRef.current) {
      try { activeSourceRef.current.stop(); } catch { /* ignore */ }
      activeSourceRef.current = null;
    }
    setPlaying(false);
  };

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const next = e.target.files?.[0] ?? null;
    stopPlayback();
    setFile(next);
    setAudioBuf(null);
    setStatus('');
    if (!next) return;

    setBusy(true);
    setStatus('Decoding audio locally in browser memory...');
    const ctx = new AudioContext();
    try {
      const bytes = await next.arrayBuffer();
      const decoded = await ctx.decodeAudioData(bytes);
      setAudioBuf(decoded);
      setStartSec(0);
      setEndSec(Number(decoded.duration.toFixed(2)));
      setStatus(`Loaded ${next.name} (${decoded.duration.toFixed(2)}s, ${decoded.sampleRate} Hz, ${decoded.numberOfChannels} ch).`);
    } catch (err) {
      setStatus(err instanceof Error ? err.message : 'Unable to decode this audio format in this browser.');
    } finally {
      if (ctx.state !== 'closed') await ctx.close();
      setBusy(false);
    }
  };

  const autoTrimSilence = () => {
    if (!audioBuf) return;
    const thresh = Math.pow(10, silenceDb / 20);
    const ch = audioBuf.getChannelData(0);
    let first = 0;
    let last = ch.length - 1;
    while (first < ch.length && Math.abs(ch[first]) < thresh) first++;
    while (last > first && Math.abs(ch[last]) < thresh) last--;
    const s = Number((first / audioBuf.sampleRate).toFixed(2));
    const e = Number((last / audioBuf.sampleRate).toFixed(2));
    setStartSec(s);
    setEndSec(Math.max(s + 0.05, e));
    setStatus(`Auto-detected active audio between ${s}s and ${e}s (threshold ${silenceDb} dBFS).`);
  };

  const renderProcessedBuffer = async (customStart?: number, customEnd?: number): Promise<AudioBuffer | null> => {
    if (!audioBuf) return null;
    const sr = audioBuf.sampleRate;
    const sSec = Math.max(0, customStart ?? startSec);
    const eSec = Math.min(audioBuf.duration, customEnd ?? endSec);
    const sSample = Math.floor(sSec * sr);
    const eSample = Math.max(sSample + 1, Math.floor(eSec * sr));
    const sliceLen = eSample - sSample;

    const rate = key === 'audio-speed-pitch-semitone-time-calc' || key === 'client-side-audio-voice-changer-pitch-fx'
      ? playbackRate
      : 1;
    const outLen = Math.max(1, Math.floor(sliceLen / rate));

    const offline = new OfflineAudioContext(audioBuf.numberOfChannels, outLen, sr);
    const sliced = offline.createBuffer(audioBuf.numberOfChannels, sliceLen, sr);

    let peak = 0;
    for (let c = 0; c < audioBuf.numberOfChannels; c++) {
      const src = audioBuf.getChannelData(c);
      const dst = sliced.getChannelData(c);
      for (let i = 0; i < sliceLen; i++) {
        const idx = reverse ? eSample - 1 - i : sSample + i;
        let v = src[idx] ?? 0;
        const t = i / sr;
        if (fadeInSec > 0 && t < fadeInSec) v *= t / fadeInSec;
        const rem = (sliceLen - i) / sr;
        if (fadeOutSec > 0 && rem < fadeOutSec) v *= rem / fadeOutSec;
        v *= gainPct / 100;
        if (Math.abs(v) > peak) peak = Math.abs(v);
        dst[i] = v;
      }
    }

    if (normalize && peak > 0) {
      const normFactor = 0.98 / peak;
      for (let c = 0; c < sliced.numberOfChannels; c++) {
        const dst = sliced.getChannelData(c);
        for (let i = 0; i < dst.length; i++) dst[i] *= normFactor;
      }
    }

    const srcNode = offline.createBufferSource();
    srcNode.buffer = sliced;
    srcNode.playbackRate.value = rate;

    let head: AudioNode = srcNode;

    if (lowDb !== 0 || midDb !== 0 || highDb !== 0) {
      const low = offline.createBiquadFilter();
      low.type = 'lowshelf';
      low.frequency.value = 120;
      low.gain.value = lowDb;

      const mid = offline.createBiquadFilter();
      mid.type = 'peaking';
      mid.frequency.value = 1000;
      mid.gain.value = midDb;

      const high = offline.createBiquadFilter();
      high.type = 'highshelf';
      high.frequency.value = 6000;
      high.gain.value = highDb;

      head.connect(low);
      low.connect(mid);
      mid.connect(high);
      head = high;
    }

    if (key === 'audio-compressor-limiter-threshold-ratio') {
      const comp = offline.createDynamicsCompressor();
      comp.threshold.value = compThresh;
      comp.ratio.value = compRatio;
      head.connect(comp);
      head = comp;
    }

    if (delayMs > 0) {
      const delay = offline.createDelay(2.0);
      delay.delayTime.value = delayMs / 1000;
      const wet = offline.createGain();
      wet.gain.value = 0.35;
      head.connect(delay);
      delay.connect(wet);
      wet.connect(offline.destination);
    }

    head.connect(offline.destination);
    srcNode.start(0);
    return offline.startRendering();
  };

  const handlePlaySelection = async () => {
    if (playing) {
      stopPlayback();
      return;
    }
    if (!audioBuf) return;
    setBusy(true);
    try {
      const rendered = await renderProcessedBuffer();
      if (!rendered) return;
      const ctx = activeCtxRef.current && activeCtxRef.current.state !== 'closed'
        ? activeCtxRef.current
        : new AudioContext();
      activeCtxRef.current = ctx;
      if (ctx.state === 'suspended') await ctx.resume();
      const src = ctx.createBufferSource();
      src.buffer = rendered;
      src.connect(ctx.destination);
      src.onended = () => setPlaying(false);
      activeSourceRef.current = src;
      src.start(0);
      setPlaying(true);
    } finally {
      setBusy(false);
    }
  };

  const handleExportWav = async () => {
    if (!audioBuf) return;
    setBusy(true);
    setStatus('Rendering processed WAV in browser memory...');
    try {
      const rendered = await renderProcessedBuffer();
      if (!rendered) return;
      const blob = encodeWavFromBuffer(rendered);
      const base = (file?.name || 'arnzo-audio').replace(/\.[^.]+$/, '');
      downloadBlob(blob, `${base}-edited.wav`);
      setStatus(`Exported ${base}-edited.wav (${(blob.size / 1048576).toFixed(2)} MB).`);
    } finally {
      setBusy(false);
    }
  };

  const handleSplitDownload = async () => {
    if (!audioBuf) return;
    setBusy(true);
    setStatus('Splitting audio into Part 1 & Part 2 WAVs...');
    try {
      const mid = Number(((startSec + endSec) / 2).toFixed(2));
      const b1 = await renderProcessedBuffer(startSec, mid);
      const b2 = await renderProcessedBuffer(mid, endSec);
      const base = (file?.name || 'arnzo-audio').replace(/\.[^.]+$/, '');
      if (b1) downloadBlob(encodeWavFromBuffer(b1), `${base}-part1.wav`);
      if (b2) downloadBlob(encodeWavFromBuffer(b2), `${base}-part2.wav`);
      setStatus(`Split at ${mid}s and exported Part 1 & Part 2 WAV files.`);
    } finally {
      setBusy(false);
    }
  };

  const handleSplitChannels = async () => {
    if (!audioBuf) return;
    const base = (file?.name || 'arnzo-audio').replace(/\.[^.]+$/, '');
    const sr = audioBuf.sampleRate;
    const ctx = new OfflineAudioContext(1, audioBuf.length, sr);
    for (let c = 0; c < audioBuf.numberOfChannels; c++) {
      const mono = ctx.createBuffer(1, audioBuf.length, sr);
      mono.getChannelData(0).set(audioBuf.getChannelData(c));
      downloadBlob(encodeWavFromBuffer(mono), `${base}-ch${c + 1}.wav`);
    }
    setStatus(`Exported ${audioBuf.numberOfChannels} separate mono WAV channel(s).`);
  };

  const handleExportWaveformPng = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.toBlob((blob) => {
      if (blob) downloadBlob(blob, 'arnzo-waveform.png');
    }, 'image/png');
  };

  // Synth actions
  const ensureAudioCtx = async () => {
    const ctx = activeCtxRef.current && activeCtxRef.current.state !== 'closed'
      ? activeCtxRef.current
      : new AudioContext();
    activeCtxRef.current = ctx;
    if (ctx.state === 'suspended') await ctx.resume();
    return ctx;
  };

  const playSynthAction = async () => {
    if (playing) {
      stopPlayback();
      return;
    }
    const ctx = await ensureAudioCtx();

    if (key === 'browser-digital-metronome-polyrhythm') {
      const intervalMs = Math.max(120, Math.round(60000 / bpm));
      let step = 0;
      const tick = () => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.frequency.value = step % 4 === 0 ? 1000 : 700;
        g.gain.setValueAtTime(0.3, ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.06);
        osc.connect(g).connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.07);
        step++;
      };
      tick();
      metroTimerRef.current = window.setInterval(tick, intervalMs);
      setPlaying(true);
      setStatus(`Metronome running at ${bpm} BPM.`);
      return;
    }

    if (key === 'morse-code-audio-flash-player') {
      const dot = 0.07;
      let t = ctx.currentTime + 0.05;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.frequency.value = 650;
      g.gain.setValueAtTime(0, t);
      for (const ch of morseText.toUpperCase()) {
        if (ch === ' ') { t += dot * 4; continue; }
        const code = MORSE_MAP[ch];
        if (!code) continue;
        for (const sym of code) {
          const d = sym === '-' ? dot * 3 : dot;
          g.gain.setValueAtTime(0.25, t);
          g.gain.setValueAtTime(0, t + d);
          t += d + dot;
        }
        t += dot * 2;
      }
      osc.connect(g).connect(ctx.destination);
      osc.start();
      osc.stop(t + 0.05);
      setStatus(`Playing Morse audio for "${morseText.toUpperCase()}".`);
      return;
    }

    if (key === 'audio-white-pink-brown-rain-soundscape') {
      const len = ctx.sampleRate * 2;
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      let b0 = 0, b1 = 0, b2 = 0, lastOut = 0;
      for (let i = 0; i < len; i++) {
        const white = Math.random() * 2 - 1;
        if (noiseType === 'white') data[i] = white * 0.25;
        else if (noiseType === 'pink') {
          b0 = 0.99765 * b0 + white * 0.099046;
          b1 = 0.96300 * b1 + white * 0.2965164;
          b2 = 0.57000 * b2 + white * 1.0526913;
          data[i] = (b0 + b1 + b2 + white * 0.1848) * 0.08;
        } else {
          lastOut = (lastOut + 0.02 * white) / 1.02;
          data[i] = lastOut * 0.8;
        }
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      src.connect(ctx.destination);
      src.start();
      activeSourceRef.current = src;
      setPlaying(true);
      setStatus(`Playing ${noiseType} noise soundscape.`);
      return;
    }

    if (key === 'audio-binaural-beats-isochronic-gen') {
      const merger = ctx.createChannelMerger(2);
      const oscL = ctx.createOscillator();
      const oscR = ctx.createOscillator();
      const g = ctx.createGain();
      oscL.frequency.value = freq;
      oscR.frequency.value = freq + beatFreq;
      g.gain.value = 0.18;
      oscL.connect(merger, 0, 0);
      oscR.connect(merger, 0, 1);
      merger.connect(g).connect(ctx.destination);
      oscL.start();
      oscR.start();
      oscL.stop(ctx.currentTime + 4);
      oscR.stop(ctx.currentTime + 4);
      setStatus(`Playing 4s binaural beat: ${freq} Hz (L) / ${freq + beatFreq} Hz (R).`);
      return;
    }

    if (key === 'chord-progression-scale-finder-synth') {
      const chords: Record<string, number[]> = {
        'C Major': [261.63, 329.63, 392.0],
        'A Minor': [220.0, 261.63, 329.63],
        'F Major': [174.61, 220.0, 261.63],
        'G Major': [196.0, 246.94, 293.66],
      };
      const notes = chords[chordRoot] ?? chords['C Major'];
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.15, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.5);
      g.connect(ctx.destination);
      for (const n of notes) {
        const osc = ctx.createOscillator();
        osc.type = 'triangle';
        osc.frequency.value = n;
        osc.connect(g);
        osc.start();
        osc.stop(ctx.currentTime + 1.55);
      }
      setStatus(`Played ${chordRoot} chord (${notes.map((n) => `${n}Hz`).join(', ')}).`);
      return;
    }

    if (key === 'audio-sine-sweep-chirp-room-response-gen') {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.frequency.setValueAtTime(20, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(20000, ctx.currentTime + 3.0);
      g.gain.value = 0.2;
      osc.connect(g).connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 3.05);
      setStatus('Playing 20 Hz -> 20 kHz logarithmic sine sweep (3s).');
      return;
    }

    // Tone or ADSR synth
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = waveType;
    osc.frequency.value = freq;
    const now = ctx.currentTime;
    if (key === 'audio-adsr-envelope-visualizer-synth') {
      g.gain.setValueAtTime(0, now);
      g.gain.linearRampToValueAtTime(0.3, now + adsr.a);
      g.gain.linearRampToValueAtTime(0.3 * adsr.s, now + adsr.a + adsr.d);
      g.gain.linearRampToValueAtTime(0, now + adsr.a + adsr.d + adsr.r);
      osc.connect(g).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + adsr.a + adsr.d + adsr.r + 0.05);
      setStatus(`Played ADSR note at ${freq} Hz.`);
    } else {
      g.gain.value = 0.2;
      osc.connect(g).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 1.5);
      setStatus(`Played 1.5s ${waveType} tone at ${freq} Hz.`);
    }
  };

  const playDtmfDigit = async (digit: string) => {
    const pair = DTMF_FREQS[digit];
    if (!pair) return;
    const ctx = await ensureAudioCtx();
    const g = ctx.createGain();
    g.gain.value = 0.15;
    g.connect(ctx.destination);
    for (const f of pair) {
      const osc = ctx.createOscillator();
      osc.frequency.value = f;
      osc.connect(g);
      osc.start();
      osc.stop(ctx.currentTime + 0.22);
    }
    setStatus(`DTMF '${digit}': ${pair[0]} Hz + ${pair[1]} Hz`);
  };

  if (isSynth) {
    return (
      <section className={PANEL}>
        <div>
          <h2 className="text-sm font-semibold text-white">{tool.name}</h2>
          <p className="mt-1 text-xs text-[#A3A3A3]">Live Web Audio API synthesis · 100% browser-native</p>
        </div>

        {key === 'dtmf-touch-tone-keypad-generator' ? (
          <div className="grid grid-cols-3 gap-2 max-w-xs">
            {Object.keys(DTMF_FREQS).map((d) => (
              <button key={d} type="button" onClick={() => void playDtmfDigit(d)} className={BTN_SECONDARY + ' py-3 text-base font-mono'}>
                {d}
              </button>
            ))}
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {(key === 'audio-tone-frequency-generator' || key === 'audio-binaural-beats-isochronic-gen' || key === 'audio-adsr-envelope-visualizer-synth') && (
              <label className="text-xs text-[#A3A3A3]">
                Base Frequency (Hz): {freq} Hz
                <input type="range" min={20} max={2000} value={freq} onChange={(e) => setFreq(Number(e.target.value))} className="w-full mt-1" />
              </label>
            )}
            {key === 'audio-tone-frequency-generator' && (
              <label className="text-xs text-[#A3A3A3]">
                Waveform
                <select value={waveType} onChange={(e) => setWaveType(e.target.value as OscillatorType)} className={FIELD + ' mt-1'}>
                  <option value="sine">Sine</option>
                  <option value="square">Square</option>
                  <option value="triangle">Triangle</option>
                  <option value="sawtooth">Sawtooth</option>
                </select>
              </label>
            )}
            {key === 'browser-digital-metronome-polyrhythm' && (
              <label className="text-xs text-[#A3A3A3]">
                Tempo (BPM): {bpm}
                <input type="range" min={40} max={240} value={bpm} onChange={(e) => setBpm(Number(e.target.value))} className="w-full mt-1" />
              </label>
            )}
            {key === 'audio-binaural-beats-isochronic-gen' && (
              <label className="text-xs text-[#A3A3A3]">
                Beat Offset (Hz): {beatFreq} Hz
                <input type="range" min={1} max={40} value={beatFreq} onChange={(e) => setBeatFreq(Number(e.target.value))} className="w-full mt-1" />
              </label>
            )}
            {key === 'morse-code-audio-flash-player' && (
              <label className="text-xs text-[#A3A3A3] sm:col-span-2">
                Text to Encode &amp; Play
                <input value={morseText} onChange={(e) => setMorseText(e.target.value)} className={FIELD + ' mt-1 font-mono'} />
              </label>
            )}
            {key === 'audio-white-pink-brown-rain-soundscape' && (
              <label className="text-xs text-[#A3A3A3]">
                Noise Color
                <select value={noiseType} onChange={(e) => setNoiseType(e.target.value as 'white' | 'pink' | 'brown')} className={FIELD + ' mt-1'}>
                  <option value="white">White Noise</option>
                  <option value="pink">Pink Noise</option>
                  <option value="brown">Brown Noise</option>
                </select>
              </label>
            )}
            {key === 'chord-progression-scale-finder-synth' && (
              <label className="text-xs text-[#A3A3A3]">
                Chord Voicing
                <select value={chordRoot} onChange={(e) => setChordRoot(e.target.value)} className={FIELD + ' mt-1'}>
                  <option value="C Major">C Major</option>
                  <option value="A Minor">A Minor</option>
                  <option value="F Major">F Major</option>
                  <option value="G Major">G Major</option>
                </select>
              </label>
            )}
            {key === 'audio-adsr-envelope-visualizer-synth' && (
              <div className="grid grid-cols-2 gap-2 sm:col-span-2">
                <label className="text-xs text-[#A3A3A3]">Attack ({adsr.a}s)<input type="range" min={0.01} max={1} step={0.01} value={adsr.a} onChange={(e) => setAdsr({ ...adsr, a: Number(e.target.value) })} className="w-full" /></label>
                <label className="text-xs text-[#A3A3A3]">Decay ({adsr.d}s)<input type="range" min={0.05} max={1} step={0.05} value={adsr.d} onChange={(e) => setAdsr({ ...adsr, d: Number(e.target.value) })} className="w-full" /></label>
                <label className="text-xs text-[#A3A3A3]">Sustain ({adsr.s})<input type="range" min={0.1} max={1} step={0.05} value={adsr.s} onChange={(e) => setAdsr({ ...adsr, s: Number(e.target.value) })} className="w-full" /></label>
                <label className="text-xs text-[#A3A3A3]">Release ({adsr.r}s)<input type="range" min={0.05} max={2} step={0.05} value={adsr.r} onChange={(e) => setAdsr({ ...adsr, r: Number(e.target.value) })} className="w-full" /></label>
              </div>
            )}
          </div>
        )}

        {key !== 'dtmf-touch-tone-keypad-generator' && (
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => void playSynthAction()} className={BTN_PRIMARY}>
              {playing ? 'Stop Audio' : 'Play Live Audio'}
            </button>
          </div>
        )}
        {status && <p role="status" className="text-xs text-[#CBD5E1]">{status}</p>}
      </section>
    );
  }

  // Compute real audio metrics when loaded
  let peakDb = '—';
  let rmsDb = '—';
  let crestDb = '—';
  if (audioBuf) {
    const ch = audioBuf.getChannelData(0);
    let pk = 0;
    let sumSq = 0;
    for (let i = 0; i < ch.length; i++) {
      const a = Math.abs(ch[i]);
      if (a > pk) pk = a;
      sumSq += ch[i] * ch[i];
    }
    const rms = Math.sqrt(sumSq / ch.length);
    const pkDb = pk > 0 ? 20 * Math.log10(pk) : -96;
    const rmDb = rms > 0 ? 20 * Math.log10(rms) : -96;
    peakDb = `${pkDb.toFixed(2)} dBFS`;
    rmsDb = `${rmDb.toFixed(2)} dBFS`;
    crestDb = `${(pkDb - rmDb).toFixed(2)} dB`;
  }

  return (
    <section className={PANEL}>
      <div>
        <h2 className="text-sm font-semibold text-white">{tool.name}</h2>
        <p className="mt-1 text-xs text-[#A3A3A3]">
          Upload MP3, WAV, M4A, AAC, OGG, FLAC, OPUS, AIFF, WMA, or Video (MP4, MOV, MKV, WebM, AVI) · Edit, split, process &amp; export WAV locally in your browser
        </p>
      </div>

      <label className="block text-xs text-[#A3A3A3]">
        Select local audio or video file
        <input
          type="file"
          accept="audio/*,video/*,.mp3,.wav,.m4a,.aac,.ogg,.oga,.opus,.flac,.wma,.aiff,.aif,.alac,.amr,.ac3,.webm,.weba,.caf,.mp4,.mov,.mkv,.avi,.flv,.wmv,.m4v,.3gp,.ts,.mts,.ogv"
          onChange={handleFileChange}
          className={FIELD + ' mt-1.5'}
        />
      </label>

      {busy && <p className="text-xs text-[#F5F5F5]">Processing audio locally...</p>}

      {audioBuf && (
        <>
          <canvas ref={canvasRef} width={1100} height={200} className="w-full rounded-lg border border-white/10" />

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
            <div className="rounded-lg bg-[#0E1116] p-2.5"><span className="text-[#7B8598]">Duration</span><div className="mt-0.5 font-semibold text-white">{formatSec(audioBuf.duration)}</div></div>
            <div className="rounded-lg bg-[#0E1116] p-2.5"><span className="text-[#7B8598]">Sample Rate</span><div className="mt-0.5 font-semibold text-white">{audioBuf.sampleRate.toLocaleString()} Hz</div></div>
            <div className="rounded-lg bg-[#0E1116] p-2.5"><span className="text-[#7B8598]">Peak / RMS</span><div className="mt-0.5 font-semibold text-white">{peakDb} / {rmsDb}</div></div>
            <div className="rounded-lg bg-[#0E1116] p-2.5"><span className="text-[#7B8598]">Crest Factor</span><div className="mt-0.5 font-semibold text-white">{crestDb}</div></div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="text-xs text-[#A3A3A3]">
              Start Time (s): {startSec.toFixed(2)}s
              <input type="range" min={0} max={Math.max(0.1, endSec - 0.05)} step={0.01} value={startSec} onChange={(e) => setStartSec(Number(e.target.value))} className="w-full mt-1" />
            </label>
            <label className="text-xs text-[#A3A3A3]">
              End Time (s): {endSec.toFixed(2)}s
              <input type="range" min={Math.min(audioBuf.duration, startSec + 0.05)} max={audioBuf.duration} step={0.01} value={endSec} onChange={(e) => setEndSec(Number(e.target.value))} className="w-full mt-1" />
            </label>
            <label className="text-xs text-[#A3A3A3]">
              Fade In (s): {fadeInSec.toFixed(2)}s
              <input type="range" min={0} max={5} step={0.05} value={fadeInSec} onChange={(e) => setFadeInSec(Number(e.target.value))} className="w-full mt-1" />
            </label>
            <label className="text-xs text-[#A3A3A3]">
              Fade Out (s): {fadeOutSec.toFixed(2)}s
              <input type="range" min={0} max={5} step={0.05} value={fadeOutSec} onChange={(e) => setFadeOutSec(Number(e.target.value))} className="w-full mt-1" />
            </label>
            <label className="text-xs text-[#A3A3A3]">
              Gain (%): {gainPct}%
              <input type="range" min={10} max={250} step={5} value={gainPct} onChange={(e) => setGainPct(Number(e.target.value))} className="w-full mt-1" />
            </label>
            {(key === 'audio-speed-pitch-semitone-time-calc' || key === 'client-side-audio-voice-changer-pitch-fx') && (
              <label className="text-xs text-[#A3A3A3]">
                Speed / Pitch Rate: {playbackRate.toFixed(2)}x
                <input type="range" min={0.5} max={2.0} step={0.05} value={playbackRate} onChange={(e) => setPlaybackRate(Number(e.target.value))} className="w-full mt-1" />
              </label>
            )}
            {key === 'audio-silence-trimmer-auto-cropper' && (
              <label className="text-xs text-[#A3A3A3]">
                Silence Threshold: {silenceDb} dBFS
                <input type="range" min={-60} max={-15} step={1} value={silenceDb} onChange={(e) => setSilenceDb(Number(e.target.value))} className="w-full mt-1" />
              </label>
            )}
            {(key === 'audio-reverb-delay-eq-biquad-studio' || key === 'audio-parametric-eq-biquad-frequency-plot') && (
              <>
                <label className="text-xs text-[#A3A3A3]">Low EQ (120Hz): {lowDb} dB<input type="range" min={-12} max={12} step={1} value={lowDb} onChange={(e) => setLowDb(Number(e.target.value))} className="w-full mt-1" /></label>
                <label className="text-xs text-[#A3A3A3]">Mid EQ (1kHz): {midDb} dB<input type="range" min={-12} max={12} step={1} value={midDb} onChange={(e) => setMidDb(Number(e.target.value))} className="w-full mt-1" /></label>
                <label className="text-xs text-[#A3A3A3]">High EQ (6kHz): {highDb} dB<input type="range" min={-12} max={12} step={1} value={highDb} onChange={(e) => setHighDb(Number(e.target.value))} className="w-full mt-1" /></label>
                <label className="text-xs text-[#A3A3A3]">Echo Delay: {delayMs} ms<input type="range" min={0} max={600} step={20} value={delayMs} onChange={(e) => setDelayMs(Number(e.target.value))} className="w-full mt-1" /></label>
              </>
            )}
            {key === 'audio-compressor-limiter-threshold-ratio' && (
              <>
                <label className="text-xs text-[#A3A3A3]">Threshold: {compThresh} dB<input type="range" min={-50} max={0} step={1} value={compThresh} onChange={(e) => setCompThresh(Number(e.target.value))} className="w-full mt-1" /></label>
                <label className="text-xs text-[#A3A3A3]">Ratio: {compRatio}:1<input type="range" min={1} max={20} step={1} value={compRatio} onChange={(e) => setCompRatio(Number(e.target.value))} className="w-full mt-1" /></label>
              </>
            )}
            {key === 'audio-waveform-png-transparent-exporter' && (
              <label className="text-xs text-[#A3A3A3]">
                Waveform Bar Color
                <input type="color" value={waveColor} onChange={(e) => setWaveColor(e.target.value)} className="ml-2 align-middle" />
              </label>
            )}
          </div>

          <div className="flex flex-wrap gap-4 text-xs text-[#CBD5E1]">
            <label className="inline-flex items-center gap-1.5"><input type="checkbox" checked={normalize} onChange={(e) => setNormalize(e.target.checked)} /> Auto-Normalize</label>
            <label className="inline-flex items-center gap-1.5"><input type="checkbox" checked={reverse} onChange={(e) => setReverse(e.target.checked)} /> Reverse Audio</label>
          </div>

          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => void handlePlaySelection()} disabled={busy} className={BTN_PRIMARY}>
              {playing ? 'Stop Preview' : 'Play Selection'}
            </button>
            <button type="button" onClick={() => void handleExportWav()} disabled={busy} className={BTN_SECONDARY}>
              Export Edited WAV
            </button>
            <button type="button" onClick={() => void handleSplitDownload()} disabled={busy} className={BTN_SECONDARY}>
              Split into 2 WAVs
            </button>
            {key === 'audio-silence-trimmer-auto-cropper' && (
              <button type="button" onClick={autoTrimSilence} disabled={busy} className={BTN_SECONDARY}>
                Auto-Detect Silence
              </button>
            )}
            {key === 'audio-channel-splitter-mono-stereo-conv' && (
              <button type="button" onClick={() => void handleSplitChannels()} disabled={busy} className={BTN_SECONDARY}>
                Export Separate Mono Channels
              </button>
            )}
            {key === 'audio-waveform-png-transparent-exporter' && (
              <button type="button" onClick={handleExportWaveformPng} disabled={busy} className={BTN_SECONDARY}>
                Download Transparent PNG
              </button>
            )}
          </div>
        </>
      )}

      {status && <p role="status" className="text-xs text-[#CBD5E1]">{status}</p>}
    </section>
  );
}
