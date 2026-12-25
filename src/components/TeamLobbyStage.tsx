import React, { useRef } from 'react';
import { Player, TEAM_META, TeamId } from '../types/game';
import { PixelAvatar } from './PixelAvatar';
import { useAutoFitGrid } from '../lib/useAutoFitGrid';

interface TeamLobbyStageProps {
  title: string;
  subtitle: string;
  teams: Record<TeamId, string[]>;
  players: Player[];
  onTogglePlayerTeam: (playerId: string) => void;
  onShuffleTeams: () => void;
  onStart: () => void;
}

export const TeamScoreBanner: React.FC<{
  teamScores: Record<TeamId, number>;
  activeTeam?: TeamId;
  centerLabel?: string;
}> = ({ teamScores, activeTeam, centerLabel = 'VS' }) => (
  <div
    style={{
      display: 'grid',
      gridTemplateColumns: '1fr auto 1fr',
      alignItems: 'center',
      gap: 14,
      padding: '12px 18px',
      background: 'linear-gradient(90deg, rgba(255,42,85,0.22), rgba(6,13,28,0.94) 50%, rgba(0,180,255,0.22))',
      border: '3px solid rgba(148, 215, 255, 0.55)',
      borderRadius: 10,
      boxShadow: '0 8px 24px rgba(0,0,0,0.55)',
    }}
  >
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 10,
        padding: '6px 12px',
        borderRadius: 8,
        border: activeTeam === 'fuego' ? '2.5px solid #ffcc33' : '2px solid transparent',
        background: activeTeam === 'fuego' ? 'rgba(255,42,85,0.25)' : 'transparent',
      }}
    >
      <span className="font-comic" style={{ fontSize: '1.85rem', color: '#ff5478', textShadow: '0 3px 0 #04070f' }}>
        🔥 DOJO FUEGO
      </span>
      <span className="font-comic" style={{ fontSize: '2.5rem', color: '#fff', textShadow: '0 3px 0 #04070f' }}>
        {teamScores.fuego}
      </span>
    </div>

    <div className="font-comic pixel-title-glow" style={{ fontSize: '1.8rem', padding: '0 8px' }}>
      {centerLabel}
    </div>

    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 10,
        padding: '6px 12px',
        borderRadius: 8,
        border: activeTeam === 'rayo' ? '2.5px solid #ffcc33' : '2px solid transparent',
        background: activeTeam === 'rayo' ? 'rgba(0,180,255,0.25)' : 'transparent',
      }}
    >
      <span className="font-comic" style={{ fontSize: '2.5rem', color: '#fff', textShadow: '0 3px 0 #04070f' }}>
        {teamScores.rayo}
      </span>
      <span className="font-comic" style={{ fontSize: '1.85rem', color: '#4cebff', textShadow: '0 3px 0 #04070f' }}>
        DOJO RAYO ⚡
      </span>
    </div>
  </div>
);

