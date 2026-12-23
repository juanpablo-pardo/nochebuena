import React, { useEffect, useState } from 'react';
import { ImpostorState, Player } from '../../types/game';
import { PixelAvatar } from '../../components/PixelAvatar';
import { CountdownBar, ScoreboardView } from '../../components/ArcadeUI';
import { sound } from '../../lib/sound';

interface ImpostorMobileProps {
  state: ImpostorState;
  me: Player;
  players: Player[];
  hasSubmitted: boolean;
  totalSeconds: number;
  onSubmit: (roundKey: string, payload: Record<string, unknown>) => Promise<void>;
}

export const ImpostorMobile: React.FC<ImpostorMobileProps> = ({
  state,
  me,
  players,
  hasSubmitted,
  totalSeconds,
  onSubmit,
}) => {
  const [revealedCard, setRevealedCard] = useState(false);
  const [selected, setSelected] = useState<string>('');
  const [sending, setSending] = useState(false);

  useEffect(() => {
    setRevealedCard(false);
    setSelected('');
    setSending(false);
  }, [state.roundKey, state.phase]);

  const isImpostor = state.impostorIds.includes(me.id);
  // Sin pistas ni avisos de rol: todos reciben exactamente Categoría + su Palabra
  const myWord = isImpostor ? state.wordEntry.impostorWord : state.wordEntry.word;

  if (state.phase === 'intro') {
    return (
      <div className="pixel-panel pixel-panel-red anime-speedlines anim-pop" style={{ textAlign: 'center', padding: '28px 18px' }}>
        <div className="comic-hero-title" style={{ fontSize: '2.4rem', marginBottom: 10 }}>
          🕵️ EL IMPOSTOR
        </div>
        <p style={{ fontSize: '1rem', color: '#fff', fontWeight: 700 }}>
          ¡Prepárate! En segundos recibirás tu categoría y tu palabra secreta.
        </p>
        <div className="pixel-badge" style={{ color: 'var(--gold)' }}>
          🤫 QUE NADIE MIRE TU PANTALLA
        </div>
      </div>
    );
  }

  if (state.phase === 'secret') {
    if (hasSubmitted) {
      return (
        <div className="pixel-panel pixel-panel-green anime-speedlines anim-pop" style={{ textAlign: 'center', padding: '32px 18px' }}>
          <div style={{ fontSize: '2.8rem', marginBottom: 8 }}>🔒</div>
          <div className="font-comic pixel-green-glow" style={{ fontSize: '2.2rem', marginBottom: 8 }}>
            ¡PALABRA OCULTA Y LISTA!
          </div>
          <p style={{ fontSize: '0.94rem', color: 'var(--text-muted)', fontWeight: 700, marginBottom: 16 }}>
            Espera a que el resto de la familia vea su palabra...
          </p>
          <button
            type="button"
            className="arcade-btn arcade-btn-dark arcade-btn-sm"
            onClick={() => {
              sound.playClick();
              setRevealedCard((v) => !v);
            }}
          >
            <span>{revealedCard ? '🙈 OCULTAR OTRA VEZ' : '👁️ RECORDAR MI PALABRA'}</span>
          </button>
          {revealedCard && (
            <div style={{ marginTop: 14, padding: 14, background: 'rgba(4,10,22,0.9)', border: '2px solid var(--gold)', borderRadius: 10 }}>
              <div style={{ fontSize: '0.74rem', color: 'var(--cyan)', fontWeight: 800 }}>
                CATEGORÍA: {state.wordEntry.category.toUpperCase()}
              </div>
              <div className="font-comic" style={{ fontSize: '2.4rem', color: 'var(--gold)' }}>
                {myWord}
              </div>
            </div>
          )}
        </div>
      );
    }

    const handleReady = async () => {
      if (sending) return;
      setSending(true);
      setRevealedCard(false);
      sound.playSubmit();
      await onSubmit(`${state.roundKey}_ready`, { ready: true });
      setSending(false);
    };

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div className="pixel-panel pixel-panel-cyan">
          <div className="comic-stamp" style={{ background: '#ffcc33', color: '#04070f', fontSize: '1rem', marginBottom: 10, textShadow: 'none' }}>
            📂 CATEGORÍA: {state.wordEntry.category.toUpperCase()}
          </div>
          <CountdownBar endsAt={state.phaseEndsAt} totalSeconds={totalSeconds} />
        </div>

        {!revealedCard ? (
          <div className="pixel-panel pixel-panel-gold anim-pop" style={{ textAlign: 'center', padding: '32px 18px' }}>
            <div style={{ fontSize: '3.2rem', marginBottom: 10 }}>🤫</div>
            <p style={{ fontSize: '1rem', color: '#fff', fontWeight: 700, marginBottom: 20 }}>
              Asegúrate de que nadie mire tu móvil y toca para ver tu palabra:
            </p>
            <button
              type="button"
              className="arcade-btn arcade-btn-gold arcade-btn-lg"
              style={{ width: '100%' }}
              onClick={() => {
                sound.playReveal();
                setRevealedCard(true);
              }}
            >
              <span className="font-comic" style={{ fontSize: '1.8rem' }}>
                👁️ VER MI PALABRA SECRETA
              </span>
            </button>
          </div>
        ) : (
          <div className="pixel-panel pixel-panel-cyan anime-speedlines anim-pop" style={{ textAlign: 'center', padding: '26px 18px' }}>
            <div className="pixel-badge" style={{ color: 'var(--gold)', marginBottom: 12 }}>
              📂 CATEGORÍA: {state.wordEntry.category.toUpperCase()}
            </div>

            <div style={{ fontSize: '0.84rem', color: 'var(--cyan)', fontWeight: 800, marginBottom: 6 }}>
              TU PALABRA ES:
            </div>

            <div className="comic-bubble" style={{ marginBottom: 18, padding: '18px 14px' }}>
              <span className="font-comic" style={{ color: '#04070f', fontSize: '2.6rem' }}>
                {myWord}
              </span>
            </div>

            <button
              type="button"
              className="arcade-btn arcade-btn-green arcade-btn-lg"
              style={{ width: '100%' }}
              disabled={sending}
              onClick={handleReady}
            >
              <span className="font-comic" style={{ fontSize: '1.75rem' }}>
                {sending ? 'LISTO...' : '🙈 OCULTAR Y ¡LISTO!'}
              </span>
            </button>
          </div>
        )}
      </div>
    );
  }

  if (state.phase === 'clues') {
    const activeTurnId = state.turnOrder[state.currentTurnIndex] || state.turnOrder[0];
    const isMyTurn = activeTurnId === me.id;
    const speaker = players.find((p) => p.id === activeTurnId);

    return (
      <div
        className={`pixel-panel anime-speedlines anim-pop ${isMyTurn ? 'pixel-panel-gold' : 'pixel-panel-cyan'}`}
        style={{ textAlign: 'center', padding: '26px 18px' }}
      >
        <div className="pixel-badge" style={{ color: 'var(--gold)', marginBottom: 12 }}>
          📂 CATEGORÍA: {state.wordEntry.category.toUpperCase()} · VUELTA #{state.clueLap}
        </div>

        <div className="comic-hero-title" style={{ fontSize: isMyTurn ? '2.7rem' : '2.1rem', marginBottom: 10 }}>
          {isMyTurn ? '🎙️ ¡ES TU TURNO!' : `🗣️ HABLA: ${speaker?.name || ''}`}
        </div>

        <p style={{ fontSize: '0.98rem', color: '#fff', fontWeight: 700, marginBottom: 18 }}>
          {isMyTurn
            ? '¡Di tu palabra en voz alta ahora!'
            : 'Mira la tele para ver las palabras que va diciendo cada uno.'}
        </p>

        <button
          type="button"
          className="arcade-btn arcade-btn-dark arcade-btn-sm"
          onClick={() => {
            sound.playClick();
            setRevealedCard((v) => !v);
          }}
        >
          <span>{revealedCard ? '🙈 OCULTAR MI PALABRA' : '👁️ RECORDAR MI PALABRA'}</span>
        </button>

        {revealedCard && (
          <div style={{ marginTop: 14, padding: 14, background: 'rgba(4,10,22,0.9)', border: '2px solid var(--gold)', borderRadius: 10 }}>
            <div style={{ fontSize: '0.74rem', color: 'var(--cyan)', fontWeight: 800 }}>
              {state.wordEntry.category.toUpperCase()}
            </div>
            <div className="font-comic" style={{ fontSize: '2.4rem', color: 'var(--gold)' }}>
              {myWord}
            </div>
          </div>
        )}
      </div>
    );
  }

  if (state.phase === 'vote') {
    if (hasSubmitted) {
      return (
        <div className="pixel-panel pixel-panel-green anim-pop" style={{ textAlign: 'center', padding: '32px 18px' }}>
          <div style={{ fontSize: '2.8rem', marginBottom: 8 }}>🚨</div>
          <div className="font-comic pixel-green-glow" style={{ fontSize: '2.1rem', marginBottom: 8 }}>
            ¡ACUSACIÓN ENVIADA!
          </div>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
            Mira la tele para ver quién tenía la palabra distinta...
          </p>
        </div>
      );
    }

    const candidates = players.filter((p) => p.id !== me.id);
    const handleVote = async () => {
      if (!selected || sending) return;
      setSending(true);
      sound.playSubmit();
      await onSubmit(`${state.roundKey}_vote`, { targetId: selected });
      setSending(false);
    };

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div className="pixel-panel pixel-panel-red anim-alarm">
          <div className="font-comic pixel-red-glow" style={{ fontSize: '2rem', marginBottom: 10 }}>
            🚨 ¿QUIÉN ES EL IMPOSTOR?
          </div>
          <CountdownBar endsAt={state.phaseEndsAt} totalSeconds={totalSeconds} />
        </div>

        <div className="pixel-panel">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 10, marginBottom: 14 }}>
            {candidates.map((p) => (
              <button
                key={p.id}
                type="button"
                className={`char-card ${selected === p.id ? 'selected' : ''}`}
                onClick={() => {
                  sound.playClick();
                  setSelected(p.id);
                }}
              >
                <PixelAvatar
                  name={p.name}
                  avatarUrl={p.avatar_url}
                  characterId={p.character_id}
                  color={p.color}
                  size="md"
                />
                <div className="font-comic" style={{ fontSize: '1.45rem', color: '#fff' }}>
                  {p.name}
                </div>
              </button>
            ))}
          </div>

          <button
            className="arcade-btn arcade-btn-red arcade-btn-lg"
            style={{ width: '100%' }}
            disabled={!selected || sending}
            onClick={handleVote}
          >
            <span className="font-comic" style={{ fontSize: '1.7rem' }}>
              {sending ? 'ACUSANDO...' : '🚨 ¡ES EL IMPOSTOR!'}
            </span>
          </button>
        </div>
      </div>
    );
  }

  if (state.phase === 'reveal' && state.reveal) {
    const myDelta = state.reveal.scoreDeltas[me.id] || 0;
    return (
      <div className="pixel-panel pixel-panel-gold anime-speedlines anim-pop" style={{ textAlign: 'center', padding: '26px 18px' }}>
        <div className="font-comic" style={{ fontSize: '2.1rem', color: isImpostor ? 'var(--red)' : 'var(--green)', marginBottom: 8 }}>
          {isImpostor ? '🕵️ ¡TÚ TENÍAS LA PALABRA IMPOSTORA!' : '✅ ¡TÚ TENÍAS LA PALABRA REAL!'}
        </div>
        <div className="comic-hero-title" style={{ fontSize: '3.2rem', marginBottom: 8 }}>
          {myDelta > 0 ? `+${myDelta} PTS` : '+0 PTS'}
        </div>
        <div className="comic-bubble" style={{ fontSize: '0.95rem', padding: '10px 14px' }}>
          Inocentes: <strong>{state.wordEntry.word}</strong> · Impostor: <strong style={{ color: '#ff2a55' }}>{state.wordEntry.impostorWord}</strong>
        </div>
      </div>
    );
  }

  return <ScoreboardView players={players} deltas={state.reveal?.scoreDeltas} compact />;
};
