import { useEffect, useMemo, useState } from 'react';
import type { MouseEvent } from 'react';
import type { ToolEngineProps } from '@/src/types/tool';

type DiffLine = { kind: 'same' | 'added' | 'removed'; text: string };
const panel = 'rounded-xl bg-[#14181F] border border-white/[0.08] p-4 sm:p-5 space-y-3';
const field = 'w-full rounded-lg bg-[#0E1116] border border-white/[0.1] px-3 py-2 text-sm text-[#E6E9EF] placeholder-[#64748B] focus:border-[#38BDF8] focus:outline-none';
const action = 'rounded-lg bg-[#38BDF8] px-3.5 py-2 text-xs font-semibold text-[#081018] hover:bg-[#7DD3FC] disabled:opacity-40';
const secondary = 'rounded-lg border border-white/[0.1] bg-[#1A2029] px-3 py-2 text-xs font-medium text-[#CBD5E1] hover:border-white/25';
const label = 'block text-xs font-medium text-[#94A3B8] mb-1.5';

function saveBlob(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function slugify(value: string) {
  return value.normalize('NFKD').toLowerCase().replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}
function hexRgb(hex: string): [number, number, number] {
  const raw = hex.replace('#', '');
  const full = raw.length === 3 ? raw.split('').map((c) => c + c).join('') : raw;
  const n = Number.parseInt(full, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function luminance(hex: string) {
  return hexRgb(hex).map((v) => { const s = v / 255; return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; })
    .reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
}
function contrast(a: string, b: string) {
  const x = luminance(a), y = luminance(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}
function markdownSlug(text: string) {
  return text.toLowerCase().trim().replace(/[^\p{L}\p{N}\s-]/gu, '').replace(/\s+/g, '-').replace(/-+/g, '-');
}
function makeDiff(left: string, right: string): { left: DiffLine[]; right: DiffLine[] } {
  const a = left.split('\n'), b = right.split('\n');
  if ((a.length + 1) * (b.length + 1) > 1_000_000) {
    const max = Math.max(a.length, b.length);
    return { left: Array.from({ length: max }, (_, i) => ({ kind: a[i] === b[i] ? 'same' : 'removed', text: a[i] ?? '' })), right: Array.from({ length: max }, (_, i) => ({ kind: a[i] === b[i] ? 'same' : 'added', text: b[i] ?? '' })) };
  }
  const dp = Array.from({ length: a.length + 1 }, () => new Uint32Array(b.length + 1));
  for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) dp[i][j] = a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
  const l: DiffLine[] = [], r: DiffLine[] = [];
  let i = 0, j = 0;
  while (i < a.length || j < b.length) {
    if (i < a.length && j < b.length && a[i] === b[j]) { l.push({ kind: 'same', text: a[i] }); r.push({ kind: 'same', text: b[j] }); i++; j++; }
    else if (j < b.length && (i === a.length || dp[i][j + 1] >= dp[i + 1][j])) { r.push({ kind: 'added', text: b[j++] }); }
    else { l.push({ kind: 'removed', text: a[i++] }); }
  }
  return { left: l, right: r };
}


function ExamPhotoCompressor() {
  const [file, setFile] = useState<File | null>(null);
  const [width, setWidth] = useState(200);
  const [height, setHeight] = useState(230);
  const [maxKb, setMaxKb] = useState(50);
  const [fit, setFit] = useState<'cover' | 'contain'>('cover');
  const [result, setResult] = useState<{ url: string; size: number; width: number; height: number } | null>(null);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  const exportImage = async () => {
    if (!file) { setMessage('Choose a photo or signature first.'); return; }
    setBusy(true); setMessage('Processing locally…');
    try {
      const src = URL.createObjectURL(file);
      try {
        const img = new Image(); img.src = src;
        await new Promise<void>((resolve, reject) => { img.onload = () => resolve(); img.onerror = () => reject(new Error('Image could not be opened.')); });
        const w = Math.max(1, Math.min(5000, Math.round(width)));
        const h = Math.max(1, Math.min(5000, Math.round(height)));
        const canvas = document.createElement('canvas'); canvas.width = w; canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('Canvas is not available.');
        ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0, 0, w, h);
        const scale = fit === 'cover' ? Math.max(w / img.naturalWidth, h / img.naturalHeight) : Math.min(w / img.naturalWidth, h / img.naturalHeight);
        const dw = img.naturalWidth * scale, dh = img.naturalHeight * scale;
        ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);
        const target = Math.max(1, maxKb) * 1024;
        let best: Blob | null = null;
        for (let pass = 0; pass < 16; pass++) {
          const quality = Math.max(0.12, 0.92 - pass * 0.055);
          const blob = await new Promise<Blob>((resolve, reject) => canvas.toBlob(v => v ? resolve(v) : reject(new Error('JPEG export failed.')), 'image/jpeg', quality));
          if (!best || blob.size < best.size) best = blob;
          if (blob.size <= target) { best = blob; break; }
          if (pass === 7 || pass === 11) {
            const factor = pass === 7 ? 0.85 : 0.75;
            const nw = Math.max(1, Math.round(canvas.width * factor)), nh = Math.max(1, Math.round(canvas.height * factor));
            const smaller = document.createElement('canvas'); smaller.width = nw; smaller.height = nh;
            const sctx = smaller.getContext('2d'); if (!sctx) break;
            sctx.fillStyle = '#FFFFFF'; sctx.fillRect(0, 0, nw, nh);
            sctx.imageSmoothingEnabled = true; sctx.imageSmoothingQuality = 'high';
            sctx.drawImage(canvas, 0, 0, nw, nh); canvas.width = nw; canvas.height = nh; ctx.drawImage(smaller, 0, 0);
          }
        }
        if (!best) throw new Error('Could not encode image.');
        if (result?.url) URL.revokeObjectURL(result.url);
        const url = URL.createObjectURL(best);
        setResult({ url, size: best.size, width: canvas.width, height: canvas.height });
        setMessage(best.size <= target ? 'Target file-size limit achieved.' : 'Could not reach the requested KB limit without more aggressive resizing. Current result is shown; reduce dimensions or raise the limit.');
      } finally { URL.revokeObjectURL(src); }
    } catch (e) { setMessage(e instanceof Error ? e.message : 'Image processing failed.'); }
    finally { setBusy(false); }
  };

  return <div className={panel}>
    <div><h2 className="text-sm font-semibold text-white">Exam photo & signature compressor</h2><p className="text-xs text-[#8A94A6] mt-1">Set the exact dimensions and file-size ceiling from the current recruitment notification. Output is JPEG.</p></div>
    <div><label className={label}>Photo / signature / thumb image</label><input className={field} type="file" accept="image/*" onChange={e => { setFile(e.target.files?.[0] ?? null); setResult(old => { if(old?.url) URL.revokeObjectURL(old.url); return null; }); }} /></div>
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
      <div><label className={label}>Width (px)</label><input className={field} type="number" min="1" max="5000" value={width} onChange={e=>setWidth(Number(e.target.value)||1)} /></div>
      <div><label className={label}>Height (px)</label><input className={field} type="number" min="1" max="5000" value={height} onChange={e=>setHeight(Number(e.target.value)||1)} /></div>
      <div><label className={label}>Max size (KB)</label><input className={field} type="number" min="1" max="5000" value={maxKb} onChange={e=>setMaxKb(Number(e.target.value)||1)} /></div>
      <div><label className={label}>Fit mode</label><select className={field} value={fit} onChange={e=>setFit(e.target.value as 'cover'|'contain')}><option value="cover">Crop to fill</option><option value="contain">Fit entire image</option></select></div>
    </div>
    <div className="flex flex-wrap gap-2 text-xs">
      {[['Photo 200×230 · 50 KB',200,230,50],['Photo 100×120 · 20 KB',100,120,20],['Signature 140×60 · 20 KB',140,60,20],['Thumb 240×240 · 50 KB',240,240,50]].map(([name,w,h,kb])=><button key={String(name)} className={secondary} onClick={()=>{setWidth(Number(w));setHeight(Number(h));setMaxKb(Number(kb));}}>{name}</button>)}
    </div>
    <button className={action} disabled={!file || busy} onClick={exportImage}>{busy ? 'Processing…' : 'Resize & compress'}</button>
    {message && <p role="status" className="text-xs text-[#CBD5E1]">{message}</p>}
    {result && <div className="space-y-2 rounded-lg border border-white/10 p-3"><img src={result.url} alt="Processed exam photo preview" className="max-h-48 mx-auto object-contain" /><p className="text-xs text-[#CBD5E1]">Output: {result.width}×{result.height}px · {(result.size/1024).toFixed(1)} KB</p><a className={action+' inline-block'} href={result.url} download={(file?.name.replace(/\.[^.]+$/,'')||'exam-image')+'-ready.jpg'}>Download JPEG</a></div>}
    <p className="text-[11px] text-[#7B8598]">Presets are examples, not official universal requirements. Always check the latest exam notice for photo size, signature dimensions, format, DPI, and background rules.</p>
  </div>;
}


function SoundCountdownTimer() {
  const [hours, setHours] = useState(0);
  const [minutes, setMinutes] = useState(5);
  const [seconds, setSeconds] = useState(0);
  const [remaining, setRemaining] = useState(300);
  const [running, setRunning] = useState(false);
  const [message, setMessage] = useState('Ready');
  const deadline = useMemo(() => ({ current: 0 }), []);
  const audioRef = useMemo(() => ({ current: null as AudioContext | null }), []);
  const intervalRef = useMemo(() => ({ current: 0 as number }), []);

  const clearTick = () => { if (intervalRef.current) window.clearInterval(intervalRef.current); intervalRef.current = 0; };
  const playAlarm = async () => {
    try {
      const AudioContextClass = window.AudioContext || (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioContextClass) { setMessage('Timer finished. This browser does not support Web Audio.'); return; }
      const audio = audioRef.current ?? new AudioContextClass();
      audioRef.current = audio;
      if (audio.state === 'suspended') await audio.resume();
      [0, 0.22, 0.44].forEach((offset) => {
        const oscillator = audio.createOscillator();
        const gain = audio.createGain();
        oscillator.type = 'sine';
        oscillator.frequency.value = 880;
        gain.gain.setValueAtTime(0.0001, audio.currentTime + offset);
        gain.gain.exponentialRampToValueAtTime(0.18, audio.currentTime + offset + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + offset + 0.18);
        oscillator.connect(gain); gain.connect(audio.destination);
        oscillator.start(audio.currentTime + offset); oscillator.stop(audio.currentTime + offset + 0.2);
      });
      setMessage('Time is up!');
    } catch { setMessage('Timer finished, but sound playback was blocked by the browser.'); }
  };
  const start = async () => {
    const total = remaining > 0 && !running ? remaining : Math.max(0, hours * 3600 + minutes * 60 + seconds);
    if (total <= 0) { setMessage('Set a duration greater than zero.'); return; }
    try {
      const AudioContextClass = window.AudioContext || (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AudioContextClass) { audioRef.current ??= new AudioContextClass(); if (audioRef.current.state === 'suspended') await audioRef.current.resume(); }
    } catch { /* countdown remains usable without sound */ }
    setRemaining(total); setRunning(true); setMessage('Counting down…');
    deadline.current = Date.now() + total * 1000;
    clearTick();
    intervalRef.current = window.setInterval(() => {
      const next = Math.max(0, Math.ceil((deadline.current - Date.now()) / 1000));
      setRemaining(next);
      if (next <= 0) { clearTick(); setRunning(false); void playAlarm(); }
    }, 200);
  };
  const pause = () => { clearTick(); setRunning(false); setMessage('Paused'); };
  const reset = () => { clearTick(); setRunning(false); const total = Math.max(0, hours * 3600 + minutes * 60 + seconds); setRemaining(total); setMessage('Ready'); };
  useEffect(() => () => { clearTick(); void audioRef.current?.close(); }, []);
  const display = (n: number) => String(n).padStart(2, '0');
  const shown = [Math.floor(remaining / 3600), Math.floor((remaining % 3600) / 60), remaining % 60];
  return <div className={panel}>
    <div><h2 className="text-sm font-semibold text-white">Sound countdown timer</h2><p className="text-xs text-[#8A94A6] mt-1">A local browser timer with an audible alarm at zero.</p></div>
    <div className="grid grid-cols-3 gap-3">
      {[['Hours',hours,setHours],['Minutes',minutes,setMinutes],['Seconds',seconds,setSeconds]].map(([name,value,setter])=><div key={String(name)}><label className={label}>{String(name)}</label><input className={field} type="number" min="0" max={name==='Hours'?99:59} disabled={running} value={Number(value)} onChange={e=>{const n=Math.max(0,Math.min(name==='Hours'?99:59,Number(e.target.value)||0)); (setter as (v:number)=>void)(n); setRemaining(Math.max(0,Number(name==='Hours'?n:hours)*3600+Number(name==='Minutes'?n:minutes)*60+Number(name==='Seconds'?n:seconds)));}} /></div>)}
    </div>
    <div className="rounded-xl bg-[#0E1116] py-7 text-center"><div className="font-mono text-5xl sm:text-6xl font-semibold tracking-wider text-white tabular-nums">{shown.map(display).join(':')}</div><p role="status" className="mt-3 text-xs text-[#94A3B8]">{message}</p></div>
    <div className="flex flex-wrap gap-2"><button className={action} disabled={running} onClick={()=>void start()}>{remaining>0 && remaining!==hours*3600+minutes*60+seconds?'Resume':'Start timer'}</button><button className={secondary} disabled={!running} onClick={pause}>Pause</button><button className={secondary} onClick={reset}>Reset</button></div>
    <p className="text-[11px] text-[#7B8598]">Keep this tab open and prevent device sleep for reliable timing. Sound depends on browser permissions and device volume.</p>
  </div>;
}


function readExifSummary(file: File): Promise<Array<[string, string]>> {
  return file.arrayBuffer().then((buffer) => {
    const view = new DataView(buffer);
    const bytes = new Uint8Array(buffer);
    const read16 = (o: number, le: boolean) => view.getUint16(o, le);
    const read32 = (o: number, le: boolean) => view.getUint32(o, le);
    const decode = (offset: number, length: number) => new TextDecoder().decode(bytes.slice(offset, offset + length)).replace(/\0+$/g, '').trim();
    let exif = -1;
    if (view.byteLength < 4 || view.getUint16(0, false) !== 0xffd8) throw new Error('Choose a JPEG file with EXIF metadata.');
    let pos = 2;
    while (pos + 4 < view.byteLength) {
      if (view.getUint8(pos) !== 0xff) break;
      const marker = view.getUint8(pos + 1);
      const size = view.getUint16(pos + 2, false);
      if (marker === 0xe1 && decode(pos + 4, 6) === 'Exif\0\0') { exif = pos + 10; break; }
      if (size < 2) break;
      pos += 2 + size;
    }
    if (exif < 0) return [['Metadata', 'No EXIF block found']];
    const le = decode(exif, 2) === 'II';
    if (!le && decode(exif, 2) !== 'MM') throw new Error('Unsupported EXIF byte order.');
    if (read16(exif + 2, le) !== 42) throw new Error('Invalid TIFF header.');
    const base = exif;
    const ifd0 = base + read32(base + 4, le);
    const count = read16(ifd0, le);
    const tags = new Map<number, string>();
    const typeSize: Record<number, number> = {1:1,2:1,3:2,4:4,5:8,7:1,9:4,10:8};
    for (let i = 0; i < count; i++) {
      const p = ifd0 + 2 + i * 12;
      if (p + 12 > view.byteLength) break;
      const tag = read16(p, le), type = read16(p + 2, le), n = read32(p + 4, le);
      const bytesLen = (typeSize[type] ?? 0) * n;
      const dataAt = bytesLen <= 4 ? p + 8 : base + read32(p + 8, le);
      if (tag === 0x010f || tag === 0x0110 || tag === 0x0132) {
        if (type === 2 && bytesLen > 0 && bytesLen < 512 && dataAt + bytesLen <= view.byteLength) tags.set(tag, decode(dataAt, bytesLen));
      }
      if (tag === 0x0112) tags.set(tag, String(read16(dataAt, le)));
      if (tag === 0x8769) tags.set(0x8769, String(base + read32(p + 8, le)));
      if (tag === 0x8825) tags.set(0x8825, 'present');
    }
    const sub = Number(tags.get(0x8769) ?? 0);
    if (sub > 0 && sub + 2 < view.byteLength) {
      const n = read16(sub, le);
      for (let i = 0; i < n; i++) {
        const p = sub + 2 + i * 12;
        if (p + 12 > view.byteLength) break;
        const tag = read16(p, le), type = read16(p + 2, le), len = read32(p + 4, le);
        const size = (typeSize[type] ?? 0) * len;
        const at = size <= 4 ? p + 8 : base + read32(p + 8, le);
        if (tag === 0x9003 && type === 2 && size > 0 && size < 128 && at + size <= view.byteLength) tags.set(tag, decode(at, size));
      }
    }
    const orientation: Record<string,string> = {'1':'Normal','2':'Mirrored horizontally','3':'Rotated 180°','4':'Mirrored vertically','5':'Mirrored + rotated 90°','6':'Rotated 90° clockwise','7':'Mirrored + rotated 270°','8':'Rotated 270° clockwise'};
    return [
      ['Camera make', tags.get(0x010f) ?? 'Not recorded'],
      ['Camera model', tags.get(0x0110) ?? 'Not recorded'],
      ['Date / time', tags.get(0x9003) ?? tags.get(0x0132) ?? 'Not recorded'],
      ['Orientation', orientation[tags.get(0x0112) ?? ''] ?? 'Not recorded'],
      ['GPS metadata', tags.has(0x8825) ? 'Present (coordinates hidden)' : 'Not present'],
    ];
  });
}
function ImageMetadataTools({ remover }: { remover: boolean }) {
  const [file, setFile] = useState<File | null>(null);
  const [rows, setRows] = useState<Array<[string,string]>>([]);
  const [message, setMessage] = useState('');
  const [format, setFormat] = useState<'image/jpeg'|'image/png'>('image/jpeg');
  const [quality, setQuality] = useState(0.9);
  const [busy, setBusy] = useState(false);
  const inspect = async (next: File | null) => {
    setFile(next); setRows([]); setMessage('');
    if (!next || remover) return;
    try { setRows(await readExifSummary(next)); } catch (e) { setMessage(e instanceof Error ? e.message : 'Could not inspect this image.'); }
  };
  const clean = async () => {
    if (!file) return;
    setBusy(true); setMessage('Creating a clean copy locally…');
    try {
      const url = URL.createObjectURL(file);
      try {
        const img = new Image(); img.src = url;
        await new Promise<void>((resolve,reject)=>{img.onload=()=>resolve();img.onerror=()=>reject(new Error('Image could not be decoded.'));});
        const canvas=document.createElement('canvas'); canvas.width=img.naturalWidth; canvas.height=img.naturalHeight;
        const ctx=canvas.getContext('2d'); if(!ctx) throw new Error('Canvas is unavailable.');
        if(format==='image/jpeg'){ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);}
        ctx.drawImage(img,0,0);
        const blob=await new Promise<Blob>((resolve,reject)=>canvas.toBlob(v=>v?resolve(v):reject(new Error('Could not export image.')),format,quality));
        saveBlob(blob, file.name.replace(/\.[^.]+$/,'')+(remover?'-metadata-removed':'')+(format==='image/png'?'.png':'.jpg'));
        setMessage('Clean copy exported. Original file remains unchanged.');
      } finally { URL.revokeObjectURL(url); }
    } catch(e) { setMessage(e instanceof Error?e.message:'Export failed.'); }
    finally { setBusy(false); }
  };
  return <div className={panel}>
    <div><h2 className="text-sm font-semibold text-white">{remover?'Remove image metadata':'Inspect image metadata'}</h2><p className="text-xs text-[#8A94A6] mt-1">{remover?'Re-encode pixels to create a new copy without source EXIF metadata.':'Inspect common JPEG EXIF fields without displaying private GPS coordinates.'}</p></div>
    <div><label className={label}>Select image {remover?'':'(JPEG for EXIF inspection)'}</label><input className={field} type="file" accept={remover?'image/*':'image/jpeg,.jpg,.jpeg'} onChange={e=>void inspect(e.target.files?.[0]??null)} /></div>
    {!remover && rows.length>0 && <div className="divide-y divide-white/[0.08] rounded-lg border border-white/10">{rows.map(([k,v])=><div key={k} className="flex flex-wrap justify-between gap-2 px-3 py-2 text-xs"><span className="text-[#94A3B8]">{k}</span><span className="text-right text-[#E2E8F0]">{v}</span></div>)}</div>}
    {remover && <div className="grid grid-cols-2 gap-3"><div><label className={label}>Output format</label><select className={field} value={format} onChange={e=>setFormat(e.target.value as 'image/jpeg'|'image/png')}><option value="image/jpeg">JPEG</option><option value="image/png">PNG</option></select></div><div><label className={label}>JPEG quality · {Math.round(quality*100)}%</label><input className={field} type="range" min="0.5" max="1" step="0.05" value={quality} disabled={format==='image/png'} onChange={e=>setQuality(Number(e.target.value))}/></div></div>}
    {remover && <button className={action} disabled={!file||busy} onClick={()=>void clean()}>{busy?'Exporting…':'Create metadata-free copy'}</button>}
    {message && <p role="status" className="text-xs text-[#CBD5E1]">{message}</p>}
    <p className="text-[11px] text-[#7B8598]">Processing stays in this browser. Exporting may alter compression, color profiles, animation, and transparency; verify the output before sharing.</p>
  </div>;
}


