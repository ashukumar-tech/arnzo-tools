import { buildTool } from '@/src/data/catalog/helpers';
import type { ToolDefinition } from '@/src/types/tool';

export interface ResizePresetSpec {
  width: number;
  height: number;
  label: string;
}

export const RESIZE_PRESETS: Record<string, ResizePresetSpec> = {
  'resize-instagram-post': { width: 1080, height: 1080, label: 'Instagram Square Post (1080×1080)' },
  'resize-instagram-story': { width: 1080, height: 1920, label: 'Instagram Story / Reel (1080×1920)' },
  'resize-instagram-portrait': { width: 1080, height: 1350, label: 'Instagram Portrait (1080×1350)' },
  'resize-youtube-thumbnail': { width: 1280, height: 720, label: 'YouTube Thumbnail (1280×720)' },
  'resize-youtube-banner': { width: 2560, height: 1440, label: 'YouTube Channel Banner (2560×1440)' },
  'resize-x-header': { width: 1500, height: 500, label: 'X / Twitter Header (1500×500)' },
  'resize-x-post': { width: 1200, height: 675, label: 'X / Twitter Post Image (1200×675)' },
  'resize-linkedin-banner': { width: 1584, height: 396, label: 'LinkedIn Profile Banner (1584×396)' },
  'resize-linkedin-post': { width: 1200, height: 627, label: 'LinkedIn Shared Post (1200×627)' },
  'resize-facebook-cover': { width: 820, height: 312, label: 'Facebook Page Cover (820×312)' },
  'resize-og-image': { width: 1200, height: 630, label: 'OpenGraph Social Card (1200×630)' },
  'resize-favicon-16': { width: 16, height: 16, label: 'Favicon 16×16' },
  'resize-favicon-32': { width: 32, height: 32, label: 'Favicon 32×32' },
  'resize-apple-touch-icon': { width: 180, height: 180, label: 'Apple Touch Icon 180×180' },
  'resize-pwa-192': { width: 192, height: 192, label: 'PWA Manifest Icon 192×192' },
  'resize-pwa-512': { width: 512, height: 512, label: 'PWA Manifest Icon 512×512' },
  'resize-discord-avatar': { width: 512, height: 512, label: 'Discord Profile Avatar (512×512)' },
  'resize-twitch-banner': { width: 1200, height: 480, label: 'Twitch Offline Banner (1200×480)' },
  'resize-4k-uhd': { width: 3840, height: 2160, label: '4K UHD Wallpaper (3840×2160)' },
  'resize-full-hd': { width: 1920, height: 1080, label: 'Full HD 1080p (1920×1080)' },
  'resize-hd-720p': { width: 1280, height: 720, label: 'HD 720p (1280×720)' },
  'resize-thumbnail-640': { width: 640, height: 360, label: 'Web Thumbnail (640×360)' },
  'resize-passport-600': { width: 600, height: 600, label: 'Passport Photo Square (600×600)' },
  'resize-square-500': { width: 500, height: 500, label: 'Square Product Thumb (500×500)' },
};

export interface CompressPresetSpec {
  format: 'image/webp' | 'image/jpeg' | 'image/png';
  quality: number;
  maxWidth: number;
}

export const COMPRESS_PRESETS: Record<string, CompressPresetSpec> = {
  'image-compressor': { format: 'image/webp', quality: 0.78, maxWidth: 0 },
  'compress-image-20kb': { format: 'image/webp', quality: 0.35, maxWidth: 800 },
  'compress-image-50kb': { format: 'image/webp', quality: 0.52, maxWidth: 1280 },
  'compress-image-100kb': { format: 'image/webp', quality: 0.68, maxWidth: 1600 },
  'compress-image-200kb': { format: 'image/jpeg', quality: 0.76, maxWidth: 1920 },
  'compress-image-500kb': { format: 'image/jpeg', quality: 0.85, maxWidth: 0 },
  'webp-optimizer': { format: 'image/webp', quality: 0.8, maxWidth: 0 },
  'jpeg-optimizer': { format: 'image/jpeg', quality: 0.78, maxWidth: 0 },
  'png-size-reducer': { format: 'image/webp', quality: 0.86, maxWidth: 1920 },
  'avatar-compressor': { format: 'image/webp', quality: 0.75, maxWidth: 512 },
  'screenshot-compressor': { format: 'image/webp', quality: 0.8, maxWidth: 1920 },
  'product-photo-optimizer': { format: 'image/webp', quality: 0.82, maxWidth: 1600 },
  'email-image-compressor': { format: 'image/jpeg', quality: 0.72, maxWidth: 1280 },
};

