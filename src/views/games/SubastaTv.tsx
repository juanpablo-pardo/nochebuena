import React from 'react';
import { Player, SubastaState, TEAM_META, TeamId } from '../../types/game';
import { PixelAvatar } from '../../components/PixelAvatar';
import { CountdownBar } from '../../components/ArcadeUI';
import { TeamLobbyStage, TeamScoreBanner } from '../../components/TeamLobbyStage';

interface SubastaTvProps {
  state: SubastaState;
  players: Player[];
  totalSeconds: number;
  onTogglePlayerTeam: (playerId: string) => void;
  onShuffleTeams: () => void;
  onSubastaAction: (action: 'bid_1' | 'bid_2' | 'pass' | 'count_up' | 'count_down') => void;
  onNext: () => void;
}

export const SubastaTv: React.FC<SubastaTvProps> = ({
  state,
  players,
  totalSeconds,
  onTogglePlayerTeam,
  onShuffleTeams,
  onSubastaAction,
  onNext,
}) => {
  const playerById = (id: string) => players.find((p) => p.id === id);
  const leadingMeta = TEAM_META[state.leadingTeam];
  const turnMeta = TEAM_META[state.biddingTurnTeam];

  if (state.phase === 'teams') {
    return (
      <TeamLobbyStage
        title="🎯 SUBASTA DE RETOS"
        subtitle="¿Quién se atreve a decir más elementos en 30 segundos? ¡Cada equipo con su kimono!"
        teams={state.teams}
        players={players}
        onTogglePlayerTeam={onTogglePlayerTeam}
        onShuffleTeams={onShuffleTeams}
        onStart={onNext}
      />
    );
  }

  if (state.phase === 'bid') {
    return (
      <div className="tv-stage-fill">
        <TeamScoreBanner
          teamScores={state.teamScores}
          activeTeam={state.biddingTurnTeam}
          centerLabel={`RONDA ${state.round}/${state.totalRounds}`}
        />

        <div className="pixel-panel pixel-panel-gold anime-speedlines anim-pop tv-intro-stage">
          <div className="comic-stamp" style={{ background: '#ffcc33', color: '#04070f', fontSize: '1.4rem', marginBottom: 16, textShadow: 'none' }}>
            🎯 CATEGORÍA DE LA SUBASTA (30 SEGUNDOS)
          </div>

          <div className="comic-bubble" style={{ maxWidth: 1120, width: '100%', margin: '0 auto 28px', padding: '24px 36px' }}>
            <div style={{ fontSize: 'clamp(2rem, 3.8vw, 3.6rem)', color: '#04070f', lineHeight: 1.15 }}>
              “{state.category.title}”
            </div>
            <div style={{ fontSize: 'clamp(1.05rem, 1.5vw, 1.35rem)', color: '#475569', marginTop: 8 }}>
              Ejemplo: {state.category.example}
            </div>
          </div>

          {/* Puja actual gigante */}
          <div
            style={{
              display: 'inline-flex',
              flexDirection: 'column',
              alignItems: 'center',
              padding: '22px 52px',
              background: 'rgba(4, 10, 22, 0.92)',
              border: `5px solid ${leadingMeta.kimonoHex}`,
              borderRadius: 16,
              marginBottom: 26,
              boxShadow: '8px 8px 0 #04070f',
            }}
          >
            <div style={{ fontSize: '1.05rem', color: leadingMeta.accent, fontWeight: 900, letterSpacing: '0.1em' }}>
              PUJA ACTUAL DE {leadingMeta.emoji} {leadingMeta.name}
            </div>
            <div className="comic-hero-title" style={{ fontSize: 'clamp(5.2rem, 9vw, 8rem)', lineHeight: 1 }}>
              {state.currentBid}
            </div>
            <div style={{ fontSize: '1rem', color: 'var(--text-muted)', fontWeight: 800 }}>
              BOTE EN JUEGO: {state.currentBid * 50} PTS
            </div>
          </div>

          <div style={{ marginBottom: 22 }}>
            <span className="comic-stamp" style={{ background: turnMeta.kimonoHex, color: '#fff', fontSize: '1.45rem' }}>
              📣 DECIDE {turnMeta.emoji} {turnMeta.name}: ¿SUBÍS LA PUJA O OS PLANTÁIS?
            </span>
          </div>

          <div style={{ display: 'flex', justifyContent: 'center', gap: 18, flexWrap: 'wrap' }}>
            <button
              type="button"
              className="arcade-btn arcade-btn-green arcade-btn-lg"
              style={{ padding: '18px 32px' }}
              onClick={() => onSubastaAction('bid_1')}
            >
              <span className="font-comic" style={{ fontSize: '2.1rem' }}>
                ⬆️ SUBIR A {state.currentBid + 1}
              </span>
            </button>
            <button
              type="button"
              className="arcade-btn arcade-btn-gold arcade-btn-lg"
              style={{ padding: '18px 32px' }}
              onClick={() => onSubastaAction('bid_2')}
            >
              <span className="font-comic" style={{ fontSize: '2.1rem' }}>
                🔥 SUBIR A {state.currentBid + 2}
              </span>
            </button>
            <button
              type="button"
              className="arcade-btn arcade-btn-red arcade-btn-lg"
              style={{ padding: '18px 32px' }}
              onClick={() => onSubastaAction('pass')}
            >
              <span className="font-comic" style={{ fontSize: '2.1rem' }}>
                ✋ ¡ME PLANTO! QUE LO DEMUESTREN
              </span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (state.phase === 'challenge') {
    const bidderMembers = state.teams[state.leadingTeam]
      .map((id) => playerById(id))
      .filter(Boolean) as Player[];
    const pct = Math.min(100, Math.round((state.achievedCount / Math.max(1, state.currentBid)) * 100));

    return (
      <div className="tv-stage-fill">
        <TeamScoreBanner
          teamScores={state.teamScores}
          activeTeam={state.leadingTeam}
          centerLabel={`OBJETIVO: ${state.currentBid}`}
        />

        <div
          className={`pixel-panel anime-speedlines ${state.leadingTeam === 'fuego' ? 'pixel-panel-red' : 'pixel-panel-cyan'}`}
          style={{ textAlign: 'center', padding: '26px 32px', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}
        >
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 14 }}>
              <span className="comic-stamp" style={{ background: leadingMeta.kimonoHex, color: '#fff', fontSize: '1.4rem' }}>
                🗣️ ¡HABLA {leadingMeta.emoji} {leadingMeta.name}!
              </span>
              <span className="pixel-badge" style={{ color: 'var(--gold)', fontSize: '1.2rem', padding: '7px 16px' }}>
                CATEGORÍA: {state.category.title.toUpperCase()}
              </span>
            </div>

            <CountdownBar endsAt={state.phaseEndsAt} totalSeconds={totalSeconds} playTicks onExpire={onNext} />
          </div>

          {/* Contador gigante de respuestas */}
          <div style={{ margin: '18px 0' }}>
            <div className="comic-hero-title" style={{ fontSize: 'clamp(5rem, 10vw, 8.5rem)' }}>
              {state.achievedCount} / {state.currentBid}
            </div>
            <div
              style={{
                maxWidth: 820,
                height: 30,
                margin: '10px auto 0',
                background: '#040914',
                border: '3px solid #fff',
                transform: 'skewX(-12deg)',
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  height: '100%',
                  width: `${pct}%`,
                  background: 'linear-gradient(90deg, #00e694, #ffcc33)',
                  transition: 'width 0.2s ease',
                }}
              />
            </div>
          </div>

          {/* Botones gigantes de conteo para el anfitrión */}
          <div style={{ display: 'flex', justifyContent: 'center', gap: 16, flexWrap: 'wrap', marginBottom: 16 }}>
            <button
              type="button"
              className="arcade-btn arcade-btn-green arcade-btn-lg"
              style={{ minWidth: 320, padding: '20px 36px' }}
              onClick={() => onSubastaAction('count_up')}
            >
              <span className="font-comic" style={{ fontSize: '2.4rem' }}>
                ✅ +1 VÁLIDA
              </span>
            </button>
            <button
              type="button"
              className="arcade-btn arcade-btn-dark arcade-btn-lg"
              disabled={state.achievedCount <= 0}
              onClick={() => onSubastaAction('count_down')}
            >
              <span className="font-comic" style={{ fontSize: '1.8rem' }}>↩ -1</span>
            </button>
            <button
              type="button"
              className="arcade-btn arcade-btn-red arcade-btn-lg"
              onClick={onNext}
            >
              <span className="font-comic" style={{ fontSize: '1.8rem' }}>⏹ FINALIZAR</span>
            </button>
          </div>

          {/* Avatares del Dojo respondiendo con su kimono */}
          <div style={{ display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: 18 }}>
            {bidderMembers.map((p) => (
              <div key={p.id} className="arena-fighter-stage" style={{ '--fighter-color': leadingMeta.kimonoHex } as React.CSSProperties}>
                <PixelAvatar
                  name={p.name}
                  avatarUrl={p.avatar_url}
                  characterId={p.character_id}
                  color={leadingMeta.kimonoHex}
                  size={bidderMembers.length <= 5 ? 'lg' : 'md'}
                  bounce
                />
                <div className="fighter-name-3d-overlay" style={{ fontSize: '2.2rem', marginTop: -32 }}>
                  {p.name}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (state.phase === 'round_result' && state.lastRoundOutcome) {
    const out = state.lastRoundOutcome;
    const winMeta = TEAM_META[out.winnerTeam];
    const bidMeta = TEAM_META[out.bidderTeam];
    const winMembers = state.teams[out.winnerTeam]
      .map((id) => playerById(id))
      .filter(Boolean) as Player[];

    return (
      <div className="tv-stage-fill">
        <TeamScoreBanner
          teamScores={state.teamScores}
          activeTeam={out.winnerTeam}
          centerLabel={`RONDA ${state.round}/${state.totalRounds}`}
        />

        <div
          className={`pixel-panel anime-speedlines anim-pop tv-intro-stage ${out.succeeded ? 'pixel-panel-green' : 'pixel-panel-red'}`}
        >
          <div
            className="comic-stamp"
            style={{
              background: out.succeeded ? '#00e694' : '#ff2a55',
              color: out.succeeded ? '#032117' : '#fff',
              fontSize: '1.45rem',
              marginBottom: 14,
              textShadow: out.succeeded ? 'none' : undefined,
            }}
          >
            {out.succeeded
              ? `🎉 ¡${bidMeta.name} CUMPLIÓ EL RETO (${out.achieved}/${out.targetBid})!`
              : `💥 ¡${bidMeta.name} SE QUEDÓ EN ${out.achieved}/${out.targetBid}!`}
          </div>

          <div className="comic-hero-title" style={{ fontSize: 'clamp(3rem, 6.5vw, 5.2rem)', marginBottom: 22 }}>
            +{out.pointsAwarded} PTS PARA {winMeta.emoji} {winMeta.name}!
          </div>

          <div style={{ display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: 20, marginBottom: 30 }}>
            {winMembers.map((p) => (
              <div key={p.id} className="arena-fighter-stage" style={{ '--fighter-color': winMeta.kimonoHex } as React.CSSProperties}>
                <PixelAvatar
                  name={p.name}
                  avatarUrl={p.avatar_url}
                  characterId={p.character_id}
                  color={winMeta.kimonoHex}
                  size={winMembers.length <= 5 ? 'xl' : 'lg'}
                  crown
                  bounce
                />
                <div className="fighter-name-3d-overlay" style={{ fontSize: '2.5rem', marginTop: -36 }}>
                  {p.name}
                </div>
              </div>
            ))}
          </div>

          <button className="arcade-btn arcade-btn-gold arcade-btn-lg" style={{ padding: '20px 40px' }} onClick={onNext}>
            <span className="font-comic" style={{ fontSize: '2.2rem' }}>
              {state.round < state.totalRounds ? 'SIGUIENTE SUBASTA ▶' : 'VER DOJO CAMPEÓN 🏆'}
            </span>
          </button>
        </div>
      </div>
    );
  }

  // MATCH END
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
          🏆 {tie ? '¡EMPATE ÉPICO! (+200 PTS A TODOS)' : '¡CAMPEONES DE LA SUBASTA! (+300 PTS CADA UNO)'}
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