function BrowserAudioRecorder() {
  const [recording,setRecording]=useState(false);
  const [url,setUrl]=useState('');
  const [mime,setMime]=useState('');
  const [elapsed,setElapsed]=useState(0);
  const [message,setMessage]=useState('Allow microphone access to begin.');
  const [busy,setBusy]=useState(false);
  const recorderRef=useMemo(()=>({current:null as MediaRecorder|null}),[]);
  const streamRef=useMemo(()=>({current:null as MediaStream|null}),[]);
  const chunksRef=useMemo(()=>({current:[] as Blob[]}),[]);
  const startAt=useMemo(()=>({current:0}),[]);
  const tickRef=useMemo(()=>({current:0 as number}),[]);
  const stopTracks=()=>{streamRef.current?.getTracks().forEach(t=>t.stop());streamRef.current=null;};
  const stop=()=>{if(recorderRef.current?.state==='recording')recorderRef.current.stop();};
  const start=async()=>{
    setBusy(true);setMessage('Requesting microphone permission…');
    try{
      if(!navigator.mediaDevices?.getUserMedia||typeof MediaRecorder==='undefined') throw new Error('This browser does not support microphone recording.');
      const stream=await navigator.mediaDevices.getUserMedia({audio:true});
      streamRef.current=stream;chunksRef.current=[];
      const types=['audio/webm;codecs=opus','audio/webm','audio/ogg;codecs=opus','audio/mp4'];
      const chosen=types.find(t=>MediaRecorder.isTypeSupported(t));
      const rec=new MediaRecorder(stream,chosen?{mimeType:chosen}:undefined);
      recorderRef.current=rec;setMime(rec.mimeType||'browser-default');
      rec.ondataavailable=e=>{if(e.data.size>0)chunksRef.current.push(e.data);};
      rec.onstop=()=>{
        const blob=new Blob(chunksRef.current,{type:rec.mimeType||'audio/webm'});
        if(url)URL.revokeObjectURL(url);
        setUrl(URL.createObjectURL(blob));setRecording(false);setMessage('Recording ready. Preview it before downloading.');
        stopTracks();window.clearInterval(tickRef.current);
      };
      rec.start(250);startAt.current=Date.now();setElapsed(0);setRecording(true);setMessage('Recording…');
      tickRef.current=window.setInterval(()=>setElapsed(Math.floor((Date.now()-startAt.current)/1000)),250);
    }catch(e){stopTracks();setMessage(e instanceof Error?e.message:'Could not start recording.');}
    finally{setBusy(false);}
  };
  useEffect(()=>()=>{window.clearInterval(tickRef.current);stopTracks();if(url)URL.revokeObjectURL(url);},[]);
  const time=(n:number)=>String(n).padStart(2,'0');
  const filename='arnzo-audio-recording.'+(mime.includes('ogg')?'ogg':mime.includes('mp4')?'mp4':'webm');
  return <div className={panel}>
    <div><h2 className="text-sm font-semibold text-white">Browser audio recorder</h2><p className="text-xs text-[#8A94A6] mt-1">Record from your microphone and download the browser-supported audio format.</p></div>
    <div className="rounded-xl bg-[#0E1116] py-7 text-center"><div className="font-mono text-5xl font-semibold tabular-nums text-white">{time(Math.floor(elapsed/60))}:{time(elapsed%60)}</div><p role="status" className="mt-3 text-xs text-[#94A3B8]">{message}</p></div>
    <div className="flex flex-wrap gap-2"><button className={action} disabled={recording||busy} onClick={()=>void start()}>{busy?'Requesting…':'Start recording'}</button><button className={secondary} disabled={!recording} onClick={stop}>Stop recording</button><button className={secondary} disabled={!url||recording} onClick={()=>{if(url)URL.revokeObjectURL(url);setUrl('');setElapsed(0);setMessage('Ready for a new recording.');}}>Discard</button></div>
    {url&&<div className="space-y-2 rounded-lg border border-white/10 p-3"><audio controls src={url} className="w-full"/><a className={action+' inline-block'} href={url} download={filename}>Download recording</a><p className="text-[11px] text-[#7B8598]">Detected MIME type: {mime||'browser default'}</p></div>}
    <p className="text-[11px] text-[#7B8598]">Use HTTPS, allow microphone permission, and keep this page open. Audio is not uploaded; it remains in this tab until discarded or closed.</p>
  </div>;
}


