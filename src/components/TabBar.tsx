import type { Route } from '../router';
import { navigate } from '../router';

const TABS = [
  { name: 'library', path: '/', label: 'Practice', icon: 'M4 6h16M4 12h16M4 18h10' },
  { name: 'log', path: '/log', label: 'Log', icon: 'M5 4h14v16H5zM9 9h6M9 13h6M9 17h3' },
] as const;

export function TabBar({ route }: { route: Route }) {
  return (
    <nav className="pb-safe fixed inset-x-0 bottom-0 z-10 border-t border-line bg-paper/90 backdrop-blur-lg">
      <div className="mx-auto flex max-w-xl">
        {TABS.map((t) => {
          const active = route.name === t.name;
          return (
            <button
              key={t.name}
              type="button"
              onClick={() => navigate(t.path)}
              aria-current={active ? 'page' : undefined}
              className={`flex h-14 flex-1 flex-col items-center justify-center gap-0.5 text-[11px] font-medium ${
                active ? 'text-accent' : 'text-muted'
              }`}
            >
              <svg viewBox="0 0 24 24" className="size-6" aria-hidden>
                <path d={t.icon} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              {t.label}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
