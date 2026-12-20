import type { ReactNode } from 'react';
import { themeColor, themeLabel } from '../data/themes';

export function Chip({
  selected,
  onClick,
  children,
  dot,
}: {
  selected: boolean;
  onClick: () => void;
  children: ReactNode;
  dot?: string;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={`flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-[15px] transition-colors ${
        selected
          ? 'border-accent bg-accent text-accent-ink'
          : 'border-line bg-card text-ink active:bg-accent-soft'
      }`}
    >
      {dot && (
        <span
          aria-hidden
          className="size-2 rounded-full"
          style={{ background: dot, boxShadow: selected ? '0 0 0 1.5px var(--card)' : undefined }}
        />
      )}
      {children}
    </button>
  );
}

export function ThemeTag({ theme }: { theme: string }) {
  return (
    <span className="inline-flex items-center gap-1 text-[13px] text-muted">
      <span aria-hidden className="size-1.5 rounded-full" style={{ background: themeColor(theme) }} />
      {themeLabel(theme)}
    </span>
  );
}

/** Thumbnail, or a soft gradient in the video's theme colours when there is none */
export function Thumb({
  src,
  themes,
  className = '',
}: {
  src: string | null;
  themes: string[];
  className?: string;
}) {
  if (src) {
    return <img src={src} alt="" loading="lazy" className={`object-cover ${className}`} />;
  }
  const a = themeColor(themes[0] ?? '');
  const b = themeColor(themes[1] ?? themes[0] ?? '');
  return (
    <div
      aria-hidden
      className={className}
      style={{ background: `linear-gradient(135deg, ${a}cc, ${b}66)` }}
    />
  );
}

export function HeartIcon({ filled }: { filled: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className="size-6" aria-hidden>
      <path
        d="M12 20.5s-7.5-4.6-9.3-9.4C1.4 7.6 3.6 4.5 6.9 4.5c2 0 3.5 1.1 5.1 3 1.6-1.9 3.1-3 5.1-3 3.3 0 5.5 3.1 4.2 6.6-1.8 4.8-9.3 9.4-9.3 9.4z"
        fill={filled ? 'currentColor' : 'none'}
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function BackIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-6" aria-hidden>
      <path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