function ImageQuickUtility({ mode }: { mode: 'dimensions'|'picker'|'watermark'|'border' }) {
 const [file,setFile]=useState<File|null>(null);
 const [url,setUrl]=useState('');
 const [dims,setDims]=useState<{w:number;h:number;ratio:string}|null>(null);
 const [sample,setSample]=useState<{hex:string;rgb:string}|null>(null);
 const [text,setText]=useState('ARNZO');
 const [size,setSize]=useState(36);
 const [opacity,setOpacity]=useState(0.45);
 const [thickness,setThickness]=useState(32);
 const [color,setColor]=useState('#FFFFFF');
 const [format,setFormat]=useState<'image/png'|'image/jpeg'>('image/png');
 const [message,setMessage]=useState('');
 const [busy,setBusy]=useState(false);
 const imgRef=useMemo(()=>({current:null as HTMLImageElement|null}),[]);
 const load=async(f:File|null)=>{
   setFile(f);setSample(null);setDims(null);setMessage('');
   if(url)URL.revokeObjectURL(url);
   if(!f){setUrl('');return;}
   const next=URL.createObjectURL(f);setUrl(next);
   const img=new Image();img.src=next;
   try{await new Promise<void>((resolve,reject)=>{img.onload=()=>resolve();img.onerror=()=>reject(new Error('Image could not be decoded.'));});
     imgRef.current=img;setDims({w:img.naturalWidth,h:img.naturalHeight,ratio:(img.naturalWidth/img.naturalHeight).toFixed(3)+':1'});
   }catch(e){setMessage(e instanceof Error?e.message:'Could not load image.');}
 };
 const exportImage=async()=>{
  if(!file||!imgRef.current)return;
  setBusy(true);
  try{
   const img=imgRef.current;const pad=mode==='border'?thickness:0;
   const canvas=document.createElement('canvas');canvas.width=img.naturalWidth+pad*2;canvas.height=img.naturalHeight+pad*2;
   const ctx=canvas.getContext('2d');if(!ctx)throw new Error('Canvas unavailable.');
   if(mode==='border'){ctx.fillStyle=color;ctx.fillRect(0,0,canvas.width,canvas.height);}
   ctx.drawImage(img,pad,pad);
   if(mode==='watermark'){
    ctx.save();ctx.globalAlpha=opacity;ctx.fillStyle=color;ctx.font='700 '+size+'px Arial, sans-serif';ctx.textAlign='right';ctx.textBaseline='bottom';
    ctx.shadowColor='rgba(0,0,0,.55)';ctx.shadowBlur=4;ctx.fillText(text||' ',canvas.width-24,canvas.height-20);ctx.restore();
   }
   const blob=await new Promise<Blob>((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(new Error('Export failed.')),format,0.92));
   saveBlob(blob,file.name.replace(/\.[^.]+$/,'')+(mode==='watermark'?'-watermarked':'-bordered')+(format==='image/png'?'.png':'.jpg'));
   setMessage('Export complete. Your original file was not changed.');
  }catch(e){setMessage(e instanceof Error?e.message:'Could not export image.');}
  finally{setBusy(false);}
 };
 const pick=(e:MouseEvent<HTMLImageElement>)=>{
  const img=imgRef.current;if(!img)return;
  const rect=e.currentTarget.getBoundingClientRect();const x=Math.max(0,Math.min(img.naturalWidth-1,Math.floor((e.clientX-rect.left)/rect.width*img.naturalWidth)));
  const y=Math.max(0,Math.min(img.naturalHeight-1,Math.floor((e.clientY-rect.top)/rect.height*img.naturalHeight)));
  const c=document.createElement('canvas');c.width=img.naturalWidth;c.height=img.naturalHeight;
  const ctx=c.getContext('2d',{willReadFrequently:true});if(!ctx)return;ctx.drawImage(img,0,0);
  const d=ctx.getImageData(x,y,1,1).data;const hex='#'+[d[0],d[1],d[2]].map(v=>v.toString(16).padStart(2,'0')).join('');
  setSample({hex,rgb:'rgb('+d[0]+', '+d[1]+', '+d[2]+')'});
 };
 const title=mode==='dimensions'?'Image dimensions inspector':mode==='picker'?'Image color picker':mode==='watermark'?'Text watermark editor':'Image border maker';
 return <div className={panel}>
  <div><h2 className="text-sm font-semibold text-white">{title}</h2><p className="text-xs text-[#8A94A6] mt-1">All image work happens locally in this browser.</p></div>
  <div><label className={label}>Choose image</label><input className={field} type="file" accept="image/*" onChange={e=>void load(e.target.files?.[0]??null)}/></div>
  {url&&<img src={url} alt="Selected image preview" onClick={mode==='picker'?pick:undefined} className={'max-h-72 max-w-full mx-auto rounded-lg object-contain '+(mode==='picker'?'cursor-crosshair':'')}/>}
  {mode==='dimensions'&&dims&&<div className="grid grid-cols-2 gap-3 text-xs">{[['Width',dims.w+' px'],['Height',dims.h+' px'],['Aspect ratio',dims.ratio],['File size',(file!.size/1024).toFixed(1)+' KB'],['MIME type',file!.type||'Unknown'],['Last modified',new Date(file!.lastModified).toLocaleDateString()]].map(([k,v])=><div key={k} className="rounded-lg bg-[#0E1116] p-3"><p className="text-[#94A3B8]">{k}</p><p className="mt-1 break-all text-white">{v}</p></div>)}</div>}
  {mode==='picker'&&<>{sample&&<div className="flex items-center gap-3 rounded-lg bg-[#0E1116] p-3"><span className="h-10 w-10 rounded" style={{background:sample.hex}}/><div className="text-xs text-white"><p>{sample.hex}</p><p className="text-[#94A3B8]">{sample.rgb}</p></div><button className={secondary} onClick={()=>void navigator.clipboard.writeText(sample.hex)}>Copy HEX</button></div>}<p className="text-[11px] text-[#7B8598]">Click a point on the image to sample its pixel color.</p></>}
  {(mode==='watermark'||mode==='border')&&<div className="grid grid-cols-2 gap-3">
   {mode==='watermark'?<><div className="col-span-2"><label className={label}>Watermark text</label><input className={field} value={text} onChange={e=>setText(e.target.value)} maxLength={80}/></div><div><label className={label}>Font size · {size}px</label><input className={field} type="range" min="12" max="120" value={size} onChange={e=>setSize(Number(e.target.value))}/></div><div><label className={label}>Opacity · {Math.round(opacity*100)}%</label><input className={field} type="range" min="0.1" max="1" step="0.05" value={opacity} onChange={e=>setOpacity(Number(e.target.value))}/></div></>:<div><label className={label}>Border thickness · {thickness}px</label><input className={field} type="number" min="1" max="500" value={thickness} onChange={e=>setThickness(Math.max(1,Math.min(500,Number(e.target.value)||1)))}/></div>}
   <div><label className={label}>Color</label><input className="h-10 w-full" type="color" value={color} onChange={e=>setColor(e.target.value)}/></div>
   <div><label className={label}>Output format</label><select className={field} value={format} onChange={e=>setFormat(e.target.value as 'image/png'|'image/jpeg')}><option value="image/png">PNG</option><option value="image/jpeg">JPEG</option></select></div>
  </div>}
  {(mode==='watermark'||mode==='border')&&<button className={action} disabled={!file||busy} onClick={()=>void exportImage()}>{busy?'Exporting…':'Export image'}</button>}
  {message&&<p role="status" className="text-xs text-[#CBD5E1]">{message}</p>}
  <p className="text-[11px] text-[#7B8598]">The original image is never overwritten. Browser memory limits may affect very large images.</p>
 </div>;
}


