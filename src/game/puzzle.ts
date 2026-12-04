import { ArtifactCostMap } from './base';
import { StageNumber } from './types';

export type PuzzleAlbumId = 'dory10x10' | 'doryFriends5x5' | 'sponge10x10';

export const PUZZLE_GRID_SIZE = 10;
export const PUZZLE_TOTAL_PIECES = PUZZLE_GRID_SIZE * PUZZLE_GRID_SIZE; // 100

export const PUZZLE_5X5_GRID_SIZE = 5;
export const PUZZLE_5X5_TOTAL_PIECES =
  PUZZLE_5X5_GRID_SIZE * PUZZLE_5X5_GRID_SIZE; // 25

export const PUZZLE_ARTWORK_URLS: Record<PuzzleAlbumId, string> = {
  dory10x10: '/src/assets/images/puzzle_reward_dory_relic_1796155466840.jpg',
  doryFriends5x5: '/src/assets/images/puzzle_reward_nemo_relic_1796155469968.jpg',
  sponge10x10: '/src/assets/images/puzzle_sponge_reef_1796385192171.jpg',
};

const PUZZLE_STORAGE_KEY = 'coral_bastion_puzzle_v1';
const PUZZLE_5X5_STORAGE_KEY = 'coral_bastion_puzzle_5x5_v1';
const PUZZLE_SPONGE_STORAGE_KEY = 'coral_bastion_puzzle_sponge_v1';

export function getAlbumForStage(stage: StageNumber): PuzzleAlbumId {
  if (stage >= 12) return 'sponge10x10';
  return stage >= 4 ? 'doryFriends5x5' : 'dory10x10';
}

export interface PuzzleProgress {
  unlockedPieces: number[];
  lastAwardedPiece: number | null;
  skinUnlocked: boolean;
  claimedMilestones: number[];
}

export interface PuzzleAwardResult {
  progress: PuzzleProgress;
  awardedPiece: number | null;
  justUnlockedSkin: boolean;
}

export interface PuzzleMilestoneReward {
  threshold: number;
  labelPl: string;
  labelEn: string;
  shells: number;
  pearls: number;
  goldCoins: number;
  artifacts?: ArtifactCostMap;
}

export const PUZZLE_MILESTONES: Record<PuzzleAlbumId, PuzzleMilestoneReward[]> = {
  dory10x10: [
    {
      threshold: 25,
      labelPl: 'Skrytka Prądów (25/100)',
      labelEn: 'Current Cache (25/100)',
      shells: 300,
      pearls: 3,
      goldCoins: 8,
    },
    {
      threshold: 50,
      labelPl: 'Skarbiec Królewski (50/100)',
      labelEn: 'Royal Treasury (50/100)',
      shells: 650,
      pearls: 6,
      goldCoins: 15,
      artifacts: { coral_crystal: 2 },
    },
    {
      threshold: 75,
      labelPl: 'Relikwia Głębin (75/100)',
      labelEn: 'Abyssal Relic (75/100)',
      shells: 1000,
      pearls: 9,
      goldCoins: 25,
      artifacts: { abyssal_gear: 2, volcanic_core: 1 },
    },
    {
      threshold: 100,
      labelPl: 'Mityczny Skarbiec Dory (100/100)',
      labelEn: 'Mythic Dory Vault (100/100)',
      shells: 1800,
      pearls: 15,
      goldCoins: 50,
      artifacts: {
        coral_crystal: 2,
        abyssal_gear: 2,
        volcanic_core: 2,
        leviathan_scale: 2,
      },
    },
  ],
  doryFriends5x5: [
    {
      threshold: 5,
      labelPl: 'Pąk Anemona (5/25)',
      labelEn: 'Anemone Bloom (5/25)',
      shells: 260,
      pearls: 3,
      goldCoins: 6,
    },
    {
      threshold: 12,
      labelPl: 'Skrzynia Wodorostów (12/25)',
      labelEn: 'Kelp Vault (12/25)',
      shells: 550,
      pearls: 5,
      goldCoins: 14,
      artifacts: { abyssal_gear: 2 },
    },
    {
      threshold: 18,
      labelPl: 'Słoneczny Relikt (18/25)',
      labelEn: 'Solar Relic (18/25)',
      shells: 900,
      pearls: 8,
      goldCoins: 22,
      artifacts: { volcanic_core: 2 },
    },
    {
      threshold: 25,
      labelPl: 'Mityczny Skarbiec Błazenka (25/25)',
      labelEn: 'Mythic Clownfish Vault (25/25)',
      shells: 1500,
      pearls: 14,
      goldCoins: 45,
      artifacts: {
        coral_crystal: 2,
        volcanic_core: 2,
        leviathan_scale: 2,
      },
    },
  ],
  sponge10x10: [
    {
      threshold: 25,
      labelPl: 'Skrzynka Bąbelkowej Kuchni (25/100)',
      labelEn: 'Bubble Kitchen Cache (25/100)',
      shells: 500,
      pearls: 6,
      goldCoins: 15,
      artifacts: { coral_crystal: 2 },
    },
    {
      threshold: 50,
      labelPl: 'Skarbiec Kanciastej Rafy (50/100)',
      labelEn: 'Square Reef Vault (50/100)',
      shells: 1100,
      pearls: 12,
      goldCoins: 30,
      artifacts: { abyssal_gear: 3, volcanic_core: 2 },
    },
    {
      threshold: 75,
      labelPl: 'Relikt Złotej Łopatki (75/100)',
      labelEn: 'Golden Spatula Relic (75/100)',
      shells: 1800,
      pearls: 18,
      goldCoins: 45,
      artifacts: { volcanic_core: 3, leviathan_scale: 2 },
    },
    {
      threshold: 100,
      labelPl: 'Wielki Skarb Ananasowej Rafy (100/100)',
      labelEn: 'Grand Pineapple Reef Vault (100/100)',
      shells: 3000,
      pearls: 30,
      goldCoins: 80,
      artifacts: {
        coral_crystal: 4,
        abyssal_gear: 4,
        volcanic_core: 4,
        leviathan_scale: 4,
      },
    },
  ],
};

