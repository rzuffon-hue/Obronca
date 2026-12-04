import { User } from 'firebase/auth';
import {
  Timestamp,
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { OperationType, db, handleFirestoreError } from '../firebase';
import {
  ALL_STAGES,
  ENDLESS_STAGE_ID,
  FishAppearance,
  FishColorId,
  FishHatId,
  FishOutfitId,
  FishPatternId,
  FishSpeciesId,
  RankingEntry,
} from './types';

const DAILY_SYNC_META_KEY = 'coral_bastion_daily_sync_meta_v2';

interface UserDailySyncMeta {
  lastSyncedDate: string | null;
  syncedStages: Record<
    string,
    {
      score: number;
      kills: number;
      wave: number;
      victory: boolean;
      maxMultikill: number;
      puzzlesOwned?: number;
      careerKills?: number;
      survivalSeconds?: number;
    }
  >;
}

type AllUsersDailySyncStore = Record<string, UserDailySyncMeta>;

const VALID_SPECIES = new Set<FishSpeciesId>([
  'guardian',
  'carp',
  'catfish',
  'dolphin',
  'sponge_hero',
]);
const VALID_COLORS = new Set<FishColorId>([
  'coral',
  'aqua',
  'royal',
  'sakura',
  'emerald',
  'obsidian',
  'dory',
  'clownfish',
  'golden',
  'prism',
]);
const VALID_PATTERNS = new Set<FishPatternId>([
  'stripes',
  'spots',
  'gradient',
  'scales',
]);
const VALID_OUTFITS = new Set<FishOutfitId>([
  'none',
  'cape',
  'armor',
  'tuxedo',
  'diver',
  'royal_robe',
  'santa_suit',
  'elf_tunic',
  'winter_scarf',
]);
const VALID_HATS = new Set<FishHatId>([
  'none',
  'crown',
  'pirate',
  'helmet',
  'shades',
  'halo',
  'trident_crown',
  'santa_hat',
  'reindeer_antlers',
  'snowman_tophat',
]);

export function getTodayDateKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function loadSyncStore(): AllUsersDailySyncStore {
  try {
    const raw = window.localStorage.getItem(DAILY_SYNC_META_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as AllUsersDailySyncStore;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function saveSyncStore(store: AllUsersDailySyncStore): void {
  try {
    window.localStorage.setItem(DAILY_SYNC_META_KEY, JSON.stringify(store));
  } catch {
    // Ignore storage write errors
  }
}

export function getLastDailySyncDate(uid?: string | null): string | null {
  if (!uid) return null;
  const store = loadSyncStore();
  const entry = store[uid];
  return typeof entry?.lastSyncedDate === 'string' ? entry.lastSyncedDate : null;
}

function loadUserDailySyncMeta(uid: string, todayKey: string): UserDailySyncMeta {
  const store = loadSyncStore();
  const entry = store[uid];
  if (entry && entry.lastSyncedDate === todayKey && entry.syncedStages) {
    return {
      lastSyncedDate: todayKey,
      syncedStages: { ...entry.syncedStages },
    };
  }
  return { lastSyncedDate: null, syncedStages: {} };
}

function saveUserDailySyncMeta(uid: string, meta: UserDailySyncMeta): void {
  const store = loadSyncStore();
  store[uid] = meta;
  saveSyncStore(store);
}

function sanitizeSpecies(v: unknown): FishSpeciesId {
  return typeof v === 'string' && VALID_SPECIES.has(v as FishSpeciesId)
    ? (v as FishSpeciesId)
    : 'guardian';
}

function sanitizeColor(v: unknown): FishColorId {
  return typeof v === 'string' && VALID_COLORS.has(v as FishColorId)
    ? (v as FishColorId)
    : 'coral';
}

function sanitizePattern(v: unknown): FishPatternId {
  return typeof v === 'string' && VALID_PATTERNS.has(v as FishPatternId)
    ? (v as FishPatternId)
    : 'stripes';
}

function sanitizeOutfit(v: unknown): FishOutfitId {
  return typeof v === 'string' && VALID_OUTFITS.has(v as FishOutfitId)
    ? (v as FishOutfitId)
    : 'none';
}

function sanitizeHat(v: unknown): FishHatId {
  return typeof v === 'string' && VALID_HATS.has(v as FishHatId)
    ? (v as FishHatId)
    : 'none';
}

export async function fetchSharedDailyRecords(
  currentUid?: string | null
): Promise<RankingEntry[]> {
  const path = 'daily_records';
  try {
    const q = query(
      collection(db, path),
      where('isPublic', '==', true),
      limit(500)
    );
    const snap = await getDocs(q);
    const results: RankingEntry[] = [];

    snap.forEach((docSnap) => {
      const data = docSnap.data();
      const stageNum =
        typeof data.stage === 'number'
          ? Math.max(1, Math.min(14, Math.round(data.stage)))
          : 1;
      const updatedMs =
        data.updatedAt instanceof Timestamp
          ? data.updatedAt.toMillis()
          : data.createdAt instanceof Timestamp
          ? data.createdAt.toMillis()
          : Date.now();
      const ownerUid = typeof data.uid === 'string' ? data.uid : undefined;

      results.push({
        id: `cloud-${docSnap.id}`,
        name:
          typeof data.playerName === 'string' && data.playerName.trim()
            ? data.playerName.trim().slice(0, 24)
            : 'Strażnik',
        score:
          typeof data.score === 'number' && Number.isFinite(data.score)
            ? Math.max(0, Math.round(data.score))
            : 0,
        stage: stageNum,
        wave:
          typeof data.wave === 'number' && Number.isFinite(data.wave)
            ? Math.max(
                1,
                Math.min(
                  stageNum === ENDLESS_STAGE_ID ? 999 : stageNum >= 12 ? 10 : 5,
                  Math.round(data.wave)
                )
              )
            : 1,
        victory: Boolean(data.victory),
        defeatedCount:
          typeof data.defeatedCount === 'number' &&
          Number.isFinite(data.defeatedCount)
            ? Math.max(0, Math.round(data.defeatedCount))
            : 0,
        survivalSeconds:
          typeof data.survivalSeconds === 'number' &&
          Number.isFinite(data.survivalSeconds)
            ? Math.max(0, Math.min(86400, Math.round(data.survivalSeconds)))
            : undefined,
        careerKills:
          typeof data.careerKills === 'number' &&
          Number.isFinite(data.careerKills)
            ? Math.max(0, Math.round(data.careerKills))
            : undefined,
        maxMultikill:
          typeof data.maxMultikill === 'number' &&
          Number.isFinite(data.maxMultikill)
            ? Math.max(0, Math.round(data.maxMultikill))
            : 0,
        puzzlesOwned:
          typeof data.puzzlesOwned === 'number' &&
          Number.isFinite(data.puzzlesOwned)
            ? Math.max(0, Math.round(data.puzzlesOwned))
            : 0,
        fishSpecies: sanitizeSpecies(data.fishSpecies),
        fishColor: sanitizeColor(data.fishColor),
        fishPattern: sanitizePattern(data.fishPattern),
        fishOutfit: sanitizeOutfit(data.fishOutfit),
        fishHat: sanitizeHat(data.fishHat),
        isPlayer: Boolean(currentUid && ownerUid === currentUid),
        isCloud: true,
        dateKey: typeof data.dateKey === 'string' ? data.dateKey : undefined,
        ownerUid,
        createdAt: updatedMs,
      });
    });

    return results;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

/**
 * Saves or updates a player's daily shared record for a given stage.
 * Uses deterministic document ID `{uid}_{YYYY-MM-DD}_s{stage}` so each player
 * writes at most ONE shared snapshot per stage per calendar day (updating it
 * whenever today's best score, kills, wave, victory, or combo improves).
 */
export async function syncDailyRecordToCloud(
  user: User,
  entry: RankingEntry,
  fallbackAppearance?: FishAppearance,
  forceCheck = false
): Promise<boolean> {
  if (!user.uid || !user.emailVerified) {
    return false;
  }

  const dateKey = getTodayDateKey();
  const stage = Math.max(1, Math.min(14, Math.round(entry.stage)));
  const isEndless = stage === ENDLESS_STAGE_ID;
  const score = Math.max(0, Math.min(10000000, Math.round(entry.score)));
  const defeatedCount = Math.max(
    0,
    Math.min(1000000, Math.round(entry.defeatedCount))
  );
  const wave = Math.max(
    1,
    Math.min(isEndless ? 999 : stage >= 12 ? 10 : 5, Math.round(entry.wave))
  );
  const survivalSeconds = Math.max(
    0,
    Math.min(86400, Math.round(entry.survivalSeconds ?? 0))
  );
  const victory = Boolean(entry.victory);
  const maxMultikill = Math.max(
    0,
    Math.min(1000, Math.round(entry.maxMultikill))
  );
  const puzzlesOwned = Math.max(
    0,
    Math.min(500, Math.round(entry.puzzlesOwned ?? 0))
  );
  const careerKills = Math.max(
    defeatedCount,
    Math.min(10000000, Math.round(entry.careerKills ?? defeatedCount))
  );
  const playerName =
    (entry.name || user.displayName || 'Strażnik').trim().slice(0, 24) ||
    'Strażnik';

  const meta = loadUserDailySyncMeta(user.uid, dateKey);
  const stageKey = String(stage);
  const prevLocalSync = meta.syncedStages[stageKey];
  if (
    !forceCheck &&
    prevLocalSync &&
    score <= prevLocalSync.score &&
    defeatedCount <= prevLocalSync.kills &&
    wave <= prevLocalSync.wave &&
    survivalSeconds <= (prevLocalSync.survivalSeconds ?? 0) &&
    (!victory || prevLocalSync.victory) &&
    maxMultikill <= prevLocalSync.maxMultikill &&
    puzzlesOwned <= (prevLocalSync.puzzlesOwned ?? 0) &&
    careerKills <= (prevLocalSync.careerKills ?? 0)
  ) {
    return false;
  }

  const recordId = `${user.uid}_${dateKey}_s${stage}`;
  const path = `daily_records/${recordId}`;
  const ref = doc(db, 'daily_records', recordId);

  const fishSpecies = sanitizeSpecies(
    entry.fishSpecies ?? fallbackAppearance?.species
  );
  const fishColor = sanitizeColor(
    entry.fishColor ?? fallbackAppearance?.bodyColor
  );
  const fishPattern = sanitizePattern(
    entry.fishPattern ?? fallbackAppearance?.pattern
  );
  const fishOutfit = sanitizeOutfit(
    entry.fishOutfit ?? fallbackAppearance?.outfit
  );
  const fishHat = sanitizeHat(entry.fishHat ?? fallbackAppearance?.hat);

  try {
    const existingSnap = await getDoc(ref);
    if (!existingSnap.exists()) {
      await setDoc(ref, {
        uid: user.uid,
        playerName,
        dateKey,
        stage,
        score,
        defeatedCount,
        wave,
        survivalSeconds,
        victory,
        maxMultikill,
        puzzlesOwned,
        careerKills,
        fishSpecies,
        fishColor,
        fishPattern,
        fishOutfit,
        fishHat,
        isPublic: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      meta.lastSyncedDate = dateKey;
      meta.syncedStages[stageKey] = {
        score,
        kills: defeatedCount,
        wave,
        survivalSeconds,
        victory,
        maxMultikill,
        puzzlesOwned,
        careerKills,
      };
      saveUserDailySyncMeta(user.uid, meta);
      return true;
    }

    const existing = existingSnap.data();
    const prevScore = typeof existing.score === 'number' ? existing.score : 0;
    const prevKills =
      typeof existing.defeatedCount === 'number' ? existing.defeatedCount : 0;
    const prevWave = typeof existing.wave === 'number' ? existing.wave : 1;
    const prevSurvival =
      typeof existing.survivalSeconds === 'number' ? existing.survivalSeconds : 0;
    const prevMulti =
      typeof existing.maxMultikill === 'number' ? existing.maxMultikill : 0;
    const prevPuzzles =
      typeof existing.puzzlesOwned === 'number' ? existing.puzzlesOwned : 0;
    const prevCareerKills =
      typeof existing.careerKills === 'number' ? existing.careerKills : 0;
    const prevVictory = Boolean(existing.victory);

    const bestScore = Math.max(prevScore, score);
    const bestKills = Math.max(prevKills, defeatedCount);
    const bestWave = Math.max(prevWave, wave);
    const bestSurvival = Math.max(prevSurvival, survivalSeconds);
    const bestVictory = prevVictory || victory;
    const bestMulti = Math.max(prevMulti, maxMultikill);
    const bestPuzzles = Math.max(prevPuzzles, puzzlesOwned);
    const bestCareerKills = Math.max(prevCareerKills, careerKills);

    const improved =
      bestScore > prevScore ||
      bestKills > prevKills ||
      bestWave > prevWave ||
      bestSurvival > prevSurvival ||
      bestVictory !== prevVictory ||
      bestMulti > prevMulti ||
      bestPuzzles > prevPuzzles ||
      bestCareerKills > prevCareerKills;

    if (!improved) {
      meta.lastSyncedDate = dateKey;
      meta.syncedStages[stageKey] = {
        score: prevScore,
        kills: prevKills,
        wave: prevWave,
        survivalSeconds: prevSurvival,
        victory: prevVictory,
        maxMultikill: prevMulti,
        puzzlesOwned: prevPuzzles,
        careerKills: prevCareerKills,
      };
      saveUserDailySyncMeta(user.uid, meta);
      return false;
    }

    await updateDoc(ref, {
      playerName,
      score: bestScore,
      defeatedCount: bestKills,
      wave: bestWave,
      survivalSeconds: bestSurvival,
      victory: bestVictory,
      maxMultikill: bestMulti,
      puzzlesOwned: bestPuzzles,
      careerKills: bestCareerKills,
      fishSpecies,
      fishColor,
      fishPattern,
      fishOutfit,
      fishHat,
      updatedAt: serverTimestamp(),
    });

    meta.lastSyncedDate = dateKey;
    meta.syncedStages[stageKey] = {
      score: bestScore,
      kills: bestKills,
      wave: bestWave,
      survivalSeconds: bestSurvival,
      victory: bestVictory,
      maxMultikill: bestMulti,
      puzzlesOwned: bestPuzzles,
      careerKills: bestCareerKills,
    };
    saveUserDailySyncMeta(user.uid, meta);
    return true;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

/**
 * Automatically syncs the signed-in player's best local record per stage
 * ONCE per calendar day (per user UID) so their standing is shared with all other players.
 */
export async function syncLocalBestOncePerDay(
  user: User,
  localEntries: RankingEntry[],
  fallbackAppearance: FishAppearance,
  forceCheckToday = false,
  currentPuzzlesOwned = 0,
  currentCareerKills = 0
): Promise<{ syncedCount: number; checkedStages: number }> {
  if (!user.uid || !user.emailVerified) {
    return { syncedCount: 0, checkedStages: 0 };
  }

  let syncedCount = 0;
  let checkedStages = 0;
  const sumLocalKills = localEntries
    .filter((e) => e.isPlayer)
    .reduce((acc, e) => acc + Math.max(0, e.defeatedCount), 0);
  const resolvedCareerKills = Math.max(currentCareerKills, sumLocalKills);

  const stagesToSync: number[] = [...ALL_STAGES, ENDLESS_STAGE_ID];

  for (const stage of stagesToSync) {
    const stageRuns = localEntries.filter((e) => e.stage === stage && e.isPlayer);
    if (stageRuns.length === 0) continue;
    checkedStages += 1;

    const bestByPrimary =
      stage === ENDLESS_STAGE_ID
        ? [...stageRuns].sort(
            (a, b) =>
              (b.survivalSeconds ?? 0) - (a.survivalSeconds ?? 0) ||
              b.wave - a.wave ||
              b.defeatedCount - a.defeatedCount
          )[0]
        : [...stageRuns].sort((a, b) => b.score - a.score)[0];
    const bestScore = stageRuns.reduce((max, item) => Math.max(max, item.score), 0);
    const bestKills = stageRuns.reduce(
      (max, item) => Math.max(max, item.defeatedCount),
      0
    );
    const bestWave = stageRuns.reduce((max, item) => Math.max(max, item.wave), 1);
    const bestSurvival = stageRuns.reduce(
      (max, item) => Math.max(max, item.survivalSeconds ?? 0),
      0
    );
    const anyVictory = stageRuns.some((item) => item.victory);
    const bestMulti = stageRuns.reduce(
      (max, item) => Math.max(max, item.maxMultikill),
      0
    );
    const bestPuzzles = Math.max(
      currentPuzzlesOwned,
      stageRuns.reduce((max, item) => Math.max(max, item.puzzlesOwned ?? 0), 0)
    );

    const combined: RankingEntry = {
      ...bestByPrimary,
      score: bestScore,
      defeatedCount: bestKills,
      careerKills: resolvedCareerKills,
      wave: bestWave,
      survivalSeconds: bestSurvival,
      victory: anyVictory,
      maxMultikill: bestMulti,
      puzzlesOwned: bestPuzzles,
    };

    const didWrite = await syncDailyRecordToCloud(
      user,
      combined,
      fallbackAppearance,
      forceCheckToday
    );
    if (didWrite) {
      syncedCount += 1;
    }
  }

  return { syncedCount, checkedStages };
}
