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
    extraHeight: 38,
    minSize: 74,
    maxSize: 290,
    gapX: 20,
    gapY: 14,
  });

  if (state.phase === 'intro') {
    return (
      <div className="pixel-panel pixel-panel-gold anime-speedlines anim-pop tv-intro-stage">
        <div className="comic-stamp" style={{ background: '#b54cff', color: '#fff', fontSize: '1.35rem', marginBottom: 14 }}>
          🎭 ¿VERDAD O TROLA? · RONDA {state.round}/{state.totalRounds}
        </div>
        <div className="comic-hero-title" style={{ fontSize: 'clamp(3rem, 6.5vw, 5.2rem)', marginBottom: 18 }}>
          PROTAGONISTA EN ESCENA
        </div>

        {protagonist && (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: 22, '--fighter-color': protagonist.color } as React.CSSProperties}>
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
            <div className="fighter-name-3d-overlay" style={{ fontSize: '3.9rem', marginTop: -44 }}>
              {protagonist.name}
            </div>
          </div>
        )}

        <div
          className="comic-bubble"
          style={{
            maxWidth: 1120,
            width: '100%',
            margin: '0 auto 22px',
            fontSize: 'clamp(1.7rem, 2.8vw, 2.7rem)',
            padding: '22px 32px',
          }}
        >
          “{state.promptText}”
        </div>

        <p style={{ color: 'var(--text-muted)', fontSize: 'clamp(1.1rem, 1.6vw, 1.4rem)', fontWeight: 700, marginBottom: 28 }}>
          <strong style={{ color: 'var(--gold)' }}>{protagonist?.name}</strong> escribe su{' '}
          <strong style={{ color: 'var(--green)' }}>VERDAD</strong>. El resto inventáis una{' '}
          <strong style={{ color: 'var(--cyan)' }}>TROLA CREÍBLE (o épica)</strong>.
        </p>

        <button className="arcade-btn arcade-btn-purple arcade-btn-lg" style={{ padding: '18px 36px' }} onClick={onNext}>
          <span className="font-comic" style={{ fontSize: '2.2rem' }}>
            ✍️ ¡A ESCRIBIR EN LOS MÓVILES!
          </span>
        </button>
      </div>
    );
  }

  if (state.phase === 'write') {
    return (
      <div className="tv-stage-fill">
        <div className="pixel-panel pixel-panel-cyan" style={{ padding: '22px 28px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 14 }}>
            <span className="comic-stamp" style={{ background: '#ffcc33', color: '#04070f', fontSize: '1.3rem', textShadow: 'none' }}>
              ⭐ PROTAGONISTA: {protagonist?.name}
            </span>
            <span className="pixel-badge" style={{ color: 'var(--green)', fontSize: '1.1rem', padding: '6px 14px' }}>
              ⚡ {submittedIds.size} / {players.length} ENVIADAS
            </span>
          </div>
          <div className="comic-bubble" style={{ fontSize: 'clamp(1.8rem, 2.8vw, 2.8rem)', textAlign: 'center', marginBottom: 16, padding: '18px 28px' }}>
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
            style={{ maxWidth: stageFit.rowMaxWidth, gap: `${stageFit.gapY}px ${stageFit.gapX}px`, padding: 6 }}
          >
            {players.map((p) => {
              const done = submittedIds.has(p.id);
              const isProta = p.id === state.protagonistId;
              return (
                <div
                  key={p.id}
                  className="organic-fighter"
                  style={{ '--fighter-color': isProta ? '#ffcc33' : p.color, opacity: done ? 1 : 0.78 } as React.CSSProperties}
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

        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button className="arcade-btn arcade-btn-gold arcade-btn-lg" onClick={onNext}>
            <span className="font-comic" style={{ fontSize: '1.9rem' }}>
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

    return (
      <div className="tv-stage-fill">
        <div className="pixel-panel pixel-panel-gold" style={{ padding: '22px 28px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 14 }}>
            <span className="comic-stamp" style={{ background: '#ffcc33', color: '#04070f', fontSize: '1.35rem', textShadow: 'none' }}>
              🔍 ¿CUÁL ES LA VERDAD DE {protagonist?.name}?
            </span>
            <span className="pixel-badge" style={{ color: 'var(--green)', fontSize: '1.1rem', padding: '6px 14px' }}>
              ⚡ {votesCount} / {votersTotal} VOTOS
            </span>
          </div>
          <div className="font-display" style={{ fontSize: 'clamp(1.6rem, 2.4vw, 2.4rem)', color: '#fff', marginBottom: 14 }}>
            “{state.promptText}”
          </div>
          <CountdownBar endsAt={state.phaseEndsAt} totalSeconds={totalSeconds} playTicks onExpire={onNext} />
        </div>

        {/* Bocadillos de Cómic GIGANTES llenando toda la pantalla */}
        <div className="tv-options-grid">
          {options.map((opt, idx) => (
            <div
              key={opt.id}
              className="comic-bubble anim-pop"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 22,
                padding: 'clamp(22px, 2.6vw, 34px) clamp(24px, 3vw, 38px)',
              }}
            >
              <div
                className="font-comic"
                style={{
                  width: 'clamp(60px, 5vw, 84px)',
                  height: 'clamp(60px, 5vw, 84px)',
                  borderRadius: 12,
                  background: 'linear-gradient(135deg, #00d9ff, #3a86ff)',
                  color: '#fff',
                  border: '4px solid #04070f',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  fontSize: 'clamp(2.2rem, 3.4vw, 3.2rem)',
                  textShadow: '2px 2px 0 #04070f',
                  boxShadow: '5px 5px 0 #04070f',
                }}
              >
                {String.fromCharCode(65 + idx)}
              </div>
              <div style={{ fontSize: 'clamp(1.5rem, 2.4vw, 2.4rem)', fontWeight: 900, color: '#091021', lineHeight: 1.2 }}>
                “{opt.text}”
              </div>
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
          <div style={{ color: 'var(--cyan)', fontSize: '1.1rem', fontWeight: 800 }}>
            📱 Votad la VERDAD en vuestro móvil (¡y dad un 😂 JAJA a la trola más graciosa!).
          </div>
          <button className="arcade-btn arcade-btn-purple arcade-btn-lg" onClick={onNext}>
            <span className="font-comic" style={{ fontSize: '1.9rem' }}>
              REVELAR LA VERDAD 🎭
            </span>
          </button>
        </div>
      </div>
    );
  }

  if (state.phase === 'reveal' && state.reveal) {
    const { options, truthVotesByPlayer, laughVotesByPlayer } = state.reveal;

    return (
      <div className="tv-stage-fill">
        <div className="pixel-panel pixel-panel-green anime-speedlines anim-pop" style={{ textAlign: 'center', padding: '22px 28px' }}>
          <div className="comic-hero-title" style={{ fontSize: 'clamp(2.4rem, 5vw, 4rem)', marginBottom: 8 }}>
            🎭 ¡LA VERDAD DE {protagonist?.name} AL DESCUBIERTO!
          </div>
          <div style={{ color: '#fff', fontSize: 'clamp(1.15rem, 1.7vw, 1.55rem)', fontWeight: 700 }}>
            “{state.promptText}”
          </div>
        </div>

        <div className="tv-options-grid">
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
                style={{ padding: '22px 26px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 12 }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <span
                    className="comic-stamp"
                    style={{
                      background: opt.isTruth ? '#00e694' : '#ff2a55',
                      color: opt.isTruth ? '#032117' : '#fff',
                      fontSize: '1.3rem',
                      textShadow: opt.isTruth ? 'none' : undefined,
                    }}
                  >
                    {opt.isTruth ? '✅ ¡VERDAD REAL!' : '😈 ¡TROLA!'}
                  </span>
                  {laughs > 0 && (
                    <span className="comic-stamp" style={{ background: '#ffcc33', color: '#04070f', fontSize: '1.25rem', textShadow: 'none' }}>
                      😂 ×{laughs}
                    </span>
                  )}
                </div>

                <div className="comic-bubble" style={{ fontSize: 'clamp(1.4rem, 2.1vw, 2rem)', padding: '16px 20px' }}>
                  “{opt.text}”
                </div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    {authors[0] && (
                      <PixelAvatar
                        name={authors[0].name}
                        avatarUrl={authors[0].avatar_url}
                        characterId={authors[0].character_id}
                        color={authors[0].color}
                        size="sm"
                        variant="slant"
                      />
                    )}
                    <div style={{ fontSize: '1.05rem', color: 'var(--cyan)', fontWeight: 700 }}>
                      Autor:{' '}
                      <strong style={{ color: '#fff' }}>
                        {authors.length > 0 ? authors.map((a) => a.name).join(', ') : 'La máquina'}
                      </strong>
                    </div>
                  </div>

                  <div style={{ fontSize: '1rem', color: 'var(--text-muted)', fontWeight: 700 }}>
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
        title={`🎭 RANKING — RONDA ${state.round}/${state.totalRounds}`}
      />
      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <button className="arcade-btn arcade-btn-green arcade-btn-lg" onClick={onNext}>
          <span className="font-comic" style={{ fontSize: '1.9rem' }}>
            {state.round < state.totalRounds ? 'SIGUIENTE RONDA ▶' : 'CONTINUAR ▶'}
          </span>
        </button>
      </div>
    </div>
  );
};
