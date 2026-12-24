import React, { useEffect, useRef, useState } from 'react';
import { EXTRA_GUEST_COLORS, FAMILY_CHARACTERS } from '../config/family';
import { backend } from '../lib/backend';
import { getSubmissionRoundKey } from '../lib/gameEngine';
import { findOutfitByHex, OUTFIT_COLORS } from '../lib/kimonoTint';
import { sound } from '../lib/sound';
import {
  EMPTY_STATS,
  FamilyCharacter,
  Player,
  Room,
  Submission,
  TEAM_META,
} from '../types/game';
import { PixelAvatar } from '../components/PixelAvatar';
import { ScoreboardView } from '../components/ArcadeUI';
import { PhaseCutInData, PhaseTransitionCutIn } from '../components/AnimeFX';
import { ImpostorMobile } from './games/ImpostorMobile';
import { TorneoMobile } from './games/TorneoMobile';
import { VerdadMobile } from './games/VerdadMobile';
import { DojosMobile } from './games/DojosMobile';
import { SubastaMobile } from './games/SubastaMobile';

interface PlayerMobileViewProps {
  roomCode: string;
  onBecomeHost: () => void;
}

export const PlayerMobileView: React.FC<PlayerMobileViewProps> = ({
  roomCode,
  onBecomeHost,
}) => {
  const storageKey = `nba_player_${roomCode}`;
  const [room, setRoom] = useState<Room | null>(null);
  const [connectError, setConnectError] = useState('');
  const [players, setPlayers] = useState<Player[]>([]);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [myPlayerId, setMyPlayerId] = useState<string>(
    () => localStorage.getItem(storageKey) || ''
  );
  const [previewCharId, setPreviewCharId] = useState<string>(FAMILY_CHARACTERS[0].id);
  const [selectedOutfitHex, setSelectedOutfitHex] = useState<string>(FAMILY_CHARACTERS[0].color);
  const [showGuestForm, setShowGuestForm] = useState(false);
  const [guestName, setGuestName] = useState('');
  const [joining, setJoining] = useState(false);
  const [mobileCutIn, setMobileCutIn] = useState<PhaseCutInData | null>(null);
  const [shaking, setShaking] = useState(false);

  const roomRef = useRef<Room | null>(room);
  const lastMobilePhaseRef = useRef<string>('');
  roomRef.current = room;

  const fireMobileCutIn = (cut: PhaseCutInData) => {
    setMobileCutIn(cut);
    setShaking(true);
    window.setTimeout(() => setShaking(false), 480);
    window.setTimeout(() => setMobileCutIn(null), 1300);
  };

  useEffect(() => {
    const active = room?.state.active;
    const sig = active
      ? active.game === 'dojos'
        ? `dojos_${active.turnIndex}_${active.phase}`
        : `${active.game}_${'round' in active ? active.round : 0}_${active.phase}`
      : room?.status || '';
    if (!sig || !myPlayerId) return;
    if (!lastMobilePhaseRef.current) {
      lastMobilePhaseRef.current = sig;
      return;
    }
    if (lastMobilePhaseRef.current === sig) return;
    lastMobilePhaseRef.current = sig;

    if (active?.game === 'impostor' && active.phase === 'vote') {
      fireMobileCutIn({ id: sig, eyebrow: '🚨 ALERTA', title: '¡VOTA AL IMPOSTOR!', accent: '#ff2a55' });
    } else if (active?.game === 'torneo' && active.phase === 'play') {
      fireMobileCutIn(
        active.roundKind === 'trivia'
          ? { id: sig, eyebrow: '🧠 CULTURA GENERAL', title: '¡A RESPONDER!', accent: '#ffcc33' }
          : { id: sig, eyebrow: '🗳️ VOTACIÓN', title: '¡A VOTAR!', accent: '#00d9ff' }
      );
    } else if (active?.game === 'verdad' && active.phase === 'vote') {
      fireMobileCutIn({ id: sig, eyebrow: '🔍 ELIGE', title: '¿VERDAD O TROLA?!', accent: '#b54cff' });
    }
  }, [room?.status, room?.state.active, myPlayerId]);

  useEffect(() => {
    let active = true;
    setConnectError('');
    void backend
      .ensureMainRoom()
      .then((ensured) => {
        if (active) setRoom(ensured);
      })
      .catch((err) => {
        if (active) {
          setConnectError(err instanceof Error ? err.message : 'Error de conexión');
        }
      });

    const unsub = backend.subscribeRoom(
      roomCode,
      {
        onRoom: (r) => setRoom(r),
        onPlayers: (p) => setPlayers(p),
        onSubmissions: (s) => setSubmissions(s),
      },
      () => getSubmissionRoundKey(roomRef.current?.state.active)
    );
    return () => {
      active = false;
      unsub();
    };
  }, [roomCode]);

  const activeRoundKey = getSubmissionRoundKey(room?.state.active);
  useEffect(() => {
    if (!activeRoundKey) {
      setSubmissions([]);
      return;
    }
    void backend.listSubmissions(roomCode, activeRoundKey).then(setSubmissions);
  }, [roomCode, activeRoundKey]);

  const me = players.find((p) => p.id === myPlayerId) || null;
  const hasSubmitted = Boolean(
    me &&
      activeRoundKey &&
      submissions.some((s) => s.player_id === me.id && s.round_key === activeRoundKey)
  );

  const handleSelectCharacter = async (char: FamilyCharacter) => {
    if (joining) return;
    setJoining(true);
    try {
      const playerId = `${roomCode}_${char.id}`;
      const existing = players.find((p) => p.id === playerId);
      if (existing) {
        // Reconexión aplicando el color de kimono recién elegido
        const updatedExisting: Player = { ...existing, color: selectedOutfitHex };
        await backend.upsertPlayer(updatedExisting);
        localStorage.setItem(storageKey, existing.id);
        setMyPlayerId(existing.id);
        sound.playJoin();
        return;
      }

      const newPlayer: Player = {
        id: playerId,
        room_code: roomCode,
        character_id: char.id,
        name: char.name,
        avatar_url: char.avatarFile || '',
        tag: char.tag,
        color: selectedOutfitHex,
        score: 0,
        stats: { ...EMPTY_STATS },
        is_bot: false,
        connected_at: new Date().toISOString(),
      };
      await backend.upsertPlayer(newPlayer);
      localStorage.setItem(storageKey, playerId);
      setMyPlayerId(playerId);
      sound.playJoin();
    } finally {
      setJoining(false);
    }
  };

  const handleLiveOutfitChange = async (newHex: string) => {
    if (!me) return;
    sound.playClick();
    await backend.upsertPlayer({ ...me, color: newHex });
  };

  const handleJoinGuest = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = guestName.trim();
    if (!trimmed || joining) return;
    setJoining(true);
    try {
      const slug = trimmed.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 10) || 'inv';
      const id = `${roomCode}_guest_${slug}_${Date.now().toString(36).slice(-3)}`;
      const color = EXTRA_GUEST_COLORS[players.length % EXTRA_GUEST_COLORS.length];
      const newPlayer: Player = {
        id,
        room_code: roomCode,
        character_id: `guest_${players.length}`,
        name: trimmed,
        avatar_url: '',
        tag: 'INVITADO LEGENDARIO',
        color,
        score: 0,
        stats: { ...EMPTY_STATS },
        is_bot: false,
        connected_at: new Date().toISOString(),
      };
      await backend.upsertPlayer(newPlayer);
      localStorage.setItem(storageKey, id);
      setMyPlayerId(id);
      setShowGuestForm(false);
      sound.playJoin();
    } finally {
      setJoining(false);
    }
  };

  const handleChangeCharacter = async () => {
    sound.playClick();
    const idToRemove = me?.id || myPlayerId;
    localStorage.removeItem(storageKey);
    setMyPlayerId('');
    if (idToRemove) {
      try {
        await backend.removePlayer(idToRemove);
        setPlayers((prev) => prev.filter((p) => p.id !== idToRemove));
      } catch (err) {
        console.warn('Error al abandonar la lobby:', err);
      }
    }
  };

  const handleSubmitAnswer = async (roundKey: string, payload: Record<string, unknown>) => {
    if (!me) return;
    await backend.submitAnswer({
      id: `${roomCode}_${roundKey}_${me.id}`,
      room_code: roomCode,
      round_key: roundKey,
      player_id: me.id,
      payload,
      created_at: new Date().toISOString(),
    });
    const fresh = await backend.listSubmissions(roomCode, roundKey);
    setSubmissions(fresh);
  };

  // Envío de acciones múltiples en tiempo real (Guerra de Dojos y Subasta de Retos)
  const handleStreamAction = async (roundKey: string, payload: Record<string, unknown>) => {
    if (!me) return;
    await backend.submitAnswer({
      id: `${roomCode}_${roundKey}_${Date.now()}_${Math.random().toString(36).slice(2, 5)}_${me.id}`,
      room_code: roomCode,
      round_key: roundKey,
      player_id: me.id,
      payload,
      created_at: new Date().toISOString(),
    });
  };

  const getCurrentTotalSeconds = (): number => {
    const active = room?.state.active;
    if (!active) return 30;
    const mult = room?.state.settings.speed === 'relaxed' ? 1.55 : 1;
    if (active.game === 'impostor') {
      if (active.phase === 'secret') return Math.round(35 * mult);
      if (active.phase === 'vote') return Math.round(30 * mult);
    }
    if (active.game === 'torneo') {
      return Math.round((active.roundKind === 'trivia' ? 28 : 30) * mult);
    }
    if (active.game === 'verdad') {
      if (active.phase === 'write') return Math.round(60 * mult);
      if (active.phase === 'vote') return Math.round(40 * mult);
    }
    if (active.game === 'dojos') {
      return Math.round(60 * mult);
    }
    if (active.game === 'subasta') {
      return Math.round(30 * mult);
    }
    return 30;
  };

  if (!room) {
    return (
      <div className="mobile-container" style={{ justifyContent: 'center', textAlign: 'center' }}>
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 4 }}>
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onBecomeHost();
            }}
            style={{
              background: 'transparent',
              border: 'none',
              color: 'var(--text-muted)',
              fontSize: '0.78rem',
              fontWeight: 700,
              cursor: 'pointer',
              textDecoration: 'underline',
              textUnderlineOffset: '3px',
              padding: '4px 6px',
            }}
          >
            📺 Soy el host
          </button>
        </div>
        <div className="pixel-panel pixel-panel-cyan">
          <div className="font-comic pixel-cyan-glow" style={{ fontSize: '1.9rem', marginBottom: 10 }}>
            {connectError ? '⚠️ NO SE PUDO CONECTAR' : 'CONECTANDO A LA PARTIDA...'}
          </div>
          <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginBottom: 16 }}>
            {connectError || 'Un segundo, preparando a todos los personajes de la familia...'}
          </p>
          {connectError && (
            <button
              type="button"
              className="arcade-btn arcade-btn-gold arcade-btn-sm"
              onClick={() => window.location.reload()}
            >
              <span>REINTENTAR</span>
            </button>
          )}
        </div>
      </div>
    );
  }

  // ==============================================================
  // PASO 1: SELECCIÓN DE LUCHADOR ESTILO JUMP FORCE (¡PROTAGONISMO TOTAL!)
  // ==============================================================
  if (!me) {
    const takenCharIds = new Set(players.map((p) => p.character_id));
    const focused =
      FAMILY_CHARACTERS.find((c) => c.id === previewCharId) || FAMILY_CHARACTERS[0];
    const focusedTaken = takenCharIds.has(focused.id);
    const activeOutfit = findOutfitByHex(selectedOutfitHex);

    return (
      <div className="mobile-container stage-3d">
        {/* Cabecera rápida + pequeño enlace discreto para ser Host */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
          <span className="pixel-badge" style={{ color: 'var(--cyan)' }}>
            ⚡ ELIGE TU PERSONAJE
          </span>
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onBecomeHost();
            }}
            style={{
              background: 'transparent',
              border: 'none',
              color: 'var(--text-muted)',
              fontSize: '0.78rem',
              fontWeight: 700,
              cursor: 'pointer',
              textDecoration: 'underline',
              textUnderlineOffset: '3px',
              padding: '4px 6px',
              letterSpacing: '0.02em',
            }}
          >
            📺 Soy el host
          </button>
        </div>

        {/* ESCENARIO HEROICO 3D DEL PERSONAJE + COLOR DE KIMONO */}
        <div
          key={focused.id}
          className="pixel-panel anime-speedlines anim-pop"
          style={{
            borderColor: selectedOutfitHex,
            borderWidth: 3,
            padding: '16px 14px 18px',
            textAlign: 'center',
          }}
        >
          {focusedTaken && (
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 4 }}>
              <span className="pixel-badge" style={{ color: 'var(--gold)' }}>
                YA EN SALA
              </span>
            </div>
          )}

          <div
            style={
              {
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                marginBottom: 14,
                '--fighter-color': selectedOutfitHex,
              } as React.CSSProperties
            }
          >
            <PixelAvatar
              name={focused.name}
              avatarUrl={focused.avatarFile}
              characterId={focused.id}
              color={selectedOutfitHex}
              size="hero"
              variant="hero"
              bounce
              readyBadge={focusedTaken}
            />
            <div className="fighter-name-3d-overlay" style={{ fontSize: '3.2rem', marginTop: -46 }}>
              {focused.name}
            </div>
          </div>

          {/* SELECTOR DE COLOR DE KIMONO EN TIEMPO REAL */}
          <div
            style={{
              padding: '10px 12px',
              background: 'rgba(4, 10, 22, 0.78)',
              border: '2px solid rgba(148, 215, 255, 0.35)',
              borderRadius: 10,
              marginBottom: 14,
            }}
          >
            <div style={{ fontSize: '0.72rem', color: 'var(--cyan)', fontWeight: 800, marginBottom: 8, letterSpacing: '0.08em' }}>
              🎨 COLOR DE KIMONO: <span style={{ color: '#fff' }}>{activeOutfit.name.toUpperCase()}</span>
            </div>
            <div className="outfit-palette">
              {OUTFIT_COLORS.map((o) => {
                const isActive = o.hex.toLowerCase() === selectedOutfitHex.toLowerCase();
                return (
                  <button
                    key={o.id}
                    type="button"
                    title={o.name}
                    aria-label={o.name}
                    className={`outfit-swatch ${isActive ? 'active' : ''}`}
                    style={{ background: o.hex, color: o.hex }}
                    onClick={() => {
                      sound.playClick();
                      setSelectedOutfitHex(o.hex);
                    }}
                  />
                );
              })}
            </div>
          </div>

          <button
            type="button"
            disabled={joining}
            className={`arcade-btn ${focusedTaken ? 'arcade-btn-gold' : 'arcade-btn-green'} arcade-btn-lg`}
            style={{ width: '100%' }}
            onClick={() => handleSelectCharacter(focused)}
          >
            <span className="font-comic" style={{ fontSize: '1.75rem' }}>
              {joining
                ? 'ENTRANDO...'
                : focusedTaken
                  ? `⚡ SOY ${focused.name} (RECONECTAR)`
                  : `⚡ ¡ELEGIR A ${focused.name}!`}
            </span>
          </button>
        </div>

        {/* BARRA DE PERSONAJES INCLINADA ESTILO JUMP FORCE */}
        <div className="pixel-panel" style={{ padding: '12px 10px' }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 4,
              paddingInline: 6,
            }}
          >
            <span className="font-display" style={{ fontSize: '0.78rem', color: 'var(--cyan)' }}>
              DESLIZA Y ELIGE A TU PERSONAJE ({FAMILY_CHARACTERS.length})
            </span>
            <button
              type="button"
              className="arcade-btn arcade-btn-dark arcade-btn-sm"
              style={{ padding: '5px 10px', fontSize: '0.68rem' }}
              onClick={() => {
                sound.playClick();
                setShowGuestForm(true);
              }}
            >
              <span>➕ INVITADO</span>
            </button>
          </div>

          <div className="jf-roster-strip">
            {FAMILY_CHARACTERS.map((char) => {
              const isSelected = char.id === focused.id;
              const isTaken = takenCharIds.has(char.id);
              return (
                <button
                  key={char.id}
                  type="button"
                  className={`jf-roster-tile ${isSelected ? 'active' : ''}`}
                  onClick={() => {
                    sound.playClick();
                    setPreviewCharId(char.id);
                    setSelectedOutfitHex(char.color);
                  }}
                >
                  <div className="jf-roster-tile-inner">
                    <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <PixelAvatar
                        name={char.name}
                        avatarUrl={char.avatarFile}
                        characterId={char.id}
                        color={char.color}
                        size="md"
                        tintKimono={false}
                      />
                    </div>
                    {isTaken && (
                      <div
                        style={{
                          position: 'absolute',
                          top: 5,
                          right: 12,
                          background: '#00e694',
                          color: '#032117',
                          borderRadius: '50%',
                          width: 18,
                          height: 18,
                          fontSize: 11,
                          fontWeight: 900,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        ✓
                      </div>
                    )}
                    <div className="jf-roster-tile-label" style={{ color: isSelected ? '#ffe66d' : '#fff' }}>
                      {char.name}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {showGuestForm && (
          <div className="modal-backdrop" onClick={() => setShowGuestForm(false)}>
            <form
              className="modal-box pixel-panel pixel-panel-gold anim-pop"
              onClick={(e) => e.stopPropagation()}
              onSubmit={handleJoinGuest}
            >
              <div className="font-comic pixel-title-glow" style={{ fontSize: '1.85rem', marginBottom: 12 }}>
                ➕ NUEVO ASPIRANTE INVITADO
              </div>
              <input
                className="arcade-input"
                maxLength={18}
                placeholder="Escribe tu nombre de combate..."
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                autoFocus
                style={{ marginBottom: 14 }}
              />
              <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  className="arcade-btn arcade-btn-dark arcade-btn-sm"
                  onClick={() => setShowGuestForm(false)}
                >
                  <span>CANCELAR</span>
                </button>
                <button
                  type="submit"
                  className="arcade-btn arcade-btn-green arcade-btn-sm"
                  disabled={!guestName.trim() || joining}
                >
                  <span>¡ENTRAR!</span>
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    );
  }

  // ==============================================================
  // PASO 2: JUGADOR CONECTADO (HUD + LOBBY / JUEGO / FINAL)
  // ==============================================================
  const activeGame = room.state.active;
  const showTeamsActive =
    room.status === 'playing' &&
    room.state.show.mixedMode &&
    room.state.show.teams;
  const activeTeamColor =
    activeGame && (activeGame.game === 'dojos' || activeGame.game === 'subasta')
      ? activeGame.teams.fuego.includes(me.id)
        ? TEAM_META.fuego.kimonoHex
        : TEAM_META.rayo.kimonoHex
      : showTeamsActive
        ? room.state.show.teams!.fuego.includes(me.id)
          ? TEAM_META.fuego.kimonoHex
          : TEAM_META.rayo.kimonoHex
        : me.color;

  return (
    <div className={`mobile-container stage-3d ${shaking ? 'fx-screen-shake' : ''}`}>
      <PhaseTransitionCutIn data={mobileCutIn} />
      {/* Mini HUD superior estilo Fighting Game */}
      <div
        className="pixel-panel"
        style={{
          padding: '8px 12px',
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          borderLeft: `5px solid ${activeTeamColor}`,
        }}
      >
        <PixelAvatar
          name={me.name}
          avatarUrl={me.avatar_url}
          characterId={me.character_id}
          color={activeTeamColor}
          size="xs"
          variant="slant"
        />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div className="font-display" style={{ color: '#fff', fontSize: '1rem', textShadow: `0 0 10px ${activeTeamColor}` }}>
            {me.name}
          </div>
          <div style={{ fontSize: '0.7rem', color: 'var(--cyan)', fontWeight: 700 }}>
            NOCHEBUENA FORCE
          </div>
        </div>
        <div className="font-comic" style={{ color: 'var(--gold)', fontSize: '1.6rem', textShadow: '2px 2px 0 #04070f' }}>
          {me.score} PTS
        </div>
      </div>

      {/* LOBBY DE ESPERA (PROTAGONISMO TOTAL DEL PERSONAJE) */}
      {room.status === 'lobby' && (
        <div
          className="pixel-panel pixel-panel-green anime-speedlines anim-pop"
          style={{ textAlign: 'center', padding: '24px 16px' }}
        >
          <div className="comic-stamp" style={{ background: '#00e694', color: '#032117', fontSize: '1.15rem', marginBottom: 10, textShadow: 'none' }}>
            ⚡ ¡LUCHADOR LISTO!
          </div>

          <div
            style={
              {
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                marginBottom: 16,
                '--fighter-color': me.color,
              } as React.CSSProperties
            }
          >
            <PixelAvatar
              name={me.name}
              avatarUrl={me.avatar_url}
              characterId={me.character_id}
              color={me.color}
              size="hero"
              variant="hero"
              bounce
            />
            <div className="fighter-name-3d-overlay" style={{ fontSize: '3.2rem', marginTop: -46 }}>
              {me.name}
            </div>
          </div>

          {/* Cambiar color de kimono en directo en la TV mientras esperan */}
          <div
            style={{
              padding: '10px 12px',
              background: 'rgba(4, 10, 22, 0.78)',
              border: '2px solid rgba(148, 215, 255, 0.35)',
              borderRadius: 10,
              marginBottom: 16,
            }}
          >
            <div style={{ fontSize: '0.72rem', color: 'var(--cyan)', fontWeight: 800, marginBottom: 8 }}>
              🎨 CAMBIA TU KIMONO EN DIRECTO EN LA TELE: <span style={{ color: '#fff' }}>{findOutfitByHex(me.color).name.toUpperCase()}</span>
            </div>
            <div className="outfit-palette">
              {OUTFIT_COLORS.map((o) => {
                const isActive = o.hex.toLowerCase() === me.color.toLowerCase();
                return (
                  <button
                    key={o.id}
                    type="button"
                    title={o.name}
                    aria-label={o.name}
                    className={`outfit-swatch ${isActive ? 'active' : ''}`}
                    style={{ background: o.hex, color: o.hex }}
                    onClick={() => handleLiveOutfitChange(o.hex)}
                  />
                );
              })}
            </div>
          </div>

          <p className="font-display anim-blink" style={{ fontSize: '0.92rem', color: 'var(--cyan)', marginBottom: 18 }}>
            📺 MIRA LA TELE... ESPERANDO AL ANFITRIÓN
          </p>

          <button
            type="button"
            className="arcade-btn arcade-btn-dark arcade-btn-sm"
            onClick={handleChangeCharacter}
          >
            <span>CAMBIAR DE PERSONAJE</span>
          </button>
        </div>
      )}

      {/* EQUIPOS DEL SHOW COMPLETO */}
      {room.status === 'playing' && !room.state.active && room.state.show.mixedMode && room.state.show.phase === 'teams' && room.state.show.teams && (() => {
        const myTeam = room.state.show.teams.fuego.includes(me.id) ? 'fuego' : 'rayo';
        const myMeta = TEAM_META[myTeam];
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
              ¡Estos equipos se mantienen durante todo el Show Completo! Mira la tele para empezar...
            </p>
          </div>
        );
      })()}

      {/* PARTIDA EN CURSO */}
      {room.status === 'playing' && room.state.active && (
        <>
          {room.state.active.game === 'impostor' && (
            <ImpostorMobile
              state={room.state.active}
              me={me}
              players={players}
              hasSubmitted={hasSubmitted}
              totalSeconds={getCurrentTotalSeconds()}
              onSubmit={handleSubmitAnswer}
            />
          )}
          {room.state.active.game === 'torneo' && (
            <TorneoMobile
              state={room.state.active}
              me={me}
              players={players}
              hasSubmitted={hasSubmitted}
              totalSeconds={getCurrentTotalSeconds()}
              onSubmit={handleSubmitAnswer}
            />
          )}
          {room.state.active.game === 'verdad' && (
            <VerdadMobile
              state={room.state.active}
              me={me}
              players={players}
              hasSubmitted={hasSubmitted}
              totalSeconds={getCurrentTotalSeconds()}
              onSubmit={handleSubmitAnswer}
            />
          )}
          {room.state.active.game === 'dojos' && (
            <DojosMobile
              state={room.state.active}
              me={me}
              players={players}
              totalSeconds={getCurrentTotalSeconds()}
              onAction={handleStreamAction}
            />
          )}
          {room.state.active.game === 'subasta' && (
            <SubastaMobile
              state={room.state.active}
              me={me}
              totalSeconds={getCurrentTotalSeconds()}
              onAction={handleStreamAction}
            />
          )}
        </>
      )}

      {/* GALA FINAL */}
      {room.status === 'final' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="pixel-panel pixel-panel-gold anime-speedlines anim-pop" style={{ textAlign: 'center', padding: '24px 16px' }}>
            <div style={{ fontSize: '2.8rem', marginBottom: 6 }}>🏆⚡🎄</div>
            <div className="font-comic pixel-title-glow" style={{ fontSize: '2.2rem', marginBottom: 6 }}>
              ¡FIN DEL COMBATE!
            </div>
            <p style={{ fontSize: '0.95rem', color: '#fff', margin: 0 }}>
              Mira la ceremonia de premios en la tele. ¡Feliz Nochebuena!
            </p>
          </div>
          <ScoreboardView players={players} compact />
        </div>
      )}
    </div>
  );
};
