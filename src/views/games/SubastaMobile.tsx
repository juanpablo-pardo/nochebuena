import React, { useState } from 'react';
import { Player, SubastaState, TEAM_META, TeamId } from '../../types/game';
import { PixelAvatar } from '../../components/PixelAvatar';
import { CountdownBar } from '../../components/ArcadeUI';
import { sound } from '../../lib/sound';

interface SubastaMobileProps {
  state: SubastaState;
  me: Player;
  totalSeconds: number;
  onAction: (roundKey: string, payload: Record<string, unknown>) => Promise<void>;
}

export const SubastaMobile: React.FC<SubastaMobileProps> = ({
  state,
  me,
  totalSeconds,
  onAction,
}) => {
  const [cooldown, setCooldown] = useState(false);

  const myTeam: TeamId = state.teams.fuego.includes(me.id) ? 'fuego' : 'rayo';
  const myMeta = TEAM_META[myTeam];
  const leadingMeta = TEAM_META[state.leadingTeam];
  const isMyTurnToBid = state.biddingTurnTeam === myTeam;
  const isMyTeamPerforming = state.leadingTeam === myTeam;

  const sendAction = async (
    phaseKey: 'bid' | 'challenge',
    action: 'bid_1' | 'bid_2' | 'pass' | 'count_up'
  ) => {
    if (cooldown) return;
    setCooldown(true);
    if (action === 'pass') sound.playAlarm();
    else sound.playSubmit();

    await onAction(`${state.roundKey}_${phaseKey}_actions`, {
      action,
      currentBid: state.currentBid,
      byTeam: myTeam,
      byName: me.name,
    });
    window.setTimeout(() => setCooldown(false), 650);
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
          ¡Ya llevas el kimono de {myMeta.name}! Mira la tele para empezar la Subasta...
        </p>
      </div>
    );
  }

  if (state.phase === 'bid') {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div className="pixel-panel pixel-panel-gold" style={{ textAlign: 'center' }}>
          <div className="pixel-badge" style={{ color: 'var(--gold)', marginBottom: 8 }}>
            🎯 SUBASTA · RONDA {state.round}/{state.totalRounds}
          </div>
          <div className="comic-bubble" style={{ fontSize: '1.15rem', marginBottom: 12, padding: '12px 14px' }}>
            “{state.category.title}”
          </div>
          <div className="font-comic" style={{ fontSize: '2.1rem', color: leadingMeta.accent }}>
            PUJA ACTUAL: {state.currentBid} ({leadingMeta.emoji} {leadingMeta.name})
          </div>
        </div>

        {isMyTurnToBid ? (
          <div className="pixel-panel pixel-panel-cyan anim-pop" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div className="font-display" style={{ textAlign: 'center', color: '#fff', fontSize: '0.95rem', marginBottom: 4 }}>
              📣 ¡TURNO DE TU EQUIPO ({myMeta.name})!
            </div>
            <button
              type="button"
              disabled={cooldown}
              className="arcade-btn arcade-btn-green arcade-btn-lg"
              style={{ width: '100%' }}
              onClick={() => sendAction('bid', 'bid_1')}
            >
              <span className="font-comic" style={{ fontSize: '1.8rem' }}>
                ⬆️ SUBIR A {state.currentBid + 1}
              </span>
            </button>
            <button
              type="button"
              disabled={cooldown}
              className="arcade-btn arcade-btn-gold"
              style={{ width: '100%' }}
              onClick={() => sendAction('bid', 'bid_2')}
            >
              <span className="font-comic" style={{ fontSize: '1.65rem' }}>
                🔥 SUBIR A {state.currentBid + 2}
              </span>
            </button>
            <button
              type="button"
              disabled={cooldown}
              className="arcade-btn arcade-btn-red"
              style={{ width: '100%' }}
              onClick={() => sendAction('bid', 'pass')}
            >
              <span className="font-comic" style={{ fontSize: '1.65rem' }}>
                ✋ ¡ME PLANTO! QUE LO DEMUESTREN
              </span>
            </button>
          </div>
        ) : (
          <div className="pixel-panel" style={{ textAlign: 'center', padding: '24px 16px' }}>
            <div className="font-comic pixel-title-glow" style={{ fontSize: '2rem', marginBottom: 8 }}>
              ⏳ ESPERANDO AL DOJO RIVAL...
            </div>
            <p style={{ fontSize: '0.92rem', color: 'var(--text-muted)', fontWeight: 700, margin: 0 }}>
              Vosotros lleváis la puja más alta ({state.currentBid}). ¿Se atreverán a subirla?
            </p>
          </div>
        )}
      </div>
    );
  }

  if (state.phase === 'challenge') {
    return (
      <div
        className={`pixel-panel anime-speedlines ${isMyTeamPerforming ? 'pixel-panel-gold' : 'pixel-panel-cyan'}`}
        style={{ textAlign: 'center', padding: '24px 16px', display: 'flex', flexDirection: 'column', gap: 14 }}
      >
        <CountdownBar endsAt={state.phaseEndsAt} totalSeconds={totalSeconds} />
        <div className="comic-bubble" style={{ fontSize: '1.08rem', padding: '10px 14px' }}>
          “{state.category.title}”
        </div>
        <div className="comic-hero-title" style={{ fontSize: '3.6rem' }}>
          {state.achievedCount} / {state.currentBid}
        </div>
        {isMyTeamPerforming ? (
          <p style={{ fontSize: '1.02rem', color: '#fff', fontWeight: 800, margin: 0 }}>
            🗣️ ¡DECID RESPUESTAS EN VOZ ALTA A TODA VELOCIDAD!
          </p>
        ) : (
          <button
            type="button"
            disabled={cooldown}
            className="arcade-btn arcade-btn-green arcade-btn-lg"
            style={{ width: '100%' }}
            onClick={() => sendAction('challenge', 'count_up')}
          >
            <span className="font-comic" style={{ fontSize: '1.85rem' }}>
              ✅ MARCAR +1 VÁLIDA (JUEZ)
            </span>
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="pixel-panel pixel-panel-gold anime-speedlines anim-pop" style={{ textAlign: 'center', padding: '28px 18px' }}>
      <div className="comic-hero-title" style={{ fontSize: '2.4rem', marginBottom: 10 }}>
        {state.phase === 'match_end' ? '🏆 ¡FIN DE LA SUBASTA!' : '🎯 ¡RONDA TERMINADA!'}
      </div>
      <div className="font-comic" style={{ fontSize: '2rem', color: '#fff' }}>
        🔥 {state.teamScores.fuego} — {state.teamScores.rayo} ⚡
      </div>
      <p style={{ fontSize: '0.92rem', color: 'var(--cyan)', fontWeight: 700, marginTop: 10 }}>
        Mira el resultado en la tele.
      </p>
    </div>
  );
};