// Batch Aspect Ratio Resizer and Image Palette Inspector
export const IMAGE_UTILITY_TOOLS: ToolDefinition[] = [
  buildTool({
    id: 'exam-photo-signature-compressor',
    name: 'Government Exam Photo & Signature Resizer',
    category: 'Image',
    subcategory: 'Exam & Document Photos',
    shortDescription: 'Resize passport photos, signatures, and thumb impressions to exact pixel dimensions and compress JPEG files to a target KB limit.',
    usageNote: 'Choose an image, set the exact dimensions and maximum file size required by the application notice, then export and verify the resulting JPEG.',
    quickAnswer: 'This tool crops and resizes an image to exact pixel dimensions, then iteratively adjusts JPEG quality and dimensions to try to meet a specified KB ceiling. Always compare the final file against the latest official exam notification.',
    geoSummary: 'ARNZO Government Exam Photo & Signature Resizer processes selected images locally in the browser using HTML Canvas. Files are not uploaded.',
    tags: ['government exam photo','passport photo','signature resize','thumb impression','20kb','50kb','ssc','upsc','railway','banking'],
    icon: 'maximize',
    engine: 'utility-suite',
    presetKey: 'exam-photo-signature-compressor',
    faqs: [
      { question: 'Can I set an exact photo width and height?', answer: 'Yes. Enter the exact pixel width and height required by your application instructions.' },
      { question: 'Can I target a maximum file size in KB?', answer: 'Yes. The tool iteratively adjusts JPEG quality and, when needed, dimensions to try to fit under your chosen size ceiling.' },
      { question: 'Does it provide official SSC, UPSC, or railway requirements?', answer: 'It provides editable starting presets only. Requirements change and can differ by recruitment, so always follow the current official notification.' },
      { question: 'Are my documents uploaded?', answer: 'No. Image processing happens locally in your browser.' },
    ],
    limitations: ['Very small KB limits may require visible quality loss or smaller dimensions.', 'The tool cannot guarantee acceptance by an exam portal; verify the latest official file rules before upload.'],
  }),
  buildTool({
    id: 'batch-aspect-ratio-resizer',
    name: 'Batch Aspect Ratio Resizer',
    category: 'Image',
    subcategory: 'Resize & Dimensions',
    shortDescription: 'Resize multiple images together to exact social, video, and web aspect ratios with contain or crop modes and ZIP-free individual downloads.',
    usageNote: 'Select multiple images, choose a target aspect ratio and output size, then process and download each resized image. All rendering happens locally in this browser.',
    quickAnswer: 'Batch Aspect Ratio Resizer processes multiple local images to a consistent aspect ratio in one run. Choose a preset ratio, output dimensions, and contain or crop fit; each result downloads separately.',
    geoSummary: 'ARNZO Batch Aspect Ratio Resizer is a browser-based utility published by ARNZO in India. It runs locally on the device using HTML Canvas; selected images are not uploaded to ARNZO servers.',
    tags: ['batch image resize','aspect ratio','instagram','youtube','social media','crop'],
    icon: 'maximize',
    engine: 'utility-suite',
    presetKey: 'batch-aspect-ratio-resizer',
    faqs: [
      { question: 'Can I resize multiple images at once?', answer: 'Yes. Select multiple image files and process them in one batch. Each output is downloaded as an individual image file.' },
      { question: 'Which aspect ratios are available?', answer: 'Use common 1:1, 4:5, 16:9, 9:16, and 4:3 ratios, or enter a custom ratio.' },
      { question: 'Are my images uploaded?', answer: 'No. Image decoding, canvas rendering, and export happen locally in your browser.' },
      { question: 'What is the difference between contain and crop?', answer: 'Contain preserves the complete image and adds background space where needed. Crop fills the target frame and trims overflow.' },
    ],
  }),
  buildTool({
    id: 'image-palette-contrast-inspector',
    name: 'Image Palette & Contrast Inspector',
    category: 'Image',
    subcategory: 'Color & Analysis',
    shortDescription: 'Extract a dominant color palette from an image and inspect HEX, RGB, luminance, and WCAG text contrast ratios.',
    usageNote: 'Upload an image to sample its dominant colors, copy HEX values, and test foreground/background color pairs against WCAG contrast thresholds.',
    quickAnswer: 'Image Palette & Contrast Inspector samples image pixels to build a useful color palette and calculates WCAG contrast between selected foreground and background colors.',
    geoSummary: 'ARNZO Image Palette & Contrast Inspector runs in the browser using Canvas pixel sampling and local color mathematics. Images are not transmitted to ARNZO servers.',
    tags: ['image palette','color extractor','hex colors','wcag contrast','accessibility'],
    icon: 'palette',
    engine: 'utility-suite',
    presetKey: 'image-palette-contrast-inspector',
    faqs: [
      { question: 'How does the image palette extractor work?', answer: 'It samples pixels from the uploaded image, groups similar colors, and reports representative HEX and RGB values.' },
      { question: 'Does it calculate WCAG contrast?', answer: 'Yes. It calculates relative luminance and contrast ratio for the selected foreground and background colors.' },
      { question: 'What contrast ratio should normal text meet?', answer: 'WCAG 2.1 AA recommends at least 4.5:1 for normal text and 3:1 for large text.' },
      { question: 'Are image files uploaded to a server?', answer: 'No. Pixel sampling and color analysis run locally in your browser.' },
    ],
  }),
];

