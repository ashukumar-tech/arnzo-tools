import { COMPRESS_PRESETS, RESIZE_PRESETS } from '@/src/data/catalog/imageTools';
import type {
  HydratedToolDetails,
  ToolDefinition,
  ToolEngineId,
  ToolExampleRow,
  ToolFAQ,
} from '@/src/types/tool';
import { computeBusinessTool, getBusinessFields } from '@/src/utils/businessMath';
import { getToolMetaDescription, getToolTitle, getToolUsageNote } from '@/src/utils/toolHead';
import { convertUnitValue, formatUnitFactor, UNIT_GROUPS } from '@/src/utils/unitMath';

function toThirdPersonSummary(desc: string): string {
  const clean = desc.replace(/\s+/g, ' ').trim();
  const lowered = clean.charAt(0).toLowerCase() + clean.slice(1);
  return `helps users ${lowered}`;
}

interface EngineRuntimeMeta {
  runtime: string;
  privacy: string;
  limitations: string[];
  steps: (name: string, sub: string) => string[];
  tech: (name: string, sub: string, desc: string) => string;
}

function getEngineRuntimeInfo(engine: ToolEngineId): EngineRuntimeMeta {
  switch (engine) {
    case 'image-compressor':
      return {
        runtime: 'HTML5 Canvas 2D offscreen re-encoding (WebP, JPEG, PNG)',
        privacy: 'Images stay strictly in local browser Blob/ObjectURL memory and are never uploaded.',
        limitations: [
          'Animated GIF/WebP frames flatten to the first static frame during Canvas export.',
          'PNG-to-PNG re-encoding compresses cleanly when paired with max-width downscaling or switching to WebP/JPEG.',
        ],
        steps: (name) => [
          `Drop a PNG, JPEG, WebP, GIF, or SVG file into the ${name} upload zone.`,
          `Adjust the output format (WebP, JPEG, or PNG) and drag the compression quality slider.`,
          `Optionally apply a maximum width cap to downscale oversized high-DPI images.`,
          `Compare the original vs. compressed byte savings in real time and click Download.`,
        ],
        tech: (name, sub, desc) =>
          `${name} belongs to ARNZO's ${sub} suite. ${desc} Under the hood, the browser decodes the source bitmap via an offscreen HTMLImageElement, draws pixels onto a dedicated HTML5 Canvas 2D context with high-quality bicubic resampling, and exports a compressed Blob via canvas.toBlob(). Because WebP and JPEG allow variable lossy quantization, tuning the quality slider between 65% and 85% routinely shrinks photographic payloads by 40%–80% with negligible visual degradation. All temporary Object URLs are revoked automatically on reset or unmount to keep memory usage flat even on mobile devices.`,
      };
    case 'image-resizer':
      return {
        runtime: 'HTML5 Canvas 2D bicubic scaling with aspect-ratio lock',
        privacy: 'Resizing happens inside browser RAM with zero server transmission.',
        limitations: [
          'Upscaling a small raster photo far beyond its original dimensions cannot restore missing sensor detail.',
          'Browser Canvas allocation limits typically cap maximum export dimensions near 16,384 × 16,384 pixels depending on GPU memory.',
        ],
        steps: (name) => [
          `Load any local image file into ${name} via drag-and-drop or file picker.`,
          `Confirm or edit the pixel width and height, toggling Aspect Lock as needed.`,
          `Choose a quick scale preset or target export format (PNG, JPEG, or WebP).`,
          `Inspect the crisp live preview and download the resized image immediately.`,
        ],
        tech: (name, sub, desc) =>
          `${name} is part of ARNZO's ${sub} toolkit. ${desc} When resizing raster or vector artwork in the browser, the tool configures imageSmoothingEnabled=true and imageSmoothingQuality="high" on the HTML5 Canvas 2D pipeline before rendering to exact integer pixel coordinates. Locking the aspect ratio preserves original proportions automatically using naturalWidth and naturalHeight ratios, while social and icon presets let creators target exact platform specifications without opening heavy desktop editors.`,
      };
    case 'image-converter':
      return {
        runtime: 'HTML5 Canvas 2D MIME transcoding (PNG ↔ JPEG ↔ WebP)',
        privacy: 'Format conversion executes offline-capable inside your browser tab.',
        limitations: [
          'JPEG output cannot retain alpha transparency; choose a background matte color when converting transparent PNG or SVG artwork.',
          'EXIF GPS and camera profile tags are stripped on Canvas redraw, which improves privacy but removes embedded color ICC profiles.',
        ],
        steps: (name) => [
          `Select or drop your source image into ${name}.`,
          `Choose your target format (PNG, JPEG, or WebP) from the format selector.`,
          `When exporting to JPEG, pick a transparency matte color (White, Black, Obsidian, or custom).`,
          `Verify the converted preview and file size, then click Download.`,
        ],
        tech: (name, sub, desc) =>
          `${name} streamlines ${sub} directly in browser memory. ${desc} Because JPEG lacks an alpha channel, transparent pixels in PNG or SVG inputs would turn solid black by default in Canvas exports; ARNZO avoids that pitfall by painting your chosen background matte color underneath the image whenever JPEG is selected. For WebP and PNG targets, alpha transparency is preserved cleanly.`,
      };
    case 'image-effects':
      return {
        runtime: 'HTML5 Canvas CSS filter pipeline & 2D affine transforms',
        privacy: 'Image adjustments and crops never leave your device.',
        limitations: [
          'Blur and contrast adjustments bake permanently into exported pixel data.',
          'Very large multi-megapixel images may take a brief render frame when stacking Gaussian blur on mobile browsers.',
        ],
        steps: (name) => [
          `Upload any PNG, JPEG, WebP, or GIF into ${name}.`,
          `Use rotation, flip, or aspect-crop buttons to frame the composition.`,
          `Fine-tune brightness, contrast, saturation, grayscale, sepia, invert, or blur sliders.`,
          `Select your preferred export format and download the edited image.`,
        ],
        tech: (name, sub, desc) =>
          `${name} powers client-side ${sub} without external libraries. ${desc} The Canvas renderer computes exact source crop rectangles for 1:1, 16:9, 4:3, and 9:16 ratios, applies centered rotation and mirror scaling matrices, and evaluates hardware-accelerated ctx.filter strings before baking pixels into a clean downloadable Blob.`,
      };
    case 'subtitle-studio':
      return {
        runtime: 'Quantized Whisper speech recognition (ONNX Runtime Web / WASM) + Canvas captureStream burn-in',
        privacy: 'Video and audio stay in local browser memory with zero server uploads. Quantized Whisper model weights download once from Hugging Face and cache in browser storage.',
        limitations: [
          'First-run AI transcription downloads the selected quantized Whisper model (~40–75 MB); manual SRT/VTT import works offline anytime.',
          'Burned-in video export requires browser Canvas captureStream and MediaRecorder support.',
        ],
        steps: (name) => [
          `Upload a video or audio file into ${name}, or paste/upload an existing SRT/VTT file.`,
          'Click Generate AI Subtitles Locally (first run caches the quantized Whisper model).',
          'Edit timestamps, speaker labels, and caption styles (font, color, position, karaoke highlight).',
          'Export .srt, .vtt, styled .ass, or a burned-in video file.',
        ],
        tech: (name, sub, desc) =>
          `${name} belongs to ARNZO's ${sub} suite. ${desc} Audio is resampled to 16 kHz mono locally via OfflineAudioContext, transcribed on-device with quantized Whisper WASM, and rendered onto Canvas frames for MediaRecorder burn-in export.`,
      };
    case 'tts-suite':
      return {
        runtime: 'Piper neural text-to-speech with ONNX Runtime Web and WebAssembly in the browser',
        privacy: 'Text is synthesized in the local browser runtime and is not uploaded to an ARNZO server. Voice model assets are downloaded on demand from the configured model host.',
        limitations: [
          'The selected voice model must be downloaded before first use and can require tens of megabytes of storage.',
          'Synthesis speed and practical text length depend on device CPU, available memory, and browser capabilities.',
          'Offline operation depends on the runtime assets and voice model remaining available in browser storage.',
        ],
        steps: (name) => [
          `Enter or paste up to 2,500 characters into the ${name} text editor.`,
          'Choose a Hindi or English Piper voice from the voice selector.',
          'Generate speech; the first run downloads and caches the selected voice model.',
          'Play the generated audio or download the WAV file.',
        ],
        tech: (name, sub, desc) =>
          `${name} is part of ARNZO's ${sub} suite. ${desc} Piper neural synthesis runs client-side through ONNX Runtime Web and WebAssembly. Voice model files are fetched on demand and cached by the browser package; generated speech is returned as a WAV Blob for local playback and download.`,
      };
    case 'json-formatter':
      return {
        runtime: 'Native ECMAScript JSON.parse / JSON.stringify AST validation',
        privacy: 'Payloads and API responses remain 100% local in browser memory.',
        limitations: [
          'Numbers exceeding IEEE-754 safe integer precision (2^53 - 1) may be rounded by native JSON.parse unless stored as strings.',
          'Comments and trailing commas (JSON5/JSONC) are rejected intentionally to enforce strict RFC 8259 JSON compliance.',
        ],
        steps: (name) => [
          `Paste raw, minified, or malformed JSON into the input editor of ${name}.`,
          `Choose Pretty Print (2 spaces, 4 spaces, or Tabs) or Minify mode.`,
          `Optionally toggle Sort Keys to alphabetize nested object keys for cleaner diffs.`,
          `Copy the validated output or download it as a formatted .json file.`,
        ],
        tech: (name, sub, desc) =>
          `${name} provides instant ${sub} validation using the browser's native V8/SpiderMonkey JSON parser. ${desc} Whenever syntax errors occur—such as trailing commas, unquoted keys, or unclosed brackets—the validator maps the engine error offset into exact line and column coordinates so you can fix broken payloads in seconds.`,
      };
    case 'text-case':
      return {
        runtime: 'Unicode-aware RegExp & ECMAScript string transformation pipeline',
        privacy: 'All text editing, word counting, and transforms stay local.',
        limitations: [
          'Language-specific title-casing nuances (such as German Eszett or specialized brand camelCasing) follow English whitespace heuristics.',
          'Reading time estimates assume an average adult rate of 200 words per minute.',
        ],
        steps: (name) => [
          `Paste or type your text, list, or code identifiers into the ${name} workspace.`,
          `Inspect real-time word, unique word, character, line, and reading-time counters.`,
          `Click a one-click transformation or use Find & Replace to reshape the text.`,
          `Undo any step if needed, then copy to clipboard or download as a .txt file.`,
        ],
        tech: (name, sub, desc) =>
          `${name} handles ${sub} tasks using Unicode property escapes and line-aware tokenizers. ${desc} Identifier transforms such as camelCase, PascalCase, snake_case, kebab-case, and CONSTANT_CASE process each line independently so multi-line variable lists convert cleanly without merging rows together.`,
      };
    case 'password-generator':
      return {
        runtime: 'Web Crypto API (window.crypto.getRandomValues) with rejection sampling',
        privacy: 'Secrets are generated strictly in volatile browser memory and never logged or sent.',
        limitations: [
          'Requires a secure context or modern browser with Web Crypto support (supported in Chrome, Firefox, Safari, and Edge).',
          'Password strength estimates assume uniform random selection and do not account for external reuse or shoulder surfing.',
        ],
        steps: (name) => [
          `Select your generator mode (Standard, Passphrase, Hex, or Base64) inside ${name}.`,
          `Set desired character length and toggle uppercase, lowercase, numbers, or symbols.`,
          `Optionally exclude ambiguous characters (0, O, 1, l, I) or switch to Batch (5) mode.`,
          `Verify the calculated bit entropy strength and click Copy to place the secret on your clipboard.`,
        ],
        tech: (name, sub, desc) =>
          `${name} implements ${sub} generation using cryptographically secure pseudorandom numbers (CSPRNG) from window.crypto.getRandomValues(). ${desc} Unlike naive Math.random() + modulo implementations that introduce subtle character-distribution bias, ARNZO uses unbiased rejection sampling combined with Fisher-Yates shuffling so every character position is uniformly random.`,
      };
    case 'unit-converter':
      return {
        runtime: 'Double-precision IEEE-754 dimensional factor & affine unit conversion',
        privacy: 'Instant zero-latency browser calculation with no network requests.',
        limitations: [
          'Display formatting rounds results cleanly after 7–8 significant digits; extreme astronomical inputs use scientific notation.',
          'Month/year duration factors use standard 30-day and 365-day engineering conventions rather than leap-year calendar offsets.',
        ],
        steps: (name) => [
          `Enter any numeric value into the source input field of ${name}.`,
          `Review the instant converted output and one-click copy button.`,
          `Click Swap to reverse the conversion direction or switch related units from the dropdown.`,
          `Check the quick reference table below for common benchmark values.`,
        ],
        tech: (name, sub, desc) =>
          `${name} covers ${sub} conversions inside ARNZO's deterministic unit engine. ${desc} Linear units convert through an exact SI base unit multiplier, while temperature scales evaluate affine offsets (Celsius, Fahrenheit, Kelvin, and Rankine) accurately down to sub-zero and absolute-zero regimes.`,
      };
    case 'dev-codec':
      return {
        runtime: 'Browser Web Crypto (SubtleCrypto), TextEncoder/TextDecoder & deterministic parsers',
        privacy: 'Tokens, JWTs, hashes, and payloads never leave your browser.',
        limitations: [
          'Client-side JWT inspection decodes Base64URL header/payload claims without verifying remote JWKS signatures.',
          'SubtleCrypto hashing requires a modern browser context; legacy non-cryptographic checksums (CRC32) are intended for integrity checks rather than security.',
        ],
        steps: (name) => [
          `Paste your input string, token, or payload into ${name} (or load the built-in sample).`,
          `Provide any optional secondary parameter such as a secret key or test string.`,
          `Read the computed output immediately in the right-hand monospace panel.`,
          `Click Copy output or Download to save the result locally.`,
        ],
        tech: (name, sub, desc) =>
          `${name} operates inside ARNZO's ${sub} utility engine. ${desc} Binary and text codecs use UTF-8 TextEncoder/TextDecoder streams to handle international Unicode characters cleanly without legacy btoa/atob ASCII errors, while cryptographic digests leverage hardware-accelerated SubtleCrypto primitives directly inside the browser.`,
      };
    case 'utility-suite':
    case 'core-batch1':
    case 'core-batch2':
    case 'core-batch3':
    case 'core-batch5':
    case 'core-batch6':
    case 'core-batch7':
    case 'core-batch8':
    case 'core-batch9':
    case 'core-batch10':
    case 'core-batch11':
    case 'core-batch12':
    case 'core-batch13':
    case 'core-batch14':
    case 'core-batch15':
    case 'core-batch16':
    case 'core-batch17':
    case 'core-batch18':
    case 'core-batch19':
    case 'core-batch20':
    case 'core-batch21':
    case 'core-batch22':
    case 'core-batch23':
    case 'core-batch24':
    case 'core-batch25':
    case 'core-batch26':
    case 'core-batch27':
    case 'core-batch28':
    case 'core-batch29':
    case 'core-batch30':
    case 'core-batch31':
    case 'core-batch32':
    case 'core-batch33':
    case 'core-batch34':
    case 'core-batch35':
      return {
        runtime: 'Native browser APIs, HTML Canvas pixel sampling, and deterministic local text algorithms',
        privacy: 'Images, text, Markdown, and SEO drafts remain in local browser memory and are never uploaded.',
        limitations: [
          'Image output dimensions are subject to browser Canvas and available device memory limits.',
          'SERP previews are approximations; search engines may rewrite titles and descriptions for individual queries.',
          'Line-based text diffs do not perform syntax-aware or semantic code analysis.',
        ],
        steps: (name) => [
          `Open ${name} and enter or select the local image or text content required by the workspace.`,
          `Adjust the available format, dimensions, colors, headings, or comparison options.`,
          `Review the generated output and verify it against your intended use.`,
          `Copy or download the result; all processing stays in the current browser tab.`,
        ],
        tech: (name, sub, desc) =>
          `${name} is an in-browser ${sub} utility. ${desc} It uses native JavaScript and browser APIs without a server processing round-trip. Inputs remain in volatile page memory, and outputs are generated locally for immediate copying or download.`,
      };
    case 'calculator':
      return {
        runtime: 'Deterministic JavaScript / BigInt mathematical & date calculation engine',
        privacy: 'Financial figures, dates, and health metrics stay 100% private in your browser.',
        limitations: [
          'Financial projections use standard compounding assumptions and exclude lender origination fees or local tax filings.',
          'Health formulas (BMI, BMR, water intake) are population estimates and not clinical medical advice.',
        ],
        steps: (name) => [
          `Enter your starting values or calendar dates into the input fields of ${name}.`,
          `Every keystroke recalculates all primary and secondary metrics automatically.`,
          `Review the exact breakdown rows on the right-hand results panel.`,
          `Use the inline Copy icon beside any result row to copy the formatted figure.`,
        ],
        tech: (name, sub, desc) =>
          `${name} is an interactive ${sub} calculator built for instant browser precision. ${desc} Formulas execute synchronously using IEEE-754 floating-point math (and arbitrary-precision BigInt where large integer factorials or exact powers apply), avoiding rounding drift and displaying cleanly aligned tabular numerals.`,
      };
    case 'color-css':
      return {
        runtime: 'sRGB ↔ HSL/HSV/CMYK color math, W3C luminance & CSS rule generator',
        privacy: 'Design tokens and brand palettes are computed purely on the client.',
        limitations: [
          'CMYK approximations convert mathematically from device-independent sRGB and should be proofed against ICC print profiles before offset lithography.',
          'WCAG contrast calculations test solid hex colors without alpha translucency.',
        ],
        steps: (name) => [
          `Pick a color or enter a HEX / numeric value inside ${name}.`,
          `Inspect converted formats, WCAG contrast ratios, or interactive CSS sliders.`,
          `Preview the rendered color swatch, gradient, or shadow box in real time.`,
          `Click Copy beside any color value or CSS snippet to paste into your stylesheet.`,
        ],
        tech: (name, sub, desc) =>
          `${name} supports ${sub} workflows with accurate sRGB gamma linearization for W3C WCAG 2.1 contrast calculations and clean CSS3 rule formatting. All complementary, analogous, and triadic palettes derive deterministically from HSL hue wheel rotations.`,
      };
    case 'business-suite':
      return {
        runtime: 'Deterministic client-side business, financial, tax, logistics, and AI capacity modeling',
        privacy: 'All revenue, payroll, GST, customer retention, and infrastructure parameters remain in local browser memory.',
        limitations: [
          'Outputs reflect deterministic mathematical models; consult qualified accounting, tax, legal, or security leads before regulatory filings.',
          'Cloud pricing, AI token tariffs, and statutory payroll thresholds change over time—verify current vendor rate cards in editable inputs.',
        ],
        steps: (name) => [
          `Review the pre-populated realistic scenario values in ${name}.`,
          `Replace any numeric, percentage, or selection input with your operational data.`,
          `Inspect the instant multi-row tabular output and any automatic validation warnings.`,
          `Copy any computed value or export the full breakdown summary as a plain-text report.`,
        ],
        tech: (name, sub, desc) =>
          `${name} is part of ARNZO's Business & Operations utility suite covering ${sub}. ${desc} Formulas run synchronously in browser JavaScript with explicit division-by-zero guards, domain boundary warnings (such as inverted LTV/CAC ratios, excessive discount erosion, or negative cash runway), and aligned tabular numerals.`,
      };
    case 'video-suite':
      return {
        runtime: 'Native HTMLVideoElement media metadata, browser video decoding, and HTML Canvas frame capture',
        privacy: 'Selected video files are opened through local browser object URLs and are never uploaded.',
        limitations: [
          'Supported containers and codecs depend on the browser media decoder.',
          'Frame rate, codec profile, bitrate, and color metadata are not consistently exposed by browser APIs.',
          'Large videos and frame extraction can consume substantial device memory.',
        ],
        steps: (name) => [
          `Select a local video file in ${name}; it remains on your device.`,
          `Review the metadata or enter the timestamp and seek to the frame you want to inspect.`,
          `For dimension calculations, enter a width or height and choose a target aspect ratio.`,
          `Preview the result and export a captured frame when that option is available.`,
        ],
        tech: (name, sub, desc) =>
          `${name} is part of ARNZO's browser-local ${sub} suite. ${desc} Video inspection uses the native HTMLVideoElement metadata interface, while frame capture draws the decoded frame to an HTML Canvas and exports a PNG Blob. No server-side transcoding is performed.`,
      };
    case 'audio-suite':
      return {
        runtime: 'Web Audio API AudioContext decoding, PCM sample analysis, and HTML Canvas waveform rendering',
        privacy: 'Selected audio files are decoded in local browser memory and are never uploaded.',
        limitations: [
          'Supported audio containers and codecs depend on the browser audio decoder.',
          'Decoding a complete audio file can use substantial memory, especially for long or high-resolution recordings.',
          'Peak and RMS analysis does not provide true-peak or standards-based integrated LUFS loudness measurements.',
        ],
        steps: (name) => [
          `Select a local audio file in ${name}; it remains on your device.`,
          `Wait for the browser to decode the audio and inspect the available metadata or analysis.`,
          `Review the waveform or measured peak and RMS values, depending on the selected tool.`,
          `Export the waveform as a PNG when the visualizer provides an export option.`,
        ],
        tech: (name, sub, desc) =>
          `${name} is part of ARNZO's browser-local ${sub} suite. ${desc} Audio is decoded through the Web Audio API into PCM buffers. The analysis tools scan sample amplitudes for peak and RMS estimates, while the waveform visualizer draws a downsampled amplitude overview on HTML Canvas for PNG export. This is not a LUFS loudness meter or an audio transcoder.`,
      };
  }

  return {
    runtime: 'Native browser APIs and deterministic client-side processing',
    privacy: 'Inputs are processed locally in browser memory and are not uploaded.',
    limitations: ['Feature support and resource limits depend on the browser and device.'],
    steps: (name) => [
      `Open ${name} and provide the input requested by the workspace.`,
      'Review the available settings and processing options.',
      'Inspect the result and verify it against your intended use.',
      'Copy or download the output when an export option is available.',
    ],
    tech: (name, sub, desc) =>
      `${name} is a browser-based ${sub} utility. ${desc} Processing runs in the current browser session using native APIs; available features depend on browser support.`,
  };
}

