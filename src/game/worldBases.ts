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
import { BaseSkinId, BaseState, computeBaseSummary, sanitizeBaseSkin } from './base';
import { FishProfileState } from './fishProfile';
import {
  FishAppearance,
  FishColorId,
  FishHatId,
  FishOutfitId,
  FishPatternId,
  FishSpeciesId,
} from './types';

export const WORLD_MAP_WIDTH = 6000;
export const WORLD_MAP_HEIGHT = 4000;

const LOCAL_WORLD_POS_KEY = 'coral_bastion_world_base_pos_v1';

export interface WorldBaseEntry {
  id: string;
  uid: string;
  playerName: string;
  baseLevel: number;
  baseSkin: BaseSkinId;
  defensePower: number;
  fishLevel: number;
  buildingsCount: number;
  alliesCount: number;
  worldX: number;
  worldY: number;
  appearance: FishAppearance;
  isOwn: boolean;
  isCloud: boolean;
  updatedAt: number;
}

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

export function clampWorldCoord(x: number, y: number): { worldX: number; worldY: number } {
  return {
    worldX: Math.max(260, Math.min(WORLD_MAP_WIDTH - 260, Math.round(x))),
    worldY: Math.max(260, Math.min(WORLD_MAP_HEIGHT - 260, Math.round(y))),
  };
}

/**
 * Picks a random open coordinate on the massive 6000x4000 ocean terrain,
 * maintaining clean spacing from existing player bases so citadels never overlap.
 */
export function pickRandomWorldPosition(
  existing: readonly { worldX: number; worldY: number }[],
  minSpacing = 380
): { worldX: number; worldY: number } {
  const padX = 360;
  const padY = 340;
  let bestCandidate = {
    worldX: Math.round(padX + Math.random() * (WORLD_MAP_WIDTH - padX * 2)),
    worldY: Math.round(padY + Math.random() * (WORLD_MAP_HEIGHT - padY * 2)),
  };
  let bestMinDist = -1;

  for (let attempt = 0; attempt < 90; attempt++) {
    const cx = Math.round(padX + Math.random() * (WORLD_MAP_WIDTH - padX * 2));
    const cy = Math.round(padY + Math.random() * (WORLD_MAP_HEIGHT - padY * 2));
    let nearest = Infinity;
    for (const other of existing) {
      const d = Math.hypot(cx - other.worldX, cy - other.worldY);
      if (d < nearest) nearest = d;
    }
    if (nearest >= minSpacing) {
      return clampWorldCoord(cx, cy);
    }
    if (nearest > bestMinDist) {
      bestMinDist = nearest;
      bestCandidate = { worldX: cx, worldY: cy };
    }
  }
  return clampWorldCoord(bestCandidate.worldX, bestCandidate.worldY);
}

export function loadLocalWorldPosition(
  existing: readonly { worldX: number; worldY: number }[] = []
): { worldX: number; worldY: number } {
  try {
    const raw = window.localStorage.getItem(LOCAL_WORLD_POS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as { worldX?: unknown; worldY?: unknown };
      if (
        typeof parsed.worldX === 'number' &&
        Number.isFinite(parsed.worldX) &&
        typeof parsed.worldY === 'number' &&
        Number.isFinite(parsed.worldY)
      ) {
        return clampWorldCoord(parsed.worldX, parsed.worldY);
      }
    }
  } catch {
    // Ignore storage read error
  }
  const fresh = pickRandomWorldPosition(existing);
  saveLocalWorldPosition(fresh);
  return fresh;
}

export function saveLocalWorldPosition(pos: { worldX: number; worldY: number }): void {
  try {
    const clamped = clampWorldCoord(pos.worldX, pos.worldY);
    window.localStorage.setItem(LOCAL_WORLD_POS_KEY, JSON.stringify(clamped));
  } catch {
    // Ignore storage write error
  }
}

export function countBaseBuildings(base: BaseState): number {
  return Object.values(base.cells).filter((c) => c.kind === 'building').length;
}

export function countBaseAllies(base: BaseState): number {
  return Object.keys(base.recruitedAllies).length;
}

