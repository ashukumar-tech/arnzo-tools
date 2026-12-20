import { useEffect, useRef, useState } from 'react';
import type { ChangeEvent } from 'react';
import type { ToolDefinition } from '@/src/types/tool';

const PANEL = 'rounded-xl border border-[#292929] bg-[#141414] p-4 sm:p-5 space-y-4';
const FIELD = 'w-full rounded-lg border border-[#292929] bg-[#0E1116] px-3 py-2 text-sm text-[#E6E9EF]';
const BTN_PRIMARY =
  'rounded-lg bg-[#FF0033] hover:bg-[#B80024] px-4 py-2 text-xs font-semibold text-white disabled:opacity-40 transition-colors';
const BTN_SECONDARY =
  'rounded-lg border border-[#292929] bg-[#0E1116] hover:border-white/25 px-3.5 py-2 text-xs font-medium text-[#E6E9EF] disabled:opacity-40 transition-colors';

export const AUDIO_VIDEO_INTERACTIVE_IDS = new Set<string>([
  'screen-webcam-browser-recorder',
  'voice-to-text-live-speech-dictation',
  'guitar-vocal-chromatic-pitch-tuner',
  'webcam-resolution-fps-mirror-tester',
  'speaker-stereo-left-right-subwoofer-test',
  'microphone-decibel-noise-meter-spl',
  'teleprompter-mirror-scroll-studio',
  'web-audio-dtmf-morse-spectrogram-waterfall',
  'browser-speech-synthesis-ssml-reader',
  'web-midi-keyboard-controller-monitor',
  'polyrhythm-beat-subdivision-visualizer',
  'piano-chord-inversion-voicing-finder',
  'piano-key-frequency-midi-cents-tuning',
  'srt-subtitle-timing-sync-merger-split',
  'youtube-thumbnail-title-safezone-preview',
  'pomodoro-ambient-brown-pink-noise-gen',
  'board-game-chess-clock-fischer-increment',
]);

const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

function freqToNote(freq: number): { note: string; octave: number; cents: number } {
  const midi = 69 + 12 * Math.log2(freq / 440);
  const rounded = Math.round(midi);
  const cents = Math.round((midi - rounded) * 100);
  const note = NOTE_NAMES[((rounded % 12) + 12) % 12];
  const octave = Math.floor(rounded / 12) - 1;
  return { note, octave, cents };
}

function autoCorrelate(buf: Float32Array, sampleRate: number): number {
  let rms = 0;
  for (let i = 0; i < buf.length; i++) rms += buf[i] * buf[i];
  rms = Math.sqrt(rms / buf.length);
  if (rms < 0.01) return -1;

  let r1 = 0;
  let r2 = buf.length - 1;
  const thresh = 0.2;
  for (let i = 0; i < buf.length / 2; i++) {
    if (Math.abs(buf[i]) < thresh) { r1 = i; break; }
  }
  for (let i = 1; i < buf.length / 2; i++) {
    if (Math.abs(buf[buf.length - i]) < thresh) { r2 = buf.length - i; break; }
  }
  const sliced = buf.slice(r1, r2);
  const size = sliced.length;
  const c = new Float32Array(size);
  for (let i = 0; i < size; i++) {
    let sum = 0;
    for (let j = 0; j < size - i; j++) sum += sliced[j] * sliced[j + i];
    c[i] = sum;
  }
  let d = 0;
  while (d + 1 < size && c[d] > c[d + 1]) d++;
  let maxVal = -1;
  let maxPos = -1;
  for (let i = d; i < size; i++) {
    if (c[i] > maxVal) { maxVal = c[i]; maxPos = i; }
  }
  if (maxPos <= 0) return -1;
  return sampleRate / maxPos;
}

function shiftSrtTimestamp(ts: string, offsetMs: number): string {
  const m = ts.trim().match(/^(\d{2}):(\d{2}):(\d{2}),(\d{3})$/);
  if (!m) return ts;
  const totalMs =
    Number(m[1]) * 3600000 +
    Number(m[2]) * 60000 +
    Number(m[3]) * 1000 +
    Number(m[4]) +
    offsetMs;
  const clamped = Math.max(0, totalMs);
  const h = Math.floor(clamped / 3600000);
  const min = Math.floor((clamped % 3600000) / 60000);
  const s = Math.floor((clamped % 60000) / 1000);
  const ms = clamped % 1000;
  return `${String(h).padStart(2, '0')}:${String(min).padStart(2, '0')}:${String(s).padStart(2, '0')},${String(ms).padStart(3, '0')}`;
}

