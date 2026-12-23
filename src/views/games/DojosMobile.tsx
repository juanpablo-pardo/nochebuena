import React, { useState } from 'react';
import { DojosState, Player, TEAM_META, TeamId } from '../../types/game';
import { PixelAvatar } from '../../components/PixelAvatar';
import { CountdownBar } from '../../components/ArcadeUI';
import { isYoungChildPlayer } from '../../lib/gameEngine';
import { sound } from '../../lib/sound';

interface DojosMobileProps {
  state: DojosState;
  me: Player;
  players: Player[];
  totalSeconds: number;
  onAction: (roundKey: string, payload: Record<string, unknown>) => Promise<void>;
}

export const DojosMobile: React.FC<DojosMobileProps> = ({
  state,
  me,
  players,
  totalSeconds,
  onAction,
}) => {
  const [cooldown, setCooldown] = useState(false);

  const myTeam: TeamId = state.teams.fuego.includes(me.id) ? 'fuego' : 'rayo';
  const myMeta = TEAM_META[myTeam];
  const isMyTeamAttacking = state.activeTeam === myTeam;
  const isSpeaker = state.speakerId === me.id;
  const hideFoulBuzzer = isYoungChildPlayer(me);
  const speaker = players.find((p) => p.id === state.speakerId);
  const currentCard = state.deck[state.cardIndex % Math.max(1, state.deck.length)];

  const fireAction = async (action: 'hit' | 'skip' | 'foul') => {
    if (cooldown) return;
    setCooldown(true);
    if (action === 'hit') sound.playSubmit();
    else if (action === 'foul') sound.playAlarm();
    else sound.playClick();

    await onAction(`${state.roundKey}_actions`, {
      action,
      cardIndex: state.cardIndex,
      byName: me.name,
    });
    window.setTimeout(() => setCooldown(false), action === 'foul' ? 1400 : 550);
  };

  if (state.phase === 'teams') {
    return (
      <div
        className={`pixel-panel anime-speedlines anim-pop ${myTeam === 'fuego' ? 'pixel-panel-red' : 'pixel-panel-cyan'}`}
        style={{ textAlign: 'center', padding: '24px 16px' }}
      >
        <div className="comic-stamp" style={{ background: myMeta.kimonoHex, color: '#fff', fontSize: '1.2rem', marginBottom: 12 }}>
          {myMeta.emoji} TU EQUIPO ES {myMeta.name}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: 12, '--fighter-color': myMeta.kimonoHex } as React.CSSProperties}>
          <PixelAvatar
            name={me.name}
            avatarUrl={me.avatar_url}
            characterId={me.character_id}
            color={myMeta.kimonoHex}
            size="xl"
            variant="hero"
            bounce
          />
          <div className="fighter-name-3d-overlay" style={{ fontSize: '2.8rem', marginTop: -38 }}>
            {me.name}
          </div>
        </div>
        <p style={{ fontSize: '0.94rem', color: '#fff', fontWeight: 700, margin: 0 }}>
          ¡Llevas el kimono de {myMeta.name}! Mira la tele mientras se preparan los equipos...
        </p>
      </div>
    );
  }

  if (state.phase === 'ready') {
    return (
      <div
        className={`pixel-panel anime-speedlines anim-pop ${isSpeaker ? 'pixel-panel-gold' : myTeam === 'fuego' ? 'pixel-panel-red' : 'pixel-panel-cyan'}`}
        style={{ textAlign: 'center', padding: '28px 18px' }}
      >
        <div className="comic-hero-title" style={{ fontSize: '2.5rem', marginBottom: 10 }}>
          {isSpeaker
            ? '🎤 ¡TE TOCA SALIR A TI!'
            : isMyTeamAttacking
              ? `🗣️ ¡PREPARAOS, ${myMeta.name}!`
              : '👀 ¡MODO VIGILANTE!'}
        </div>
        <p style={{ fontSize: '1rem', color: '#fff', fontWeight: 700 }}>
          {isSpeaker
            ? 'En segundos te saldrán las palabras secretas en tu móvil. ¡Que nadie mire tu pantalla!'
            : isMyTeamAttacking
              ? `${speaker?.name} va a explicar palabras para que las adivinéis en voz alta.`
              : hideFoulBuzzer
                ? `Cuando empiece el turno verás las palabras secretas de ${speaker?.name} en directo.`
                : `Cuando empiece el turno verás las palabras prohibidas de ${speaker?.name} para pitar FALTA si mete la pata.`}
        </p>
      </div>
    );
  }

  if (state.phase === 'turn' && currentCard) {
    // 1) MÓVIL DEL REPRESENTANTE (VE LA PALABRA Y CONTROLA ACERTADA / PASAR)
    if (isSpeaker) {
      return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="pixel-panel pixel-panel-gold">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <span className="pixel-badge" style={{ color: 'var(--gold)' }}>
                {state.style === 'tabu' ? '🚫 TABÚ' : state.style === 'mimica' ? '🎭 SOLO MÍMICA' : '⚡ SOLO 3 PALABRAS'}
              </span>
              <span className="pixel-badge" style={{ color: 'var(--green)' }}>
                +{state.turnPoints} PTS
              </span>
            </div>
            <CountdownBar endsAt={state.phaseEndsAt} totalSeconds={totalSeconds} />
          </div>

          <div className="pixel-panel pixel-panel-cyan anim-pop" style={{ textAlign: 'center', padding: '22px 16px' }}>
            <div style={{ fontSize: '0.78rem', color: 'var(--cyan)', fontWeight: 800, marginBottom: 6 }}>
              PALABRA A ADIVINAR:
            </div>
            <div className="comic-bubble" style={{ padding: '16px 12px', marginBottom: 14 }}>
              <span className="font-comic" style={{ fontSize: '2.5rem', color: '#04070f' }}>
                {currentCard.word}
              </span>
            </div>

            {state.style !== 'mimica' && (
              <div
                style={{
                  padding: '10px 12px',
                  background: 'rgba(255, 42, 85, 0.16)',
                  border: '2px solid #ff2a55',
                  borderRadius: 8,
                  marginBottom: 16,
                }}
              >
                <div style={{ fontSize: '0.74rem', color: '#ff7b93', fontWeight: 900, marginBottom: 6 }}>
                  🚫 PROHIBIDO DECIR:
                </div>
                <div style={{ display: 'flex', justifyContent: 'center', gap: 8, flexWrap: 'wrap' }}>
                  {currentCard.forbidden.map((f) => (
                    <span key={f} className="pixel-badge" style={{ color: '#fff', borderColor: '#ff2a55' }}>
                      {f}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <button
                type="button"
                disabled={cooldown}
                className="arcade-btn arcade-btn-green arcade-btn-lg"
                style={{ width: '100%' }}
                onClick={() => fireAction('hit')}
              >
                <span className="font-comic" style={{ fontSize: '1.9rem' }}>
                  ✅ ¡ACERTADA! (+1 PT)
                </span>
              </button>

              <button
                type="button"
                disabled={cooldown}
                className="arcade-btn arcade-btn-dark"
                style={{ width: '100%' }}
                onClick={() => fireAction('skip')}
              >
                <span>⏭ PASAR PALABRA</span>
              </button>
            </div>
          </div>
        </div>
      );
    }

    // 2) MÓVIL DE LOS COMPAÑEROS DEL EQUIPO ATACANTE
    if (isMyTeamAttacking) {
      return (
        <div
          className={`pixel-panel anime-speedlines ${myTeam === 'fuego' ? 'pixel-panel-red' : 'pixel-panel-cyan'}`}
          style={{ textAlign: 'center', padding: '28px 18px' }}
        >
          <CountdownBar endsAt={state.phaseEndsAt} totalSeconds={totalSeconds} />
          <div style={{ fontSize: '3rem', margin: '14px 0 8px' }}>🗣️</div>
          <div className="comic-hero-title" style={{ fontSize: '2.5rem', marginBottom: 10 }}>
            ¡GRITA Y ADIVINA!
          </div>
          <p style={{ fontSize: '1rem', color: '#fff', fontWeight: 700, marginBottom: 12 }}>
            Escucha o mira a <strong>{speaker?.name}</strong> y acierta todas las palabras antes de que acabe el tiempo.
          </p>
          <div className="comic-stamp" style={{ background: '#00e694', color: '#032117', fontSize: '1.3rem', textShadow: 'none' }}>
            PUNTOS DEL TURNO: +{state.turnPoints}
          </div>
        </div>
      );
    }

    // 3) MÓVIL DEL EQUIPO RIVAL (¡VIGILANTES CON BOTÓN DE FALTA!)
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div className="pixel-panel pixel-panel-red">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <span className="comic-stamp" style={{ background: '#ff2a55', color: '#fff', fontSize: '0.95rem' }}>
              👀 VIGILA A {speaker?.name}
            </span>
          </div>
          <CountdownBar endsAt={state.phaseEndsAt} totalSeconds={totalSeconds} />
        </div>

        <div className="pixel-panel" style={{ textAlign: 'center', padding: '20px 16px' }}>
          <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)', fontWeight: 800 }}>
            PALABRA ACTUAL DE {speaker?.name}:
          </div>
          <div className="font-comic pixel-title-glow" style={{ fontSize: '2.2rem', margin: '4px 0 12px' }}>
            {currentCard.word}
          </div>

          <div
            style={{
              padding: '10px 12px',
              background: 'rgba(255, 42, 85, 0.16)',
              border: '2px solid #ff2a55',
              borderRadius: 8,
              marginBottom: 16,
            }}
          >
            <div style={{ fontSize: '0.76rem', color: '#ff7b93', fontWeight: 900, marginBottom: 6 }}>
              {state.style === 'mimica'
                ? hideFoulBuzzer
                  ? '🎭 ¡SOLO MÍMICA, SIN HABLAR!'
                  : '🚫 ¡SI HABLA O HACE SONIDOS, PITA FALTA!'
                : '🚫 PALABRAS PROHIBIDAS:'}
            </div>
            {state.style !== 'mimica' && (
              <div style={{ display: 'flex', justifyContent: 'center', gap: 8, flexWrap: 'wrap' }}>
                {currentCard.forbidden.map((f) => (
                  <span key={f} className="pixel-badge" style={{ color: '#fff', borderColor: '#ff2a55' }}>
                    {f}
                  </span>
                ))}
              </div>
            )}
          </div>

          {!hideFoulBuzzer && (
            <button
              type="button"
              disabled={cooldown}
              className="arcade-btn arcade-btn-red arcade-btn-lg"
              style={{ width: '100%' }}
              onClick={() => fireAction('foul')}
            >
              <span className="font-comic" style={{ fontSize: '1.9rem' }}>
                🚨 ¡BZZZ! ¡FALTA! (-1 PT)
              </span>
            </button>
          )}
        </div>
      </div>
    );
  }

  // Turn summary / Match end
  return (
    <div className="pixel-panel pixel-panel-gold anime-speedlines anim-pop" style={{ textAlign: 'center', padding: '28px 18px' }}>
      <div className="comic-hero-title" style={{ fontSize: '2.4rem', marginBottom: 10 }}>
        {state.phase === 'match_end' ? '🏆 ¡FIN DE LA GUERRA!' : '⏱️ ¡TIEMPO AGOTADO!'}
      </div>
      <div className="font-comic" style={{ fontSize: '1.9rem', color: '#fff' }}>
        🔥 {state.teamScores.fuego} — {state.teamScores.rayo} ⚡
      </div>
      <p style={{ fontSize: '0.92rem', color: 'var(--cyan)', fontWeight: 700, marginTop: 10 }}>
        Mira el marcador y el resumen en la tele.
      </p>
    </div>
  );
};
