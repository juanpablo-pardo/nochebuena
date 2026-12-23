import React, { useEffect, useState } from 'react';
import { FAMILY_CHARACTERS } from '../config/family';
import { backend, getBackendMode } from '../lib/backend';
import { DEFAULT_SETTINGS, Room } from '../types/game';
import { generateRoomCode } from '../lib/gameEngine';
import { sound } from '../lib/sound';
import { PixelAvatar } from '../components/PixelAvatar';
import { SupabaseConfigModal } from '../components/ArcadeUI';

interface LandingViewProps {
  initialRoomCode?: string;
  onJoinRoom: (roomCode: string) => void;
  onHostRoom: (room: Room) => void;
}

export const LandingView: React.FC<LandingViewProps> = ({
  initialRoomCode,
  onJoinRoom,
  onHostRoom,
}) => {
  const [activeRoom, setActiveRoom] = useState<Room | null>(null);
  const [manualCode, setManualCode] = useState(initialRoomCode || '');
  const [showManualInput, setShowManualInput] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showConfig, setShowConfig] = useState(false);
  const [, setRefreshTick] = useState(0);

  const loadActiveRoom = async () => {
    try {
      if (initialRoomCode) {
        const specific = await backend.getRoom(initialRoomCode);
        if (specific) {
          setActiveRoom(specific);
          return;
        }
      }
      const latest = await backend.findLatestActiveRoom();
      setActiveRoom(latest);
    } catch {
      setActiveRoom(null);
    }
  };

  useEffect(() => {
    void loadActiveRoom();
    const timer = window.setInterval(loadActiveRoom, 5000);
    return () => window.clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialRoomCode]);

  const handleJoin = async (codeToJoin?: string) => {
    setError('');
    const targetCode = (codeToJoin || manualCode || activeRoom?.code || '').trim().toUpperCase();
    if (!targetCode) {
      setShowManualInput(true);
      setError('Introduce el código de 4 letras que sale en la tele.');
      return;
    }
    setLoading(true);
    try {
      const room = await backend.getRoom(targetCode);
      if (!room) {
        setError(`No existe ninguna sala con código "${targetCode}". Comprueba la tele.`);
        setShowManualInput(true);
        setLoading(false);
        return;
      }
      sound.playJoin();
      onJoinRoom(room.code);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Error conectando con la sala');
      setLoading(false);
    }
  };

  const handleHostNew = async () => {
    setError('');
    setLoading(true);
    try {
      const code = generateRoomCode();
      const hostToken = `host_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
      localStorage.setItem(`nba_host_${code}`, hostToken);
      const room = await backend.createRoom(code, hostToken, {
        settings: { ...DEFAULT_SETTINGS },
        show: { enabled: false, queue: ['torneo', 'impostor', 'verdad'], currentIndex: 0 },
        active: null,
        usedQuestionIds: [],
        usedProtagonistIds: [],
      });
      sound.playFanfare();
      onHostRoom(room);
    } catch (e) {
      setError(
        e instanceof Error
          ? `No se pudo crear la sala: ${e.message}`
          : 'Error al crear la sala. Revisa la configuración de Supabase.'
      );
      setLoading(false);
    }
  };

  const handleResumeHost = async () => {
    if (!activeRoom) return;
    sound.playClick();
    onHostRoom(activeRoom);
  };

  const mode = getBackendMode();

  return (
    <div className="mobile-container stage-3d" style={{ maxWidth: 760, justifyContent: 'center' }}>
      {/* Hero Banner estilo Jump Force / Anime Blockbuster */}
      <div
        className="pixel-panel pixel-panel-gold anime-speedlines anim-pop"
        style={{ textAlign: 'center', padding: '32px 22px 26px' }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            gap: 10,
            flexWrap: 'wrap',
            marginBottom: 14,
          }}
        >
          <span className="pixel-badge" style={{ color: 'var(--red)' }}>
            🔥 EDICIÓN ESPECIAL NOCHEBUENA '26
          </span>
          <span className="pixel-badge" style={{ color: mode === 'supabase' ? 'var(--green)' : 'var(--gold)' }}>
            {mode === 'supabase' ? '⚡ SUPABASE ONLINE' : '🧪 MODO PRUEBA LOCAL'}
          </span>
        </div>

        <h1
          className="comic-hero-title"
          style={{
            fontSize: 'clamp(2.8rem, 10vw, 5rem)',
            margin: '4px 0 8px',
          }}
        >
          NOCHEBUENA FORCE
        </h1>

        <div
          className="font-display anim-blink"
          style={{
            color: 'var(--cyan)',
            fontSize: '0.92rem',
            marginBottom: 20,
            letterSpacing: '0.14em',
            textShadow: '0 0 14px rgba(0,217,255,0.65)',
          }}
        >
          ⚡ EL IMPOSTOR · VOTACIÓN FAMILIAR · ¿VERDAD O TROLA? ⚡
        </div>

        {/* Vista previa recortada de los luchadores de la familia */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'flex-end',
            gap: 2,
            overflow: 'hidden',
            margin: '0 auto 20px',
            padding: '6px 4px',
          }}
        >
          {FAMILY_CHARACTERS.slice(0, 6).map((c) => (
            <div key={c.id} style={{ margin: '0 -6px' }}>
              <PixelAvatar
                name={c.name}
                avatarUrl={c.avatarFile}
                characterId={c.id}
                color={c.color}
                size="sm"
                tintKimono={false}
              />
            </div>
          ))}
        </div>

        {/* Botón principal gigantesco para móviles */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14, maxWidth: 460, margin: '0 auto' }}>
          {activeRoom && !showManualInput ? (
            <button
              className="arcade-btn arcade-btn-green arcade-btn-lg"
              style={{ width: '100%', padding: '20px 22px' }}
              disabled={loading}
              onClick={() => handleJoin(activeRoom.code)}
            >
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
                <span className="font-comic" style={{ fontSize: '1.85rem', letterSpacing: '0.06em' }}>
                  ⚡ UNIRSE A LA BATALLA
                </span>
                <span style={{ fontSize: '0.78rem', fontWeight: 800 }}>
                  SALA ACTIVA DETECTADA: {activeRoom.code}
                </span>
              </div>
            </button>
          ) : (
            <button
              className="arcade-btn arcade-btn-green arcade-btn-lg"
              style={{ width: '100%' }}
              disabled={loading}
              onClick={() => (showManualInput ? handleJoin() : setShowManualInput(true))}
            >
              <span className="font-comic" style={{ fontSize: '1.8rem' }}>
                ⚡ UNIRSE CON CÓDIGO DE SALA
              </span>
            </button>
          )}

          {(showManualInput || !activeRoom) && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void handleJoin();
              }}
              style={{ display: 'flex', gap: 10 }}
            >
              <input
                className="arcade-input"
                maxLength={6}
                placeholder="CÓDIGO (EJ: NOEL)"
                value={manualCode}
                onChange={(e) => setManualCode(e.target.value.toUpperCase())}
                style={{ textAlign: 'center', letterSpacing: '0.22em', fontSize: '1.2rem' }}
              />
              <button
                type="submit"
                className="arcade-btn arcade-btn-cyan"
                disabled={loading || !manualCode.trim()}
              >
                <span>ENTRAR</span>
              </button>
            </form>
          )}

          {activeRoom && !showManualInput && (
            <button
              type="button"
              className="arcade-btn arcade-btn-dark arcade-btn-sm"
              onClick={() => setShowManualInput(true)}
            >
              <span>ENTRAR CON OTRO CÓDIGO</span>
            </button>
          )}
        </div>

        {error && (
          <div
            style={{
              marginTop: 16,
              padding: 12,
              background: 'rgba(255, 42, 85, 0.18)',
              border: '2px solid var(--red)',
              borderRadius: 6,
              color: '#ffd2da',
              fontSize: '0.88rem',
              fontWeight: 700,
            }}
          >
            ⚠️ {error}
          </div>
        )}
      </div>

      {/* Panel Anfitrión TV */}
      <div className="pixel-panel" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
          <span className="font-display" style={{ fontSize: '0.92rem', color: 'var(--gold)' }}>
            📺 PANTALLA PRINCIPAL (MODO ANFITRIÓN TV)
          </span>
          <button
            type="button"
            className="arcade-btn arcade-btn-dark arcade-btn-sm"
            onClick={() => {
              sound.playClick();
              setShowConfig(true);
            }}
          >
            <span>⚙️ SUPABASE / DEMO</span>
          </button>
        </div>

        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <button
            type="button"
            className="arcade-btn arcade-btn-gold"
            style={{ flex: 1, minWidth: 230 }}
            disabled={loading}
            onClick={handleHostNew}
          >
            <span>📺 HOSTEAR NUEVA PARTIDA EN TV</span>
          </button>

          {activeRoom && (
            <button
              type="button"
              className="arcade-btn arcade-btn-purple arcade-btn-sm"
              onClick={handleResumeHost}
            >
              <span>REANUDAR SALA {activeRoom.code}</span>
            </button>
          )}
        </div>

        {mode === 'local' && (
          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', lineHeight: 1.45 }}>
            💡 <strong>Modo Prueba Local activo:</strong> puedes probar todos los juegos ya mismo añadiendo <strong>Bots Familiares</strong> en la TV o abriendo otra pestaña como móvil. Cuando conectes Supabase, toda tu familia entra desde sus teléfonos.
          </div>
        )}
      </div>

      {showConfig && (
        <SupabaseConfigModal
          onClose={() => setShowConfig(false)}
          onSaved={() => {
            setRefreshTick((t) => t + 1);
            void loadActiveRoom();
          }}
        />
      )}
    </div>
  );
};
