import { useEffect, useRef, useState } from 'react';
import type { ToolEngineProps } from '@/src/types/tool';

type PiperProgress = { loaded?: number; total?: number; url?: string };
type PiperModule = {
  predict: (input: { text: string; voiceId: string }, onProgress?: (progress: PiperProgress) => void) => Promise<Blob>;
  download: (voiceId: string, onProgress?: (progress: PiperProgress) => void) => Promise<void>;
  stored: () => Promise<string[]>;
  PATH_MAP: Record<string, string>;
};

const VOICES = [
  { id: 'hi_IN-pratham-medium', label: 'Hindi · Pratham (Male)', size: 'size varies' },
  { id: 'hi_IN-priyamvada-medium', label: 'Hindi · Priyamvada (Female)', size: 'size varies' },
  { id: 'hi_IN-rohan-medium', label: 'Hindi · Rohan (Male)', size: 'size varies' },
  { id: 'en_US-hfc_female-medium', label: 'English · HFC (Female)', size: 'size varies' },
  { id: 'en_US-lessac-medium', label: 'English · Lessac (Female)', size: 'size varies' },
];

const MODEL_PATHS: Record<string, string> = {
  'hi_IN-pratham-medium': 'hi/hi_IN/pratham/medium/hi_IN-pratham-medium.onnx',
  'hi_IN-priyamvada-medium': 'hi/hi_IN/priyamvada/medium/hi_IN-priyamvada-medium.onnx',
  'hi_IN-rohan-medium': 'hi/hi_IN/rohan/medium/hi_IN-rohan-medium.onnx',
  'en_US-hfc_female-medium': 'en/en_US/hfc_female/medium/en_US-hfc_female-medium.onnx',
  'en_US-lessac-medium': 'en/en_US/lessac/medium/en_US-lessac-medium.onnx',
};

function configureOfficialVoiceModels(piper: PiperModule) {
  if (!piper.PATH_MAP) throw new Error('Piper runtime voice map is unavailable. Update the TTS runtime dependency.');
  for (const [voiceId, modelPath] of Object.entries(MODEL_PATHS)) {
    piper.PATH_MAP[voiceId] = `../../../../rhasspy/piper-voices/resolve/main/${modelPath}`;
  }
}

const panel = 'rounded-xl border border-white/[0.08] bg-[#14181F] p-4 sm:p-5 space-y-4';
const field = 'w-full rounded-lg border border-white/[0.1] bg-[#0E1116] px-3 py-2.5 text-sm text-[#E6E9EF] focus:border-[#38BDF8] focus:outline-none';
const primary = 'rounded-lg bg-[#38BDF8] px-4 py-2.5 text-sm font-semibold text-[#081018] disabled:opacity-40';
const secondary = 'rounded-lg border border-white/10 px-4 py-2.5 text-sm text-[#CBD5E1] disabled:opacity-40';

