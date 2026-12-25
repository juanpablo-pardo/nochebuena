import React, { useCallback, useEffect, useRef, useState } from 'react';
import { FAMILY_CHARACTERS } from '../config/family';
import { backend } from '../lib/backend';
import {
  awardTeamMatchPoints,
  buildMixedShowSteps,
  buildVerdadOptions,
  computeFinalAwards,
  createBotSubmissionPayload,
  createDojosGame,
  createImpostorRound,
  createSubastaGame,
  createTorneoRound,
  createVerdadRound,
  getPhaseDurationMs,
  getSubmissionRoundKey,
  prepareDojoTurn,
  prepareSubastaRound,
  resolveImpostorRound,
  resolveTorneoRound,
  resolveVerdadRound,
  SHOW_PLAN_BY_DURATION,
  splitIntoTwoDojos,
  togglePlayerTeam,
} from '../lib/gameEngine';
import { sound } from '../lib/sound';
import { useAutoFitGrid } from '../lib/useAutoFitGrid';
import {
  ActiveGameState,
  EMPTY_STATS,
  GameId,
  PlayMode,
  Player,
  Room,
  RoomSettings,
  RoomState,
  ShowDuration,
  ShowProgress,
  ShowQueueItem,
  Submission,
  TeamId,
  TorneoVariant,
} from '../types/game';
import { PixelAvatar } from '../components/PixelAvatar';
import { QRCodeBox, ScoreboardView, SupabaseConfigModal } from '../components/ArcadeUI';
import { TeamLobbyStage } from '../components/TeamLobbyStage';
import {
  ChallengerCutIn,
  PhaseCutInData,
  PhaseTransitionCutIn,
} from '../components/AnimeFX';
import { ImpostorTv } from './games/ImpostorTv';
import { TorneoTv } from './games/TorneoTv';
import { VerdadTv } from './games/VerdadTv';
import { DojosTv } from './games/DojosTv';
import { SubastaTv } from './games/SubastaTv';

interface HostTvViewProps {
  initialRoom: Room;
  crtEnabled: boolean;
  onToggleCrt: () => void;
  onBackendChanged?: () => void;
  onExit: () => void;
}

