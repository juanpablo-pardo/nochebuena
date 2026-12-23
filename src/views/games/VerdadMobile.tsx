import React, { useEffect, useState } from 'react';
import { Player, VerdadState } from '../../types/game';
import { PixelAvatar } from '../../components/PixelAvatar';
import { CountdownBar, ScoreboardView } from '../../components/ArcadeUI';
import { sound } from '../../lib/sound';

interface VerdadMobileProps {
  state: VerdadState;
  me: Player;
  players: Player[];
  hasSubmitted: boolean;
  totalSeconds: number;
  onSubmit: (roundKey: string, payload: Record<string, unknown>) => Promise<void>;
}

export const VerdadMobile: React.FC<VerdadMobileProps> = ({
  state,
  me,
  players,
  hasSubmitted,
  totalSeconds,
  onSubmit,
}) => {
  const [text, setText] = useState('');
  const [truthOptId, setTruthOptId] = useState('');
  const [laughOptId, setLaughOptId] = useState('');
  const [sending, setSending] = useState(false);

  useEffect(() => {
    setText('');
    setTruthOptId('');
    setLaughOptId('');
    setSending(false);
  }, [state.roundKey, state.phase]);

  const isProtagonist = me.id === state.protagonistId;
  const protagonist = players.find((p) => p.id === state.protagonistId);

  if (state.phase === 'intro') {
    return (
      <div
        className={`pixel-panel anime-speedlines anim-pop ${isProtagonist ? 'pixel-panel-gold' : 'pixel-panel-cyan'}`}
        style={{ textAlign: 'center', padding: '26px 18px' }}
      >
        {protagonist && (
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 12 }}>
            <PixelAvatar
              name={protagonist.name}
              avatarUrl={protagonist.avatar_url}
              characterId={protagonist.character_id}
              color={protagonist.color}
              size="lg"
              variant="hero"
              crown
              aura
            />
          </div>
        )}
        <div className="comic-hero-title" style={{ fontSize: '2.3rem', marginBottom: 10 }}>
          {isProtagonist ? '⭐ ¡ERES EL PROTAGONISTA!' : `🎭 PROTAGONISTA: ${protagonist?.name}`}
        </div>
        <p style={{ fontSize: '0.98rem', color: '#fff', fontWeight: 700 }}>
          {isProtagonist
            ? 'Prepárate para escribir tu respuesta VERDADERA.'
            : `Prepárate para inventar una trola haciéndote pasar por ${protagonist?.name}.`}
        </p>
      </div>
    );
  }

  if (state.phase === 'write') {
    if (hasSubmitted) {
      return (
        <div className="pixel-panel pixel-panel-green anime-speedlines anim-pop" style={{ textAlign: 'center', padding: '32px 18px' }}>
          <div style={{ fontSize: '2.8rem', marginBottom: 8 }}>✍️</div>
          <div className="font-comic pixel-green-glow" style={{ fontSize: '2.2rem', marginBottom: 8 }}>
            {isProtagonist ? '¡VERDAD GUARDADA!' : '¡TROLA ENVIADA!'}
          </div>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', fontWeight: 700 }}>
            A ver quién pica... espera mirando la tele.
          </p>
        </div>
      );
    }

    const handleSendWrite = async (e: React.FormEvent) => {
      e.preventDefault();
      const trimmed = text.trim();
      if (!trimmed || sending) return;
      setSending(true);
      sound.playSubmit();
      await onSubmit(`${state.roundKey}_write`, { text: trimmed });
      setSending(false);
    };

    return (
      <form onSubmit={handleSendWrite} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div className={`pixel-panel ${isProtagonist ? 'pixel-panel-gold' : 'pixel-panel-cyan'}`}>
          <div
            className="comic-stamp"
            style={{
              background: isProtagonist ? '#ffcc33' : '#b54cff',
              color: isProtagonist ? '#04070f' : '#fff',
              fontSize: '1.05rem',
              marginBottom: 10,
              textShadow: isProtagonist ? 'none' : undefined,
            }}
          >
            {isProtagonist ? '⭐ ESCRIBE TU VERDAD REAL' : '😈 INVENTA UNA TROLA ÉPICA'}
          </div>
          <div className="comic-bubble" style={{ fontSize: '1.08rem', marginBottom: 12, padding: '12px 14px' }}>
            {state.promptText}
          </div>
          <CountdownBar endsAt={state.phaseEndsAt} totalSeconds={totalSeconds} />
        </div>

        <div className="pixel-panel">
          <input
            className="arcade-input"
            maxLength={70}
            placeholder={
              isProtagonist
                ? 'Escribe tu respuesta real (corta)...'
                : 'Escribe una trola graciosa o creíble...'
            }
            value={text}
            onChange={(e) => setText(e.target.value)}
            autoFocus
          />

          <div style={{ marginTop: 12, marginBottom: 16 }}>
            <div style={{ fontSize: '0.76rem', color: 'var(--cyan)', fontWeight: 700, marginBottom: 8 }}>
              🎲 ¿SIN IDEAS? TOCA UNA SUGERENCIA RÁPIDA:
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {state.quickIdeas.map((idea) => (
                <button
                  key={idea}
                  type="button"
                  className="arcade-btn arcade-btn-dark arcade-btn-sm"
                  style={{ fontSize: '0.74rem', textTransform: 'none' }}
                  onClick={() => {
                    sound.playClick();
                    setText(idea);
                  }}
                >
                  <span>{idea}</span>
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            className={`arcade-btn ${isProtagonist ? 'arcade-btn-gold' : 'arcade-btn-purple'} arcade-btn-lg`}
            style={{ width: '100%' }}
            disabled={!text.trim() || sending}
          >
            <span className="font-comic" style={{ fontSize: '1.7rem' }}>
              {sending ? 'ENVIANDO...' : isProtagonist ? '⭐ ENVIAR MI VERDAD' : '😈 ENVIAR TROLA'}
            </span>
          </button>
        </div>
      </form>
    );
  }

  if (state.phase === 'vote') {
    if (isProtagonist) {
      return (
        <div className="pixel-panel pixel-panel-gold anime-speedlines anim-pop" style={{ textAlign: 'center', padding: '32px 18px' }}>
          <div style={{ fontSize: '3rem', marginBottom: 8 }}>👑</div>
          <div className="font-comic pixel-title-glow" style={{ fontSize: '2.2rem', marginBottom: 8 }}>
            ¡RELÁJATE Y DISFRUTA!
          </div>
          <p style={{ fontSize: '0.98rem', color: '#fff', fontWeight: 700 }}>
            La familia está votando cuál es tu verdad. ¡No des pistas con la cara!
          </p>
        </div>
      );
    }

    if (hasSubmitted) {
      return (
        <div className="pixel-panel pixel-panel-green anim-pop" style={{ textAlign: 'center', padding: '32px 18px' }}>
          <div style={{ fontSize: '2.8rem', marginBottom: 8 }}>🎯</div>
          <div className="font-comic pixel-green-glow" style={{ fontSize: '2.1rem', marginBottom: 8 }}>
            ¡VOTO ENVIADO!
          </div>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
            Mira la tele para descubrir si te han engañado...
          </p>
        </div>
      );
    }

    const options = state.options || [];
    const votable = options.filter((o) => !o.authorIds.includes(me.id));
    const displayOptions = votable.length > 0 ? votable : options;

    const handleVote = async () => {
      if (!truthOptId || sending) return;
      setSending(true);
      sound.playSubmit();
      await onSubmit(`${state.roundKey}_vote`, {
        truthOptionId: truthOptId,
        laughOptionId: laughOptId || undefined,
      });
      setSending(false);
    };

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div className="pixel-panel pixel-panel-gold">
          <div className="comic-stamp" style={{ background: '#ffcc33', color: '#04070f', fontSize: '1.05rem', marginBottom: 10, textShadow: 'none' }}>
            🔍 ELIGE LA VERDAD DE {protagonist?.name}
          </div>
          <CountdownBar endsAt={state.phaseEndsAt} totalSeconds={totalSeconds} />
        </div>

        <div className="pixel-panel" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {displayOptions.map((opt) => {
            const isTruthPick = truthOptId === opt.id;
            const isLaughPick = laughOptId === opt.id;
            return (
              <div key={opt.id} style={{ display: 'flex', alignItems: 'stretch', gap: 8 }}>
                <button
                  type="button"
                  className={`arcade-btn ${isTruthPick ? 'arcade-btn-green' : 'arcade-btn-dark'}`}
                  style={{
                    flex: 1,
                    justifyContent: 'flex-start',
                    textAlign: 'left',
                    textTransform: 'none',
                    fontFamily: 'var(--font-body)',
                    fontWeight: 800,
                    fontSize: '0.98rem',
                    padding: '12px 16px',
                  }}
                  onClick={() => {
                    sound.playClick();
                    setTruthOptId(opt.id);
                  }}
                >
                  <span>
                    {isTruthPick ? '✅ ' : '▸ '}
                    {opt.text}
                  </span>
                </button>

                <button
                  type="button"
                  title="Dar premio JAJA a la más graciosa"
                  className={`arcade-btn arcade-btn-sm ${isLaughPick ? 'arcade-btn-gold' : 'arcade-btn-dark'}`}
                  style={{ minWidth: 56 }}
                  onClick={() => {
                    sound.playClick();
                    setLaughOptId(isLaughPick ? '' : opt.id);
                  }}
                >
                  <span style={{ fontSize: '1.25rem' }}>😂</span>
                </button>
              </div>
            );
          })}

          <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)', marginTop: 4 }}>
            Tip: Toca el texto que creas VERDADERO. Opcional: pulsa 😂 en la respuesta más graciosa.
          </div>

          <button
            className="arcade-btn arcade-btn-green arcade-btn-lg"
            style={{ width: '100%', marginTop: 6 }}
            disabled={!truthOptId || sending}
            onClick={handleVote}
          >
            <span className="font-comic" style={{ fontSize: '1.7rem' }}>
              {sending ? 'ENVIANDO...' : '🎯 CONFIRMAR ELECCIÓN'}
            </span>
          </button>
        </div>
      </div>
    );
  }

  if (state.phase === 'reveal' && state.reveal) {
    const myDelta = state.reveal.scoreDeltas[me.id] || 0;
    return (
      <div className="pixel-panel pixel-panel-green anime-speedlines anim-pop" style={{ textAlign: 'center', padding: '26px 18px' }}>
        <div className="font-comic pixel-green-glow" style={{ fontSize: '2.2rem', marginBottom: 8 }}>
          🎭 ¡VERDAD REVELADA!
        </div>
        <div className="comic-hero-title" style={{ fontSize: '3.2rem', marginBottom: 8 }}>
          {myDelta > 0 ? `+${myDelta} PTS` : '+0 PTS'}
        </div>
        <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', fontWeight: 700 }}>
          Mira en la tele quién escribió cada trola.
        </p>
      </div>
    );
  }

  return <ScoreboardView players={players} deltas={state.reveal?.scoreDeltas} compact />;
};
