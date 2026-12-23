import React from 'react';
import { Player, Submission, TorneoState } from '../../types/game';
import { PixelAvatar } from '../../components/PixelAvatar';
import { CountdownBar, ScoreboardView } from '../../components/ArcadeUI';

interface TorneoTvProps {
  state: TorneoState;
  players: Player[];
  submissions: Submission[];
  totalSeconds: number;
  onNext: () => void;
}

const OPTION_STYLES = [
  { letter: 'A', color: '#ff2a55', bg: 'rgba(255, 42, 85, 0.22)' },
  { letter: 'B', color: '#00b4ff', bg: 'rgba(0, 180, 255, 0.22)' },
  { letter: 'C', color: '#ffcc33', bg: 'rgba(255, 204, 51, 0.22)' },
  { letter: 'D', color: '#b54cff', bg: 'rgba(181, 76, 255, 0.22)' },
];

const VARIANT_LABEL: Record<TorneoState['variant'], string> = {
  familiar: 'MODO FAMILIAR',
  cultura: 'MODO CULTURA GENERAL',
  mix: 'MODO MIX (FAMILIAR + CULTURA)',
};

export const TorneoTv: React.FC<TorneoTvProps> = ({
  state,
  players,
  submissions,
  totalSeconds,
  onNext,
}) => {
  const submittedIds = new Set(submissions.map((s) => s.player_id));
  const isTrivia = state.roundKind === 'trivia' && Boolean(state.trivia);

  if (state.phase === 'intro') {
    return (
      <div
        className={`pixel-panel anime-speedlines anim-pop ${isTrivia ? 'pixel-panel-gold' : 'pixel-panel-cyan'}`}
        style={{ textAlign: 'center', padding: '44px 28px', margin: 'auto 0' }}
      >
        <div
          className="comic-stamp"
          style={{
            background: isTrivia ? '#ffcc33' : '#00d9ff',
            color: '#04070f',
            fontSize: '1.2rem',
            marginBottom: 14,
            textShadow: 'none',
          }}
        >
          {isTrivia ? '🧠' : '🗳️'} {VARIANT_LABEL[state.variant]} · RONDA {state.round}/{state.totalRounds}
        </div>
        <div
          className="comic-hero-title"
          style={{ fontSize: 'clamp(2.8rem, 7vw, 4.8rem)', marginBottom: 18 }}
        >
          {isTrivia ? 'DESAFÍO CULTURA GENERAL' : 'VOTACIÓN FAMILIAR'}
        </div>
        <p
          className="font-body"
          style={{
            fontSize: '1.22rem',
            maxWidth: 760,
            margin: '0 auto 28px',
            color: '#fff',
            fontWeight: 700,
          }}
        >
          {isTrivia ? (
            <>
              Pregunta de <strong style={{ color: 'var(--gold)' }}>{state.trivia?.category.toUpperCase()}</strong> con 4 opciones.{' '}
              <strong style={{ color: 'var(--green)' }}>+200 pts por acertar</strong> (¡y hasta +50 extra si respondes el primero!).
            </>
          ) : (
            <>
              Todos votáis desde vuestro móvil al familiar que mejor encaje con la pregunta.{' '}
              <strong style={{ color: 'var(--gold)' }}>Gana quien más votos acumule (+100 pts por voto)</strong>.
            </>
          )}
        </p>
        <button
          className={`arcade-btn ${isTrivia ? 'arcade-btn-gold' : 'arcade-btn-cyan'} arcade-btn-lg`}
          onClick={onNext}
        >
          <span className="font-comic" style={{ fontSize: '1.9rem' }}>
            ⚡ LANZAR PREGUNTA ▶
          </span>
        </button>
      </div>
    );
  }

  // ==============================================================
  // FASE PLAY: CULTURA GENERAL (4 OPCIONES)
  // ==============================================================
  if (state.phase === 'play' && isTrivia && state.trivia) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        <div className="pixel-panel pixel-panel-gold anime-speedlines anim-pop">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 12 }}>
            <span className="comic-stamp" style={{ background: '#ffcc33', color: '#04070f', fontSize: '1.15rem', textShadow: 'none' }}>
              🧠 {state.trivia.category.toUpperCase()} · RONDA {state.round}/{state.totalRounds}
            </span>
            <span className="pixel-badge" style={{ color: 'var(--green)', fontSize: '0.95rem' }}>
              ⚡ {submittedIds.size} / {players.length} RESPUESTAS
            </span>
          </div>

          <div
            className="comic-bubble"
            style={{ fontSize: 'clamp(1.3rem, 2.8vw, 1.8rem)', textAlign: 'center', marginBottom: 16 }}
          >
            {state.trivia.question}
          </div>

          <CountdownBar endsAt={state.phaseEndsAt} totalSeconds={totalSeconds} playTicks onExpire={onNext} />
        </div>

        {/* 4 Opciones estilo concurso anime */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: 16 }}>
          {state.trivia.options.map((opt, idx) => {
            const st = OPTION_STYLES[idx];
            return (
              <div
                key={idx}
                className="pixel-panel anim-pop"
                style={{
                  borderColor: st.color,
                  borderWidth: 3,
                  background: `linear-gradient(145deg, ${st.bg}, rgba(6, 13, 28, 0.96))`,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 16,
                  padding: '20px 22px',
                }}
              >
                <div
                  className="font-comic"
                  style={{
                    width: 54,
                    height: 54,
                    borderRadius: 10,
                    background: st.color,
                    color: idx === 2 ? '#04070f' : '#ffffff',
                    border: '3px solid #04070f',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '2.1rem',
                    flexShrink: 0,
                    boxShadow: '4px 4px 0 #04070f',
                  }}
                >
                  {st.letter}
                </div>
                <div className="font-body" style={{ fontSize: '1.35rem', fontWeight: 800, color: '#fff' }}>
                  {opt}
                </div>
              </div>
            );
          })}
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button className="arcade-btn arcade-btn-gold arcade-btn-lg" onClick={onNext}>
            <span className="font-comic" style={{ fontSize: '1.75rem' }}>
              REVELAR RESPUESTA CORRECTA ⏭
            </span>
          </button>
        </div>
      </div>
    );
  }

  // ==============================================================
  // FASE PLAY: VOTACIÓN FAMILIAR
  // ==============================================================
  if (state.phase === 'play') {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        <div className="pixel-panel pixel-panel-cyan anime-speedlines anim-pop">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 12 }}>
            <div className="comic-stamp" style={{ background: '#00d9ff', color: '#04070f', fontSize: '1.15rem', textShadow: 'none' }}>
              🗳️ VOTACIÓN FAMILIAR · RONDA {state.round}/{state.totalRounds}
            </div>
            <div className="pixel-badge" style={{ color: 'var(--green)', fontSize: '0.95rem' }}>
              ⚡ {submittedIds.size} / {players.length} VOTOS
            </div>
          </div>

          <div
            className="comic-bubble"
            style={{ fontSize: 'clamp(1.35rem, 3vw, 1.9rem)', textAlign: 'center', marginBottom: 16 }}
          >
            “{state.prompt}”
          </div>

          <CountdownBar endsAt={state.phaseEndsAt} totalSeconds={totalSeconds} playTicks onExpire={onNext} />
        </div>

        <div className="organic-stage-grid">
          {players.map((p) => {
            const done = submittedIds.has(p.id);
            return (
              <div
                key={p.id}
                className="organic-fighter"
                style={{ '--fighter-color': p.color } as React.CSSProperties}
              >
                <PixelAvatar
                  name={p.name}
                  avatarUrl={p.avatar_url}
                  characterId={p.character_id}
                  color={p.color}
                  size={players.length <= 5 ? 'hero' : players.length <= 8 ? 'xl' : 'lg'}
                  variant="hero"
                  readyBadge={done}
                  bounce={done}
                />
                <div
                  className="fighter-name-3d-overlay"
                  style={{ fontSize: players.length <= 5 ? '3.1rem' : '2.4rem', marginTop: -44 }}
                >
                  {p.name}
                </div>
              </div>
            );
          })}
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button className="arcade-btn arcade-btn-gold arcade-btn-lg" onClick={onNext}>
            <span className="font-comic" style={{ fontSize: '1.75rem' }}>
              REVELAR MÁS VOTADO 👑
            </span>
          </button>
        </div>
      </div>
    );
  }

  // ==============================================================
  // FASE REVEAL: CULTURA GENERAL
  // ==============================================================
  if (state.phase === 'reveal' && state.reveal?.kind === 'trivia' && state.trivia) {
    const rev = state.reveal;
    const correctIdx = state.trivia.correctIndex;
    const winners = rev.correctPlayerIds
      .map((id) => players.find((p) => p.id === id))
      .filter(Boolean) as Player[];

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        <div className="pixel-panel pixel-panel-green anime-speedlines anim-pop" style={{ textAlign: 'center', padding: '24px 20px' }}>
          <div className="comic-stamp" style={{ background: '#00e694', color: '#032117', fontSize: '1.2rem', marginBottom: 10, textShadow: 'none' }}>
            ✅ RESPUESTA CORRECTA ({OPTION_STYLES[correctIdx].letter})
          </div>
          <div className="comic-hero-title" style={{ fontSize: 'clamp(2.2rem, 5vw, 3.8rem)', marginBottom: 14 }}>
            {state.trivia.options[correctIdx]}
          </div>

          <div className="comic-bubble" style={{ maxWidth: 820, margin: '0 auto 18px', fontSize: '1.12rem', borderColor: '#00e694' }}>
            💡 <strong>Dato curioso:</strong> {state.trivia.funFact}
          </div>

          {/* Desglose de las 4 opciones */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 10, maxWidth: 960, margin: '0 auto' }}>
            {state.trivia.options.map((opt, idx) => {
              const isCorrect = idx === correctIdx;
              const count = rev.optionCounts[idx] || 0;
              return (
                <div
                  key={idx}
                  style={{
                    padding: '10px 14px',
                    borderRadius: 8,
                    background: isCorrect ? 'rgba(0, 230, 148, 0.25)' : 'rgba(6, 14, 29, 0.72)',
                    border: `2.5px solid ${isCorrect ? '#00f5a0' : 'rgba(120,190,255,0.22)'}`,
                    opacity: isCorrect ? 1 : 0.62,
                    textAlign: 'left',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 900, color: isCorrect ? '#52ffbe' : '#9ec0dd', fontSize: '0.85rem' }}>
                    <span>{OPTION_STYLES[idx].letter} {isCorrect ? '✓' : ''}</span>
                    <span>{count} {count === 1 ? 'pers.' : 'pers.'}</span>
                  </div>
                  <div style={{ fontSize: '0.96rem', fontWeight: 700, color: '#fff', marginTop: 4 }}>{opt}</div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Avatares de quienes acertaron */}
        <div className="pixel-panel">
          <div className="font-display" style={{ color: 'var(--gold)', fontSize: '0.95rem', marginBottom: 12 }}>
            {winners.length > 0
              ? `🧠 ACERTARON ESTA PREGUNTA (${winners.length}):`
              : '😅 ¡NADIE ACERTÓ ESTA PREGUNTA!'}
          </div>
          {winners.length > 0 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 18, justifyContent: 'center' }}>
              {winners.map((p, idx) => (
                <div
                  key={p.id}
                  className="arena-fighter-stage"
                  style={{ '--fighter-color': p.color } as React.CSSProperties}
                >
                  <PixelAvatar
                    name={p.name}
                    avatarUrl={p.avatar_url}
                    characterId={p.character_id}
                    color={p.color}
                    size="md"
                    crown={idx === 0}
                    bounce={idx === 0}
                  />
                  <div className="fighter-name-3d-overlay" style={{ fontSize: '1.9rem', marginTop: -26 }}>
                    {p.name}
                  </div>
                  <div className="fighter-pts-pill">
                    +{rev.scoreDeltas[p.id] || 0} PTS
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button className="arcade-btn arcade-btn-gold arcade-btn-lg" onClick={onNext}>
            <span className="font-comic" style={{ fontSize: '1.75rem' }}>
              VER RANKING ▶
            </span>
          </button>
        </div>
      </div>
    );
  }

  // ==============================================================
  // FASE REVEAL: VOTACIÓN FAMILIAR
  // ==============================================================
  if (state.phase === 'reveal' && state.reveal?.kind === 'familiar') {
    const counts = state.reveal.voteCounts;
    const maxV = Math.max(1, ...Object.values(counts));
    const sorted = [...players].sort((a, b) => (counts[b.id] || 0) - (counts[a.id] || 0));
    const winners = players.filter((p) => state.reveal?.kind === 'familiar' && state.reveal.winnerIds.includes(p.id));

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        <div
          className="pixel-panel pixel-panel-gold anime-speedlines anim-pop"
          style={{ textAlign: 'center', padding: '26px 20px' }}
        >
          <div
            className="comic-stamp"
            style={{
              background: '#ffcc33',
              color: '#04070f',
              fontSize: '1.2rem',
              marginBottom: 10,
              textShadow: 'none',
            }}
          >
            👑 {winners.length > 1 ? '¡EMPATE EN LO MÁS ALTO!' : '¡GANADOR DE LA CATEGORÍA!'}
          </div>
          <div className="font-display" style={{ fontSize: '1.45rem', color: '#fff', marginBottom: 18 }}>
            “{state.prompt}”
          </div>

          <div style={{ display: 'flex', justifyContent: 'center', gap: 32, flexWrap: 'wrap', marginBottom: 18 }}>
            {winners.map((w) => (
              <div
                key={w.id}
                style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', '--fighter-color': w.color } as React.CSSProperties}
              >
                <PixelAvatar
                  name={w.name}
                  avatarUrl={w.avatar_url}
                  characterId={w.character_id}
                  color={w.color}
                  size="hero"
                  variant="hero"
                  crown
                  bounce
                />
                <div className="fighter-name-3d-overlay" style={{ fontSize: '3.6rem', marginTop: -44 }}>
                  {w.name}
                </div>
                <div className="fighter-pts-pill" style={{ fontSize: '0.95rem', marginTop: 6 }}>
                  {counts[w.id] || 0} {counts[w.id] === 1 ? 'VOTO' : 'VOTOS'} · +{(counts[w.id] || 0) * 100} PTS
                </div>
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, maxWidth: 920, margin: '0 auto', textAlign: 'left' }}>
            {sorted.map((p) => {
              const v = counts[p.id] || 0;
              const isWinner = state.reveal?.kind === 'familiar' && state.reveal.winnerIds.includes(p.id);
              const pct = Math.round((v / maxV) * 100);
              return (
                <div
                  key={p.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 14,
                    padding: '8px 14px',
                    background: isWinner ? 'rgba(255, 204, 51, 0.2)' : 'rgba(6, 14, 29, 0.86)',
                    border: `2.5px solid ${isWinner ? 'var(--gold)' : 'rgba(120,190,255,0.3)'}`,
                    borderRadius: 10,
                  }}
                >
                  <PixelAvatar
                    name={p.name}
                    avatarUrl={p.avatar_url}
                    characterId={p.character_id}
                    color={p.color}
                    size="sm"
                    crown={isWinner}
                  />
                  <div className="font-comic" style={{ width: 140, fontSize: '1.65rem', color: isWinner ? 'var(--gold)' : '#fff' }}>
                    {p.name}
                  </div>
                  <div style={{ flex: 1, height: 24, background: '#040914', border: '2px solid rgba(155,220,255,0.35)', transform: 'skewX(-12deg)', overflow: 'hidden' }}>
                    <div
                      style={{
                        height: '100%',
                        width: `${pct}%`,
                        background: isWinner ? 'linear-gradient(90deg, #ff9900, #ffe66d)' : p.color,
                        transition: 'width 0.6s ease',
                      }}
                    />
                  </div>
                  <div className="font-comic" style={{ width: 100, textAlign: 'right', fontSize: '1.7rem', color: isWinner ? 'var(--gold)' : '#fff' }}>
                    {v} {v === 1 ? 'VOTO' : 'VOTOS'}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button className="arcade-btn arcade-btn-gold arcade-btn-lg" onClick={onNext}>
            <span className="font-comic" style={{ fontSize: '1.75rem' }}>
              VER RANKING ▶
            </span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <ScoreboardView
        players={players}
        deltas={state.reveal?.scoreDeltas}
        title={`${isTrivia ? '🧠' : '🗳️'} RANKING — RONDA ${state.round}/${state.totalRounds}`}
      />
      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <button className="arcade-btn arcade-btn-green arcade-btn-lg" onClick={onNext}>
          <span className="font-comic" style={{ fontSize: '1.75rem' }}>
            {state.round < state.totalRounds ? 'SIGUIENTE PREGUNTA ▶' : 'CONTINUAR ▶'}
          </span>
        </button>
      </div>
    </div>
  );
};