function ImageBase64Converter() {
 const [value,setValue]=useState('');const [name,setName]=useState('');const [mode,setMode]=useState<'data'|'raw'>('data');const [message,setMessage]=useState('');
 const encode=async(file?:File)=>{if(!file)return;setName(file.name);setMessage('Encoding locally…');try{const data=await new Promise<string>((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(String(r.result??''));r.onerror=()=>reject(new Error('Could not read this file.'));r.readAsDataURL(file);});setValue(data);setMessage('Encoded '+(file.size/1024).toFixed(1)+' KB file.');}catch(e){setMessage(e instanceof Error?e.message:'Encoding failed.');}};
 const output=mode==='raw'?value.split(',').slice(1).join(','):value;
 return <div className={panel}>
  <div><h2 className="text-sm font-semibold text-white">Image to Base64 converter</h2><p className="text-xs text-[#8A94A6] mt-1">Convert a local image to a data URL or raw Base64 text.</p></div>
  <div><label className={label}>Select image file</label><input className={field} type="file" accept="image/*" onChange={e=>void encode(e.target.files?.[0])}/></div>
  {name&&<p className="text-xs text-[#94A3B8]">Source: {name}</p>}
  <div><label className={label}>Output type</label><select className={field} value={mode} onChange={e=>setMode(e.target.value as 'data'|'raw')}><option value="data">Data URL (MIME prefix included)</option><option value="raw">Raw Base64 only</option></select></div>
  <textarea className={field+' min-h-[220px] font-mono text-xs'} readOnly value={output} placeholder="Encoded Base64 output appears here…"/>
  <div className="flex flex-wrap gap-2"><button className={action} disabled={!output} onClick={()=>void navigator.clipboard.writeText(output).then(()=>setMessage('Copied to clipboard.')).catch(()=>setMessage('Clipboard permission unavailable.'))}>Copy output</button><button className={secondary} disabled={!output} onClick={()=>saveBlob(new Blob([output],{type:'text/plain'}),(name||'image')+'.base64.txt')}>Download .txt</button></div>
  {message&&<p role="status" className="text-xs text-[#CBD5E1]">{message}</p>}
  <p className="text-[11px] text-[#7B8598]">Base64 is larger than the source file. Avoid embedding very large images into HTML, CSS, or API payloads.</p>
 </div>;
}