export const HostTvView: React.FC<HostTvViewProps> = ({
  initialRoom,
  crtEnabled,
  onToggleCrt,
  onBackendChanged,
  onExit,
}) => {
  const [room, setRoom] = useState<Room>(initialRoom);
  const [players, setPlayers] = useState<Player[]>([]);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [challengerQueue, setChallengerQueue] = useState<Player[]>([]);
  const [phaseCutIn, setPhaseCutIn] = useState<PhaseCutInData | null>(null);
  const [shaking, setShaking] = useState(false);
  const [muted, setMuted] = useState(sound.isMuted());
  const [musicOn, setMusicOn] = useState(sound.isMusicPlaying());
  const [showConfig, setShowConfig] = useState(false);
  const [pendingLaunch, setPendingLaunch] = useState<{
    mode: PlayMode;
    variant?: TorneoVariant;
  } | null>(null);
  const [modalRounds, setModalRounds] = useState<number>(5);
  const [modalDuration, setModalDuration] = useState<ShowDuration>(45);
  const [modalImpostors, setModalImpostors] = useState<1 | 2 | 3 | 4>(1);
  const [busy, setBusy] = useState(false);

  const roomRef = useRef<Room>(room);
  const playersRef = useRef<Player[]>(players);
  const knownPlayerIdsRef = useRef<Set<string>>(new Set());
  const initializedPlayersRef = useRef<boolean>(false);
  const lastPhaseSigRef = useRef<string>('');
  const autoAdvanceLockRef = useRef<string>('');
  const processedActionIdsRef = useRef<Set<string>>(new Set());
  const lobbyArenaRef = useRef<HTMLDivElement | null>(null);
  const lobbyFit = useAutoFitGrid(lobbyArenaRef, players.length, {
    extraHeight: 34,
    minSize: 64,
    maxSize: 340,
    gapX: 10,
    gapY: 8,
  });

  const triggerShake = useCallback(() => {
    setShaking(false);
    window.requestAnimationFrame(() => {
      setShaking(true);
      window.setTimeout(() => setShaking(false), 520);
    });
  }, []);

  roomRef.current = room;
  playersRef.current = players;

  // Auto-descartar el cut-in de Nuevo Aspirante cada 2.5s
  const activeChallenger = challengerQueue[0] || null;
  useEffect(() => {
    if (!activeChallenger) return;
    triggerShake();
    const t = window.setTimeout(() => {
      setChallengerQueue((q) => q.slice(1));
    }, 2500);
    return () => window.clearTimeout(t);
  }, [activeChallenger, triggerShake]);

  // Transiciones 3D automáticas entre fases del juego
  useEffect(() => {
    const active = room.state.active;
    const sig =
      room.status === 'final'
        ? 'final'
        : active
          ? active.game === 'dojos'
            ? `dojos_${active.turnIndex}_${active.phase}`
            : `${active.game}_${'round' in active ? active.round : 0}_${active.phase}`
          : 'lobby';

    if (!lastPhaseSigRef.current) {
      lastPhaseSigRef.current = sig;
      return;
    }
    if (lastPhaseSigRef.current === sig) return;
    lastPhaseSigRef.current = sig;

    let cut: PhaseCutInData | null = null;
    if (room.status === 'final') {
      cut = { id: sig, eyebrow: '🎄 CEREMONIA DE LEYENDAS', title: '¡GRAN FINAL!', accent: '#ffcc33', celebrate: true };
    } else if (active?.game === 'impostor') {
      if (active.phase === 'secret') cut = { id: sig, eyebrow: `📂 ${active.wordEntry.category.toUpperCase()}`, title: '¡MIRA TU PALABRA!', accent: '#00d9ff' };
      if (active.phase === 'clues') cut = { id: sig, eyebrow: '🗣️ EN VOZ ALTA', title: '¡RONDA DE PISTAS!', accent: '#ffcc33' };
      if (active.phase === 'vote') cut = { id: sig, eyebrow: '🚨 ALERTA ROJA', title: '¡SEÑALA AL IMPOSTOR!', accent: '#ff2a55' };
      if (active.phase === 'reveal') cut = { id: sig, eyebrow: '🕵️ SE ACABÓ EL TEATRO', title: '¡DESENMASCARADO!', accent: '#ff2a55', celebrate: true };
    } else if (active?.game === 'torneo') {
      if (active.phase === 'play') {
        cut = active.roundKind === 'trivia'
          ? { id: sig, eyebrow: `🧠 ${active.trivia?.category.toUpperCase() || 'CULTURA'}`, title: '¡A RESPONDER!', accent: '#ffcc33' }
          : { id: sig, eyebrow: `🗳️ RONDA ${active.round}/${active.totalRounds}`, title: '¡A VOTAR!', accent: '#00d9ff' };
      }
      if (active.phase === 'reveal') {
        cut = active.roundKind === 'trivia'
          ? { id: sig, eyebrow: '✅ SOLUCIÓN', title: '¡RESPUESTA CORRECTA!', accent: '#00f5a0', celebrate: true }
          : { id: sig, eyebrow: '👑 VEREDICTO FAMILIAR', title: '¡EL MÁS VOTADO!', accent: '#ffcc33', celebrate: true };
      }
    } else if (active?.game === 'verdad') {
      if (active.phase === 'write') cut = { id: sig, eyebrow: '✍️ MODO ENGAÑO', title: '¡A ESCRIBIR!', accent: '#b54cff' };
      if (active.phase === 'vote') cut = { id: sig, eyebrow: '🔍 NO TE DEJES ENGAÑAR', title: '¿VERDAD O TROLA?!', accent: '#ffcc33' };
      if (active.phase === 'reveal') cut = { id: sig, eyebrow: '🎭 SIN MÁSCARAS', title: '¡LA VERDAD!', accent: '#00f5a0', celebrate: true };
    } else if (active?.game === 'dojos') {
      if (active.phase === 'turn') cut = { id: sig, eyebrow: '⚔️ GUERRA DE DOJOS', title: '¡60 SEGUNDOS!', accent: active.activeTeam === 'fuego' ? '#ff2a55' : '#00b4ff' };
      if (active.phase === 'match_end') cut = { id: sig, eyebrow: '🏆 GUERRA DE DOJOS', title: '¡DOJO CAMPEÓN!', accent: '#ffcc33', celebrate: true };
    } else if (active?.game === 'subasta') {
      if (active.phase === 'challenge') cut = { id: sig, eyebrow: `🎯 OBJETIVO: ${active.currentBid}`, title: '¡A DEMOSTRARLO!', accent: active.leadingTeam === 'fuego' ? '#ff2a55' : '#00b4ff' };
      if (active.phase === 'round_result') cut = { id: sig, eyebrow: '🎯 FIN DE SUBASTA', title: active.lastRoundOutcome?.succeeded ? '¡RETO SUPERADO!' : '¡TIEMPO AGOTADO!', accent: active.lastRoundOutcome?.succeeded ? '#00f5a0' : '#ff2a55', celebrate: active.lastRoundOutcome?.succeeded };
      if (active.phase === 'match_end') cut = { id: sig, eyebrow: '🏆 SUBASTA DE RETOS', title: '¡DOJO CAMPEÓN!', accent: '#ffcc33', celebrate: true };
    }

    if (cut) {
      setPhaseCutIn(cut);
      triggerShake();
      const t = window.setTimeout(() => setPhaseCutIn(null), 1350);
      return () => window.clearTimeout(t);
    }
  }, [room.status, room.state.active, triggerShake]);

  useEffect(() => {
    const unsub = backend.subscribeRoom(
      initialRoom.code,
      {
        onRoom: (r) => setRoom(r),
        onPlayers: (p) => {
          if (!initializedPlayersRef.current) {
            initializedPlayersRef.current = true;
            knownPlayerIdsRef.current = new Set(p.map((x) => x.id));
          } else {
            const newlyJoined = p.filter((x) => !knownPlayerIdsRef.current.has(x.id));
            if (newlyJoined.length > 0) {
              sound.playJoin();
              setChallengerQueue((prev) => [...prev, ...newlyJoined]);
            }
            knownPlayerIdsRef.current = new Set(p.map((x) => x.id));
          }
          setPlayers(p);
        },
        onSubmissions: (s) => setSubmissions(s),
      },
      () => getSubmissionRoundKey(roomRef.current.state.active)
    );
    return () => {
      sound.stopLobbyMusic();
      unsub();
    };
  }, [initialRoom.code]);

  const activeRoundKey = getSubmissionRoundKey(room.state.active);
  const currentSubmissions = activeRoundKey
    ? submissions.filter((s) => s.round_key === activeRoundKey)
    : [];

  useEffect(() => {
    autoAdvanceLockRef.current = '';
    setSubmissions([]);
    if (!activeRoundKey) return;
    void backend.listSubmissions(room.code, activeRoundKey).then(setSubmissions);
  }, [room.code, activeRoundKey]);

  // Auto-envío de Bots Familiares
  useEffect(() => {
    const active = room.state.active;
    if (!active || !activeRoundKey) return;
    const bots = players.filter((p) => p.is_bot);
    if (bots.length === 0) return;

    const timers: number[] = [];
    bots.forEach((bot, idx) => {
      const already = currentSubmissions.some((s) => s.player_id === bot.id);
      if (already) return;
      const t = window.setTimeout(async () => {
        const currentActive = roomRef.current.state.active;
        if (!currentActive) return;
        const gen = createBotSubmissionPayload(currentActive, bot, playersRef.current);
        if (!gen || gen.roundKey !== getSubmissionRoundKey(currentActive)) return;
        await backend.submitAnswer({
          id: `${room.code}_${gen.roundKey}_${bot.id}`,
          room_code: room.code,
          round_key: gen.roundKey,
          player_id: bot.id,
          payload: gen.payload,
          created_at: new Date().toISOString(),
        });
      }, 900 + idx * 550);
      timers.push(t);
    });

    return () => timers.forEach((id) => window.clearTimeout(id));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeRoundKey, room.code, players.length]);

  const settings: RoomSettings = room.state.settings;

  const updateSettings = async (patch: Partial<RoomSettings>) => {
    sound.playClick();
    const nextState: RoomState = {
      ...room.state,
      settings: { ...settings, ...patch },
    };
    const updated = await backend.updateRoom(room.code, { state: nextState });
    setRoom(updated);
  };

  const handleAddBot = async () => {
    sound.playClick();
    const takenIds = new Set(players.map((p) => p.character_id));
    const available = FAMILY_CHARACTERS.filter((c) => !takenIds.has(c.id));
    if (available.length === 0) return;
    const chosen = available[0];
    const botPlayer: Player = {
      id: `${room.code}_${chosen.id}`,
      room_code: room.code,
      character_id: chosen.id,
      name: chosen.name,
      avatar_url: chosen.avatarFile || '',
      tag: chosen.tag,
      color: chosen.color,
      score: 0,
      stats: { ...EMPTY_STATS },
      is_bot: true,
      connected_at: new Date().toISOString(),
    };
    await backend.upsertPlayer(botPlayer);
  };

  const handleKickPlayer = async (playerId: string) => {
    sound.playClick();
    await backend.removePlayer(playerId);
  };

  const buildGameRound = (
    gameId: GameId,
    round: number,
    baseState: RoomState,
    currentPlayers: Player[]
  ): { nextActive: ActiveGameState; usedIds: string[]; usedProtas: string[] } => {
    const usedIds = [...(baseState.usedQuestionIds || [])];
    const usedProtas = [...(baseState.usedProtagonistIds || [])];

    if (gameId === 'impostor') {
      const { state, usedId } = createImpostorRound(
        round,
        baseState.settings.impostorRounds,
        currentPlayers,
        baseState.settings.impostorCount,
        usedIds
      );
      usedIds.push(usedId);
      return { nextActive: state, usedIds, usedProtas };
    }

    if (gameId === 'torneo') {
      const variant: TorneoVariant = baseState.settings.torneoVariant || 'familiar';
      const { state, usedId } = createTorneoRound(
        round,
        baseState.settings.torneoRounds,
        variant,
        usedIds
      );
      usedIds.push(usedId);
      return { nextActive: state, usedIds, usedProtas };
    }

    if (gameId === 'dojos') {
      const state = createDojosGame(currentPlayers, baseState.settings.dojosTurns || 2);
      return { nextActive: state, usedIds, usedProtas };
    }

    if (gameId === 'subasta') {
      const { state, usedId } = createSubastaGame(
        currentPlayers,
        baseState.settings.subastaRounds || 3,
        usedIds
      );
      usedIds.push(usedId);
      return { nextActive: state, usedIds, usedProtas };
    }

    const { state, usedId, protagonistId } = createVerdadRound(
      round,
      baseState.settings.verdadRounds,
      currentPlayers,
      usedIds,
      usedProtas
    );
    usedIds.push(usedId);
    usedProtas.push(protagonistId);
    return { nextActive: state, usedIds, usedProtas };
  };

  const getRoundPresetsForMode = (mode: PlayMode): number[] =>
    mode === 'impostor' || mode === 'dojos' || mode === 'subasta'
      ? [1, 2, 3, 4, 5]
      : [5, 10, 20, 30, 50];

  const openLaunchModal = (mode: PlayMode, variant?: TorneoVariant) => {
    if (players.length < 2 || busy) return;
    sound.playClick();
    const presets = getRoundPresetsForMode(mode);
    const defaultForMode =
      mode === 'impostor'
        ? 3
        : mode === 'dojos'
          ? 2
          : mode === 'subasta'
            ? 3
            : 5;
    const currentRounds =
      mode === 'impostor'
        ? settings.impostorRounds
        : mode === 'torneo'
          ? settings.torneoRounds
          : mode === 'verdad'
            ? settings.verdadRounds
            : mode === 'dojos'
              ? settings.dojosTurns || defaultForMode
              : mode === 'subasta'
                ? settings.subastaRounds || defaultForMode
                : settings.torneoRounds;
    const validPreset = presets.includes(currentRounds) ? currentRounds : defaultForMode;
    setModalRounds(validPreset);
    setModalImpostors(settings.impostorCount || 1);
    setPendingLaunch({ mode, variant });
  };

  const buildMixedShowStepState = (
    step: ShowQueueItem,
    baseState: RoomState,
    showState: ShowProgress,
    currentPlayers: Player[]
  ): { nextActive: ActiveGameState; usedIds: string[]; usedProtas: string[] } => {
    const usedIds = [...(baseState.usedQuestionIds || [])];
    const usedProtas = [...(baseState.usedProtagonistIds || [])];
    const stepNum = showState.currentIndex + 1;
    const totalSteps = showState.steps?.length || 1;
    const teams = showState.teams || splitIntoTwoDojos(currentPlayers);
    const teamScores = showState.teamScores || { fuego: 0, rayo: 0 };

    if (step === 'torneo_familiar' || step === 'torneo_cultura') {
      const variant: TorneoVariant = step === 'torneo_familiar' ? 'familiar' : 'cultura';
      const { state, usedId } = createTorneoRound(stepNum, totalSteps, variant, usedIds);
      usedIds.push(usedId);
      return { nextActive: state, usedIds, usedProtas };
    }

    if (step === 'impostor') {
      const { state, usedId } = createImpostorRound(
        stepNum,
        totalSteps,
        currentPlayers,
        baseState.settings.impostorCount,
        usedIds
      );
      usedIds.push(usedId);
      return { nextActive: state, usedIds, usedProtas };
    }

    if (step === 'verdad') {
      const { state, usedId, protagonistId } = createVerdadRound(
        stepNum,
        totalSteps,
        currentPlayers,
        usedIds,
        usedProtas
      );
      usedIds.push(usedId);
      usedProtas.push(protagonistId);
      return { nextActive: state, usedIds, usedProtas };
    }

    if (step === 'dojos') {
      const baseDojos = createDojosGame(currentPlayers, 1);
      const turnIdx = showState.dojosTurnsPlayed || 0;
      const seeded = {
        ...baseDojos,
        teams,
        teamScores,
        usedSpeakerIds: showState.usedDojoSpeakerIds || [],
        totalTurns: showState.steps?.filter((s) => s === 'dojos').length || 2,
      };
      const { nextState, usedIds: cardIds } = prepareDojoTurn(
        seeded,
        turnIdx,
        usedIds,
        currentPlayers
      );
      usedIds.push(...cardIds);
      return { nextActive: nextState, usedIds, usedProtas };
    }

    // subasta
    const { state: baseSubasta, usedId: initId } = createSubastaGame(
      currentPlayers,
      showState.steps?.filter((s) => s === 'subasta').length || 2,
      usedIds
    );
    const subastaRoundNum = (showState.subastaRoundsPlayed || 0) + 1;
    const seeded = {
      ...baseSubasta,
      teams,
      teamScores,
    };
    const { nextState, usedId } = prepareSubastaRound(seeded, subastaRoundNum, usedIds);
    usedIds.push(usedId || initId);
    return { nextActive: nextState, usedIds, usedProtas };
  };

  const startPlayMode = async (
    mode: PlayMode,
    overrideTorneoVariant?: TorneoVariant,
    overrideRounds?: number,
    overrideImpostorCount?: 1 | 2 | 3 | 4,
    overrideShowDuration?: ShowDuration
  ) => {
    if (players.length < 2) return;
    setBusy(true);
    setPendingLaunch(null);
    sound.stopLobbyMusic();
    setMusicOn(false);
    sound.playFanfare();

    try {
      const isShow = mode === 'show';

      const nextSettings: RoomSettings = {
        ...room.state.settings,
        ...(overrideTorneoVariant ? { torneoVariant: overrideTorneoVariant } : {}),
        ...(overrideImpostorCount ? { impostorCount: overrideImpostorCount } : {}),
        ...(!isShow && overrideRounds
          ? mode === 'impostor'
            ? { impostorRounds: overrideRounds }
            : mode === 'torneo'
              ? { torneoRounds: overrideRounds }
              : mode === 'verdad'
                ? { verdadRounds: overrideRounds }
                : mode === 'dojos'
                  ? { dojosTurns: overrideRounds }
                  : { subastaRounds: overrideRounds }
          : {}),
      };

      const effectiveState: RoomState = {
        ...room.state,
        settings: nextSettings,
      };

      if (isShow) {
        const duration: ShowDuration = overrideShowDuration || 45;
        const steps = buildMixedShowSteps(duration);
        const teams = splitIntoTwoDojos(players);
        const nextState: RoomState = {
          ...effectiveState,
          show: {
            enabled: true,
            mixedMode: true,
            duration,
            phase: 'teams',
            queue: [],
            steps,
            currentIndex: 0,
            teams,
            teamScores: { fuego: 0, rayo: 0 },
            dojosTurnsPlayed: 0,
            subastaRoundsPlayed: 0,
            usedDojoSpeakerIds: [],
          },
          active: null,
          usedQuestionIds: [],
          usedProtagonistIds: [],
          awards: undefined,
        };
        const updated = await backend.updateRoom(room.code, {
          status: 'playing',
          current_game: 'show',
          state: nextState,
        });
        setRoom(updated);
        return;
      }

      const { nextActive, usedIds, usedProtas } = buildGameRound(
        mode,
        1,
        effectiveState,
        players
      );

      const nextState: RoomState = {
        ...effectiveState,
        show: { enabled: false, queue: [mode], currentIndex: 0 },
        active: nextActive,
        usedQuestionIds: usedIds,
        usedProtagonistIds: usedProtas,
        awards: undefined,
      };

      const updated = await backend.updateRoom(room.code, {
        status: 'playing',
        current_game: mode,
        state: nextState,
      });
      setRoom(updated);
    } finally {
      setBusy(false);
    }
  };

  const handleStartMixedShowAfterTeams = async () => {
    const currentRoom = roomRef.current;
    const show = currentRoom.state.show;
    if (!show.mixedMode || !show.steps || show.steps.length === 0) return;
    sound.playClash();
    const firstStep = show.steps[0];
    const nextShow: ShowProgress = { ...show, phase: 'playing', currentIndex: 0 };
    const { nextActive, usedIds, usedProtas } = buildMixedShowStepState(
      firstStep,
      currentRoom.state,
      nextShow,
      playersRef.current
    );
    const updated = await backend.updateRoom(currentRoom.code, {
      state: {
        ...currentRoom.state,
        show: nextShow,
        active: nextActive,
        usedQuestionIds: usedIds,
        usedProtagonistIds: usedProtas,
      },
    });
    setRoom(updated);
  };

  // Acciones de equipos (cambiar jugador de Dojo o remezclar)
  const handleToggleTeamPlayer = async (playerId: string) => {
    const currentRoom = roomRef.current;
    const active = currentRoom.state.active;
    const show = currentRoom.state.show;

    if (!active && show.mixedMode && show.phase === 'teams' && show.teams) {
      sound.playClick();
      const nextTeams = togglePlayerTeam(show.teams, playerId);
      const updated = await backend.updateRoom(currentRoom.code, {
        state: { ...currentRoom.state, show: { ...show, teams: nextTeams } },
      });
      setRoom(updated);
      return;
    }

    if (!active || (active.game !== 'dojos' && active.game !== 'subasta')) return;
    sound.playClick();
    const nextTeams = togglePlayerTeam(active.teams, playerId);
    const updated = await backend.updateRoom(currentRoom.code, {
      state: { ...currentRoom.state, active: { ...active, teams: nextTeams } },
    });
    setRoom(updated);
  };

  const handleShuffleTeams = async () => {
    const currentRoom = roomRef.current;
    const active = currentRoom.state.active;
    const show = currentRoom.state.show;

    if (!active && show.mixedMode && show.phase === 'teams') {
      sound.playClick();
      const nextTeams = splitIntoTwoDojos(playersRef.current);
      const updated = await backend.updateRoom(currentRoom.code, {
        state: { ...currentRoom.state, show: { ...show, teams: nextTeams } },
      });
      setRoom(updated);
      return;
    }

    if (!active || (active.game !== 'dojos' && active.game !== 'subasta')) return;
    sound.playClick();
    const nextTeams = splitIntoTwoDojos(playersRef.current);
    const updated = await backend.updateRoom(currentRoom.code, {
      state: { ...currentRoom.state, active: { ...active, teams: nextTeams } },
    });
    setRoom(updated);
  };

  // Procesar acción en directo de GUERRA DE DOJOS (acertada / pasar / falta)
  const handleDojoAction = useCallback(
    async (action: 'hit' | 'skip' | 'foul', byName?: string) => {
      const currentRoom = roomRef.current;
      const active = currentRoom.state.active;
      if (!active || active.game !== 'dojos' || active.phase !== 'turn') return;

      const card = active.deck[active.cardIndex % Math.max(1, active.deck.length)];
      if (!card) return;

      let nextTurnPoints = active.turnPoints;
      const nextTeamScores = { ...active.teamScores };
      let foulNotice: string | undefined = undefined;

      if (action === 'hit') {
        sound.playSubmit();
        nextTurnPoints += 1;
        nextTeamScores[active.activeTeam] += 1;
      } else if (action === 'foul') {
        sound.playAlarm();
        nextTurnPoints = Math.max(0, nextTurnPoints - 1);
        nextTeamScores[active.activeTeam] = Math.max(0, nextTeamScores[active.activeTeam] - 1);
        foulNotice = `¡FALTA PITADA POR ${(byName || 'RIVAL').toUpperCase()}! (-1 PT)`;
      } else {
        sound.playClick();
      }

      const updated = await backend.updateRoom(currentRoom.code, {
        state: {
          ...currentRoom.state,
          active: {
            ...active,
            cardIndex: active.cardIndex + 1,
            turnPoints: nextTurnPoints,
            teamScores: nextTeamScores,
            turnLog: [...active.turnLog, { word: card.word, outcome: action, byName }],
            lastFoulNotice: foulNotice,
          },
        },
      });
      setRoom(updated);
    },
    []
  );

  // Procesar acción en directo de SUBASTA DE RETOS (subir puja / plantarse / contar)
  const handleSubastaAction = useCallback(
    async (action: 'bid_1' | 'bid_2' | 'pass' | 'count_up' | 'count_down', word?: string) => {
      const currentRoom = roomRef.current;
      const active = currentRoom.state.active;
      if (!active || active.game !== 'subasta') return;

      if (active.phase === 'bid') {
        if (action === 'bid_1' || action === 'bid_2') {
          sound.playSubmit();
          const inc = action === 'bid_2' ? 2 : 1;
          const newLeading: TeamId = active.biddingTurnTeam;
          const nextTurn: TeamId = newLeading === 'fuego' ? 'rayo' : 'fuego';
          const updated = await backend.updateRoom(currentRoom.code, {
            state: {
              ...currentRoom.state,
              active: {
                ...active,
                currentBid: active.currentBid + inc,
                leadingTeam: newLeading,
                biddingTurnTeam: nextTurn,
              },
            },
          });
          setRoom(updated);
          return;
        }
        if (action === 'pass') {
          sound.playClash();
          const speed = currentRoom.state.settings.speed;
          const endsAt = Date.now() + getPhaseDurationMs(30, speed);
          const updated = await backend.updateRoom(currentRoom.code, {
            state: {
              ...currentRoom.state,
              active: {
                ...active,
                phase: 'challenge',
                achievedCount: 0,
                spokenItems: [],
                phaseEndsAt: endsAt,
              },
            },
          });
          setRoom(updated);
          return;
        }
      }

      if (active.phase === 'challenge') {
        const currentItems = active.spokenItems || [];
        if (action === 'count_down') {
          sound.playClick();
          const nextCount = Math.max(0, active.achievedCount - 1);
          const nextItems = currentItems.slice(0, -1);
          const updated = await backend.updateRoom(currentRoom.code, {
            state: {
              ...currentRoom.state,
              active: { ...active, achievedCount: nextCount, spokenItems: nextItems },
            },
          });
          setRoom(updated);
          return;
        }
        if (action === 'count_up') {
          const trimmed = (word || '').trim();
          const nextItems = trimmed ? [...currentItems, trimmed] : currentItems;
          const nextCount = active.achievedCount + 1;
          if (nextCount >= active.currentBid) {
            // ¡Objetivo cumplido instantáneamente!
            sound.playFanfare();
            const pts = active.currentBid * 50;
            const nextScores = {
              ...active.teamScores,
              [active.leadingTeam]: active.teamScores[active.leadingTeam] + pts,
            };
            const updated = await backend.updateRoom(currentRoom.code, {
              state: {
                ...currentRoom.state,
                active: {
                  ...active,
                  phase: 'round_result',
                  achievedCount: nextCount,
                  spokenItems: nextItems,
                  teamScores: nextScores,
                  phaseEndsAt: null,
                  lastRoundOutcome: {
                    bidderTeam: active.leadingTeam,
                    winnerTeam: active.leadingTeam,
                    targetBid: active.currentBid,
                    achieved: nextCount,
                    pointsAwarded: pts,
                    succeeded: true,
                  },
                },
              },
            });
            setRoom(updated);
          } else {
            sound.playSubmit();
            const updated = await backend.updateRoom(currentRoom.code, {
              state: {
                ...currentRoom.state,
                active: { ...active, achievedCount: nextCount, spokenItems: nextItems },
              },
            });
            setRoom(updated);
          }
        }
      }
    },
    []
  );

  // Escuchar acciones en tiempo real enviadas desde los móviles en Guerra de Dojos y Subasta
  useEffect(() => {
    const active = room.state.active;
    if (!active || (active.game !== 'dojos' && active.game !== 'subasta')) return;
    if (currentSubmissions.length === 0) return;

    const sorted = [...currentSubmissions].sort((a, b) =>
      (a.created_at || '').localeCompare(b.created_at || '')
    );

    for (const sub of sorted) {
      if (processedActionIdsRef.current.has(sub.id)) continue;
      processedActionIdsRef.current.add(sub.id);

      const act = String(sub.payload.action || '');
      if (active.game === 'dojos' && active.phase === 'turn') {
        const subCardIdx = Number(sub.payload.cardIndex);
        if (!Number.isNaN(subCardIdx) && subCardIdx !== active.cardIndex) continue;
        if (act === 'hit' || act === 'skip' || act === 'foul') {
          void handleDojoAction(act, String(sub.payload.byName || ''));
          break;
        }
      } else if (active.game === 'subasta') {
        if (active.phase === 'bid' && (act === 'bid_1' || act === 'bid_2' || act === 'pass')) {
          const subBid = Number(sub.payload.currentBid);
          if (!Number.isNaN(subBid) && subBid !== active.currentBid) continue;
          if (sub.payload.byTeam && sub.payload.byTeam !== active.biddingTurnTeam) continue;
          void handleSubastaAction(act);
          break;
        }
        if (active.phase === 'challenge' && act === 'count_up') {
          void handleSubastaAction('count_up');
          break;
        }
      }
    }
  }, [currentSubmissions, room.state.active, handleDojoAction, handleSubastaAction]);

  // Pasar al siguiente turno hablando en voz alta en El Impostor (anotando la palabra que dijo)
  const handleImpostorAdvanceTurn = async (spokenClue?: string) => {
    const currentRoom = roomRef.current;
    const active = currentRoom.state.active;
    if (!active || active.game !== 'impostor' || active.phase !== 'clues' || busy) return;
    sound.playClick();
    const total = Math.max(1, active.turnOrder.length);
    const currentSpeakerId = active.turnOrder[active.currentTurnIndex];
    const nextCluesByPlayer = { ...(active.cluesByPlayer || {}) };
    const cleanClue = (spokenClue || '').trim();
    if (cleanClue && currentSpeakerId) {
      nextCluesByPlayer[currentSpeakerId] = [
        ...(nextCluesByPlayer[currentSpeakerId] || []),
        cleanClue,
      ];
    }
    const nextIdx = (active.currentTurnIndex + 1) % total;
    const nextLap = nextIdx === 0 ? active.clueLap + 1 : active.clueLap;
    const updated = await backend.updateRoom(currentRoom.code, {
      state: {
        ...currentRoom.state,
        active: {
          ...active,
          currentTurnIndex: nextIdx,
          clueLap: nextLap,
          cluesByPlayer: nextCluesByPlayer,
        },
      },
    });
    setRoom(updated);
  };

  const finishCurrentGameOrAdvanceShow = async (
    latestPlayers: Player[],
    showPatch?: Partial<ShowProgress>
  ) => {
    const baseState = roomRef.current.state;
    const show: ShowProgress = { ...baseState.show, ...(showPatch || {}) };

    if (show.enabled && show.mixedMode && show.steps && show.steps.length > 0) {
      if (show.currentIndex + 1 < show.steps.length) {
        const nextIdx = show.currentIndex + 1;
        const nextShow: ShowProgress = { ...show, currentIndex: nextIdx, phase: 'playing' };
        const nextStep = show.steps[nextIdx];
        const { nextActive, usedIds, usedProtas } = buildMixedShowStepState(
          nextStep,
          baseState,
          nextShow,
          latestPlayers
        );
        sound.playFanfare();
        const updated = await backend.updateRoom(room.code, {
          state: {
            ...baseState,
            show: nextShow,
            active: nextActive,
            usedQuestionIds: usedIds,
            usedProtagonistIds: usedProtas,
          },
        });
        setRoom(updated);
        return;
      }

      // Fin del Show Completo: bonus final de equipos antes del podio
      let finalPlayers = latestPlayers;
      if (show.teams && show.teamScores) {
        const teamUpdates = awardTeamMatchPoints(latestPlayers, show.teams, show.teamScores);
        finalPlayers = await persistPlayersUpdate(teamUpdates);
      }
      sound.playFanfare();
      const awards = computeFinalAwards(finalPlayers);
      const updated = await backend.updateRoom(room.code, {
        status: 'final',
        state: {
          ...baseState,
          show,
          active: null,
          awards,
        },
      });
      setRoom(updated);
      return;
    }

    if (show.enabled && show.currentIndex + 1 < show.queue.length) {
      const nextIdx = show.currentIndex + 1;
      const nextGameId = show.queue[nextIdx];
      const { nextActive, usedIds, usedProtas } = buildGameRound(
        nextGameId,
        1,
        baseState,
        latestPlayers
      );
      sound.playFanfare();
      const updated = await backend.updateRoom(room.code, {
        state: {
          ...baseState,
          show: { ...show, currentIndex: nextIdx },
          active: nextActive,
          usedQuestionIds: usedIds,
          usedProtagonistIds: usedProtas,
        },
      });
      setRoom(updated);
      return;
    }

    sound.playFanfare();
    const awards = computeFinalAwards(latestPlayers);
    const updated = await backend.updateRoom(room.code, {
      status: 'final',
      state: {
        ...baseState,
        active: null,
        awards,
      },
    });
    setRoom(updated);
  };

  const persistPlayersUpdate = async (
    updates: { id: string; score: number; stats: Player['stats'] }[]
  ): Promise<Player[]> => {
    await Promise.all(
      updates.map((u) => backend.updatePlayerScoreAndStats(u.id, u.score, u.stats))
    );
    const fresh = await backend.listPlayers(room.code);
    setPlayers(fresh);
    return fresh;
  };

  const handleAdvancePhase = useCallback(async () => {
    if (busy) return;
    const currentRoom = roomRef.current;
    const active = currentRoom.state.active;
    const currentPlayers = playersRef.current;
    if (!active) return;

    setBusy(true);
    try {
      const speed = currentRoom.state.settings.speed;

      if (active.game === 'impostor') {
        if (active.phase === 'intro') {
          sound.playClick();
          const endsAt = Date.now() + getPhaseDurationMs(35, speed);
          const updated = await backend.updateRoom(currentRoom.code, {
            state: { ...currentRoom.state, active: { ...active, phase: 'secret', phaseEndsAt: endsAt } },
          });
          setRoom(updated);
        } else if (active.phase === 'secret') {
          sound.playReveal();
          const updated = await backend.updateRoom(currentRoom.code, {
            state: {
              ...currentRoom.state,
              active: { ...active, phase: 'clues', currentTurnIndex: 0, clueLap: 1, phaseEndsAt: null },
            },
          });
          setRoom(updated);
        } else if (active.phase === 'clues') {
          sound.playAlarm();
          const endsAt = Date.now() + getPhaseDurationMs(30, speed);
          const updated = await backend.updateRoom(currentRoom.code, {
            state: { ...currentRoom.state, active: { ...active, phase: 'vote', phaseEndsAt: endsAt } },
          });
          setRoom(updated);
        } else if (active.phase === 'vote') {
          sound.playAlarm();
          const voteSubs = await backend.listSubmissions(currentRoom.code, `${active.roundKey}_vote`);
          const { nextState, updatedPlayers } = resolveImpostorRound(
            active,
            currentPlayers,
            voteSubs
          );
          await persistPlayersUpdate(updatedPlayers);
          const updated = await backend.updateRoom(currentRoom.code, {
            state: { ...currentRoom.state, active: nextState },
          });
          setRoom(updated);
        } else if (active.phase === 'reveal') {
          sound.playClick();
          const updated = await backend.updateRoom(currentRoom.code, {
            state: { ...currentRoom.state, active: { ...active, phase: 'scoreboard' } },
          });
          setRoom(updated);
        } else if (active.phase === 'scoreboard') {
          if (currentRoom.state.show.mixedMode) {
            await finishCurrentGameOrAdvanceShow(currentPlayers);
          } else if (active.round < active.totalRounds) {
            sound.playClick();
            const { nextActive, usedIds, usedProtas } = buildGameRound(
              'impostor',
              active.round + 1,
              currentRoom.state,
              currentPlayers
            );
            const updated = await backend.updateRoom(currentRoom.code, {
              state: {
                ...currentRoom.state,
                active: nextActive,
                usedQuestionIds: usedIds,
                usedProtagonistIds: usedProtas,
              },
            });
            setRoom(updated);
          } else {
            await finishCurrentGameOrAdvanceShow(currentPlayers);
          }
        }
        return;
      }

      if (active.game === 'torneo') {
        if (active.phase === 'intro') {
          sound.playClick();
          const baseSecs = active.roundKind === 'trivia' ? 28 : 30;
          const endsAt = Date.now() + getPhaseDurationMs(baseSecs, speed);
          const updated = await backend.updateRoom(currentRoom.code, {
            state: { ...currentRoom.state, active: { ...active, phase: 'play', phaseEndsAt: endsAt } },
          });
          setRoom(updated);
        } else if (active.phase === 'play') {
          sound.playFanfare();
          const playSubs = await backend.listSubmissions(currentRoom.code, `${active.roundKey}_play`);
          const { nextState, updatedPlayers } = resolveTorneoRound(
            active,
            currentPlayers,
            playSubs
          );
          await persistPlayersUpdate(updatedPlayers);
          const updated = await backend.updateRoom(currentRoom.code, {
            state: { ...currentRoom.state, active: nextState },
          });
          setRoom(updated);
        } else if (active.phase === 'reveal') {
          sound.playClick();
          const updated = await backend.updateRoom(currentRoom.code, {
            state: { ...currentRoom.state, active: { ...active, phase: 'scoreboard' } },
          });
          setRoom(updated);
        } else if (active.phase === 'scoreboard') {
          if (currentRoom.state.show.mixedMode) {
            await finishCurrentGameOrAdvanceShow(currentPlayers);
          } else if (active.round < active.totalRounds) {
            sound.playClick();
            const { nextActive, usedIds, usedProtas } = buildGameRound(
              'torneo',
              active.round + 1,
              currentRoom.state,
              currentPlayers
            );
            const updated = await backend.updateRoom(currentRoom.code, {
              state: {
                ...currentRoom.state,
                active: nextActive,
                usedQuestionIds: usedIds,
                usedProtagonistIds: usedProtas,
              },
            });
            setRoom(updated);
          } else {
            await finishCurrentGameOrAdvanceShow(currentPlayers);
          }
        }
        return;
      }

      // ---------- JUEGO 4: GUERRA DE DOJOS ----------
      if (active.game === 'dojos') {
        if (active.phase === 'teams') {
          sound.playClash();
          const { nextState, usedIds } = prepareDojoTurn(
            active,
            0,
            currentRoom.state.usedQuestionIds || [],
            currentPlayers
          );
          const updated = await backend.updateRoom(currentRoom.code, {
            state: {
              ...currentRoom.state,
              active: nextState,
              usedQuestionIds: [...(currentRoom.state.usedQuestionIds || []), ...usedIds],
            },
          });
          setRoom(updated);
        } else if (active.phase === 'ready') {
          sound.playReveal();
          const endsAt = Date.now() + getPhaseDurationMs(60, speed);
          const updated = await backend.updateRoom(currentRoom.code, {
            state: { ...currentRoom.state, active: { ...active, phase: 'turn', phaseEndsAt: endsAt } },
          });
          setRoom(updated);
        } else if (active.phase === 'turn') {
          sound.playAlarm();
          const updated = await backend.updateRoom(currentRoom.code, {
            state: { ...currentRoom.state, active: { ...active, phase: 'turn_summary', phaseEndsAt: null } },
          });
          setRoom(updated);
        } else if (active.phase === 'turn_summary') {
          if (currentRoom.state.show.mixedMode) {
            const show = currentRoom.state.show;
            await finishCurrentGameOrAdvanceShow(currentPlayers, {
              teamScores: active.teamScores,
              dojosTurnsPlayed: (show.dojosTurnsPlayed || 0) + 1,
              usedDojoSpeakerIds: [...(show.usedDojoSpeakerIds || []), active.speakerId],
            });
          } else if (active.turnIndex + 1 < active.totalTurns) {
            sound.playClick();
            const { nextState, usedIds } = prepareDojoTurn(
              active,
              active.turnIndex + 1,
              currentRoom.state.usedQuestionIds || [],
              currentPlayers
            );
            const updated = await backend.updateRoom(currentRoom.code, {
              state: {
                ...currentRoom.state,
                active: nextState,
                usedQuestionIds: [...(currentRoom.state.usedQuestionIds || []), ...usedIds],
              },
            });
            setRoom(updated);
          } else {
            sound.playFanfare();
            const updates = awardTeamMatchPoints(currentPlayers, active.teams, active.teamScores);
            await persistPlayersUpdate(updates);
            const updated = await backend.updateRoom(currentRoom.code, {
              state: { ...currentRoom.state, active: { ...active, phase: 'match_end' } },
            });
            setRoom(updated);
          }
        } else if (active.phase === 'match_end') {
          await finishCurrentGameOrAdvanceShow(currentPlayers);
        }
        return;
      }

      // ---------- JUEGO 5: SUBASTA DE RETOS ----------
      if (active.game === 'subasta') {
        if (active.phase === 'teams') {
          sound.playReveal();
          const updated = await backend.updateRoom(currentRoom.code, {
            state: { ...currentRoom.state, active: { ...active, phase: 'bid' } },
          });
          setRoom(updated);
        } else if (active.phase === 'challenge') {
          // Tiempo agotado o finalizado manualmente
          const succeeded = active.achievedCount >= active.currentBid;
          const rival: TeamId = active.leadingTeam === 'fuego' ? 'rayo' : 'fuego';
          const winnerTeam: TeamId = succeeded ? active.leadingTeam : rival;
          const pts = active.currentBid * 50;
          const nextScores = {
            ...active.teamScores,
            [winnerTeam]: active.teamScores[winnerTeam] + pts,
          };
          if (succeeded) sound.playFanfare();
          else sound.playAlarm();

          const updated = await backend.updateRoom(currentRoom.code, {
            state: {
              ...currentRoom.state,
              active: {
                ...active,
                phase: 'round_result',
                teamScores: nextScores,
                phaseEndsAt: null,
                lastRoundOutcome: {
                  bidderTeam: active.leadingTeam,
                  winnerTeam,
                  targetBid: active.currentBid,
                  achieved: active.achievedCount,
                  pointsAwarded: pts,
                  succeeded,
                },
              },
            },
          });
          setRoom(updated);
        } else if (active.phase === 'round_result') {
          if (currentRoom.state.show.mixedMode) {
            const show = currentRoom.state.show;
            await finishCurrentGameOrAdvanceShow(currentPlayers, {
              teamScores: active.teamScores,
              subastaRoundsPlayed: (show.subastaRoundsPlayed || 0) + 1,
            });
          } else if (active.round < active.totalRounds) {
            sound.playClick();
            const { nextState, usedId } = prepareSubastaRound(
              active,
              active.round + 1,
              currentRoom.state.usedQuestionIds || []
            );
            const updated = await backend.updateRoom(currentRoom.code, {
              state: {
                ...currentRoom.state,
                active: nextState,
                usedQuestionIds: [...(currentRoom.state.usedQuestionIds || []), usedId],
              },
            });
            setRoom(updated);
          } else {
            sound.playFanfare();
            const updates = awardTeamMatchPoints(currentPlayers, active.teams, active.teamScores);
            await persistPlayersUpdate(updates);
            const updated = await backend.updateRoom(currentRoom.code, {
              state: { ...currentRoom.state, active: { ...active, phase: 'match_end' } },
            });
            setRoom(updated);
          }
        } else if (active.phase === 'match_end') {
          await finishCurrentGameOrAdvanceShow(currentPlayers);
        }
        return;
      }

      if (active.game === 'verdad') {
        if (active.phase === 'intro') {
          sound.playClick();
          const endsAt = Date.now() + getPhaseDurationMs(60, speed);
          const updated = await backend.updateRoom(currentRoom.code, {
            state: { ...currentRoom.state, active: { ...active, phase: 'write', phaseEndsAt: endsAt } },
          });
          setRoom(updated);
        } else if (active.phase === 'write') {
          sound.playReveal();
          const writeSubs = await backend.listSubmissions(currentRoom.code, `${active.roundKey}_write`);
          const options = buildVerdadOptions(active, currentPlayers, writeSubs);
          const endsAt = Date.now() + getPhaseDurationMs(40, speed);
          const updated = await backend.updateRoom(currentRoom.code, {
            state: {
              ...currentRoom.state,
              active: { ...active, phase: 'vote', options, phaseEndsAt: endsAt },
            },
          });
          setRoom(updated);
        } else if (active.phase === 'vote') {
          sound.playFanfare();
          const voteSubs = await backend.listSubmissions(currentRoom.code, `${active.roundKey}_vote`);
          const { nextState, updatedPlayers } = resolveVerdadRound(
            active,
            currentPlayers,
            voteSubs
          );
          await persistPlayersUpdate(updatedPlayers);
          const updated = await backend.updateRoom(currentRoom.code, {
            state: { ...currentRoom.state, active: nextState },
          });
          setRoom(updated);
        } else if (active.phase === 'reveal') {
          sound.playClick();
          const updated = await backend.updateRoom(currentRoom.code, {
            state: { ...currentRoom.state, active: { ...active, phase: 'scoreboard' } },
          });
          setRoom(updated);
        } else if (active.phase === 'scoreboard') {
          if (currentRoom.state.show.mixedMode) {
            await finishCurrentGameOrAdvanceShow(currentPlayers);
          } else if (active.round < active.totalRounds) {
            sound.playClick();
            const { nextActive, usedIds, usedProtas } = buildGameRound(
              'verdad',
              active.round + 1,
              currentRoom.state,
              currentPlayers
            );
            const updated = await backend.updateRoom(currentRoom.code, {
              state: {
                ...currentRoom.state,
                active: nextActive,
                usedQuestionIds: usedIds,
                usedProtagonistIds: usedProtas,
              },
            });
            setRoom(updated);
          } else {
            await finishCurrentGameOrAdvanceShow(currentPlayers);
          }
        }
      }
    } finally {
      setBusy(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [busy]);

  useEffect(() => {
    const active = room.state.active;
    if (!active || !activeRoundKey || players.length === 0 || busy) return;
    // Guerra de Dojos y Subasta usan flujos de acciones en tiempo real, no 1 envío por jugador
    if (active.game === 'dojos' || active.game === 'subasta') return;

    let expectedCount = players.length;
    if (active.game === 'verdad' && active.phase === 'vote') {
      expectedCount = Math.max(1, players.length - 1);
    }

    const uniqueSubmitters = new Set(
      currentSubmissions
        .filter((s) =>
          active.game === 'verdad' && active.phase === 'vote'
            ? s.player_id !== active.protagonistId
            : true
        )
        .map((s) => s.player_id)
    );

    if (uniqueSubmitters.size >= expectedCount && autoAdvanceLockRef.current !== activeRoundKey) {
      autoAdvanceLockRef.current = activeRoundKey;
      const t = window.setTimeout(() => {
        void handleAdvancePhase();
      }, 950);
      return () => window.clearTimeout(t);
    }
  }, [currentSubmissions, players.length, activeRoundKey, room.state.active, busy, handleAdvancePhase]);

  const handleBackToLobby = async (resetScores = false) => {
    sound.playClick();
    if (resetScores) {
      await backend.resetAllPlayerScores(room.code);
      const fresh = await backend.listPlayers(room.code);
      setPlayers(fresh);
    }
    const updated = await backend.updateRoom(room.code, {
      status: 'lobby',
      current_game: null,
      state: {
        ...room.state,
        active: null,
        awards: undefined,
      },
    });
    setRoom(updated);
  };

  const joinUrl = `${window.location.origin}${window.location.pathname}`;

  const getCurrentTotalSeconds = (): number => {
    const active = room.state.active;
    if (!active) return 30;
    const mult = settings.speed === 'relaxed' ? 1.55 : 1;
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

  const sortedByScore = [...players].sort((a, b) => b.score - a.score);

  return (
    <div className={`tv-container stage-3d ${shaking ? 'fx-screen-shake' : ''}`}>
      {/* Overlays cinematográficos 3D de Nuevo Aspirante y Transiciones de Fase */}
      <ChallengerCutIn
        player={activeChallenger}
        onDone={() => setChallengerQueue((q) => q.slice(1))}
      />
      <PhaseTransitionCutIn data={phaseCutIn} />
      {/* Barra superior HUD estilo Jump Force */}
      <div
        className="pixel-panel"
        style={{
          padding: '6px 14px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 8,
          flexShrink: 0,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
          <span className="comic-hero-title" style={{ fontSize: '1.65rem' }}>
            NOCHEBUENA FORCE
          </span>
          <span className="pixel-badge" style={{ color: 'var(--green)' }}>
            ⚡ {players.length} LUCHADORES
          </span>
          {room.state.show.enabled && room.status === 'playing' && (
            <span className="pixel-badge" style={{ color: 'var(--gold)' }}>
              🌟 SHOW {room.state.show.currentIndex + 1}/{room.state.show.mixedMode ? room.state.show.steps?.length || 1 : 3}
            </span>
          )}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          {room.status === 'lobby' && (
            <button
              type="button"
              className={`arcade-btn arcade-btn-sm ${musicOn ? 'arcade-btn-green' : 'arcade-btn-dark'}`}
              onClick={() => {
                const playing = sound.toggleLobbyMusic();
                setMusicOn(playing);
                if (playing) setMuted(false);
              }}
            >
              <span>{musicOn ? '🎵 MÚSICA ON' : '🎵 MÚSICA'}</span>
            </button>
          )}
          <button
            type="button"
            className="arcade-btn arcade-btn-dark arcade-btn-sm"
            onClick={() => {
              const next = !muted;
              sound.setMuted(next);
              setMuted(next);
              if (next) setMusicOn(false);
            }}
          >
            <span>{muted ? '🔇 SFX' : '🔊 SFX'}</span>
          </button>
          <button
            type="button"
            className="arcade-btn arcade-btn-dark arcade-btn-sm"
            onClick={onToggleCrt}
          >
            <span>{crtEnabled ? '✨ CÓMIC FX ON' : '✨ CÓMIC FX OFF'}</span>
          </button>
          {room.status !== 'lobby' ? (
            <button
              type="button"
              className="arcade-btn arcade-btn-red arcade-btn-sm"
              onClick={() => handleBackToLobby(false)}
            >
              <span>MENÚ LOBBY</span>
            </button>
          ) : (
            <>
              <button
                type="button"
                className="arcade-btn arcade-btn-dark arcade-btn-sm"
                title="Configuración Supabase / Modo Prueba"
                onClick={() => {
                  sound.playClick();
                  setShowConfig(true);
                }}
              >
                <span>⚙️</span>
              </button>
              <button
                type="button"
                className="arcade-btn arcade-btn-dark arcade-btn-sm"
                onClick={onExit}
              >
                <span>SALIR</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* ==========================================================
          ESTADO 1: LOBBY TV — GRAN ARENA ORGÁNICA SIN CAJAS
         ========================================================== */}
      {room.status === 'lobby' && (
        <div className="jf-lobby-stage">
          {/* ZONA PRINCIPAL ABIERTA Y ORGÁNICA: TODOS LOS LUCHADORES EN PANTALLA */}
          <div
            style={{
              minHeight: 0,
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column',
              gap: 'clamp(6px, 1vh, 12px)',
              padding: '2px 4px',
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 8,
                flexShrink: 0,
              }}
            >
              <div>
                <div className="comic-hero-title" style={{ fontSize: 'clamp(1.7rem, 3.4vh, 2.7rem)', lineHeight: 1 }}>
                  ⚡ SALA DE LUCHADORES ({players.length})
                </div>
                <div style={{ fontSize: 'clamp(0.74rem, 1.3vh, 0.88rem)', color: 'var(--text-muted)', fontWeight: 700, marginTop: 2 }}>
                  ¡Escanea el QR con tu móvil para unirte a la batalla!
                </div>
              </div>

              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="arcade-btn arcade-btn-purple arcade-btn-sm"
                  onClick={handleAddBot}
                >
                  <span>🤖 +BOT PRUEBA</span>
                </button>
                {players.some((p) => p.score > 0) && (
                  <button
                    type="button"
                    className="arcade-btn arcade-btn-dark arcade-btn-sm"
                    onClick={() => handleBackToLobby(true)}
                  >
                    <span>🔄 PTS A 0</span>
                  </button>
                )}
              </div>
            </div>

            {players.length === 0 ? (
              <div
                style={{
                  flex: 1,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  textAlign: 'center',
                  padding: '40px 20px',
                  background: 'rgba(4, 10, 22, 0.55)',
                  border: '3px dashed rgba(0, 217, 255, 0.4)',
                  borderRadius: 14,
                  gap: 14,
                }}
              >
                <div className="comic-stamp" style={{ background: '#ffcc33', color: '#04070f', fontSize: '1.3rem', textShadow: 'none' }}>
                  🔥 ¡LA ARENA ESTÁ ABIERTA!
                </div>
                <div className="font-display" style={{ fontSize: '1.35rem', color: '#fff', maxWidth: 520 }}>
                  Escanea el código QR de la derecha con el móvil y elige a tu personaje de la familia
                </div>
                <div style={{ fontSize: '0.88rem', color: 'var(--cyan)', fontWeight: 700 }}>
                  Cada vez que alguien entre aparecerá aquí en grande con su entrada 3D ⚡
                </div>
              </div>
            ) : (
              <div
                ref={lobbyArenaRef}
                style={{
                  flex: 1,
                  minHeight: 0,
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  overflow: 'hidden',
                }}
              >
                <div
                  className="arena-fighters-grid"
                  style={{
                    width: '100%',
                    maxWidth: lobbyFit.rowMaxWidth,
                    gap: `${lobbyFit.gapY}px ${lobbyFit.gapX}px`,
                    padding: 0,
                    overflow: 'visible',
                  }}
                >
                  {players.map((p, idx) => (
                    <div
                      key={p.id}
                      className="arena-fighter-stage"
                      style={
                        {
                          width: lobbyFit.cellWidth,
                          flexShrink: 0,
                          '--fighter-color': p.color,
                          animationDelay: `${(idx % 6) * 0.06}s`,
                          padding: '2px 0 4px',
                        } as React.CSSProperties
                      }
                    >
                      {/* Botón discreto al pasar el ratón para quitar jugador */}
                      <button
                        type="button"
                        className="arena-fighter-kick"
                        onClick={() => handleKickPlayer(p.id)}
                        title={`Quitar a ${p.name}`}
                      >
                        ×
                      </button>

                      {/* Personaje al tamaño MÁXIMO que cabe en la arena */}
                      <PixelAvatar
                        name={p.name}
                        avatarUrl={p.avatar_url}
                        characterId={p.character_id}
                        color={p.color}
                        pixelSize={lobbyFit.avatarSize}
                        variant="hero"
                        bounce
                      />

                      {/* Texto 3D proporcional sobre el personaje */}
                      <div
                        className="fighter-name-3d-overlay"
                        style={{
                          fontSize: lobbyFit.nameFontSize,
                          marginTop: lobbyFit.nameMarginTop,
                        }}
                      >
                        {p.name}
                      </div>

                      {(p.score > 0 || p.is_bot) && (
                        <div className="fighter-pts-pill">
                          {p.score > 0 ? `${p.score} PTS` : ''}
                          {p.score > 0 && p.is_bot ? ' · ' : ''}
                          {p.is_bot ? 'BOT' : ''}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* COLUMNA DERECHA: QR DE UNIÓN + SELECTOR DE BATALLA (SIEMPRE TODO VISIBLE) */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'clamp(6px, 1vh, 12px)', minHeight: 0, overflow: 'hidden' }}>
            {/* Tarjeta QR limpia y adaptable */}
            <div
              className="pixel-panel pixel-panel-cyan"
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: 'clamp(6px, 1vh, 12px)',
                flexShrink: 0,
              }}
            >
              <QRCodeBox url={joinUrl} size={136} />
            </div>

            {/* Selector de Juegos + Ritmo */}
            <div
              className="pixel-panel pixel-panel-gold"
              style={{
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: 'clamp(5px, 0.85vh, 9px)',
                padding: 'clamp(10px, 1.4vh, 16px) clamp(12px, 1.4vw, 16px)',
                flex: 1,
                minHeight: 0,
                overflow: 'hidden',
              }}
            >
              <div className="font-comic pixel-title-glow" style={{ fontSize: 'clamp(1.3rem, 2.5vh, 1.75rem)', lineHeight: 1 }}>
                🔥 ELIGE LA BATALLA
              </div>

              {players.length < 2 && (
                <div
                  style={{
                    padding: '5px 10px',
                    background: 'rgba(255, 204, 51, 0.14)',
                    border: '2px solid var(--gold)',
                    borderRadius: 6,
                    fontSize: '0.72rem',
                    color: 'var(--gold)',
                    fontWeight: 700,
                  }}
                >
                  ⚠️ Mínimo 2 jugadores (o pulsa 🤖 +BOT).
                </div>
              )}

              <button
                type="button"
                disabled={players.length < 2 || busy}
                className="arcade-btn arcade-btn-gold"
                style={{ width: '100%', textAlign: 'left', justifyContent: 'flex-start', padding: 'clamp(7px, 1.1vh, 12px) 14px' }}
                onClick={() => openLaunchModal('show', 'mix')}
              >
                <div style={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                  <span className="font-comic" style={{ fontSize: 'clamp(1.15rem, 2.2vh, 1.48rem)', lineHeight: 1.05 }}>
                    🌟 SHOW COMPLETO FORCE
                  </span>
                  <span style={{ fontSize: 'clamp(0.62rem, 1.1vh, 0.72rem)', fontFamily: 'var(--font-body)', fontWeight: 700, textTransform: 'none' }}>
                    Los 5 juegos mezclados · Equipos fijos · 30/45/60m
                  </span>
                </div>
              </button>

              <button
                type="button"
                disabled={players.length < 2 || busy}
                className="arcade-btn arcade-btn-red"
                style={{ width: '100%', textAlign: 'left', justifyContent: 'flex-start', padding: 'clamp(6px, 0.95vh, 10px) 14px' }}
                onClick={() => openLaunchModal('impostor')}
              >
                <div style={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                  <span style={{ fontSize: 'clamp(0.76rem, 1.4vh, 0.9rem)' }}>🕵️ 1. EL IMPOSTOR (CLÁSICO)</span>
                  <span style={{ fontSize: '0.64rem', fontFamily: 'var(--font-body)', opacity: 0.92, textTransform: 'none' }}>
                    Palabra secreta · Pistas en voz alta
                  </span>
                </div>
              </button>

              {/* Bloque Juego 2 con las 3 versiones del Torneo de los Avatares */}
              <div
                style={{
                  padding: 'clamp(6px, 0.9vh, 9px)',
                  background: 'rgba(0, 180, 255, 0.1)',
                  border: '2px solid var(--cyan)',
                  borderRadius: 8,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 6,
                }}
              >
                <div className="font-display" style={{ fontSize: 'clamp(0.68rem, 1.25vh, 0.8rem)', color: 'var(--cyan)' }}>
                  🗳️ 2. TORNEO DE LOS AVATARES:
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 5 }}>
                  <button
                    type="button"
                    disabled={players.length < 2 || busy}
                    className="arcade-btn arcade-btn-cyan arcade-btn-sm"
                    style={{ padding: 'clamp(6px, 0.9vh, 9px) 4px', fontSize: '0.66rem' }}
                    onClick={() => openLaunchModal('torneo', 'familiar')}
                  >
                    <span>👨‍👩‍👧‍👦 FAMILIAR</span>
                  </button>
                  <button
                    type="button"
                    disabled={players.length < 2 || busy}
                    className="arcade-btn arcade-btn-gold arcade-btn-sm"
                    style={{ padding: 'clamp(6px, 0.9vh, 9px) 4px', fontSize: '0.66rem' }}
                    onClick={() => openLaunchModal('torneo', 'cultura')}
                  >
                    <span>🧠 CULTURA</span>
                  </button>
                  <button
                    type="button"
                    disabled={players.length < 2 || busy}
                    className="arcade-btn arcade-btn-green arcade-btn-sm"
                    style={{ padding: 'clamp(6px, 0.9vh, 9px) 4px', fontSize: '0.66rem' }}
                    onClick={() => openLaunchModal('torneo', 'mix')}
                  >
                    <span>🎲 MIX</span>
                  </button>
                </div>
              </div>

              <button
                type="button"
                disabled={players.length < 2 || busy}
                className="arcade-btn arcade-btn-purple"
                style={{ width: '100%', textAlign: 'left', justifyContent: 'flex-start', padding: 'clamp(6px, 0.95vh, 10px) 14px' }}
                onClick={() => openLaunchModal('verdad')}
              >
                <div style={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                  <span style={{ fontSize: 'clamp(0.76rem, 1.4vh, 0.9rem)' }}>🎭 3. ¿VERDAD O TROLA?</span>
                  <span style={{ fontSize: '0.64rem', fontFamily: 'var(--font-body)', opacity: 0.92, textTransform: 'none' }}>
                    Adivina la verdad + premio 😂
                  </span>
                </div>
              </button>

              {/* BLOQUE MODOS POR EQUIPOS (DOJO FUEGO 🔥 vs DOJO RAYO ⚡) */}
              <div
                style={{
                  padding: 'clamp(6px, 0.9vh, 9px)',
                  background: 'linear-gradient(90deg, rgba(255,42,85,0.16), rgba(0,180,255,0.16))',
                  border: '2px solid var(--gold)',
                  borderRadius: 8,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 6,
                }}
              >
                <div className="font-display" style={{ fontSize: 'clamp(0.66rem, 1.2vh, 0.76rem)', color: 'var(--gold)' }}>
                  🔥⚡ EQUIPOS (ROJO vs AZUL):
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                  <button
                    type="button"
                    disabled={players.length < 2 || busy}
                    className="arcade-btn arcade-btn-red arcade-btn-sm"
                    style={{ padding: 'clamp(6px, 0.9vh, 9px) 6px', flexDirection: 'column', gap: 1 }}
                    onClick={() => openLaunchModal('dojos')}
                  >
                    <span style={{ fontSize: '0.66rem' }}>⚔️ DOJOS</span>
                    <span style={{ fontSize: '0.58rem', fontFamily: 'var(--font-body)', textTransform: 'none', opacity: 0.9 }}>
                      Tabú & Mímica
                    </span>
                  </button>
                  <button
                    type="button"
                    disabled={players.length < 2 || busy}
                    className="arcade-btn arcade-btn-cyan arcade-btn-sm"
                    style={{ padding: 'clamp(6px, 0.9vh, 9px) 6px', flexDirection: 'column', gap: 1 }}
                    onClick={() => openLaunchModal('subasta')}
                  >
                    <span style={{ fontSize: '0.66rem' }}>🎯 SUBASTA</span>
                    <span style={{ fontSize: '0.58rem', fontFamily: 'var(--font-body)', textTransform: 'none', opacity: 0.9 }}>
                      ¿Quién da más?
                    </span>
                  </button>
                </div>
              </div>

              {/* Ajuste de velocidad en la lobby */}
              <div
                style={{
                  padding: 'clamp(5px, 0.8vh, 8px) 10px',
                  background: 'var(--bg-inset)',
                  border: '2px solid var(--border-light)',
                  borderRadius: 6,
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 6,
                }}
              >
                <span style={{ fontSize: '0.7rem', fontWeight: 700 }}>RITMO:</span>
                <div style={{ display: 'flex', gap: 5 }}>
                  <button
                    type="button"
                    className={`arcade-btn arcade-btn-sm ${settings.speed === 'normal' ? 'arcade-btn-green' : 'arcade-btn-dark'}`}
                    style={{ padding: '4px 10px', fontSize: '0.66rem' }}
                    onClick={() => updateSettings({ speed: 'normal' })}
                  >
                    <span>NORMAL</span>
                  </button>
                  <button
                    type="button"
                    className={`arcade-btn arcade-btn-sm ${settings.speed === 'relaxed' ? 'arcade-btn-green' : 'arcade-btn-dark'}`}
                    style={{ padding: '4px 10px', fontSize: '0.66rem' }}
                    onClick={() => updateSettings({ speed: 'relaxed' })}
                  >
                    <span>RELAJADO</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==========================================================
          ESTADO 2: PARTIDA EN CURSO (O EQUIPOS DEL SHOW COMPLETO)
         ========================================================== */}
      {room.status === 'playing' && !room.state.active && room.state.show.mixedMode && room.state.show.phase === 'teams' && room.state.show.teams && (
        <TeamLobbyStage
          title="🌟 SHOW COMPLETO — EQUIPOS"
          subtitle="Estos dos Dojos se mantendrán fijos durante todo el show (Dojo Fuego vs Dojo Rayo con los mismos turnos). ¡Mezclaremos rondas de los 5 juegos!"
          teams={room.state.show.teams}
          players={players}
          onTogglePlayerTeam={handleToggleTeamPlayer}
          onShuffleTeams={handleShuffleTeams}
          onStart={handleStartMixedShowAfterTeams}
        />
      )}

      {room.status === 'playing' && room.state.active && (
        <>
          {room.state.active.game === 'impostor' && (
            <ImpostorTv
              state={room.state.active}
              players={players}
              submissions={currentSubmissions}
              totalSeconds={getCurrentTotalSeconds()}
              onAdvanceTurn={handleImpostorAdvanceTurn}
              onNext={handleAdvancePhase}
            />
          )}
          {room.state.active.game === 'torneo' && (
            <TorneoTv
              state={room.state.active}
              players={players}
              submissions={currentSubmissions}
              totalSeconds={getCurrentTotalSeconds()}
              onNext={handleAdvancePhase}
            />
          )}
          {room.state.active.game === 'verdad' && (
            <VerdadTv
              state={room.state.active}
              players={players}
              submissions={currentSubmissions}
              totalSeconds={getCurrentTotalSeconds()}
              onNext={handleAdvancePhase}
            />
          )}
          {room.state.active.game === 'dojos' && (
            <DojosTv
              state={room.state.active}
              players={players}
              totalSeconds={getCurrentTotalSeconds()}
              onTogglePlayerTeam={handleToggleTeamPlayer}
              onShuffleTeams={handleShuffleTeams}
              onDojoAction={handleDojoAction}
              onNext={handleAdvancePhase}
            />
          )}
          {room.state.active.game === 'subasta' && (
            <SubastaTv
              state={room.state.active}
              players={players}
              totalSeconds={getCurrentTotalSeconds()}
              onTogglePlayerTeam={handleToggleTeamPlayer}
              onShuffleTeams={handleShuffleTeams}
              onSubastaAction={handleSubastaAction}
              onNext={handleAdvancePhase}
            />
          )}
        </>
      )}

      {/* ==========================================================
          ESTADO 3: GALA FINAL DE CAMPEONES
         ========================================================== */}
      {room.status === 'final' && (
        <div className="tv-stage-fill">
          <div className="pixel-panel pixel-panel-gold anime-speedlines anim-pop" style={{ textAlign: 'center', padding: '32px 20px' }}>
            <div className="comic-stamp" style={{ background: '#ffcc33', color: '#04070f', fontSize: '1.2rem', marginBottom: 10, textShadow: 'none' }}>
              🎄 ¡GRAN FINAL DE NOCHEBUENA!
            </div>
            <div className="comic-hero-title" style={{ fontSize: 'clamp(2.2rem, 6vw, 3.8rem)', marginBottom: 28 }}>
              🏆 PODIO DE LEYENDAS
            </div>

            <div
              style={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'flex-end',
                gap: 24,
                flexWrap: 'wrap',
              }}
            >
              {[1, 0, 2].map((rankIdx) => {
                const p = sortedByScore[rankIdx];
                if (!p) return null;
                const height = rankIdx === 0 ? 156 : rankIdx === 1 ? 114 : 88;
                const medal = rankIdx === 0 ? '🥇' : rankIdx === 1 ? '🥈' : '🥉';
                const borderColor = rankIdx === 0 ? 'var(--gold)' : rankIdx === 1 ? '#e2e8f0' : '#ff8c2b';
                return (
                  <div key={p.id} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: rankIdx === 0 ? 225 : 185 }}>
                    <PixelAvatar
                      name={p.name}
                      avatarUrl={p.avatar_url}
                      characterId={p.character_id}
                      color={p.color}
                      size={rankIdx === 0 ? 'xl' : 'lg'}
                      variant="hero"
                      crown={rankIdx === 0}
                      aura={rankIdx === 0}
                      bounce={rankIdx === 0}
                    />
                    <div
                      className="font-comic"
                      style={{
                        marginTop: 12,
                        color: '#fff',
                        fontSize: rankIdx === 0 ? '2.2rem' : '1.7rem',
                        textShadow: `0 3px 0 #04070f, 0 0 18px ${p.color}`,
                      }}
                    >
                      {p.name}
                    </div>
                    <div
                      style={{
                        marginTop: 8,
                        width: '100%',
                        height,
                        background: 'linear-gradient(180deg, rgba(16, 36, 66, 0.94), rgba(5, 10, 22, 0.98))',
                        border: `3px solid ${borderColor}`,
                        borderRadius: '10px 10px 0 0',
                        boxShadow: `0 0 28px color-mix(in srgb, ${borderColor} 35%, transparent)`,
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 4,
                      }}
                    >
                      <div style={{ fontSize: '2.1rem' }}>{medal}</div>
                      <div className="font-comic" style={{ color: 'var(--gold)', fontSize: '2rem' }}>
                        {p.score} PTS
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {room.state.awards && room.state.awards.length > 0 && (
            <div className="pixel-panel pixel-panel-cyan">
              <div className="font-comic pixel-cyan-glow" style={{ textAlign: 'center', fontSize: '2.2rem', marginBottom: 16 }}>
                🎖️ PREMIOS ESPECIALES DE LA GALA
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(275px, 1fr))', gap: 14 }}>
                {room.state.awards.map((award) => {
                  const winner = players.find((p) => p.id === award.winnerId);
                  if (!winner) return null;
                  return (
                    <div
                      key={award.id}
                      className="anim-pop"
                      style={{
                        padding: 16,
                        background: 'linear-gradient(145deg, rgba(14, 30, 56, 0.95), rgba(5, 11, 24, 0.98))',
                        border: `3px solid ${winner.color}`,
                        borderRadius: 10,
                        boxShadow: `0 0 22px color-mix(in srgb, ${winner.color} 28%, transparent), 5px 5px 0 #04070f`,
                        display: 'flex',
                        alignItems: 'center',
                        gap: 14,
                      }}
                    >
                      <PixelAvatar
                        name={winner.name}
                        avatarUrl={winner.avatar_url}
                        characterId={winner.character_id}
                        color={winner.color}
                        size="md"
                        variant="slant"
                      />
                      <div>
                        <div className="font-display" style={{ fontSize: '0.88rem', color: 'var(--gold)' }}>
                          {award.emoji} {award.title}
                        </div>
                        <div className="font-comic" style={{ fontSize: '1.7rem', color: '#fff', textShadow: `0 0 12px ${winner.color}` }}>
                          {winner.name}
                        </div>
                        <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                          {award.subtitle} · <strong style={{ color: 'var(--cyan)' }}>{award.valueLabel}</strong>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <ScoreboardView players={players} title="📊 RANKING COMPLETO DE LA NOCHE" />

          <div style={{ display: 'flex', justifyContent: 'center', gap: 16, flexWrap: 'wrap' }}>
            <button
              type="button"
              className="arcade-btn arcade-btn-green arcade-btn-lg"
              onClick={() => handleBackToLobby(false)}
            >
              <span>🎮 JUGAR OTRO JUEGO (MANTENER PUNTOS)</span>
            </button>
            <button
              type="button"
              className="arcade-btn arcade-btn-gold arcade-btn-lg"
              onClick={() => handleBackToLobby(true)}
            >
              <span>🔄 NUEVA BATALLA DESDE 0</span>
            </button>
          </div>
        </div>
      )}

      {pendingLaunch && (
        <div className="modal-backdrop" onClick={() => setPendingLaunch(null)}>
          <div
            className="modal-box pixel-panel pixel-panel-gold anime-speedlines anim-pop"
            style={{
              maxWidth: 660,
              padding: 'clamp(14px, 2.2vh, 26px) clamp(18px, 2.6vw, 28px)',
              textAlign: 'center',
              overflow: 'hidden',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="comic-stamp" style={{ background: '#ffcc33', color: '#04070f', fontSize: 'clamp(0.88rem, 1.5vh, 1.1rem)', marginBottom: 'clamp(6px, 1vh, 10px)', textShadow: 'none' }}>
              ⚙️ CONFIGURAR PARTIDA
            </div>

            <div className="comic-hero-title" style={{ fontSize: 'clamp(1.7rem, 3.6vh, 2.7rem)', marginBottom: 'clamp(10px, 1.8vh, 18px)', lineHeight: 1.05 }}>
              {pendingLaunch.mode === 'show'
                ? '🌟 SHOW COMPLETO FORCE'
                : pendingLaunch.mode === 'impostor'
                  ? '🕵️ EL IMPOSTOR'
                  : pendingLaunch.mode === 'torneo'
                    ? pendingLaunch.variant === 'cultura'
                      ? '🧠 TORNEO CULTURA GENERAL'
                      : pendingLaunch.variant === 'mix'
                        ? '🎲 TORNEO MIX'
                        : '👨‍👩‍👧‍👦 TORNEO FAMILIAR'
                    : pendingLaunch.mode === 'verdad'
                      ? '🎭 ¿VERDAD O TROLA?'
                      : pendingLaunch.mode === 'dojos'
                        ? '⚔️ GUERRA DE DOJOS'
                        : '🎯 SUBASTA DE RETOS'}
            </div>

            {/* Selector de duración (Show Completo) o número de preguntas/rondas */}
            {pendingLaunch.mode === 'show' ? (
              <div style={{ marginBottom: 'clamp(10px, 1.8vh, 18px)' }}>
                <div className="font-display" style={{ fontSize: 'clamp(0.86rem, 1.5vh, 1.02rem)', color: 'var(--cyan)', marginBottom: 'clamp(6px, 1vh, 10px)' }}>
                  ⏱️ ¿CUÁNTO QUERÉIS QUE DURE EL SHOW?
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
                  {([30, 45, 60] as ShowDuration[]).map((dur) => {
                    const active = modalDuration === dur;
                    const plan = SHOW_PLAN_BY_DURATION[dur];
                    const totalSteps =
                      plan.familiar +
                      plan.cultura +
                      plan.impostor +
                      plan.verdad +
                      plan.dojosTurns +
                      plan.subastaRounds;
                    return (
                      <button
                        key={dur}
                        type="button"
                        className={`arcade-btn ${active ? 'arcade-btn-gold' : 'arcade-btn-dark'}`}
                        style={{ padding: 'clamp(8px, 1.4vh, 14px) 6px', flexDirection: 'column', gap: 2 }}
                        onClick={() => {
                          sound.playClick();
                          setModalDuration(dur);
                        }}
                      >
                        <span className="font-comic" style={{ fontSize: 'clamp(1.35rem, 2.8vh, 1.85rem)', lineHeight: 1.05 }}>
                          {plan.label}
                        </span>
                        <span style={{ fontSize: '0.64rem', fontFamily: 'var(--font-body)', fontWeight: 700, opacity: 0.9 }}>
                          {totalSteps} rondas mezcladas
                        </span>
                      </button>
                    );
                  })}
                </div>
                {(() => {
                  const p = SHOW_PLAN_BY_DURATION[modalDuration];
                  return (
                    <div
                      style={{
                        marginTop: 'clamp(6px, 1vh, 10px)',
                        padding: 'clamp(6px, 1vh, 10px) 10px',
                        borderRadius: 8,
                        background: 'rgba(6, 14, 29, 0.78)',
                        border: '2px solid rgba(120, 190, 255, 0.25)',
                        fontSize: 'clamp(0.7rem, 1.3vh, 0.82rem)',
                        color: 'var(--text-muted)',
                        fontWeight: 700,
                        lineHeight: 1.38,
                      }}
                    >
                      👨‍👩‍👧‍👦 {p.familiar} Familiar · 🧠 {p.cultura} Cultura · 🕵️ {p.impostor} Impostor · 🎭 {p.verdad} Verdad/Trola · ⚔️ {p.dojosTurns} turnos Dojos · 🎯 {p.subastaRounds} rondas Subasta
                    </div>
                  );
                })()}
              </div>
            ) : (
              <div style={{ marginBottom: 'clamp(10px, 1.8vh, 18px)' }}>
                <div className="font-display" style={{ fontSize: 'clamp(0.86rem, 1.5vh, 1.02rem)', color: 'var(--cyan)', marginBottom: 'clamp(6px, 1vh, 10px)' }}>
                  {pendingLaunch.mode === 'dojos'
                    ? '¿CUÁNTAS RONDAS POR EQUIPO?'
                    : pendingLaunch.mode === 'subasta'
                      ? '¿CUÁNTAS RONDAS DE SUBASTA?'
                      : pendingLaunch.mode === 'impostor'
                        ? '¿CUÁNTAS RONDAS DE IMPOSTOR?'
                        : '¿CUÁNTAS PREGUNTAS QUERÉIS JUGAR?'}
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 8 }}>
                  {getRoundPresetsForMode(pendingLaunch.mode).map((count) => {
                    const active = modalRounds === count;
                    return (
                      <button
                        key={count}
                        type="button"
                        className={`arcade-btn ${active ? 'arcade-btn-gold' : 'arcade-btn-dark'}`}
                        style={{ padding: 'clamp(8px, 1.4vh, 14px) 6px' }}
                        onClick={() => {
                          sound.playClick();
                          setModalRounds(count);
                        }}
                      >
                        <span className="font-comic" style={{ fontSize: 'clamp(1.4rem, 2.8vh, 1.9rem)' }}>
                          {count}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Selector de número de impostores (solo para Impostor y Show Completo): 1, 2, 3, 4 */}
            {(pendingLaunch.mode === 'impostor' || pendingLaunch.mode === 'show') && (
              <div style={{ marginBottom: 'clamp(10px, 1.8vh, 20px)' }}>
                <div className="font-display" style={{ fontSize: 'clamp(0.86rem, 1.5vh, 1.02rem)', color: '#ff6b86', marginBottom: 'clamp(6px, 1vh, 10px)' }}>
                  🕵️ ¿CUÁNTOS IMPOSTORES POR RONDA?
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8 }}>
                  {([1, 2, 3, 4] as const).map((n) => {
                    const active = modalImpostors === n;
                    return (
                      <button
                        key={n}
                        type="button"
                        className={`arcade-btn ${active ? 'arcade-btn-red' : 'arcade-btn-dark'}`}
                        style={{ padding: 'clamp(8px, 1.4vh, 12px) 6px' }}
                        onClick={() => {
                          sound.playClick();
                          setModalImpostors(n);
                        }}
                      >
                        <span className="font-comic" style={{ fontSize: 'clamp(1.3rem, 2.6vh, 1.75rem)' }}>
                          {n} {n === 1 ? 'IMP' : 'IMPS'}
                        </span>
                      </button>
                    );
                  })}
                </div>
                {modalImpostors >= players.length && (
                  <div style={{ marginTop: 6, fontSize: '0.74rem', color: 'var(--gold)', fontWeight: 700 }}>
                    ⚠️ Con {players.length} jugadores se dejará al menos 1 inocente.
                  </div>
                )}
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap', marginTop: 4 }}>
              <button
                type="button"
                className="arcade-btn arcade-btn-dark"
                style={{ padding: 'clamp(8px, 1.2vh, 12px) 20px' }}
                onClick={() => {
                  sound.playClick();
                  setPendingLaunch(null);
                }}
              >
                <span>CANCELAR</span>
              </button>
              <button
                type="button"
                disabled={busy}
                className="arcade-btn arcade-btn-green"
                style={{ minWidth: 230, padding: 'clamp(8px, 1.3vh, 14px) 26px' }}
                onClick={() =>
                  void startPlayMode(
                    pendingLaunch.mode,
                    pendingLaunch.variant,
                    modalRounds,
                    pendingLaunch.mode === 'impostor' || pendingLaunch.mode === 'show'
                      ? modalImpostors
                      : undefined,
                    pendingLaunch.mode === 'show' ? modalDuration : undefined
                  )
                }
              >
                <span className="font-comic" style={{ fontSize: 'clamp(1.45rem, 2.8vh, 1.9rem)' }}>
                  ⚡ ¡EMPEZAR PARTIDA! ▶
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      {showConfig && (
        <SupabaseConfigModal
          onClose={() => setShowConfig(false)}
          onSaved={() => {
            onBackendChanged?.();
          }}
        />
      )}
    </div>
  );
};
