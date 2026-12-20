import { useEffect } from 'react';
import { TabBar } from './components/TabBar';
import { useRoute } from './router';
import { LibraryScreen } from './screens/LibraryScreen';
import { LogScreen } from './screens/LogScreen';
import { PlayerScreen } from './screens/PlayerScreen';
import { useLibrary } from './useLibrary';

export default function App() {
  const route = useRoute();
  const state = useLibrary();

  useEffect(() => {
    if (route.name !== 'library') window.scrollTo(0, 0);
  }, [route]);

  if (state.status === 'loading') {
    return <div className="grid h-dvh place-items-center text-muted">Loading…</div>;
  }
  if (state.status === 'error') {
    return (
      <div className="grid h-dvh place-items-center px-8 text-center">
        <div>
          <p className="text-ink">Couldn’t load your video list.</p>
          <p className="mt-1 text-[14px] text-muted">{state.message}</p>
          <button type="button" onClick={() => location.reload()} className="mt-4 font-semibold text-accent">
            Try again
          </button>
        </div>
      </div>
    );
  }

  const { library } = state;
  return (
    <div className="min-h-dvh bg-paper font-sans text-ink antialiased">
      {route.name === 'player' ? (
        <PlayerScreen key={route.id} library={library} id={route.id} />
      ) : route.name === 'log' ? (
        <LogScreen library={library} />
      ) : (
        <LibraryScreen library={library} />
      )}
      {route.name !== 'player' && <TabBar route={route} />}
    </div>
  );
}