export const TeamLobbyStage: React.FC<TeamLobbyStageProps> = ({
  title,
  subtitle,
  teams,
  players,
  onTogglePlayerTeam,
  onShuffleTeams,
  onStart,
}) => {
  const getRoster = (tid: TeamId) =>
    teams[tid]
      .map((id) => players.find((p) => p.id === id))
      .filter(Boolean) as Player[];

  const fuegoPlayers = getRoster('fuego');
  const rayoPlayers = getRoster('rayo');
  const fuegoRef = useRef<HTMLDivElement | null>(null);
  const rayoRef = useRef<HTMLDivElement | null>(null);
  const fuegoFit = useAutoFitGrid(fuegoRef, fuegoPlayers.length, { extraHeight: 16, minSize: 72, maxSize: 250, gapX: 16, gapY: 10 });
  const rayoFit = useAutoFitGrid(rayoRef, rayoPlayers.length, { extraHeight: 16, minSize: 72, maxSize: 250, gapX: 16, gapY: 10 });

  return (
    <div className="tv-stage-fill">
      <div className="pixel-panel pixel-panel-gold anime-speedlines anim-pop" style={{ textAlign: 'center', padding: '24px 24px' }}>
        <div className="comic-hero-title" style={{ fontSize: 'clamp(2.8rem, 6vw, 4.8rem)', marginBottom: 8 }}>
          {title}
        </div>
        <div className="font-body" style={{ fontSize: 'clamp(1.1rem, 1.5vw, 1.38rem)', color: '#fff', fontWeight: 700, marginBottom: 16 }}>
          {subtitle}
        </div>
        <div style={{ display: 'flex', justifyContent: 'center', gap: 14, flexWrap: 'wrap' }}>
          <button type="button" className="arcade-btn arcade-btn-dark arcade-btn-sm" onClick={onShuffleTeams}>
            <span>🎲 REMEZCLAR EQUIPOS</span>
          </button>
          <span className="pixel-badge" style={{ color: 'var(--cyan)', fontSize: '0.88rem' }}>
            💡 HAZ CLIC EN CUALQUIER PERSONAJE PARA CAMBIARLO DE DOJO
          </span>
        </div>
      </div>

      {/* Enfrentamiento visual Dojo Fuego (Kimono Rojo) vs Dojo Rayo (Kimono Azul) */}
      <div className="vs-grid" style={{ alignItems: 'stretch', flex: 1 }}>
        {/* DOJO FUEGO */}
        <div
          className="pixel-panel pixel-panel-red anime-speedlines"
          style={{ padding: '24px 20px', display: 'flex', flexDirection: 'column' }}
        >
          <div style={{ textAlign: 'center', marginBottom: 16 }}>
            <span className="comic-stamp" style={{ background: '#ff2a55', color: '#fff', fontSize: '1.45rem' }}>
              {TEAM_META.fuego.emoji} {TEAM_META.fuego.name} · KIMONO ROJO ({fuegoPlayers.length})
            </span>
          </div>
          <div
            ref={fuegoRef}
            style={{ flex: 1, minHeight: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}
          >
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center', gap: `${fuegoFit.gapY}px ${fuegoFit.gapX}px`, width: '100%', maxWidth: fuegoFit.rowMaxWidth }}>
              {fuegoPlayers.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => onTogglePlayerTeam(p.id)}
                  title={`Mover a ${p.name} a Dojo Rayo`}
                  className="arena-fighter-stage"
                  style={{
                    width: fuegoFit.cellWidth,
                    flexShrink: 0,
                    background: 'transparent',
                    border: 'none',
                    cursor: 'pointer',
                    '--fighter-color': TEAM_META.fuego.kimonoHex,
                  } as React.CSSProperties}
                >
                  <PixelAvatar
                    name={p.name}
                    avatarUrl={p.avatar_url}
                    characterId={p.character_id}
                    color={TEAM_META.fuego.kimonoHex}
                    pixelSize={fuegoFit.avatarSize}
                    variant="hero"
                    bounce
                  />
                  <div className="fighter-name-3d-overlay" style={{ fontSize: fuegoFit.nameFontSize, marginTop: fuegoFit.nameMarginTop }}>
                    {p.name}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="comic-hero-title anim-float" style={{ fontSize: 'clamp(4.4rem, 6vw, 6.2rem)', textAlign: 'center', padding: '0 8px' }}>
          VS
        </div>

        {/* DOJO RAYO */}
        <div
          className="pixel-panel pixel-panel-cyan anime-speedlines"
          style={{ padding: '24px 20px', display: 'flex', flexDirection: 'column' }}
        >
          <div style={{ textAlign: 'center', marginBottom: 16 }}>
            <span className="comic-stamp" style={{ background: '#00b4ff', color: '#041d29', fontSize: '1.45rem', textShadow: 'none' }}>
              {TEAM_META.rayo.emoji} {TEAM_META.rayo.name} · KIMONO AZUL ({rayoPlayers.length})
            </span>
          </div>
          <div
            ref={rayoRef}
            style={{ flex: 1, minHeight: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}
          >
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center', gap: `${rayoFit.gapY}px ${rayoFit.gapX}px`, width: '100%', maxWidth: rayoFit.rowMaxWidth }}>
              {rayoPlayers.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => onTogglePlayerTeam(p.id)}
                  title={`Mover a ${p.name} a Dojo Fuego`}
                  className="arena-fighter-stage"
                  style={{
                    width: rayoFit.cellWidth,
                    flexShrink: 0,
                    background: 'transparent',
                    border: 'none',
                    cursor: 'pointer',
                    '--fighter-color': TEAM_META.rayo.kimonoHex,
                  } as React.CSSProperties}
                >
                  <PixelAvatar
                    name={p.name}
                    avatarUrl={p.avatar_url}
                    characterId={p.character_id}
                    color={TEAM_META.rayo.kimonoHex}
                    pixelSize={rayoFit.avatarSize}
                    variant="hero"
                    bounce
                  />
                  <div className="fighter-name-3d-overlay" style={{ fontSize: rayoFit.nameFontSize, marginTop: rayoFit.nameMarginTop }}>
                    {p.name}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'center' }}>
        <button type="button" className="arcade-btn arcade-btn-gold arcade-btn-lg" onClick={onStart}>
          <span className="font-comic" style={{ fontSize: '2.1rem' }}>
            ⚔️ ¡QUE EMPIECE LA BATALLA DE EQUIPOS! ▶
          </span>
        </button>
      </div>
    </div>
  );
};
