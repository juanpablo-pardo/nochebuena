import React, { useEffect, useMemo, useRef, useState } from 'react';
import QRCode from 'qrcode';
import { Player } from '../types/game';
import { PixelAvatar } from './PixelAvatar';
import { sound } from '../lib/sound';
import {
  getBackendMode,
  getSupabaseConfig,
  isLocalForced,
  saveRuntimeSupabaseConfig,
  setLocalForced,
} from '../lib/backend';

// ------------------------------------------------------------------
// Jump Force Atmospheric Arena Backdrop (Fire & Ice Energy + Rising Embers)
// ------------------------------------------------------------------
export const Snowfall: React.FC = () => {
  const embers = useMemo(
    () =>
      Array.from({ length: 28 }, (_, i) => {
        const isFire = i % 2 === 0;
        return {
          id: i,
          left: `${(i * 3.7 + (i % 4) * 2.5) % 100}%`,
          size: i % 3 === 0 ? 7 : 4,
          color: isFire ? (i % 4 === 0 ? '#ffcc33' : '#ff5500') : '#00d9ff',
          duration: `${7 + (i % 6) * 2.1}s`,
          delay: `-${(i * 1.3) % 12}s`,
        };
      }),
    []
  );

  return (
    <div className="arena-backdrop" aria-hidden="true">
      <div className="energy-arc-fire" />
      <div className="energy-arc-ice" />
      {embers.map((e) => (
        <div
          key={e.id}
          className="ember-particle"
          style={{
            left: e.left,
            width: e.size,
            height: e.size,
            background: e.color,
            boxShadow: `0 0 ${e.size * 2.5}px ${e.color}`,
            animationDuration: e.duration,
            animationDelay: e.delay,
          }}
        />
      ))}
    </div>
  );
};

// ------------------------------------------------------------------
// Top Colliding Fire/Ice Energy Bar
// ------------------------------------------------------------------
export const ChristmasLights: React.FC = () => {
  return <div className="energy-topbar" aria-hidden="true" />;
};

// ------------------------------------------------------------------
// Fighting-Game Slanted Energy Countdown Gauge
// ------------------------------------------------------------------
interface CountdownBarProps {
  endsAt?: number | null;
  totalSeconds: number;
  playTicks?: boolean;
  onExpire?: () => void;
}

export const CountdownBar: React.FC<CountdownBarProps> = ({
  endsAt,
  totalSeconds,
  playTicks = false,
  onExpire,
}) => {
  const [now, setNow] = useState(Date.now());
  const expiredRef = useRef(false);
  const lastSecRef = useRef<number | null>(null);

  useEffect(() => {
    expiredRef.current = false;
    lastSecRef.current = null;
  }, [endsAt]);

  useEffect(() => {
    if (!endsAt) return;
    const id = window.setInterval(() => {
      const current = Date.now();
      setNow(current);
      const remSec = Math.max(0, Math.ceil((endsAt - current) / 1000));
      if (playTicks && remSec > 0 && remSec <= 5 && lastSecRef.current !== remSec) {
        lastSecRef.current = remSec;
        sound.playTick(true);
      }
      if (current >= endsAt && !expiredRef.current) {
        expiredRef.current = true;
        onExpire?.();
      }
    }, 200);
    return () => window.clearInterval(id);
  }, [endsAt, playTicks, onExpire]);

  if (!endsAt) return null;

  const remainingMs = Math.max(0, endsAt - now);
  const remainingSec = Math.ceil(remainingMs / 1000);
  const pct = Math.max(0, Math.min(100, (remainingMs / (totalSeconds * 1000)) * 100));
  const gradient =
    remainingSec <= 5
      ? 'linear-gradient(90deg, #ff1e4d, #ff6b2b)'
      : remainingSec <= 12
        ? 'linear-gradient(90deg, #ff9900, #ffe066)'
        : 'linear-gradient(90deg, #00c885, #00e5ff)';
  const textColor =
    remainingSec <= 5 ? '#ff4468' : remainingSec <= 12 ? '#ffcc33' : '#00f5a0';

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 14, width: '100%' }}>
      <div className="timer-track" style={{ flex: 1 }}>
        <div
          className="timer-fill"
          style={{
            width: `${pct}%`,
            background: gradient,
            boxShadow: `0 0 16px ${textColor}`,
          }}
        />
      </div>
      <div
        className="font-comic"
        style={{
          minWidth: 56,
          textAlign: 'right',
          fontSize: '1.75rem',
          color: textColor,
          textShadow: '2px 2px 0 #04070f',
        }}
      >
        {remainingSec}S
      </div>
    </div>
  );
};

