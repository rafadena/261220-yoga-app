import type { ReactNode } from 'react';
import { themeLabel } from '../data/themes';

export function Chip({
  selected,
  onClick,
  children,
}: {
  selected: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={`flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-[15px] font-medium transition-colors ${
        selected
          ? 'border-accent bg-accent text-accent-ink'
          : 'border-line bg-card text-ink active:bg-accent-soft'
      }`}
    >
      {children}
    </button>
  );
}

/** "Stress relief · Evening" */
export function ThemeTags({ themes }: { themes: string[] }) {
  return <p className="text-[13px] text-muted">{themes.map(themeLabel).join(' · ')}</p>;
}

/** Thumbnail, or a blue gradient when there is none (sample data) */
export function Thumb({ src, className = '' }: { src: string | null; className?: string }) {
  if (src) {
    return <img src={src} alt="" loading="lazy" className={`object-cover ${className}`} />;
  }
  return (
    <div
      aria-hidden
      className={className}
      style={{ background: 'linear-gradient(135deg, var(--accent), var(--accent-soft))' }}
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