function buildKeywords(name: string, category: string, sub: string, tags: string[]): string[] {
  const lower = name.toLowerCase();
  const catLower = category.toLowerCase();
  const subLower = sub.toLowerCase();

  const tagPhrases = tags
    .filter((t) => !lower.includes(t.toLowerCase()))
    .map((t) => `${lower} ${t.toLowerCase()}`);

  const base = [
    `${lower} online`,
    `free ${lower}`,
    `client side ${lower}`,
    `${lower} no upload`,
    `${lower} browser tool`,
    `arnzo ${lower}`,
    `${lower} utility`,
    `fast ${lower} tool`,
    `private ${lower}`,
    `${subLower} online tool`,
    `free ${subLower} utility`,
    `${catLower} browser tools`,
    `no signup ${lower}`,
    `offline capable ${lower}`,
    `instant ${lower}`,
    ...tagPhrases,
    `web based ${lower}`,
    `secure ${lower} online`,
  ];

  const unique: string[] = [];
  const seen = new Set<string>();
  for (const kw of base) {
    const clean = kw.replace(/\s+/g, ' ').trim();
    if (clean && !seen.has(clean)) {
      seen.add(clean);
      unique.push(clean);
    }
    if (unique.length >= 18) break;
  }
  return unique;
}

function buildConverterDynamicDetails(tool: ToolDefinition): {
  quickAnswer?: string;
  examples?: ToolExampleRow[];
  faqs?: ToolFAQ[];
} {
  if (tool.engine !== 'unit-converter' || !tool.presetKey) return {};
  const [groupId, fromId, toId] = tool.presetKey.split(':');
  const group = UNIT_GROUPS.find((g) => g.groupId === groupId);
  if (!group) return {};
  const from = group.units.find((u) => u.id === fromId);
  const to = group.units.find((u) => u.id === toId);
  if (!from || !to) return {};

  const oneUnit = formatUnitFactor(convertUnitValue(1, group, from, to));
  const tenUnits = formatUnitFactor(convertUnitValue(10, group, from, to));
  const hundredUnits = formatUnitFactor(convertUnitValue(100, group, from, to));
  const reverseUnit = formatUnitFactor(convertUnitValue(1, group, to, from));

  return {
    quickAnswer: `1 ${from.symbol} equals ${oneUnit} ${to.symbol}, and 1 ${to.symbol} equals ${reverseUnit} ${from.symbol}. Use this ARNZO ${group.subcategory.toLowerCase()} converter for instant client-side precision.`,
    examples: [
      { input: `1 ${from.symbol}`, output: `${oneUnit} ${to.symbol}`, note: 'Unit factor' },
      { input: `10 ${from.symbol}`, output: `${tenUnits} ${to.symbol}`, note: '10× reference' },
      { input: `100 ${from.symbol}`, output: `${hundredUnits} ${to.symbol}`, note: '100× benchmark' },
    ],
    faqs: [
      {
        question: `How do you convert ${from.name} (${from.symbol}) to ${to.name} (${to.symbol})?`,
        answer: `1 ${from.symbol} equals ${oneUnit} ${to.symbol}. ${group.isTemperature ? `Temperature conversions apply exact affine formulas between ${from.name} and ${to.name}.` : `Multiply your ${from.name} value by ${oneUnit} to obtain ${to.name}.`}`,
      },
      {
        question: `What is 100 ${from.name} in ${to.name}?`,
        answer: `100 ${from.symbol} is equal to ${hundredUnits} ${to.symbol}. You can verify any custom decimal or negative value in the calculator above.`,
      },
      {
        question: `Can I convert ${to.name} back to ${from.name}?`,
        answer: `Yes. Click the Swap button inside the converter to reverse the direction. 1 ${to.symbol} equals ${reverseUnit} ${from.symbol}.`,
      },
      {
        question: `How accurate is ARNZO's ${from.name} to ${to.name} converter?`,
        answer: `Every calculation runs in IEEE-754 double precision inside your browser using standardized ${group.subcategory.toLowerCase()} constants.`,
      },
      {
        question: `Does this ${from.name} to ${to.name} tool work without uploading data?`,
        answer: `Yes. All ${group.subcategory.toLowerCase()} conversions run 100% locally in browser memory with zero network calls.`,
      },
    ],
  };
}

