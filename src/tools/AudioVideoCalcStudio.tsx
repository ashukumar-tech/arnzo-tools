import { useMemo, useState } from 'react';
import type { ToolDefinition } from '@/src/types/tool';

const PANEL = 'rounded-xl border border-[#292929] bg-[#141414] p-4 sm:p-5 space-y-4';
const FIELD = 'w-full rounded-lg border border-[#292929] bg-[#0E1116] px-3 py-2 text-sm text-[#E6E9EF]';
const BTN = 'rounded-lg bg-[#FF0033] hover:bg-[#B80024] px-3.5 py-2 text-xs font-semibold text-white transition-colors';

interface CalcField {
  key: string;
  label: string;
  defaultValue: number;
  step?: number;
  min?: number;
}

interface CalcSpec {
  fields: CalcField[];
  toneHz?: (v: Record<string, number>) => number;
  compute: (v: Record<string, number>) => Array<{ label: string; value: string }>;
}

const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

const CALC_SPECS: Record<string, CalcSpec> = {
  'podcast-bitrate-file-size-calculator': {
    fields: [
      { key: 'minutes', label: 'Duration (minutes)', defaultValue: 60, min: 1 },
      { key: 'kbps', label: 'Bitrate (kbps)', defaultValue: 128, min: 32 },
      { key: 'channels', label: 'Channels (1=Mono, 2=Stereo)', defaultValue: 2, min: 1 },
    ],
    compute: (v) => {
      const mb = (v.kbps * 1000 * v.minutes * 60) / 8 / 1048576;
      const wavMb = (48000 * 2 * v.channels * v.minutes * 60) / 1048576;
      return [
        { label: 'Compressed File Size (MP3/AAC)', value: `${mb.toFixed(2)} MB` },
        { label: 'Uncompressed 48kHz/16-bit WAV', value: `${wavMb.toFixed(2)} MB` },
        { label: 'Data Rate', value: `${(v.kbps / 8).toFixed(2)} KB/s` },
      ];
    },
  },
  'video-bitrate-storage-estimator': {
    fields: [
      { key: 'minutes', label: 'Video Duration (minutes)', defaultValue: 30, min: 1 },
      { key: 'videoMbps', label: 'Video Bitrate (Mbps)', defaultValue: 25, min: 1 },
      { key: 'audioKbps', label: 'Audio Bitrate (kbps)', defaultValue: 320, min: 64 },
    ],
    compute: (v) => {
      const totalMbps = v.videoMbps + v.audioKbps / 1000;
      const gb = (totalMbps * 1e6 * v.minutes * 60) / 8 / 1e9;
      return [
        { label: 'Total Bitrate', value: `${totalMbps.toFixed(2)} Mbps` },
        { label: 'Estimated File Size', value: `${gb.toFixed(2)} GB` },
        { label: '1 Hour Equivalent', value: `${((gb / v.minutes) * 60).toFixed(2)} GB/hr` },
      ];
    },
  },
  'timelapse-interval-shutter-storage-calc': {
    fields: [
      { key: 'eventMin', label: 'Real Event Duration (minutes)', defaultValue: 120, min: 1 },
      { key: 'clipSec', label: 'Final Video Length (seconds)', defaultValue: 20, min: 1 },
      { key: 'fps', label: 'Playback FPS', defaultValue: 30, min: 1 },
      { key: 'rawMb', label: 'Photo Size (MB)', defaultValue: 25, min: 1 },
    ],
    compute: (v) => {
      const shots = v.clipSec * v.fps;
      const interval = (v.eventMin * 60) / shots;
      const gb = (shots * v.rawMb) / 1024;
      return [
        { label: 'Shooting Interval', value: `${interval.toFixed(2)} seconds` },
        { label: 'Total Photos Needed', value: `${shots} frames` },
        { label: 'Required Card Storage', value: `${gb.toFixed(2)} GB` },
      ];
    },
  },
  'sound-pressure-spl-inverse-square-calc': {
    fields: [
      { key: 'spl1', label: 'Reference SPL (dB)', defaultValue: 95 },
      { key: 'd1', label: 'Reference Distance (m)', defaultValue: 1, min: 0.1, step: 0.1 },
      { key: 'd2', label: 'Target Distance (m)', defaultValue: 8, min: 0.1, step: 0.1 },
    ],
    compute: (v) => {
      const loss = 20 * Math.log10(v.d2 / v.d1);
      return [
        { label: 'Attenuation', value: `${loss.toFixed(2)} dB` },
        { label: 'SPL at Target Distance', value: `${(v.spl1 - loss).toFixed(2)} dB SPL` },
      ];
    },
  },
  'room-modes-standing-wave-acoustics': {
    fields: [
      { key: 'len', label: 'Room Length (m)', defaultValue: 5.2, step: 0.1, min: 1 },
      { key: 'wid', label: 'Room Width (m)', defaultValue: 4.0, step: 0.1, min: 1 },
      { key: 'hei', label: 'Room Height (m)', defaultValue: 2.8, step: 0.1, min: 1 },
    ],
    toneHz: (v) => 343 / (2 * v.len),
    compute: (v) => {
      const c = 343;
      return [
        { label: '1st Axial Length Mode (1,0,0)', value: `${(c / (2 * v.len)).toFixed(1)} Hz` },
        { label: '1st Axial Width Mode (0,1,0)', value: `${(c / (2 * v.wid)).toFixed(1)} Hz` },
        { label: '1st Axial Height Mode (0,0,1)', value: `${(c / (2 * v.hei)).toFixed(1)} Hz` },
        { label: '2nd Axial Length Mode (2,0,0)', value: `${(c / v.len).toFixed(1)} Hz` },
      ];
    },
  },
  'sabine-rt60-reverberation-time-calc': {
    fields: [
      { key: 'vol', label: 'Room Volume (m³)', defaultValue: 80, min: 5 },
      { key: 'area', label: 'Total Surface Area (m²)', defaultValue: 115, min: 10 },
      { key: 'alpha', label: 'Avg Absorption Coefficient (α)', defaultValue: 0.25, step: 0.01, min: 0.01 },
    ],
    compute: (v) => {
      const sabins = v.area * v.alpha;
      const rt60 = (0.161 * v.vol) / sabins;
      return [
        { label: 'Total Absorption', value: `${sabins.toFixed(2)} m²-Sabins` },
        { label: 'Sabine RT60', value: `${rt60.toFixed(2)} seconds` },
      ];
    },
  },
  'musical-note-frequency-pitch-cents-conv': {
    fields: [
      { key: 'midi', label: 'MIDI Note Number (21–108)', defaultValue: 69, min: 0 },
      { key: 'a4', label: 'A4 Reference Tuning (Hz)', defaultValue: 440, min: 400 },
      { key: 'cents', label: 'Cents Offset', defaultValue: 0 },
    ],
    toneHz: (v) => v.a4 * Math.pow(2, (v.midi - 69 + v.cents / 100) / 12),
    compute: (v) => {
      const hz = v.a4 * Math.pow(2, (v.midi - 69 + v.cents / 100) / 12);
      const m = Math.round(v.midi);
      const name = `${NOTE_NAMES[((m % 12) + 12) % 12]}${Math.floor(m / 12) - 1}`;
      return [
        { label: 'Note Name', value: name },
        { label: 'Frequency', value: `${hz.toFixed(2)} Hz` },
        { label: 'Period', value: `${(1000 / hz).toFixed(3)} ms` },
      ];
    },
  },
  'speaker-crossover-inductor-capacitor-calc': {
    fields: [
      { key: 'imp', label: 'Speaker Impedance (Ω)', defaultValue: 8, min: 2 },
      { key: 'fc', label: 'Crossover Frequency (Hz)', defaultValue: 2500, min: 50 },
    ],
    compute: (v) => {
      const c2 = (0.1125 / (v.imp * v.fc)) * 1e6;
      const l2 = ((0.2251 * v.imp) / v.fc) * 1000;
      return [
        { label: '2nd-Order Linkwitz-Riley C (µF)', value: `${c2.toFixed(2)} µF` },
        { label: '2nd-Order Linkwitz-Riley L (mH)', value: `${l2.toFixed(2)} mH` },
      ];
    },
  },
  'audio-nyquist-aliasing-bandwidth': {
    fields: [
      { key: 'sr', label: 'Sample Rate (Hz)', defaultValue: 48000, min: 8000 },
      { key: 'bits', label: 'Bit Depth', defaultValue: 24, min: 8 },
      { key: 'ch', label: 'Channels', defaultValue: 2, min: 1 },
    ],
    compute: (v) => [
      { label: 'Nyquist Frequency', value: `${(v.sr / 2).toLocaleString()} Hz` },
      { label: 'Theoretical Dynamic Range (SNR)', value: `${(6.02 * v.bits + 1.76).toFixed(1)} dB` },
      { label: 'Uncompressed PCM Bitrate', value: `${((v.sr * v.bits * v.ch) / 1000).toFixed(0)} kbps` },
    ],
  },
  'twitch-youtube-stream-bitrate-calc': {
    fields: [
      { key: 'height', label: 'Resolution Height (720/1080/1440/2160)', defaultValue: 1080, min: 480 },
      { key: 'fps', label: 'Frame Rate (30/60)', defaultValue: 60, min: 24 },
      { key: 'uploadMbps', label: 'Your Upload Speed (Mbps)', defaultValue: 15, min: 1 },
    ],
    compute: (v) => {
      const recKbps = v.height >= 2160 ? 20000 : v.height >= 1440 ? 12000 : v.height >= 1080 ? (v.fps >= 50 ? 6000 : 4500) : 3500;
      const safeKbps = Math.min(recKbps, Math.floor(v.uploadMbps * 1000 * 0.75));
      return [
        { label: 'Recommended Video Bitrate', value: `${recKbps} kbps` },
        { label: 'Safe Bitrate for Your Upload (75% cap)', value: `${safeKbps} kbps` },
        { label: 'Recommended Audio Bitrate', value: '160 kbps AAC' },
      ];
    },
  },
  'circle-of-fifths-key-signature-explorer': {
    fields: [{ key: 'step', label: 'Fifths Step (0=C, 1=G, 2=D, -1=F)', defaultValue: 1 }],
    compute: (v) => {
      const majorKeys = ['C', 'G', 'D', 'A', 'E', 'B', 'F#', 'Db', 'Ab', 'Eb', 'Bb', 'F'];
      const minorKeys = ['Am', 'Em', 'Bm', 'F#m', 'C#m', 'G#m', 'D#m', 'Bbm', 'Fm', 'Cm', 'Gm', 'Dm'];
      const idx = ((Math.round(v.step) % 12) + 12) % 12;
      return [
        { label: 'Major Key', value: `${majorKeys[idx]} Major` },
        { label: 'Relative Minor', value: minorKeys[idx] },
        { label: 'Sharps / Flats', value: idx <= 6 ? `${idx} sharp(s)` : `${12 - idx} flat(s)` },
      ];
    },
  },
  'sample-rate-bit-depth-nyquist-storage': {
    fields: [
      { key: 'sr', label: 'Sample Rate (Hz)', defaultValue: 96000, min: 8000 },
      { key: 'bits', label: 'Bit Depth', defaultValue: 24, min: 8 },
      { key: 'minutes', label: 'Recording Length (min)', defaultValue: 45, min: 1 },
    ],
    compute: (v) => {
      const mbMin = (v.sr * (v.bits / 8) * 2 * 60) / 1048576;
      return [
        { label: 'Nyquist Limit', value: `${(v.sr / 2).toLocaleString()} Hz` },
        { label: 'Stereo Storage / Minute', value: `${mbMin.toFixed(2)} MB/min` },
        { label: 'Total Session Size', value: `${((mbMin * v.minutes) / 1024).toFixed(2)} GB` },
      ];
    },
  },
  'guitar-fretboard-note-interval-mapper': {
    fields: [
      { key: 'stringMidi', label: 'Open String MIDI (40=E2, 45=A2, 50=D3, 55=G3, 59=B3, 64=E4)', defaultValue: 40 },
      { key: 'fret', label: 'Fret Number (0–24)', defaultValue: 5, min: 0 },
    ],
    toneHz: (v) => 440 * Math.pow(2, (v.stringMidi + v.fret - 69) / 12),
    compute: (v) => {
      const midi = Math.round(v.stringMidi + v.fret);
      const name = `${NOTE_NAMES[((midi % 12) + 12) % 12]}${Math.floor(midi / 12) - 1}`;
      const hz = 440 * Math.pow(2, (midi - 69) / 12);
      return [
        { label: 'Note at Fret', value: name },
        { label: 'MIDI / Frequency', value: `MIDI ${midi} (${hz.toFixed(2)} Hz)` },
      ];
    },
  },
  'vinyl-rpm-grooves-playing-time-calc': {
    fields: [
      { key: 'rpm', label: 'Turntable Speed (33.33 / 45)', defaultValue: 33.33, step: 0.01, min: 16 },
      { key: 'minutes', label: 'Side Audio Duration (min)', defaultValue: 22, min: 1 },
    ],
    compute: (v) => {
      const revs = v.rpm * v.minutes;
      return [
        { label: 'Total Revolutions / Grooves', value: `${Math.round(revs)} revolutions` },
        { label: 'LP Capacity Status (33 RPM)', value: v.minutes <= 23 ? 'Optimal dynamic headroom' : 'Compressed groove pitch (>23 min)' },
      ];
    },
  },
  'helmholtz-resonator-bass-trap-tuner': {
    fields: [
      { key: 'slotW', label: 'Slot / Port Width (cm)', defaultValue: 2.5, step: 0.1, min: 0.5 },
      { key: 'depth', label: 'Air Cavity Depth (cm)', defaultValue: 15, min: 2 },
      { key: 'neck', label: 'Panel Thickness (cm)', defaultValue: 1.8, step: 0.1, min: 0.5 },
    ],
    toneHz: (v) => (343 / (2 * Math.PI)) * Math.sqrt(0.08 / ((v.depth / 100) * (v.neck / 100))),
    compute: (v) => {
      const p = Math.min(0.3, v.slotW / 20);
      const f0 = (343 / (2 * Math.PI)) * Math.sqrt(p / ((v.depth / 100) * ((v.neck / 100) + 0.8 * (v.slotW / 100))));
      return [{ label: 'Tuned Absorption Frequency', value: `${f0.toFixed(1)} Hz` }];
    },
  },
  'acoustic-wavelength-comb-filtering-calc': {
    fields: [
      { key: 'freq', label: 'Frequency (Hz)', defaultValue: 1000, min: 20 },
      { key: 'delayMs', label: 'Reflection Delay (ms)', defaultValue: 2.5, step: 0.1, min: 0.1 },
    ],
    toneHz: (v) => v.freq,
    compute: (v) => [
      { label: 'Acoustic Wavelength (λ)', value: `${(343 / v.freq).toFixed(3)} m` },
      { label: '1st Comb Null Frequency', value: `${(1000 / (2 * v.delayMs)).toFixed(1)} Hz` },
      { label: '1st Comb Peak Frequency', value: `${(1000 / v.delayMs).toFixed(1)} Hz` },
    ],
  },
  'microphone-sensitivity-preamp-gain-calc': {
    fields: [
      { key: 'sensDbv', label: 'Mic Sensitivity (dBV/Pa)', defaultValue: -38 },
      { key: 'sourceSpl', label: 'Source SPL (dB)', defaultValue: 74 },
      { key: 'targetDbfs', label: 'Target Preamp Output (dBFS, 0 dBFS = +18 dBu)', defaultValue: -12 },
    ],
    compute: (v) => {
      const micOutDbu = v.sensDbv + 2.21 + (v.sourceSpl - 94);
      const targetDbu = 18 + v.targetDbfs;
      return [
        { label: 'Raw Mic Output Level', value: `${micOutDbu.toFixed(1)} dBu` },
        { label: 'Required Preamp Gain', value: `${(targetDbu - micOutDbu).toFixed(1)} dB` },
      ];
    },
  },
  'guitar-string-tension-scale-length-calc': {
    fields: [
      { key: 'gauge', label: 'String Gauge (inches, e.g. 0.046)', defaultValue: 0.046, step: 0.001, min: 0.008 },
      { key: 'scaleIn', label: 'Scale Length (inches)', defaultValue: 25.5, step: 0.25, min: 20 },
      { key: 'freq', label: 'Pitch Frequency (Hz, E2=82.41)', defaultValue: 82.41, step: 0.1, min: 25 },
    ],
    toneHz: (v) => v.freq,
    compute: (v) => {
      const uw = 0.00018 * Math.pow(v.gauge / 0.046, 2);
      const lbs = (uw * Math.pow(2 * v.scaleIn * v.freq, 2)) / 386.4;
      return [
        { label: 'Estimated Tension (lbs)', value: `${lbs.toFixed(2)} lbs` },
        { label: 'Estimated Tension (kg)', value: `${(lbs * 0.453592).toFixed(2)} kg` },
      ];
    },
  },
  'delay-reverb-pre-delay-bpm-calculator': {
    fields: [{ key: 'bpm', label: 'Song Tempo (BPM)', defaultValue: 120, min: 30 }],
    compute: (v) => {
      const q = 60000 / v.bpm;
      return [
        { label: '1/4 Note Delay', value: `${q.toFixed(2)} ms` },
        { label: '1/8 Note Delay', value: `${(q / 2).toFixed(2)} ms` },
        { label: '1/16 Note Pre-Delay', value: `${(q / 4).toFixed(2)} ms` },
        { label: 'Dotted 1/8 Note', value: `${(q * 0.75).toFixed(2)} ms` },
      ];
    },
  },
  'noise-octave-band-dba-weighting-calc': {
    fields: [
      { key: 'db125', label: '125 Hz Band (dB)', defaultValue: 70 },
      { key: 'db500', label: '500 Hz Band (dB)', defaultValue: 72 },
      { key: 'db1k', label: '1 kHz Band (dB)', defaultValue: 75 },
      { key: 'db4k', label: '4 kHz Band (dB)', defaultValue: 68 },
    ],
    compute: (v) => {
      const sumA = 10 * Math.log10(Math.pow(10, (v.db125 - 16.1) / 10) + Math.pow(10, (v.db500 - 3.2) / 10) + Math.pow(10, v.db1k / 10) + Math.pow(10, (v.db4k + 1.0) / 10));
      return [{ label: 'Combined A-Weighted Level', value: `${sumA.toFixed(2)} dBA` }];
    },
  },
  'acoustic-sound-transmission-class-stc-wall': {
    fields: [
      { key: 'tl1', label: 'Main Wall TL (dB)', defaultValue: 52 },
      { key: 'tl2', label: 'Window/Door Weak-Link TL (dB)', defaultValue: 28 },
      { key: 'weakPct', label: 'Weak-Link Area (%)', defaultValue: 15, min: 1 },
    ],
    compute: (v) => {
      const f = v.weakPct / 100;
      const tau = (1 - f) * Math.pow(10, -v.tl1 / 10) + f * Math.pow(10, -v.tl2 / 10);
      return [{ label: 'Composite Wall Transmission Loss', value: `${(-10 * Math.log10(tau)).toFixed(1)} dB` }];
    },
  },
  'guitar-capo-transposition-chord-chart': {
    fields: [{ key: 'capo', label: 'Capo Fret (0–11)', defaultValue: 3, min: 0 }],
    compute: (v) => {
      const c = Math.round(v.capo) % 12;
      const shapes = ['C', 'G', 'Am', 'F'];
      const sounding = shapes.map((s) => {
        const minor = s.endsWith('m');
        const root = minor ? s.slice(0, -1) : s;
        const idx = (NOTE_NAMES.indexOf(root) + c) % 12;
        return `${NOTE_NAMES[idx]}${minor ? 'm' : ''}`;
      });
      return [{ label: `Capo ${c} (Shapes C-G-Am-F -> Sounding)`, value: sounding.join(' – ') }];
    },
  },
  'guitar-delay-chorus-flanger-lfo-hz-ms': {
    fields: [{ key: 'hz', label: 'LFO Rate (Hz)', defaultValue: 1.5, step: 0.1, min: 0.05 }],
    compute: (v) => [
      { label: 'LFO Cycle Period', value: `${(1000 / v.hz).toFixed(1)} ms` },
      { label: 'Equivalent Quarter-Note BPM', value: `${(v.hz * 60).toFixed(1)} BPM` },
    ],
  },
  'camera-timelapse-file-size-battery-calc': {
    fields: [
      { key: 'shots', label: 'Total Frames', defaultValue: 1800, min: 1 },
      { key: 'mbPerShot', label: 'RAW+JPEG Size (MB)', defaultValue: 35, min: 1 },
      { key: 'shotsPerBat', label: 'Shots per Battery', defaultValue: 650, min: 50 },
    ],
    compute: (v) => [
      { label: 'Total Storage Needed', value: `${((v.shots * v.mbPerShot) / 1024).toFixed(2)} GB` },
      { label: 'Batteries Required', value: `${Math.ceil(v.shots / v.shotsPerBat)} batteries` },
    ],
  },
  'audio-pitch-formant-speed-calculator': {
    fields: [
      { key: 'semitones', label: 'Semitone Shift (-12 to +12)', defaultValue: 3, step: 0.5 },
      { key: 'origSec', label: 'Original Clip Duration (s)', defaultValue: 120, min: 1 },
    ],
    compute: (v) => {
      const rate = Math.pow(2, v.semitones / 12);
      return [
        { label: 'Playback Rate Ratio', value: `${rate.toFixed(4)}x` },
        { label: 'Cents Shift', value: `${(v.semitones * 100).toFixed(0)} cents` },
        { label: 'Varispeed Duration', value: `${(v.origSec / rate).toFixed(2)} s` },
      ];
    },
  },
  'acoustic-speaker-box-port-vent-velocity': {
    fields: [
      { key: 'vbLiters', label: 'Box Volume Vb (Liters)', defaultValue: 45, min: 5 },
      { key: 'fbHz', label: 'Target Tuning Fb (Hz)', defaultValue: 36, min: 15 },
      { key: 'portDiaCm', label: 'Port Diameter (cm)', defaultValue: 10, min: 2 },
    ],
    compute: (v) => {
      const r = v.portDiaCm / 2;
      const area = Math.PI * r * r;
      const lenCm = (23562.5 * r * r) / (v.vbLiters * v.fbHz * v.fbHz) - 1.463 * r;
      return [
        { label: 'Port Cross-Section Area', value: `${area.toFixed(1)} cm²` },
        { label: 'Required Port Length', value: `${Math.max(1, lenCm).toFixed(1)} cm` },
      ];
    },
  },
  'guitar-string-gauge-drop-tuning-tension': {
    fields: [
      { key: 'stdGauge', label: 'Standard E Bottom String (in)', defaultValue: 0.046, step: 0.002, min: 0.036 },
      { key: 'stepsDown', label: 'Semitones Tuned Down', defaultValue: 2, min: 1 },
    ],
    compute: (v) => {
      const rec = v.stdGauge * Math.pow(2, v.stepsDown / 24);
      return [{ label: 'Recommended Drop-Tuning Gauge', value: `${rec.toFixed(3)} in` }];
    },
  },
  'vinyl-record-turntable-cartridge-resonance': {
    fields: [
      { key: 'massG', label: 'Effective Tonearm + Cartridge Mass (g)', defaultValue: 18, min: 4 },
      { key: 'compCu', label: 'Compliance (×10⁻⁶ cm/dyne)', defaultValue: 12, min: 4 },
    ],
    compute: (v) => {
      const f = 1000 / (2 * Math.PI * Math.sqrt(v.massG * v.compCu));
      return [
        { label: 'Resonant Frequency', value: `${f.toFixed(2)} Hz` },
        { label: 'Target Range (8–12 Hz)', value: f >= 8 && f <= 12 ? 'Optimal match' : 'Outside 8–12 Hz target' },
      ];
    },
  },
  'acoustic-room-rt60-eyring-fitzroy-calc': {
    fields: [
      { key: 'vol', label: 'Room Volume (m³)', defaultValue: 120, min: 10 },
      { key: 'area', label: 'Surface Area (m²)', defaultValue: 150, min: 10 },
      { key: 'alpha', label: 'Avg Absorption α', defaultValue: 0.35, step: 0.01, min: 0.02 },
    ],
    compute: (v) => {
      const sabine = (0.161 * v.vol) / (v.area * v.alpha);
      const eyring = (0.161 * v.vol) / (-v.area * Math.log(1 - Math.min(0.99, v.alpha)));
      return [
        { label: 'Sabine RT60', value: `${sabine.toFixed(2)} s` },
        { label: 'Norris-Eyring RT60', value: `${eyring.toFixed(2)} s` },
      ];
    },
  },
  'guitar-speaker-cabinet-impedance-wiring': {
    fields: [
      { key: 'spkOhms', label: 'Single Speaker Impedance (Ω)', defaultValue: 8, min: 2 },
      { key: 'count', label: 'Speaker Count (2 or 4)', defaultValue: 4, min: 2 },
    ],
    compute: (v) => [
      { label: 'All Series Load', value: `${(v.spkOhms * v.count).toFixed(1)} Ω` },
      { label: 'All Parallel Load', value: `${(v.spkOhms / v.count).toFixed(2)} Ω` },
      ...(v.count === 4 ? [{ label: 'Series-Parallel (4×12)', value: `${v.spkOhms.toFixed(1)} Ω` }] : []),
    ],
  },
  'acoustic-horn-speaker-cutoff-frequency': {
    fields: [
      { key: 'flare', label: 'Exponential Flare Constant m (1/m)', defaultValue: 4.0, step: 0.2, min: 0.2 },
    ],
    toneHz: (v) => (v.flare * 343) / (4 * Math.PI),
    compute: (v) => [
      { label: 'Horn Cutoff Frequency (fc)', value: `${((v.flare * 343) / (4 * Math.PI)).toFixed(1)} Hz` },
    ],
  },
  'drum-tuning-lug-pitch-fundamental-hz': {
    fields: [
      { key: 'diaIn', label: 'Drum Diameter (inches)', defaultValue: 14, min: 6 },
      { key: 'fundHz', label: 'Fundamental Pitch (Hz)', defaultValue: 185, min: 40 },
    ],
    toneHz: (v) => v.fundHz,
    compute: (v) => [
      { label: 'Fundamental Pitch', value: `${v.fundHz} Hz` },
      { label: '1st Overtone / Lug Pitch (~1.59×)', value: `${(v.fundHz * 1.59).toFixed(1)} Hz` },
    ],
  },
  'acoustic-bass-trap-porous-absorber-depth': {
    fields: [
      { key: 'targetHz', label: 'Target Bass Mode (Hz)', defaultValue: 80, min: 25 },
      { key: 'airGapCm', label: 'Air Gap Behind Panel (cm)', defaultValue: 10, min: 0 },
    ],
    compute: (v) => {
      const quarterWaveCm = (343 / (4 * v.targetHz)) * 100;
      return [
        { label: 'Quarter-Wave Depth (λ/4)', value: `${quarterWaveCm.toFixed(1)} cm` },
        { label: 'Panel Thickness Needed (with air gap)', value: `${Math.max(5, quarterWaveCm - v.airGapCm).toFixed(1)} cm` },
      ];
    },
  },
  'acoustic-line-array-line-source-distance': {
    fields: [
      { key: 'arrayLenM', label: 'Array Height (m)', defaultValue: 3.5, step: 0.1, min: 0.5 },
      { key: 'freq', label: 'Frequency (Hz)', defaultValue: 1000, min: 100 },
    ],
    compute: (v) => {
      const dt = (v.arrayLenM * v.arrayLenM * v.freq) / (2 * 343);
      return [{ label: 'Near-to-Far Field Transition (dt)', value: `${dt.toFixed(1)} m` }];
    },
  },
  'guitar-amplifier-tube-bias-plate-wattage': {
    fields: [
      { key: 'plateMaxW', label: 'Tube Max Plate Dissipation (EL34=25W, 6L6GC=30W)', defaultValue: 25, min: 5 },
      { key: 'plateV', label: 'Plate Voltage B+ (V)', defaultValue: 450, min: 150 },
    ],
    compute: (v) => [
      { label: '60% Bias Current (Safe Cool)', value: `${((0.6 * v.plateMaxW * 1000) / v.plateV).toFixed(1)} mA` },
      { label: '70% Bias Current (Hot Max)', value: `${((0.7 * v.plateMaxW * 1000) / v.plateV).toFixed(1)} mA` },
    ],
  },
};

