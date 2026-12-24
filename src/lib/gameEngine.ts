import { FAMILY_CHARACTERS } from '../config/family';
import {
  DOJO_WORD_CARDS,
  IMPOSTOR_WORDS,
  SUBASTA_CATEGORIES,
  TORNEO_PROMPTS,
  TRIVIA_QUESTIONS,
  VERDAD_PROMPTS,
} from '../config/questions';
import {
  ActiveGameState,
  DojoChallengeStyle,
  DojosState,
  FamilyCharacter,
  FinalAward,
  ImpostorState,
  Player,
  PlayerStats,
  ShowDuration,
  ShowQueueItem,
  SpeedPreset,
  SubastaState,
  Submission,
  TeamId,
  TorneoState,
  TorneoVariant,
  VerdadOption,
  VerdadState,
} from '../types/game';

function normalizePlayerName(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLowerCase();
}

function getFamilyMetaForPlayer(
  player: Pick<Player, 'character_id' | 'name'>
): FamilyCharacter | undefined {
  const norm = normalizePlayerName(player.name);
  return FAMILY_CHARACTERS.find(
    (c) => c.id === player.character_id || normalizePlayerName(c.name) === norm
  );
}

export function isYoungChildPlayer(
  player: Pick<Player, 'character_id' | 'name'>
): boolean {
  const meta = getFamilyMetaForPlayer(player);
  return Boolean(meta?.isYoungChild) || normalizePlayerName(player.name) === 'elenita';
}

function isExcludedFromImpostor(
  player: Pick<Player, 'character_id' | 'name'>
): boolean {
  const meta = getFamilyMetaForPlayer(player);
  return (
    Boolean(meta?.isYoungChild) ||
    Boolean(meta?.excludeFromImpostor) ||
    normalizePlayerName(player.name) === 'elenita'
  );
}

function isExcludedFromVerdadProtagonist(
  player: Pick<Player, 'character_id' | 'name'>
): boolean {
  const meta = getFamilyMetaForPlayer(player);
  const norm = normalizePlayerName(player.name);
  return (
    Boolean(meta?.excludeFromVerdadProtagonist) ||
    norm === 'natalia' ||
    norm === 'luisa'
  );
}

