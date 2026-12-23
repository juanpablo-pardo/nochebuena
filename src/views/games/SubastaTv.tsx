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
      <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        <TeamScoreBanner
          teamScores={state.teamScores}
          activeTeam={state.biddingTurnTeam}
          centerLabel={`RONDA ${state.round}/${state.totalRounds}`}
        />

        <div className="pixel-panel pixel-panel-gold anime-speedlines anim-pop" style={{ textAlign: 'center', padding: '28px 22px' }}>
          <div className="comic-stamp" style={{ background: '#ffcc33', color: '#04070f', fontSize: '1.2rem', marginBottom: 12, textShadow: 'none' }}>
            🎯 CATEGORÍA DE LA SUBASTA (30 SEGUNDOS)
          </div>

          <div className="comic-bubble" style={{ maxWidth: 820, margin: '0 auto 22px' }}>
            <div style={{ fontSize: 'clamp(1.5rem, 3.5vw, 2.3rem)', color: '#04070f' }}>
              “{state.category.title}”
            </div>
            <div style={{ fontSize: '0.95rem', color: '#475569', marginTop: 4 }}>
              Ejemplo: {state.category.example}
            </div>
          </div>

          {/* Puja actual gigante */}
          <div
            style={{
              display: 'inline-flex',
              flexDirection: 'column',
              alignItems: 'center',
              padding: '16px 34px',
              background: 'rgba(4, 10, 22, 0.9)',
              border: `4px solid ${leadingMeta.kimonoHex}`,
              borderRadius: 14,
              marginBottom: 22,
              boxShadow: '6px 6px 0 #04070f',
            }}
          >
            <div style={{ fontSize: '0.85rem', color: leadingMeta.accent, fontWeight: 900, letterSpacing: '0.1em' }}>
              PUJA ACTUAL DE {leadingMeta.emoji} {leadingMeta.name}
            </div>
            <div className="comic-hero-title" style={{ fontSize: '4.6rem', lineHeight: 1 }}>
              {state.currentBid}
            </div>
            <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', fontWeight: 700 }}>
              BOTE EN JUEGO: {state.currentBid * 50} PTS
            </div>
          </div>

          <div style={{ marginBottom: 18 }}>
            <span className="comic-stamp" style={{ background: turnMeta.kimonoHex, color: '#fff', fontSize: '1.25rem' }}>
              📣 DECIDE {turnMeta.emoji} {turnMeta.name}: ¿SUBÍS LA PUJA O OS PLANTÁIS?
            </span>
          </div>

          <div style={{ display: 'flex', justifyContent: 'center', gap: 14, flexWrap: 'wrap' }}>
            <button
              type="button"
              className="arcade-btn arcade-btn-green arcade-btn-lg"
              onClick={() => onSubastaAction('bid_1')}
            >
              <span className="font-comic" style={{ fontSize: '1.8rem' }}>
                ⬆️ SUBIR A {state.currentBid + 1}
              </span>
            </button>
            <button
              type="button"
              className="arcade-btn arcade-btn-gold arcade-btn-lg"
              onClick={() => onSubastaAction('bid_2')}
            >
              <span className="font-comic" style={{ fontSize: '1.8rem' }}>
                🔥 SUBIR A {state.currentBid + 2}
              </span>
            </button>
            <button
              type="button"
              className="arcade-btn arcade-btn-red arcade-btn-lg"
              onClick={() => onSubastaAction('pass')}
            >
              <span className="font-comic" style={{ fontSize: '1.8rem' }}>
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
      <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        <TeamScoreBanner
          teamScores={state.teamScores}
          activeTeam={state.leadingTeam}
          centerLabel={`OBJETIVO: ${state.currentBid}`}
        />

        <div
          className={`pixel-panel anime-speedlines ${state.leadingTeam === 'fuego' ? 'pixel-panel-red' : 'pixel-panel-cyan'}`}
          style={{ textAlign: 'center', padding: '24px 20px' }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 12 }}>
            <span className="comic-stamp" style={{ background: leadingMeta.kimonoHex, color: '#fff', fontSize: '1.2rem' }}>
              🗣️ ¡HABLA {leadingMeta.emoji} {leadingMeta.name}!
            </span>
            <span className="pixel-badge" style={{ color: 'var(--gold)', fontSize: '0.95rem' }}>
              CATEGORÍA: {state.category.title.toUpperCase()}
            </span>
          </div>

          <CountdownBar endsAt={state.phaseEndsAt} totalSeconds={totalSeconds} playTicks onExpire={onNext} />

          {/* Contador gigante de respuestas */}
          <div style={{ margin: '20px 0 14px' }}>
            <div className="comic-hero-title" style={{ fontSize: 'clamp(4rem, 9vw, 6.2rem)' }}>
              {state.achievedCount} / {state.currentBid}
            </div>
            <div
              style={{
                maxWidth: 520,
                height: 22,
                margin: '8px auto 0',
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
          <div style={{ display: 'flex', justifyContent: 'center', gap: 14, flexWrap: 'wrap', marginBottom: 20 }}>
            <button
              type="button"
              className="arcade-btn arcade-btn-green arcade-btn-lg"
              style={{ minWidth: 260 }}
              onClick={() => onSubastaAction('count_up')}
            >
              <span className="font-comic" style={{ fontSize: '2rem' }}>
                ✅ +1 VÁLIDA
              </span>
            </button>
            <button
              type="button"
              className="arcade-btn arcade-btn-dark"
              disabled={state.achievedCount <= 0}
              onClick={() => onSubastaAction('count_down')}
            >
              <span>↩ -1</span>
            </button>
            <button
              type="button"
              className="arcade-btn arcade-btn-red"
              onClick={onNext}
            >
              <span>⏹ FINALIZAR TIEMPO</span>
            </button>
          </div>

          {/* Avatares del Dojo respondiendo con su kimono */}
          <div style={{ display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: 12 }}>
            {bidderMembers.map((p) => (
              <div key={p.id} className="arena-fighter-stage" style={{ '--fighter-color': leadingMeta.kimonoHex } as React.CSSProperties}>
                <PixelAvatar
                  name={p.name}
                  avatarUrl={p.avatar_url}
                  characterId={p.character_id}
                  color={leadingMeta.kimonoHex}
                  size="md"
                  bounce
                />
                <div className="fighter-name-3d-overlay" style={{ fontSize: '1.8rem', marginTop: -28 }}>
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
      <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        <TeamScoreBanner
          teamScores={state.teamScores}
          activeTeam={out.winnerTeam}
          centerLabel={`RONDA ${state.round}/${state.totalRounds}`}
        />

        <div
          className={`pixel-panel anime-speedlines anim-pop ${out.succeeded ? 'pixel-panel-green' : 'pixel-panel-red'}`}
          style={{ textAlign: 'center', padding: '30px 20px' }}
        >
          <div
            className="comic-stamp"
            style={{
              background: out.succeeded ? '#00e694' : '#ff2a55',
              color: out.succeeded ? '#032117' : '#fff',
              fontSize: '1.3rem',
              marginBottom: 10,
              textShadow: out.succeeded ? 'none' : undefined,
            }}
          >
            {out.succeeded
              ? `🎉 ¡${bidMeta.name} CUMPLIÓ EL RETO (${out.achieved}/${out.targetBid})!`
              : `💥 ¡${bidMeta.name} SE QUEDÓ EN ${out.achieved}/${out.targetBid}!`}
          </div>

          <div className="comic-hero-title" style={{ fontSize: 'clamp(2.4rem, 6vw, 4.2rem)', marginBottom: 16 }}>
            +{out.pointsAwarded} PTS PARA {winMeta.emoji} {winMeta.name}!
          </div>

          <div style={{ display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: 14, marginBottom: 24 }}>
            {winMembers.map((p) => (
              <div key={p.id} className="arena-fighter-stage" style={{ '--fighter-color': winMeta.kimonoHex } as React.CSSProperties}>
                <PixelAvatar
                  name={p.name}
                  avatarUrl={p.avatar_url}
                  characterId={p.character_id}
                  color={winMeta.kimonoHex}
                  size="lg"
                  crown
                  bounce
                />
                <div className="fighter-name-3d-overlay" style={{ fontSize: '2.1rem', marginTop: -32 }}>
                  {p.name}
                </div>
              </div>
            ))}
          </div>

          <button className="arcade-btn arcade-btn-gold arcade-btn-lg" onClick={onNext}>
            <span className="font-comic" style={{ fontSize: '1.85rem' }}>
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
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <TeamScoreBanner teamScores={state.teamScores} centerLabel="FINAL" />

      <div className="pixel-panel pixel-panel-gold anime-speedlines anim-pop" style={{ textAlign: 'center', padding: '32px 20px' }}>
        <div className="comic-stamp" style={{ background: '#ffcc33', color: '#04070f', fontSize: '1.3rem', marginBottom: 10, textShadow: 'none' }}>
          🏆 {tie ? '¡EMPATE ÉPICO! (+200 PTS A TODOS)' : '¡CAMPEONES DE LA SUBASTA! (+300 PTS CADA UNO)'}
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
