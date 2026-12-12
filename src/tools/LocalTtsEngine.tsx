import { useEffect, useMemo, useRef, useState } from 'react';
import type { ToolEngineProps } from '@/src/types/tool';

type BrowserVoice = SpeechSynthesisVoice;

const panel = 'rounded-xl border border-white/[0.08] bg-[#14181F] p-4 sm:p-5 space-y-4';
const field = 'w-full rounded-lg border border-white/[0.1] bg-[#0E1116] px-3 py-2.5 text-sm text-[#E6E9EF] focus:border-[#38BDF8] focus:outline-none';
const primary = 'rounded-lg bg-[#38BDF8] px-4 py-2.5 text-sm font-semibold text-[#081018] disabled:opacity-40';
const secondary = 'rounded-lg border border-white/10 px-4 py-2.5 text-sm text-[#CBD5E1] disabled:opacity-40';

export default function LocalTtsEngine({ tool }: ToolEngineProps) {
  const [text, setText] = useState('');
  const [voices, setVoices] = useState<BrowserVoice[]>([]);
  const [voiceURI, setVoiceURI] = useState('');
  const [rate, setRate] = useState(1);
  const [pitch, setPitch] = useState(1);
  const [volume, setVolume] = useState(1);
  const [status, setStatus] = useState('Loading voices available in this browser…');
  const [speaking, setSpeaking] = useState(false);
  const [paused, setPaused] = useState(false);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  const selectedVoice = useMemo(
    () => voices.find((voice) => voice.voiceURI === voiceURI) ?? voices.find((voice) => voice.default) ?? voices[0],
    [voices, voiceURI],
  );

  useEffect(() => {
    if (!('speechSynthesis' in window) || !('SpeechSynthesisUtterance' in window)) {
      setStatus('Web Speech TTS is not supported in this browser. Try a recent version of Chrome or Edge.');
      return;
    }

    const loadVoices = () => {
      const available = window.speechSynthesis.getVoices();
      setVoices(available);
      setVoiceURI((current) => current || available.find((voice) => voice.default)?.voiceURI || available[0]?.voiceURI || '');
      setStatus(available.length ? 'Ready. Choose a voice and press Speak.' : 'No system voices found. Install a voice in your device/browser settings and retry.');
    };

    loadVoices();
    window.speechSynthesis.addEventListener('voiceschanged', loadVoices);
    return () => {
      window.speechSynthesis.removeEventListener('voiceschanged', loadVoices);
      window.speechSynthesis.cancel();
    };
  }, []);

  useEffect(() => () => {
    window.speechSynthesis?.cancel();
  }, []);

  const speak = () => {
    const clean = text.trim();
    if (!clean) {
      setStatus('Enter some text first.');
      return;
    }
    if (!('speechSynthesis' in window)) {
      setStatus('Web Speech TTS is not supported in this browser.');
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(clean);
    if (selectedVoice) {
      utterance.voice = selectedVoice;
      utterance.lang = selectedVoice.lang;
    }
    utterance.rate = rate;
    utterance.pitch = pitch;
    utterance.volume = volume;
    utterance.onstart = () => {
      setSpeaking(true);
      setPaused(false);
      setStatus('Speaking…');
    };
    utterance.onend = () => {
      setSpeaking(false);
      setPaused(false);
      setStatus('Speech finished.');
    };
    utterance.onerror = (event) => {
      setSpeaking(false);
      setPaused(false);
      setStatus(`Speech error: ${event.error}. Check that the selected system voice is available.`);
    };
    utterance.onpause = () => setPaused(true);
    utterance.onresume = () => setPaused(false);
    utteranceRef.current = utterance;
    window.speechSynthesis.speak(utterance);
  };

  const pause = () => {
    window.speechSynthesis.pause();
    setPaused(true);
    setStatus('Speech paused.');
  };

  const resume = () => {
    window.speechSynthesis.resume();
    setPaused(false);
    setStatus('Speech resumed.');
  };

  const stop = () => {
    window.speechSynthesis.cancel();
    utteranceRef.current = null;
    setSpeaking(false);
    setPaused(false);
    setStatus('Speech stopped.');
  };

  return <section className={panel}>
    <div>
      <h2 className="text-sm font-semibold text-white">{tool.name}</h2>
      <p className="mt-1 text-xs text-[#94A3B8]">Browser Web Speech TTS · Uses voices installed on your device · No model download or API key</p>
    </div>

    <label className="block text-xs text-[#94A3B8]">Available browser voices
      <select className={field + ' mt-2'} value={voiceURI} disabled={!voices.length || speaking} onChange={(event) => setVoiceURI(event.target.value)}>
        {voices.length === 0 && <option value="">No voices available</option>}
        {voices.map((voice) => <option key={voice.voiceURI} value={voice.voiceURI}>{voice.name} ({voice.lang}){voice.default ? ' · Default' : ''}</option>)}
      </select>
    </label>

    {selectedVoice && <p className="text-[11px] text-[#7B8598]">Selected: {selectedVoice.name} · {selectedVoice.lang}{selectedVoice.localService ? ' · Device voice' : ' · Network voice'}</p>}

    <label className="block text-xs text-[#94A3B8]">Text ({text.length}/5,000)
      <textarea className={field + ' mt-2 min-h-40 resize-y'} maxLength={5000} value={text} onChange={(event) => setText(event.target.value)} placeholder="हिन्दी या English text लिखें…" />
    </label>

    <div className="grid gap-4 sm:grid-cols-3">
      <label className="block text-xs text-[#CBD5E1]">Speed <span className="float-right text-[#38BDF8]">{rate.toFixed(1)}×</span>
        <input className="mt-3 w-full accent-[#38BDF8]" type="range" min="0.5" max="2" step="0.1" value={rate} onChange={(event) => setRate(Number(event.target.value))} />
        <span className="mt-1 flex justify-between text-[10px] text-[#7B8598]"><span>Slow</span><span>Fast</span></span>
      </label>
      <label className="block text-xs text-[#CBD5E1]">Pitch <span className="float-right text-[#38BDF8]">{pitch.toFixed(1)}</span>
        <input className="mt-3 w-full accent-[#38BDF8]" type="range" min="0" max="2" step="0.1" value={pitch} onChange={(event) => setPitch(Number(event.target.value))} />
        <span className="mt-1 flex justify-between text-[10px] text-[#7B8598]"><span>Low</span><span>High</span></span>
      </label>
      <label className="block text-xs text-[#CBD5E1]">Volume <span className="float-right text-[#38BDF8]">{Math.round(volume * 100)}%</span>
        <input className="mt-3 w-full accent-[#38BDF8]" type="range" min="0" max="1" step="0.05" value={volume} onChange={(event) => setVolume(Number(event.target.value))} />
        <span className="mt-1 flex justify-between text-[10px] text-[#7B8598]"><span>Quiet</span><span>Loud</span></span>
      </label>
    </div>

    <div className="flex flex-wrap gap-2">
      <button className={primary} disabled={!text.trim() || !voices.length} onClick={speak}>Speak</button>
      <button className={secondary} disabled={!speaking || paused} onClick={pause}>Pause</button>
      <button className={secondary} disabled={!speaking || !paused} onClick={resume}>Resume</button>
      <button className={secondary} disabled={!speaking} onClick={stop}>Stop</button>
      <button className={secondary} disabled={!text} onClick={() => { stop(); setText(''); setStatus('Text cleared.'); }}>Clear</button>
    </div>

    <p role="status" aria-live="polite" className="text-xs text-[#CBD5E1]">{status}</p>
    <p className="text-[11px] leading-relaxed text-[#7B8598]">Voice availability and pronunciation depend on your browser and operating system. Add Hindi or other language voices in your device settings if they are missing. This browser API plays speech directly; it does not provide a standard MP3/WAV download.</p>
  </section>;
}
