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
      <div className="tv-stage-fill">
        <TeamScoreBanner
          teamScores={state.teamScores}
          activeTeam={state.activeTeam}
          centerLabel={`TURNO ${state.turnIndex + 1}/${state.totalTurns}`}
        />

        <div
          className={`pixel-panel anime-speedlines anim-pop tv-intro-stage ${state.activeTeam === 'fuego' ? 'pixel-panel-red' : 'pixel-panel-cyan'}`}
        >
          <div style={{ display: 'flex', justifyContent: 'center', gap: 14, flexWrap: 'wrap', marginBottom: 18 }}>
            <span className="comic-stamp" style={{ background: activeMeta.kimonoHex, color: '#fff', fontSize: '1.4rem' }}>
              {activeMeta.emoji} ATACA {activeMeta.name}
            </span>
            <span className="comic-stamp" style={{ background: styleInfo.color, color: styleInfo.color === '#ff2a55' ? '#fff' : '#04070f', fontSize: '1.4rem', textShadow: styleInfo.color === '#ff2a55' ? undefined : 'none' }}>
              {styleInfo.badge}
            </span>
          </div>

          {speaker && (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: 20, '--fighter-color': activeMeta.kimonoHex } as React.CSSProperties}>
              <PixelAvatar
                name={speaker.name}
                avatarUrl={speaker.avatar_url}
                characterId={speaker.character_id}
                color={activeMeta.kimonoHex}
                size="hero"
                variant="hero"
                bounce
              />
              <div className="fighter-name-3d-overlay" style={{ fontSize: '4.2rem', marginTop: -44 }}>
                {speaker.name}
              </div>
            </div>
          )}

          <div className="comic-bubble" style={{ maxWidth: 1000, width: '100%', margin: '0 auto 28px', fontSize: 'clamp(1.45rem, 2.3vw, 2.1rem)', padding: '20px 28px' }}>
            <div>{styleInfo.title}</div>
            <div style={{ fontSize: 'clamp(1rem, 1.4vw, 1.25rem)', color: '#334155', marginTop: 6 }}>{styleInfo.rule}</div>
          </div>

          <button className="arcade-btn arcade-btn-gold arcade-btn-lg" style={{ padding: '20px 40px' }} onClick={onNext}>
            <span className="font-comic" style={{ fontSize: '2.3rem' }}>
              ⏱️ ¡ARRANCAR CRONÓMETRO (60S)! ▶
            </span>
          </button>
        </div>
      </div>
    );
  }

  if (state.phase === 'turn') {
    return (
      <div className="tv-stage-fill">
        <TeamScoreBanner
          teamScores={state.teamScores}
          activeTeam={state.activeTeam}
          centerLabel={`TURNO ${state.turnIndex + 1}/${state.totalTurns}`}
        />

        <div
          className={`pixel-panel anime-speedlines ${state.activeTeam === 'fuego' ? 'pixel-panel-red' : 'pixel-panel-cyan'}`}
          style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: '26px 32px' }}
        >
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 16 }}>
              <span className="comic-stamp" style={{ background: styleInfo.color, color: styleInfo.color === '#ff2a55' ? '#fff' : '#04070f', fontSize: '1.35rem', textShadow: styleInfo.color === '#ff2a55' ? undefined : 'none' }}>
                {styleInfo.badge} · {styleInfo.title}
              </span>
              <span className="comic-stamp" style={{ background: '#00e694', color: '#032117', fontSize: '1.6rem', textShadow: 'none' }}>
                +{state.turnPoints} EN ESTE TURNO
              </span>
            </div>

            <CountdownBar endsAt={state.phaseEndsAt} totalSeconds={totalSeconds} playTicks onExpire={onNext} />

            {state.lastFoulNotice && (
              <div
                className="anim-alarm"
                style={{
                  marginTop: 16,
                  padding: '12px 20px',
                  background: 'rgba(255, 42, 85, 0.28)',
                  border: '3px solid #ff2a55',
                  borderRadius: 10,
                  textAlign: 'center',
                  fontWeight: 900,
                  fontSize: '1.35rem',
                  color: '#fff',
                }}
              >
                🚨 {state.lastFoulNotice}
              </div>
            )}
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-evenly',
              flexWrap: 'wrap',
              gap: 32,
              margin: '24px 0',
              flex: 1,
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
                <div className="fighter-name-3d-overlay" style={{ fontSize: '4.1rem', marginTop: -44 }}>
                  {speaker.name}
                </div>
              </div>
            )}

            <div style={{ maxWidth: 680, textAlign: 'center' }}>
              <div className="font-comic pixel-title-glow" style={{ fontSize: 'clamp(2.8rem, 4.5vw, 4.2rem)', marginBottom: 14 }}>
                🗣️ ¡ADIVINAD, {activeMeta.name}!
              </div>
              <p className="font-body" style={{ fontSize: 'clamp(1.2rem, 1.8vw, 1.55rem)', color: '#fff', fontWeight: 700, marginBottom: 26, lineHeight: 1.45 }}>
                {speaker?.name} ve la palabra en su móvil. ¡{rivalMeta.name} vigila las palabras prohibidas desde sus teléfonos!
              </p>

              {/* Controles de respaldo en TV por si el anfitrión quiere marcar los puntos */}
              <div style={{ display: 'flex', gap: 14, justifyContent: 'center', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="arcade-btn arcade-btn-green arcade-btn-lg"
                  onClick={() => onDojoAction('hit', 'TV')}
                >
                  <span className="font-comic" style={{ fontSize: '1.85rem' }}>✅ +1 ACERTADA</span>
                </button>
                <button
                  type="button"
                  className="arcade-btn arcade-btn-dark arcade-btn-lg"
                  onClick={() => onDojoAction('skip', 'TV')}
                >
                  <span className="font-comic" style={{ fontSize: '1.85rem' }}>⏭ PASAR</span>
                </button>
                <button
                  type="button"
                  className="arcade-btn arcade-btn-red arcade-btn-lg"
                  onClick={() => onDojoAction('foul', 'Árbitro TV')}
                >
                  <span className="font-comic" style={{ fontSize: '1.85rem' }}>🚨 FALTA (-1)</span>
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
      <div className="tv-stage-fill">
        <TeamScoreBanner
          teamScores={state.teamScores}
          activeTeam={state.activeTeam}
          centerLabel={`FIN TURNO ${state.turnIndex + 1}/${state.totalTurns}`}
        />

        <div className="pixel-panel pixel-panel-gold anime-speedlines anim-pop tv-intro-stage">
          <div className="comic-hero-title" style={{ fontSize: 'clamp(3rem, 6.5vw, 5rem)', marginBottom: 14 }}>
            {state.turnPoints > 0 ? `+${state.turnPoints} PUNTOS PARA ${activeMeta.name}!` : `0 PUNTOS PARA ${activeMeta.name}`}
          </div>

          {state.turnLog.length > 0 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 12, margin: '22px 0 32px', maxWidth: 1100 }}>
              {state.turnLog.map((item, idx) => (
                <div
                  key={`${item.word}_${idx}`}
                  className="pixel-badge"
                  style={{
                    color: item.outcome === 'hit' ? 'var(--green)' : item.outcome === 'foul' ? 'var(--red)' : 'var(--text-muted)',
                    padding: '10px 18px',
                    fontSize: '1.1rem',
                  }}
                >
                  {item.outcome === 'hit' ? '✅' : item.outcome === 'foul' ? '🚨' : '⏭'} {item.word}
                </div>
              ))}
            </div>
          )}

          <button className="arcade-btn arcade-btn-green arcade-btn-lg" style={{ padding: '20px 40px' }} onClick={onNext}>
            <span className="font-comic" style={{ fontSize: '2.2rem' }}>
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
    <div className="tv-stage-fill">
      <TeamScoreBanner teamScores={state.teamScores} centerLabel="FINAL" />

      <div className="pixel-panel pixel-panel-gold anime-speedlines anim-pop tv-intro-stage">
        <div className="comic-stamp" style={{ background: '#ffcc33', color: '#04070f', fontSize: '1.45rem', marginBottom: 14, textShadow: 'none' }}>
          🏆 {tie ? '¡EMPATE ÉPICO! (+200 PTS A TODOS)' : `¡VICTORIA TOTAL! (+300 PTS A CADA MIEMBRO)`}
        </div>
        <div className="comic-hero-title" style={{ fontSize: 'clamp(3.4rem, 7.5vw, 5.8rem)', marginBottom: 24 }}>
          {tie ? '¡EMPATE DE DOJOS!' : `${winnerMeta.emoji} ¡GANA ${winnerMeta.name}!`}
        </div>

        <div style={{ display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: 24, marginBottom: 30 }}>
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
                  size={winningMembers.length <= 5 ? 'xl' : 'lg'}
                  variant="hero"
                  crown
                  bounce
                />
                <div className="fighter-name-3d-overlay" style={{ fontSize: '2.7rem', marginTop: -38 }}>
                  {p.name}
                </div>
              </div>
            );
          })}
        </div>

        <button className="arcade-btn arcade-btn-gold arcade-btn-lg" style={{ padding: '20px 40px' }} onClick={onNext}>
          <span className="font-comic" style={{ fontSize: '2.2rem' }}>
            CONTINUAR A LA GALA 🏆
          </span>
        </button>
      </div>
    </div>
  );
};
