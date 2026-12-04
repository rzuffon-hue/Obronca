import { ArtifactCostMap } from './base';

const DAILY_STORAGE_KEY = 'coral_bastion_daily_system_v1';

export type DailyMissionId =
  | 'kills_40'
  | 'clear_stage_or_waves'
  | 'defeat_boss'
  | 'base_or_freeroam';

export interface DailyRewardPayload {
  shells?: number;
  pearls?: number;
  silverCoins?: number;
  goldCoins?: number;
  artifacts?: ArtifactCostMap;
  bonusCardMinRarity?: 'rare' | 'epic';
}

export interface DailyLoginDayDef {
  day: number; // 1..7
  titlePl: string;
  titleEn: string;
  reward: DailyRewardPayload;
  highlight?: boolean;
}

export interface DailyMissionDef {
  id: DailyMissionId;
  titlePl: string;
  titleEn: string;
  descPl: string;
  descEn: string;
  target: number;
  reward: DailyRewardPayload;
}

export interface DailySystemState {
  /** Local date string YYYY-MM-DD when state was last refreshed */
  todayKey: string;
  /** Current 7-day cycle day (0..7 completed in current cycle) */
  loginDayCount: number;
  /** YYYY-MM-DD of the last claimed daily login reward */
  lastLoginClaimDate: string | null;
  /** Progress counters for today's missions */
  missionProgress: Record<DailyMissionId, number>;
  /** Claimed mission IDs for today */
  claimedMissions: DailyMissionId[];
  /** Whether the "All 4 Daily Missions" Bonus Chest was claimed today */
  allMissionsBonusClaimed: boolean;
}

export const DAILY_LOGIN_REWARDS: DailyLoginDayDef[] = [
  {
    day: 1,
    titlePl: 'Powitanie Rafy',
    titleEn: 'Reef Welcome',
    reward: { shells: 180, silverCoins: 45 },
  },
  {
    day: 2,
    titlePl: 'Perłowy Przypływ',
    titleEn: 'Pearl Tide',
    reward: { pearls: 14, silverCoins: 75 },
  },
  {
    day: 3,
    titlePl: 'Skarbiec Koralu',
    titleEn: 'Coral Stash',
    reward: { shells: 320, goldCoins: 8, artifacts: { coral_crystal: 2 } },
  },
  {
    day: 4,
    titlePl: 'Zębatki Głębin',
    titleEn: 'Abyssal Gears',
    reward: { pearls: 22, silverCoins: 110, artifacts: { abyssal_gear: 2 } },
  },
  {
    day: 5,
    titlePl: 'Złota Fala',
    titleEn: 'Golden Surge',
    reward: { shells: 480, goldCoins: 15, artifacts: { volcanic_core: 2 } },
  },
  {
    day: 6,
    titlePl: 'Karta Kolekcjonera',
    titleEn: 'Collector Card',
    reward: {
      pearls: 30,
      goldCoins: 18,
      artifacts: { leviathan_scale: 1 },
      bonusCardMinRarity: 'rare',
    },
    highlight: true,
  },
  {
    day: 7,
    titlePl: 'Wielka Skrzynia 7 Dnia!',
    titleEn: 'Grand Day 7 Vault!',
    reward: {
      shells: 850,
      pearls: 50,
      goldCoins: 35,
      artifacts: { coral_crystal: 2, volcanic_core: 2, leviathan_scale: 2 },
      bonusCardMinRarity: 'epic',
    },
    highlight: true,
  },
];

export const DAILY_MISSION_DEFS: DailyMissionDef[] = [
  {
    id: 'kills_40',
    titlePl: 'Łowca Głębin',
    titleEn: 'Deep Hunter',
    descPl: 'Pokonaj 40 przeciwników w dowolnym trybie walki',
    descEn: 'Defeat 40 enemies in any combat mode',
    target: 40,
    reward: { shells: 160, silverCoins: 45 },
  },
  {
    id: 'clear_stage_or_waves',
    titlePl: 'Strażnik Fali',
    titleEn: 'Wave Guardian',
    descPl: 'Ukończ 1 etap kampanii lub przejdź 5 fal w Obronie/Evencie',
    descEn: 'Clear 1 campaign stage or survive 5 waves in Endless/Event',
    target: 5,
    reward: { pearls: 14, goldCoins: 6, artifacts: { coral_crystal: 1 } },
  },
  {
    id: 'defeat_boss',
    titlePl: 'Pogromca Bossa',
    titleEn: 'Boss Slayer',
    descPl: 'Pokonaj 1 Bossa (kampania, fale, event lub swobodna)',
    descEn: 'Defeat 1 Boss (campaign, endless, event, or free-roam)',
    target: 1,
    reward: { shells: 240, goldCoins: 10, artifacts: { abyssal_gear: 1 } },
  },
  {
    id: 'base_or_freeroam',
    titlePl: 'Gospodarz Rafy',
    titleEn: 'Reef Steward',
    descPl: 'Zbierz zasoby w Bazie lub odwiedź Swobodne Pływanie',
    descEn: 'Collect resources in Base or enter Free-Roam Reef',
    target: 1,
    reward: { shells: 150, pearls: 10, silverCoins: 55 },
  },
];

