import React, { useEffect, useRef, useState } from 'react';
import { ImpostorState, Player, Submission } from '../../types/game';
import { PixelAvatar } from '../../components/PixelAvatar';
import { CountdownBar, ScoreboardView } from '../../components/ArcadeUI';

interface ImpostorTvProps {
  state: ImpostorState;
  players: Player[];
  submissions: Submission[];
  totalSeconds: number;
  onAdvanceTurn: (spokenClue?: string) => void;
  onNext: () => void;
}

export const ImpostorTv: React.FC<ImpostorTvProps> = ({
  state,
  players,
  submissions,
  totalSeconds,
  onAdvanceTurn,
  onNext,
}) => {
  const [clueInput, setClueInput] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);

  const playerById = (id: string) => players.find((p) => p.id === id);
  const submittedIds = new Set(submissions.map((s) => s.player_id));
  const cluesMap = state.cluesByPlayer || {};

  useEffect(() => {
    setClueInput('');
    if (state.phase === 'clues') {
      window.setTimeout(() => inputRef.current?.focus(), 60);
    }
  }, [state.phase, state.currentTurnIndex, state.clueLap]);

  if (state.phase === 'intro') {
    return (
      <div className="pixel-panel pixel-panel-red anime-speedlines anim-pop tv-intro-stage">
        <div className="comic-stamp" style={{ background: '#ff2a55', color: '#fff', fontSize: '1.45rem', marginBottom: 18 }}>
          🕵️ EL IMPOSTOR · RONDA {state.round}/{state.totalRounds}
        </div>
        <div
          className="comic-hero-title"
          style={{
            fontSize: 'clamp(3.6rem, 7.5vw, 6.2rem)',
            marginBottom: 22,
            background: 'linear-gradient(180deg, #ffffff 0%, #ff8fa3 45%, #ff1e4d 100%)',
            WebkitBackgroundClip: 'text',
            backgroundClip: 'text',
          }}
        >
          PALABRA INFILTRADA
        </div>
        <p className="font-body" style={{ fontSize: 'clamp(1.3rem, 2vw, 1.85rem)', maxWidth: 1000, margin: '0 auto 26px', color: '#fff', fontWeight: 700, lineHeight: 1.5 }}>
          Todos recibiréis la misma <strong style={{ color: 'var(--gold)' }}>CATEGORÍA</strong> y una{' '}
          <strong style={{ color: 'var(--green)' }}>PALABRA</strong> en vuestro móvil... pero{' '}
          <strong style={{ color: '#ff4468', fontSize: '1.12em' }}>
            {state.impostorIds.length === 1 ? '1 IMPOSTOR' : `${state.impostorIds.length} IMPOSTORES`}
          </strong>{' '}
          recibirán una <strong>PALABRA DISTINTA</strong> (¡sin saber que son el impostor!).
        </p>
        <div className="pixel-badge" style={{ color: 'var(--gold)', fontSize: '1.15rem', padding: '8px 18px', marginBottom: 34 }}>
          🤫 ¡QUE NADIE MIRE TU PANTALLA!
        </div>
        <div>
          <button className="arcade-btn arcade-btn-red arcade-btn-lg" style={{ padding: '20px 40px' }} onClick={onNext}>
            <span className="font-comic" style={{ fontSize: '2.3rem' }}>
              ⚡ REPARTIR PALABRAS ▶
            </span>
          </button>
        </div>
      </div>
    );
  }

  if (state.phase === 'secret') {
    const avatarSize = players.length <= 4 ? 'hero' : players.length <= 8 ? 'xl' : 'lg';
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 18, flex: 1 }}>
        <div className="pixel-panel pixel-panel-cyan anime-speedlines">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 12 }}>
            <div className="comic-stamp" style={{ background: '#ffcc33', color: '#04070f', fontSize: '1.3rem', textShadow: 'none' }}>
              📂 CATEGORÍA: {state.wordEntry.category.toUpperCase()}
            </div>
            <div className="comic-stamp" style={{ background: '#00e694', color: '#032117', fontSize: '1.25rem', textShadow: 'none' }}>
              {submittedIds.size} / {players.length} LISTOS
            </div>
          </div>
          <div className="font-display" style={{ fontSize: '1.45rem', color: '#fff', marginBottom: 12 }}>
            📱 ¡Mirad vuestra palabra en el móvil, ocultadla y pulsad “¡LISTO!”!
          </div>
          <CountdownBar endsAt={state.phaseEndsAt} totalSeconds={totalSeconds} playTicks onExpire={onNext} />
        </div>

        {/* Escenario orgánico abierto sin cajas */}
        <div className="organic-stage-grid">
          {players.map((p) => {
            const done = submittedIds.has(p.id);
            return (
              <div
                key={p.id}
                className="organic-fighter"
                style={{ '--fighter-color': p.color, opacity: done ? 1 : 0.72 } as React.CSSProperties}
              >
                <PixelAvatar
                  name={p.name}
                  avatarUrl={p.avatar_url}
                  characterId={p.character_id}
                  color={p.color}
                  size={avatarSize}
                  variant="hero"
                  readyBadge={done}
                  bounce={done}
                />
                <div
                  className="fighter-name-3d-overlay"
                  style={{ fontSize: players.length <= 5 ? '3.3rem' : '2.5rem', marginTop: -44 }}
                >
                  {p.name}
                </div>
              </div>
            );
          })}
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button className="arcade-btn arcade-btn-gold arcade-btn-lg" onClick={onNext}>
            <span className="font-comic" style={{ fontSize: '1.85rem' }}>
              EMPEZAR RONDA DE PALABRAS 🗣️
            </span>
          </button>
        </div>
      </div>
    );
  }

  if (state.phase === 'clues') {
    const activeTurnId = state.turnOrder[state.currentTurnIndex] || state.turnOrder[0];
    const speaker = playerById(activeTurnId);
    const isLastOfLap = state.currentTurnIndex >= state.turnOrder.length - 1;
    const avatarSize =
      state.turnOrder.length <= 4 ? 'hero' : state.turnOrder.length <= 8 ? 'xl' : 'lg';

    const handleSubmitClue = (e: React.FormEvent) => {
      e.preventDefault();
      onAdvanceTurn(clueInput.trim());
    };

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16, flex: 1 }}>
        {/* Barra superior compacta del Host para anotar la palabra en directo */}
        <form
          onSubmit={handleSubmitClue}
          className="pixel-panel pixel-panel-gold"
          style={{
            padding: '14px 20px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 14,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            <span className="comic-stamp" style={{ background: '#ffcc33', color: '#04070f', fontSize: '1.3rem', textShadow: 'none' }}>
              📂 {state.wordEntry.category.toUpperCase()}
            </span>
            <span className="pixel-badge" style={{ color: 'var(--cyan)', fontSize: '0.92rem' }}>
              VUELTA #{state.clueLap}
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flex: 1, minWidth: 320, maxWidth: 740 }}>
            <input
              ref={inputRef}
              className="arcade-input"
              maxLength={40}
              placeholder={`🎙️ Anota la palabra que dice ${speaker?.name || ''}... (Enter)`}
              value={clueInput}
              onChange={(e) => setClueInput(e.target.value)}
              style={{ flex: 1, fontSize: '1.2rem', padding: '12px 16px' }}
            />
            <button type="submit" className="arcade-btn arcade-btn-green">
              <span className="font-comic" style={{ fontSize: '1.5rem' }}>
                {isLastOfLap
                  ? clueInput.trim()
                    ? '💾 GUARDAR · NUEVA VUELTA'
                    : `🔄 VUELTA #${state.clueLap + 1}`
                  : clueInput.trim()
                    ? '💾 GUARDAR Y SIGUIENTE ▶'
                    : 'SIGUIENTE ▶'}
              </span>
            </button>
          </div>

          <button type="button" className="arcade-btn arcade-btn-red" onClick={onNext}>
            <span className="font-comic" style={{ fontSize: '1.45rem' }}>
              🚨 VOTAR
            </span>
          </button>
        </form>

        {/* GRAN ESCENARIO ORGÁNICO SIN CAJAS: PERSONAJES GIGANTES + SUS PALABRAS FLOTANDO */}
        <div className="organic-stage-grid">
          {state.turnOrder.map((pid, idx) => {
            const p = playerById(pid);
            if (!p) return null;
            const words = cluesMap[pid] || [];
            const isCurrent = idx === state.currentTurnIndex;

            return (
              <div
                key={pid}
                className={`organic-fighter ${isCurrent ? 'is-speaking' : 'is-dimmed'}`}
                style={
                  {
                    '--fighter-color': p.color,
                    animationDelay: `${(idx % 6) * 0.05}s`,
                  } as React.CSSProperties
                }
              >
                {/* Etiqueta flotante del hablante actual */}
                <div style={{ minHeight: 38, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 4 }}>
                  {isCurrent && (
                    <span
                      className="comic-stamp anim-pop"
                      style={{
                        background: '#00d9ff',
                        color: '#04070f',
                        fontSize: '1.18rem',
                        textShadow: 'none',
                      }}
                    >
                      🎙️ ¡TURNO DE {p.name}!
                    </span>
                  )}
                </div>

                {/* Personaje recortado GIGANTE y libre, sin caja */}
                <PixelAvatar
                  name={p.name}
                  avatarUrl={p.avatar_url}
                  characterId={p.character_id}
                  color={p.color}
                  size={isCurrent && state.turnOrder.length <= 8 ? 'hero' : avatarSize}
                  variant="hero"
                  bounce={isCurrent}
                />

                {/* Nombre 3D gigante por encima */}
                <div
                  className="fighter-name-3d-overlay"
                  style={{
                    fontSize:
                      isCurrent
                        ? '3.7rem'
                        : state.turnOrder.length <= 5
                          ? '3.2rem'
                          : '2.5rem',
                    marginTop: -46,
                  }}
                >
                  {p.name}
                </div>

                {/* Bocadillos de cómic grandes flotando debajo con las palabras dichas */}
                <div className="comic-clue-stack">
                  {words.length > 0 ? (
                    words.map((w, wi) => (
                      <span key={`${w}_${wi}`} className="comic-clue-chip">
                        “{w}”
                      </span>
                    ))
                  ) : (
                    <span
                      style={{
                        fontSize: '0.88rem',
                        color: isCurrent ? 'var(--gold)' : 'var(--text-muted)',
                        fontWeight: 700,
                      }}
                    >
                      {isCurrent ? 'Esperando su palabra...' : `Turno #${idx + 1}`}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  if (state.phase === 'vote') {
    const avatarSize = players.length <= 4 ? 'hero' : players.length <= 8 ? 'xl' : 'lg';
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 18, flex: 1 }}>
        <div className="pixel-panel pixel-panel-red anim-alarm">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 12 }}>
            <div className="font-comic pixel-red-glow" style={{ fontSize: '2.4rem' }}>
              🚨 ¡VOTAD EN EL MÓVIL QUIÉN TENÍA LA PALABRA DISTINTA!
            </div>
            <div className="comic-stamp" style={{ background: '#ffcc33', color: '#04070f', fontSize: '1.25rem', textShadow: 'none' }}>
              {submittedIds.size} / {players.length} VOTOS
            </div>
          </div>
          <CountdownBar endsAt={state.phaseEndsAt} totalSeconds={totalSeconds} playTicks onExpire={onNext} />
        </div>

        {/* Personajes GIGANTES y libres con sus palabras flotando mientras votan */}
        <div className="organic-stage-grid">
          {players.map((p) => {
            const voted = submittedIds.has(p.id);
            const words = cluesMap[p.id] || [];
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
                  size={avatarSize}
                  variant="hero"
                  readyBadge={voted}
                />
                <div
                  className="fighter-name-3d-overlay"
                  style={{ fontSize: players.length <= 5 ? '3.1rem' : '2.4rem', marginTop: -44 }}
                >
                  {p.name}
                </div>
                {words.length > 0 && (
                  <div className="comic-clue-stack">
                    {words.map((w, wi) => (
                      <span key={`${w}_${wi}`} className="comic-clue-chip" style={{ fontSize: '1.08rem', padding: '6px 12px' }}>
                        “{w}”
                      </span>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button className="arcade-btn arcade-btn-red arcade-btn-lg" onClick={onNext}>
            <span className="font-comic" style={{ fontSize: '1.85rem' }}>
              DESENMASCARAR AHORA ⏭
            </span>
          </button>
        </div>
      </div>
    );
  }

  if (state.phase === 'reveal' && state.reveal) {
    const impostors = state.impostorIds.map((id) => playerById(id)).filter(Boolean) as Player[];
    const caught = state.reveal.caughtImpostorIds.length > 0;

    return (
      <div className="tv-stage-fill">
        <div
          className={`pixel-panel anime-speedlines anim-pop ${caught ? 'pixel-panel-green' : 'pixel-panel-red anim-alarm'}`}
          style={{ textAlign: 'center', padding: '30px 28px' }}
        >
          <div
            className="comic-hero-title"
            style={{
              fontSize: 'clamp(3rem, 6vw, 5rem)',
              marginBottom: 18,
              background: caught
                ? 'linear-gradient(180deg, #ffffff 0%, #52ffbe 55%, #00b876 100%)'
                : 'linear-gradient(180deg, #ffffff 0%, #ff7b93 50%, #ff1e4d 100%)',
              WebkitBackgroundClip: 'text',
              backgroundClip: 'text',
            }}
          >
            {caught ? '🎉 ¡IMPOSTOR DESENMASCARADO!' : '😈 ¡EL IMPOSTOR ESCAPÓ!'}
          </div>

          <div style={{ display: 'flex', justifyContent: 'center', gap: 48, flexWrap: 'wrap', marginBottom: 24 }}>
            {impostors.map((imp) => (
              <div
                key={imp.id}
                style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', '--fighter-color': '#ff2a55' } as React.CSSProperties}
              >
                <PixelAvatar
                  name={imp.name}
                  avatarUrl={imp.avatar_url}
                  characterId={imp.character_id}
                  color={imp.color}
                  size="hero"
                  variant="hero"
                  impostorBadge
                  bounce
                />
                <div className="fighter-name-3d-overlay" style={{ fontSize: '3.8rem', marginTop: -22 }}>
                  {imp.name}
                </div>
              </div>
            ))}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 20, maxWidth: 1200, margin: '0 auto' }}>
            <div className="comic-bubble" style={{ borderColor: '#00e694', padding: '18px 24px' }}>
              <div style={{ fontSize: '0.98rem', color: '#008053', fontWeight: 900, marginBottom: 4 }}>
                ✅ PALABRA DE LOS INOCENTES ({state.wordEntry.category.toUpperCase()}):
              </div>
              <div className="font-comic" style={{ fontSize: 'clamp(2.6rem, 4.2vw, 3.8rem)', color: '#04070f', lineHeight: 1.05 }}>
                {state.wordEntry.word}
              </div>
            </div>

            <div className="comic-bubble" style={{ borderColor: '#ff2a55', padding: '18px 24px' }}>
              <div style={{ fontSize: '0.98rem', color: '#c90c33', fontWeight: 900, marginBottom: 4 }}>
                🕵️ PALABRA DEL IMPOSTOR:
              </div>
              <div className="font-comic" style={{ fontSize: 'clamp(2.6rem, 4.2vw, 3.8rem)', color: '#ff2a55', lineHeight: 1.05 }}>
                {state.wordEntry.impostorWord}
              </div>
            </div>
          </div>
        </div>

        {/* Recuento orgánico sin cajas rígidas */}
        <div className="organic-stage-grid" style={{ padding: '12px 8px' }}>
          {players.map((p) => {
            const votes = state.reveal?.voteCounts[p.id] || 0;
            const delta = state.reveal?.scoreDeltas[p.id] || 0;
            const isImp = state.impostorIds.includes(p.id);
            return (
              <div key={p.id} className="organic-fighter" style={{ '--fighter-color': isImp ? '#ff2a55' : p.color } as React.CSSProperties}>
                <PixelAvatar
                  name={p.name}
                  avatarUrl={p.avatar_url}
                  characterId={p.character_id}
                  color={p.color}
                  size={players.length <= 6 ? 'xl' : 'lg'}
                  impostorBadge={isImp}
                />
                <div className="fighter-name-3d-overlay" style={{ fontSize: '2.5rem', marginTop: isImp ? -14 : -36 }}>
                  {p.name}
                </div>
                <div className="fighter-pts-pill" style={{ fontSize: '0.95rem' }}>
                  {votes} {votes === 1 ? 'voto' : 'votos'} {delta > 0 ? `· +${delta} PTS` : ''}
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
        title={`🕵️ RANKING — RONDA ${state.round}/${state.totalRounds}`}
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