export const AUDIO_VIDEO_CALC_IDS = new Set<string>(Object.keys(CALC_SPECS));

export function AudioVideoCalcStudio({ tool }: { tool: ToolDefinition }) {
  const key = tool.presetKey || tool.id;
  const spec = CALC_SPECS[key];

  const [values, setValues] = useState<Record<string, number>>(() => {
    const init: Record<string, number> = {};
    if (spec) for (const f of spec.fields) init[f.key] = f.defaultValue;
    return init;
  });

  const rows = useMemo(() => (spec ? spec.compute(values) : []), [spec, values]);

  if (!spec) return null;

  const playRefTone = async () => {
    if (!spec.toneHz) return;
    const hz = Math.max(20, Math.min(20000, spec.toneHz(values)));
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.frequency.value = hz;
    g.gain.setValueAtTime(0.18, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.0);
    osc.connect(g).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 1.05);
    window.setTimeout(() => { void ctx.close(); }, 1200);
  };

  return (
    <section className={PANEL}>
      <div className="grid gap-3 sm:grid-cols-2">
        {spec.fields.map((f) => (
          <label key={f.key} className="text-xs text-[#A3A3A3]">
            {f.label}
            <input
              type="number"
              step={f.step ?? 1}
              min={f.min}
              value={values[f.key] ?? f.defaultValue}
              onChange={(e) => setValues((prev) => ({ ...prev, [f.key]: Number(e.target.value) }))}
              className={FIELD + ' mt-1'}
            />
          </label>
        ))}
      </div>

      {spec.toneHz && (
        <button type="button" onClick={() => void playRefTone()} className={BTN}>
          Play Reference Tone ({spec.toneHz(values).toFixed(1)} Hz)
        </button>
      )}

      <div className="grid gap-2.5 sm:grid-cols-2">
        {rows.map((r) => (
          <div key={r.label} className="rounded-lg bg-[#0E1116] p-3 border border-white/[0.06]">
            <div className="text-[11px] text-[#7B8598]">{r.label}</div>
            <div className="mt-1 text-sm font-semibold text-white">{r.value}</div>
          </div>
        ))}
      </div>
    </section>
  );
}
