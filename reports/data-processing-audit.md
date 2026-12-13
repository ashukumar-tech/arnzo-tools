# Data Processing & Privacy Audit Report

- **Generated:** 2026-12-13T21:30:36.958Z
- **Total Published Tools Audited:** 3000

## Classification by Tool Count

| Class | Tool Count | % of Catalogue |
|---|---:|---:|
| LOCAL_ONLY | 2999 | 99.97% |
| CLIENT_WITH_NETWORK | 1 | 0.03% |
| SERVER_SIDE | 0 | 0% |
| THIRD_PARTY_API | 0 | 0% |
| HYBRID | 0 | 0% |
| UNKNOWN | 0 | 0% |

## Engine Network Scan Findings (`src/tools/*`)
- `CoreBatch15Engine.tsx`: external-url
- `DevCodecEngine.tsx`: external-url

## Exceptions
- **Local Neural Text to Speech** (`local-neural-text-to-speech`, engine `tts-suite`): `CLIENT_WITH_NETWORK` — Local neural TTS executes in-browser via ONNX/WASM but fetches voice model weights over HTTPS.

## Important Distinction
Tool-count percentages describe static catalogue capabilities, not user traffic, API volume, or session distribution.
