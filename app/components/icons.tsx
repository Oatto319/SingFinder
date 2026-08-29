import Image from "next/image";

type IconProps = {
  className?: string;
};

export function LogoMark({ className = "h-8 w-8" }: IconProps) {
  return (
    <div
      className={`relative overflow-hidden rounded-full ring-1 ring-white/20 ${className}`}
    >
      <Image
        src="/img/singer.png"
        alt="SingFinder"
        fill
        sizes="40px"
        className="object-cover"
      />
    </div>
  );
}

export function MicIcon({ className = "h-9 w-9" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <rect x="9" y="2" width="6" height="12" rx="3" />
      <path d="M5 11a7 7 0 0 0 14 0" />
      <path d="M12 18v4" />
      <path d="M8 22h8" />
    </svg>
  );
}

export function SearchIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <circle cx="11" cy="11" r="7" />
      <path d="m21 21-4.3-4.3" />
    </svg>
  );
}

export function ShareIcon({ className = "h-4 w-4" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <circle cx="18" cy="5" r="3" />
      <circle cx="6" cy="12" r="3" />
      <circle cx="18" cy="19" r="3" />
      <path d="m8.6 10.5 6.8-3.9" />
      <path d="m8.6 13.5 6.8 3.9" />
    </svg>
  );
}

export function CloseIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M18 6 6 18" />
      <path d="M6 6l12 12" />
    </svg>
  );
}

export function MenuIcon({ className = "h-6 w-6" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M4 6h16" />
      <path d="M4 12h16" />
      <path d="M4 18h16" />
    </svg>
  );
}

export function SoundWaveIcon({ className = "h-4 w-4" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M4 10v4" />
      <path d="M9 6v12" />
      <path d="M14 3v18" />
      <path d="M19 8v8" />
    </svg>
  );
}

type PlayingBarsIconProps = IconProps & { active?: boolean };

export function PlayingBarsIcon({
  className = "h-4 w-4",
  active = true,
}: PlayingBarsIconProps) {
  return (
    <span className={`flex items-end justify-center gap-[3px] ${className}`}>
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className={`h-full w-[3px] origin-bottom rounded-full bg-current ${
            active ? "animate-eq-bounce" : ""
          }`}
          style={active ? { animationDelay: `${i * 0.15}s` } : { transform: "scaleY(0.35)" }}
        />
      ))}
    </span>
  );
}