// ------------------------------------------------------------------
// Metallic Beveled QR Code Box
// ------------------------------------------------------------------
export const QRCodeBox: React.FC<{ url: string; size?: number }> = ({
  url,
  size = 180,
}) => {
  const [dataUrl, setDataUrl] = useState<string>('');

  useEffect(() => {
    let active = true;
    QRCode.toDataURL(url, {
      width: size,
      margin: 2,
      color: { dark: '#040814', light: '#ffffff' },
    })
      .then((res) => {
        if (active) setDataUrl(res);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [url, size]);

  return (
    <div
      style={{
        display: 'inline-block',
        padding: 10,
        background: '#ffffff',
        border: '3px solid var(--gold)',
        borderRadius: 10,
        boxShadow: '0 0 26px rgba(255, 204, 51, 0.35), 6px 6px 0 #04070f',
      }}
    >
      {dataUrl ? (
        <img
          src={dataUrl}
          alt="QR para unirse"
          width={size}
          height={size}
          style={{ display: 'block', borderRadius: 4 }}
        />
      ) : (
        <div style={{ width: size, height: size }} />
      )}
    </div>
  );
};

// ------------------------------------------------------------------
// Anime Power-Ranking Leaderboard (con Hero Spotlight al 1º)
// ------------------------------------------------------------------
export const ScoreboardView: React.FC<{
  players: Player[];
  deltas?: Record<string, number>;
  title?: string;
  compact?: boolean;
}> = ({ players, deltas, title = '🏆 RANKING DE PODER FAMILIAR', compact = false }) => {
  const sorted = [...players].sort((a, b) => b.score - a.score);
  const maxScore = Math.max(100, sorted[0]?.score || 100);
  const medals = ['🥇', '🥈', '🥉'];

  const cols = compact ? 1 : sorted.length > 14 ? 3 : sorted.length > 6 ? 2 : 1;
  const dense = !compact && sorted.length > 10;

  return (
    <div
      className="pixel-panel pixel-panel-gold anime-speedlines anim-pop"
      style={
        compact
          ? undefined
          : {
              flex: 1,
              minHeight: 0,
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column',
              padding: 'clamp(10px, 1.8vh, 22px) clamp(14px, 2vw, 26px)',
            }
      }
    >
      <div
        className="font-comic pixel-title-glow"
        style={{
          textAlign: 'center',
          fontSize: compact ? '1.6rem' : 'clamp(1.6rem, 3.2vh, 2.8rem)',
          marginBottom: compact ? 12 : 'clamp(8px, 1.4vh, 18px)',
          letterSpacing: '0.07em',
          flexShrink: 0,
        }}
      >
        {title}
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
          gap: compact ? 8 : 'clamp(6px, 1vh, 12px) clamp(10px, 1.4vw, 18px)',
          flex: 1,
          minHeight: 0,
          alignContent: sorted.length <= 6 && !compact ? 'center' : 'stretch',
          alignItems: 'stretch',
        }}
      >
        {sorted.map((p, idx) => {
          const delta = deltas?.[p.id] ?? 0;
          const pct = Math.max(6, Math.round((p.score / maxScore) * 100));
          return (
            <div
              key={p.id}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: compact ? 10 : dense ? 10 : 'clamp(10px, 1.2vw, 18px)',
                padding: compact
                  ? '8px 10px'
                  : dense
                    ? 'clamp(4px, 0.7vh, 9px) 12px'
                    : 'clamp(6px, 1vh, 14px) clamp(12px, 1.4vw, 20px)',
                minHeight: 0,
                background:
                  idx === 0
                    ? 'linear-gradient(90deg, rgba(255, 195, 25, 0.24), rgba(12, 22, 44, 0.92))'
                    : 'rgba(6, 14, 29, 0.88)',
                border: `2.5px solid ${idx === 0 ? 'var(--gold)' : 'rgba(120, 190, 255, 0.35)'}`,
                borderLeft: `6px solid ${p.color}`,
                borderRadius: 10,
                boxShadow: idx === 0 ? '0 0 22px rgba(255, 204, 51, 0.25)' : '0 4px 12px rgba(0,0,0,0.4)',
              }}
            >
              <div
                className="font-comic"
                style={{
                  width: compact ? 34 : dense ? 34 : 44,
                  textAlign: 'center',
                  fontSize: compact
                    ? idx < 3
                      ? '1.6rem'
                      : '1.3rem'
                    : idx < 3
                      ? 'clamp(1.4rem, 2.8vh, 2.2rem)'
                      : 'clamp(1.1rem, 2.2vh, 1.7rem)',
                  color: idx === 0 ? 'var(--gold)' : 'var(--text-muted)',
                  flexShrink: 0,
                }}
              >
                {medals[idx] || `#${idx + 1}`}
              </div>

              <PixelAvatar
                name={p.name}
                avatarUrl={p.avatar_url}
                characterId={p.character_id}
                color={p.color}
                size={compact || dense || cols >= 2 ? 'xs' : 'sm'}
                variant="slant"
                crown={idx === 0}
              />

              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, marginBottom: compact || dense ? 2 : 5 }}>
                  <span
                    className="font-display"
                    style={{
                      fontSize: compact
                        ? '0.96rem'
                        : cols >= 3
                          ? 'clamp(0.85rem, 1.5vh, 1.1rem)'
                          : 'clamp(0.95rem, 2vh, 1.5rem)',
                      color: '#ffffff',
                      textShadow: `0 0 10px ${p.color}`,
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {p.name}
                  </span>
                  {p.is_bot && (
                    <span style={{ fontSize: '0.62rem', color: 'var(--cyan)', fontWeight: 700, flexShrink: 0 }}>
                      [BOT]
                    </span>
                  )}
                </div>

                {/* Barra de poder estilo anime */}
                <div
                  style={{
                    height: compact || dense ? 7 : 'clamp(8px, 1.2vh, 14px)',
                    width: '100%',
                    background: 'rgba(255,255,255,0.08)',
                    transform: 'skewX(-16deg)',
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      height: '100%',
                      width: `${pct}%`,
                      background: idx === 0 ? 'linear-gradient(90deg, #ff9900, #ffe66d)' : p.color,
                      boxShadow: `0 0 10px ${p.color}`,
                      transition: 'width 0.6s ease',
                    }}
                  />
                </div>
              </div>

              {delta !== 0 && (
                <div
                  className="comic-stamp"
                  style={{
                    background: delta > 0 ? '#00d689' : '#ff2a55',
                    color: delta > 0 ? '#032117' : '#fff',
                    fontSize: compact || dense ? '0.82rem' : 'clamp(0.85rem, 1.6vh, 1.15rem)',
                    padding: compact || dense ? '2px 7px' : '3px 10px',
                    textShadow: 'none',
                    flexShrink: 0,
                  }}
                >
                  {delta > 0 ? `+${delta}` : delta}
                </div>
              )}

              <div
                className="font-comic"
                style={{
                  color: 'var(--gold)',
                  fontSize: compact ? '1.4rem' : 'clamp(1.3rem, 2.6vh, 1.9rem)',
                  minWidth: compact || dense ? 56 : 74,
                  textAlign: 'right',
                  textShadow: '2px 2px 0 #04070f',
                  flexShrink: 0,
                }}
              >
                {p.score}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// ------------------------------------------------------------------
// Modal de Configuración de Supabase / Modo Prueba Local
// ------------------------------------------------------------------
export const SupabaseConfigModal: React.FC<{
  onClose: () => void;
  onSaved: () => void;
}> = ({ onClose, onSaved }) => {
  const existing = getSupabaseConfig();
  const [url, setUrl] = useState(existing.url);
  const [anonKey, setAnonKey] = useState(existing.anonKey);
  const [forceLocal, setForceLocal] = useState(isLocalForced());

  const handleSave = () => {
    sound.playClick();
    setLocalForced(forceLocal);
    if (!existing.fromEnv) {
      saveRuntimeSupabaseConfig(url, anonKey);
    }
    onSaved();
    onClose();
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-box pixel-panel pixel-panel-cyan anim-pop"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="font-comic pixel-cyan-glow"
          style={{ fontSize: '1.75rem', marginBottom: 12 }}
        >
          ⚙️ CONEXIÓN SUPABASE / MODO PRUEBA
        </div>

        <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginTop: 0 }}>
          Modo actual:{' '}
          <strong style={{ color: getBackendMode() === 'supabase' ? 'var(--green)' : 'var(--gold)' }}>
            {getBackendMode() === 'supabase'
              ? 'SUPABASE ONLINE (Multijugador real)'
              : 'MODO PRUEBA LOCAL (Sin servidor, en este navegador)'}
          </strong>
        </p>

        {existing.fromEnv ? (
          <div
            style={{
              padding: 12,
              background: 'rgba(0, 245, 160, 0.14)',
              border: '2px solid var(--green)',
              borderRadius: 6,
              fontSize: '0.85rem',
              marginBottom: 14,
            }}
          >
            ✅ Las credenciales de Supabase ya están integradas en el build (.env / GitHub Pages).
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 14 }}>
            <label style={{ fontSize: '0.8rem', color: 'var(--cyan)', fontWeight: 700 }}>
              SUPABASE PROJECT URL
              <input
                className="arcade-input"
                style={{ marginTop: 6, fontSize: '0.88rem' }}
                placeholder="https://xxxx.supabase.co"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
              />
            </label>
            <label style={{ fontSize: '0.8rem', color: 'var(--cyan)', fontWeight: 700 }}>
              SUPABASE ANON PUBLIC KEY
              <input
                className="arcade-input"
                style={{ marginTop: 6, fontSize: '0.88rem' }}
                placeholder="eyJhbGciOi..."
                value={anonKey}
                onChange={(e) => setAnonKey(e.target.value)}
              />
            </label>
          </div>
        )}

        <label
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            padding: 10,
            background: 'var(--bg-inset)',
            border: '2px solid var(--border-light)',
            borderRadius: 6,
            cursor: 'pointer',
            fontSize: '0.85rem',
            marginBottom: 16,
          }}
        >
          <input
            type="checkbox"
            checked={forceLocal}
            onChange={(e) => setForceLocal(e.target.checked)}
          />
          Forzar Modo Prueba Local (útil para probar en dos pestañas sin tocar Supabase)
        </label>

        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
          <button className="arcade-btn arcade-btn-dark arcade-btn-sm" onClick={onClose}>
            <span>CANCELAR</span>
          </button>
          <button className="arcade-btn arcade-btn-green arcade-btn-sm" onClick={handleSave}>
            <span>GUARDAR Y APLICAR</span>
          </button>
        </div>
      </div>
    </div>
  );
};
