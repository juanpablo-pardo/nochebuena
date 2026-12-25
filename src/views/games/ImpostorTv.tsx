import React, { useEffect, useRef, useState } from 'react';
import { ImpostorState, Player, Submission } from '../../types/game';
import { PixelAvatar } from '../../components/PixelAvatar';
import { CountdownBar, ScoreboardView } from '../../components/ArcadeUI';
import { useAutoFitGrid } from '../../lib/useAutoFitGrid';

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
  const stageRef = useRef<HTMLDivElement | null>(null);

  const stageItemCount =
    state.phase === 'clues' ? state.turnOrder.length : players.length;
  const stageExtraHeight =
    state.phase === 'clues'
      ? 48
      : state.phase === 'vote'
        ? 44
        : state.phase === 'reveal'
          ? 36
          : 16;
  const stageFit = useAutoFitGrid(stageRef, stageItemCount, {
    extraHeight: stageExtraHeight,
    minSize: 64,
    maxSize: state.phase === 'reveal' ? 195 : 320,
    gapX: 24,
    gapY: 6,
  });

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
    return (
      <div className="tv-stage-fill">
        <div className="pixel-panel pixel-panel-cyan anime-speedlines" style={{ padding: 'clamp(10px, 1.5vh, 18px) 22px', flexShrink: 0 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 8 }}>
            <div className="comic-stamp" style={{ background: '#ffcc33', color: '#04070f', fontSize: 'clamp(1rem, 2vh, 1.3rem)', textShadow: 'none' }}>
              📂 CATEGORÍA: {state.wordEntry.category.toUpperCase()}
            </div>
            <div className="comic-stamp" style={{ background: '#00e694', color: '#032117', fontSize: 'clamp(0.95rem, 1.9vh, 1.25rem)', textShadow: 'none' }}>
              {submittedIds.size} / {players.length} LISTOS
            </div>
          </div>
          <div className="font-display" style={{ fontSize: 'clamp(1rem, 2vh, 1.4rem)', color: '#fff', marginBottom: 10 }}>
            📱 ¡Mirad vuestra palabra en el móvil, ocultadla y pulsad “¡LISTO!”!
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
              return (
                <div
                  key={p.id}
                  className="organic-fighter"
                  style={{ width: stageFit.cellWidth, flexShrink: 0, '--fighter-color': p.color, opacity: done ? 1 : 0.78 } as React.CSSProperties}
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

        <div style={{ display: 'flex', justifyContent: 'flex-end', flexShrink: 0 }}>
          <button className="arcade-btn arcade-btn-gold" style={{ padding: '10px 24px' }} onClick={onNext}>
            <span className="font-comic" style={{ fontSize: 'clamp(1.35rem, 2.5vh, 1.85rem)' }}>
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

    const handleSubmitClue = (e: React.FormEvent) => {
      e.preventDefault();
      onAdvanceTurn(clueInput.trim());
    };

    return (
      <div className="tv-stage-fill">
        {/* Barra superior compacta del Host para anotar la palabra en directo */}
        <form
          onSubmit={handleSubmitClue}
          className="pixel-panel pixel-panel-gold"
          style={{
            padding: 'clamp(8px, 1.2vh, 14px) clamp(12px, 1.6vw, 20px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 10,
            flexShrink: 0,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            <span className="comic-stamp" style={{ background: '#ffcc33', color: '#04070f', fontSize: '1.25rem', textShadow: 'none' }}>
              📂 {state.wordEntry.category.toUpperCase()}
            </span>
            <span className="pixel-badge" style={{ color: 'var(--cyan)', fontSize: '0.9rem' }}>
              VUELTA #{state.clueLap}
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flex: 1, minWidth: 300, maxWidth: 740 }}>
            <input
              ref={inputRef}
              className="arcade-input"
              maxLength={40}
              placeholder={`🎙️ Anota la palabra que dice ${speaker?.name || ''}... (Enter)`}
              value={clueInput}
              onChange={(e) => setClueInput(e.target.value)}
              style={{ flex: 1, fontSize: '1.15rem', padding: '10px 14px' }}
            />
            <button type="submit" className="arcade-btn arcade-btn-green">
              <span className="font-comic" style={{ fontSize: '1.45rem' }}>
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
            <span className="font-comic" style={{ fontSize: '1.4rem' }}>
              🚨 VOTAR
            </span>
          </button>
        </form>

        {/* GRAN ESCENARIO ORGÁNICO SIN CAJAS: PERSONAJES AL TAMAÑO MÁXIMO + PALABRAS FLOTANDO */}
        <div
          ref={stageRef}
          style={{ flex: 1, minHeight: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}
        >
          <div
            className="organic-stage-grid"
            style={{ width: '100%', maxWidth: stageFit.rowMaxWidth, gap: `${stageFit.gapY}px ${stageFit.gapX}px`, padding: 0, overflow: 'visible' }}
          >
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
                      width: stageFit.cellWidth,
                      flexShrink: 0,
                      '--fighter-color': p.color,
                      animationDelay: `${(idx % 6) * 0.05}s`,
                    } as React.CSSProperties
                  }
                >
                  {/* Etiqueta flotante superpuesta del hablante actual (no roba altura a los demás) */}
                  {isCurrent && (
                    <span
                      className="comic-stamp anim-pop"
                      style={{
                        position: 'absolute',
                        top: -6,
                        left: '50%',
                        transform: 'translateX(-50%) rotate(-3deg) skewX(-6deg)',
                        whiteSpace: 'nowrap',
                        zIndex: 25,
                        background: '#00d9ff',
                        color: '#04070f',
                        fontSize: 'clamp(0.82rem, 1.5vh, 1.08rem)',
                        padding: '3px 12px',
                        textShadow: 'none',
                      }}
                    >
                      🎙️ ¡TURNO!
                    </span>
                  )}

                  {/* Personaje recortado al tamaño MÁXIMO */}
                  <PixelAvatar
                    name={p.name}
                    avatarUrl={p.avatar_url}
                    characterId={p.character_id}
                    color={p.color}
                    pixelSize={stageFit.avatarSize}
                    variant="hero"
                    bounce={isCurrent}
                  />

                  {/* Nombre 3D proporcional */}
                  <div
                    className="fighter-name-3d-overlay"
                    style={{
                      fontSize: stageFit.nameFontSize,
                      marginTop: stageFit.nameMarginTop,
                    }}
                  >
                    {p.name}
                  </div>

                  {/* Bocadillos de cómic flotando debajo con las palabras dichas */}
                  <div className="comic-clue-stack" style={{ marginTop: 6 }}>
                    {words.length > 0 ? (
                      words.map((w, wi) => (
                        <span key={`${w}_${wi}`} className="comic-clue-chip" style={{ fontSize: 'clamp(0.88rem, 1.6vh, 1.15rem)', padding: '4px 12px' }}>
                          “{w}”
                        </span>
                      ))
                    ) : (
                      <span
                        style={{
                          fontSize: '0.8rem',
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
      </div>
    );
  }

  if (state.phase === 'vote') {
    return (
      <div className="tv-stage-fill">
        <div className="pixel-panel pixel-panel-red anim-alarm" style={{ padding: 'clamp(10px, 1.4vh, 18px) 22px', flexShrink: 0 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 10 }}>
            <div className="font-comic pixel-red-glow" style={{ fontSize: 'clamp(1.4rem, 3vh, 2.3rem)' }}>
              🚨 ¡VOTAD EN EL MÓVIL QUIÉN TENÍA LA PALABRA DISTINTA!
            </div>
            <div className="comic-stamp" style={{ background: '#ffcc33', color: '#04070f', fontSize: 'clamp(0.95rem, 1.8vh, 1.25rem)', textShadow: 'none' }}>
              {submittedIds.size} / {players.length} VOTOS
            </div>
          </div>
          <CountdownBar endsAt={state.phaseEndsAt} totalSeconds={totalSeconds} playTicks onExpire={onNext} />
        </div>

        {/* Personajes al tamaño MÁXIMO con sus palabras flotando mientras votan */}
        <div
          ref={stageRef}
          style={{ flex: 1, minHeight: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}
        >
          <div
            className="organic-stage-grid"
            style={{ width: '100%', maxWidth: stageFit.rowMaxWidth, gap: `${stageFit.gapY}px ${stageFit.gapX}px`, padding: 0, overflow: 'visible' }}
          >
            {players.map((p) => {
              const voted = submittedIds.has(p.id);
              const words = cluesMap[p.id] || [];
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
                    readyBadge={voted}
                  />
                  <div
                    className="fighter-name-3d-overlay"
                    style={{ fontSize: stageFit.nameFontSize, marginTop: stageFit.nameMarginTop }}
                  >
                    {p.name}
                  </div>
                  {words.length > 0 && (
                    <div className="comic-clue-stack" style={{ marginTop: 4 }}>
                      {words.map((w, wi) => (
                        <span key={`${w}_${wi}`} className="comic-clue-chip" style={{ fontSize: 'clamp(0.84rem, 1.5vh, 1.05rem)', padding: '4px 10px' }}>
                          “{w}”
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', flexShrink: 0 }}>
          <button className="arcade-btn arcade-btn-red" style={{ padding: '10px 24px' }} onClick={onNext}>
            <span className="font-comic" style={{ fontSize: 'clamp(1.35rem, 2.5vh, 1.8rem)' }}>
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
