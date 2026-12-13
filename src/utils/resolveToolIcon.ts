import type { ToolDefinition, ToolIconKey } from '@/src/types/tool';

const SPECIFIC_EXPLICIT_ICONS = new Set<ToolIconKey>([
  'minimize',
  'maximize',
  'refresh',
  'sliders',
  'braces',
  'key',
  'timer',
  'image',
  'dollar',
  'wallet',
  'banknote',
  'coins',
  'landmark',
  'receipt',
  'percent',
  'fileText',
  'fileCheck',
  'triangle',
  'ruler',
  'sigma',
  'chart',
  'database',
  'terminal',
  'network',
  'cloud',
  'bot',
  'crop',
  'music',
  'audioWaveform',
  'video',
  'film',
  'lock',
  'fingerprint',
  'calendar',
  'clock',
  'checklist',
  'users',
  'contact',
  'shopping',
  'package',
  'truck',
  'building',
  'heart',
  'graduation',
  'book',
  'scale',
  'qr',
  'thermometer',
  'gauge',
  'megaphone',
  'sparkles',
]);

export function resolveToolIcon(tool: ToolDefinition): ToolIconKey {
  if (SPECIFIC_EXPLICIT_ICONS.has(tool.icon)) {
    return tool.icon;
  }

  const name = tool.name.toLowerCase();
  const sub = (tool.subcategory ?? '').toLowerCase();
  const sector = (tool.sector ?? '').toLowerCase();
  const desc = (tool.shortDescription ?? '').toLowerCase();
  const tags = (tool.tags ?? []).join(' ').toLowerCase();
  const all = `${name} ${sub} ${sector} ${tags} ${desc}`;

  // 1. Specific task & domain rules (most specific first)
  if (/\b(qr|barcode|vcard)\b/.test(all)) return 'qr';
  if (/\b(gst|vat|tax|tds|itr|hra|invoice|receipt|billing|customs duty|excise)\b/.test(all)) {
    return /\b(invoice|bill)\b/.test(name) ? 'fileText' : 'receipt';
  }
  if (/\b(percent|percentage|discount|markup|margin|gst split)\b/.test(name)) return 'percent';

  // Geometry & Shapes
  if (/\b(pythagorean|triangle|trigonometry|polygon|angle|hypotenuse|sine|cosine)\b/.test(all)) {
    return 'triangle';
  }
  if (/\b(circle|sphere|cylinder|cone|perimeter|area|volume|circumference|ruler|length|distance|beam|structural|masonry|concrete|rebar|roof|stair)\b/.test(all)) {
    return 'ruler';
  }

  // Statistics & Analytics
  if (/\b(mean|median|mode|variance|standard deviation|regression|anova|z-score|p-value|chi-square|probability|binomial|poisson|normal distribution|matrix|eigen|integral|derivative|fft)\b/.test(all)) {
    return 'sigma';
  }
  if (/\b(analytics|pipeline|cohort|ltv|cac|roas|churn|conversion rate|dashboard|kpi|forecast|chart|sparkline|metrics)\b/.test(all)) {
    return 'chart';
  }

  // Security & Cryptography (must precede finance so "token" in auth/JWT/hash doesn't match crypto token)
  if (/\b(password|passphrase|pin generator|secret|api key|jwt|hmac|totp|otp)\b/.test(all)) return 'key';
  if (/\b(hash|sha|sha-1|sha-256|sha-512|md5|blake|crc|checksum|fingerprint|uuid|ulid|nanoid)\b/.test(all)) return 'fingerprint';
  if (/\b(aes|rsa|encrypt|decrypt|cipher|pgp|ssl|tls|cors|csp|firewall|security|vulnerability|forensic|masker)\b/.test(all)) {
    return /\b(encrypt|decrypt|lock|cipher)\b/.test(all) ? 'lock' : 'shield';
  }

  // Finance, Banking, Wealth & Money
  if (/\b(bank|rbi|fd|rd|ppf|epf|nps|pension|mortgage|home loan|rera|repo|sofr|treasury|bond|yield)\b/.test(all)) {
    return 'landmark';
  }
  if (/\b(wallet|cashflow|cash flow|runway|burn|budget|salary|payroll|take-home|paycheck|stipend|gratuity)\b/.test(all)) {
    return 'wallet';
  }
  if (/\b(sip|swp|cagr|mutual fund|etf|dividend|stock|equity|portfolio|crypto|token|staking|defi|forex|currency|valuation|npv|irr|ebitda|depreciation|working capital|dso|loan|emi|interest|compound|amortization)\b/.test(all)) {
    return 'dollar';
  }
  if (/\b(coin|fee|commission|royalty|pricing|price|cost|profit|revenue|break-even|breakeven|break even)\b/.test(all)) {
    return 'coins';
  }

  // Legal, Compliance & Contracts
  if (/\b(legal|contract|nda|gdpr|dpdp|ccpa|compliance|audit|arbitration|patent|trademark|labour|labor|statutory)\b/.test(all)) {
    return /\b(checklist|audit|validator|verify)\b/.test(name) ? 'fileCheck' : 'scale';
  }

  // Developer, Data, Cloud, AI
  if (/\b(json|yaml|toml|xml|ini|graphql|ast|regex)\b/.test(all)) return 'braces';
  if (/\b(sql|postgres|mysql|sqlite|mongodb|redis|database|csv|tsv|parquet|schema|dataframe|table)\b/.test(all)) {
    return 'database';
  }
  if (/\b(cli|bash|shell|curl|linux|docker|kubernetes|git|ssh|cron|chmod|systemd|nginx|ci\/cd)\b/.test(all)) {
    return 'terminal';
  }
  if (/\b(aws|azure|gcp|cloud|s3|cdn|dns|ip|subnet|cidr|tcp|udp|http|bgp|latency|bandwidth|fiber|rf|antenna)\b/.test(all)) {
    return /\b(cloud|aws|azure|gcp|s3)\b/.test(all) ? 'cloud' : 'network';
  }
  if (/\b(ai|llm|gpt|token|prompt|embedding|neural|machine learning|ml|nlp)\b/.test(all)) return 'bot';

  // Media: Audio, Video, Image, Color
  if (/\b(video|mp4|webm|gif|frame|subtitle|srt|vtt|clip|fps|bitrate)\b/.test(all)) {
    return /\b(subtitle|srt|vtt|film|frame)\b/.test(all) ? 'film' : 'video';
  }
  if (/\b(audio|mp3|wav|ogg|flac|waveform|bpm|metronome|chord|midi|pitch|tts|speech|voice|decibel|acoustic)\b/.test(all)) {
    return /\b(waveform|frequency|hz|decibel|acoustic)\b/.test(all) ? 'audioWaveform' : 'music';
  }
  if (/\b(crop|aspect ratio|resize|watermark|border|favicon|sprite|svg|canvas|image|png|jpg|webp|avif|exif)\b/.test(all)) {
    return /\b(crop|resize|aspect)\b/.test(all) ? 'crop' : 'image';
  }
  if (/\b(color|hex|rgb|hsl|oklch|gradient|css|tailwind|shadow|contrast|wcag|font|typography)\b/.test(all)) {
    return 'palette';
  }

  // Date, Time & Productivity
  if (/\b(timer|stopwatch|pomodoro|countdown|interval)\b/.test(all)) return 'timer';
  if (/\b(age|date|calendar|ics|birthday|anniversary|weekday|julian|leap year|timezone|utc|epoch|unix timestamp)\b/.test(all)) {
    return 'calendar';
  }
  if (/\b(time|clock|duration|hours|shift|overtime|meeting)\b/.test(all)) return 'clock';
  if (/\b(checklist|todo|task|habit|kanban|sprint|scrum|agile)\b/.test(all)) return 'checklist';

  // People, HR, E-Commerce, Logistics, Real Estate, Marketing
  if (/\b(hr|hiring|recruit|employee|workforce|attrition|headcount|crm|customer|lead|team)\b/.test(all)) {
    return 'users';
  }
  if (/\b(ecommerce|e-commerce|shopify|amazon|cart|retail|store|merchandise|sku|order|checkout)\b/.test(all)) {
    return 'shopping';
  }
  if (/\b(logistics|freight|shipping|cargo|maritime|flight|aviation|fleet|route|fuel|mileage)\b/.test(all)) {
    return 'truck';
  }
  if (/\b(inventory|warehouse|supply chain|procurement|packaging|box|pallet|manufacturing|cnc|gear|torque|bolt)\b/.test(all)) {
    return 'package';
  }
  if (/\b(real estate|property|rent|lease|tenant|landlord|carpet area|floor area|hvac|solar|building)\b/.test(all)) {
    return 'building';
  }
  if (/\b(marketing|seo|serp|ad|campaign|ctr|cpm|social|youtube|instagram|tiktok|linkedin|hashtag|caption)\b/.test(all)) {
    return 'megaphone';
  }

  // Health, Education, Physics/Measurement
  if (/\b(bmi|bmr|tdee|calorie|heart|blood|clinical|medical|dosage|hydration|pregnancy|sleep|fitness|nutrition|protein)\b/.test(all)) {
    return 'heart';
  }
  if (/\b(cgpa|gpa|grade|exam|student|academic|university|flashcard|readability|study)\b/.test(all)) {
    return 'graduation';
  }
  if (/\b(temperature|celsius|fahrenheit|kelvin|thermal|heat|enthalpy|entropy|thermodynamics)\b/.test(all)) {
    return 'thermometer';
  }
  if (/\b(speed|velocity|pressure|power|watt|voltage|current|ohm|resistance|rpm|pressure|torque|gauge)\b/.test(all)) {
    return 'gauge';
  }

  // 2. Category-level fallbacks (never collapsing Business & Operations into Briefcase blindly)
  switch (tool.category) {
    case 'Converters':
      return 'arrowLeftRight';
    case 'Calculators':
      return 'calculator';
    case 'Developer & Code':
      return 'code';
    case 'Security':
      return 'shield';
    case 'Image':
      return 'image';
    case 'Audio & Video':
      return 'music';
    case 'Color & CSS':
      return 'palette';
    case 'Text & Writing':
      return 'type';
    case 'Business & Operations':
      return 'briefcase';
    default:
      return 'sparkles';
  }
}