function buildBusinessDynamicDetails(tool: ToolDefinition): {
  examples?: ToolExampleRow[];
  faqs?: ToolFAQ[];
} {
  if (tool.engine !== 'business-suite') return {};
  const key = tool.presetKey ?? tool.id;
  const fields = getBusinessFields(key);
  const defaults: Record<string, string> = {};
  for (const f of fields) defaults[f.key] = f.defaultValue;
  const computed = computeBusinessTool(key, defaults);
  const sectorLabel = tool.sector ?? tool.subcategory;

  const inputSummary = fields
    .slice(0, 3)
    .map((f) => `${f.label}: ${f.defaultValue}`)
    .join(', ');

  const primaryRow = computed.rows[0];
  const secondaryRow = computed.rows[1] ?? computed.rows[0];
  const examples: ToolExampleRow[] = [
    {
      input: inputSummary || 'Baseline scenario parameters',
      output: primaryRow ? `${primaryRow.label}: ${primaryRow.value}` : 'Calculated output',
      note: 'Baseline computation',
    },
    ...computed.rows.slice(1, 3).map((r) => ({
      input: `Baseline (${fields.length} inputs)`,
      output: `${r.label}: ${r.value}`,
      note: secondaryRow ? 'Derived metric' : 'Breakdown row',
    })),
  ];
  while (examples.length < 3) {
    examples.push(
      examples.length === 1
        ? {
            input: `Edge / zero-bound values in ${fields.length} inputs`,
            output: `Instant client-side warnings & safe arithmetic output`,
            note: `${sectorLabel} boundary guard`,
          }
        : {
            input: `Full ${tool.name} breakdown summary`,
            output: `Copyable tabular rows${computed.codeOutput ? ' + exportable snippet' : ' + plain-text report'}`,
            note: 'One-click local export',
          },
    );
  }

  const fieldNames = fields.map((f) => f.label).join(', ');
  const faqs: ToolFAQ[] = [
    {
      question: `What inputs does ${tool.name} require?`,
      answer: `${tool.name} accepts ${fields.length} editable ${sectorLabel.toLowerCase()} fields (${fieldNames}) and recalculates every metric live on every keystroke.`,
    },
    {
      question: `What sample result does ${tool.name} compute on its default baseline?`,
      answer: primaryRow
        ? `Using the pre-filled baseline (${inputSummary}), ${tool.name} calculates ${primaryRow.label} = ${primaryRow.value}${secondaryRow && secondaryRow !== primaryRow ? ` alongside ${secondaryRow.label} = ${secondaryRow.value}` : ''}.`
        : `${tool.name} computes deterministic multi-row tabular breakdowns immediately from your entered numbers.`,
    },
    {
      question: `How does ${tool.name} handle invalid inputs or threshold risks?`,
      answer: `Built-in validation guards prevent divide-by-zero errors and surface domain warnings automatically whenever margins, ratios, or capacity limits fall into negative or unsustainable ranges.`,
    },
    {
      question: `Are financial or operational numbers in ${tool.name} sent to any server?`,
      answer: `No. All ${sectorLabel.toLowerCase()} formulas run synchronously inside browser JavaScript memory so revenue, payroll, GST, or ledger values never leave your device.`,
    },
    {
      question: `Should ${tool.name} outputs be cross-checked before statutory or accounting filings?`,
      answer: `Yes. While formulas are deterministic and transparent, always verify tax rates, cloud tariffs, or compliance thresholds with a qualified advisor before formal filings.`,
    },
  ];

  return { examples, faqs };
}