export async function fetchWorldBases(
  currentUid?: string | null
): Promise<WorldBaseEntry[]> {
  const path = 'world_bases';
  try {
    const q = query(
      collection(db, path),
      where('isPublic', '==', true),
      limit(400)
    );
    const snap = await getDocs(q);
    const list: WorldBaseEntry[] = [];

    snap.forEach((docSnap) => {
      const data = docSnap.data();
      const uid = typeof data.uid === 'string' ? data.uid : docSnap.id;
      const updatedMs =
        data.updatedAt instanceof Timestamp
          ? data.updatedAt.toMillis()
          : data.createdAt instanceof Timestamp
          ? data.createdAt.toMillis()
          : Date.now();

      const coords = clampWorldCoord(
        typeof data.worldX === 'number' && Number.isFinite(data.worldX)
          ? data.worldX
          : 1200,
        typeof data.worldY === 'number' && Number.isFinite(data.worldY)
          ? data.worldY
          : 1200
      );

      list.push({
        id: docSnap.id,
        uid,
        playerName:
          typeof data.playerName === 'string' && data.playerName.trim()
            ? data.playerName.trim().slice(0, 24)
            : 'Strażnik',
        baseLevel:
          typeof data.baseLevel === 'number' && Number.isFinite(data.baseLevel)
            ? Math.max(1, Math.min(20, Math.round(data.baseLevel)))
            : 1,
        baseSkin: sanitizeBaseSkin(data.baseSkin),
        defensePower:
          typeof data.defensePower === 'number' && Number.isFinite(data.defensePower)
            ? Math.max(0, Math.min(10000000, Math.round(data.defensePower)))
            : 0,
        fishLevel:
          typeof data.fishLevel === 'number' && Number.isFinite(data.fishLevel)
            ? Math.max(1, Math.min(200, Math.round(data.fishLevel)))
            : 1,
        buildingsCount:
          typeof data.buildingsCount === 'number' &&
          Number.isFinite(data.buildingsCount)
            ? Math.max(0, Math.min(20, Math.round(data.buildingsCount)))
            : 0,
        alliesCount:
          typeof data.alliesCount === 'number' && Number.isFinite(data.alliesCount)
            ? Math.max(0, Math.min(20, Math.round(data.alliesCount)))
            : 0,
        worldX: coords.worldX,
        worldY: coords.worldY,
        appearance: {
          species: sanitizeSpecies(data.fishSpecies),
          bodyColor: sanitizeColor(data.fishColor),
          pattern: sanitizePattern(data.fishPattern),
          outfit: sanitizeOutfit(data.fishOutfit),
          hat: sanitizeHat(data.fishHat),
        },
        isOwn: Boolean(currentUid && uid === currentUid),
        isCloud: true,
        updatedAt: updatedMs,
      });
    });

    return list;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export interface OwnWorldBasePayload {
  playerName: string;
  base: BaseState;
  baseSkin: BaseSkinId;
  fishProfile: FishProfileState;
  appearance: FishAppearance;
}

/**
 * Registers or updates the signed-in player's base in `/world_bases/{uid}`
 * so every other player exploring the peaceful World Map sees their citadel & level.
 */
export async function syncOwnWorldBaseToCloud(
  user: User,
  payload: OwnWorldBasePayload,
  existingOthers: readonly WorldBaseEntry[] = []
): Promise<WorldBaseEntry | null> {
  if (!user.uid || !user.emailVerified) {
    return null;
  }

  const summary = computeBaseSummary(payload.base);
  const playerName =
    (payload.playerName || user.displayName || 'Strażnik').trim().slice(0, 24) ||
    'Strażnik';
  const baseLevel = Math.max(1, Math.min(20, Math.round(payload.base.baseLevel)));
  const defensePower = Math.max(
    0,
    Math.min(10000000, Math.round(summary.defensePower))
  );
  const fishLevel = Math.max(
    1,
    Math.min(200, Math.round(payload.fishProfile.level))
  );
  const buildingsCount = Math.max(
    0,
    Math.min(20, countBaseBuildings(payload.base))
  );
  const alliesCount = Math.max(0, Math.min(20, countBaseAllies(payload.base)));
  const fishSpecies = sanitizeSpecies(payload.appearance.species);
  const fishColor = sanitizeColor(payload.appearance.bodyColor);
  const fishPattern = sanitizePattern(payload.appearance.pattern);
  const fishOutfit = sanitizeOutfit(payload.appearance.outfit);
  const fishHat = sanitizeHat(payload.appearance.hat);
  const baseSkin = sanitizeBaseSkin(payload.baseSkin);

  const path = `world_bases/${user.uid}`;
  const ref = doc(db, 'world_bases', user.uid);

  try {
    const snap = await getDoc(ref);
    const otherCoords = existingOthers.filter((b) => b.uid !== user.uid);

    if (!snap.exists()) {
      const localPos = loadLocalWorldPosition(otherCoords);
      saveLocalWorldPosition(localPos);

      await setDoc(ref, {
        uid: user.uid,
        playerName,
        baseLevel,
        baseSkin,
        defensePower,
        fishLevel,
        buildingsCount,
        alliesCount,
        worldX: localPos.worldX,
        worldY: localPos.worldY,
        fishSpecies,
        fishColor,
        fishPattern,
        fishOutfit,
        fishHat,
        isPublic: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      return {
        id: user.uid,
        uid: user.uid,
        playerName,
        baseLevel,
        baseSkin,
        defensePower,
        fishLevel,
        buildingsCount,
        alliesCount,
        worldX: localPos.worldX,
        worldY: localPos.worldY,
        appearance: {
          species: fishSpecies,
          bodyColor: fishColor,
          pattern: fishPattern,
          outfit: fishOutfit,
          hat: fishHat,
        },
        isOwn: true,
        isCloud: true,
        updatedAt: Date.now(),
      };
    }

    const existing = snap.data();
    const coords = clampWorldCoord(
      typeof existing.worldX === 'number' ? existing.worldX : 1400,
      typeof existing.worldY === 'number' ? existing.worldY : 1200
    );
    saveLocalWorldPosition(coords);

    await updateDoc(ref, {
      playerName,
      baseLevel,
      baseSkin,
      defensePower,
      fishLevel,
      buildingsCount,
      alliesCount,
      worldX: coords.worldX,
      worldY: coords.worldY,
      fishSpecies,
      fishColor,
      fishPattern,
      fishOutfit,
      fishHat,
      updatedAt: serverTimestamp(),
    });

    return {
      id: user.uid,
      uid: user.uid,
      playerName,
      baseLevel,
      baseSkin,
      defensePower,
      fishLevel,
      buildingsCount,
      alliesCount,
      worldX: coords.worldX,
      worldY: coords.worldY,
      appearance: {
        species: fishSpecies,
        bodyColor: fishColor,
        pattern: fishPattern,
        outfit: fishOutfit,
        hat: fishHat,
      },
      isOwn: true,
      isCloud: true,
      updatedAt: Date.now(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export function buildLocalOwnWorldBase(
  payload: OwnWorldBasePayload,
  otherBases: readonly WorldBaseEntry[],
  uid?: string | null
): WorldBaseEntry {
  const summary = computeBaseSummary(payload.base);
  const pos = loadLocalWorldPosition(otherBases);
  return {
    id: uid ?? 'local-player-base',
    uid: uid ?? 'local-player-base',
    playerName: (payload.playerName || 'Strażnik').trim().slice(0, 24) || 'Strażnik',
    baseLevel: Math.max(1, Math.min(20, Math.round(payload.base.baseLevel))),
    baseSkin: sanitizeBaseSkin(payload.baseSkin),
    defensePower: Math.max(0, Math.round(summary.defensePower)),
    fishLevel: Math.max(1, Math.round(payload.fishProfile.level)),
    buildingsCount: countBaseBuildings(payload.base),
    alliesCount: countBaseAllies(payload.base),
    worldX: pos.worldX,
    worldY: pos.worldY,
    appearance: {
      species: sanitizeSpecies(payload.appearance.species),
      bodyColor: sanitizeColor(payload.appearance.bodyColor),
      pattern: sanitizePattern(payload.appearance.pattern),
      outfit: sanitizeOutfit(payload.appearance.outfit),
      hat: sanitizeHat(payload.appearance.hat),
    },
    isOwn: true,
    isCloud: false,
    updatedAt: Date.now(),
  };
}