function formatClock(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

export function AudioVideoInteractiveStudio({ tool }: { tool: ToolDefinition }) {
  const key = tool.presetKey || tool.id;

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const rafRef = useRef<number | null>(null);
  const timerRef = useRef<number | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);

  const [status, setStatus] = useState('');
  const [active, setActive] = useState(false);

  // Recorder / Webcam
  const [recMode, setRecMode] = useState<'screen' | 'webcam'>('screen');
  const [recordedUrl, setRecordedUrl] = useState('');
  const [camInfo, setCamInfo] = useState({ width: 0, height: 0, fps: 0 });

  // Speech dictation
  const [transcript, setTranscript] = useState('');

  // Pitch tuner & dB meter
  const [pitchInfo, setPitchInfo] = useState({ note: '—', octave: 0, freq: 0, cents: 0 });
  const [dbInfo, setDbInfo] = useState({ current: -96, peak: -96 });

  // Teleprompter
  const [scriptText, setScriptText] = useState(
    'Welcome to ARNZO Studio.\n\nRead naturally at your preferred pace. Adjust scroll speed, font size, and mirror mode for beam-splitter glass teleprompters.',
  );
  const [prompterSpeed, setPrompterSpeed] = useState(40);
  const [prompterSize, setPrompterSize] = useState(28);
  const [prompterMirror, setPrompterMirror] = useState(false);
  const prompterBoxRef = useRef<HTMLDivElement>(null);

  // TTS / SSML Reader
  const [ttsText, setTtsText] = useState('Hello from ARNZO browser speech synthesis. Adjust rate and pitch below.');
  const [ttsRate, setTtsRate] = useState(1);
  const [ttsPitch, setTtsPitch] = useState(1);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [voiceIdx, setVoiceIdx] = useState(0);

  // MIDI
  const [midiLog, setMidiLog] = useState<string[]>([]);

  // Polyrhythm
  const [ratio, setRatio] = useState('3:2');
  const [polyBpm, setPolyBpm] = useState(110);

  // Piano chord / keys
  const [chordRoot, setChordRoot] = useState('C');
  const [chordQuality, setChordQuality] = useState<'major' | 'minor' | 'dom7'>('major');
  const [inversion, setInversion] = useState(0);
  const [lastKeyInfo, setLastKeyInfo] = useState('');

  // SRT sync
  const [srtA, setSrtA] = useState('1\n00:00:01,000 --> 00:00:04,000\nWelcome to ARNZO Tools.\n\n2\n00:00:05,000 --> 00:00:08,500\nAll subtitle timing runs locally.');
  const [srtB, setSrtB] = useState('1\n00:00:01,000 --> 00:00:04,000\nARNZO Tools mein aapka swagat hai.');
  const [shiftMs, setShiftMs] = useState(500);
  const [srtOut, setSrtOut] = useState('');

  // YouTube Thumbnail Safezone
  const [ytThumbUrl, setYtThumbUrl] = useState('');
  const [ytTitle, setYtTitle] = useState('How to Edit Audio in Your Browser (Zero Uploads)');
  const [ytChannel, setYtChannel] = useState('ARNZO Studio');

  // Pomodoro + Noise
  const [pomoSec, setPomoSec] = useState(25 * 60);
  const [pomoNoise, setPomoNoise] = useState<'none' | 'pink' | 'brown'>('brown');
  const noiseSrcRef = useRef<AudioBufferSourceNode | null>(null);

  // Chess Clock
  const [baseMin, setBaseMin] = useState(5);
  const [incSec, setIncSec] = useState(3);
  const [p1Sec, setP1Sec] = useState(300);
  const [p2Sec, setP2Sec] = useState(300);
  const [turn, setTurn] = useState<1 | 2 | null>(null);

  const stopAll = () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    if (timerRef.current) window.clearInterval(timerRef.current);
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      recorderRef.current.stop();
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (noiseSrcRef.current) {
      try { noiseSrcRef.current.stop(); } catch { /* ignore */ }
      noiseSrcRef.current = null;
    }
    if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
      void audioCtxRef.current.close();
      audioCtxRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setActive(false);
  };

  useEffect(() => {
    if (key === 'browser-speech-synthesis-ssml-reader' && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      const load = () => setVoices(window.speechSynthesis.getVoices());
      load();
      window.speechSynthesis.onvoiceschanged = load;
    }
    return () => stopAll();
  }, [key]);

  const getAudioCtx = async () => {
    const ctx = audioCtxRef.current && audioCtxRef.current.state !== 'closed'
      ? audioCtxRef.current
      : new AudioContext();
    audioCtxRef.current = ctx;
    if (ctx.state === 'suspended') await ctx.resume();
    return ctx;
  };

  // 1. Screen & Webcam Recorder
  if (key === 'screen-webcam-browser-recorder') {
    const startRec = async () => {
      stopAll();
      setRecordedUrl('');
      try {
        const stream = recMode === 'screen'
          ? await navigator.mediaDevices.getDisplayMedia({ video: true, audio: true })
          : await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }
        const chunks: BlobPart[] = [];
        const rec = new MediaRecorder(stream);
        rec.ondataavailable = (ev) => { if (ev.data.size > 0) chunks.push(ev.data); };
        rec.onstop = () => {
          const blob = new Blob(chunks, { type: 'video/webm' });
          setRecordedUrl(URL.createObjectURL(blob));
          setStatus(`Recording saved (${(blob.size / 1048576).toFixed(2)} MB WebM).`);
        };
        recorderRef.current = rec;
        rec.start();
        setActive(true);
        setStatus(`Recording ${recMode} locally in browser...`);
      } catch (e) {
        setStatus(e instanceof Error ? e.message : 'MediaRecorder permission denied or unavailable.');
      }
    };
    return (
      <section className={PANEL}>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => setRecMode('screen')} className={recMode === 'screen' ? BTN_PRIMARY : BTN_SECONDARY}>Screen + Audio</button>
          <button type="button" onClick={() => setRecMode('webcam')} className={recMode === 'webcam' ? BTN_PRIMARY : BTN_SECONDARY}>Webcam + Mic</button>
          <button type="button" onClick={() => (active ? stopAll() : void startRec())} className={BTN_PRIMARY}>{active ? 'Stop Recording' : 'Start Recording'}</button>
        </div>
        <video ref={videoRef} muted playsInline className="w-full max-h-80 rounded-lg bg-black border border-white/10" />
        {recordedUrl && (
          <div className="flex flex-wrap items-center gap-3">
            <video src={recordedUrl} controls className="w-full max-h-64 rounded-lg bg-black" />
            <a href={recordedUrl} download={`arnzo-${recMode}-recording.webm`} className={BTN_PRIMARY}>Download WebM</a>
          </div>
        )}
        {status && <p role="status" className="text-xs text-[#CBD5E1]">{status}</p>}
      </section>
    );
  }

  // 2. Voice to Text Dictation
  if (key === 'voice-to-text-live-speech-dictation') {
    const startDictation = () => {
      const SR = (window as unknown as { SpeechRecognition?: new () => unknown; webkitSpeechRecognition?: new () => unknown }).SpeechRecognition
        || (window as unknown as { webkitSpeechRecognition?: new () => unknown }).webkitSpeechRecognition;
      if (!SR) {
        setStatus('Web SpeechRecognition API is not supported in this browser (use Chrome or Edge).');
        return;
      }
      const rec = new SR() as { continuous: boolean; interimResults: boolean; lang: string; onresult: (e: { results: ArrayLike<{ 0: { transcript: string }; isFinal: boolean }> }) => void; onerror: (e: { error: string }) => void; start: () => void; stop: () => void };
      rec.continuous = true;
      rec.interimResults = true;
      rec.lang = 'en-US';
      rec.onresult = (ev) => {
        let txt = '';
        for (let i = 0; i < ev.results.length; i++) txt += ev.results[i][0].transcript + ' ';
        setTranscript(txt.trim());
      };
      rec.onerror = (ev) => setStatus(`Speech error: ${ev.error}`);
      rec.start();
      setActive(true);
      setStatus('Listening via browser SpeechRecognition...');
    };
    return (
      <section className={PANEL}>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={startDictation} className={BTN_PRIMARY}>Start Dictation</button>
          <button type="button" onClick={() => navigator.clipboard?.writeText(transcript)} className={BTN_SECONDARY}>Copy Transcript</button>
          <button type="button" onClick={() => setTranscript('')} className={BTN_SECONDARY}>Clear</button>
        </div>
        <textarea value={transcript} onChange={(e) => setTranscript(e.target.value)} rows={6} placeholder="Spoken words appear here..." className={FIELD} />
        <p className="text-xs text-[#7B8598]">Note: Browser SpeechRecognition requires Chrome/Edge microphone permission and may use browser vendor speech services.</p>
        {status && <p role="status" className="text-xs text-[#CBD5E1]">{status}</p>}
      </section>
    );
  }

  // 3. Guitar & Vocal Chromatic Pitch Tuner + 4. Microphone dB Noise Meter + 8. FFT Spectrogram
  if (key === 'guitar-vocal-chromatic-pitch-tuner' || key === 'microphone-decibel-noise-meter-spl' || key === 'web-audio-dtmf-morse-spectrogram-waterfall') {
    const startMicAnalyzer = async () => {
      stopAll();
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        streamRef.current = stream;
        const ctx = await getAudioCtx();
        const src = ctx.createMediaStreamSource(stream);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 2048;
        src.connect(analyser);
        const timeBuf = new Float32Array(analyser.fftSize);
        const freqBuf = new Uint8Array(analyser.frequencyBinCount);
        setActive(true);
        setStatus('Live microphone analysis running...');

        const tick = () => {
          analyser.getFloatTimeDomainData(timeBuf);
          if (key === 'guitar-vocal-chromatic-pitch-tuner') {
            const f = autoCorrelate(timeBuf, ctx.sampleRate);
            if (f > 40 && f < 2000) {
              const info = freqToNote(f);
              setPitchInfo({ note: info.note, octave: info.octave, freq: Number(f.toFixed(1)), cents: info.cents });
            }
          } else if (key === 'microphone-decibel-noise-meter-spl') {
            let sum = 0;
            for (let i = 0; i < timeBuf.length; i++) sum += timeBuf[i] * timeBuf[i];
            const rms = Math.sqrt(sum / timeBuf.length);
            const cur = rms > 0 ? Number((20 * Math.log10(rms)).toFixed(1)) : -96;
            setDbInfo((prev) => ({ current: cur, peak: Math.max(prev.peak, cur) }));
          } else {
            analyser.getByteFrequencyData(freqBuf);
            const canvas = canvasRef.current;
            const c2d = canvas?.getContext('2d');
            if (canvas && c2d) {
              const img = c2d.getImageData(0, 0, canvas.width, canvas.height - 2);
              c2d.putImageData(img, 0, 2);
              for (let x = 0; x < canvas.width; x++) {
                const bin = Math.floor((x / canvas.width) * (freqBuf.length / 2));
                const v = freqBuf[bin] ?? 0;
                c2d.fillStyle = `rgb(${v}, ${Math.floor(v * 0.2)}, ${Math.floor(v * 0.4)})`;
                c2d.fillRect(x, 0, 1, 2);
              }
            }
          }
          rafRef.current = requestAnimationFrame(tick);
        };
        rafRef.current = requestAnimationFrame(tick);
      } catch (e) {
        setStatus(e instanceof Error ? e.message : 'Microphone permission denied.');
      }
    };
    return (
      <section className={PANEL}>
        <button type="button" onClick={() => (active ? stopAll() : void startMicAnalyzer())} className={BTN_PRIMARY}>
          {active ? 'Stop Microphone' : 'Start Microphone Analysis'}
        </button>
        {key === 'guitar-vocal-chromatic-pitch-tuner' && (
          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="rounded-lg bg-[#0E1116] p-4"><span className="text-xs text-[#7B8598]">Detected Note</span><div className="text-2xl font-bold text-white">{pitchInfo.note}{pitchInfo.octave || ''}</div></div>
            <div className="rounded-lg bg-[#0E1116] p-4"><span className="text-xs text-[#7B8598]">Frequency</span><div className="text-2xl font-bold text-white">{pitchInfo.freq} Hz</div></div>
            <div className="rounded-lg bg-[#0E1116] p-4"><span className="text-xs text-[#7B8598]">Deviation</span><div className="text-2xl font-bold text-white">{pitchInfo.cents > 0 ? `+${pitchInfo.cents}` : pitchInfo.cents} ¢</div></div>
          </div>
        )}
        {key === 'microphone-decibel-noise-meter-spl' && (
          <div className="grid grid-cols-2 gap-3 text-center">
            <div className="rounded-lg bg-[#0E1116] p-4"><span className="text-xs text-[#7B8598]">Relative Level</span><div className="text-2xl font-bold text-white">{dbInfo.current} dBFS</div></div>
            <div className="rounded-lg bg-[#0E1116] p-4"><span className="text-xs text-[#7B8598]">Session Peak</span><div className="text-2xl font-bold text-white">{dbInfo.peak} dBFS</div></div>
          </div>
        )}
        {key === 'web-audio-dtmf-morse-spectrogram-waterfall' && (
          <canvas ref={canvasRef} width={800} height={240} className="w-full rounded-lg bg-[#0E1116] border border-white/10" />
        )}
        {status && <p role="status" className="text-xs text-[#CBD5E1]">{status}</p>}
      </section>
    );
  }

  // 5. Webcam Resolution & FPS Tester
  if (key === 'webcam-resolution-fps-mirror-tester') {
    const startCam = async () => {
      stopAll();
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: { width: { ideal: 1920 }, height: { ideal: 1080 } } });
        streamRef.current = stream;
        const vid = videoRef.current;
        if (vid) {
          vid.srcObject = stream;
          await vid.play();
          setActive(true);
          let frames = 0;
          let lastTime = performance.now();
          const measure = () => {
            frames++;
            const now = performance.now();
            if (now - lastTime >= 1000) {
              setCamInfo({ width: vid.videoWidth, height: vid.videoHeight, fps: frames });
              frames = 0;
              lastTime = now;
            }
            rafRef.current = requestAnimationFrame(measure);
          };
          rafRef.current = requestAnimationFrame(measure);
        }
      } catch (e) {
        setStatus(e instanceof Error ? e.message : 'Camera permission denied.');
      }
    };
    return (
      <section className={PANEL}>
        <button type="button" onClick={() => (active ? stopAll() : void startCam())} className={BTN_PRIMARY}>{active ? 'Stop Camera' : 'Start Camera Test'}</button>
        <div className="grid grid-cols-2 gap-3 text-xs">
          <div className="rounded-lg bg-[#0E1116] p-3"><span className="text-[#7B8598]">Native Resolution</span><div className="text-base font-semibold text-white">{camInfo.width} × {camInfo.height}</div></div>
          <div className="rounded-lg bg-[#0E1116] p-3"><span className="text-[#7B8598]">Measured FPS</span><div className="text-base font-semibold text-white">{camInfo.fps} fps</div></div>
        </div>
        <video ref={videoRef} muted playsInline className="w-full max-h-80 rounded-lg bg-black scale-x-[-1]" />
        {status && <p role="status" className="text-xs text-[#CBD5E1]">{status}</p>}
      </section>
    );
  }

  // 6. Speaker Stereo L/R & Subwoofer Sweep
  if (key === 'speaker-stereo-left-right-subwoofer-test') {
    const playPan = async (pan: number, label: string) => {
      const ctx = await getAudioCtx();
      const osc = ctx.createOscillator();
      const panner = ctx.createStereoPanner();
      const g = ctx.createGain();
      osc.frequency.value = 440;
      panner.pan.value = pan;
      g.gain.value = 0.2;
      osc.connect(panner).connect(g).connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 1.2);
      setStatus(`Playing 440 Hz test tone on ${label}.`);
    };
    const playSubSweep = async () => {
      const ctx = await getAudioCtx();
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.frequency.setValueAtTime(20, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(200, ctx.currentTime + 4);
      g.gain.value = 0.25;
      osc.connect(g).connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 4.05);
      setStatus('Playing 20 Hz -> 200 Hz subwoofer sweep (4s).');
    };
    return (
      <section className={PANEL}>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => void playPan(-1, 'Left Channel')} className={BTN_PRIMARY}>Test Left (L)</button>
          <button type="button" onClick={() => void playPan(0, 'Center (L+R)')} className={BTN_SECONDARY}>Test Center</button>
          <button type="button" onClick={() => void playPan(1, 'Right Channel')} className={BTN_PRIMARY}>Test Right (R)</button>
          <button type="button" onClick={() => void playSubSweep()} className={BTN_SECONDARY}>Subwoofer Sweep (20–200 Hz)</button>
        </div>
        {status && <p role="status" className="text-xs text-[#CBD5E1]">{status}</p>}
      </section>
    );
  }

  // 7. Teleprompter
  if (key === 'teleprompter-mirror-scroll-studio') {
    const toggleScroll = () => {
      if (active) {
        if (rafRef.current) cancelAnimationFrame(rafRef.current);
        setActive(false);
        return;
      }
      setActive(true);
      const step = () => {
        if (prompterBoxRef.current) prompterBoxRef.current.scrollTop += prompterSpeed / 60;
        rafRef.current = requestAnimationFrame(step);
      };
      rafRef.current = requestAnimationFrame(step);
    };
    return (
      <section className={PANEL}>
        <div className="grid gap-3 sm:grid-cols-3">
          <label className="text-xs text-[#A3A3A3]">Speed: {prompterSpeed} px/s<input type="range" min={10} max={150} value={prompterSpeed} onChange={(e) => setPrompterSpeed(Number(e.target.value))} className="w-full" /></label>
          <label className="text-xs text-[#A3A3A3]">Font Size: {prompterSize}px<input type="range" min={18} max={56} value={prompterSize} onChange={(e) => setPrompterSize(Number(e.target.value))} className="w-full" /></label>
          <label className="text-xs text-[#CBD5E1] flex items-center gap-2"><input type="checkbox" checked={prompterMirror} onChange={(e) => setPrompterMirror(e.target.checked)} /> Mirror Flip (X)</label>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={toggleScroll} className={BTN_PRIMARY}>{active ? 'Pause Scroll' : 'Start Auto-Scroll'}</button>
          <button type="button" onClick={() => { if (prompterBoxRef.current) prompterBoxRef.current.scrollTop = 0; }} className={BTN_SECONDARY}>Reset Top</button>
        </div>
        <div ref={prompterBoxRef} style={{ fontSize: prompterSize }} className={`h-56 overflow-y-auto rounded-lg bg-black p-6 text-white leading-relaxed ${prompterMirror ? 'scale-x-[-1]' : ''}`}>
          {scriptText.split('\n').map((line, i) => <p key={i} className="mb-4">{line}</p>)}
        </div>
        <textarea value={scriptText} onChange={(e) => setScriptText(e.target.value)} rows={4} className={FIELD} />
      </section>
    );
  }

  // 8. Browser Speech Synthesis
  if (key === 'browser-speech-synthesis-ssml-reader') {
    const speak = () => {
      if (!('speechSynthesis' in window)) {
        setStatus('window.speechSynthesis is unavailable in this browser.');
        return;
      }
      window.speechSynthesis.cancel();
      const plain = ttsText.replace(/<[^>]+>/g, ' ');
      const utt = new SpeechSynthesisUtterance(plain);
      utt.rate = ttsRate;
      utt.pitch = ttsPitch;
      if (voices[voiceIdx]) utt.voice = voices[voiceIdx];
      window.speechSynthesis.speak(utt);
      setStatus('Speaking via browser SpeechSynthesis.');
    };
    return (
      <section className={PANEL}>
        <textarea value={ttsText} onChange={(e) => setTtsText(e.target.value)} rows={4} className={FIELD} />
        <div className="grid gap-3 sm:grid-cols-3">
          <label className="text-xs text-[#A3A3A3]">Rate: {ttsRate}x<input type="range" min={0.5} max={2} step={0.1} value={ttsRate} onChange={(e) => setTtsRate(Number(e.target.value))} className="w-full" /></label>
          <label className="text-xs text-[#A3A3A3]">Pitch: {ttsPitch}<input type="range" min={0.5} max={2} step={0.1} value={ttsPitch} onChange={(e) => setTtsPitch(Number(e.target.value))} className="w-full" /></label>
          <label className="text-xs text-[#A3A3A3]">Voice
            <select value={voiceIdx} onChange={(e) => setVoiceIdx(Number(e.target.value))} className={FIELD + ' mt-1'}>
              {voices.map((v, i) => <option key={i} value={i}>{v.name} ({v.lang})</option>)}
            </select>
          </label>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={speak} className={BTN_PRIMARY}>Speak Text</button>
          <button type="button" onClick={() => window.speechSynthesis?.cancel()} className={BTN_SECONDARY}>Stop</button>
        </div>
        {status && <p role="status" className="text-xs text-[#CBD5E1]">{status}</p>}
      </section>
    );
  }

  // 9. Web MIDI Monitor & Keyboard
  if (key === 'web-midi-keyboard-controller-monitor') {
    const connectMidi = async () => {
      const nav = navigator as unknown as { requestMIDIAccess?: () => Promise<{ inputs: Map<string, { name: string; onmidimessage: (e: { data: Uint8Array }) => void }> }> };
      if (!nav.requestMIDIAccess) {
        setStatus('Web MIDI API is not supported in this browser; use the on-screen Web Audio keys below.');
        return;
      }
      try {
        const access = await nav.requestMIDIAccess();
        access.inputs.forEach((inp) => {
          inp.onmidimessage = (msg) => {
            const [cmd, note, vel] = msg.data;
            setMidiLog((prev) => [`[${inp.name}] cmd=${cmd} note=${note} vel=${vel}`, ...prev.slice(0, 14)]);
          };
        });
        setStatus(`Connected to ${access.inputs.size} MIDI input device(s).`);
      } catch (e) {
        setStatus(e instanceof Error ? e.message : 'MIDI permission denied.');
      }
    };
    const playMidiNote = async (midi: number) => {
      const ctx = await getAudioCtx();
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.frequency.value = 440 * Math.pow(2, (midi - 69) / 12);
      g.gain.setValueAtTime(0.2, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);
      osc.connect(g).connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.4);
      setMidiLog((prev) => [`[On-Screen] MIDI ${midi} (${osc.frequency.value.toFixed(1)} Hz)`, ...prev.slice(0, 14)]);
    };
    return (
      <section className={PANEL}>
        <button type="button" onClick={() => void connectMidi()} className={BTN_PRIMARY}>Connect USB/Web MIDI Device</button>
        <div className="flex flex-wrap gap-1.5">
          {[60, 62, 64, 65, 67, 69, 71, 72].map((m, i) => (
            <button key={m} type="button" onClick={() => void playMidiNote(m)} className={BTN_SECONDARY + ' py-3 font-mono'}>
              {['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5'][i]}
            </button>
          ))}
        </div>
        <pre className="rounded-lg bg-[#0E1116] p-3 text-xs text-[#CBD5E1] min-h-24">{midiLog.join('\n') || 'Waiting for MIDI or key press...'}</pre>
        {status && <p role="status" className="text-xs text-[#CBD5E1]">{status}</p>}
      </section>
    );
  }

  // 10. Polyrhythm Visualizer
  if (key === 'polyrhythm-beat-subdivision-visualizer') {
    const startPoly = async () => {
      if (active) { stopAll(); return; }
      const ctx = await getAudioCtx();
      const [a, b] = ratio.split(':').map(Number);
      const lcm = a * b;
      const cycleSec = (60 / polyBpm) * a;
      const stepMs = (cycleSec / lcm) * 1000;
      let tick = 0;
      setActive(true);
      timerRef.current = window.setInterval(() => {
        const hitA = tick % b === 0;
        const hitB = tick % a === 0;
        if (hitA || hitB) {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.frequency.value = hitA ? 880 : 520;
          g.gain.setValueAtTime(0.2, ctx.currentTime);
          g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.06);
          osc.connect(g).connect(ctx.destination);
          osc.start();
          osc.stop(ctx.currentTime + 0.07);
        }
        tick = (tick + 1) % lcm;
      }, stepMs);
      setStatus(`Playing ${ratio} polyrhythm at ${polyBpm} BPM.`);
    };
    return (
      <section className={PANEL}>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="text-xs text-[#A3A3A3]">Polyrhythm Ratio
            <select value={ratio} onChange={(e) => setRatio(e.target.value)} className={FIELD + ' mt-1'}>
              <option value="3:2">3:2</option>
              <option value="4:3">4:3</option>
              <option value="5:4">5:4</option>
              <option value="7:4">7:4</option>
            </select>
          </label>
          <label className="text-xs text-[#A3A3A3]">Tempo: {polyBpm} BPM<input type="range" min={40} max={200} value={polyBpm} onChange={(e) => setPolyBpm(Number(e.target.value))} className="w-full" /></label>
        </div>
        <button type="button" onClick={() => void startPoly()} className={BTN_PRIMARY}>{active ? 'Stop Polyrhythm' : 'Play Polyrhythm'}</button>
        {status && <p role="status" className="text-xs text-[#CBD5E1]">{status}</p>}
      </section>
    );
  }

  // 11. Piano Chord Inversion & 12. 88-Key Piano Chart
  if (key === 'piano-chord-inversion-voicing-finder' || key === 'piano-key-frequency-midi-cents-tuning') {
    const playNotes = async (midis: number[], label: string) => {
      const ctx = await getAudioCtx();
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.15, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.0);
      g.connect(ctx.destination);
      for (const m of midis) {
        const osc = ctx.createOscillator();
        osc.type = 'triangle';
        osc.frequency.value = 440 * Math.pow(2, (m - 69) / 12);
        osc.connect(g);
        osc.start();
        osc.stop(ctx.currentTime + 1.05);
      }
      setLastKeyInfo(label);
    };

    if (key === 'piano-chord-inversion-voicing-finder') {
      const rootIdx = NOTE_NAMES.indexOf(chordRoot);
      const intervals = chordQuality === 'major' ? [0, 4, 7] : chordQuality === 'minor' ? [0, 3, 7] : [0, 4, 7, 10];
      const base = intervals.map((iv) => 60 + rootIdx + iv);
      for (let i = 0; i < inversion; i++) {
        const first = base.shift();
        if (first !== undefined) base.push(first + 12);
      }
      const names = base.map((m) => `${NOTE_NAMES[m % 12]}${Math.floor(m / 12) - 1}`);
      return (
        <section className={PANEL}>
          <div className="grid gap-3 sm:grid-cols-3">
            <select value={chordRoot} onChange={(e) => setChordRoot(e.target.value)} className={FIELD}>{NOTE_NAMES.map((n) => <option key={n} value={n}>{n}</option>)}</select>
            <select value={chordQuality} onChange={(e) => setChordQuality(e.target.value as 'major' | 'minor' | 'dom7')} className={FIELD}><option value="major">Major</option><option value="minor">Minor</option><option value="dom7">Dominant 7th</option></select>
            <select value={inversion} onChange={(e) => setInversion(Number(e.target.value))} className={FIELD}><option value={0}>Root Position</option><option value={1}>1st Inversion</option><option value={2}>2nd Inversion</option></select>
          </div>
          <div className="rounded-lg bg-[#0E1116] p-3 text-sm text-white">Voicing Notes: <strong>{names.join(' – ')}</strong></div>
          <button type="button" onClick={() => void playNotes(base, names.join(' '))} className={BTN_PRIMARY}>Play Chord Voicing</button>
          {lastKeyInfo && <p className="text-xs text-[#CBD5E1]">Played: {lastKeyInfo}</p>}
        </section>
      );
    }

    return (
      <section className={PANEL}>
        <div className="flex flex-wrap gap-1.5">
          {Array.from({ length: 24 }, (_, idx) => 48 + idx).map((midi) => {
            const name = `${NOTE_NAMES[midi % 12]}${Math.floor(midi / 12) - 1}`;
            const hz = (440 * Math.pow(2, (midi - 69) / 12)).toFixed(2);
            return (
              <button key={midi} type="button" onClick={() => void playNotes([midi], `${name} · MIDI ${midi} · ${hz} Hz`)} className={BTN_SECONDARY + ' px-2.5 py-3 text-xs font-mono'}>
                {name}
              </button>
            );
          })}
        </div>
        <div className="rounded-lg bg-[#0E1116] p-3 text-xs text-white">{lastKeyInfo || 'Click any piano key to hear pitch and inspect MIDI / Hz.'}</div>
      </section>
    );
  }

  // 13. SRT Dual-Language Merger & Sync
  if (key === 'srt-subtitle-timing-sync-merger-split') {
    const runSrt = (mode: 'shift' | 'merge') => {
      const shiftedA = srtA.replace(/(\d{2}:\d{2}:\d{2},\d{3})\s*-->\s*(\d{2}:\d{2}:\d{2},\d{3})/g, (_, s, e) => `${shiftSrtTimestamp(s, shiftMs)} --> ${shiftSrtTimestamp(e, shiftMs)}`);
      setSrtOut(mode === 'shift' ? shiftedA : `${shiftedA.trim()}\n\n${srtB.trim()}`);
    };
    return (
      <section className={PANEL}>
        <div className="grid gap-3 md:grid-cols-2">
          <textarea value={srtA} onChange={(e) => setSrtA(e.target.value)} rows={5} className={FIELD + ' font-mono text-xs'} />
          <textarea value={srtB} onChange={(e) => setSrtB(e.target.value)} rows={5} className={FIELD + ' font-mono text-xs'} />
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <label className="text-xs text-[#A3A3A3]">Time Shift (ms):<input type="number" value={shiftMs} onChange={(e) => setShiftMs(Number(e.target.value))} className={FIELD + ' w-28 ml-2 inline-block'} /></label>
          <button type="button" onClick={() => runSrt('shift')} className={BTN_PRIMARY}>Shift Timestamps</button>
          <button type="button" onClick={() => runSrt('merge')} className={BTN_SECONDARY}>Merge Dual-Language</button>
        </div>
        {srtOut && <pre className="rounded-lg bg-[#0E1116] p-3 text-xs text-[#CBD5E1] overflow-x-auto">{srtOut}</pre>}
      </section>
    );
  }

  // 14. YouTube Thumbnail Safezone Preview
  if (key === 'youtube-thumbnail-title-safezone-preview') {
    const onImg = (e: ChangeEvent<HTMLInputElement>) => {
      const f = e.target.files?.[0];
      if (f) setYtThumbUrl(URL.createObjectURL(f));
    };
    return (
      <section className={PANEL}>
        <div className="grid gap-3 sm:grid-cols-2">
          <input type="file" accept="image/*" onChange={onImg} className={FIELD} />
          <input value={ytTitle} onChange={(e) => setYtTitle(e.target.value)} placeholder="Video Title" className={FIELD} />
        </div>
        <div className="max-w-sm rounded-xl border border-white/10 bg-[#0E1116] overflow-hidden">
          <div className="relative aspect-video bg-[#1A1D24] flex items-center justify-center">
            {ytThumbUrl ? <img src={ytThumbUrl} alt="Thumbnail preview" className="h-full w-full object-cover" /> : <span className="text-xs text-[#7B8598]">16:9 Thumbnail Preview</span>}
            <span className="absolute bottom-2 right-2 rounded bg-black/85 px-1.5 py-0.5 text-[11px] font-semibold text-white">12:48</span>
          </div>
          <div className="p-3">
            <div className="text-sm font-semibold text-white line-clamp-2">{ytTitle}</div>
            <div className="mt-1 text-xs text-[#7B8598]">{ytChannel} · 12K views</div>
          </div>
        </div>
      </section>
    );
  }

  // 15. Pomodoro + Ambient Brown/Pink Noise
  if (key === 'pomodoro-ambient-brown-pink-noise-gen') {
    const togglePomo = async () => {
      if (active) { stopAll(); return; }
      setActive(true);
      timerRef.current = window.setInterval(() => setPomoSec((s) => (s > 0 ? s - 1 : 0)), 1000);
      if (pomoNoise !== 'none') {
        const ctx = await getAudioCtx();
        const len = ctx.sampleRate * 2;
        const buf = ctx.createBuffer(1, len, ctx.sampleRate);
        const d = buf.getChannelData(0);
        let last = 0;
        for (let i = 0; i < len; i++) {
          const w = Math.random() * 2 - 1;
          last = (last + 0.02 * w) / 1.02;
          d[i] = pomoNoise === 'brown' ? last * 0.7 : w * 0.08;
        }
        const src = ctx.createBufferSource();
        src.buffer = buf;
        src.loop = true;
        src.connect(ctx.destination);
        src.start();
        noiseSrcRef.current = src;
      }
    };
    return (
      <section className={PANEL}>
        <div className="text-4xl font-mono font-bold text-white">{formatClock(pomoSec)}</div>
        <div className="flex flex-wrap gap-2 items-center">
          <select value={pomoNoise} onChange={(e) => setPomoNoise(e.target.value as 'none' | 'pink' | 'brown')} className={FIELD + ' w-44'}>
            <option value="brown">Brown Noise</option>
            <option value="pink">Pink Noise</option>
            <option value="none">Timer Only</option>
          </select>
          <button type="button" onClick={() => void togglePomo()} className={BTN_PRIMARY}>{active ? 'Pause Session' : 'Start Focus + Noise'}</button>
          <button type="button" onClick={() => { stopAll(); setPomoSec(25 * 60); }} className={BTN_SECONDARY}>Reset 25:00</button>
        </div>
      </section>
    );
  }

  // 16. Fischer & Bronstein Chess Clock (kept live at its URL)
  const switchChessTurn = () => {
    if (timerRef.current) window.clearInterval(timerRef.current);
    const nextTurn: 1 | 2 = turn === 1 ? 2 : 1;
    if (turn === 1) setP1Sec((s) => s + incSec);
    if (turn === 2) setP2Sec((s) => s + incSec);
    setTurn(nextTurn);
    timerRef.current = window.setInterval(() => {
      if (nextTurn === 1) setP1Sec((s) => Math.max(0, s - 1));
      else setP2Sec((s) => Math.max(0, s - 1));
    }, 1000);
  };
  return (
    <section className={PANEL}>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="text-xs text-[#A3A3A3]">Base Minutes<input type="number" min={1} max={120} value={baseMin} onChange={(e) => { const m = Number(e.target.value); setBaseMin(m); setP1Sec(m * 60); setP2Sec(m * 60); }} className={FIELD + ' mt-1'} /></label>
        <label className="text-xs text-[#A3A3A3]">Fischer Increment (s)<input type="number" min={0} max={60} value={incSec} onChange={(e) => setIncSec(Number(e.target.value))} className={FIELD + ' mt-1'} /></label>
      </div>
      <div className="grid grid-cols-2 gap-3 text-center">
        <div className={`rounded-xl p-5 border ${turn === 1 ? 'border-[#FF0033] bg-[#FF0033]/10' : 'border-white/10 bg-[#0E1116]'}`}><div className="text-xs text-[#7B8598]">Player 1</div><div className="mt-1 text-3xl font-mono font-bold text-white">{formatClock(p1Sec)}</div></div>
        <div className={`rounded-xl p-5 border ${turn === 2 ? 'border-[#FF0033] bg-[#FF0033]/10' : 'border-white/10 bg-[#0E1116]'}`}><div className="text-xs text-[#7B8598]">Player 2</div><div className="mt-1 text-3xl font-mono font-bold text-white">{formatClock(p2Sec)}</div></div>
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={switchChessTurn} className={BTN_PRIMARY}>{turn ? 'Switch Turn (+Increment)' : 'Start Player 1'}</button>
        <button type="button" onClick={() => { if (timerRef.current) window.clearInterval(timerRef.current); setTurn(null); }} className={BTN_SECONDARY}>Pause</button>
        <button type="button" onClick={() => { if (timerRef.current) window.clearInterval(timerRef.current); setTurn(null); setP1Sec(baseMin * 60); setP2Sec(baseMin * 60); }} className={BTN_SECONDARY}>Reset</button>
      </div>
    </section>
  );
}