function buildImageDynamicDetails(
  tool: ToolDefinition,
  info: EngineRuntimeMeta,
): {
  examples?: ToolExampleRow[];
  faqs?: ToolFAQ[];
} {
  const key = tool.presetKey ?? tool.id;

  if (tool.engine === 'image-resizer') {
    const spec = RESIZE_PRESETS[key];
    const targetLabel = spec ? `${spec.width} × ${spec.height} px` : 'Custom pixel dimensions';
    const targetName = spec ? spec.label.split(' (')[0] : tool.name;
    const ratio = spec ? (spec.width / spec.height).toFixed(2) : 'custom';

    const examples: ToolExampleRow[] = spec
      ? [
          { input: `4000×3000 source photo`, output: `${spec.width}×${spec.height} px (${targetName})`, note: `Ratio ${ratio}:1` },
          { input: `${spec.width * 2}×${spec.height * 2} Retina export`, output: `${spec.width}×${spec.height} px`, note: 'Exact 50% crisp downscale' },
          { input: `Transparent PNG graphic`, output: `${spec.width}×${spec.height} px WebP/PNG`, note: 'Alpha preserved' },
        ]
      : [
          { input: '4000×3000 camera photo', output: '1280×960 px (aspect locked)', note: 'Web-ready dimensions' },
          { input: '1024×1024 square icon', output: '512×512 px export', note: '50% clean scale' },
          { input: '1920×1080 slide', output: '1280×720 px export', note: 'HD thumbnail resize' },
        ];

    const faqs: ToolFAQ[] = [
      {
        question: `What dimensions does ${tool.name} export by default?`,
        answer: spec
          ? `${tool.name} pre-fills exact ${spec.width} × ${spec.height} pixel dimensions tailored for ${targetName} while allowing custom overrides at any time.`
          : `${tool.name} supports arbitrary pixel widths and heights as well as quick 25%, 50%, 75%, and social size presets.`,
      },
      {
        question: `Does ${tool.name} prevent stretched or distorted photos?`,
        answer: `Yes. Enabling Aspect Lock automatically ties output height and width to the source image's natural aspect ratio, while unlocking lets you target exact ${targetLabel} bounds.`,
      },
      {
        question: `Which output format should I download from ${tool.name}?`,
        answer: `Choose WebP for smallest web payload with transparency, PNG for lossless UI icons or screenshots, or JPEG for compact photography without alpha transparency.`,
      },
      {
        question: `How does ${tool.name} preserve sharpness when resizing?`,
        answer: `ARNZO sets imageSmoothingEnabled = true and imageSmoothingQuality = "high" on the HTML5 Canvas 2D context before sampling pixels into integer target dimensions.`,
      },
      {
        question: `Are photos uploaded during ${tool.name} processing?`,
        answer: `No. ${info.privacy}`,
      },
    ];
    return { examples, faqs };
  }

  if (tool.engine === 'image-compressor') {
    const spec = COMPRESS_PRESETS[key] ?? COMPRESS_PRESETS['image-compressor'];
    const fmtLabel = spec.format.replace('image/', '').toUpperCase();
    const qPct = Math.round(spec.quality * 100);
    const widthNote = spec.maxWidth > 0 ? `${spec.maxWidth}px max width` : 'original dimensions';

    const examples: ToolExampleRow[] = [
      { input: `2.2 MB raw photo`, output: `${fmtLabel} @ ${qPct}% (${widthNote})`, note: `${tool.name} preset` },
      { input: `950 KB PNG capture`, output: `WebP lossless/lossy compact file`, note: 'Significant byte savings' },
      { input: `High-DPI 3840px banner`, output: spec.maxWidth > 0 ? `Downscaled to ${spec.maxWidth}px ${fmtLabel}` : `Compressed ${fmtLabel}`, note: 'Ready for fast LCP' },
    ];

    const faqs: ToolFAQ[] = [
      {
        question: `What preset settings does ${tool.name} apply?`,
        answer: `${tool.name} initializes with ${fmtLabel} output at ${qPct}% quality${spec.maxWidth > 0 ? ` and a ${spec.maxWidth}px maximum width cap` : ' preserving source dimensions'}, all adjustable via live sliders.`,
      },
      {
        question: `How can I hit an exact file size target in ${tool.name}?`,
        answer: `Watch the real-time compressed byte counter after adjusting the quality slider and max-width cap; lowering quality by 5–10% or constraining width shrinks output bytes immediately.`,
      },
      {
        question: `Why choose WebP over PNG or JPEG inside ${tool.name}?`,
        answer: `WebP typically achieves 25%–35% smaller files than equivalent JPEG and much smaller files than lossless PNG while retaining alpha transparency when needed.`,
      },
      {
        question: `Does ${tool.name} strip EXIF GPS location metadata?`,
        answer: `Yes. Re-encoding bitmaps through HTML5 Canvas naturally removes camera EXIF and GPS tags, outputting clean pixel data with smaller overhead.`,
      },
    ];
    return { examples, faqs };
  }

  if (tool.engine === 'image-converter') {
    const parts = key.split('-to-');
    const srcFmt = parts.length === 2 ? parts[0].toUpperCase() : 'PNG / JPEG / WebP';
    const dstFmt = parts.length === 2 ? parts[1].toUpperCase() : 'PNG / JPEG / WebP';

    const examples: ToolExampleRow[] = [
      { input: `sample.${srcFmt.toLowerCase().split(' ')[0]}`, output: `sample-converted.${dstFmt.toLowerCase().split(' ')[0]}`, note: `${tool.name} output` },
      { input: `Transparent RGBA asset`, output: dstFmt === 'JPEG' ? 'Flattened JPEG with chosen matte' : 'Alpha channel preserved', note: 'Alpha handling' },
      { input: `Local file with EXIF data`, output: `Clean ${dstFmt} Blob`, note: 'Zero metadata leak' },
    ];

    const faqs: ToolFAQ[] = [
      {
        question: `How does ${tool.name} transcode ${srcFmt} to ${dstFmt}?`,
        answer: `${tool.name} decodes your local ${srcFmt} image inside browser memory, renders it onto an offscreen HTML5 Canvas 2D surface, and encodes a fresh ${dstFmt} Blob via canvas.toBlob().`,
      },
      {
        question: `What happens to transparent backgrounds in ${tool.name}?`,
        answer: dstFmt === 'JPEG'
          ? `Because JPEG does not support alpha transparency, ${tool.name} fills your selected matte color (white, black, or custom HEX) behind transparent areas before export.`
          : `Both PNG and WebP preserve full alpha transparency cleanly when converting in ${tool.name}.`,
      },
      {
        question: `Does ${tool.name} work on vector SVGs or animated GIFs?`,
        answer: `Browsers decode SVG artwork and static first frames of animated GIF/WebP directly onto Canvas, allowing clean raster export to ${dstFmt}.`,
      },
      {
        question: `Are images ever sent to a conversion API by ${tool.name}?`,
        answer: `No. ${info.privacy}`,
      },
    ];
    return { examples, faqs };
  }

  // image-effects
  const examples: ToolExampleRow[] = [
    { input: `Source photo (1600×1200)`, output: `${tool.name} applied via ctx.filter`, note: 'Instant Canvas preview' },
    { input: `Portrait or UI screenshot`, output: `Baked PNG / JPEG / WebP export`, note: 'Downloadable Blob' },
    { input: `Original orientation`, output: `Adjusted brightness / crop / rotation`, note: 'Zero upload' },
  ];

  const faqs: ToolFAQ[] = [
    {
      question: `How does ${tool.name} process image adjustments?`,
      answer: `${tool.name} (${tool.id}) evaluates affine rotation/flip matrices, aspect crop rectangles, and CSS ctx.filter pipelines directly on an HTML5 Canvas 2D context in real time.`,
    },
    {
      question: `Does ${tool.name} permanently modify my original image file?`,
      answer: `No. Your source file on disk remains untouched; ${tool.name} renders edits to an in-memory Canvas buffer and exports a separate downloaded copy.`,
    },
    {
      question: `Can I combine ${tool.name} with format conversion before downloading?`,
      answer: `Yes. After applying your filter, crop, or rotation inside ${tool.name}, select PNG, JPEG, or WebP from the export selector prior to download.`,
    },
    {
      question: `Is ${tool.name} safe for sensitive documents or private photos?`,
      answer: `Yes. ${info.privacy}`,
    },
  ];
  return { examples, faqs };
}

