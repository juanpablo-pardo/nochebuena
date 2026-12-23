import React, { useMemo } from 'react';
import { createPortal } from 'react-dom';
import { Player } from '../types/game';
import { PixelAvatar } from './PixelAvatar';

// =====================================================================
// 1. CUT-IN 3D ANIME/CÓMIC CUANDO SE UNE UN NUEVO PERSONAJE (EN TV)
//    Usa createPortal(document.body) para cubrir siempre el 100% real de la pantalla.
// =====================================================================
export const ChallengerCutIn: React.FC<{
  player: Player | null;
  onDone?: () => void;
}> = ({ player, onDone }) => {
  if (!player || typeof document === 'undefined') return null;

  return createPortal(
    <div
      className="fx-cutin-overlay"
      onClick={onDone}
      style={{ '--cutin-color': player.color } as React.CSSProperties}
    >
      <div className="fx-impact-flash" />

      <div className="fx-challenger-band anime-speedlines">
        <div className="fx-challenger-inner">
          <div className="fx-challenger-hero-3d">
            <PixelAvatar
              name={player.name}
              avatarUrl={player.avatar_url}
              characterId={player.character_id}
              color={player.color}
              size="hero"
              variant="hero"
            />
          </div>

          <div className="fx-challenger-text">
            <div
              className="comic-stamp"
              style={{
                background: '#ffcc33',
                color: '#04070f',
                fontSize: '1.35rem',
                marginBottom: 14,
                textShadow: 'none',
              }}
            >
              ⚡ ¡NUEVO ASPIRANTE EN LA ARENA!
            </div>
            <div
              className="comic-hero-title"
              style={{
                fontSize: 'clamp(3.8rem, 9vw, 6.8rem)',
                display: 'block',
              }}
            >
              {player.name}
            </div>
          </div>
        </div>
      </div>

      <ComicBurstParticles color={player.color} count={20} />
    </div>,
    document.body
  );
};

// =====================================================================
// 2. TRANSICIÓN CINEMATOGRÁFICA 3D ENTRE FASES DEL JUEGO
//    Renderizada con Portal en document.body y centrada en columna limpia.
// =====================================================================
export interface PhaseCutInData {
  id: string;
  eyebrow: string;
  title: string;
  accent: string;
  celebrate?: boolean;
}

export const PhaseTransitionCutIn: React.FC<{
  data: PhaseCutInData | null;
}> = ({ data }) => {
  if (!data || typeof document === 'undefined') return null;

  return createPortal(
    <div
      key={data.id}
      className="fx-phase-overlay"
      style={{ '--cutin-color': data.accent } as React.CSSProperties}
    >
      <div className="fx-impact-flash" />
      <div className="fx-phase-slash anime-speedlines">
        <div className="fx-phase-content">
          <div
            className="comic-stamp"
            style={{
              background: '#04070f',
              color: data.accent,
              borderColor: data.accent,
              fontSize: 'clamp(0.95rem, 2.5vw, 1.25rem)',
            }}
          >
            {data.eyebrow}
          </div>
          <div
            className="comic-hero-title fx-phase-title-slam"
            style={{ fontSize: 'clamp(2.4rem, 7.5vw, 5.4rem)' }}
          >
            {data.title}
          </div>
        </div>
      </div>
      {data.celebrate && <ComicBurstParticles color={data.accent} count={26} />}
    </div>,
    document.body
  );
};

// =====================================================================
// 3. EXPLOSIÓN 3D DE ESTRELLAS Y RAYOS
// =====================================================================
export const ComicBurstParticles: React.FC<{
  color?: string;
  count?: number;
}> = ({ color = '#ffcc33', count = 20 }) => {
  const shapes = ['★', '⚡', '✦', '◆'];
  const palette = [color, '#ffcc33', '#00d9ff', '#ff2a55', '#00f5a0', '#ffffff'];

  const particles = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => {
        const angle = (360 / count) * i + ((i * 19) % 25);
        const dist = 160 + ((i * 73) % 340);
        const rad = (angle * Math.PI) / 180;
        const tx = Math.round(Math.cos(rad) * dist);
        const ty = Math.round(Math.sin(rad) * dist);
        const rot = ((i * 97) % 540) - 270;
        return {
          id: i,
          shape: shapes[i % shapes.length],
          col: palette[i % palette.length],
          size: 16 + (i % 4) * 8,
          tx,
          ty,
          rot,
          delay: `${(i % 5) * 0.04}s`,
        };
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [color, count]
  );

  return (
    <div className="fx-burst-layer" aria-hidden="true">
      {particles.map((p) => (
        <span
          key={p.id}
          className="fx-burst-piece"
          style={
            {
              color: p.col,
              fontSize: p.size,
              textShadow: `0 0 10px ${p.col}, 2px 2px 0 #04070f`,
              '--tx': `${p.tx}px`,
              '--ty': `${p.ty}px`,
              '--rot': `${p.rot}deg`,
              animationDelay: p.delay,
            } as React.CSSProperties
          }
        >
          {p.shape}
        </span>
      ))}
    </div>
  );
};