export default function UtilitySuiteEngine({ tool }: ToolEngineProps) {
  const key = tool.presetKey ?? tool.id;
  const [files, setFiles] = useState<File[]>([]);
  const [ratio, setRatio] = useState('16:9');
  const [fit, setFit] = useState<'contain' | 'cover'>('contain');
  const [width, setWidth] = useState(1280);
  const [quality, setQuality] = useState(0.9);
  const [notice, setNotice] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [palette, setPalette] = useState<string[]>([]);
  const [fg, setFg] = useState('#111827');
  const [bg, setBg] = useState('#FFFFFF');
  const [title, setTitle] = useState('Your page title goes here');
  const [description, setDescription] = useState('Write a clear, useful description that accurately summarizes this page for people searching online.');
  const [path, setPath] = useState('');
  const [markdown, setMarkdown] = useState('# Introduction\n\n## Getting Started\n\n### Requirements\n\n## Examples\n');
  const [leftText, setLeftText] = useState('Line one\nOld line\nKeep this line');
  const [rightText, setRightText] = useState('Line one\nNew line\nKeep this line');
  const ratioParts = ratio === 'custom' ? [16, 9] : ratio.split(':').map(Number);
  const aspect = ratioParts[0] / ratioParts[1];
  const diff = useMemo(() => makeDiff(leftText, rightText), [leftText, rightText]);
  const headings = useMemo(() => {
    const used = new Map<string, number>();
    return markdown.split('\n').flatMap((line) => {
      const match = line.match(/^\s{0,3}(#{1,6})\s+(.+?)\s*#*\s*$/);
      if (!match) return [];
      const text = match[2].trim();
      const base = markdownSlug(text);
      const count = used.get(base) ?? 0;
      used.set(base, count + 1);
      return [{ level: match[1].length, text, slug: count ? `${base}-${count}` : base }];
    });
  }, [markdown]);
  const snippetSlug = slugify(path || title);

  const processBatch = async () => {
    setNotice('');
    if (!files.length) { setNotice('Choose one or more image files first.'); return; }
    try {
      for (const file of files) {
        const sourceUrl = URL.createObjectURL(file);
        try {
          const img = new Image();
          img.src = sourceUrl;
          await new Promise<void>((resolve, reject) => { img.onload = () => resolve(); img.onerror = () => reject(new Error(`Could not read ${file.name}`)); });
          const targetW = Math.max(1, Math.round(width));
          const targetH = Math.max(1, Math.round(targetW / aspect));
          const canvas = document.createElement('canvas');
          canvas.width = targetW; canvas.height = targetH;
          const ctx = canvas.getContext('2d');
          if (!ctx) throw new Error('Canvas is unavailable in this browser.');
          ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0, 0, targetW, targetH);
          const scale = fit === 'cover' ? Math.max(targetW / img.naturalWidth, targetH / img.naturalHeight) : Math.min(targetW / img.naturalWidth, targetH / img.naturalHeight);
          const drawW = img.naturalWidth * scale, drawH = img.naturalHeight * scale;
          ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
          ctx.drawImage(img, (targetW - drawW) / 2, (targetH - drawH) / 2, drawW, drawH);
          const blob = await new Promise<Blob>((resolve, reject) => canvas.toBlob((v) => v ? resolve(v) : reject(new Error('Image export failed.')), 'image/jpeg', quality));
          saveBlob(blob, `${file.name.replace(/\.[^.]+$/, '')}-${ratioParts[0]}x${ratioParts[1]}.jpg`);
        } finally { URL.revokeObjectURL(sourceUrl); }
      }
      setNotice(`Processed ${files.length} image(s). Downloads have started individually.`);
    } catch (error) { setNotice(error instanceof Error ? error.message : 'Could not process the selected images.'); }
  };

  const inspectImage = async (file?: File) => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    setImageUrl((old) => { if (old) URL.revokeObjectURL(old); return url; });
    const img = new Image(); img.src = url;
    await new Promise<void>((resolve, reject) => { img.onload = () => resolve(); img.onerror = () => reject(new Error('Image could not be decoded.')); });
    const canvas = document.createElement('canvas'); canvas.width = 120; canvas.height = Math.max(1, Math.round(120 * img.naturalHeight / img.naturalWidth));
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    const counts = new Map<string, number>();
    for (let i = 0; i < data.length; i += 16) {
      if (data[i + 3] < 128) continue;
      const hex = '#' + [data[i], data[i + 1], data[i + 2]].map((v) => Math.round(v / 32) * 32).map((v) => Math.min(255, v).toString(16).padStart(2, '0')).join('');
      counts.set(hex, (counts.get(hex) ?? 0) + 1);
    }
    setPalette([...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([hex]) => hex));
  };

  const copy = async (value: string) => {
    try { await navigator.clipboard.writeText(value); setNotice('Copied to clipboard.'); }
    catch { setNotice('Clipboard access is unavailable. Select and copy the output manually.'); }
  };

  if (key === 'sound-countdown-timer') return <SoundCountdownTimer />;
  if (key === 'browser-audio-recorder') return <BrowserAudioRecorder />;
  if (key === 'image-to-base64-converter') return <ImageBase64Converter />;
  if (key === 'image-dimensions-inspector') return <ImageQuickUtility mode="dimensions" />;
  if (key === 'image-color-picker') return <ImageQuickUtility mode="picker" />;
  if (key === 'image-watermark-tool') return <ImageQuickUtility mode="watermark" />;
  if (key === 'image-border-maker') return <ImageQuickUtility mode="border" />;
  if (key === 'image-exif-metadata-viewer') return <ImageMetadataTools remover={false} />;
  if (key === 'image-exif-metadata-remover') return <ImageMetadataTools remover={true} />;

  if (key === 'exam-photo-signature-compressor') return (
    <ExamPhotoCompressor />
  );

  if (key === 'batch-aspect-ratio-resizer') return (
    <div className={panel}>
      <div><h2 className="text-sm font-semibold text-white">Batch image resizing</h2><p className="text-xs text-[#8A94A6] mt-1">Apply one consistent frame to multiple images. Exports are JPEG files.</p></div>
      <div><label className={label}>Choose images</label><input className={field} type="file" accept="image/*" multiple onChange={(e) => setFiles(Array.from(e.target.files ?? []))} /><p className="text-[11px] text-[#7B8598] mt-1">{files.length} file(s) selected</p></div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div><label className={label}>Aspect ratio</label><select className={field} value={ratio} onChange={(e) => setRatio(e.target.value)}><option>16:9</option><option>1:1</option><option>4:5</option><option>9:16</option><option>4:3</option><option>3:2</option></select></div>
        <div><label className={label}>Output width (px)</label><input className={field} type="number" min="100" max="8000" value={width} onChange={(e) => setWidth(Math.max(100, Math.min(8000, Number(e.target.value) || 100)))} /></div>
        <div><label className={label}>Frame fit</label><select className={field} value={fit} onChange={(e) => setFit(e.target.value as 'contain' | 'cover')}><option value="contain">Contain — show full image</option><option value="cover">Cover — crop overflow</option></select></div>
      </div>
      <div><label className={label}>JPEG quality · {Math.round(quality * 100)}%</label><input className="w-full accent-[#38BDF8]" type="range" min="0.5" max="1" step="0.05" value={quality} onChange={(e) => setQuality(Number(e.target.value))} /></div>
      <button className={action} disabled={!files.length} onClick={processBatch}>Process & download batch</button>
      {notice && <p role="status" className="text-xs text-[#CBD5E1]">{notice}</p>}
      <p className="text-[11px] text-[#7B8598]">Contain uses a white canvas background. Cover fills the target ratio and crops edges. Large batches depend on device memory.</p>
    </div>
  );

  if (key === 'image-palette-contrast-inspector') {
    const ratioValue = contrast(fg, bg);
    return <div className="space-y-4">
      <div className={panel}><label className={label}>Upload image to extract palette</label><input className={field} type="file" accept="image/*" onChange={(e) => inspectImage(e.target.files?.[0]).catch((err) => setNotice(err.message))} />
        {imageUrl && <img src={imageUrl} alt="Uploaded image palette source" className="max-h-48 max-w-full object-contain rounded-lg mt-2" />}
        {palette.length > 0 && <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">{palette.map((color) => <button key={color} onClick={() => copy(color)} className="overflow-hidden rounded-lg border border-white/10 text-left"><span className="block h-12" style={{ backgroundColor: color }} /><span className="block bg-[#0E1116] px-2 py-1.5 font-mono text-xs text-white">{color}</span></button>)}</div>}
      </div>
      <div className={panel}><h2 className="text-sm font-semibold text-white">WCAG contrast checker</h2><div className="grid grid-cols-2 gap-3"><div><label className={label}>Text color</label><input className="w-full h-10 bg-transparent" type="color" value={fg} onChange={(e) => setFg(e.target.value)} /><span className="font-mono text-xs text-[#CBD5E1]">{fg}</span></div><div><label className={label}>Background color</label><input className="w-full h-10 bg-transparent" type="color" value={bg} onChange={(e) => setBg(e.target.value)} /><span className="font-mono text-xs text-[#CBD5E1]">{bg}</span></div></div><div className="rounded-lg p-5 text-center" style={{ color: fg, backgroundColor: bg }}><p className="text-xl font-semibold">Sample text preview</p><p className="text-xs mt-1">The quick brown fox jumps over the lazy dog.</p></div><div className="flex items-center justify-between"><span className="text-sm text-[#CBD5E1]">Contrast ratio</span><strong className="font-mono text-xl text-white">{ratioValue.toFixed(2)}:1</strong></div><div className="flex flex-wrap gap-2 text-xs"><span className={ratioValue >= 4.5 ? 'text-emerald-400' : 'text-rose-400'}>AA normal: {ratioValue >= 4.5 ? 'Pass' : 'Fail'}</span><span className={ratioValue >= 3 ? 'text-emerald-400' : 'text-rose-400'}>AA large: {ratioValue >= 3 ? 'Pass' : 'Fail'}</span><span className={ratioValue >= 7 ? 'text-emerald-400' : 'text-rose-400'}>AAA normal: {ratioValue >= 7 ? 'Pass' : 'Fail'}</span></div></div>
      {notice && <p role="status" className="text-xs text-[#CBD5E1]">{notice}</p>}
    </div>;
  }

  if (key === 'slug-serp-snippet-previewer') return (
    <div className="space-y-4">
      <div className={panel}><div><label className={label}>Page title</label><input className={field} value={title} onChange={(e) => setTitle(e.target.value)} maxLength={120} /></div><div><label className={label}>URL path or keyword (optional)</label><input className={field} value={path} onChange={(e) => setPath(e.target.value)} placeholder="Leave blank to use page title" /></div><div className="flex justify-between items-center"><span className="text-xs text-[#94A3B8]">Generated slug</span><button className={secondary} onClick={() => copy(snippetSlug)}>Copy slug</button></div><code className="block break-all rounded-lg bg-[#0E1116] p-3 text-sm text-[#38BDF8]">/{snippetSlug || 'your-page-slug'}/</code><div><label className={label}>Meta description</label><textarea className={field} rows={3} value={description} onChange={(e) => setDescription(e.target.value)} maxLength={320} /><div className="text-right text-[11px] text-[#7B8598]">{description.length} characters</div></div></div>
      <div className={panel}><h2 className="text-xs font-semibold text-[#94A3B8]">Search result preview · illustrative</h2><div className="rounded-lg bg-white p-4 text-[#202124]"><div className="text-xs text-[#5F6368]">arnzo.com › {snippetSlug || 'your-page-slug'}</div><div className="mt-1 text-xl text-[#1A0DAB]">{title || 'Page title'}</div><p className="mt-1 text-sm text-[#4D5156]">{description || 'Add a concise description for this page.'}</p></div><p className="text-[11px] text-[#7B8598]">Search engines can rewrite titles and snippets. This is a visual drafting preview, not a live Google result.</p></div>
    </div>
  );

  if (key === 'markdown-toc-generator') {
    const toc = headings.map((h) => `${'  '.repeat(h.level - 1)}- [${h.text}](#${h.slug})`).join('\n');
    return <div className="grid grid-cols-1 lg:grid-cols-2 gap-4"><div className={panel}><label className={label}>Markdown document</label><textarea className={field + ' min-h-[300px] font-mono'} value={markdown} onChange={(e) => setMarkdown(e.target.value)} /><p className="text-[11px] text-[#7B8598]">{headings.length} headings detected</p></div><div className={panel}><div className="flex items-center justify-between"><h2 className="text-sm font-semibold text-white">Generated table of contents</h2><button className={secondary} onClick={() => copy(toc)}>Copy TOC</button></div><pre className="whitespace-pre-wrap break-words rounded-lg bg-[#0E1116] p-3 text-xs leading-6 text-[#CBD5E1] min-h-48">{toc || 'No Markdown headings found yet.'}</pre><div className="border-t border-white/[0.08] pt-3"><h3 className="text-xs font-semibold text-[#94A3B8] mb-2">Heading outline</h3>{headings.map((h, i) => <div key={i} style={{ paddingLeft: (h.level - 1) * 12 }} className="text-xs text-[#CBD5E1] py-1">H{h.level} · {h.text}</div>)}</div></div></div>;
  }

  if (key === 'side-by-side-text-diff') {
    const lineClass = (kind: DiffLine['kind']) => kind === 'added' ? 'bg-emerald-500/15 text-emerald-200' : kind === 'removed' ? 'bg-rose-500/15 text-rose-200' : 'text-[#CBD5E1]';
    return <div className="space-y-4"><div className="grid grid-cols-1 lg:grid-cols-2 gap-4">{[{ name: 'Original text', value: leftText, setter: setLeftText }, { name: 'Revised text', value: rightText, setter: setRightText }].map((item) => <div key={item.name} className={panel}><label className={label}>{item.name}</label><textarea className={field + ' min-h-[220px] font-mono'} value={item.value} onChange={(e) => item.setter(e.target.value)} /></div>)}</div><div className={panel}><div className="flex flex-wrap gap-4 text-xs"><span className="text-emerald-300">+ Added lines</span><span className="text-rose-300">− Removed lines</span><span className="text-[#94A3B8]">Unchanged lines</span></div><div className="grid grid-cols-1 lg:grid-cols-2 gap-3"><div><h3 className="text-xs text-[#94A3B8] mb-2">Original</h3><pre className="overflow-auto rounded-lg bg-[#0E1116] p-2 text-xs leading-6">{diff.left.map((line, i) => <div key={i} className={lineClass(line.kind)}><span className="inline-block w-6 text-right mr-3 opacity-50">{i + 1}</span>{line.kind === 'removed' ? '− ' : '  '}{line.text || ' '}</div>)}</pre></div><div><h3 className="text-xs text-[#94A3B8] mb-2">Revised</h3><pre className="overflow-auto rounded-lg bg-[#0E1116] p-2 text-xs leading-6">{diff.right.map((line, i) => <div key={i} className={lineClass(line.kind)}><span className="inline-block w-6 text-right mr-3 opacity-50">{i + 1}</span>{line.kind === 'added' ? '+ ' : '  '}{line.text || ' '}</div>)}</pre></div></div></div></div>;
  }

  return <div className={panel}><p className="text-sm text-[#CBD5E1]">This utility is not configured.</p></div>;
}