function buildTextExamples(tool: ToolDefinition): ToolExampleRow[] {
  const key = tool.presetKey ?? tool.id;
  if (key.includes('camel') || key.includes('pascal') || key.includes('snake') || key.includes('kebab') || key.includes('constant') || key.includes('case')) {
    return [
      { input: 'user_profile_id', output: 'userProfileId / UserProfileId / USER_PROFILE_ID', note: `${tool.name} identifier transform` },
      { input: 'ARNZO browser utilities', output: 'arnzo-browser-utilities / Arnzo Browser Utilities', note: 'Slug & Title transforms' },
      { input: 'multiLineVariable\nsecondRowName', output: 'Line-by-line independent conversion', note: 'Rows stay separated' },
    ];
  }
  if (key.includes('tab') || key.includes('space') || key.includes('whitespace') || key.includes('line') || key.includes('wrap')) {
    return [
      { input: '\tconst ok = true;  ', output: '  const ok = true;', note: `${tool.name} spacing normalization` },
      { input: 'alpha\r\nbeta\r\n\r\ngamma', output: 'Clean normalized LF output', note: 'Consistent line endings' },
      { input: 'Long paragraph line > 80 chars', output: 'Word-wrapped cleanly at target width', note: 'Readable column wrap' },
    ];
  }
  if (key.includes('word') || key.includes('char') || key.includes('reading') || key.includes('density') || key.includes('frequency')) {
    return [
      { input: 'Fast client-side browser tool', output: '4 words · 31 chars · ~1s read time', note: `${tool.name} live telemetry` },
      { input: 'tool tool browser test', output: 'tool (2 · 50%), browser (1 · 25%), test (1 · 25%)', note: 'Keyword density %' },
      { input: 'Line 1\nLine 2\nLine 3', output: '3 lines · 6 words', note: 'Unicode-aware count' },
    ];
  }
  return [
    { input: 'Apple\nApple\nBanana\n100', output: 'Deduplicated / sorted / filtered list', note: `${tool.name} transform` },
    { input: 'Order #4092 · Email test@arnzo.com', output: 'Extracted or cleaned text segments', note: 'Regex-safe parsing' },
    { input: 'Multi-line raw text input', output: 'Copyable or downloadable .txt result', note: 'Zero upload' },
  ];
}

