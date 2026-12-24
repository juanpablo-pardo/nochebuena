export type GameId = 'impostor' | 'torneo' | 'verdad' | 'dojos' | 'subasta';
export type PlayMode = GameId | 'show';
export type RoomStatus = 'lobby' | 'playing' | 'final';
export type SpeedPreset = 'normal' | 'relaxed';
export type TeamId = 'fuego' | 'rayo';

export const TEAM_META: Record<
  TeamId,
  { id: TeamId; name: string; emoji: string; kimonoHex: string; accent: string }
> = {
  fuego: {
    id: 'fuego',
    name: 'DOJO FUEGO',
    emoji: '🔥',
    kimonoHex: '#ff2a55',
    accent: '#ff4468',
  },
  rayo: {
    id: 'rayo',
    name: 'DOJO RAYO',
    emoji: '⚡',
    kimonoHex: '#00b4ff',
    accent: '#00d9ff',
  },
};

export interface FamilyCharacter {
  id: string;
  name: string;
  tag: string;
  /** Ruta relativa en public/avatars/... (ej: 'avatars/mama.png'). Si no existe, usa el retrato anime integrado. */
  avatarFile?: string;
  /** Color principal de aura del personaje */
  color: string;
  /** Preset del retrato anime ilustrado por defecto */
  pixelPreset: number;
  /** Poderes / Habilidades graciosas estilo Jump Force */
  abilities?: string[];
  /** Nivel de poder estilo anime */
  powerLevel?: number;
  /** Registro interno silencioso (nunca se muestra en la UI) */
  isYoungChild?: boolean;
  excludeFromImpostor?: boolean;
  excludeFromVerdadProtagonist?: boolean;
}

export interface PlayerStats {
  impostorCaught: number;
  impostorSurvived: number;
  duelsWon: number;
  betsWon: number;
  truthsGuessed: number;
  liesFooled: number;
  laughsReceived: number;
  timesVoted: number;
}

export interface Player {
  id: string;
  room_code: string;
  character_id: string;
  name: string;
  avatar_url: string;
  tag: string;
  color: string;
  score: number;
  stats: PlayerStats;
  is_bot: boolean;
  connected_at: string;
}

export interface Submission {
  id: string;
  room_code: string;
  round_key: string;
  player_id: string;
  payload: Record<string, unknown>;
  created_at: string;
}

// ============================================================
// JUEGO 1: EL IMPOSTOR TRADICIONAL (PALABRA SECRETA vs PALABRA IMPOSTORA)
// ============================================================
export interface ImpostorWordEntry {
  id: string;
  category: string;
  word: string;
  /** Palabra distinta pero relacionada que recibe el impostor (sin saber que lo es) */
  impostorWord: string;
}

export interface ImpostorRevealResult {
  votesByPlayer: Record<string, string>; // voterId -> accusedPlayerId
  voteCounts: Record<string, number>;
  caughtImpostorIds: string[];
  escapedImpostorIds: string[];
  scoreDeltas: Record<string, number>;
}

export interface ImpostorState {
  game: 'impostor';
  round: number;
  totalRounds: number;
  phase: 'intro' | 'secret' | 'clues' | 'vote' | 'reveal' | 'scoreboard';
  roundKey: string;
  wordEntry: ImpostorWordEntry;
  impostorIds: string[];
  /** Orden aleatorio de turnos para decir pistas en voz alta */
  turnOrder: string[];
  /** Índice del jugador actual diciendo pista en voz alta */
  currentTurnIndex: number;
  /** Vuelta actual de pistas (1, 2...) */
  clueLap: number;
  /** Palabras que el anfitrión va anotando para cada jugador en pantalla */
  cluesByPlayer: Record<string, string[]>;
  reveal?: ImpostorRevealResult;
  phaseEndsAt?: number | null;
}

// ============================================================
// JUEGO 2: EL TORNEO DE LOS AVATARES (FAMILIAR / CULTURA / MIX)
// ============================================================
export type TorneoVariant = 'familiar' | 'cultura' | 'mix';

export interface TriviaQuestion {
  id: string;
  category: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  funFact: string;
}

export interface TorneoFamiliarReveal {
  kind: 'familiar';
  voteCounts: Record<string, number>;
  votesByPlayer: Record<string, string>;
  winnerIds: string[];
  scoreDeltas: Record<string, number>;
}

export interface TorneoTriviaReveal {
  kind: 'trivia';
  answersByPlayer: Record<string, number>; // playerId -> option index 0..3
  optionCounts: [number, number, number, number];
  correctPlayerIds: string[];
  scoreDeltas: Record<string, number>;
}

export interface TorneoState {
  game: 'torneo';
  variant: TorneoVariant;
  roundKind: 'familiar' | 'trivia';
  round: number;
  totalRounds: number;
  phase: 'intro' | 'play' | 'reveal' | 'scoreboard';
  roundKey: string;
  /** Para rondas familiares */
  prompt?: string;
  /** Para rondas de cultura general */
  trivia?: TriviaQuestion;
  reveal?: TorneoFamiliarReveal | TorneoTriviaReveal;
  phaseEndsAt?: number | null;
}

// ============================================================
// JUEGO 4 (3º implementado): ¿VERDAD O TROLA? (FIBBAGE FAMILIAR)
// ============================================================
export interface VerdadPrompt {
  id: string;
  /** Usar {NAME} como marcador para el nombre del protagonista */
  template: string;
  /** Ideas rápidas para ayudar a niños o abuelos si se bloquean */
  quickIdeas: string[];
}

export interface VerdadOption {
  id: string;
  text: string;
  isTruth: boolean;
  authorIds: string[]; // puede haber >1 si dos escribieron exactamente lo mismo
}

