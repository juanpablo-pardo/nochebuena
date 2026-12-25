import React, { useRef } from 'react';
import { Player, Submission, TorneoState } from '../../types/game';
import { PixelAvatar } from '../../components/PixelAvatar';
import { CountdownBar, ScoreboardView } from '../../components/ArcadeUI';
import { useAutoFitGrid } from '../../lib/useAutoFitGrid';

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
  const stageRef = useRef<HTMLDivElement | null>(null);
  const stageFit = useAutoFitGrid(stageRef, players.length, {
    extraHeight: 16,
    minSize: 74,
    maxSize: 300,
    gapX: 22,
    gapY: 14,
  });

  if (state.phase === 'intro') {
    return (
      <div
        className={`pixel-panel anime-speedlines anim-pop tv-intro-stage ${isTrivia ? 'pixel-panel-gold' : 'pixel-panel-cyan'}`}
      >
        <div
          className="comic-stamp"
          style={{
            background: isTrivia ? '#ffcc33' : '#00d9ff',
            color: '#04070f',
            fontSize: '1.4rem',
            marginBottom: 18,
            textShadow: 'none',
          }}
        >
          {isTrivia ? '🧠' : '🗳️'} {VARIANT_LABEL[state.variant]} · RONDA {state.round}/{state.totalRounds}
        </div>
        <div
          className="comic-hero-title"
          style={{ fontSize: 'clamp(3.6rem, 7.5vw, 6.2rem)', marginBottom: 22 }}
        >
          {isTrivia ? 'DESAFÍO CULTURA GENERAL' : 'VOTACIÓN FAMILIAR'}
        </div>
        <p
          className="font-body"
          style={{
            fontSize: 'clamp(1.3rem, 2vw, 1.85rem)',
            maxWidth: 960,
            margin: '0 auto 36px',
            color: '#fff',
            fontWeight: 700,
            lineHeight: 1.5,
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
          style={{ padding: '20px 40px' }}
          onClick={onNext}
        >
          <span className="font-comic" style={{ fontSize: '2.3rem' }}>
            ⚡ LANZAR PREGUNTA ▶
          </span>
        </button>
      </div>
    );
  }

  // ==============================================================
  // FASE PLAY: CULTURA GENERAL (4 OPCIONES GIGANTES 2x2 QUE SIEMPRE CABEN)
  // ==============================================================
  if (state.phase === 'play' && isTrivia && state.trivia) {
    return (
      <div className="tv-stage-fill">
        <div
          className="pixel-panel pixel-panel-gold anime-speedlines anim-pop"
          style={{ padding: 'clamp(10px, 1.6vh, 20px) clamp(14px, 2vw, 26px)', flexShrink: 0 }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 'clamp(6px, 1vh, 12px)' }}>
            <span className="comic-stamp" style={{ background: '#ffcc33', color: '#04070f', fontSize: 'clamp(0.95rem, 1.8vh, 1.25rem)', textShadow: 'none' }}>
              🧠 {state.trivia.category.toUpperCase()} · RONDA {state.round}/{state.totalRounds}
            </span>
            <span className="pixel-badge" style={{ color: 'var(--green)', fontSize: 'clamp(0.85rem, 1.6vh, 1.08rem)', padding: '5px 14px' }}>
              ⚡ {submittedIds.size} / {players.length} RESPUESTAS
            </span>
          </div>

          <div
            className="comic-bubble"
            style={{
              fontSize: 'clamp(1.25rem, 3vh, 2.5rem)',
              textAlign: 'center',
              marginBottom: 'clamp(8px, 1.2vh, 14px)',
              padding: 'clamp(10px, 1.8vh, 24px) clamp(16px, 2.5vw, 32px)',
              lineHeight: 1.2,
            }}
          >
            {state.trivia.question}
          </div>

          <CountdownBar endsAt={state.phaseEndsAt} totalSeconds={totalSeconds} playTicks onExpire={onNext} />
        </div>

        {/* 4 Opciones 2x2 estrictas: siempre visibles las 4 + botón inferior */}
        <div className="tv-trivia-grid">
          {state.trivia.options.map((opt, idx) => {
            const st = OPTION_STYLES[idx];
            return (
              <div
                key={idx}
                className="pixel-panel anim-pop"
                style={{
                  borderColor: st.color,
                  borderWidth: 4,
                  background: `linear-gradient(145deg, ${st.bg}, rgba(6, 13, 28, 0.96))`,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 'clamp(12px, 1.6vw, 22px)',
                  padding: 'clamp(10px, 1.8vh, 26px) clamp(14px, 2vw, 30px)',
                  minHeight: 0,
                  overflow: 'hidden',
                }}
              >
                <div
                  className="font-comic"
                  style={{
                    width: 'clamp(46px, 7vh, 80px)',
                    height: 'clamp(46px, 7vh, 80px)',
                    borderRadius: 12,
                    background: st.color,
                    color: idx === 2 ? '#04070f' : '#ffffff',
                    border: '3px solid #04070f',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 'clamp(1.8rem, 4vh, 3.2rem)',
                    flexShrink: 0,
                    boxShadow: '5px 5px 0 #04070f',
                  }}
                >
                  {st.letter}
                </div>
                <div
                  className="font-body"
                  style={{
                    fontSize: 'clamp(1.1rem, 2.5vh, 2.15rem)',
                    fontWeight: 900,
                    color: '#fff',
                    lineHeight: 1.18,
                  }}
                >
                  {opt}
                </div>
              </div>
            );
          })}
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', flexShrink: 0 }}>
          <button className="arcade-btn arcade-btn-gold" style={{ padding: '10px 22px' }} onClick={onNext}>
            <span className="font-comic" style={{ fontSize: 'clamp(1.3rem, 2.4vh, 1.75rem)' }}>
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
      <div className="tv-stage-fill">
        <div
          className="pixel-panel pixel-panel-cyan anime-speedlines anim-pop"
          style={{ padding: 'clamp(8px, 1.4vh, 16px) clamp(14px, 2vw, 24px)', flexShrink: 0 }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 'clamp(6px, 1vh, 10px)' }}>
            <div className="comic-stamp" style={{ background: '#00d9ff', color: '#04070f', fontSize: 'clamp(0.9rem, 1.7vh, 1.2rem)', textShadow: 'none' }}>
              🗳️ VOTACIÓN FAMILIAR · RONDA {state.round}/{state.totalRounds}
            </div>
            <div className="pixel-badge" style={{ color: 'var(--green)', fontSize: 'clamp(0.82rem, 1.5vh, 1rem)', padding: '4px 12px' }}>
              ⚡ {submittedIds.size} / {players.length} VOTOS
            </div>
          </div>

          <div
            className="comic-bubble"
            style={{
              fontSize: 'clamp(1.2rem, 2.6vh, 2.3rem)',
              textAlign: 'center',
              marginBottom: 'clamp(6px, 1vh, 12px)',
              padding: 'clamp(8px, 1.4vh, 16px) 22px',
              lineHeight: 1.2,
            }}
          >
            “{state.prompt}”
          </div>

          <CountdownBar endsAt={state.phaseEndsAt} totalSeconds={totalSeconds} playTicks onExpire={onNext} />
        </div>

        <div
          ref={stageRef}
          style={{ flex: 1, minHeight: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}
        >
          <div
            className="organic-stage-grid"
            style={{ width: '100%', maxWidth: stageFit.rowMaxWidth, gap: `${stageFit.gapY}px ${stageFit.gapX}px`, padding: 0, overflow: 'visible' }}
          >
            {players.map((p) => {
              const done = submittedIds.has(p.id);
              return (
                <div
                  key={p.id}
                  className="organic-fighter"
                  style={{ width: stageFit.cellWidth, flexShrink: 0, '--fighter-color': p.color } as React.CSSProperties}
                >
                  <PixelAvatar
                    name={p.name}
                    avatarUrl={p.avatar_url}
                    characterId={p.character_id}
                    color={p.color}
                    pixelSize={stageFit.avatarSize}
                    variant="hero"
                    readyBadge={done}
                    bounce={done}
                  />
                  <div
                    className="fighter-name-3d-overlay"
                    style={{ fontSize: stageFit.nameFontSize, marginTop: stageFit.nameMarginTop }}
                  >
                    {p.name}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button className="arcade-btn arcade-btn-gold arcade-btn-lg" onClick={onNext}>
            <span className="font-comic" style={{ fontSize: '1.9rem' }}>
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
      <div className="tv-stage-fill">
        <div className="pixel-panel pixel-panel-green anime-speedlines anim-pop" style={{ textAlign: 'center', padding: '28px 32px' }}>
          <div className="comic-stamp" style={{ background: '#00e694', color: '#032117', fontSize: '1.35rem', marginBottom: 12, textShadow: 'none' }}>
            ✅ RESPUESTA CORRECTA ({OPTION_STYLES[correctIdx].letter})
          </div>
          <div className="comic-hero-title" style={{ fontSize: 'clamp(2.8rem, 5.5vw, 4.8rem)', marginBottom: 16 }}>
            {state.trivia.options[correctIdx]}
          </div>

          <div
            className="comic-bubble"
            style={{
              maxWidth: 1200,
              margin: '0 auto 22px',
              fontSize: 'clamp(1.2rem, 1.9vw, 1.65rem)',
              borderColor: '#00e694',
              padding: '16px 24px',
            }}
          >
            💡 <strong>Dato curioso:</strong> {state.trivia.funFact}
          </div>

          {/* Desglose de las 4 opciones en cuadrícula amplia 2x2 */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 14 }}>
            {state.trivia.options.map((opt, idx) => {
              const isCorrect = idx === correctIdx;
              const count = rev.optionCounts[idx] || 0;
              return (
                <div
                  key={idx}
                  style={{
                    padding: '16px 22px',
                    borderRadius: 10,
                    background: isCorrect ? 'rgba(0, 230, 148, 0.28)' : 'rgba(6, 14, 29, 0.72)',
                    border: `3px solid ${isCorrect ? '#00f5a0' : 'rgba(120,190,255,0.22)'}`,
                    opacity: isCorrect ? 1 : 0.62,
                    textAlign: 'left',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 14,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 14, minWidth: 0 }}>
                    <span className="font-comic" style={{ fontSize: '2rem', color: isCorrect ? '#52ffbe' : OPTION_STYLES[idx].color }}>
                      {OPTION_STYLES[idx].letter} {isCorrect ? '✓' : ''}
                    </span>
                    <span style={{ fontSize: 'clamp(1.15rem, 1.8vw, 1.6rem)', fontWeight: 800, color: '#fff' }}>
                      {opt}
                    </span>
                  </div>
                  <span className="pixel-badge" style={{ color: isCorrect ? '#52ffbe' : '#9ec0dd', fontSize: '0.95rem', flexShrink: 0 }}>
                    {count} {count === 1 ? 'voto' : 'votos'}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Avatares orgánicos de quienes acertaron ocupando el resto de la pantalla */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
          <div className="font-display" style={{ color: 'var(--gold)', fontSize: '1.25rem' }}>
            {winners.length > 0
              ? `🧠 ACERTARON ESTA PREGUNTA (${winners.length}):`
              : '😅 ¡NADIE ACERTÓ ESTA PREGUNTA!'}
          </div>
          {winners.length > 0 && (
            <div className="organic-stage-grid" style={{ padding: '10px 8px' }}>
              {winners.map((p, idx) => (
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
                    size={winners.length <= 5 ? 'xl' : 'lg'}
                    variant="hero"
                    crown={idx === 0}
                    bounce={idx === 0}
                  />
                  <div className="fighter-name-3d-overlay" style={{ fontSize: '2.5rem', marginTop: -36 }}>
                    {p.name}
                  </div>
                  <div className="fighter-pts-pill" style={{ fontSize: '0.95rem' }}>
                    +{rev.scoreDeltas[p.id] || 0} PTS
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button className="arcade-btn arcade-btn-gold arcade-btn-lg" onClick={onNext}>
            <span className="font-comic" style={{ fontSize: '1.9rem' }}>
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
      <div className="tv-stage-fill">
        <div
          className="pixel-panel pixel-panel-gold anime-speedlines anim-pop"
          style={{ textAlign: 'center', padding: '28px 32px', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}
        >
          <div>
            <div
              className="comic-stamp"
              style={{
                background: '#ffcc33',
                color: '#04070f',
                fontSize: '1.35rem',
                marginBottom: 12,
                textShadow: 'none',
              }}
            >
              👑 {winners.length > 1 ? '¡EMPATE EN LO MÁS ALTO!' : '¡GANADOR DE LA CATEGORÍA!'}
            </div>
            <div className="font-display" style={{ fontSize: 'clamp(1.5rem, 2.4vw, 2.3rem)', color: '#fff', marginBottom: 20 }}>
              “{state.prompt}”
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'center', gap: 40, flexWrap: 'wrap', marginBottom: 22 }}>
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
                <div className="fighter-name-3d-overlay" style={{ fontSize: '3.9rem', marginTop: -44 }}>
                  {w.name}
                </div>
                <div className="fighter-pts-pill" style={{ fontSize: '1.1rem', marginTop: 6, padding: '4px 16px' }}>
                  {counts[w.id] || 0} {counts[w.id] === 1 ? 'VOTO' : 'VOTOS'} · +{(counts[w.id] || 0) * 100} PTS
                </div>
              </div>
            ))}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: sorted.length > 6 ? 'repeat(2, minmax(0, 1fr))' : '1fr', gap: 'clamp(6px, 0.9vh, 10px)', width: '100%', textAlign: 'left', flexShrink: 0 }}>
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
                    gap: 12,
                    padding: 'clamp(4px, 0.7vh, 8px) 14px',
                    background: isWinner ? 'rgba(255, 204, 51, 0.2)' : 'rgba(6, 14, 29, 0.86)',
                    border: `2px solid ${isWinner ? 'var(--gold)' : 'rgba(120,190,255,0.3)'}`,
                    borderRadius: 10,
                  }}
                >
                  <PixelAvatar
                    name={p.name}
                    avatarUrl={p.avatar_url}
                    characterId={p.character_id}
                    color={p.color}
                    size="xs"
                    crown={isWinner}
                  />
                  <div className="font-comic" style={{ width: sorted.length > 6 ? 110 : 150, fontSize: 'clamp(1.1rem, 2.2vh, 1.6rem)', color: isWinner ? 'var(--gold)' : '#fff', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {p.name}
                  </div>
                  <div style={{ flex: 1, height: 'clamp(14px, 2vh, 22px)', background: '#040914', border: '2px solid rgba(155,220,255,0.35)', transform: 'skewX(-12deg)', overflow: 'hidden' }}>
                    <div
                      style={{
                        height: '100%',
                        width: `${pct}%`,
                        background: isWinner ? 'linear-gradient(90deg, #ff9900, #ffe66d)' : p.color,
                        transition: 'width 0.6s ease',
                      }}
                    />
                  </div>
                  <div className="font-comic" style={{ width: sorted.length > 6 ? 78 : 110, textAlign: 'right', fontSize: 'clamp(1.15rem, 2.2vh, 1.7rem)', color: isWinner ? 'var(--gold)' : '#fff', flexShrink: 0 }}>
                    {v} {v === 1 ? 'VOTO' : 'VOTOS'}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button className="arcade-btn arcade-btn-gold arcade-btn-lg" onClick={onNext}>
            <span className="font-comic" style={{ fontSize: '1.9rem' }}>
              VER RANKING ▶
            </span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="tv-stage-fill">
      <ScoreboardView
        players={players}
        deltas={state.reveal?.scoreDeltas}
        title={`${isTrivia ? '🧠' : '🗳️'} RANKING — RONDA ${state.round}/${state.totalRounds}`}
      />
      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <button className="arcade-btn arcade-btn-green arcade-btn-lg" onClick={onNext}>
          <span className="font-comic" style={{ fontSize: '1.9rem' }}>
            {state.round < state.totalRounds ? 'SIGUIENTE PREGUNTA ▶' : 'CONTINUAR ▶'}
          </span>
        </button>
      </div>
    </div>
  );
};
