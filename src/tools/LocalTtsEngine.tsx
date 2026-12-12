import { useEffect, useRef, useState } from 'react';
import type { ToolEngineProps } from '@/src/types/tool';

type PiperProgress = { loaded?: number; total?: number; url?: string };
type PiperModule = {
  predict: (input: { text: string; voiceId: string }, onProgress?: (progress: PiperProgress) => void) => Promise<Blob>;
  stored?: () => Promise<string[]>;
  PATH_MAP?: Record<string, string>;
};

const OFFICIAL_VOICE_BASE = 'https://huggingface.co/rhasspy/piper-voices/resolve/main';
const VOICES = [
  { id: 'hi_IN-pratham-medium', label: 'Hindi · Pratham (Male)' },
  { id: 'hi_IN-priyamvada-medium', label: 'Hindi · Priyamvada (Female)' },
  { id: 'hi_IN-rohan-medium', label: 'Hindi · Rohan (Male)' },
  { id: 'en_US-hfc_female-medium', label: 'English · HFC (Female)' },
  { id: 'en_US-lessac-medium', label: 'English · Lessac (Female)' },
];

const MODEL_PATHS: Record<string, string> = {
  'hi_IN-pratham-medium': 'hi/hi_IN/pratham/medium/hi_IN-pratham-medium.onnx',
  'hi_IN-priyamvada-medium': 'hi/hi_IN/priyamvada/medium/hi_IN-priyamvada-medium.onnx',
  'hi_IN-rohan-medium': 'hi/hi_IN/rohan/medium/hi_IN-rohan-medium.onnx',
  'en_US-hfc_female-medium': 'en/en_US/hfc_female/medium/en_US-hfc_female-medium.onnx',
  'en_US-lessac-medium': 'en/en_US/lessac/medium/en_US-lessac-medium.onnx',
};

// The library's bundled map points at an older model mirror. Map these known
// official voice IDs to the current, MIT-licensed rhasspy model repository.
function configureOfficialVoiceModels(piper: PiperModule) {
  if (!piper.PATH_MAP) throw new Error('This Piper runtime does not expose its voice map. Update the TTS runtime dependency.');
  for (const [voiceId, modelPath] of Object.entries(MODEL_PATHS)) {
    piper.PATH_MAP[voiceId] = `../../../../rhasspy/piper-voices/resolve/main/${modelPath}`;
  }
}

const panel = 'rounded-xl border border-white/[0.08] bg-[#14181F] p-4 sm:p-5 space-y-4';
const field = 'w-full rounded-lg border border-white/[0.1] bg-[#0E1116] px-3 py-2.5 text-sm text-[#E6E9EF] focus:border-[#38BDF8] focus:outline-none';
const button = 'rounded-lg bg-[#38BDF8] px-4 py-2.5 text-sm font-semibold text-[#081018] disabled:opacity-40';

export default function LocalTtsEngine({ tool }: ToolEngineProps) {
  const [text, setText] = useState('');
  const [voiceId, setVoiceId] = useState(VOICES[0].id);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('Choose a Hindi or English voice and generate speech. First use downloads the selected model (~60–65 MB).');
  const [audioUrl, setAudioUrl] = useState('');
  const [cachedVoices, setCachedVoices] = useState<string[]>([]);
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    let active = true;
    import('@mintplex-labs/piper-tts-web')
      .then((module) => {
        const piper = module as unknown as PiperModule;
        configureOfficialVoiceModels(piper);
        return piper.stored?.();
      })
      .then((voices) => { if (active && voices) setCachedVoices(voices); })
      .catch(() => { if (active) setStatus('Piper runtime will initialize when you generate speech.'); });
    return () => { active = false; };
  }, []);

  const generate = async () => {
    const clean = text.trim();
    if (!clean) { setStatus('Enter some text first.'); return; }
    if (clean.length > 2500) { setStatus('Keep text within 2,500 characters for this first version.'); return; }
    setBusy(true);
    setStatus('Preparing Piper runtime…');
    try {
      const piper = await import('@mintplex-labs/piper-tts-web') as unknown as PiperModule;
      configureOfficialVoiceModels(piper);
      const wav = await piper.predict({ text: clean, voiceId }, (progress) => {
        if (progress.total && progress.loaded !== undefined) {
          const percent = Math.min(100, Math.round(progress.loaded / progress.total * 100));
          setStatus(`Downloading voice model… ${percent}%`);
        } else setStatus('Downloading voice model from Hugging Face…');
      });
      if (!(wav instanceof Blob) || wav.size === 0) throw new Error('The TTS engine returned an empty audio file.');
      const nextUrl = URL.createObjectURL(wav);
      setAudioUrl((previous) => { if (previous) URL.revokeObjectURL(previous); return nextUrl; });
      const stored = await piper.stored?.();
      if (stored) setCachedVoices(stored);
      setStatus('Speech generated locally. Play it or download the WAV file.');
    } catch (error) {
      const detail = error instanceof Error ? error.message : String(error);
      setStatus(`Generation failed: ${detail}. Check your connection and retry. If the download is blocked, allow huggingface.co and cdn.jsdelivr.net.`);
    } finally { setBusy(false); }
  };

  return <section className={panel}>
    <div><h2 className="text-sm font-semibold text-white">{tool.name}</h2><p className="mt-1 text-xs text-[#94A3B8]">Piper neural TTS · ONNX Runtime Web · Browser-side synthesis</p></div>
    <label className="block text-xs text-[#94A3B8]">Text ({text.length}/2,500)
      <textarea className={field + ' mt-2 min-h-40 resize-y'} maxLength={2500} value={text} onChange={(event) => setText(event.target.value)} placeholder="हिन्दी या English text लिखें…" />
    </label>
    <label className="block text-xs text-[#94A3B8]">Voice
      <select className={field + ' mt-2'} value={voiceId} onChange={(event) => setVoiceId(event.target.value)}>
        {VOICES.map((voice) => <option key={voice.id} value={voice.id}>{voice.label}{cachedVoices.includes(voice.id) ? ' · Cached' : ''}</option>)}
      </select>
    </label>
    <div className="flex flex-wrap gap-2">
      <button className={button} disabled={busy || !text.trim()} onClick={generate}>{busy ? 'Generating…' : 'Generate speech'}</button>
      <button className="rounded-lg border border-white/10 px-4 py-2.5 text-sm text-[#CBD5E1]" disabled={!text} onClick={() => { setText(''); setStatus('Text cleared.'); }}>Clear text</button>
    </div>
    {audioUrl && <div className="space-y-2 rounded-lg bg-[#0E1116] p-3"><audio ref={audioRef} className="w-full" controls src={audioUrl} /><a className="inline-flex rounded-lg border border-white/10 px-4 py-2 text-sm text-[#E6E9EF]" href={audioUrl} download="arnzo-local-tts.wav">Download WAV</a></div>}
    <p role="status" aria-live="polite" className="text-xs text-[#CBD5E1]">{status}</p>
    <p className="text-[11px] leading-relaxed text-[#7B8598]">Speech is generated in your browser. Voice models are downloaded from the official Piper Hugging Face repository on first use and cached locally where browser storage permits. Text is not uploaded to ARNZO. First download is approximately 60–65 MB per voice.</p>
  </section>;
}