export interface VerdadRevealResult {
  options: VerdadOption[];
  truthVotesByPlayer: Record<string, string>; // voterId -> optionId
  laughVotesByPlayer: Record<string, string>; // voterId -> optionId
  scoreDeltas: Record<string, number>;
}

export interface VerdadState {
  game: 'verdad';
  round: number;
  totalRounds: number;
  phase: 'intro' | 'write' | 'vote' | 'reveal' | 'scoreboard';
  roundKey: string;
  protagonistId: string;
  promptText: string;
  quickIdeas: string[];
  options?: VerdadOption[];
  reveal?: VerdadRevealResult;
  phaseEndsAt?: number | null;
}

// ============================================================
// JUEGO 4: GUERRA DE DOJOS (TABÚ & MÍMICA POR EQUIPOS)
// ============================================================
export type DojoChallengeStyle = 'tabu' | 'mimica' | 'tres_palabras';

export interface DojoWordCard {
  id: string;
  word: string;
  forbidden: string[];
}

export interface DojoTurnLogItem {
  word: string;
  outcome: 'hit' | 'skip' | 'foul';
  byName?: string;
}

export interface DojosState {
  game: 'dojos';
  phase: 'teams' | 'ready' | 'turn' | 'turn_summary' | 'match_end';
  roundKey: string;
  teams: Record<TeamId, string[]>; // teamId -> playerIds
  teamScores: Record<TeamId, number>;
  turnIndex: number;
  totalTurns: number; // ej. 4 o 6 turnos totales (alternando fuego/rayo)
  activeTeam: TeamId;
  speakerId: string;
  style: DojoChallengeStyle;
  /** Baraja de tarjetas para este turno */
  deck: DojoWordCard[];
  cardIndex: number;
  turnPoints: number;
  turnLog: DojoTurnLogItem[];
  lastFoulNotice?: string;
  usedSpeakerIds: string[];
  phaseEndsAt?: number | null;
}

// ============================================================
// JUEGO 5: SUBASTA DE RETOS ("¿QUIÉN DA MÁS?" POR EQUIPOS)
// ============================================================
export interface SubastaCategory {
  id: string;
  title: string;
  example: string;
  minBid: number;
}

export interface SubastaState {
  game: 'subasta';
  phase: 'teams' | 'bid' | 'challenge' | 'round_result' | 'match_end';
  round: number;
  totalRounds: number;
  roundKey: string;
  teams: Record<TeamId, string[]>;
  teamScores: Record<TeamId, number>;
  category: SubastaCategory;
  /** Puja actual más alta */
  currentBid: number;
  /** Equipo que tiene la puja actual más alta */
  leadingTeam: TeamId;
  /** Equipo al que le toca decidir (subir o plantarse) */
  biddingTurnTeam: TeamId;
  /** Contador de respuestas válidas durante el reto de 30s */
  achievedCount: number;
  /** Lista de palabras que el host va anotando en directo durante el reto */
  spokenItems?: string[];
  /** Resultado de la ronda recién terminada */
  lastRoundOutcome?: {
    bidderTeam: TeamId;
    winnerTeam: TeamId;
    targetBid: number;
    achieved: number;
    pointsAwarded: number;
    succeeded: boolean;
  };
  phaseEndsAt?: number | null;
}

// ============================================================
// ESTADO GLOBAL DE LA SALA
// ============================================================
export type ShowDuration = 30 | 45 | 60;
export type ShowQueueItem = GameId | 'torneo_familiar' | 'torneo_cultura';

export interface ShowProgress {
  enabled: boolean;
  queue: GameId[];
  currentIndex: number;
  /** Modo Show Completo mezclado con los 5 juegos y equipos fijos */
  mixedMode?: boolean;
  duration?: ShowDuration;
  phase?: 'teams' | 'playing';
  steps?: ShowQueueItem[];
  teams?: Record<TeamId, string[]>;
  teamScores?: Record<TeamId, number>;
  dojosTurnsPlayed?: number;
  subastaRoundsPlayed?: number;
  usedDojoSpeakerIds?: string[];
}

export interface FinalAward {
  id: string;
  emoji: string;
  title: string;
  subtitle: string;
  winnerId: string;
  valueLabel: string;
}

export interface RoomSettings {
  speed: SpeedPreset;
  impostorRounds: number;
  impostorCount: 1 | 2 | 3 | 4;
  torneoRounds: number;
  torneoVariant: TorneoVariant;
  verdadRounds: number;
  dojosTurns?: number;
  subastaRounds?: number;
}

export type ActiveGameState =
  | ImpostorState
  | TorneoState
  | VerdadState
  | DojosState
  | SubastaState;

export interface RoomState {
  settings: RoomSettings;
  show: ShowProgress;
  active?: ActiveGameState | null;
  usedQuestionIds?: string[];
  usedProtagonistIds?: string[];
  awards?: FinalAward[];
  soundCue?: { id: string; type: string };
}

export interface Room {
  code: string;
  host_token: string;
  status: RoomStatus;
  current_game: PlayMode | null;
  state: RoomState;
  created_at: string;
  updated_at: string;
}

export const EMPTY_STATS: PlayerStats = {
  impostorCaught: 0,
  impostorSurvived: 0,
  duelsWon: 0,
  betsWon: 0,
  truthsGuessed: 0,
  liesFooled: 0,
  laughsReceived: 0,
  timesVoted: 0,
};

export const DEFAULT_SETTINGS: RoomSettings = {
  speed: 'normal',
  impostorRounds: 5,
  impostorCount: 1,
  torneoRounds: 5,
  torneoVariant: 'familiar',
  verdadRounds: 5,
  dojosTurns: 5,
  subastaRounds: 5,
};