function buildColorCssExamples(tool: ToolDefinition): ToolExampleRow[] {
  const key = tool.presetKey ?? tool.id;
  if (key.includes('wcag') || key.includes('contrast') || key.includes('luminance') || key.includes('delta')) {
    return [
      { input: '#38BDF8 on #0B0D10', output: '9.56:1 contrast (WCAG AA & AAA Pass)', note: `${tool.name} check` },
      { input: '#94A3B8 on #14181F', output: '6.18:1 contrast (AA Pass / AAA Large)', note: 'Dark surface UI pair' },
      { input: '#38BDF8 relative luminance', output: 'L = 0.4648 (sRGB gamma linearized)', note: 'W3C formula' },
    ];
  }
  if (key.includes('px-') || key.includes('-px') || key.includes('clamp')) {
    return [
      { input: '16 px @ 16 px root', output: '1 rem / 1 em / 12 pt', note: `${tool.name} typography ratio` },
      { input: '24 px @ 1440 px viewport', output: '1.6667 vw', note: 'Responsive viewport scale' },
      { input: '16px–24px (375px–1280px)', output: 'clamp(1rem, 0.54vw + 0.87rem, 1.5rem)', note: 'Fluid CSS clamp()' },
    ];
  }
  if (key.startsWith('css-') || key.startsWith('tailwind')) {
    return [
      { input: `Interactive sliders inside ${tool.name}`, output: 'Production-ready CSS / Tailwind rule block', note: 'Live dark-mode preview' },
      { input: 'Anchor accent #38BDF8', output: 'Copy-ready CSS declaration or @keyframes', note: 'One-click clipboard copy' },
      { input: 'Responsive gap / blur / radius values', output: 'Clean cross-browser stylesheet snippet', note: 'No vendor bloat' },
    ];
  }
  return [
    { input: '#38BDF8 (Sky Accent)', output: 'rgb(56, 189, 248) · hsl(199, 93%, 60%)', note: `${tool.name} color conversion` },
    { input: '10-step 50–900 scale', output: 'Lightest tint (#E0F2FE) to darkest shade (#0C4A6E)', note: 'Design token ramp' },
    { input: 'Base brand color', output: 'Complementary (+180°) & Triadic (±120°) hues', note: 'HSL wheel math' },
  ];
}

function buildDevCodecExamples(tool: ToolDefinition): ToolExampleRow[] {
  const key = tool.presetKey ?? tool.id;
  if (key.includes('sha') || key.includes('hmac') || key.includes('hash') || key.includes('crc') || key.includes('sri') || key.includes('checksum')) {
    return [
      { input: '"ARNZO Browser Utilities"', output: 'Deterministic hex / Base64 digest', note: `${tool.name} via SubtleCrypto` },
      { input: 'UTF-8 string payload', output: 'Copyable cryptographic checksum', note: 'Standards compliant' },
      { input: 'Empty or modified single byte', output: 'Completely distinct avalanche hash', note: 'Instant recalculation' },
    ];
  }
  if (key.includes('jwt')) {
    return [
      { input: 'eyJhbGciOiJIUzI1NiIs... (Base64URL JWT)', output: 'Decoded Header JSON + Payload Claims + exp status', note: `${tool.name} parser` },
      { input: 'exp: 1735689600 claim', output: 'Human-readable UTC expiration comparison', note: 'Zero key upload' },
      { input: 'Malformed 2-segment token', output: 'Clear structural diagnostic message', note: 'Safe validation' },
    ];
  }
  if (key.includes('uuid') || key.includes('ulid') || key.includes('nanoid') || key.includes('salt') || key.includes('nonce') || key.includes('mac') || key.includes('session')) {
    return [
      { input: 'One-click Web Crypto generation', output: `Fresh ${tool.name} identifier`, note: 'CSPRNG randomness' },
      { input: 'Regenerate action', output: 'Unbiased unique value per run', note: 'Never cached or logged' },
      { input: 'Copy / Download .txt', output: 'Ready for config, DB seeds, or headers', note: 'Client-side only' },
    ];
  }
  if (key.includes('spf') || key.includes('dmarc') || key.includes('csp') || key.includes('cloudflare') || key.includes('security-txt') || key.includes('robots') || key.includes('cors')) {
    return [
      { input: 'Key-value config lines (domain, policy, directive)', output: `Valid ${tool.name} snippet`, note: 'Live template builder' },
      { input: 'Custom domain or strict rule edits', output: 'Updated header / DNS TXT / config record', note: 'Production syntax' },
      { input: 'Download / Copy output', output: 'Paste straight into Cloudflare Pages or DNS', note: 'Standards aligned' },
    ];
  }
  return [
    { input: `Sample ${tool.subcategory} payload`, output: `Transformed output via ${tool.name}`, note: 'UTF-8 safe execution' },
    { input: 'Malformed or edge-case input', output: 'Clear validation notice without crashing', note: 'Deterministic parser' },
    { input: 'Custom developer input', output: 'Copyable or downloadable .txt / .json result', note: 'Local browser memory' },
  ];
}