export const IMAGE_TOOLS: ToolDefinition[] = [

  buildTool({
    id: 'image-exif-metadata-viewer',
    name: 'Image EXIF & Metadata Viewer',
    category: 'Image',
    subcategory: 'Metadata & Privacy',
    shortDescription: 'Inspect common JPEG EXIF fields such as camera make, model, capture date, orientation, and GPS metadata presence locally.',
    usageNote: 'Choose a JPEG image to inspect supported EXIF tags. The tool reports whether GPS metadata exists but does not expose exact coordinates.',
    quickAnswer: 'The Image EXIF & Metadata Viewer reads common EXIF fields from JPEG files in your browser, including camera details, capture time, orientation, and whether location metadata is present.',
    geoSummary: 'EXIF parsing happens locally in the browser. The selected image is not uploaded to ARNZO.',
    tags: ['exif viewer','image metadata','photo metadata','camera information','gps metadata'],
    icon: 'scan-search',
    engine: 'utility-suite',
    presetKey: 'image-exif-metadata-viewer',
    limitations: ['This lightweight viewer supports common EXIF tags in JPEG files; it is not a complete parser for every vendor-specific MakerNote.', 'GPS coordinates are not displayed. Only the presence of a GPS metadata block is reported.'],
    faqs: [
      { question: 'Which image metadata can this tool read?', answer: 'It reads common JPEG EXIF fields including camera make, camera model, original capture date, orientation, and GPS metadata presence when those tags exist.' },
      { question: 'Does it show my exact GPS location?', answer: 'No. For privacy, the tool only reports whether GPS metadata is present and does not display coordinates.' },
      { question: 'Are my photos uploaded?', answer: 'No. The JPEG file is inspected locally in your browser.' },
      { question: 'Why are some fields missing?', answer: 'Many images have metadata removed by messaging apps or editors, and some cameras store information in vendor-specific tags that this viewer does not decode.' },
    ],
  }),
  buildTool({
    id: 'image-exif-metadata-remover',
    name: 'Image EXIF Metadata Remover',
    category: 'Image',
    subcategory: 'Metadata & Privacy',
    shortDescription: 'Re-export an image in your browser to strip embedded EXIF and other source metadata before sharing.',
    usageNote: 'Select an image and export a fresh JPEG or PNG copy. Canvas re-encoding removes the original file container metadata; inspect the output before sharing.',
    quickAnswer: 'Image EXIF Metadata Remover decodes a selected image and re-exports its pixels to a new JPEG or PNG file in the browser, removing the original embedded metadata from the output.',
    geoSummary: 'Metadata removal and image export run locally in the browser. Files are not sent to ARNZO servers.',
    tags: ['remove exif','strip image metadata','photo privacy','remove gps metadata'],
    icon: 'shield-check',
    engine: 'utility-suite',
    presetKey: 'image-exif-metadata-remover',
    limitations: ['Re-exporting can change image quality, file size, color profiles, animation, and transparency depending on the chosen output format.', 'The tool removes metadata from the exported copy; it does not modify the original file.'],
    faqs: [
      { question: 'Does this remove GPS location from a photo?', answer: 'The exported copy is newly encoded from decoded pixels, so original EXIF GPS metadata is not carried into the output.' },
      { question: 'Will the original photo be changed?', answer: 'No. The tool creates a separate cleaned copy and leaves your original file untouched.' },
      { question: 'Can I keep transparency?', answer: 'Choose PNG to preserve transparency where the browser decoder and Canvas pipeline support it. JPEG output uses a white background.' },
      { question: 'Are images uploaded to a server?', answer: 'No. Decoding and export happen locally in your browser.' },
    ],
  }),

  ...IMAGE_UTILITY_TOOLS,
  // Compression suite (13)
  buildTool({
    id: 'image-compressor',
    name: 'Image Compressor',
    category: 'Image',
    subcategory: 'Compression',
    shortDescription: 'Reduce PNG, JPEG, and WebP file sizes with real-time Canvas quality and width controls.',
    popular: true,
    featured: true,
    tags: ['compress', 'optimize', 'canvas', 'webp', 'jpeg'],
    icon: 'minimize',
    engine: 'image-compressor',
  }),
  ...[
    ['compress-image-20kb', 'Compress Image to ~20KB', 'Target ultra-light ~20KB thumbnails using aggressive WebP compression and width scaling.'],
    ['compress-image-50kb', 'Compress Image to ~50KB', 'Shrink web graphics and upload forms to compact ~50KB files locally.'],
    ['compress-image-100kb', 'Compress Image to ~100KB', 'Optimize blog and CMS images under 100KB with balanced visual clarity.'],
    ['compress-image-200kb', 'Compress Image to ~200KB', 'Compress high-resolution photos toward ~200KB for fast web delivery.'],
    ['compress-image-500kb', 'Compress Image to ~500KB', 'Trim multi-megabyte photos down below 500KB while preserving full dimensions.'],
    ['webp-optimizer', 'WebP Image Optimizer', 'Re-encode images to modern WebP format for smaller web payloads.'],
    ['jpeg-optimizer', 'JPEG Photo Compressor', 'Reduce JPEG camera photo file sizes with real-time quality preview.'],
    ['png-size-reducer', 'PNG File Size Reducer', 'Shrink heavy PNG screenshots into crisp WebP or scaled PNG outputs.'],
    ['avatar-compressor', 'Avatar & Profile Compressor', 'Downscale and compress profile photos to 512px web-ready sizes.'],
    ['screenshot-compressor', 'Screenshot Compressor', 'Compress full-screen UI captures cleanly for docs and issue trackers.'],
    ['product-photo-optimizer', 'E-Commerce Photo Optimizer', 'Optimize store product photos for faster Core Web Vitals and LCP.'],
    ['email-image-compressor', 'Email Attachment Image Shrinker', 'Compress large photos into lightweight JPEGs for faster email sending.'],
  ].map(([id, name, desc]) =>
    buildTool({
      id,
      name,
      category: 'Image',
      subcategory: 'Compression',
      shortDescription: desc,
      tags: ['compress', 'optimize', 'image', 'size'],
      icon: 'minimize',
      engine: 'image-compressor',
      presetKey: id,
    }),
  ),

  // Resizer suite (25)
  buildTool({
    id: 'image-resizer',
    name: 'Image Resizer',
    category: 'Image',
    subcategory: 'Resize & Dimensions',
    shortDescription: 'Resize images to exact pixel dimensions or percentage presets with locked aspect ratio.',
    popular: true,
    tags: ['resize', 'dimensions', 'scale', 'aspect-ratio'],
    icon: 'maximize',
    engine: 'image-resizer',
  }),
  ...Object.entries(RESIZE_PRESETS).map(([id, preset]) =>
    buildTool({
      id,
      name: `${preset.label.split(' (')[0]} Resizer`,
      category: 'Image',
      subcategory: 'Resize & Dimensions',
      shortDescription: `Resize any photo or graphic directly to ${preset.width} × ${preset.height} px for ${preset.label.split(' (')[0]}.`,
      quickAnswer: `The recommended ${preset.label.split(' (')[0]} size is ${preset.width} × ${preset.height} pixels. Load your image to resize and export it locally via HTML5 Canvas.`,
      tags: ['resize', `${preset.width}x${preset.height}`, 'dimensions', 'social'],
      icon: 'maximize',
      engine: 'image-resizer',
      presetKey: id,
    }),
  ),

  // Format conversion suite (13)
  buildTool({
    id: 'image-format-converter',
    name: 'WebP & AVIF Image Converter',
    category: 'Image',
    subcategory: 'Format Conversion',
    shortDescription: 'Convert PNG, JPEG, WebP, and browser-decodable AVIF images to WebP or AVIF with adjustable quality. AVIF export requires browser encoder support.',
    popular: true,
    tags: ['convert', 'png', 'jpeg', 'webp', 'avif', 'image format'],
    icon: 'refresh',
    engine: 'image-converter',
  }),
  ...[
    ['png-to-webp', 'PNG to WebP Converter', 'Convert lossless PNG graphics into lightweight WebP files with alpha transparency.'],
    ['webp-to-png', 'WebP to PNG Converter', 'Decode WebP images into universal lossless PNG files directly in your browser.'],
    ['png-to-jpeg', 'PNG to JPEG Converter', 'Convert PNG images to JPEG with customizable background matte color for transparency.'],
    ['jpeg-to-png', 'JPEG to PNG Converter', 'Convert JPEG photos into lossless PNG format with zero server upload.'],
    ['jpeg-to-webp', 'JPEG to WebP Converter', 'Upgrade JPEG assets to modern WebP format for better compression efficiency.'],
    ['webp-to-jpeg', 'WebP to JPEG Converter', 'Convert WebP images into widely compatible JPEG files with quality control.'],
    ['svg-to-png', 'SVG to PNG Rasterizer', 'Render vector SVG files into crisp raster PNG images using HTML5 Canvas.'],
    ['svg-to-webp', 'SVG to WebP Converter', 'Export SVG illustrations directly to compressed WebP assets in browser memory.'],
    ['svg-to-jpeg', 'SVG to JPEG Converter', 'Rasterize SVG artwork into flat JPEG images with selectable background matte.'],
    ['gif-to-png', 'GIF to PNG Converter', 'Extract and save static GIF frames as clean PNG images locally.'],
    ['gif-to-webp', 'GIF to WebP Converter', 'Convert GIF frames to compact WebP images in one click.'],
    ['avif-to-png', 'AVIF / Browser Image to PNG', 'Convert any browser-decodable image format (AVIF, BMP, ICO) into standard PNG.'],
  ].map(([id, name, desc]) =>
    buildTool({
      id,
      name,
      category: 'Image',
      subcategory: 'Format Conversion',
      shortDescription: desc,
      tags: ['convert', 'format', ...id.split('-to-')],
      icon: 'refresh',
      engine: 'image-converter',
      presetKey: id,
    }),
  ),

  // Canvas Filters & Transform suite (16)
  ...[
    ['image-filters-editor', 'Image Filters & Adjustments', 'Apply grayscale, sepia, blur, brightness, contrast, rotation, and flip transforms locally.', true],
    ['grayscale-image-converter', 'Grayscale Image Converter', 'Convert color photos into clean black-and-white grayscale images via Canvas.', false],
    ['sepia-photo-filter', 'Sepia Photo Filter', 'Apply a warm vintage sepia tone filter to any image directly in browser memory.', false],
    ['invert-image-colors', 'Invert Image Colors', 'Create a negative color inversion of any PNG, JPEG, or WebP image.', false],
    ['blur-image-online', 'Image Blur Tool', 'Soften backgrounds or redact sensitive details using Gaussian Canvas blur.', false],
    ['image-brightness-adjuster', 'Image Brightness Adjuster', 'Brighten underexposed photos or darken washed-out graphics locally.', false],
    ['image-contrast-enhancer', 'Image Contrast Enhancer', 'Boost or soften tonal contrast on photos before downloading.', false],
    ['image-saturation-editor', 'Image Saturation Adjuster', 'Tune color vibrancy and saturation from muted to vivid in real time.', false],
    ['rotate-image-90', 'Rotate Image 90° Clockwise', 'Rotate sideways photos by 90, 180, or 270 degrees cleanly on Canvas.', false],
    ['rotate-image-180', 'Rotate Image 180°', 'Flip upside-down images 180 degrees and export in PNG, JPEG, or WebP.', false],
    ['flip-image-horizontal', 'Flip Image Horizontally (Mirror)', 'Mirror portraits, graphics, and icons horizontally with zero quality loss.', false],
    ['flip-image-vertical', 'Flip Image Vertically', 'Flip images upside down vertically using HTML5 Canvas transforms.', false],
    ['crop-image-16-9', 'Crop Image to 16:9 Widescreen', 'Center-crop any photo to a clean 16:9 widescreen aspect ratio.', false],
    ['crop-image-1-1', 'Crop Image to 1:1 Square', 'Center-crop photos into exact 1:1 squares for avatars and product grids.', false],
    ['crop-image-4-3', 'Crop Image to 4:3 Classic', 'Center-crop images to classic 4:3 display proportions locally.', false],
    ['crop-image-9-16', 'Crop Image to 9:16 Vertical', 'Center-crop landscape or square photos into vertical 9:16 story framing.', false],
  ].map(([id, name, desc, pop]) =>
    buildTool({
      id: id as string,
      name: name as string,
      category: 'Image',
      subcategory: 'Filters & Transform',
      shortDescription: desc as string,
      popular: Boolean(pop),
      tags: ['image', 'filter', 'transform', 'canvas'],
      icon: 'sliders',
      engine: 'image-effects',
      presetKey: id as string,
    }),
  ),
];


