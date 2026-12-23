import React, { useCallback, useEffect, useState } from 'react';
import { ChristmasLights, Snowfall } from './components/ArcadeUI';
import { HostTvView } from './views/HostTvView';
import { PlayerMobileView } from './views/PlayerMobileView';
import { backend, MAIN_ROOM_CODE } from './lib/backend';
import { Room } from './types/game';

type Mode = 'player' | 'host';

function isHostQuery(): boolean {
  const params = new URLSearchParams(window.location.search);
  const val = (params.get('host') || '').trim().toLowerCase();
  return val === '1' || val === 'true';
}

export const App: React.FC = () => {
  const [comicFxEnabled, setComicFxEnabled] = useState(true);
  const [mode, setMode] = useState<Mode>(() => (isHostQuery() ? 'host' : 'player'));
  const [hostRoom, setHostRoom] = useState<Room | null>(null);
  const [hostError, setHostError] = useState('');
  const [hostSessionKey, setHostSessionKey] = useState(0);

  useEffect(() => {
    if (comicFxEnabled) {
      document.body.classList.add('fx-comic-dots');
    } else {
      document.body.classList.remove('fx-comic-dots');
    }
    return () => document.body.classList.remove('fx-comic-dots');
  }, [comicFxEnabled]);

  const openHostMode = useCallback(async () => {
    setHostError('');
    setMode('host');
    try {
      const room = await backend.ensureMainRoom();
      setHostRoom(room);
      setHostSessionKey((k) => k + 1);
    } catch (err) {
      setHostError(err instanceof Error ? err.message : 'No se pudo iniciar la pantalla de host.');
    }
  }, []);

  useEffect(() => {
    if (mode === 'host' && !hostRoom && !hostError) {
      void openHostMode();
    }
  }, [mode, hostRoom, hostError, openHostMode]);

  const handleExitHost = () => {
    const url = new URL(window.location.href);
    url.searchParams.delete('host');
    url.searchParams.delete('room');
    window.history.replaceState({}, '', url.toString());
    setHostRoom(null);
    setHostError('');
    setMode('player');
  };

  return (
    <>
      <Snowfall />
      <ChristmasLights />

      {mode === 'player' && (
        <PlayerMobileView
          roomCode={MAIN_ROOM_CODE}
          onBecomeHost={() => {
            void openHostMode();
          }}
        />
      )}

      {mode === 'host' && hostRoom && (
        <HostTvView
          key={hostSessionKey}
          initialRoom={hostRoom}
          crtEnabled={comicFxEnabled}
          onToggleCrt={() => setComicFxEnabled((v) => !v)}
          onBackendChanged={() => {
            setHostRoom(null);
            void openHostMode();
          }}
          onExit={handleExitHost}
        />
      )}

      {mode === 'host' && !hostRoom && (
        <div className="mobile-container" style={{ justifyContent: 'center', textAlign: 'center' }}>
          <div className="pixel-panel pixel-panel-gold">
            <div className="font-comic pixel-title-glow" style={{ fontSize: '2rem', marginBottom: 10 }}>
              {hostError ? '⚠️ ERROR AL CONECTAR' : '📺 ABRIENDO PANTALLA HOST...'}
            </div>
            {hostError && (
              <p style={{ fontSize: '0.88rem', color: '#ffd2da', marginBottom: 16 }}>
                {hostError}
              </p>
            )}
            <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
              {hostError && (
                <button
                  type="button"
                  className="arcade-btn arcade-btn-green arcade-btn-sm"
                  onClick={() => void openHostMode()}
                >
                  <span>REINTENTAR</span>
                </button>
              )}
              <button
                type="button"
                className="arcade-btn arcade-btn-dark arcade-btn-sm"
                onClick={handleExitHost}
              >
                <span>VOLVER</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default App;