function buildCalculatorExamples(tool: ToolDefinition): ToolExampleRow[] {
  const key = tool.presetKey ?? tool.id;
  const subLower = tool.subcategory.toLowerCase();
  if (subLower.includes('finance') || key.includes('emi') || key.includes('sip') || key.includes('loan') || key.includes('compound') || key.includes('tax') || key.includes('roi')) {
    return [
      { input: 'Principal: 100,000 · Rate: 8.5% · Term: 5 yrs', output: `Computed ${tool.name} breakdown`, note: 'Standard compounding math' },
      { input: 'Rate = 0% edge scenario', output: 'Exact linear principal division (no NaN)', note: 'Zero-rate safe guard' },
      { input: 'Custom schedule inputs', output: 'Multi-row interest & principal split', note: 'Tabular numeral copy' },
    ];
  }
  if (subLower.includes('health') || key.includes('bmi') || key.includes('bmr') || key.includes('calorie') || key.includes('water')) {
    return [
      { input: 'Height: 175 cm · Weight: 70 kg · Age: 30', output: `Calculated ${tool.name} baseline metric`, note: 'Population equation' },
      { input: 'Adjusted activity / goal level', output: 'Updated daily estimate & range label', note: 'Reactive calculation' },
      { input: 'Boundary age or weight input', output: 'Safe validation & clean units', note: 'Informational reference' },
    ];
  }
  if (subLower.includes('date') || subLower.includes('time') || key.includes('age') || key.includes('unix') || key.includes('timezone')) {
    return [
      { input: 'Start / Target ISO date or epoch timestamp', output: `Exact ${tool.name} duration / date diff`, note: 'Calendar & leap-year aware' },
      { input: 'Current timestamp (Now)', output: 'UTC & local formatted conversion', note: 'Zero network sync needed' },
      { input: 'Historical or future date inputs', output: 'Days, weeks, hours & weekday breakdown', note: 'Instant update' },
    ];
  }
  return [
    { input: `Standard ${subLower} parameters`, output: `Immediate ${tool.name} solution rows`, note: 'IEEE-754 precision' },
    { input: 'Decimal or large integer arguments', output: 'Clean rounded & unrounded breakdown', note: 'Zero-division guarded' },
    { input: 'Reverse / sensitivity tweak', output: 'Live updated output on every keystroke', note: 'Copy any value row' },
  ];
}

function buildDomainFaqs(tool: ToolDefinition, info: EngineRuntimeMeta): ToolFAQ[] {
  const key = tool.presetKey ?? tool.id;
  const subLower = tool.subcategory.toLowerCase();

  switch (tool.engine) {
    case 'json-formatter':
      return [
        {
          question: `How does ${tool.name} locate syntax errors inside broken JSON?`,
          answer: `${tool.name} runs the browser's native RFC 8259 JSON.parse engine and converts character error offsets into exact line and column numbers so you can fix trailing commas or unquoted keys immediately.`,
        },
        {
          question: `What indentation and formatting modes does ${tool.name} support?`,
          answer: `You can format JSON with 2 spaces, 4 spaces, tabs, compact single-line Minify mode, or alphabetical key sorting for clean Git diffs.`,
        },
        {
          question: `Why does ${tool.name} reject comments or trailing commas?`,
          answer: `Strict RFC 8259 compliance ensures any payload validated by ${tool.name} is guaranteed to work in strict REST APIs, database JSON columns, and production parsers.`,
        },
        {
          question: `Are API payloads or credentials pasted into ${tool.name} uploaded?`,
          answer: `No. ${info.privacy}`,
        },
      ];

    case 'password-generator': {
      const bitTarget = key.includes('64')
        ? '256+ bits (~419 bits with full character sets)'
        : key.includes('32')
        ? '~209 bits with mixed characters'
        : key.includes('pin-4')
        ? '~13.3 bits (4 decimal digits)'
        : key.includes('pin-6')
        ? '~19.9 bits (6 decimal digits)'
        : key.includes('256') || key.includes('hex')
        ? '256 bits (64 hexadecimal characters)'
        : 'high Shannon entropy scaled to your selected length and character pool';
      return [
        {
          question: `How does ${tool.name} generate unbiased random characters?`,
          answer: `${tool.name} calls window.crypto.getRandomValues() paired with rejection sampling and Fisher-Yates shuffling, eliminating the modulo bias found in naive Math.random() generators.`,
        },
        {
          question: `How much entropy does ${tool.name} produce?`,
          answer: `This ${tool.name} configuration targets ${bitTarget}, and the workspace displays real-time Shannon bit-entropy calculations as you change character sets or length.`,
        },
        {
          question: `Can ${tool.name} avoid look-alike characters like 0/O or 1/l/I?`,
          answer: `Yes. Toggle the Exclude Ambiguous Characters option whenever generating passwords or SQL/Wi-Fi secrets that may be typed manually.`,
        },
        {
          question: `Are secrets generated by ${tool.name} ever logged or transmitted?`,
          answer: `No. ${info.privacy}`,
        },
      ];
    }

    case 'text-case':
      return [
        {
          question: `How does ${tool.name} handle multi-line lists and code identifiers?`,
          answer: `${tool.name} splits text safely per line and tokenizes camelCase, snake_case, kebab-case, and whitespace boundaries without collapsing separate lines together.`,
        },
        {
          question: `Does ${tool.name} support Unicode text and undo steps?`,
          answer: `Yes. String rules use Unicode-aware regular expressions, and the workspace retains local undo history so you can revert formatting changes in one click.`,
        },
        {
          question: `What metrics update live alongside ${tool.name}?`,
          answer: `Words, unique words, characters (with and without spaces), line count, reading time (~200 WPM), and top term frequency with percentage density recalculate as you type.`,
        },
        {
          question: `Do pasted drafts stay private inside ${tool.name}?`,
          answer: `Yes. ${info.privacy}`,
        },
      ];

    case 'color-css':
      return [
        {
          question: `How does ${tool.name} calculate color values and WCAG contrast?`,
          answer: `${tool.name} applies exact W3C sRGB gamma linearization for relative luminance and WCAG 2.1 AA (4.5:1) / AAA (7:1) contrast checks alongside deterministic HSL/CMYK math.`,
        },
        {
          question: `Can I preview and copy production CSS rules directly from ${tool.name}?`,
          answer: `Yes. Interactive sliders update a live dark-surface visual preview and generate clean, prefix-aware CSS or Tailwind utility code ready for your stylesheet.`,
        },
        {
          question: `Are CMYK print values from ${tool.name} exact for offset printing?`,
          answer: `Screen-to-CMYK conversion uses device-independent mathematical mapping from sRGB; always proof brand ink colors against your print house's ICC profile before press.`,
        },
        {
          question: `Is design system work saved or sent off-device by ${tool.name}?`,
          answer: `No. ${info.privacy}`,
        },
      ];

    case 'dev-codec':
      return [
        {
          question: `How does ${tool.name} process ${subLower} data inside the browser?`,
          answer: `${tool.name} relies on native TextEncoder/TextDecoder UTF-8 streams, SubtleCrypto Web Crypto APIs, and deterministic client-side parsers with zero network round-trips.`,
        },
        {
          question: `Does ${tool.name} safely handle international UTF-8 characters and emojis?`,
          answer: `Yes. Unlike legacy window.btoa/atob functions that throw on multi-byte characters, ARNZO encodes strings through UTF-8 byte arrays first.`,
        },
        {
          question: `Should tokens, keys, or JWTs inspected in ${tool.name} still be verified server-side?`,
          answer: `Yes. Client-side decoding and syntax checks in ${tool.name} are intended for local debugging; cryptographic signature verification against JWKS belongs in trusted backend services.`,
        },
        {
          question: `Are API keys, .env secrets, or hashes in ${tool.name} transmitted externally?`,
          answer: `No. ${info.privacy}`,
        },
      ];

    case 'calculator':
    default:
      return [
        {
          question: `What formulas and precision does ${tool.name} use?`,
          answer: `${tool.name} evaluates deterministic ${subLower} equations in IEEE-754 floating-point math (plus BigInt for exact large integers) with explicit zero-division and domain boundary guards.`,
        },
        {
          question: `Do ${tool.name} results update automatically as values change?`,
          answer: `Yes. Every keystroke updates all primary metrics and secondary breakdown rows immediately without a submit wait or page reload.`,
        },
        {
          question: `Can I copy individual result rows from ${tool.name}?`,
          answer: `Yes. Click the copy icon beside any output row in ${tool.name} to copy that exact value directly to your clipboard.`,
        },
        {
          question: `Are numbers entered into ${tool.name} stored or uploaded anywhere?`,
          answer: `No. ${info.privacy}`,
        },
      ];
  }
}

