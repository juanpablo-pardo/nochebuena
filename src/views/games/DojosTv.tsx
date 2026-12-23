import React from 'react';
import { DojoChallengeStyle, DojosState, Player, TEAM_META, TeamId } from '../../types/game';
import { PixelAvatar } from '../../components/PixelAvatar';
import { CountdownBar } from '../../components/ArcadeUI';
import { TeamLobbyStage, TeamScoreBanner } from '../../components/TeamLobbyStage';

interface DojosTvProps {
  state: DojosState;
  players: Player[];
  totalSeconds: number;
  onTogglePlayerTeam: (playerId: string) => void;
  onShuffleTeams: () => void;
  onDojoAction: (action: 'hit' | 'skip' | 'foul', byName?: string) => void;
  onNext: () => void;
}

const STYLE_INFO: Record<
  DojoChallengeStyle,
  { badge: string; title: string; rule: string; color: string }
> = {
  tabu: {
    badge: '🚫 MODO TABÚ',
    title: 'EXPLICA SIN DECIR LAS 5 PROHIBIDAS',
    rule: '¡El equipo rival vigila desde sus móviles con el botón de FALTA!',
    color: '#ff2a55',
  },
  mimica: {
    badge: '🎭 SOLO MÍMICA',
    title: '¡PROHIBIDO HABLAR NI HACER SONIDOS!',
    rule: 'Solo gestos y teatro para que tu Dojo adivine la palabra.',
    color: '#ffcc33',
  },
  tres_palabras: {
    badge: '⚡ SOLO 3 PALABRAS',
    title: '¡MÁXIMO 3 PALABRAS POR TARJETA!',
    rule: 'Solo puedes decir 3 palabras sueltas como pista (¡sin las prohibidas!).',
    color: '#00d9ff',
  },
};

