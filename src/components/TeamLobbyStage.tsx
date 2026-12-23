import React from 'react';
import { Player, TEAM_META, TeamId } from '../types/game';
import { PixelAvatar } from './PixelAvatar';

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

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div className="pixel-panel pixel-panel-gold anime-speedlines anim-pop" style={{ textAlign: 'center', padding: '22px 20px' }}>
        <div className="comic-hero-title" style={{ fontSize: 'clamp(2.4rem, 6vw, 4.2rem)', marginBottom: 6 }}>
          {title}
        </div>
        <div className="font-body" style={{ fontSize: '1.08rem', color: '#fff', fontWeight: 700, marginBottom: 14 }}>
          {subtitle}
        </div>
        <div style={{ display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap' }}>
          <button type="button" className="arcade-btn arcade-btn-dark arcade-btn-sm" onClick={onShuffleTeams}>
            <span>🎲 REMEZCLAR EQUIPOS</span>
          </button>
          <span className="pixel-badge" style={{ color: 'var(--cyan)' }}>
            💡 HAZ CLIC EN CUALQUIER PERSONAJE PARA CAMBIARLO DE DOJO
          </span>
        </div>
      </div>

      {/* Enfrentamiento visual Dojo Fuego (Kimono Rojo) vs Dojo Rayo (Kimono Azul) */}
      <div className="vs-grid" style={{ alignItems: 'stretch' }}>
        {/* DOJO FUEGO */}
        <div className="pixel-panel pixel-panel-red anime-speedlines" style={{ padding: '20px 16px' }}>
          <div style={{ textAlign: 'center', marginBottom: 14 }}>
            <span className="comic-stamp" style={{ background: '#ff2a55', color: '#fff', fontSize: '1.35rem' }}>
              {TEAM_META.fuego.emoji} {TEAM_META.fuego.name} · KIMONO ROJO ({fuegoPlayers.length})
            </span>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 12 }}>
            {fuegoPlayers.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => onTogglePlayerTeam(p.id)}
                title={`Mover a ${p.name} a Dojo Rayo`}
                className="arena-fighter-stage"
                style={{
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
                  size={fuegoPlayers.length <= 4 ? 'lg' : 'md'}
                  variant="hero"
                  bounce
                />
                <div className="fighter-name-3d-overlay" style={{ fontSize: '2.1rem', marginTop: -34 }}>
                  {p.name}
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="comic-hero-title anim-float" style={{ fontSize: '4.4rem', textAlign: 'center', padding: '0 4px' }}>
          VS
        </div>

        {/* DOJO RAYO */}
        <div className="pixel-panel pixel-panel-cyan anime-speedlines" style={{ padding: '20px 16px' }}>
          <div style={{ textAlign: 'center', marginBottom: 14 }}>
            <span className="comic-stamp" style={{ background: '#00b4ff', color: '#041d29', fontSize: '1.35rem', textShadow: 'none' }}>
              {TEAM_META.rayo.emoji} {TEAM_META.rayo.name} · KIMONO AZUL ({rayoPlayers.length})
            </span>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 12 }}>
            {rayoPlayers.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => onTogglePlayerTeam(p.id)}
                title={`Mover a ${p.name} a Dojo Fuego`}
                className="arena-fighter-stage"
                style={{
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
                  size={rayoPlayers.length <= 4 ? 'lg' : 'md'}
                  variant="hero"
                  bounce
                />
                <div className="fighter-name-3d-overlay" style={{ fontSize: '2.1rem', marginTop: -34 }}>
                  {p.name}
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'center' }}>
        <button type="button" className="arcade-btn arcade-btn-gold arcade-btn-lg" onClick={onStart}>
          <span className="font-comic" style={{ fontSize: '2rem' }}>
            ⚔️ ¡QUE EMPIECE LA BATALLA DE EQUIPOS! ▶
          </span>
        </button>
      </div>
    </div>
  );
};