export function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function generateRoomCode(): string {
  const festive = ['NOEL', 'PAVO', 'CAVA', 'RENO', 'BOLA', 'BELN', 'MAGO', 'STAR', 'ARBL'];
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  if (Math.random() < 0.35) {
    return festive[Math.floor(Math.random() * festive.length)];
  }
  let code = '';
  for (let i = 0; i < 4; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

export function getPhaseDurationMs(
  baseSeconds: number,
  speed: SpeedPreset
): number {
  const multiplier = speed === 'relaxed' ? 1.55 : 1;
  return Math.round(baseSeconds * multiplier * 1000);
}

// ============================================================
// JUEGO 1: EL IMPOSTOR TRADICIONAL (PALABRA SECRETA)
// ============================================================
export function createImpostorRound(
  round: number,
  totalRounds: number,
  players: Player[],
  impostorCount: 1 | 2 | 3 | 4,
  usedIds: string[]
): { state: ImpostorState; usedId: string } {
  const available = IMPOSTOR_WORDS.filter((w) => !usedIds.includes(w.id));
  const pool = available.length > 0 ? available : IMPOSTOR_WORDS;
  const wordEntry = pool[Math.floor(Math.random() * pool.length)];

  const eligibleImpostors = players.filter((p) => !isExcludedFromImpostor(p));
  const impostorPool = eligibleImpostors.length > 0 ? eligibleImpostors : players;
  const maxAllowed = Math.max(1, Math.min(impostorPool.length, players.length - 1));
  const actualImpostors = Math.min(impostorCount, maxAllowed);
  const shuffledPlayers = shuffle(impostorPool);
  const impostorIds = shuffledPlayers.slice(0, actualImpostors).map((p) => p.id);

  // Orden aleatorio de turnos para dar pistas en voz alta.
  // Intentamos que en el 75% de rondas empiece un inocente para que el impostor pueda escuchar al menos 1 pista.
  let turnOrder = shuffle(players.map((p) => p.id));
  if (
    players.length >= 3 &&
    impostorIds.includes(turnOrder[0]) &&
    Math.random() < 0.75
  ) {
    const firstInnocentIdx = turnOrder.findIndex((id) => !impostorIds.includes(id));
    if (firstInnocentIdx > 0) {
      [turnOrder[0], turnOrder[firstInnocentIdx]] = [
        turnOrder[firstInnocentIdx],
        turnOrder[0],
      ];
    }
  }

  const roundKey = `imp_r${round}_${Date.now().toString(36)}`;
  return {
    usedId: wordEntry.id,
    state: {
      game: 'impostor',
      round,
      totalRounds,
      phase: 'intro',
      roundKey,
      wordEntry,
      impostorIds,
      turnOrder,
      currentTurnIndex: 0,
      clueLap: 1,
      cluesByPlayer: {},
      phaseEndsAt: null,
    },
  };
}

export function resolveImpostorRound(
  state: ImpostorState,
  players: Player[],
  voteSubs: Submission[]
): {
  nextState: ImpostorState;
  updatedPlayers: { id: string; score: number; stats: PlayerStats }[];
} {
  const votesByPlayer: Record<string, string> = {};
  const voteCounts: Record<string, number> = {};
  for (const p of players) voteCounts[p.id] = 0;

  for (const s of voteSubs) {
    const target = String(s.payload.targetId ?? '');
    if (target) {
      votesByPlayer[s.player_id] = target;
      voteCounts[target] = (voteCounts[target] || 0) + 1;
    }
  }

  const maxVotes = Math.max(0, ...Object.values(voteCounts));
  const mostVotedIds =
    maxVotes > 0
      ? Object.keys(voteCounts).filter((id) => voteCounts[id] === maxVotes)
      : [];

  const caughtImpostorIds = state.impostorIds.filter((id) =>
    mostVotedIds.includes(id)
  );
  const escapedImpostorIds = state.impostorIds.filter(
    (id) => !mostVotedIds.includes(id)
  );

  const scoreDeltas: Record<string, number> = {};
  const updatedPlayers: { id: string; score: number; stats: PlayerStats }[] = [];

  for (const p of players) {
    let delta = 0;
    const stats: PlayerStats = { ...p.stats };
    const isImpostor = state.impostorIds.includes(p.id);

    if (isImpostor) {
      if (escapedImpostorIds.includes(p.id)) {
        delta += 250;
        stats.impostorSurvived += 1;
      } else {
        const innocentsWhoMissed = players.filter(
          (other) =>
            !state.impostorIds.includes(other.id) &&
            votesByPlayer[other.id] !== p.id
        ).length;
        delta += innocentsWhoMissed * 40;
      }
    } else {
      const votedFor = votesByPlayer[p.id];
      if (votedFor && state.impostorIds.includes(votedFor)) {
        delta += 175;
        stats.impostorCaught += 1;
      }
    }

    scoreDeltas[p.id] = delta;
    updatedPlayers.push({
      id: p.id,
      score: p.score + delta,
      stats,
    });
  }

  return {
    nextState: {
      ...state,
      phase: 'reveal',
      phaseEndsAt: null,
      reveal: {
        votesByPlayer,
        voteCounts,
        caughtImpostorIds,
        escapedImpostorIds,
        scoreDeltas,
      },
    },
    updatedPlayers,
  };
}

// ============================================================
// JUEGO 2: EL TORNEO DE LOS AVATARES (FAMILIAR / CULTURA / MIX)
// ============================================================
export function createTorneoRound(
  round: number,
  totalRounds: number,
  variant: TorneoVariant,
  usedIds: string[]
): { state: TorneoState; usedId: string } {
  const roundKind: 'familiar' | 'trivia' =
    variant === 'familiar'
      ? 'familiar'
      : variant === 'cultura'
        ? 'trivia'
        : round % 2 === 1
          ? 'familiar'
          : 'trivia';

  if (roundKind === 'familiar') {
    const available = TORNEO_PROMPTS.filter((p) => !usedIds.includes(p.id));
    const pool = available.length > 0 ? available : TORNEO_PROMPTS;
    const chosen = pool[Math.floor(Math.random() * pool.length)];

    return {
      usedId: chosen.id,
      state: {
        game: 'torneo',
        variant,
        roundKind: 'familiar',
        round,
        totalRounds,
        phase: 'intro',
        roundKey: `tor_f_r${round}_${Date.now().toString(36)}`,
        prompt: chosen.prompt,
        phaseEndsAt: null,
      },
    };
  }

  const available = TRIVIA_QUESTIONS.filter((q) => !usedIds.includes(q.id));
  const pool = available.length > 0 ? available : TRIVIA_QUESTIONS;
  const trivia = pool[Math.floor(Math.random() * pool.length)];

  return {
    usedId: trivia.id,
    state: {
      game: 'torneo',
      variant,
      roundKind: 'trivia',
      round,
      totalRounds,
      phase: 'intro',
      roundKey: `tor_t_r${round}_${Date.now().toString(36)}`,
      trivia,
      phaseEndsAt: null,
    },
  };
}

export function resolveTorneoRound(
  state: TorneoState,
  players: Player[],
  subs: Submission[]
): {
  nextState: TorneoState;
  updatedPlayers: { id: string; score: number; stats: PlayerStats }[];
} {
  if (state.roundKind === 'familiar') {
    const voteCounts: Record<string, number> = {};
    const votesByPlayer: Record<string, string> = {};
    for (const p of players) voteCounts[p.id] = 0;

    for (const s of subs) {
      const target = String(s.payload.targetId ?? '');
      if (target) {
        votesByPlayer[s.player_id] = target;
        voteCounts[target] = (voteCounts[target] || 0) + 1;
      }
    }

    const maxVotes = Math.max(0, ...Object.values(voteCounts));
    const winnerIds =
      maxVotes > 0
        ? Object.keys(voteCounts).filter((id) => voteCounts[id] === maxVotes)
        : [];

    const scoreDeltas: Record<string, number> = {};
    const updatedPlayers: { id: string; score: number; stats: PlayerStats }[] = [];

    for (const p of players) {
      const votesReceived = voteCounts[p.id] || 0;
      const delta = votesReceived * 100;
      const stats: PlayerStats = { ...p.stats };
      stats.timesVoted += votesReceived;
      if (winnerIds.includes(p.id)) {
        stats.duelsWon += 1;
      }
      scoreDeltas[p.id] = delta;
      updatedPlayers.push({ id: p.id, score: p.score + delta, stats });
    }

    return {
      nextState: {
        ...state,
        phase: 'reveal',
        phaseEndsAt: null,
        reveal: {
          kind: 'familiar',
          voteCounts,
          votesByPlayer,
          winnerIds,
          scoreDeltas,
        },
      },
      updatedPlayers,
    };
  }

  // Modo CULTURA GENERAL (Trivia)
  const correctIdx = state.trivia?.correctIndex ?? 0;
  const answersByPlayer: Record<string, number> = {};
  const optionCounts: [number, number, number, number] = [0, 0, 0, 0];

  // Ordenar envíos por velocidad para bonus de rapidez
  const sortedSubs = [...subs].sort((a, b) =>
    (a.created_at || '').localeCompare(b.created_at || '')
  );

  const correctOrder: string[] = [];
  for (const s of sortedSubs) {
    const optIdx = Number(s.payload.optionIndex);
    if (Number.isInteger(optIdx) && optIdx >= 0 && optIdx <= 3) {
      answersByPlayer[s.player_id] = optIdx;
      optionCounts[optIdx] += 1;
      if (optIdx === correctIdx) {
        correctOrder.push(s.player_id);
      }
    }
  }

  const scoreDeltas: Record<string, number> = {};
  const updatedPlayers: { id: string; score: number; stats: PlayerStats }[] = [];

  for (const p of players) {
    let delta = 0;
    const stats: PlayerStats = { ...p.stats };
    const rankPos = correctOrder.indexOf(p.id);
    if (rankPos !== -1) {
      // +200 por acertar + bonus de velocidad (50 al 1º, 30 al 2º, 15 al 3º)
      const speedBonus = rankPos === 0 ? 50 : rankPos === 1 ? 30 : rankPos === 2 ? 15 : 0;
      delta = 200 + speedBonus;
      stats.betsWon += 1;
    }
    scoreDeltas[p.id] = delta;
    updatedPlayers.push({ id: p.id, score: p.score + delta, stats });
  }

  return {
    nextState: {
      ...state,
      phase: 'reveal',
      phaseEndsAt: null,
      reveal: {
        kind: 'trivia',
        answersByPlayer,
        optionCounts,
        correctPlayerIds: correctOrder,
        scoreDeltas,
      },
    },
    updatedPlayers,
  };
}

// ============================================================
// JUEGO 3: ¿VERDAD O TROLA? (FIBBAGE FAMILIAR)
// ============================================================
export function createVerdadRound(
  round: number,
  totalRounds: number,
  players: Player[],
  usedQuestionIds: string[],
  usedProtagonistIds: string[]
): { state: VerdadState; usedId: string; protagonistId: string } {
  const eligibleProtas = players.filter(
    (p) => !isExcludedFromVerdadProtagonist(p)
  );
  const basePool = eligibleProtas.length > 0 ? eligibleProtas : players;
  const availableProtas = basePool.filter(
    (p) => !usedProtagonistIds.includes(p.id)
  );
  const protaPool = availableProtas.length > 0 ? availableProtas : basePool;
  const protagonist = protaPool[Math.floor(Math.random() * protaPool.length)];

  const availableQ = VERDAD_PROMPTS.filter((q) => !usedQuestionIds.includes(q.id));
  const qPool = availableQ.length > 0 ? availableQ : VERDAD_PROMPTS;
  const chosenQ = qPool[Math.floor(Math.random() * qPool.length)];

  const promptText = chosenQ.template.replace(/\{NAME\}/g, protagonist.name.toUpperCase());

  return {
    usedId: chosenQ.id,
    protagonistId: protagonist.id,
    state: {
      game: 'verdad',
      round,
      totalRounds,
      phase: 'intro',
      roundKey: `ver_r${round}_${Date.now().toString(36)}`,
      protagonistId: protagonist.id,
      promptText,
      quickIdeas: chosenQ.quickIdeas,
      phaseEndsAt: null,
    },
  };
}

export function buildVerdadOptions(
  state: VerdadState,
  players: Player[],
  writeSubs: Submission[]
): VerdadOption[] {
  const mapByNormalized = new Map<string, VerdadOption>();

  const protaSub = writeSubs.find((s) => s.player_id === state.protagonistId);
  const protaRaw = String(protaSub?.payload.text ?? '').trim();
  const truthText = protaRaw || state.quickIdeas[0] || 'Algo muy secreto';

  const truthNorm = truthText.toLowerCase().replace(/\s+/g, ' ');
  mapByNormalized.set(truthNorm, {
    id: 'opt_truth',
    text: truthText,
    isTruth: true,
    authorIds: [state.protagonistId],
  });

  let fakeCounter = 1;
  for (const s of writeSubs) {
    if (s.player_id === state.protagonistId) continue;
    const raw = String(s.payload.text ?? '').trim();
    if (!raw) continue;
    const norm = raw.toLowerCase().replace(/\s+/g, ' ');
    const existing = mapByNormalized.get(norm);
    if (existing) {
      if (!existing.authorIds.includes(s.player_id)) {
        existing.authorIds.push(s.player_id);
      }
    } else {
      mapByNormalized.set(norm, {
        id: `opt_fake_${fakeCounter++}`,
        text: raw,
        isTruth: false,
        authorIds: [s.player_id],
      });
    }
  }

  const options = Array.from(mapByNormalized.values());
  for (const idea of state.quickIdeas) {
    if (options.length >= Math.min(4, Math.max(2, players.length))) break;
    const norm = idea.toLowerCase();
    if (!mapByNormalized.has(norm)) {
      const opt: VerdadOption = {
        id: `opt_house_${fakeCounter++}`,
        text: idea,
        isTruth: false,
        authorIds: [],
      };
      mapByNormalized.set(norm, opt);
      options.push(opt);
    }
  }

  return shuffle(options);
}

export function resolveVerdadRound(
  state: VerdadState,
  players: Player[],
  voteSubs: Submission[]
): {
  nextState: VerdadState;
  updatedPlayers: { id: string; score: number; stats: PlayerStats }[];
} {
  const options = state.options || [];
  const truthOpt = options.find((o) => o.isTruth);
  const truthVotesByPlayer: Record<string, string> = {};
  const laughVotesByPlayer: Record<string, string> = {};

  for (const s of voteSubs) {
    if (s.player_id === state.protagonistId) continue;
    if (s.payload.truthOptionId) {
      truthVotesByPlayer[s.player_id] = String(s.payload.truthOptionId);
    }
    if (s.payload.laughOptionId) {
      laughVotesByPlayer[s.player_id] = String(s.payload.laughOptionId);
    }
  }

  const scoreDeltas: Record<string, number> = {};
  for (const p of players) scoreDeltas[p.id] = 0;

  const statsByPlayer: Record<string, PlayerStats> = {};
  for (const p of players) statsByPlayer[p.id] = { ...p.stats };

  for (const [voterId, chosenOptId] of Object.entries(truthVotesByPlayer)) {
    const opt = options.find((o) => o.id === chosenOptId);
    if (!opt) continue;
    if (opt.isTruth || (truthOpt && opt.id === truthOpt.id)) {
      scoreDeltas[voterId] = (scoreDeltas[voterId] || 0) + 200;
      if (statsByPlayer[voterId]) statsByPlayer[voterId].truthsGuessed += 1;
      scoreDeltas[state.protagonistId] = (scoreDeltas[state.protagonistId] || 0) + 75;
    } else {
      for (const authorId of opt.authorIds) {
        if (authorId !== voterId) {
          scoreDeltas[authorId] = (scoreDeltas[authorId] || 0) + 125;
          if (statsByPlayer[authorId]) statsByPlayer[authorId].liesFooled += 1;
        }
      }
    }
  }

  for (const [voterId, laughOptId] of Object.entries(laughVotesByPlayer)) {
    const opt = options.find((o) => o.id === laughOptId);
    if (!opt) continue;
    for (const authorId of opt.authorIds) {
      if (authorId !== voterId) {
        scoreDeltas[authorId] = (scoreDeltas[authorId] || 0) + 50;
        if (statsByPlayer[authorId]) statsByPlayer[authorId].laughsReceived += 1;
      }
    }
  }

  const updatedPlayers = players.map((p) => ({
    id: p.id,
    score: p.score + (scoreDeltas[p.id] || 0),
    stats: statsByPlayer[p.id] || p.stats,
  }));

  return {
    nextState: {
      ...state,
      phase: 'reveal',
      phaseEndsAt: null,
      reveal: {
        options,
        truthVotesByPlayer,
        laughVotesByPlayer,
        scoreDeltas,
      },
    },
    updatedPlayers,
  };
}

// ============================================================
// UTILIDADES DE EQUIPOS (DOJO FUEGO 🔥 vs DOJO RAYO ⚡)
// ============================================================
export function splitIntoTwoDojos(players: Player[]): Record<TeamId, string[]> {
  const shuffled = shuffle(players.map((p) => p.id));
  const fuego: string[] = [];
  const rayo: string[] = [];
  shuffled.forEach((id, idx) => {
    if (idx % 2 === 0) fuego.push(id);
    else rayo.push(id);
  });
  return { fuego, rayo };
}

export function togglePlayerTeam(
  teams: Record<TeamId, string[]>,
  playerId: string
): Record<TeamId, string[]> {
  const inFuego = teams.fuego.includes(playerId);
  if (inFuego && teams.fuego.length <= 1) return teams;
  if (!inFuego && teams.rayo.length <= 1) return teams;
  if (inFuego) {
    return {
      fuego: teams.fuego.filter((id) => id !== playerId),
      rayo: [...teams.rayo, playerId],
    };
  }
  return {
    fuego: [...teams.fuego, playerId],
    rayo: teams.rayo.filter((id) => id !== playerId),
  };
}

export function getPlayerTeam(
  teams: Record<TeamId, string[]>,
  playerId: string
): TeamId {
  return teams.fuego.includes(playerId) ? 'fuego' : 'rayo';
}

export function awardTeamMatchPoints(
  players: Player[],
  teams: Record<TeamId, string[]>,
  teamScores: Record<TeamId, number>
): { id: string; score: number; stats: PlayerStats }[] {
  const tie = teamScores.fuego === teamScores.rayo;
  const winnerTeam: TeamId | null = tie
    ? null
    : teamScores.fuego > teamScores.rayo
      ? 'fuego'
      : 'rayo';

  return players.map((p) => {
    const myTeam = getPlayerTeam(teams, p.id);
    const delta = tie ? 200 : myTeam === winnerTeam ? 300 : 100;
    const stats: PlayerStats = { ...p.stats };
    if (myTeam === winnerTeam) {
      stats.duelsWon += 1;
    }
    return { id: p.id, score: p.score + delta, stats };
  });
}

// ============================================================
// JUEGO 4: GUERRA DE DOJOS (TABÚ & MÍMICA POR EQUIPOS)
// ============================================================
const DOJO_STYLE_CYCLE: DojoChallengeStyle[] = ['tabu', 'tabu', 'mimica', 'mimica', 'tres_palabras', 'tres_palabras'];

export function createDojosGame(
  players: Player[],
  roundsPerTeam = 2
): DojosState {
  const teams = splitIntoTwoDojos(players);
  const totalTurns = Math.max(1, roundsPerTeam) * 2;
  const playerById = new Map(players.map((p) => [p.id, p]));
  const firstSpeaker =
    teams.fuego.find((id) => {
      const p = playerById.get(id);
      return !p || !isYoungChildPlayer(p);
    }) ||
    teams.fuego[0] ||
    players[0]?.id ||
    '';
  return {
    game: 'dojos',
    phase: 'teams',
    roundKey: `dojos_init_${Date.now().toString(36)}`,
    teams,
    teamScores: { fuego: 0, rayo: 0 },
    turnIndex: 0,
    totalTurns,
    activeTeam: 'fuego',
    speakerId: firstSpeaker,
    style: 'tabu',
    deck: shuffle(DOJO_WORD_CARDS).slice(0, 20),
    cardIndex: 0,
    turnPoints: 0,
    turnLog: [],
    usedSpeakerIds: [],
    phaseEndsAt: null,
  };
}

export function prepareDojoTurn(
  state: DojosState,
  turnIndex: number,
  usedCardIds: string[],
  players: Player[] = []
): { nextState: DojosState; usedIds: string[] } {
  const activeTeam: TeamId = turnIndex % 2 === 0 ? 'fuego' : 'rayo';
  const roster = state.teams[activeTeam];
  const style = DOJO_STYLE_CYCLE[turnIndex % DOJO_STYLE_CYCLE.length];

  const playerById = new Map(players.map((p) => [p.id, p]));
  const eligibleRoster =
    style === 'mimica'
      ? roster
      : roster.filter((id) => {
          const p = playerById.get(id);
          return !p || !isYoungChildPlayer(p);
        });
  const effectiveRoster = eligibleRoster.length > 0 ? eligibleRoster : roster;

  const unusedSpeakers = effectiveRoster.filter((id) => !state.usedSpeakerIds.includes(id));
  const poolSpeakers = unusedSpeakers.length > 0 ? unusedSpeakers : effectiveRoster;
  const speakerId =
    poolSpeakers[Math.floor(Math.random() * poolSpeakers.length)] ||
    effectiveRoster[0] ||
    '';

  const freshCards = DOJO_WORD_CARDS.filter((c) => !usedCardIds.includes(c.id));
  const deckPool = freshCards.length >= 12 ? freshCards : DOJO_WORD_CARDS;
  const deck = shuffle(deckPool).slice(0, 20);

  return {
    usedIds: deck.slice(0, 8).map((c) => c.id),
    nextState: {
      ...state,
      phase: 'ready',
      turnIndex,
      activeTeam,
      speakerId,
      style,
      deck,
      cardIndex: 0,
      turnPoints: 0,
      turnLog: [],
      lastFoulNotice: undefined,
      usedSpeakerIds: [...state.usedSpeakerIds, speakerId],
      roundKey: `dojos_t${turnIndex}_${Date.now().toString(36)}`,
      phaseEndsAt: null,
    },
  };
}

// ============================================================
// JUEGO 5: SUBASTA DE RETOS ("¿QUIÉN DA MÁS?" POR EQUIPOS)
// ============================================================
export function createSubastaGame(
  players: Player[],
  totalRounds: number,
  usedIds: string[]
): { state: SubastaState; usedId: string } {
  const teams = splitIntoTwoDojos(players);
  const available = SUBASTA_CATEGORIES.filter((c) => !usedIds.includes(c.id));
  const pool = available.length > 0 ? available : SUBASTA_CATEGORIES;
  const category = pool[Math.floor(Math.random() * pool.length)];

  return {
    usedId: category.id,
    state: {
      game: 'subasta',
      phase: 'teams',
      round: 1,
      totalRounds: Math.max(1, totalRounds),
      roundKey: `sub_r1_${Date.now().toString(36)}`,
      teams,
      teamScores: { fuego: 0, rayo: 0 },
      category,
      currentBid: category.minBid,
      leadingTeam: 'fuego',
      biddingTurnTeam: 'rayo',
      achievedCount: 0,
      spokenItems: [],
      phaseEndsAt: null,
    },
  };
}

export function prepareSubastaRound(
  state: SubastaState,
  round: number,
  usedIds: string[]
): { nextState: SubastaState; usedId: string } {
  const available = SUBASTA_CATEGORIES.filter((c) => !usedIds.includes(c.id));
  const pool = available.length > 0 ? available : SUBASTA_CATEGORIES;
  const category = pool[Math.floor(Math.random() * pool.length)];
  const startTeam: TeamId = round % 2 === 1 ? 'fuego' : 'rayo';
  const responderTeam: TeamId = startTeam === 'fuego' ? 'rayo' : 'fuego';

  return {
    usedId: category.id,
    nextState: {
      ...state,
      phase: 'bid',
      round,
      roundKey: `sub_r${round}_${Date.now().toString(36)}`,
      category,
      currentBid: category.minBid,
      leadingTeam: startTeam,
      biddingTurnTeam: responderTeam,
      achievedCount: 0,
      spokenItems: [],
      lastRoundOutcome: undefined,
      phaseEndsAt: null,
    },
  };
}

export const SHOW_PLAN_BY_DURATION: Record<
  ShowDuration,
  {
    label: string;
    familiar: number;
    cultura: number;
    impostor: number;
    verdad: number;
    dojosTurns: number;
    subastaRounds: number;
  }
> = {
  30: {
    label: '30 MIN',
    familiar: 6,
    cultura: 6,
    impostor: 1,
    verdad: 5,
    dojosTurns: 2,
    subastaRounds: 2,
  },
  45: {
    label: '45 MIN',
    familiar: 8,
    cultura: 8,
    impostor: 2,
    verdad: 6,
    dojosTurns: 4,
    subastaRounds: 4,
  },
  60: {
    label: '1 HORA',
    familiar: 11,
    cultura: 11,
    impostor: 3,
    verdad: 7,
    dojosTurns: 4,
    subastaRounds: 4,
  },
};

/**
 * Construye una lista mezclada de rondas individuales de los 5 juegos,
 * evitando que se repita el mismo juego seguido siempre que sea posible.
 */
export function buildMixedShowSteps(duration: ShowDuration): ShowQueueItem[] {
  const plan = SHOW_PLAN_BY_DURATION[duration];
  const raw: ShowQueueItem[] = [
    ...Array<ShowQueueItem>(plan.familiar).fill('torneo_familiar'),
    ...Array<ShowQueueItem>(plan.cultura).fill('torneo_cultura'),
    ...Array<ShowQueueItem>(plan.impostor).fill('impostor'),
    ...Array<ShowQueueItem>(plan.verdad).fill('verdad'),
    ...Array<ShowQueueItem>(plan.dojosTurns).fill('dojos'),
    ...Array<ShowQueueItem>(plan.subastaRounds).fill('subasta'),
  ];

  let best = shuffle(raw);
  let bestClashes = countShowClashes(best);
  for (let attempt = 0; attempt < 40 && bestClashes > 0; attempt++) {
    const candidate = shuffle(raw);
    const clashes = countShowClashes(candidate);
    if (clashes < bestClashes) {
      best = candidate;
      bestClashes = clashes;
    }
  }
  return best;
}

function countShowClashes(steps: ShowQueueItem[]): number {
  let clashes = 0;
  for (let i = 1; i < steps.length; i++) {
    if (steps[i] === steps[i - 1]) clashes += 1;
  }
  return clashes;
}

// ============================================================
// PREMIOS FINALES DE LA GALA DE NOCHEBUENA
// ============================================================
export function computeFinalAwards(players: Player[]): FinalAward[] {
  if (players.length === 0) return [];
  const awards: FinalAward[] = [];

  const pickBest = (selector: (p: Player) => number): Player | null => {
    const sorted = [...players].sort((a, b) => selector(b) - selector(a));
    return selector(sorted[0]) > 0 ? sorted[0] : null;
  };

  const sherlock = pickBest((p) => p.stats.impostorCaught);
  if (sherlock) {
    awards.push({
      id: 'sherlock',
      emoji: '🕵️',
      title: 'SHERLOCK DE LA FAMILIA',
      subtitle: 'Cazador oficial de impostores',
      winnerId: sherlock.id,
      valueLabel: `${sherlock.stats.impostorCaught} cazado(s)`,
    });
  }

  const liar = pickBest((p) => p.stats.liesFooled + p.stats.impostorSurvived * 2);
  if (liar) {
    awards.push({
      id: 'liar',
      emoji: '😈',
      title: 'MEJOR MENTIROSO/A',
      subtitle: 'No te fíes ni de la hora que dice',
      winnerId: liar.id,
      valueLabel: `${liar.stats.liesFooled} engaños · ${liar.stats.impostorSurvived} escapes`,
    });
  }

  const funny = pickBest((p) => p.stats.laughsReceived);
  if (funny) {
    awards.push({
      id: 'funny',
      emoji: '😂',
      title: 'ALMA DE LA FIESTA',
      subtitle: 'El que más risas arrancó en la mesa',
      winnerId: funny.id,
      valueLabel: `${funny.stats.laughsReceived} risas`,
    });
  }

  const brain = pickBest((p) => p.stats.betsWon + p.stats.truthsGuessed);
  if (brain) {
    awards.push({
      id: 'oracle',
      emoji: '🧠',
      title: 'CEREBRITO DE LA MESA',
      subtitle: 'Se sabe todas las respuestas',
      winnerId: brain.id,
      valueLabel: `${brain.stats.betsWon + brain.stats.truthsGuessed} aciertos`,
    });
  }

  const star = pickBest((p) => p.stats.timesVoted);
  if (star) {
    awards.push({
      id: 'star',
      emoji: '👑',
      title: 'PROTAGONISTA DE LA NOCHE',
      subtitle: 'En boca de toda la mesa',
      winnerId: star.id,
      valueLabel: `${star.stats.timesVoted} votos recibidos`,
    });
  }

  return awards;
}

// ============================================================
// BOTS FAMILIARES (para pruebas rápidas o rellenar mesa)
// ============================================================
export function createBotSubmissionPayload(
  active: ActiveGameState,
  bot: Player,
  allPlayers: Player[]
): { roundKey: string; payload: Record<string, unknown> } | null {
  const others = allPlayers.filter((p) => p.id !== bot.id);
  const randomOther = () =>
    others.length > 0
      ? others[Math.floor(Math.random() * others.length)]
      : bot;
  const randomAny = () =>
    allPlayers[Math.floor(Math.random() * allPlayers.length)];

  if (active.game === 'impostor') {
    if (active.phase === 'secret') {
      return { roundKey: `${active.roundKey}_ready`, payload: { ready: true } };
    }
    if (active.phase === 'vote') {
      return {
        roundKey: `${active.roundKey}_vote`,
        payload: { targetId: randomOther().id },
      };
    }
  }

  if (active.game === 'torneo' && active.phase === 'play') {
    if (active.roundKind === 'familiar') {
      return {
        roundKey: `${active.roundKey}_play`,
        payload: { targetId: randomAny().id },
      };
    }
    return {
      roundKey: `${active.roundKey}_play`,
      payload: { optionIndex: Math.floor(Math.random() * 4) },
    };
  }

  if (active.game === 'verdad') {
    if (active.phase === 'write') {
      const ideas = [
        ...active.quickIdeas,
        'Un gorro de Papá Noel con luces',
        'Comerse todos los polvorones',
        'Cantar villancicos en la ducha',
        'Escaparse a la siesta',
      ];
      const text = ideas[Math.floor(Math.random() * ideas.length)];
      return { roundKey: `${active.roundKey}_write`, payload: { text } };
    }
    if (active.phase === 'vote' && bot.id !== active.protagonistId) {
      const opts = (active.options || []).filter((o) => !o.authorIds.includes(bot.id));
      const pool = opts.length > 0 ? opts : active.options || [];
      if (pool.length === 0) return null;
      const chosen = pool[Math.floor(Math.random() * pool.length)];
      const laugh = pool[Math.floor(Math.random() * pool.length)];
      return {
        roundKey: `${active.roundKey}_vote`,
        payload: { truthOptionId: chosen.id, laughOptionId: laugh.id },
      };
    }
  }

  return null;
}

export function getSubmissionRoundKey(active: ActiveGameState | null | undefined): string | null {
  if (!active) return null;
  if (active.game === 'impostor') {
    if (active.phase === 'secret') return `${active.roundKey}_ready`;
    if (active.phase === 'vote') return `${active.roundKey}_vote`;
  }
  if (active.game === 'torneo' && active.phase === 'play') {
    return `${active.roundKey}_play`;
  }
  if (active.game === 'verdad') {
    if (active.phase === 'write') return `${active.roundKey}_write`;
    if (active.phase === 'vote') return `${active.roundKey}_vote`;
  }
  if (active.game === 'dojos' && active.phase === 'turn') {
    return `${active.roundKey}_actions`;
  }
  if (active.game === 'subasta' && (active.phase === 'bid' || active.phase === 'challenge')) {
    return `${active.roundKey}_${active.phase}_actions`;
  }
  return null;
}
