import React from 'react';
import { Player, Submission, VerdadState } from '../../types/game';
import { PixelAvatar } from '../../components/PixelAvatar';
import { CountdownBar, ScoreboardView } from '../../components/ArcadeUI';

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

  if (state.phase === 'intro') {
    return (
      <div
        className="pixel-panel pixel-panel-gold anime-speedlines anim-pop"
        style={{ textAlign: 'center', padding: '36px 26px', margin: 'auto 0' }}
      >
        <div className="comic-stamp" style={{ background: '#b54cff', color: '#fff', fontSize: '1.2rem', marginBottom: 14 }}>
          🎭 ¿VERDAD O TROLA? · RONDA {state.round}/{state.totalRounds}
        </div>
        <div className="comic-hero-title" style={{ fontSize: 'clamp(2.4rem, 6vw, 4rem)', marginBottom: 18 }}>
          PROTAGONISTA EN ESCENA
        </div>

        {protagonist && (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, marginBottom: 20 }}>
            <PixelAvatar
              name={protagonist.name}
              avatarUrl={protagonist.avatar_url}
              characterId={protagonist.character_id}
              color={protagonist.color}
              size="hero"
              variant="hero"
              crown
              aura
              bounce
            />
            <div
              className="font-comic"
              style={{
                fontSize: '3.2rem',
                color: '#fff',
                WebkitTextStroke: '1.5px #04070f',
                textShadow: `0 4px 0 #04070f, 0 0 24px ${protagonist.color}`,
              }}
            >
              {protagonist.name}
            </div>
          </div>
        )}

        <div className="comic-bubble" style={{ maxWidth: 840, margin: '0 auto 22px', fontSize: '1.42rem' }}>
          “{state.promptText}”
        </div>

        <p style={{ color: 'var(--text-muted)', fontSize: '1rem', fontWeight: 700, marginBottom: 24 }}>
          <strong style={{ color: 'var(--gold)' }}>{protagonist?.name}</strong> escribe su{' '}
          <strong style={{ color: 'var(--green)' }}>VERDAD</strong>. El resto inventáis una{' '}
          <strong style={{ color: 'var(--cyan)' }}>TROLA CREÍBLE (o épica)</strong>.
        </p>

        <button className="arcade-btn arcade-btn-purple arcade-btn-lg" onClick={onNext}>
          <span className="font-comic" style={{ fontSize: '1.85rem' }}>
            ✍️ ¡A ESCRIBIR EN LOS MÓVILES!
          </span>
        </button>
      </div>
    );
  }

  if (state.phase === 'write') {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        <div className="pixel-panel pixel-panel-cyan">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 10 }}>
            <span className="comic-stamp" style={{ background: '#ffcc33', color: '#04070f', fontSize: '1.1rem', textShadow: 'none' }}>
              ⭐ PROTAGONISTA: {protagonist?.name}
            </span>
            <span className="pixel-badge" style={{ color: 'var(--green)', fontSize: '0.9rem' }}>
              ⚡ {submittedIds.size} / {players.length} ENVIADAS
            </span>
          </div>
          <div className="font-display" style={{ fontSize: '1.5rem', color: '#fff', marginBottom: 12 }}>
            “{state.promptText}”
          </div>
          <CountdownBar endsAt={state.phaseEndsAt} totalSeconds={totalSeconds} playTicks onExpire={onNext} />
        </div>

        {/* Escenario orgánico abierto sin cajas */}
        <div className="organic-stage-grid">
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
                  size={players.length <= 5 ? 'hero' : players.length <= 8 ? 'xl' : 'lg'}
                  variant="hero"
                  crown={isProta}
                  readyBadge={done}
                  bounce={done || isProta}
                />
                <div
                  className="fighter-name-3d-overlay"
                  style={{ fontSize: players.length <= 5 ? '3.1rem' : '2.4rem', marginTop: -44 }}
                >
                  {p.name}
                </div>
                <div className="fighter-pts-pill" style={{ color: done ? 'var(--green)' : 'var(--cyan)' }}>
                  {done ? '⚡ ¡LISTO!' : isProta ? '⭐ VERDAD...' : '😈 TROLA...'}
                </div>
              </div>
            );
          })}
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button className="arcade-btn arcade-btn-gold arcade-btn-lg" onClick={onNext}>
            <span className="font-comic" style={{ fontSize: '1.7rem' }}>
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
      <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        <div className="pixel-panel pixel-panel-gold">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 10 }}>
            <span className="comic-stamp" style={{ background: '#ffcc33', color: '#04070f', fontSize: '1.15rem', textShadow: 'none' }}>
              🔍 ¿CUÁL ES LA VERDAD DE {protagonist?.name}?
            </span>
            <span className="pixel-badge" style={{ color: 'var(--green)', fontSize: '0.9rem' }}>
              ⚡ {votesCount} / {votersTotal} VOTOS
            </span>
          </div>
          <div className="font-display" style={{ fontSize: '1.4rem', color: '#fff', marginBottom: 12 }}>
            “{state.promptText}”
          </div>
          <CountdownBar endsAt={state.phaseEndsAt} totalSeconds={totalSeconds} playTicks onExpire={onNext} />
        </div>

        {/* Bocadillos de Cómic gigantes para las opciones */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(310px, 1fr))', gap: 16 }}>
          {options.map((opt, idx) => (
            <div
              key={opt.id}
              className="comic-bubble anim-pop"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 16,
                padding: '20px 22px',
              }}
            >
              <div
                className="font-comic"
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: 8,
                  background: 'linear-gradient(135deg, #00d9ff, #3a86ff)',
                  color: '#fff',
                  border: '3px solid #04070f',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  fontSize: '1.9rem',
                  textShadow: '2px 2px 0 #04070f',
                }}
              >
                {String.fromCharCode(65 + idx)}
              </div>
              <div style={{ fontSize: '1.3rem', fontWeight: 900, color: '#091021' }}>
                “{opt.text}”
              </div>
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
          <div style={{ color: 'var(--cyan)', fontSize: '0.95rem', fontWeight: 700 }}>
            📱 Votad la VERDAD en vuestro móvil (¡y dad un 😂 JAJA a la trola más graciosa!).
          </div>
          <button className="arcade-btn arcade-btn-purple arcade-btn-lg" onClick={onNext}>
            <span className="font-comic" style={{ fontSize: '1.75rem' }}>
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
      <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        <div className="pixel-panel pixel-panel-green anime-speedlines anim-pop" style={{ textAlign: 'center', padding: '18px 20px' }}>
          <div className="comic-hero-title" style={{ fontSize: 'clamp(2rem, 5vw, 3.2rem)', marginBottom: 6 }}>
            🎭 ¡LA VERDAD DE {protagonist?.name} AL DESCUBIERTO!
          </div>
          <div style={{ color: '#fff', fontSize: '1rem', fontWeight: 700 }}>
            “{state.promptText}”
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 16 }}>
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
                style={{ padding: 18 }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                  <span
                    className="comic-stamp"
                    style={{
                      background: opt.isTruth ? '#00e694' : '#ff2a55',
                      color: opt.isTruth ? '#032117' : '#fff',
                      fontSize: '1.15rem',
                      textShadow: opt.isTruth ? 'none' : undefined,
                    }}
                  >
                    {opt.isTruth ? '✅ ¡VERDAD REAL!' : '😈 ¡TROLA!'}
                  </span>
                  {laughs > 0 && (
                    <span className="comic-stamp" style={{ background: '#ffcc33', color: '#04070f', fontSize: '1.05rem', textShadow: 'none' }}>
                      😂 ×{laughs}
                    </span>
                  )}
                </div>

                <div className="comic-bubble" style={{ marginBottom: 14, fontSize: '1.22rem', padding: '12px 16px' }}>
                  “{opt.text}”
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                  {authors[0] && (
                    <PixelAvatar
                      name={authors[0].name}
                      avatarUrl={authors[0].avatar_url}
                      characterId={authors[0].character_id}
                      color={authors[0].color}
                      size="xs"
                      variant="slant"
                    />
                  )}
                  <div style={{ fontSize: '0.88rem', color: 'var(--cyan)', fontWeight: 700 }}>
                    Autor:{' '}
                    <strong style={{ color: '#fff' }}>
                      {authors.length > 0 ? authors.map((a) => a.name).join(', ') : 'La máquina'}
                    </strong>
                  </div>
                </div>

                <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)', fontWeight: 700 }}>
                  {voters.length > 0 ? (
                    <>
                      {opt.isTruth ? '🎯 Acertaron: ' : '🤡 Picaron en la trampa: '}
                      <strong style={{ color: opt.isTruth ? 'var(--green)' : 'var(--gold)' }}>
                        {voters.map((v) => v.name).join(', ')}
                      </strong>
                    </>
                  ) : (
                    <span>Nadie votó esta opción</span>
                  )}
                </div>
              </div>
            );
          })}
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
        title={`🎭 RANKING — RONDA ${state.round}/${state.totalRounds}`}
      />
      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <button className="arcade-btn arcade-btn-green arcade-btn-lg" onClick={onNext}>
          <span className="font-comic" style={{ fontSize: '1.75rem' }}>
            {state.round < state.totalRounds ? 'SIGUIENTE RONDA ▶' : 'CONTINUAR ▶'}
          </span>
        </button>
      </div>
    </div>
  );
};