export default function LocalTtsEngine({ tool }: ToolEngineProps) {
  const [text, setText] = useState('');
  const [voiceId, setVoiceId] = useState(VOICES[0].id);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('Select a voice, download its model once, then generate speech.');
  const [audioUrl, setAudioUrl] = useState('');
  const [cachedVoices, setCachedVoices] = useState<string[]>([]);
  const [progress, setProgress] = useState(0);
  const audioRef = useRef<HTMLAudioElement>(null);
  const selectedVoice = VOICES.find((voice) => voice.id === voiceId)!;
  const isCached = cachedVoices.includes(voiceId);

  const refreshCache = async (piper: PiperModule) => {
    const stored = await piper.stored();
    setCachedVoices(stored);
    return stored;
  };

  useEffect(() => {
    let active = true;
    import('@mintplex-labs/piper-tts-web')
      .then(async (module) => {
        const piper = module as unknown as PiperModule;
        configureOfficialVoiceModels(piper);
        const stored = await piper.stored();
        if (active) setCachedVoices(stored);
      })
      .catch(() => {
        if (active) setStatus('Browser storage is unavailable or Piper could not initialize. Use a supported Chromium browser and allow site storage.');
      });
    return () => {
      active = false;
      if (audioUrl) URL.revokeObjectURL(audioUrl);
    };
  }, [audioUrl]);

  const downloadModel = async () => {
    setBusy(true);
    setProgress(0);
    setStatus(`Downloading ${selectedVoice.label} model… Keep this tab open.`);
    try {
      const piper = await import('@mintplex-labs/piper-tts-web') as unknown as PiperModule;
      configureOfficialVoiceModels(piper);
      // Download and persist both files ourselves. The upstream helper does not await
      // its OPFS writes, so it can report completion before the model is actually stored.
      const modelPath = MODEL_PATHS[voiceId];
      const modelUrl = new URL(`../../../../rhasspy/piper-voices/resolve/main/${modelPath}`, 'https://huggingface.co/diffusionstudio/piper-voices/resolve/main/').toString();
      const metadataUrl = `${modelUrl}.json`;
      const opfs = await (navigator.storage as Storage & { getDirectory: () => Promise<any> }).getDirectory();
      const directory = await opfs.getDirectoryHandle('piper', { create: true });

      const saveResponse = async (url: string, reportProgress: boolean) => {
        const response = await fetch(url);
        if (!response.ok || !response.body) {
          throw new Error(`Model server returned HTTP ${response.status} for ${url.split('/').pop()}`);
        }
        const fileName = new URL(url).pathname.split('/').pop();
        if (!fileName) throw new Error('Invalid model file name.');
        const file = await directory.getFileHandle(fileName, { create: true });
        const writable = await file.createWritable();
        const reader = response.body.getReader();
        const total = Number(response.headers.get('Content-Length') || 0);
        let loaded = 0;
        try {
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            await writable.write(value);
            loaded += value.byteLength;
            if (reportProgress && total > 0) {
              const percent = Math.min(99, Math.round((loaded / total) * 100));
              setProgress(percent);
              setStatus(`Downloading voice model… ${percent}%`);
            }
          }
          await writable.close();
        } catch (error) {
          await writable.abort().catch(() => undefined);
          throw error;
        }
      };

      await saveResponse(modelUrl, true);
      await saveResponse(metadataUrl, false);
      const stored = await refreshCache(piper);
      if (!stored.includes(voiceId)) throw new Error('Download finished but model was not found in browser storage. Check available storage and retry.');
      setProgress(100);
      setStatus(`${selectedVoice.label} is downloaded and cached on this browser. You can now generate speech.`);
    } catch (error) {
      const detail = error instanceof Error ? error.message : String(error);
      setStatus(`Model download failed: ${detail}. Check connection and allow huggingface.co access, then retry.`);
    } finally {
      setBusy(false);
    }
  };

  const generate = async () => {
    const clean = text.trim();
    if (!clean) { setStatus('Enter some text first.'); return; }
    if (clean.length > 2500) { setStatus('Keep text within 2,500 characters.'); return; }
    if (!isCached) { setStatus('Download the selected voice model before generating speech.'); return; }
    setBusy(true);
    setStatus('Generating speech locally in your browser…');
    try {
      const piper = await import('@mintplex-labs/piper-tts-web') as unknown as PiperModule;
      configureOfficialVoiceModels(piper);
      const wav = await piper.predict({ text: clean, voiceId });
      if (!(wav instanceof Blob) || wav.size === 0) throw new Error('TTS returned an empty audio file.');
      const nextUrl = URL.createObjectURL(wav);
      setAudioUrl((previous) => { if (previous) URL.revokeObjectURL(previous); return nextUrl; });
      setStatus('Speech generated. Play it or download the WAV file.');
    } catch (error) {
      const detail = error instanceof Error ? error.message : String(error);
      setStatus(`Speech generation failed: ${detail}. Retry after confirming the model is cached.`);
    } finally { setBusy(false); }
  };

  return <section className={panel}>
    <div><h2 className="text-sm font-semibold text-white">{tool.name}</h2><p className="mt-1 text-xs text-[#94A3B8]">Piper neural TTS · ONNX Runtime Web · Browser-side synthesis</p></div>
    <label className="block text-xs text-[#94A3B8]">Voice model
      <select className={field + ' mt-2'} value={voiceId} disabled={busy} onChange={(event) => { setVoiceId(event.target.value); setProgress(0); setStatus('Check the selected voice model status, then download if needed.'); }}>
        {VOICES.map((voice) => <option key={voice.id} value={voice.id}>{voice.label} · {voice.size}{cachedVoices.includes(voice.id) ? ' · Downloaded' : ' · Not downloaded'}</option>)}
      </select>
    </label>
    <div className="rounded-lg border border-white/[0.08] bg-[#0E1116] p-3 space-y-2">
      <div className="flex items-center justify-between gap-3 text-xs"><span className="text-[#CBD5E1]">{selectedVoice.label}</span><span className={isCached ? 'text-emerald-400' : 'text-amber-300'}>{isCached ? 'Downloaded' : 'Not downloaded'}</span></div>
      {busy && <div className="h-2 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-[#38BDF8] transition-all" style={{ width: progress + '%' }} /></div>}
      <div className="flex flex-wrap items-center gap-2">
        <button className={secondary} disabled={busy || isCached} onClick={downloadModel}>{busy ? 'Please wait…' : isCached ? 'Model downloaded' : 'Download voice model'}</button>
        {isCached && <span className="text-xs text-emerald-400">Ready for offline inference*</span>}
      </div>
      <p className="text-[11px] text-[#7B8598]">Download once per browser/device. Uses local browser storage (OPFS).</p>
    </div>
    <label className="block text-xs text-[#94A3B8]">Text ({text.length}/2,500)
      <textarea className={field + ' mt-2 min-h-40 resize-y'} maxLength={2500} value={text} onChange={(event) => setText(event.target.value)} placeholder="हिन्दी या English text लिखें…" />
    </label>
    <div className="flex flex-wrap gap-2">
      <button className={primary} disabled={busy || !text.trim() || !isCached} onClick={generate}>{busy ? 'Processing…' : 'Generate speech'}</button>
      <button className={secondary} disabled={!text || busy} onClick={() => { setText(''); setStatus('Text cleared.'); }}>Clear text</button>
    </div>
    {audioUrl && <div className="space-y-2 rounded-lg bg-[#0E1116] p-3"><audio ref={audioRef} className="w-full" controls src={audioUrl} /><a className={secondary + ' inline-flex'} href={audioUrl} download="arnzo-local-tts.wav">Download WAV</a></div>}
    <p role="status" aria-live="polite" className="text-xs text-[#CBD5E1]">{status}</p>
    <p className="text-[11px] leading-relaxed text-[#7B8598]">Text is synthesized in your browser and is not uploaded to ARNZO. Model downloads require internet. *Cached models remain available offline while browser storage is retained and the required ONNX/WASM runtime assets are available.</p>
  </section>;
}
