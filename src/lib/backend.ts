import { createClient, SupabaseClient } from '@supabase/supabase-js';
import {
  DEFAULT_SETTINGS,
  EMPTY_STATS,
  Player,
  PlayerStats,
  Room,
  RoomState,
  Submission,
} from '../types/game';

export const MAIN_ROOM_CODE = 'FAMILIA';

const RUNTIME_SB_URL_KEY = 'nba_supabase_url';
const RUNTIME_SB_ANON_KEY = 'nba_supabase_anon';
const LOCAL_FORCE_KEY = 'nba_force_local';

const LOCAL_ROOMS_KEY = 'nba_local_rooms_v1';
const LOCAL_PLAYERS_KEY = 'nba_local_players_v1';
const LOCAL_SUBS_KEY = 'nba_local_subs_v1';
const CHANNEL_NAME = 'nochebuena_arcade_bus_v1';

let cachedClient: SupabaseClient | null = null;
let cachedKeySignature = '';

export function getSupabaseConfig(): { url: string; anonKey: string; fromEnv: boolean } {
  const envUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() || '';
  const envKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim() || '';
  if (envUrl && envKey && !envUrl.includes('TU-PROYECTO')) {
    return { url: envUrl, anonKey: envKey, fromEnv: true };
  }
  const lsUrl = localStorage.getItem(RUNTIME_SB_URL_KEY)?.trim() || '';
  const lsKey = localStorage.getItem(RUNTIME_SB_ANON_KEY)?.trim() || '';
  return { url: lsUrl, anonKey: lsKey, fromEnv: false };
}

export function saveRuntimeSupabaseConfig(url: string, anonKey: string): void {
  if (url.trim() && anonKey.trim()) {
    localStorage.setItem(RUNTIME_SB_URL_KEY, url.trim());
    localStorage.setItem(RUNTIME_SB_ANON_KEY, anonKey.trim());
    localStorage.removeItem(LOCAL_FORCE_KEY);
  } else {
    localStorage.removeItem(RUNTIME_SB_URL_KEY);
    localStorage.removeItem(RUNTIME_SB_ANON_KEY);
  }
  cachedClient = null;
  cachedKeySignature = '';
}

export function isLocalForced(): boolean {
  return localStorage.getItem(LOCAL_FORCE_KEY) === '1';
}

export function setLocalForced(force: boolean): void {
  if (force) {
    localStorage.setItem(LOCAL_FORCE_KEY, '1');
  } else {
    localStorage.removeItem(LOCAL_FORCE_KEY);
  }
}

export function getBackendMode(): 'supabase' | 'local' {
  if (isLocalForced()) return 'local';
  const cfg = getSupabaseConfig();
  return cfg.url && cfg.anonKey ? 'supabase' : 'local';
}

function getSupabase(): SupabaseClient | null {
  if (getBackendMode() !== 'supabase') return null;
  const cfg = getSupabaseConfig();
  const sig = `${cfg.url}|${cfg.anonKey}`;
  if (!cachedClient || cachedKeySignature !== sig) {
    cachedClient = createClient(cfg.url, cfg.anonKey, {
      realtime: { params: { eventsPerSecond: 10 } },
    });
    cachedKeySignature = sig;
  }
  return cachedClient;
}

// ------------------------------------------------------------------
// LOCAL DEMO STORAGE + BROADCAST CHANNEL (para probar sin Supabase)
// ------------------------------------------------------------------
const localListeners = new Set<() => void>();
let bc: BroadcastChannel | null = null;

function getBC(): BroadcastChannel | null {
  if (typeof BroadcastChannel === 'undefined') return null;
  if (!bc) {
    bc = new BroadcastChannel(CHANNEL_NAME);
    bc.onmessage = () => {
      localListeners.forEach((fn) => fn());
    };
  }
  return bc;
}

function notifyLocalChange(): void {
  localListeners.forEach((fn) => fn());
  try {
    getBC()?.postMessage({ ts: Date.now() });
  } catch {
    // ignore
  }
}

function readLocalMap<T>(key: string): Record<string, T> {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as Record<string, T>) : {};
  } catch {
    return {};
  }
}

function writeLocalMap<T>(key: string, data: Record<string, T>): void {
  localStorage.setItem(key, JSON.stringify(data));
  notifyLocalChange();
}