export interface MythicPuzzleBonuses {
  doryUnlocked: boolean;
  clownfishUnlocked: boolean;
  spongeUnlocked: boolean;
  damageMult: number;
  bonusStreams: number;
  xpMult: number;
  silverMult: number;
  fireRateScale: number;
  critBonus: number;
  hpBonus: number;
  regenPer4s: number;
  doubleArtifacts: boolean;
}

export const DEFAULT_MYTHIC_PUZZLE_BONUSES: MythicPuzzleBonuses = {
  doryUnlocked: false,
  clownfishUnlocked: false,
  spongeUnlocked: false,
  damageMult: 1,
  bonusStreams: 0,
  xpMult: 1,
  silverMult: 1,
  fireRateScale: 1,
  critBonus: 0,
  hpBonus: 0,
  regenPer4s: 0,
  doubleArtifacts: false,
};

export function computeMythicPuzzleBonuses(
  progress10x10: PuzzleProgress,
  progress5x5: PuzzleProgress,
  progressSponge?: PuzzleProgress
): MythicPuzzleBonuses {
  const dory = progress10x10.skinUnlocked;
  const clownfish = progress5x5.skinUnlocked;
  const sponge = Boolean(progressSponge?.skinUnlocked);
  return {
    doryUnlocked: dory,
    clownfishUnlocked: clownfish,
    spongeUnlocked: sponge,
    damageMult: (dory ? 1.25 : 1) * (sponge ? 1.2 : 1),
    bonusStreams: (dory ? 1 : 0) + (sponge ? 1 : 0),
    xpMult: (dory ? 1.3 : 1) * (sponge ? 1.2 : 1),
    silverMult: (dory ? 1.3 : 1) * (sponge ? 1.2 : 1),
    fireRateScale: (clownfish ? 0.82 : 1) * (sponge ? 0.9 : 1),
    critBonus: (clownfish ? 0.15 : 0) + (sponge ? 0.1 : 0),
    hpBonus: (clownfish ? 60 : 0) + (sponge ? 80 : 0),
    regenPer4s: (clownfish ? 3 : 0) + (sponge ? 4 : 0),
    doubleArtifacts: clownfish || sponge,
  };
}

const DEFAULT_PUZZLE: PuzzleProgress = {
  unlockedPieces: [],
  lastAwardedPiece: null,
  skinUnlocked: false,
  claimedMilestones: [],
};

function loadPuzzleByKey(storageKey: string, totalPieces: number): PuzzleProgress {
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) {
      return { ...DEFAULT_PUZZLE, unlockedPieces: [], claimedMilestones: [] };
    }
    const parsed = JSON.parse(raw) as Partial<PuzzleProgress>;
    const valid = Array.isArray(parsed.unlockedPieces)
      ? Array.from(
          new Set(
            parsed.unlockedPieces.filter(
              (n): n is number =>
                typeof n === 'number' &&
                Number.isInteger(n) &&
                n >= 0 &&
                n < totalPieces
            )
          )
        ).sort((a, b) => a - b)
      : [];
    const claimedMilestones = Array.isArray(parsed.claimedMilestones)
      ? Array.from(
          new Set(
            parsed.claimedMilestones.filter(
              (n): n is number => typeof n === 'number' && Number.isInteger(n) && n > 0
            )
          )
        ).sort((a, b) => a - b)
      : [];
    const skinUnlocked =
      Boolean(parsed.skinUnlocked) || valid.length >= totalPieces;
    return {
      unlockedPieces: valid,
      lastAwardedPiece:
        typeof parsed.lastAwardedPiece === 'number' &&
        parsed.lastAwardedPiece >= 0 &&
        parsed.lastAwardedPiece < totalPieces
          ? parsed.lastAwardedPiece
          : null,
      skinUnlocked,
      claimedMilestones,
    };
  } catch {
    return { ...DEFAULT_PUZZLE, unlockedPieces: [], claimedMilestones: [] };
  }
}

