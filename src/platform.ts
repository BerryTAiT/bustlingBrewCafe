import { DEFAULT_SAVE, SaveData } from './types';

const STORAGE_KEY = 'bustling_brew_save_v1';
const memoryFallback = new Map<string, string>();

function readLocalFallback(key: string): unknown {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw) return JSON.parse(raw);
  } catch {
    const mem = memoryFallback.get(key);
    if (mem) return JSON.parse(mem);
  }
  return null;
}

function writeLocalFallback(key: string, value: unknown): void {
  const serialized = JSON.stringify(value);
  try {
    window.localStorage.setItem(key, serialized);
  } catch {
    memoryFallback.set(key, serialized);
  }
}

export function normalizeSave(raw: unknown): SaveData {
  if (!raw || typeof raw !== 'object') {
    return {
      ...DEFAULT_SAVE,
      upgrades: { ...DEFAULT_SAVE.upgrades },
    };
  }
  const obj = raw as Record<string, unknown>;
  const u = (obj.upgrades && typeof obj.upgrades === 'object'
    ? obj.upgrades
    : {}) as Record<string, unknown>;

  const clampNum = (v: unknown, fallback: number, min = 0, max = 999999): number =>
    typeof v === 'number' && Number.isFinite(v) ? Math.max(min, Math.min(max, Math.floor(v))) : fallback;

  return {
    schemaVersion: 1,
    coins: clampNum(obj.coins, DEFAULT_SAVE.coins),
    day: clampNum(obj.day, DEFAULT_SAVE.day, 1, 999),
    goldenBadges: clampNum(obj.goldenBadges, DEFAULT_SAVE.goldenBadges, 0, 999),
    totalServed: clampNum(obj.totalServed, DEFAULT_SAVE.totalServed),
    upgrades: {
      prepSpeed: clampNum(u.prepSpeed, 0, 0, 4),
      seating: clampNum(u.seating, 0, 0, 3),
      waiterSpeed: clampNum(u.waiterSpeed, 0, 0, 4),
      tips: clampNum(u.tips, 0, 0, 4),
    },
  };
}

export async function loadSaveData(): Promise<SaveData> {
  const storage = window.pillowfort?.storage;
  if (storage) {
    try {
      const timeout = new Promise<null>((resolve) => setTimeout(() => resolve(null), 600));
      const raw = await Promise.race([storage.get(STORAGE_KEY, null), timeout]);
      return normalizeSave(raw);
    } catch {
      return normalizeSave(null);
    }
  }
  return normalizeSave(readLocalFallback(STORAGE_KEY));
}

export function persistSaveData(data: SaveData): void {
  const storage = window.pillowfort?.storage;
  if (storage) {
    storage.set(STORAGE_KEY, data).catch(() => {});
  } else {
    writeLocalFallback(STORAGE_KEY, data);
  }
}

export function registerAutoSave(provider: () => SaveData): () => void {
  const storage = window.pillowfort?.storage;
  if (storage?.onAutoSave) {
    return storage.onAutoSave(() => ({ [STORAGE_KEY]: provider() }), { intervalMs: 10000 });
  }
  const onUnload = () => writeLocalFallback(STORAGE_KEY, provider());
  window.addEventListener('beforeunload', onUnload);
  return () => window.removeEventListener('beforeunload', onUnload);
}
