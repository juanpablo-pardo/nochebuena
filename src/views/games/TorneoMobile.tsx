import React, { useEffect, useState } from 'react';
import { Player, TorneoState } from '../../types/game';
import { PixelAvatar } from '../../components/PixelAvatar';
import { CountdownBar, ScoreboardView } from '../../components/ArcadeUI';
import { sound } from '../../lib/sound';

interface TorneoMobileProps {
  state: TorneoState;
  me: Player;
  players: Player[];
  hasSubmitted: boolean;
  totalSeconds: number;
  onSubmit: (roundKey: string, payload: Record<string, unknown>) => Promise<void>;
}

const OPTION_BTN_CLASSES = [
  'arcade-btn-red',
  'arcade-btn-cyan',
  'arcade-btn-gold',
  'arcade-btn-purple',
];
const LETTERS = ['A', 'B', 'C', 'D'];

export const TorneoMobile: React.FC<TorneoMobileProps> = ({
  state,
  me,
  players,
  hasSubmitted,
  totalSeconds,
  onSubmit,
}) => {
  const [selectedId, setSelectedId] = useState<string>('');
  const [sending, setSending] = useState(false);

  useEffect(() => {
    setSelectedId('');
    setSending(false);
  }, [state.roundKey, state.phase]);

  const isTrivia = state.roundKind === 'trivia' && Boolean(state.trivia);

  if (state.phase === 'intro') {
    return (
      <div
        className={`pixel-panel anime-speedlines anim-pop ${isTrivia ? 'pixel-panel-gold' : 'pixel-panel-cyan'}`}
        style={{ textAlign: 'center', padding: '28px 18px' }}
      >
        <div className="comic-hero-title" style={{ fontSize: '2.3rem', marginBottom: 10 }}>
          {isTrivia ? '🧠 CULTURA GENERAL' : '🗳️ VOTACIÓN FAMILIAR'}
        </div>
        <p style={{ fontSize: '0.98rem', color: '#fff', fontWeight: 700 }}>
          {isTrivia
            ? '¡Responde rápido y acierta la respuesta correcta para sumar puntos extra!'
            : '¡Prepárate para votar a un familiar! Gana quien acumule más votos.'}
        </p>
      </div>
    );
  }

  // ==============================================================
  // PLAY: CULTURA GENERAL (4 OPCIONES)
  // ==============================================================
  if (state.phase === 'play' && isTrivia && state.trivia) {
    if (hasSubmitted) {
      return (
        <div
          className="pixel-panel pixel-panel-green anime-speedlines anim-pop"
          style={{ textAlign: 'center', padding: '32px 18px' }}
        >
          <div style={{ fontSize: '2.8rem', marginBottom: 8 }}>🧠</div>
          <div className="font-comic pixel-green-glow" style={{ fontSize: '2.2rem', marginBottom: 8 }}>
            ¡RESPUESTA ENVIADA!
          </div>
          <p style={{ fontSize: '0.92rem', color: 'var(--text-muted)', fontWeight: 700 }}>
            Cruza los dedos y mira la tele...
          </p>
        </div>
      );
    }

    const handlePickOption = async (optionIndex: number) => {
      if (sending) return;
      setSending(true);
      sound.playSubmit();
      await onSubmit(`${state.roundKey}_play`, { optionIndex });
      setSending(false);
    };

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div className="pixel-panel pixel-panel-gold">
          <div
            className="comic-stamp"
            style={{
              background: '#ffcc33',
              color: '#04070f',
              fontSize: '1rem',
              marginBottom: 10,
              textShadow: 'none',
            }}
          >
            🧠 {state.trivia.category.toUpperCase()} · RONDA {state.round}/{state.totalRounds}
          </div>
          <div className="comic-bubble" style={{ fontSize: '1.05rem', marginBottom: 12, padding: '12px 14px' }}>
            {state.trivia.question}
          </div>
          <CountdownBar endsAt={state.phaseEndsAt} totalSeconds={totalSeconds} />
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {state.trivia.options.map((opt, idx) => (
            <button
              key={idx}
              type="button"
              disabled={sending}
              className={`arcade-btn ${OPTION_BTN_CLASSES[idx]} arcade-btn-lg`}
              style={{
                width: '100%',
                justifyContent: 'flex-start',
                textAlign: 'left',
                textTransform: 'none',
                fontFamily: 'var(--font-body)',
                fontWeight: 800,
                fontSize: '1rem',
              }}
              onClick={() => handlePickOption(idx)}
            >
              <span style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <strong className="font-comic" style={{ fontSize: '1.65rem', minWidth: 26 }}>
                  {LETTERS[idx]}.
                </strong>
                <span>{opt}</span>
              </span>
            </button>
          ))}
        </div>
      </div>
    );
  }

  // ==============================================================
  // PLAY: VOTACIÓN FAMILIAR
  // ==============================================================
  if (state.phase === 'play') {
    if (hasSubmitted) {
      return (
        <div
          className="pixel-panel pixel-panel-green anime-speedlines anim-pop"
          style={{ textAlign: 'center', padding: '32px 18px' }}
        >
          <div style={{ fontSize: '2.8rem', marginBottom: 8 }}>⚡</div>
          <div className="font-comic pixel-green-glow" style={{ fontSize: '2.2rem', marginBottom: 8 }}>
            ¡VOTO ENVIADO!
          </div>
          <p style={{ fontSize: '0.92rem', color: 'var(--text-muted)', fontWeight: 700 }}>
            Mira la tele para ver quién se lleva la corona...
          </p>
        </div>
      );
    }

    const handleConfirm = async () => {
      if (!selectedId || sending) return;
      setSending(true);
      sound.playSubmit();
      await onSubmit(`${state.roundKey}_play`, { targetId: selectedId });
      setSending(false);
    };

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div className="pixel-panel pixel-panel-cyan">
          <div
            className="comic-stamp"
            style={{
              background: '#00d9ff',
              color: '#04070f',
              fontSize: '1rem',
              marginBottom: 10,
              textShadow: 'none',
            }}
          >
            🗳️ RONDA {state.round}/{state.totalRounds} · VOTA A UN FAMILIAR
          </div>
          <div className="comic-bubble" style={{ fontSize: '1.1rem', marginBottom: 12, padding: '12px 14px' }}>
            {state.prompt}
          </div>
          <CountdownBar endsAt={state.phaseEndsAt} totalSeconds={totalSeconds} />
        </div>

        <div className="pixel-panel">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 10, marginBottom: 14 }}>
            {players.map((p) => (
              <button
                key={p.id}
                type="button"
                className={`char-card ${selectedId === p.id ? 'selected' : ''}`}
                onClick={() => {
                  sound.playClick();
                  setSelectedId(p.id);
                }}
              >
                <PixelAvatar
                  name={p.name}
                  avatarUrl={p.avatar_url}
                  characterId={p.character_id}
                  color={p.color}
                  size="md"
                />
                <div className="font-comic" style={{ fontSize: '1.5rem', color: '#fff' }}>
                  {p.name}
                </div>
              </button>
            ))}
          </div>

          <button
            className="arcade-btn arcade-btn-green arcade-btn-lg"
            style={{ width: '100%' }}
            disabled={!selectedId || sending}
            onClick={handleConfirm}
          >
            <span className="font-comic" style={{ fontSize: '1.75rem' }}>
              {sending ? 'ENVIANDO...' : '⚡ ENVIAR VOTO ▶'}
            </span>
          </button>
        </div>
      </div>
    );
  }

  // ==============================================================
  // REVEAL
  // ==============================================================
  if (state.phase === 'reveal' && state.reveal?.kind === 'trivia' && state.trivia) {
    const rev = state.reveal;
    const isCorrect = rev.correctPlayerIds.includes(me.id);
    const myDelta = rev.scoreDeltas[me.id] || 0;
    const correctText = state.trivia.options[state.trivia.correctIndex];

    return (
      <div
        className={`pixel-panel anime-speedlines anim-pop ${isCorrect ? 'pixel-panel-green' : 'pixel-panel-red'}`}
        style={{ textAlign: 'center', padding: '26px 18px' }}
      >
        <div className="font-comic" style={{ fontSize: '2.3rem', color: isCorrect ? 'var(--green)' : '#ff5478', marginBottom: 6 }}>
          {isCorrect ? '🎯 ¡RESPUESTA CORRECTA!' : '😅 ¡NO ACERTASTE!'}
        </div>
        <div className="comic-hero-title" style={{ fontSize: '3rem', marginBottom: 10 }}>
          {myDelta > 0 ? `+${myDelta} PTS` : '+0 PTS'}
        </div>
        <div className="comic-bubble" style={{ fontSize: '0.96rem', padding: '10px 14px', textAlign: 'left' }}>
          <strong>Correcta:</strong> {correctText}
          <br />
          <span style={{ color: '#334155', fontSize: '0.88rem' }}>💡 {state.trivia.funFact}</span>
        </div>
      </div>
    );
  }

  if (state.phase === 'reveal' && state.reveal?.kind === 'familiar') {
    const myVotes = state.reveal.voteCounts[me.id] || 0;
    const myDelta = state.reveal.scoreDeltas[me.id] || 0;
    const iWon = state.reveal.winnerIds.includes(me.id);

    return (
      <div
        className="pixel-panel pixel-panel-gold anime-speedlines anim-pop"
        style={{ textAlign: 'center', padding: '26px 18px' }}
      >
        <div className="font-comic pixel-title-glow" style={{ fontSize: '2.2rem', marginBottom: 8 }}>
          {iWon ? '👑 ¡ERES EL MÁS VOTADO!' : '📊 ¡VEREDICTO EN LA TELE!'}
        </div>
        <div className="comic-hero-title" style={{ fontSize: '3rem', marginBottom: 8 }}>
          {myVotes} {myVotes === 1 ? 'VOTO' : 'VOTOS'}
        </div>
        <p style={{ fontSize: '0.94rem', color: 'var(--green)', fontWeight: 800, margin: 0 }}>
          {myDelta > 0 ? `+${myDelta} PTS SUMADOS` : '+0 PTS EN ESTA RONDA'}
        </p>
      </div>
    );
  }

  return <ScoreboardView players={players} deltas={state.reveal?.scoreDeltas} compact />;
};