export const DojosTv: React.FC<DojosTvProps> = ({
  state,
  players,
  totalSeconds,
  onTogglePlayerTeam,
  onShuffleTeams,
  onDojoAction,
  onNext,
}) => {
  const playerById = (id: string) => players.find((p) => p.id === id);
  const activeMeta = TEAM_META[state.activeTeam];
  const rivalTeam: TeamId = state.activeTeam === 'fuego' ? 'rayo' : 'fuego';
  const rivalMeta = TEAM_META[rivalTeam];
  const speaker = playerById(state.speakerId);
  const styleInfo = STYLE_INFO[state.style];

  if (state.phase === 'teams') {
    return (
      <TeamLobbyStage
        title="⚔️ GUERRA DE DOJOS"
        subtitle="Tabú, Mímica y 3 Palabras por equipos. ¡Cada Dojo lleva su propio color de kimono!"
        teams={state.teams}
        players={players}
        onTogglePlayerTeam={onTogglePlayerTeam}
        onShuffleTeams={onShuffleTeams}
        onStart={onNext}
      />
    );
  }

  if (state.phase === 'ready') {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        <TeamScoreBanner
          teamScores={state.teamScores}
          activeTeam={state.activeTeam}
          centerLabel={`TURNO ${state.turnIndex + 1}/${state.totalTurns}`}
        />

        <div
          className={`pixel-panel anime-speedlines anim-pop ${state.activeTeam === 'fuego' ? 'pixel-panel-red' : 'pixel-panel-cyan'}`}
          style={{ textAlign: 'center', padding: '32px 24px' }}
        >
          <div style={{ display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap', marginBottom: 14 }}>
            <span className="comic-stamp" style={{ background: activeMeta.kimonoHex, color: '#fff', fontSize: '1.2rem' }}>
              {activeMeta.emoji} ATACA {activeMeta.name}
            </span>
            <span className="comic-stamp" style={{ background: styleInfo.color, color: styleInfo.color === '#ff2a55' ? '#fff' : '#04070f', fontSize: '1.2rem', textShadow: styleInfo.color === '#ff2a55' ? undefined : 'none' }}>
              {styleInfo.badge}
            </span>
          </div>

          {speaker && (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: 16, '--fighter-color': activeMeta.kimonoHex } as React.CSSProperties}>
              <PixelAvatar
                name={speaker.name}
                avatarUrl={speaker.avatar_url}
                characterId={speaker.character_id}
                color={activeMeta.kimonoHex}
                size="hero"
                variant="hero"
                bounce
              />
              <div className="fighter-name-3d-overlay" style={{ fontSize: '3.8rem', marginTop: -44 }}>
                {speaker.name}
              </div>
            </div>
          )}

          <div className="comic-bubble" style={{ maxWidth: 760, margin: '0 auto 24px', fontSize: '1.25rem' }}>
            <div>{styleInfo.title}</div>
            <div style={{ fontSize: '0.96rem', color: '#334155', marginTop: 4 }}>{styleInfo.rule}</div>
          </div>

          <button className="arcade-btn arcade-btn-gold arcade-btn-lg" onClick={onNext}>
            <span className="font-comic" style={{ fontSize: '2rem' }}>
              ⏱️ ¡ARRANCAR CRONÓMETRO (60S)! ▶
            </span>
          </button>
        </div>
      </div>
    );
  }

  if (state.phase === 'turn') {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        <TeamScoreBanner
          teamScores={state.teamScores}
          activeTeam={state.activeTeam}
          centerLabel={`TURNO ${state.turnIndex + 1}/${state.totalTurns}`}
        />

        <div className={`pixel-panel anime-speedlines ${state.activeTeam === 'fuego' ? 'pixel-panel-red' : 'pixel-panel-cyan'}`}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 14 }}>
            <span className="comic-stamp" style={{ background: styleInfo.color, color: styleInfo.color === '#ff2a55' ? '#fff' : '#04070f', fontSize: '1.2rem', textShadow: styleInfo.color === '#ff2a55' ? undefined : 'none' }}>
              {styleInfo.badge} · {styleInfo.title}
            </span>
            <span className="comic-stamp" style={{ background: '#00e694', color: '#032117', fontSize: '1.35rem', textShadow: 'none' }}>
              +{state.turnPoints} EN ESTE TURNO
            </span>
          </div>

          <CountdownBar endsAt={state.phaseEndsAt} totalSeconds={totalSeconds} playTicks onExpire={onNext} />

          {state.lastFoulNotice && (
            <div
              className="anim-alarm"
              style={{
                marginTop: 14,
                padding: '10px 16px',
                background: 'rgba(255, 42, 85, 0.28)',
                border: '3px solid #ff2a55',
                borderRadius: 8,
                textAlign: 'center',
                fontWeight: 900,
                fontSize: '1.15rem',
                color: '#fff',
              }}
            >
              🚨 {state.lastFoulNotice}
            </div>
          )}

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-around',
              flexWrap: 'wrap',
              gap: 24,
              marginTop: 22,
            }}
          >
            {speaker && (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', '--fighter-color': activeMeta.kimonoHex } as React.CSSProperties}>
                <PixelAvatar
                  name={speaker.name}
                  avatarUrl={speaker.avatar_url}
                  characterId={speaker.character_id}
                  color={activeMeta.kimonoHex}
                  size="hero"
                  variant="hero"
                  bounce
                />
                <div className="fighter-name-3d-overlay" style={{ fontSize: '3.4rem', marginTop: -44 }}>
                  {speaker.name}
                </div>
              </div>
            )}

            <div style={{ maxWidth: 500, textAlign: 'center' }}>
              <div className="font-comic pixel-title-glow" style={{ fontSize: '2.4rem', marginBottom: 10 }}>
                🗣️ ¡ADIVINAD, {activeMeta.name}!
              </div>
              <p className="font-body" style={{ fontSize: '1.08rem', color: '#fff', fontWeight: 700, marginBottom: 18 }}>
                {speaker?.name} ve la palabra en su móvil. ¡{rivalMeta.name} vigila las palabras prohibidas desde sus teléfonos!
              </p>

              {/* Controles de respaldo en TV por si el anfitrión quiere marcar los puntos */}
              <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="arcade-btn arcade-btn-green"
                  onClick={() => onDojoAction('hit', 'TV')}
                >
                  <span>✅ +1 ACERTADA</span>
                </button>
                <button
                  type="button"
                  className="arcade-btn arcade-btn-dark"
                  onClick={() => onDojoAction('skip', 'TV')}
                >
                  <span>⏭ PASAR</span>
                </button>
                <button
                  type="button"
                  className="arcade-btn arcade-btn-red"
                  onClick={() => onDojoAction('foul', 'Árbitro TV')}
                >
                  <span>🚨 FALTA (-1)</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button className="arcade-btn arcade-btn-gold arcade-btn-sm" onClick={onNext}>
            <span>TERMINAR TURNO AHORA ⏭</span>
          </button>
        </div>
      </div>
    );
  }

  if (state.phase === 'turn_summary') {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        <TeamScoreBanner
          teamScores={state.teamScores}
          activeTeam={state.activeTeam}
          centerLabel={`FIN TURNO ${state.turnIndex + 1}/${state.totalTurns}`}
        />

        <div className="pixel-panel pixel-panel-gold anime-speedlines anim-pop" style={{ textAlign: 'center', padding: '26px 20px' }}>
          <div className="comic-hero-title" style={{ fontSize: 'clamp(2.4rem, 6vw, 3.8rem)', marginBottom: 10 }}>
            {state.turnPoints > 0 ? `+${state.turnPoints} PUNTOS PARA ${activeMeta.name}!` : `0 PUNTOS PARA ${activeMeta.name}`}
          </div>

          {state.turnLog.length > 0 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 10, margin: '18px 0 24px' }}>
              {state.turnLog.map((item, idx) => (
                <div
                  key={`${item.word}_${idx}`}
                  className="pixel-badge"
                  style={{
                    color: item.outcome === 'hit' ? 'var(--green)' : item.outcome === 'foul' ? 'var(--red)' : 'var(--text-muted)',
                    padding: '7px 14px',
                    fontSize: '0.88rem',
                  }}
                >
                  {item.outcome === 'hit' ? '✅' : item.outcome === 'foul' ? '🚨' : '⏭'} {item.word}
                </div>
              ))}
            </div>
          )}

          <button className="arcade-btn arcade-btn-green arcade-btn-lg" onClick={onNext}>
            <span className="font-comic" style={{ fontSize: '1.85rem' }}>
              {state.turnIndex + 1 < state.totalTurns ? 'SIGUIENTE TURNO ▶' : 'VER DOJO CAMPEÓN 🏆'}
            </span>
          </button>
        </div>
      </div>
    );
  }

  // MATCH END — DOJO CAMPEÓN
  const tie = state.teamScores.fuego === state.teamScores.rayo;
  const winnerTeam: TeamId = state.teamScores.fuego >= state.teamScores.rayo ? 'fuego' : 'rayo';
  const winnerMeta = TEAM_META[winnerTeam];
  const winningMembers = (tie ? players.map((p) => p.id) : state.teams[winnerTeam])
    .map((id) => playerById(id))
    .filter(Boolean) as Player[];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <TeamScoreBanner teamScores={state.teamScores} centerLabel="FINAL" />

      <div className="pixel-panel pixel-panel-gold anime-speedlines anim-pop" style={{ textAlign: 'center', padding: '32px 20px' }}>
        <div className="comic-stamp" style={{ background: '#ffcc33', color: '#04070f', fontSize: '1.3rem', marginBottom: 10, textShadow: 'none' }}>
          🏆 {tie ? '¡EMPATE ÉPICO! (+200 PTS A TODOS)' : `¡VICTORIA TOTAL! (+300 PTS A CADA MIEMBRO)`}
        </div>
        <div className="comic-hero-title" style={{ fontSize: 'clamp(2.8rem, 7vw, 4.8rem)', marginBottom: 20 }}>
          {tie ? '¡EMPATE DE DOJOS!' : `${winnerMeta.emoji} ¡GANA ${winnerMeta.name}!`}
        </div>

        <div style={{ display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: 16, marginBottom: 24 }}>
          {winningMembers.map((p) => {
            const c = tie
              ? state.teams.fuego.includes(p.id)
                ? TEAM_META.fuego.kimonoHex
                : TEAM_META.rayo.kimonoHex
              : winnerMeta.kimonoHex;
            return (
              <div key={p.id} className="arena-fighter-stage" style={{ '--fighter-color': c } as React.CSSProperties}>
                <PixelAvatar
                  name={p.name}
                  avatarUrl={p.avatar_url}
                  characterId={p.character_id}
                  color={c}
                  size="lg"
                  variant="hero"
                  crown
                  bounce
                />
                <div className="fighter-name-3d-overlay" style={{ fontSize: '2.3rem', marginTop: -36 }}>
                  {p.name}
                </div>
              </div>
            );
          })}
        </div>

        <button className="arcade-btn arcade-btn-gold arcade-btn-lg" onClick={onNext}>
          <span className="font-comic" style={{ fontSize: '1.85rem' }}>
            CONTINUAR A LA GALA 🏆
          </span>
        </button>
      </div>
    </div>
  );
};
