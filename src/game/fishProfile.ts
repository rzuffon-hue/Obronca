const FISH_PROFILE_STORAGE_KEY = 'coral_bastion_fish_profile_v1';

export type FishSkillId =
  | 'rapid'
  | 'multistream'
  | 'shell'
  | 'whirlpool'
  | 'repair';

export const FISH_SKILL_IDS: readonly FishSkillId[] = [
  'rapid',
  'multistream',
  'shell',
  'whirlpool',
  'repair',
];

export const FISH_PROFILE_MAX_LEVEL = 30;

export const FISH_SKILL_MAX_RANKS: Record<FishSkillId, number> = {
  rapid: 6,
  multistream: 3,
  shell: 5,
  whirlpool: 5,
  repair: 5,
};

export interface FishProfileState {
  level: number;
  xp: number;
  skillPoints: number;
  skills: Record<FishSkillId, number>;
}

/**
 * Deliberately slow, rewarding RPG progression curve for the Fish Profile.
 * Lv 1->2: 450 XP, Lv 2->3: 970 XP, Lv 5->6: 3,170 XP, Lv 10->11: 8,084 XP...
 */
export function getXpToNextProfileLevel(level: number): number {
  const safeLv = Math.max(1, Math.floor(level));
  return Math.round(
    450 + (safeLv - 1) * 380 + Math.pow(safeLv - 1, 1.55) * 140
  );
}

export function createInitialFishProfile(): FishProfileState {
  return {
    level: 1,
    xp: 0,
    skillPoints: 0,
    skills: {
      rapid: 0,
      multistream: 0,
      shell: 0,
      whirlpool: 0,
      repair: 0,
    },
  };
}

export function getTotalSpentSkillPoints(profile: FishProfileState): number {
  return FISH_SKILL_IDS.reduce((sum, id) => sum + (profile.skills[id] || 0), 0);
}

export function loadFishProfile(): FishProfileState {
  try {
    const raw = window.localStorage.getItem(FISH_PROFILE_STORAGE_KEY);
    if (!raw) return createInitialFishProfile();
    const parsed = JSON.parse(raw) as Partial<FishProfileState>;
    const level =
      typeof parsed.level === 'number' && Number.isFinite(parsed.level)
        ? Math.max(1, Math.min(FISH_PROFILE_MAX_LEVEL, Math.floor(parsed.level)))
        : 1;
    const maxXp = getXpToNextProfileLevel(level);
    const xp =
      typeof parsed.xp === 'number' && Number.isFinite(parsed.xp)
        ? Math.max(0, Math.min(maxXp - 1, Math.floor(parsed.xp)))
        : 0;
    const rawSkills = parsed.skills ?? ({} as Partial<Record<FishSkillId, number>>);
    const skills: Record<FishSkillId, number> = {
      rapid: Math.max(
        0,
        Math.min(FISH_SKILL_MAX_RANKS.rapid, Math.floor(Number(rawSkills.rapid) || 0))
      ),
      multistream: Math.max(
        0,
        Math.min(
          FISH_SKILL_MAX_RANKS.multistream,
          Math.floor(Number(rawSkills.multistream) || 0)
        )
      ),
      shell: Math.max(
        0,
        Math.min(FISH_SKILL_MAX_RANKS.shell, Math.floor(Number(rawSkills.shell) || 0))
      ),
      whirlpool: Math.max(
        0,
        Math.min(
          FISH_SKILL_MAX_RANKS.whirlpool,
          Math.floor(Number(rawSkills.whirlpool) || 0)
        )
      ),
      repair: Math.max(
        0,
        Math.min(
          FISH_SKILL_MAX_RANKS.repair,
          Math.floor(Number(rawSkills.repair) || 0)
        )
      ),
    };
    const earnedPoints = Math.max(0, level - 1);
    const spent = FISH_SKILL_IDS.reduce((sum, id) => sum + skills[id], 0);
    const skillPoints = Math.max(0, earnedPoints - spent);

    return {
      level,
      xp,
      skillPoints,
      skills,
    };
  } catch {
    return createInitialFishProfile();
  }
}

export function saveFishProfile(state: FishProfileState): void {
  try {
    window.localStorage.setItem(FISH_PROFILE_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage errors
  }
}

export function awardFishProfileXp(
  prev: FishProfileState,
  amount: number
): { state: FishProfileState; levelsGained: number } {
  const add = Math.max(0, Math.floor(amount));
  if (add <= 0 || prev.level >= FISH_PROFILE_MAX_LEVEL) {
    return { state: prev, levelsGained: 0 };
  }

  let level = prev.level;
  let xp = prev.xp + add;
  let skillPoints = prev.skillPoints;
  let levelsGained = 0;

  while (level < FISH_PROFILE_MAX_LEVEL) {
    const needed = getXpToNextProfileLevel(level);
    if (xp < needed) break;
    xp -= needed;
    level += 1;
    skillPoints += 1;
    levelsGained += 1;
  }

  if (level >= FISH_PROFILE_MAX_LEVEL) {
    xp = 0;
  }

  const next: FishProfileState = {
    level,
    xp,
    skillPoints,
    skills: { ...prev.skills },
  };
  saveFishProfile(next);
  return { state: next, levelsGained };
}

export function spendFishSkillPoint(
  prev: FishProfileState,
  skillId: FishSkillId
): { state: FishProfileState; ok: boolean } {
  const curRank = prev.skills[skillId] ?? 0;
  const maxRank = FISH_SKILL_MAX_RANKS[skillId];
  if (prev.skillPoints <= 0 || curRank >= maxRank) {
    return { state: prev, ok: false };
  }
  const next: FishProfileState = {
    ...prev,
    skillPoints: prev.skillPoints - 1,
    skills: {
      ...prev.skills,
      [skillId]: curRank + 1,
    },
  };
  saveFishProfile(next);
  return { state: next, ok: true };
}

export function resetFishSkills(prev: FishProfileState): FishProfileState {
  const earnedPoints = Math.max(0, prev.level - 1);
  const next: FishProfileState = {
    ...prev,
    skillPoints: earnedPoints,
    skills: {
      rapid: 0,
      multistream: 0,
      shell: 0,
      whirlpool: 0,
      repair: 0,
    },
  };
  saveFishProfile(next);
  return next;
}

export function setFishProfileLevel(
  prev: FishProfileState,
  targetLevel: number
): FishProfileState {
  const clamped = Math.max(
    1,
    Math.min(FISH_PROFILE_MAX_LEVEL, Math.floor(targetLevel))
  );
  const earnedPoints = Math.max(0, clamped - 1);
  const spent = getTotalSpentSkillPoints(prev);
  const skills =
    spent > earnedPoints
      ? {
          rapid: 0,
          multistream: 0,
          shell: 0,
          whirlpool: 0,
          repair: 0,
        }
      : { ...prev.skills };
  const finalSpent = spent > earnedPoints ? 0 : spent;
  const next: FishProfileState = {
    level: clamped,
    xp: 0,
    skillPoints: Math.max(0, earnedPoints - finalSpent),
    skills,
  };
  saveFishProfile(next);
  return next;
}