function savePuzzleByKey(storageKey: string, progress: PuzzleProgress): void {
  try {
    window.localStorage.setItem(storageKey, JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors
  }
}

function awardRandomByKey(
  storageKey: string,
  totalPieces: number
): PuzzleAwardResult {
  const current = loadPuzzleByKey(storageKey, totalPieces);
  const owned = new Set(current.unlockedPieces);
  const remaining: number[] = [];
  for (let i = 0; i < totalPieces; i++) {
    if (!owned.has(i)) remaining.push(i);
  }

  if (remaining.length === 0) {
    const done: PuzzleProgress = {
      unlockedPieces: current.unlockedPieces,
      lastAwardedPiece: current.lastAwardedPiece,
      skinUnlocked: true,
      claimedMilestones: current.claimedMilestones,
    };
    savePuzzleByKey(storageKey, done);
    return {
      progress: done,
      awardedPiece: null,
      justUnlockedSkin: false,
    };
  }

  const picked = remaining[Math.floor(Math.random() * remaining.length)];
  const nextPieces = [...current.unlockedPieces, picked].sort((a, b) => a - b);
  const justUnlockedSkin =
    !current.skinUnlocked && nextPieces.length >= totalPieces;

  const next: PuzzleProgress = {
    unlockedPieces: nextPieces,
    lastAwardedPiece: picked,
    skinUnlocked: current.skinUnlocked || nextPieces.length >= totalPieces,
    claimedMilestones: current.claimedMilestones,
  };
  savePuzzleByKey(storageKey, next);

  return {
    progress: next,
    awardedPiece: picked,
    justUnlockedSkin,
  };
}

export function loadPuzzleProgress(): PuzzleProgress {
  return loadPuzzleByKey(PUZZLE_STORAGE_KEY, PUZZLE_TOTAL_PIECES);
}

export function awardRandomPuzzlePiece(): PuzzleAwardResult {
  return awardRandomByKey(PUZZLE_STORAGE_KEY, PUZZLE_TOTAL_PIECES);
}

export function loadPuzzle5x5Progress(): PuzzleProgress {
  return loadPuzzleByKey(PUZZLE_5X5_STORAGE_KEY, PUZZLE_5X5_TOTAL_PIECES);
}

export function awardRandomPuzzle5x5Piece(): PuzzleAwardResult {
  return awardRandomByKey(PUZZLE_5X5_STORAGE_KEY, PUZZLE_5X5_TOTAL_PIECES);
}

export function loadPuzzleSpongeProgress(): PuzzleProgress {
  return loadPuzzleByKey(PUZZLE_SPONGE_STORAGE_KEY, PUZZLE_TOTAL_PIECES);
}

export function awardRandomPuzzleSpongePiece(): PuzzleAwardResult {
  return awardRandomByKey(PUZZLE_SPONGE_STORAGE_KEY, PUZZLE_TOTAL_PIECES);
}

function getStorageSpecForAlbum(album: PuzzleAlbumId): {
  storageKey: string;
  totalPieces: number;
} {
  if (album === 'doryFriends5x5') {
    return {
      storageKey: PUZZLE_5X5_STORAGE_KEY,
      totalPieces: PUZZLE_5X5_TOTAL_PIECES,
    };
  }
  if (album === 'sponge10x10') {
    return {
      storageKey: PUZZLE_SPONGE_STORAGE_KEY,
      totalPieces: PUZZLE_TOTAL_PIECES,
    };
  }
  return {
    storageKey: PUZZLE_STORAGE_KEY,
    totalPieces: PUZZLE_TOTAL_PIECES,
  };
}

export function completePuzzleAlbumForTesting(
  album: PuzzleAlbumId
): PuzzleProgress {
  const { storageKey, totalPieces } = getStorageSpecForAlbum(album);
  const current = loadPuzzleByKey(storageKey, totalPieces);
  const allPieces = Array.from({ length: totalPieces }, (_, i) => i);
  const next: PuzzleProgress = {
    unlockedPieces: allPieces,
    lastAwardedPiece: totalPieces - 1,
    skinUnlocked: true,
    claimedMilestones: current.claimedMilestones,
  };
  savePuzzleByKey(storageKey, next);
  return next;
}

export function claimPuzzleMilestone(
  album: PuzzleAlbumId,
  threshold: number
): { progress: PuzzleProgress; reward: PuzzleMilestoneReward } | null {
  const { storageKey, totalPieces } = getStorageSpecForAlbum(album);
  const current = loadPuzzleByKey(storageKey, totalPieces);
  const milestone = PUZZLE_MILESTONES[album].find((m) => m.threshold === threshold);
  if (!milestone) return null;
  if (current.unlockedPieces.length < milestone.threshold) return null;
  if (current.claimedMilestones.includes(milestone.threshold)) return null;

  const next: PuzzleProgress = {
    ...current,
    claimedMilestones: [...current.claimedMilestones, milestone.threshold].sort(
      (a, b) => a - b
    ),
  };
  savePuzzleByKey(storageKey, next);
  return { progress: next, reward: milestone };
}

export function countClaimablePuzzleMilestones(
  progress10x10: PuzzleProgress,
  progress5x5: PuzzleProgress,
  progressSponge?: PuzzleProgress
): number {
  let count = 0;
  for (const m of PUZZLE_MILESTONES.dory10x10) {
    if (
      progress10x10.unlockedPieces.length >= m.threshold &&
      !progress10x10.claimedMilestones.includes(m.threshold)
    ) {
      count++;
    }
  }
  for (const m of PUZZLE_MILESTONES.doryFriends5x5) {
    if (
      progress5x5.unlockedPieces.length >= m.threshold &&
      !progress5x5.claimedMilestones.includes(m.threshold)
    ) {
      count++;
    }
  }
  if (progressSponge) {
    for (const m of PUZZLE_MILESTONES.sponge10x10) {
      if (
        progressSponge.unlockedPieces.length >= m.threshold &&
        !progressSponge.claimedMilestones.includes(m.threshold)
      ) {
        count++;
      }
    }
  }
  return count;
}

/**
 * Renders a vibrant, richly detailed comic-book animated-film portrait of the
 * Royal Blue Tang ("Gdzie jest Dory"-inspired) hero fish across the full square canvas
 * so every single tile in the 10x10 puzzle reveals colorful reef details.
 */
export function drawBlueTangPuzzleArtwork(
  ctx: CanvasRenderingContext2D,
  size: number
): void {
  ctx.save();
  const s = size / 600;
  ctx.scale(s, s);

  // 1. Sunlit tropical turquoise ocean gradient
  const bg = ctx.createLinearGradient(0, 0, 0, 600);
  bg.addColorStop(0, '#38bdf8');
  bg.addColorStop(0.32, '#0284c7');
  bg.addColorStop(0.72, '#075985');
  bg.addColorStop(1, '#082f49');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 600, 600);

  // 2. Radiant sunlit water rays from top center
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  const rays = [
    { x: 110, w: 72, skew: -95, a: 0.24 },
    { x: 235, w: 96, skew: -40, a: 0.3 },
    { x: 360, w: 84, skew: 35, a: 0.26 },
    { x: 485, w: 68, skew: 80, a: 0.2 },
  ];
  for (const r of rays) {
    const g = ctx.createLinearGradient(r.x, 0, r.x + r.skew, 520);
    g.addColorStop(0, `rgba(224, 242, 254, ${r.a})`);
    g.addColorStop(0.65, `rgba(103, 232, 249, ${r.a * 0.4})`);
    g.addColorStop(1, 'rgba(14, 116, 144, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(r.x - r.w * 0.5, 0);
    ctx.lineTo(r.x + r.w * 0.5, 0);
    ctx.lineTo(r.x + r.skew + r.w * 0.9, 540);
    ctx.lineTo(r.x + r.skew - r.w * 0.9, 540);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // 3. Distant coral reef arch framing the illustration
  ctx.fillStyle = '#0c4a6e';
  ctx.beginPath();
  ctx.moveTo(0, 600);
  ctx.lineTo(0, 210);
  ctx.quadraticCurveTo(80, 120, 145, 250);
  ctx.quadraticCurveTo(185, 340, 130, 480);
  ctx.lineTo(470, 480);
  ctx.quadraticCurveTo(420, 320, 475, 210);
  ctx.quadraticCurveTo(535, 110, 600, 185);
  ctx.lineTo(600, 600);
  ctx.closePath();
  ctx.fill();

  // 4. Sandy seafloor & vibrant swaying anemones / corals in foreground
  const sand = ctx.createLinearGradient(0, 470, 0, 600);
  sand.addColorStop(0, '#fde68a');
  sand.addColorStop(0.45, '#f59e0b');
  sand.addColorStop(1, '#92400e');
  ctx.fillStyle = sand;
  ctx.beginPath();
  ctx.moveTo(0, 520);
  ctx.quadraticCurveTo(180, 468, 340, 504);
  ctx.quadraticCurveTo(480, 534, 600, 485);
  ctx.lineTo(600, 600);
  ctx.lineTo(0, 600);
  ctx.closePath();
  ctx.fill();

  // Colorful coral branches left & right
  const corals = [
    { x: 64, y: 530, color: '#fb7185', tip: '#fda4af', dir: 1 },
    { x: 145, y: 545, color: '#a855f7', tip: '#e9d5ff', dir: 1 },
    { x: 468, y: 542, color: '#f97316', tip: '#fed7aa', dir: -1 },
    { x: 538, y: 518, color: '#ec4899', tip: '#fbcfe8', dir: -1 },
  ];
  for (const c of corals) {
    ctx.strokeStyle = c.color;
    ctx.lineCap = 'round';
    ctx.lineWidth = 18;
    ctx.beginPath();
    ctx.moveTo(c.x, c.y);
    ctx.quadraticCurveTo(c.x - 16 * c.dir, c.y - 58, c.x - 42 * c.dir, c.y - 108);
    ctx.moveTo(c.x, c.y - 26);
    ctx.quadraticCurveTo(c.x + 18 * c.dir, c.y - 74, c.x + 38 * c.dir, c.y - 122);
    ctx.moveTo(c.x - 4 * c.dir, c.y - 44);
    ctx.lineTo(c.x - 2 * c.dir, c.y - 134);
    ctx.stroke();

    ctx.fillStyle = c.tip;
    for (const [tx, ty] of [
      [c.x - 42 * c.dir, c.y - 108],
      [c.x + 38 * c.dir, c.y - 122],
      [c.x - 2 * c.dir, c.y - 134],
    ]) {
      ctx.beginPath();
      ctx.arc(tx, ty, 10, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Lush sea anemone cushion at bottom center
  for (let i = -5; i <= 5; i++) {
    const ax = 300 + i * 24;
    const ay = 528 + Math.abs(i) * 4;
    ctx.strokeStyle = i % 2 === 0 ? '#14b8a6' : '#2dd4bf';
    ctx.lineWidth = 13;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(ax, ay + 32);
    ctx.quadraticCurveTo(ax + i * 3, ay - 8, ax + i * 6, ay - 34 + Math.abs(i) * 2);
    ctx.stroke();
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(ax + i * 6, ay - 34 + Math.abs(i) * 2, 6.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Cute coral starfish on seafloor
  ctx.save();
  ctx.translate(205, 558);
  ctx.rotate(-0.22);
  ctx.fillStyle = '#fb7185';
  ctx.strokeStyle = '#881337';
  ctx.lineWidth = 3;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? 28 : 12;
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
    if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // 5. HERO SUBJECT: Cheerful Royal Blue Tang ("Dory"-inspired) Fish!
  ctx.save();
  ctx.translate(308, 286);
  ctx.rotate(-0.07);

  // Soft golden-aqua hero halo
  const halo = ctx.createRadialGradient(0, 0, 40, 0, 0, 235);
  halo.addColorStop(0, 'rgba(254, 240, 138, 0.32)');
  halo.addColorStop(0.55, 'rgba(56, 189, 248, 0.22)');
  halo.addColorStop(1, 'rgba(56, 189, 248, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(0, 0, 235, 0, Math.PI * 2);
  ctx.fill();

  // Iconic bright sunny-yellow V-shaped tail fin with crisp black edge
  const tailGrad = ctx.createLinearGradient(-135, 0, -238, 0);
  tailGrad.addColorStop(0, '#facc15');
  tailGrad.addColorStop(0.65, '#fde047');
  tailGrad.addColorStop(1, '#fef9c3');
  ctx.fillStyle = tailGrad;
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 7;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(-125, -18);
  ctx.lineTo(-228, -94);
  ctx.quadraticCurveTo(-205, 0, -228, 94);
  ctx.lineTo(-125, 18);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Black upper & lower tail trim stripes (iconic Blue Tang feature!)
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.moveTo(-132, -16);
  ctx.lineTo(-224, -90);
  ctx.lineTo(-214, -64);
  ctx.lineTo(-135, -8);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-132, 16);
  ctx.lineTo(-224, 90);
  ctx.lineTo(-214, 64);
  ctx.lineTo(-135, 8);
  ctx.closePath();
  ctx.fill();

  // Flowing royal-blue dorsal & ventral fins with dark ink outlines
  ctx.fillStyle = '#1d4ed8';
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(-112, -55);
  ctx.bezierCurveTo(-56, -152, 62, -148, 108, -74);
  ctx.quadraticCurveTo(10, -88, -112, -55);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(-110, 56);
  ctx.bezierCurveTo(-48, 146, 56, 138, 98, 74);
  ctx.quadraticCurveTo(6, 86, -110, 56);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Main rounded oval royal-blue tang body
  const bodyGrad = ctx.createRadialGradient(45, -35, 20, 0, 0, 185);
  bodyGrad.addColorStop(0, '#60a5fa');
  bodyGrad.addColorStop(0.45, '#2563eb');
  bodyGrad.addColorStop(1, '#1e3a8a');
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.moveTo(166, 4);
  ctx.bezierCurveTo(156, -104, 18, -124, -84, -84);
  ctx.bezierCurveTo(-132, -64, -144, -22, -144, 0);
  ctx.bezierCurveTo(-144, 24, -132, 66, -82, 86);
  ctx.bezierCurveTo(22, 124, 156, 104, 166, 4);
  ctx.closePath();
  ctx.fill();

  // Signature Blue Tang jet-black "painter's palette" marking inside body clip
  ctx.save();
  ctx.clip();

  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.moveTo(78, -96);
  ctx.bezierCurveTo(20, -102, -48, -92, -132, -32);
  ctx.lineTo(-148, -8);
  ctx.lineTo(-148, 12);
  ctx.bezierCurveTo(-66, -26, -10, -34, 48, -18);
  ctx.bezierCurveTo(78, -10, 96, -34, 88, -68);
  ctx.closePath();
  ctx.fill();

  // Royal blue oval cutout inside the black palette loop (classic Regal Tang look!)
  ctx.fillStyle = '#2563eb';
  ctx.beginPath();
  ctx.ellipse(-28, -54, 48, 22, -0.18, 0, Math.PI * 2);
  ctx.fill();

  // Soft glossy highlight along upper brow
  ctx.fillStyle = 'rgba(191, 219, 254, 0.34)';
  ctx.beginPath();
  ctx.ellipse(54, -64, 62, 22, 0.2, 0, Math.PI * 2);
  ctx.fill();

  // Yellow triangular wedge leading into the tail
  ctx.fillStyle = '#fde047';
  ctx.beginPath();
  ctx.moveTo(-148, -20);
  ctx.lineTo(-96, 0);
  ctx.lineTo(-148, 20);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Crisp comic ink outline around body
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(166, 4);
  ctx.bezierCurveTo(156, -104, 18, -124, -84, -84);
  ctx.bezierCurveTo(-132, -64, -144, -22, -144, 0);
  ctx.bezierCurveTo(-144, 24, -132, 66, -82, 86);
  ctx.bezierCurveTo(22, 124, 156, 104, 166, 4);
  ctx.closePath();
  ctx.stroke();

  // Yellow-tipped fluttering side pectoral fin
  const pecGrad = ctx.createLinearGradient(25, 16, -54, 72);
  pecGrad.addColorStop(0, '#1d4ed8');
  pecGrad.addColorStop(0.55, '#3b82f6');
  pecGrad.addColorStop(0.82, '#fde047');
  pecGrad.addColorStop(1, '#facc15');
  ctx.fillStyle = pecGrad;
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(28, 24);
  ctx.bezierCurveTo(-6, 86, -68, 76, -58, 30);
  ctx.bezierCurveTo(-48, 6, 4, 10, 28, 24);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Big cheerful cartoon eye (iconic friendly wide-eyed expression!)
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(88, -22, 33, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Magenta-violet cartoon iris
  const irisGrad = ctx.createRadialGradient(94, -20, 4, 94, -20, 21);
  irisGrad.addColorStop(0, '#f472b6');
  irisGrad.addColorStop(0.6, '#db2777');
  irisGrad.addColorStop(1, '#831843');
  ctx.fillStyle = irisGrad;
  ctx.beginPath();
  ctx.arc(95, -20, 20, 0, Math.PI * 2);
  ctx.fill();

  // Deep glossy pupil + sparkle highlights
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(98, -20, 11.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(105, -28, 6.2, 0, Math.PI * 2);
  ctx.arc(89, -12, 3.2, 0, Math.PI * 2);
  ctx.fill();

  // Cute freckles & big happy smile!
  ctx.fillStyle = '#93c5fd';
  for (const [fx, fy] of [
    [122, 6],
    [131, 12],
    [116, 15],
  ]) {
    ctx.beginPath();
    ctx.arc(fx, fy, 3.2, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 5.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(154, 24);
  ctx.quadraticCurveTo(132, 48, 108, 32);
  ctx.stroke();

  ctx.restore();

  // 6. Floating glowing bubbles & golden sparkles in all corners
  const bubbles = [
    { x: 86, y: 92, r: 22 },
    { x: 132, y: 146, r: 12 },
    { x: 498, y: 108, r: 26 },
    { x: 454, y: 162, r: 14 },
    { x: 526, y: 312, r: 17 },
    { x: 68, y: 334, r: 16 },
    { x: 260, y: 84, r: 11 },
    { x: 382, y: 432, r: 14 },
  ];
  for (const b of bubbles) {
    const bgRad = ctx.createRadialGradient(
      b.x - b.r * 0.3,
      b.y - b.r * 0.3,
      1,
      b.x,
      b.y,
      b.r
    );
    bgRad.addColorStop(0, 'rgba(255,255,255,0.85)');
    bgRad.addColorStop(0.55, 'rgba(186,230,253,0.28)');
    bgRad.addColorStop(1, 'rgba(125,211,252,0.55)');
    ctx.fillStyle = bgRad;
    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore();
}

/**
 * Renders a bright animated-adventure portrait of the Finding Dory Friends crew
 * (Clownfish hero + cheerful Blue Tang + friendly Red Camouflage Octopus in a sunlit Kelp Forest)
 * for the new 5x5 Puzzle Album earned by clearing Stages 4–6.
 */
export function drawDoryFriends5x5Artwork(
  ctx: CanvasRenderingContext2D,
  size: number
): void {
  ctx.save();
  const s = size / 600;
  ctx.scale(s, s);

  // 1. Sunlit emerald-turquoise California Kelp Forest backdrop
  const bg = ctx.createLinearGradient(0, 0, 0, 600);
  bg.addColorStop(0, '#67e8f9');
  bg.addColorStop(0.28, '#0891b2');
  bg.addColorStop(0.68, '#0f5156');
  bg.addColorStop(1, '#042f2e');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 600, 600);

  // Golden sunbeams filtering through kelp canopy
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  for (const r of [
    { x: 140, w: 80, skew: -65, a: 0.28 },
    { x: 300, w: 110, skew: 15, a: 0.32 },
    { x: 460, w: 80, skew: 75, a: 0.25 },
  ]) {
    const g = ctx.createLinearGradient(r.x, 0, r.x + r.skew, 540);
    g.addColorStop(0, `rgba(254, 249, 195, ${r.a})`);
    g.addColorStop(0.6, `rgba(110, 231, 183, ${r.a * 0.45})`);
    g.addColorStop(1, 'rgba(16, 185, 129, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(r.x - r.w * 0.5, 0);
    ctx.lineTo(r.x + r.w * 0.5, 0);
    ctx.lineTo(r.x + r.skew + r.w * 0.85, 560);
    ctx.lineTo(r.x + r.skew - r.w * 0.85, 560);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // Giant swaying Kelp stalks framing left & right edges
  const drawKelpStalk = (bx: number, lean: number, color: string, leafColor: string) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = 14;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(bx, 600);
    ctx.bezierCurveTo(bx + lean, 420, bx - lean * 0.8, 220, bx + lean * 0.4, 20);
    ctx.stroke();

    ctx.fillStyle = leafColor;
    ctx.strokeStyle = '#064e3b';
    ctx.lineWidth = 3;
    for (let y = 520; y >= 70; y -= 62) {
      const dir = (y / 62) % 2 === 0 ? 1 : -1;
      const sx = bx + Math.sin(y * 0.012) * lean * 0.5;
      ctx.save();
      ctx.translate(sx, y);
      ctx.rotate(dir * 0.55);
      ctx.beginPath();
      ctx.ellipse(dir * 32, 0, 34, 13, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  };

  drawKelpStalk(64, 34, '#065f46', '#22c55e');
  drawKelpStalk(122, -22, '#047857', '#4ade80');
  drawKelpStalk(536, -34, '#065f46', '#22c55e');
  drawKelpStalk(480, 24, '#047857', '#4ade80');

  // Sandy ocean floor with Marine Institute archway silhouette
  const sand = ctx.createLinearGradient(0, 470, 0, 600);
  sand.addColorStop(0, '#fde68a');
  sand.addColorStop(0.5, '#f59e0b');
  sand.addColorStop(1, '#92400e');
  ctx.fillStyle = sand;
  ctx.beginPath();
  ctx.moveTo(0, 515);
  ctx.quadraticCurveTo(300, 468, 600, 515);
  ctx.lineTo(600, 600);
  ctx.lineTo(0, 600);
  ctx.closePath();
  ctx.fill();

  // Friendly Red-Orange Octopus peeking happily from bottom-right corner
  ctx.save();
  ctx.translate(458, 438);
  ctx.fillStyle = '#ea580c';
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.ellipse(0, 0, 74, 58, -0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Grumpy-cute cartoon eyes
  for (const ex of [-22, 14]) {
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(ex, -6, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(ex - 2, -5, 6, 0, Math.PI * 2);
    ctx.fill();
    // Heavy flat eyelid
    ctx.fillStyle = '#c2410c';
    ctx.beginPath();
    ctx.arc(ex, -6, 15, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();

  // Small cheerful Blue Tang friend swimming in upper-left background
  ctx.save();
  ctx.translate(185, 165);
  ctx.scale(0.52, 0.52);
  ctx.fillStyle = '#fde047';
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(-90, -10);
  ctx.lineTo(-165, -62);
  ctx.lineTo(-165, 62);
  ctx.lineTo(-90, 10);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#2563eb';
  ctx.beginPath();
  ctx.ellipse(0, 0, 112, 72, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.ellipse(-18, -18, 56, 26, -0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(58, -14, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#db2777';
  ctx.beginPath();
  ctx.arc(63, -14, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(65, -14, 6.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // MAIN HERO CENTERPIECE: Cheerful Cartoon Reef Clownfish ("Błazenek Nemo")!
  ctx.save();
  ctx.translate(298, 326);
  ctx.rotate(-0.08);

  // Soft golden aura behind Clownfish
  const aura = ctx.createRadialGradient(0, 0, 35, 0, 0, 210);
  aura.addColorStop(0, 'rgba(254, 240, 138, 0.42)');
  aura.addColorStop(0.6, 'rgba(251, 146, 60, 0.2)');
  aura.addColorStop(1, 'rgba(251, 146, 60, 0)');
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(0, 0, 210, 0, Math.PI * 2);
  ctx.fill();

  // Rounded orange-and-black-tipped tail fin
  ctx.fillStyle = '#f97316';
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(-112, -16);
  ctx.bezierCurveTo(-190, -86, -220, -45, -206, 0);
  ctx.bezierCurveTo(-220, 45, -190, 86, -112, 16);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Dorsal & ventral orange fins with crisp black rims
  ctx.beginPath();
  ctx.moveTo(-88, -58);
  ctx.bezierCurveTo(-45, -135, 38, -132, 74, -66);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(-78, 60);
  ctx.bezierCurveTo(-30, 126, 36, 122, 68, 62);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Plump vibrant orange clownfish body
  const cGrad = ctx.createRadialGradient(42, -32, 18, 0, 0, 165);
  cGrad.addColorStop(0, '#fdba74');
  cGrad.addColorStop(0.42, '#f97316');
  cGrad.addColorStop(1, '#c2410c');
  ctx.fillStyle = cGrad;
  ctx.beginPath();
  ctx.ellipse(0, 0, 148, 92, 0, 0, Math.PI * 2);
  ctx.fill();

  // Iconic 3 white clownfish vertical stripes with black outlines inside body clip!
  ctx.save();
  ctx.clip();

  const stripes = [
    { x: 54, w: 30 },
    { x: -18, w: 34 },
    { x: -98, w: 22 },
  ];
  for (const st of stripes) {
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.ellipse(st.x, 0, st.w * 0.55, 110, 0.08, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();

  // Crisp ink body outline
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.ellipse(0, 0, 148, 92, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Side pectoral fin (cute rounded cartoon fin)
  ctx.fillStyle = '#fb923c';
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.ellipse(-6, 32, 34, 22, 0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Big cheerful cartoon eyes & wide smile
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(92, -18, 28, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#d97706';
  ctx.beginPath();
  ctx.arc(98, -17, 16, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(100, -17, 9.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(105, -24, 5, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 5.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(140, 20);
  ctx.quadraticCurveTo(118, 42, 96, 26);
  ctx.stroke();
  ctx.restore();

  // Sparkling bubbles around edges
  for (const [bx, by, br] of [
    [96, 98, 20],
    [486, 114, 24],
    [355, 86, 14],
    [130, 412, 16],
    [515, 290, 15],
  ]) {
    ctx.fillStyle = 'rgba(224, 242, 254, 0.36)';
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(bx, by, br, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore();
}

/**
 * Fallback Canvas illustration for the 10x10 Sponge Hero & Pineapple Reef album.
 */
export function drawSpongeReefPuzzleArtwork(
  ctx: CanvasRenderingContext2D,
  size: number
): void {
  ctx.save();
  const s = size / 600;
  ctx.scale(s, s);

  const bg = ctx.createLinearGradient(0, 0, 0, 600);
  bg.addColorStop(0, '#38bdf8');
  bg.addColorStop(0.5, '#0284c7');
  bg.addColorStop(1, '#075985');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 600, 600);

  // Sandy lagoon floor
  const sand = ctx.createLinearGradient(0, 440, 0, 600);
  sand.addColorStop(0, '#fde68a');
  sand.addColorStop(1, '#d97706');
  ctx.fillStyle = sand;
  ctx.fillRect(0, 455, 600, 145);

  // Pineapple House right-center
  ctx.save();
  ctx.translate(425, 315);
  // Green leafy crown
  ctx.fillStyle = '#16a34a';
  ctx.strokeStyle = '#052e16';
  ctx.lineWidth = 5;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.ellipse(i * 22, -138 + Math.abs(i) * 14, 18, 56, i * 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  // Golden pineapple body
  const pine = ctx.createLinearGradient(-80, -100, 80, 140);
  pine.addColorStop(0, '#fde047');
  pine.addColorStop(0.55, '#f59e0b');
  pine.addColorStop(1, '#b45309');
  ctx.fillStyle = pine;
  ctx.strokeStyle = '#451a03';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.ellipse(0, 20, 96, 134, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Round steel porthole & door
  ctx.fillStyle = '#38bdf8';
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(0, -34, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#64748b';
  ctx.beginPath();
  ctx.roundRect(-28, 62, 56, 86, [28, 28, 4, 4]);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Cheerful Square Sponge Hero on left-center
  ctx.save();
  ctx.translate(200, 320);
  ctx.fillStyle = '#facc15';
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.roundRect(-78, -96, 156, 142, 18);
  ctx.fill();
  ctx.stroke();
  // Sponge pores
  ctx.fillStyle = '#ca8a04';
  for (const [px, py, pr] of [
    [-52, -62, 10],
    [48, -68, 12],
    [-46, 14, 9],
    [54, 18, 10],
  ]) {
    ctx.beginPath();
    ctx.arc(px, py, pr, 0, Math.PI * 2);
    ctx.fill();
  }
  // White shirt & brown shorts + red tie
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(-74, 44, 148, 22);
  ctx.strokeRect(-74, 44, 148, 22);
  ctx.fillStyle = '#92400e';
  ctx.fillRect(-74, 66, 148, 34);
  ctx.strokeRect(-74, 66, 148, 34);
  ctx.fillStyle = '#ef4444';
  ctx.beginPath();
  ctx.moveTo(0, 44);
  ctx.lineTo(-14, 72);
  ctx.lineTo(0, 94);
  ctx.lineTo(14, 72);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Big cheerful cartoon eyes
  for (const ex of [-26, 26]) {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(ex, -28, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#0ea5e9';
    ctx.beginPath();
    ctx.arc(ex + 2, -28, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(ex + 3, -28, 6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  ctx.restore();
}