function normalizePlayer(raw: Partial<Player>): Player {
  return {
    id: raw.id || '',
    room_code: raw.room_code || '',
    character_id: raw.character_id || 'guest',
    name: raw.name || 'Jugador',
    avatar_url: raw.avatar_url || '',
    tag: raw.tag || '',
    color: raw.color || '#38e8ff',
    score: typeof raw.score === 'number' ? raw.score : 0,
    stats: { ...EMPTY_STATS, ...(raw.stats || {}) },
    is_bot: Boolean(raw.is_bot),
    connected_at: raw.connected_at || new Date().toISOString(),
  };
}

// ------------------------------------------------------------------
// UNIFIED BACKEND API
// ------------------------------------------------------------------
export const backend = {
  getMode: getBackendMode,

  async ensureMainRoom(): Promise<Room> {
    const existing = await backend.getRoom(MAIN_ROOM_CODE);
    if (existing) return existing;

    const now = new Date().toISOString();
    const room: Room = {
      code: MAIN_ROOM_CODE,
      host_token: 'host_main',
      status: 'lobby',
      current_game: null,
      state: {
        settings: { ...DEFAULT_SETTINGS },
        show: { enabled: false, queue: ['torneo', 'impostor', 'verdad'], currentIndex: 0 },
        active: null,
        usedQuestionIds: [],
        usedProtagonistIds: [],
      },
      created_at: now,
      updated_at: now,
    };

    const sb = getSupabase();
    if (sb) {
      const { data, error } = await sb
        .from('rooms')
        .insert(room)
        .select()
        .single();
      if (!error && data) {
        return data as Room;
      }
      const raced = await backend.getRoom(MAIN_ROOM_CODE);
      if (raced) return raced;
      throw new Error(error?.message || 'No se pudo conectar con la sala');
    }

    const rooms = readLocalMap<Room>(LOCAL_ROOMS_KEY);
    if (rooms[MAIN_ROOM_CODE]) return rooms[MAIN_ROOM_CODE];
    rooms[MAIN_ROOM_CODE] = room;
    writeLocalMap(LOCAL_ROOMS_KEY, rooms);
    return room;
  },

  async findLatestActiveRoom(): Promise<Room | null> {
    const sb = getSupabase();
    if (sb) {
      const sixHoursAgo = new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString();
      const { data, error } = await sb
        .from('rooms')
        .select('*')
        .gte('updated_at', sixHoursAgo)
        .order('updated_at', { ascending: false })
        .limit(1)
        .maybeSingle();
      if (error) {
        console.warn('Supabase findLatestActiveRoom error:', error.message);
        return null;
      }
      return (data as Room | null) || null;
    }

    const rooms = Object.values(readLocalMap<Room>(LOCAL_ROOMS_KEY));
    rooms.sort((a, b) => (b.updated_at || '').localeCompare(a.updated_at || ''));
    return rooms[0] || null;
  },

  async getRoom(code: string): Promise<Room | null> {
    const clean = code.trim().toUpperCase();
    const sb = getSupabase();
    if (sb) {
      const { data, error } = await sb
        .from('rooms')
        .select('*')
        .eq('code', clean)
        .maybeSingle();
      if (error) throw new Error(error.message);
      return (data as Room | null) || null;
    }

    const rooms = readLocalMap<Room>(LOCAL_ROOMS_KEY);
    return rooms[clean] || null;
  },

  async createRoom(code: string, hostToken: string, initialState: RoomState): Promise<Room> {
    const clean = code.trim().toUpperCase();
    const now = new Date().toISOString();
    const room: Room = {
      code: clean,
      host_token: hostToken,
      status: 'lobby',
      current_game: null,
      state: initialState,
      created_at: now,
      updated_at: now,
    };

    const sb = getSupabase();
    if (sb) {
      const { data, error } = await sb
        .from('rooms')
        .upsert(room, { onConflict: 'code' })
        .select()
        .single();
      if (error) throw new Error(error.message);
      return data as Room;
    }

    const rooms = readLocalMap<Room>(LOCAL_ROOMS_KEY);
    rooms[clean] = room;
    writeLocalMap(LOCAL_ROOMS_KEY, rooms);
    return room;
  },

  async updateRoom(
    code: string,
    patch: Partial<Pick<Room, 'status' | 'current_game' | 'state'>>
  ): Promise<Room> {
    const clean = code.trim().toUpperCase();
    const sb = getSupabase();
    if (sb) {
      const { data, error } = await sb
        .from('rooms')
        .update({ ...patch, updated_at: new Date().toISOString() })
        .eq('code', clean)
        .select()
        .single();
      if (error) throw new Error(error.message);
      return data as Room;
    }

    const rooms = readLocalMap<Room>(LOCAL_ROOMS_KEY);
    const existing = rooms[clean];
    if (!existing) throw new Error('Sala no encontrada');
    const updated: Room = {
      ...existing,
      ...patch,
      updated_at: new Date().toISOString(),
    };
    rooms[clean] = updated;
    writeLocalMap(LOCAL_ROOMS_KEY, rooms);
    return updated;
  },

  async listPlayers(roomCode: string): Promise<Player[]> {
    const clean = roomCode.trim().toUpperCase();
    const sb = getSupabase();
    if (sb) {
      const { data, error } = await sb
        .from('players')
        .select('*')
        .eq('room_code', clean)
        .order('connected_at', { ascending: true });
      if (error) throw new Error(error.message);
      return (data || []).map((p) => normalizePlayer(p as Partial<Player>));
    }

    const players = Object.values(readLocalMap<Player>(LOCAL_PLAYERS_KEY))
      .filter((p) => p.room_code === clean)
      .sort((a, b) => (a.connected_at || '').localeCompare(b.connected_at || ''))
      .map((p) => normalizePlayer(p));
    return players;
  },

  async upsertPlayer(player: Player): Promise<Player> {
    const normalized = normalizePlayer(player);
    const sb = getSupabase();
    if (sb) {
      const { data, error } = await sb
        .from('players')
        .upsert(normalized, { onConflict: 'id' })
        .select()
        .single();
      if (error) throw new Error(error.message);
      return normalizePlayer(data as Partial<Player>);
    }

    const players = readLocalMap<Player>(LOCAL_PLAYERS_KEY);
    players[normalized.id] = normalized;
    writeLocalMap(LOCAL_PLAYERS_KEY, players);
    return normalized;
  },

  async updatePlayerScoreAndStats(
    playerId: string,
    score: number,
    stats: PlayerStats
  ): Promise<void> {
    const sb = getSupabase();
    if (sb) {
      const { error } = await sb
        .from('players')
        .update({ score, stats })
        .eq('id', playerId);
      if (error) throw new Error(error.message);
      return;
    }

    const players = readLocalMap<Player>(LOCAL_PLAYERS_KEY);
    if (players[playerId]) {
      players[playerId] = { ...players[playerId], score, stats };
      writeLocalMap(LOCAL_PLAYERS_KEY, players);
    }
  },

  async resetAllPlayerScores(roomCode: string): Promise<void> {
    const clean = roomCode.trim().toUpperCase();
    const sb = getSupabase();
    if (sb) {
      const { error } = await sb
        .from('players')
        .update({ score: 0, stats: EMPTY_STATS })
        .eq('room_code', clean);
      if (error) throw new Error(error.message);
      return;
    }

    const players = readLocalMap<Player>(LOCAL_PLAYERS_KEY);
    for (const id of Object.keys(players)) {
      if (players[id].room_code === clean) {
        players[id] = { ...players[id], score: 0, stats: { ...EMPTY_STATS } };
      }
    }
    writeLocalMap(LOCAL_PLAYERS_KEY, players);
  },

  async removePlayer(playerId: string): Promise<void> {
    const sb = getSupabase();
    if (sb) {
      const { error } = await sb.from('players').delete().eq('id', playerId);
      if (error) throw new Error(error.message);
      return;
    }

    const players = readLocalMap<Player>(LOCAL_PLAYERS_KEY);
    delete players[playerId];
    writeLocalMap(LOCAL_PLAYERS_KEY, players);
  },

  async listSubmissions(roomCode: string, roundKey: string): Promise<Submission[]> {
    const clean = roomCode.trim().toUpperCase();
    const sb = getSupabase();
    if (sb) {
      const { data, error } = await sb
        .from('submissions')
        .select('*')
        .eq('room_code', clean)
        .eq('round_key', roundKey);
      if (error) throw new Error(error.message);
      return (data as Submission[]) || [];
    }

    return Object.values(readLocalMap<Submission>(LOCAL_SUBS_KEY)).filter(
      (s) => s.room_code === clean && s.round_key === roundKey
    );
  },

  async submitAnswer(sub: Submission): Promise<void> {
    const sb = getSupabase();
    if (sb) {
      const { error } = await sb.from('submissions').upsert(sub, { onConflict: 'id' });
      if (error) throw new Error(error.message);
      return;
    }

    const subs = readLocalMap<Submission>(LOCAL_SUBS_KEY);
    subs[sub.id] = sub;
    writeLocalMap(LOCAL_SUBS_KEY, subs);
  },

  async clearRoundSubmissions(roomCode: string, roundKey: string): Promise<void> {
    const clean = roomCode.trim().toUpperCase();
    const sb = getSupabase();
    if (sb) {
      await sb.from('submissions').delete().eq('room_code', clean).eq('round_key', roundKey);
      return;
    }

    const subs = readLocalMap<Submission>(LOCAL_SUBS_KEY);
    for (const id of Object.keys(subs)) {
      if (subs[id].room_code === clean && subs[id].round_key === roundKey) {
        delete subs[id];
      }
    }
    writeLocalMap(LOCAL_SUBS_KEY, subs);
  },

  subscribeRoom(
    roomCode: string,
    callbacks: {
      onRoom: (room: Room) => void;
      onPlayers: (players: Player[]) => void;
      onSubmissions: (subs: Submission[]) => void;
    },
    getActiveRoundKey: () => string | null
  ): () => void {
    const clean = roomCode.trim().toUpperCase();
    let disposed = false;

    const refreshAll = async () => {
      if (disposed) return;
      try {
        const [room, players] = await Promise.all([
          backend.getRoom(clean),
          backend.listPlayers(clean),
        ]);
        if (disposed) return;
        if (room) callbacks.onRoom(room);
        callbacks.onPlayers(players);
        const rk = getActiveRoundKey();
        if (rk) {
          const subs = await backend.listSubmissions(clean, rk);
          if (!disposed) callbacks.onSubmissions(subs);
        } else {
          callbacks.onSubmissions([]);
        }
      } catch (err) {
        console.warn('Sync refresh error:', err);
      }
    };

    // Initial load
    void refreshAll();

    const sb = getSupabase();
    if (sb) {
      const channel = sb
        .channel(`room_${clean}_${Math.random().toString(36).slice(2, 7)}`)
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'rooms', filter: `code=eq.${clean}` },
          (payload) => {
            if (payload.new && !disposed) {
              callbacks.onRoom(payload.new as Room);
              // Refresh submissions when roundKey might have changed
              setTimeout(() => {
                const rk = getActiveRoundKey();
                if (rk && !disposed) {
                  backend.listSubmissions(clean, rk).then((s) => {
                    if (!disposed) callbacks.onSubmissions(s);
                  });
                }
              }, 80);
            }
          }
        )
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'players', filter: `room_code=eq.${clean}` },
          () => {
            if (!disposed) {
              backend.listPlayers(clean).then((p) => {
                if (!disposed) callbacks.onPlayers(p);
              });
            }
          }
        )
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'submissions', filter: `room_code=eq.${clean}` },
          () => {
            const rk = getActiveRoundKey();
            if (rk && !disposed) {
              backend.listSubmissions(clean, rk).then((s) => {
                if (!disposed) callbacks.onSubmissions(s);
              });
            }
          }
        )
        .subscribe();

      // Lightweight fallback heartbeat every 3.5s in case mobile Wi-Fi sleeps
      const timer = window.setInterval(refreshAll, 3500);

      return () => {
        disposed = true;
        window.clearInterval(timer);
        sb.removeChannel(channel);
      };
    }

    // Local mode listener
    getBC();
    const onLocal = () => {
      void refreshAll();
    };
    localListeners.add(onLocal);
    const onStorage = (e: StorageEvent) => {
      if (e.key === LOCAL_ROOMS_KEY || e.key === LOCAL_PLAYERS_KEY || e.key === LOCAL_SUBS_KEY) {
        void refreshAll();
      }
    };
    window.addEventListener('storage', onStorage);
    const timer = window.setInterval(refreshAll, 2000);

    return () => {
      disposed = true;
      localListeners.delete(onLocal);
      window.removeEventListener('storage', onStorage);
      window.clearInterval(timer);
    };
  },
};