export const DAILY_ALL_MISSIONS_BONUS: DailyRewardPayload = {
  shells: 450,
  pearls: 28,
  goldCoins: 20,
  artifacts: { volcanic_core: 1, leviathan_scale: 1 },
  bonusCardMinRarity: 'rare',
};

export function getLocalDateKey(nowMs: number = Date.now()): string {
  const d = new Date(nowMs);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function emptyMissionProgress(): Record<DailyMissionId, number> {
  return {
    kills_40: 0,
    clear_stage_or_waves: 0,
    defeat_boss: 0,
    base_or_freeroam: 0,
  };
}

function createFreshDailyState(todayKey: string): DailySystemState {
  return {
    todayKey,
    loginDayCount: 0,
    lastLoginClaimDate: null,
    missionProgress: emptyMissionProgress(),
    claimedMissions: [],
    allMissionsBonusClaimed: false,
  };
}

export function refreshDailyStateForToday(
  state: DailySystemState,
  todayKey: string = getLocalDateKey()
): DailySystemState {
  if (state.todayKey === todayKey) return state;
  // Reset missions each new day; keep loginDayCount cycling 1..7 smoothly
  const nextLoginCount = state.loginDayCount >= 7 ? 0 : state.loginDayCount;
  return {
    todayKey,
    loginDayCount: nextLoginCount,
    lastLoginClaimDate: state.lastLoginClaimDate,
    missionProgress: emptyMissionProgress(),
    claimedMissions: [],
    allMissionsBonusClaimed: false,
  };
}

export function loadDailySystemState(): DailySystemState {
  const today = getLocalDateKey();
  try {
    const raw = window.localStorage.getItem(DAILY_STORAGE_KEY);
    if (!raw) return createFreshDailyState(today);
    const parsed = JSON.parse(raw) as Partial<DailySystemState>;
    const validIds = new Set<string>(DAILY_MISSION_DEFS.map((m) => m.id));
    const progress = emptyMissionProgress();
    if (parsed.missionProgress && typeof parsed.missionProgress === 'object') {
      for (const def of DAILY_MISSION_DEFS) {
        const val = (parsed.missionProgress as Record<string, unknown>)[def.id];
        if (typeof val === 'number' && Number.isFinite(val) && val >= 0) {
          progress[def.id] = Math.min(def.target, Math.floor(val));
        }
      }
    }
    const claimedMissions = Array.isArray(parsed.claimedMissions)
      ? Array.from(
          new Set(
            parsed.claimedMissions.filter(
              (id): id is DailyMissionId =>
                typeof id === 'string' && validIds.has(id)
            )
          )
        )
      : [];
    const baseState: DailySystemState = {
      todayKey: typeof parsed.todayKey === 'string' ? parsed.todayKey : today,
      loginDayCount:
        typeof parsed.loginDayCount === 'number' && Number.isFinite(parsed.loginDayCount)
          ? Math.max(0, Math.min(7, Math.floor(parsed.loginDayCount)))
          : 0,
      lastLoginClaimDate:
        typeof parsed.lastLoginClaimDate === 'string'
          ? parsed.lastLoginClaimDate
          : null,
      missionProgress: progress,
      claimedMissions,
      allMissionsBonusClaimed: Boolean(parsed.allMissionsBonusClaimed),
    };
    const refreshed = refreshDailyStateForToday(baseState, today);
    if (refreshed !== baseState) {
      saveDailySystemState(refreshed);
    }
    return refreshed;
  } catch {
    return createFreshDailyState(today);
  }
}

export function saveDailySystemState(state: DailySystemState): void {
  try {
    window.localStorage.setItem(DAILY_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

export function canClaimDailyLogin(
  state: DailySystemState,
  todayKey: string = getLocalDateKey()
): boolean {
  const s = refreshDailyStateForToday(state, todayKey);
  return s.lastLoginClaimDate !== todayKey;
}

export function getNextLoginDayNumber(
  state: DailySystemState,
  todayKey: string = getLocalDateKey()
): number {
  const s = refreshDailyStateForToday(state, todayKey);
  if (s.lastLoginClaimDate === todayKey) {
    return Math.max(1, Math.min(7, s.loginDayCount));
  }
  return s.loginDayCount >= 7 ? 1 : s.loginDayCount + 1;
}

export function claimDailyLoginReward(
  prev: DailySystemState
): { state: DailySystemState; claimedDay: DailyLoginDayDef | null } {
  const today = getLocalDateKey();
  const s = refreshDailyStateForToday(prev, today);
  if (s.lastLoginClaimDate === today) {
    return { state: s, claimedDay: null };
  }
  const dayNum = s.loginDayCount >= 7 ? 1 : s.loginDayCount + 1;
  const def = DAILY_LOGIN_REWARDS[dayNum - 1] ?? DAILY_LOGIN_REWARDS[0];
  const next: DailySystemState = {
    ...s,
    todayKey: today,
    loginDayCount: dayNum,
    lastLoginClaimDate: today,
  };
  saveDailySystemState(next);
  return { state: next, claimedDay: def };
}

export function incrementDailyMissionProgress(
  prev: DailySystemState,
  missionId: DailyMissionId,
  amount: number = 1
): DailySystemState {
  if (amount <= 0) return prev;
  const today = getLocalDateKey();
  const s = refreshDailyStateForToday(prev, today);
  const def = DAILY_MISSION_DEFS.find((m) => m.id === missionId);
  if (!def) return s;
  const current = s.missionProgress[missionId] ?? 0;
  if (current >= def.target) return s;
  const updated = Math.min(def.target, current + Math.floor(amount));
  if (updated === current) return s;
  const next: DailySystemState = {
    ...s,
    missionProgress: {
      ...s.missionProgress,
      [missionId]: updated,
    },
  };
  saveDailySystemState(next);
  return next;
}

export function claimDailyMissionReward(
  prev: DailySystemState,
  missionId: DailyMissionId
): { state: DailySystemState; mission: DailyMissionDef | null } {
  const today = getLocalDateKey();
  const s = refreshDailyStateForToday(prev, today);
  const def = DAILY_MISSION_DEFS.find((m) => m.id === missionId);
  if (!def) return { state: s, mission: null };
  if (s.claimedMissions.includes(missionId)) {
    return { state: s, mission: null };
  }
  if ((s.missionProgress[missionId] ?? 0) < def.target) {
    return { state: s, mission: null };
  }
  const next: DailySystemState = {
    ...s,
    claimedMissions: [...s.claimedMissions, missionId],
  };
  saveDailySystemState(next);
  return { state: next, mission: def };
}

export function canClaimDailyAllBonus(
  state: DailySystemState,
  todayKey: string = getLocalDateKey()
): boolean {
  const s = refreshDailyStateForToday(state, todayKey);
  if (s.allMissionsBonusClaimed) return false;
  return DAILY_MISSION_DEFS.every((m) => s.claimedMissions.includes(m.id));
}

export function claimDailyAllBonus(
  prev: DailySystemState
): { state: DailySystemState; reward: DailyRewardPayload | null } {
  const today = getLocalDateKey();
  const s = refreshDailyStateForToday(prev, today);
  if (!canClaimDailyAllBonus(s, today)) {
    return { state: s, reward: null };
  }
  const next: DailySystemState = {
    ...s,
    allMissionsBonusClaimed: true,
  };
  saveDailySystemState(next);
  return { state: next, reward: DAILY_ALL_MISSIONS_BONUS };
}

export function countClaimableDailyItems(
  state: DailySystemState,
  todayKey: string = getLocalDateKey()
): number {
  const s = refreshDailyStateForToday(state, todayKey);
  let count = 0;
  if (canClaimDailyLogin(s, todayKey)) count += 1;
  for (const def of DAILY_MISSION_DEFS) {
    if (
      (s.missionProgress[def.id] ?? 0) >= def.target &&
      !s.claimedMissions.includes(def.id)
    ) {
      count += 1;
    }
  }
  if (canClaimDailyAllBonus(s, todayKey)) count += 1;
  return count;
}
