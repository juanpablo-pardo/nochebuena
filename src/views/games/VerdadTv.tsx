import React, { useRef } from 'react';
import { Player, Submission, VerdadState } from '../../types/game';
import { PixelAvatar } from '../../components/PixelAvatar';
import { CountdownBar, ScoreboardView } from '../../components/ArcadeUI';
import { useAutoFitGrid } from '../../lib/useAutoFitGrid';

interface VerdadTvProps {
  state: VerdadState;
  players: Player[];
  submissions: Submission[];
  totalSeconds: number;
  onNext: () => void;
}

export const VerdadTv: React.FC<VerdadTvProps> = ({
  state,
  players,
  submissions,
  totalSeconds,
  onNext,
}) => {
  const playerById = (id: string) => players.find((p) => p.id === id);
  const protagonist = playerById(state.protagonistId);
  const submittedIds = new Set(submissions.map((s) => s.player_id));
  const stageRef = useRef<HTMLDivElement | null>(null);
  const stageFit = useAutoFitGrid(stageRef, players.length, {
    extraHeight: 46,
    minSize: 56,
    maxSize: 290,
    gapX: 20,
    gapY: 8,
  });

  if (state.phase === 'intro') {
    return (
      <div
        className="pixel-panel pixel-panel-gold anime-speedlines anim-pop tv-intro-stage"
        style={{ gap: 'clamp(10px, 1.8vh, 22px)', padding: 'clamp(14px, 2.2vh, 32px) clamp(20px, 3vw, 48px)' }}
      >
        <div className="comic-stamp" style={{ background: '#b54cff', color: '#fff', fontSize: 'clamp(1rem, 2vh, 1.4rem)' }}>
          🎭 ¿VERDAD O TROLA? · RONDA {state.round}/{state.totalRounds}
        </div>
        <div className="comic-hero-title" style={{ fontSize: 'clamp(2.6rem, 6.5vh, 5rem)', lineHeight: 1.02 }}>
          PROTAGONISTA EN ESCENA
        </div>

        {protagonist && (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', '--fighter-color': protagonist.color } as React.CSSProperties}>
            <PixelAvatar
              name={protagonist.name}
              avatarUrl={protagonist.avatar_url}
              characterId={protagonist.character_id}
              color={protagonist.color}
              size="hero"
              variant="hero"
              crown
              bounce
            />
            <div className="fighter-name-3d-overlay" style={{ fontSize: 'clamp(2.4rem, 5.2vh, 4rem)', marginTop: 'clamp(-42px, -4.5vh, -26px)' }}>
              {protagonist.name}
            </div>
          </div>
        )}

        <div
          className="comic-bubble"
          style={{
            maxWidth: 1180,
            width: '100%',
            margin: '0 auto',
            fontSize: 'clamp(1.45rem, 3.2vh, 2.7rem)',
            padding: 'clamp(14px, 2.2vh, 26px) clamp(20px, 3vw, 38px)',
            lineHeight: 1.2,
          }}
        >
          “{state.promptText}”
        </div>

        <p style={{ color: 'var(--text-muted)', fontSize: 'clamp(0.95rem, 1.85vh, 1.35rem)', fontWeight: 700, margin: 0 }}>
          <strong style={{ color: 'var(--gold)' }}>{protagonist?.name}</strong> escribe su{' '}
          <strong style={{ color: 'var(--green)' }}>VERDAD</strong>. El resto inventáis una{' '}
          <strong style={{ color: 'var(--cyan)' }}>TROLA CREÍBLE (o épica)</strong>.
        </p>

        <button className="arcade-btn arcade-btn-purple" style={{ padding: 'clamp(12px, 1.8vh, 20px) clamp(28px, 3vw, 44px)' }} onClick={onNext}>
          <span className="font-comic" style={{ fontSize: 'clamp(1.55rem, 3.2vh, 2.3rem)' }}>
            ✍️ ¡A ESCRIBIR EN LOS MÓVILES!
          </span>
        </button>
      </div>
    );
  }

  if (state.phase === 'write') {
    return (
      <div className="tv-stage-fill">
        <div
          className="pixel-panel pixel-panel-cyan"
          style={{ padding: 'clamp(8px, 1.4vh, 16px) clamp(14px, 2vw, 24px)', flexShrink: 0 }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 'clamp(6px, 1vh, 10px)' }}>
            <span className="comic-stamp" style={{ background: '#ffcc33', color: '#04070f', fontSize: 'clamp(0.9rem, 1.7vh, 1.2rem)', textShadow: 'none' }}>
              ⭐ PROTAGONISTA: {protagonist?.name}
            </span>
            <span className="pixel-badge" style={{ color: 'var(--green)', fontSize: 'clamp(0.82rem, 1.5vh, 1rem)', padding: '4px 12px' }}>
              ⚡ {submittedIds.size} / {players.length} ENVIADAS
            </span>
          </div>
          <div
            className="comic-bubble"
            style={{
              fontSize: 'clamp(1.15rem, 2.5vh, 2.2rem)',
              textAlign: 'center',
              marginBottom: 'clamp(6px, 1vh, 12px)',
              padding: 'clamp(8px, 1.3vh, 16px) 22px',
              lineHeight: 1.2,
            }}
          >
            “{state.promptText}”
          </div>
          <CountdownBar endsAt={state.phaseEndsAt} totalSeconds={totalSeconds} playTicks onExpire={onNext} />
        </div>

        {/* Escenario orgánico abierto al tamaño MÁXIMO */}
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
              const isProta = p.id === state.protagonistId;
              return (
                <div
                  key={p.id}
                  className="organic-fighter"
                  style={{ width: stageFit.cellWidth, flexShrink: 0, '--fighter-color': isProta ? '#ffcc33' : p.color, opacity: done ? 1 : 0.78 } as React.CSSProperties}
                >
                  <PixelAvatar
                    name={p.name}
                    avatarUrl={p.avatar_url}
                    characterId={p.character_id}
                    color={p.color}
                    pixelSize={stageFit.avatarSize}
                    variant="hero"
                    crown={isProta}
                    readyBadge={done}
                    bounce={done || isProta}
                  />
                  <div
                    className="fighter-name-3d-overlay"
                    style={{ fontSize: stageFit.nameFontSize, marginTop: stageFit.nameMarginTop }}
                  >
                    {p.name}
                  </div>
                  <div className="fighter-pts-pill" style={{ color: done ? 'var(--green)' : 'var(--cyan)', fontSize: '0.84rem' }}>
                    {done ? '⚡ ¡LISTO!' : isProta ? '⭐ VERDAD...' : '😈 TROLA...'}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', flexShrink: 0 }}>
          <button className="arcade-btn arcade-btn-gold" style={{ padding: '10px 22px' }} onClick={onNext}>
            <span className="font-comic" style={{ fontSize: 'clamp(1.3rem, 2.4vh, 1.75rem)' }}>
              MOSTRAR RESPUESTAS ⏭
            </span>
          </button>
        </div>
      </div>
    );
  }

  if (state.phase === 'vote') {
    const votersTotal = Math.max(1, players.length - 1);
    const votesCount = submissions.filter((s) => s.player_id !== state.protagonistId).length;
    const options = state.options || [];
    const cols = options.length <= 4 ? 2 : options.length <= 9 ? 3 : 4;
    const rows = Math.max(1, Math.ceil(options.length / cols));
    const dense = rows >= 3;

    return (
      <div className="tv-stage-fill">
        <div
          className="pixel-panel pixel-panel-gold"
          style={{ padding: 'clamp(8px, 1.4vh, 16px) clamp(14px, 2vw, 24px)', flexShrink: 0 }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 'clamp(4px, 0.8vh, 10px)' }}>
            <span className="comic-stamp" style={{ background: '#ffcc33', color: '#04070f', fontSize: 'clamp(0.9rem, 1.7vh, 1.25rem)', textShadow: 'none' }}>
              🔍 ¿CUÁL ES LA VERDAD DE {protagonist?.name}?
            </span>
            <span className="pixel-badge" style={{ color: 'var(--green)', fontSize: 'clamp(0.82rem, 1.5vh, 1rem)', padding: '4px 12px' }}>
              ⚡ {votesCount} / {votersTotal} VOTOS
            </span>
          </div>
          <div className="font-display" style={{ fontSize: 'clamp(1.1rem, 2.3vh, 2rem)', color: '#fff', marginBottom: 'clamp(6px, 1vh, 10px)', lineHeight: 1.2 }}>
            “{state.promptText}”
          </div>
          <CountdownBar endsAt={state.phaseEndsAt} totalSeconds={totalSeconds} playTicks onExpire={onNext} />
        </div>

        {/* Bocadillos de Cómic adaptativos al número de respuestas */}
        <div
          className="tv-options-grid"
          style={{
            gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
            gridTemplateRows: `repeat(${rows}, minmax(0, 1fr))`,
            gap: 'clamp(8px, 1.3vh, 16px)',
            overflow: 'hidden',
          }}
        >
          {options.map((opt, idx) => (
            <div
              key={opt.id}
              className="comic-bubble anim-pop"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: dense ? 12 : 18,
                padding: dense
                  ? 'clamp(8px, 1.2vh, 14px) clamp(12px, 1.6vw, 20px)'
                  : 'clamp(12px, 1.8vh, 24px) clamp(16px, 2vw, 28px)',
                minHeight: 0,
                height: '100%',
                overflow: 'hidden',
              }}
            >
              <div
                className="font-comic"
                style={{
                  width: dense ? 'clamp(36px, 4.5vh, 54px)' : 'clamp(46px, 6vh, 72px)',
                  height: dense ? 'clamp(36px, 4.5vh, 54px)' : 'clamp(46px, 6vh, 72px)',
                  borderRadius: 10,
                  background: 'linear-gradient(135deg, #00d9ff, #3a86ff)',
                  color: '#fff',
                  border: '3px solid #04070f',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  fontSize: dense ? 'clamp(1.4rem, 2.5vh, 2.1rem)' : 'clamp(1.8rem, 3.4vh, 2.8rem)',
                  textShadow: '2px 2px 0 #04070f',
                  boxShadow: '4px 4px 0 #04070f',
                }}
              >
                {String.fromCharCode(65 + idx)}
              </div>
              <div
                style={{
                  fontSize: dense ? 'clamp(1.25rem, 2.6vh, 2rem)' : 'clamp(1.65rem, 3.8vh, 2.95rem)',
                  fontWeight: 900,
                  color: '#091021',
                  lineHeight: 1.15,
                  overflow: 'hidden',
                }}
              >
                “{opt.text}”
              </div>
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, flexShrink: 0 }}>
          <div style={{ color: 'var(--cyan)', fontSize: 'clamp(0.82rem, 1.5vh, 1.05rem)', fontWeight: 800 }}>
            📱 Votad la VERDAD en vuestro móvil (¡y dad un 😂 JAJA a la trola más graciosa!).
          </div>
          <button className="arcade-btn arcade-btn-purple" style={{ padding: '10px 22px' }} onClick={onNext}>
            <span className="font-comic" style={{ fontSize: 'clamp(1.25rem, 2.4vh, 1.75rem)' }}>
              REVELAR LA VERDAD 🎭
            </span>
          </button>
        </div>
      </div>
    );
  }

  if (state.phase === 'reveal' && state.reveal) {
    const { options, truthVotesByPlayer, laughVotesByPlayer } = state.reveal;
    const cols = options.length <= 4 ? 2 : options.length <= 9 ? 3 : 4;
    const rows = Math.max(1, Math.ceil(options.length / cols));
    const dense = rows >= 3;
    const authorAvatarPx = dense ? 34 : 46;

    return (
      <div className="tv-stage-fill">
        <div
          className="pixel-panel pixel-panel-green anime-speedlines anim-pop"
          style={{ textAlign: 'center', padding: 'clamp(8px, 1.3vh, 16px) clamp(14px, 2vw, 24px)', flexShrink: 0 }}
        >
          <div className="comic-hero-title" style={{ fontSize: 'clamp(1.7rem, 4.2vh, 3.2rem)', marginBottom: 4 }}>
            🎭 ¡LA VERDAD DE {protagonist?.name} AL DESCUBIERTO!
          </div>
          <div style={{ color: '#fff', fontSize: 'clamp(0.92rem, 1.85vh, 1.35rem)', fontWeight: 700, lineHeight: 1.2 }}>
            “{state.promptText}”
          </div>
        </div>

        <div
          className="tv-options-grid"
          style={{
            gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
            gridTemplateRows: `repeat(${rows}, minmax(0, 1fr))`,
            gap: 'clamp(8px, 1.2vh, 14px)',
            overflow: 'hidden',
          }}
        >
          {options.map((opt) => {
            const voters = Object.entries(truthVotesByPlayer)
              .filter(([, chosen]) => chosen === opt.id)
              .map(([pid]) => playerById(pid))
              .filter(Boolean) as Player[];
            const laughs = Object.values(laughVotesByPlayer).filter((id) => id === opt.id).length;
            const authors = opt.authorIds.map((id) => playerById(id)).filter(Boolean) as Player[];

            return (
              <div
                key={opt.id}
                className={`pixel-panel anim-pop ${opt.isTruth ? 'pixel-panel-green' : 'pixel-panel-red'}`}
                style={{
                  padding: dense
                    ? 'clamp(8px, 1.1vh, 12px) clamp(10px, 1.3vw, 16px)'
                    : 'clamp(10px, 1.5vh, 18px) clamp(14px, 1.8vw, 22px)',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: dense ? 6 : 8,
                  minHeight: 0,
                  height: '100%',
                  overflow: 'hidden',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6, flexShrink: 0 }}>
                  <span
                    className="comic-stamp"
                    style={{
                      background: opt.isTruth ? '#00e694' : '#ff2a55',
                      color: opt.isTruth ? '#032117' : '#fff',
                      fontSize: dense ? 'clamp(0.78rem, 1.4vh, 1rem)' : 'clamp(0.9rem, 1.7vh, 1.2rem)',
                      padding: '2px 10px',
                      textShadow: opt.isTruth ? 'none' : undefined,
                    }}
                  >
                    {opt.isTruth ? '✅ ¡VERDAD REAL!' : '😈 ¡TROLA!'}
                  </span>
                  {laughs > 0 && (
                    <span
                      className="comic-stamp"
                      style={{
                        background: '#ffcc33',
                        color: '#04070f',
                        fontSize: dense ? 'clamp(0.75rem, 1.3vh, 0.95rem)' : 'clamp(0.85rem, 1.6vh, 1.15rem)',
                        padding: '2px 10px',
                        textShadow: 'none',
                      }}
                    >
                      😂 ×{laughs}
                    </span>
                  )}
                </div>

                <div
                  className="comic-bubble"
                  style={{
                    fontSize: dense ? 'clamp(1.2rem, 2.5vh, 1.95rem)' : 'clamp(1.6rem, 3.7vh, 2.85rem)',
                    padding: dense ? 'clamp(6px, 1vh, 10px) 14px' : 'clamp(10px, 1.5vh, 16px) 20px',
                    lineHeight: 1.15,
                    flex: 1,
                    minHeight: 0,
                    display: 'flex',
                    alignItems: 'center',
                    overflow: 'hidden',
                  }}
                >
                  “{opt.text}”
                </div>

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: 6,
                    flexShrink: 0,
                    minHeight: authorAvatarPx,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
                    {authors[0] && (
                      <PixelAvatar
                        name={authors[0].name}
                        avatarUrl={authors[0].avatar_url}
                        characterId={authors[0].character_id}
                        color={authors[0].color}
                        pixelSize={authorAvatarPx}
                        variant="slant"
                      />
                    )}
                    <div style={{ fontSize: dense ? 'clamp(0.8rem, 1.45vh, 1rem)' : 'clamp(0.92rem, 1.8vh, 1.2rem)', color: 'var(--cyan)', fontWeight: 700, lineHeight: 1.15 }}>
                      Autor:{' '}
                      <strong style={{ color: '#fff' }}>
                        {authors.length > 0 ? authors.map((a) => a.name).join(', ') : 'La máquina'}
                      </strong>
                    </div>
                  </div>

                  <div style={{ fontSize: dense ? 'clamp(0.78rem, 1.4vh, 0.96rem)' : 'clamp(0.88rem, 1.75vh, 1.15rem)', color: 'var(--text-muted)', fontWeight: 700, lineHeight: 1.15 }}>
                    {voters.length > 0 ? (
                      <>
                        {opt.isTruth ? '🎯 Acertaron: ' : '🤡 Picaron: '}
                        <strong style={{ color: opt.isTruth ? 'var(--green)' : 'var(--gold)' }}>
                          {voters.map((v) => v.name).join(', ')}
                        </strong>
                      </>
                    ) : (
                      <span>Sin votos</span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', flexShrink: 0 }}>
          <button className="arcade-btn arcade-btn-gold" style={{ padding: '10px 22px' }} onClick={onNext}>
            <span className="font-comic" style={{ fontSize: 'clamp(1.25rem, 2.4vh, 1.75rem)' }}>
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
        title={`🎭 RANKING — RONDA ${state.round}/${state.totalRounds}`}
      />
      <div style={{ display: 'flex', justifyContent: 'flex-end', flexShrink: 0 }}>
        <button className="arcade-btn arcade-btn-green" style={{ padding: '10px 22px' }} onClick={onNext}>
          <span className="font-comic" style={{ fontSize: 'clamp(1.25rem, 2.4vh, 1.75rem)' }}>
            {state.round < state.totalRounds ? 'SIGUIENTE RONDA ▶' : 'CONTINUAR ▶'}
          </span>
        </button>
      </div>
    </div>
  );
};
