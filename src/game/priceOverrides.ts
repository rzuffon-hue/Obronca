import { User } from 'firebase/auth';
import {
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { OperationType, db, handleFirestoreError } from '../firebase';

export const TEST_PANEL_EMAIL = 'rzuffon@gmail.com';
const PRICE_OVERRIDES_STORAGE_KEY = 'coral_bastion_price_overrides_v1';
const PRICE_CONFIG_COLLECTION = 'app_config';
const PRICE_CONFIG_DOC_ID = 'prices';

export interface PriceOverrides {
  shopMultiplier: number;
  baseMultiplier: number;
  shopDroneSilver: number | null;
  shopDamageCosts: number[] | null;
  shopShellPackSilver: number | null;
  holidayGiftPackSnowflakes: number | null;
  poseidonSkinGold: number | null;
  winterSkinSnowflakes: number | null;
  boostCosts: Record<string, number>;
  holidayItemCosts: Record<string, number>;
}

export const DEFAULT_PRICE_OVERRIDES: PriceOverrides = {
  shopMultiplier: 1,
  baseMultiplier: 1,
  shopDroneSilver: null,
  shopDamageCosts: null,
  shopShellPackSilver: null,
  holidayGiftPackSnowflakes: null,
  poseidonSkinGold: null,
  winterSkinSnowflakes: null,
  boostCosts: {},
  holidayItemCosts: {},
};

export function isTestPanelAuthorized(user: User | null | undefined): boolean {
  if (!user || !user.emailVerified || !user.email) return false;
  return user.email.trim().toLowerCase() === TEST_PANEL_EMAIL;
}

function clampMultiplier(val: unknown): number {
  if (typeof val !== 'number' || !Number.isFinite(val)) return 1;
  return Math.max(0.05, Math.min(10, Math.round(val * 100) / 100));
}

function sanitizeOptionalInt(val: unknown): number | null {
  if (val === null || val === undefined || val === '') return null;
  const n = typeof val === 'number' ? val : Number(val);
  if (!Number.isFinite(n) || n < 0) return null;
  return Math.min(10_000_000, Math.floor(n));
}

function sanitizePriceMap(
  raw: unknown,
  maxEntries: number
): Record<string, number> {
  if (!raw || typeof raw !== 'object') return {};
  const result: Record<string, number> = {};
  let count = 0;
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    if (count >= maxEntries) break;
    const clean = sanitizeOptionalInt(v);
    if (clean !== null) {
      result[k] = clean;
      count++;
    }
  }
  return result;
}

export function sanitizePriceOverrides(raw: unknown): PriceOverrides {
  if (!raw || typeof raw !== 'object') {
    return {
      ...DEFAULT_PRICE_OVERRIDES,
      boostCosts: {},
      holidayItemCosts: {},
    };
  }
  const obj = raw as Partial<PriceOverrides>;
  let shopDamageCosts: number[] | null = null;
  if (Array.isArray(obj.shopDamageCosts) && obj.shopDamageCosts.length === 5) {
    const parsed = obj.shopDamageCosts.map((v) => sanitizeOptionalInt(v));
    if (parsed.every((v): v is number => v !== null)) {
      shopDamageCosts = parsed;
    }
  }
  return {
    shopMultiplier: clampMultiplier(obj.shopMultiplier),
    baseMultiplier: clampMultiplier(obj.baseMultiplier),
    shopDroneSilver: sanitizeOptionalInt(obj.shopDroneSilver),
    shopDamageCosts,
    shopShellPackSilver: sanitizeOptionalInt(obj.shopShellPackSilver),
    holidayGiftPackSnowflakes: sanitizeOptionalInt(obj.holidayGiftPackSnowflakes),
    poseidonSkinGold: sanitizeOptionalInt(obj.poseidonSkinGold),
    winterSkinSnowflakes: sanitizeOptionalInt(obj.winterSkinSnowflakes),
    boostCosts: sanitizePriceMap(obj.boostCosts, 8),
    holidayItemCosts: sanitizePriceMap(obj.holidayItemCosts, 12),
  };
}

function loadLocalPriceOverrides(): PriceOverrides {
  try {
    const raw = window.localStorage.getItem(PRICE_OVERRIDES_STORAGE_KEY);
    if (!raw) {
      return {
        ...DEFAULT_PRICE_OVERRIDES,
        boostCosts: {},
        holidayItemCosts: {},
      };
    }
    return sanitizePriceOverrides(JSON.parse(raw));
  } catch {
    return {
      ...DEFAULT_PRICE_OVERRIDES,
      boostCosts: {},
      holidayItemCosts: {},
    };
  }
}

