import arnzoBrandLogoImg from '@/src/assets/images/arnzo_brand_logo_1797086038480.jpg';

interface ArnzoLogoProps {
  className?: string;
}

export function ArnzoLogo({ className = 'h-7 w-7' }: ArnzoLogoProps) {
  return (
    <span
      className={`relative inline-flex items-center justify-center overflow-hidden rounded-lg bg-[#090B0E] ring-1 ring-[#FF0033]/35 shadow-[0_0_14px_rgba(56,189,248,0.16)] shrink-0 ${className}`}
    >
      <img
        src={arnzoBrandLogoImg}
        alt="ARNZO official emblem"
        referrerPolicy="no-referrer"
        decoding="async"
        className="h-full w-full object-cover scale-[1.12]"
      />
    </span>
  );
}