export function hydrateToolDetails(tool: ToolDefinition): HydratedToolDetails {
  const baseInfo = getEngineRuntimeInfo(tool.engine);
  const isGenericAudioVideoCoreBatch =
    tool.category === 'Audio & Video' &&
    tool.engine !== 'audio-suite' &&
    tool.engine !== 'video-suite' &&
    tool.engine !== 'tts-suite';
  const isGenericConvertersCoreBatch =
    tool.category === 'Converters' &&
    tool.engine !== 'unit-converter';
  const isTextWritingNonCase =
    tool.category === 'Text & Writing' &&
    tool.engine !== 'text-case';
  const info = isGenericAudioVideoCoreBatch
    ? {
        ...baseInfo,
        runtime:
          'Web Audio API (AudioContext / OfflineAudioContext), MediaRecorder, and deterministic acoustic/media math',
        privacy:
          'Audio, video, and acoustic parameters stay in local browser memory with zero server uploads.',
      }
    : isGenericConvertersCoreBatch
      ? {
          ...baseInfo,
          runtime:
            'Deterministic unit conversion formulas, standard reference tables, and browser Intl/TypedArray APIs',
          privacy:
            'Conversion values and payloads stay in local browser memory with zero server uploads.',
        }
      : isTextWritingNonCase
        ? {
            ...baseInfo,
            runtime:
              'Deterministic text transforms, Markdown/PDF/Unicode parsers, and SVG diagramming in browser memory',
            privacy:
              'Documents, text inputs, and local PDF files stay in browser memory with zero server uploads.',
          }
        : baseInfo;
  const converterDynamic = buildConverterDynamicDetails(tool);
  const businessDynamic = buildBusinessDynamicDetails(tool);
  const imageDynamic =
    tool.engine === 'image-compressor' ||
    tool.engine === 'image-resizer' ||
    tool.engine === 'image-converter' ||
    tool.engine === 'image-effects'
      ? buildImageDynamicDetails(tool, info)
      : {};

  const title = getToolTitle(tool);
  const metaDescription = getToolMetaDescription(tool);
  const usageNote = getToolUsageNote(tool);

  const lastReviewed = tool.lastReviewed ?? tool.editorial?.lastReviewed;
  const hasToolSpecificQuickAnswer = Boolean(
    converterDynamic.quickAnswer ?? tool.quickAnswer ?? tool.editorial?.summary,
  );
  const hasToolSpecificSteps = Boolean(tool.howToSteps && tool.howToSteps.length > 0);
  const hasToolSpecificTechnical = Boolean(
    tool.editorial?.formula ||
      tool.editorial?.workedExample ||
      (tool.editorial?.limitations && tool.editorial.limitations.length > 0) ||
      (tool.limitations && tool.limitations.length > 0) ||
      tool.formulaNote,
  );

  const aeoQuickAnswer =
    converterDynamic.quickAnswer ??
    tool.quickAnswer ??
    tool.editorial?.summary ??
    `${tool.name}: ${tool.shortDescription}`;

  const geoSummary =
    tool.geoSummary ??
    `Runs locally in your browser via ${info.runtime}.`;

  const howToSteps = tool.howToSteps && tool.howToSteps.length > 0 ? tool.howToSteps : [];
  const technicalDetails =
    tool.editorial?.formula ?? tool.formulaNote ?? '';

  const examples =
    converterDynamic.examples ??
    tool.examples ??
    businessDynamic.examples ??
    imageDynamic.examples ??
    (tool.engine === 'text-case'
      ? buildTextExamples(tool)
      : tool.engine === 'color-css'
      ? buildColorCssExamples(tool)
      : tool.engine === 'dev-codec'
      ? buildDevCodecExamples(tool)
      : tool.engine === 'calculator'
      ? buildCalculatorExamples(tool)
      : tool.engine === 'json-formatter'
      ? [
          { input: '{"b":2,"a":1}', output: '{\n  "a": 1,\n  "b": 2\n}', note: `${tool.name} formatted JSON` },
          { input: '{\n  "ok": true\n}', output: '{"ok":true}', note: 'Minified payload' },
          { input: '{"bad": [1, 2,]}', output: 'Syntax error at Line 1, Column 15', note: 'Trailing comma caught' },
        ]
      : []);

  const relatedKeywords = buildKeywords(tool.name, tool.category, tool.subcategory, tool.tags);
  const limitations =
    tool.editorial?.limitations && tool.editorial.limitations.length > 0
      ? tool.editorial.limitations
      : tool.limitations && tool.limitations.length > 0
      ? tool.limitations
      : [];

  const rawFaqs =
    converterDynamic.faqs ??
    (tool.faqs && tool.faqs.length > 0
      ? tool.faqs
      : businessDynamic.faqs ?? imageDynamic.faqs ?? []);

  const hasToolSpecificFaqs = rawFaqs.length > 0;

  const faqs = rawFaqs.map((f, idx) =>
    idx === 0 && !f.question.includes(tool.name) && !f.answer.includes(tool.name)
      ? { ...f, answer: `${tool.name}: ${f.answer}` }
      : f,
  );

  const siblingProduct =
    tool.id === 'json-formatter'
      ? {
          name: 'ARNZO JSON Formatter (Standalone)',
          description:
            'Prefer a distraction-free single-tool subdomain dedicated solely to JSON formatting and inspection?',
          url: 'https://json-formatter.arnzo.com/',
        }
      : undefined;

  return {
    title,
    metaDescription,
    h1: tool.name,
    usageNote,
    quickAnswer: aeoQuickAnswer,
    aeoQuickAnswer,
    geoSummary,
    howToSteps,
    technicalDetails,
    examples,
    relatedKeywords,
    limitations,
    processingSummary: `${info.runtime}. ${info.privacy}`,
    siblingProduct,
    faqs,
    hasToolSpecificQuickAnswer,
    hasToolSpecificSteps,
    hasToolSpecificTechnical,
    hasToolSpecificFaqs,
    lastReviewed,
    editorial: tool.editorial,
  };
}