function saveLocalPriceOverrides(overrides: PriceOverrides): void {
  try {
    window.localStorage.setItem(
      PRICE_OVERRIDES_STORAGE_KEY,
      JSON.stringify(overrides)
    );
  } catch {
    // Ignore storage quota errors
  }
}

let activeOverrides: PriceOverrides = loadLocalPriceOverrides();
const listeners = new Set<() => void>();

function notifyListeners(): void {
  for (const fn of listeners) {
    try {
      fn();
    } catch {
      // Ignore subscriber errors
    }
  }
}

export function subscribePriceOverrides(fn: () => void): () => void {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

export function getActivePriceOverrides(): PriceOverrides {
  return activeOverrides;
}

export function setActivePriceOverrides(next: PriceOverrides): PriceOverrides {
  const clean = sanitizePriceOverrides(next);
  activeOverrides = clean;
  saveLocalPriceOverrides(clean);
  notifyListeners();
  return clean;
}

export function resetActivePriceOverrides(): PriceOverrides {
  return setActivePriceOverrides(DEFAULT_PRICE_OVERRIDES);
}

export function applyShopPrice(
  defaultCost: number,
  exactOverride?: number | null
): number {
  if (
    typeof exactOverride === 'number' &&
    Number.isFinite(exactOverride) &&
    exactOverride >= 0
  ) {
    return Math.floor(exactOverride);
  }
  const mult = activeOverrides.shopMultiplier;
  if (mult === 1) return defaultCost;
  if (defaultCost <= 0) return 0;
  return Math.max(1, Math.round(defaultCost * mult));
}

export function applyBasePrice(defaultCost: number): number {
  const mult = activeOverrides.baseMultiplier;
  if (mult === 1) return defaultCost;
  if (defaultCost <= 0) return 0;
  return Math.max(1, Math.round(defaultCost * mult));
}

export async function loadPriceOverridesFromCloud(): Promise<PriceOverrides | null> {
  const docPath = `${PRICE_CONFIG_COLLECTION}/${PRICE_CONFIG_DOC_ID}`;
  try {
    const ref = doc(db, PRICE_CONFIG_COLLECTION, PRICE_CONFIG_DOC_ID);
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      return null;
    }
    const clean = sanitizePriceOverrides(snap.data());
    activeOverrides = clean;
    saveLocalPriceOverrides(clean);
    notifyListeners();
    return clean;
  } catch (err) {
    // Non-fatal fallback: keep local defaults if offline or rules deny
    console.warn(`Unable to load ${docPath}:`, err);
    return null;
  }
}

export async function savePriceOverridesToCloud(
  user: User,
  overrides: PriceOverrides
): Promise<PriceOverrides> {
  if (!isTestPanelAuthorized(user)) {
    throw new Error('Unauthorized');
  }
  const clean = setActivePriceOverrides(overrides);
  const docPath = `${PRICE_CONFIG_COLLECTION}/${PRICE_CONFIG_DOC_ID}`;
  const ref = doc(db, PRICE_CONFIG_COLLECTION, PRICE_CONFIG_DOC_ID);

  try {
    const existingSnap = await getDoc(ref);
    if (existingSnap.exists()) {
      await updateDoc(ref, {
        shopMultiplier: clean.shopMultiplier,
        baseMultiplier: clean.baseMultiplier,
        shopDroneSilver: clean.shopDroneSilver,
        shopDamageCosts: clean.shopDamageCosts,
        shopShellPackSilver: clean.shopShellPackSilver,
        holidayGiftPackSnowflakes: clean.holidayGiftPackSnowflakes,
        poseidonSkinGold: clean.poseidonSkinGold,
        winterSkinSnowflakes: clean.winterSkinSnowflakes,
        boostCosts: clean.boostCosts,
        holidayItemCosts: clean.holidayItemCosts,
        updatedByUid: user.uid,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        shopMultiplier: clean.shopMultiplier,
        baseMultiplier: clean.baseMultiplier,
        shopDroneSilver: clean.shopDroneSilver,
        shopDamageCosts: clean.shopDamageCosts,
        shopShellPackSilver: clean.shopShellPackSilver,
        holidayGiftPackSnowflakes: clean.holidayGiftPackSnowflakes,
        poseidonSkinGold: clean.poseidonSkinGold,
        winterSkinSnowflakes: clean.winterSkinSnowflakes,
        boostCosts: clean.boostCosts,
        holidayItemCosts: clean.holidayItemCosts,
        updatedByUid: user.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    return clean;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, docPath);
  }
}
