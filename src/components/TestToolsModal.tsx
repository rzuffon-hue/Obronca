import { User } from 'firebase/auth';
import { useState } from 'react';
import {
  Check,
  Coins,
  FastForward,
  Layers,
  RotateCcw,
  Save,
  Sliders,
  Sparkles,
  TrendingUp,
  Wrench,
  X,
} from 'lucide-react';
import {
  ALL_ARTIFACT_IDS,
  BASE_ARTIFACT_DEFS,
  BASE_MAX_LEVEL,
  BaseArtifactId,
  BaseState,
} from '../game/base';
import { FISH_PROFILE_MAX_LEVEL, FishProfileState } from '../game/fishProfile';
import {
  DEFAULT_PRICE_OVERRIDES,
  PriceOverrides,
  getActivePriceOverrides,
  resetActivePriceOverrides,
  savePriceOverridesToCloud,
  setActivePriceOverrides,
} from '../game/priceOverrides';
import { StageProgressionState } from '../game/progression';
import {
  HOLIDAY_GIFT_PACK_SNOWFLAKE_COST,
  HOLIDAY_SHOP_ITEMS,
  SHOP_DAMAGE_COSTS,
  SHOP_DRONE_SILVER_COST,
  SHOP_SHELL_PACK_SILVER_COST,
  STAGE_BOOST_DEFINITIONS,
  ShopState,
} from '../game/shop';
import { soundEngine } from '../game/sound';
import {
  ALL_STAGES,
  Language,
  StageNumber,
  getStageDisplayLabel,
} from '../game/types';

type TestTab = 'progress' | 'resources' | 'prices';

interface TestToolsModalProps {
  authUser: User;
  language: Language;
  fishProfile: FishProfileState;
  base: BaseState;
  shop: ShopState;
  progression: StageProgressionState;
  cardsOwnedCount: number;
  cardsTotalCount: number;
  onSetFishLevel: (level: number) => void;
  onSetBaseLevel: (level: number) => void;
  onFinishConstructions: () => void;
  onSetMaxStage: (stage: StageNumber, clearUpTo: boolean) => void;
  onRecruitAllAllies: () => void;
  onBuildAllStructures: () => void;
  onAddCurrencies: (grant: {
    silver?: number;
    gold?: number;
    snowflakes?: number;
    shells?: number;
    pearls?: number;
  }) => void;
  onAddArtifacts: (amounts: Partial<Record<BaseArtifactId, number>>) => void;
  onGrantAllSkins: () => void;
  onGrantAllHolidayItems: () => void;
  onCompletePuzzles: () => void;
  onMaxChestUpgrades: () => void;
  onGrantCard: (pool: 'standard' | 'holiday' | 'all') => void;
  onClose: () => void;
}

export function TestToolsModal({
  authUser,
  language,
  fishProfile,
  base,
  shop,
  progression,
  cardsOwnedCount,
  cardsTotalCount,
  onSetFishLevel,
  onSetBaseLevel,
  onFinishConstructions,
  onSetMaxStage,
  onRecruitAllAllies,
  onBuildAllStructures,
  onAddCurrencies,
  onAddArtifacts,
  onGrantAllSkins,
  onGrantAllHolidayItems,
  onCompletePuzzles,
  onMaxChestUpgrades,
  onGrantCard,
  onClose,
}: TestToolsModalProps) {
  const isPl = language === 'pl';
  const [tab, setTab] = useState<TestTab>('progress');
  const [fishLvlInput, setFishLvlInput] = useState(String(fishProfile.level));
  const [baseLvlInput, setBaseLvlInput] = useState(String(base.baseLevel));
  const [customAmount, setCustomAmount] = useState('1000');
  const [draftPrices, setDraftPrices] = useState<PriceOverrides>(() => ({
    ...getActivePriceOverrides(),
    boostCosts: { ...getActivePriceOverrides().boostCosts },
    holidayItemCosts: { ...getActivePriceOverrides().holidayItemCosts },
    shopDamageCosts: getActivePriceOverrides().shopDamageCosts
      ? [...getActivePriceOverrides().shopDamageCosts!]
      : null,
  }));
  const [savingPrices, setSavingPrices] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const flashStatus = (msg: string) => {
    setStatusMsg(msg);
    window.setTimeout(() => setStatusMsg(null), 2600);
  };

  const applyOptionalPriceInput = (raw: string): number | null => {
    const trimmed = raw.trim();
    if (!trimmed) return null;
    const n = Number(trimmed);
    if (!Number.isFinite(n) || n < 0) return null;
    return Math.floor(n);
  };

  const handleSavePrices = async (syncCloud: boolean) => {
    setSavingPrices(true);
    try {
      if (syncCloud) {
        const saved = await savePriceOverridesToCloud(authUser, draftPrices);
        setDraftPrices({
          ...saved,
          boostCosts: { ...saved.boostCosts },
          holidayItemCosts: { ...saved.holidayItemCosts },
          shopDamageCosts: saved.shopDamageCosts ? [...saved.shopDamageCosts] : null,
        });
        soundEngine.playAchievementUnlock();
        flashStatus(
          isPl
            ? 'Zapisano ceny lokalnie i w chmurze!'
            : 'Saved prices locally & to cloud!'
        );
      } else {
        setActivePriceOverrides(draftPrices);
        soundEngine.playUiClick();
        flashStatus(isPl ? 'Zastosowano ceny lokalnie.' : 'Applied prices locally.');
      }
    } catch (err) {
      console.error('Price save error:', err);
      flashStatus(
        isPl
          ? 'Zastosowano lokalnie, ale zapis w chmurze nie powiódł się.'
          : 'Applied locally, cloud sync failed.'
      );
    } finally {
      setSavingPrices(false);
    }
  };

  const handleResetPrices = async () => {
    setSavingPrices(true);
    try {
      const defaults = {
        ...DEFAULT_PRICE_OVERRIDES,
        boostCosts: {},
        holidayItemCosts: {},
      };
      setDraftPrices(defaults);
      resetActivePriceOverrides();
      await savePriceOverridesToCloud(authUser, defaults);
      soundEngine.playUiClick();
      flashStatus(
        isPl ? 'Przywrócono domyślne ceny (lokalnie + chmura).' : 'Default prices restored.'
      );
    } catch {
      flashStatus(
        isPl ? 'Przywrócono domyślne ceny lokalnie.' : 'Default prices restored locally.'
      );
    } finally {
      setSavingPrices(false);
    }
  };

  const parsedCustom = Math.max(1, Math.min(1_000_000, Math.floor(Number(customAmount) || 1000)));

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#02101e]/80 p-2.5 sm:p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="test-tools-heading"
    >
      <div className="relative flex max-h-[92dvh] w-full max-w-3xl flex-col overflow-hidden rounded-[28px] border border-cyan-300/25 bg-gradient-to-b from-[#07223a]/98 via-[#04172a]/98 to-[#020f1c]/99 text-white shadow-[0_28px_72px_rgba(2,10,24,0.9)]">
        {/* Header — neutral test tooling wording only */}
        <header className="flex items-center justify-between gap-3 border-b border-white/12 px-4 py-3.5 sm:px-6 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-cyan-300/40 bg-cyan-400/18 text-cyan-200">
              <Wrench className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h2
                id="test-tools-heading"
                className="font-display text-base sm:text-xl font-extrabold text-white truncate"
              >
                {isPl ? 'Narzędzia testowe' : 'Test Tools'}
              </h2>
              <p className="text-[11px] font-semibold text-sky-200/75 truncate">
                {authUser.email}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              soundEngine.playUiClick();
              onClose();
            }}
            aria-label={isPl ? 'Zamknij' : 'Close'}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/8 text-sky-100 hover:bg-rose-500/30 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </header>

        {/* Tabs */}
        <nav className="flex items-center gap-1.5 border-b border-white/10 bg-[#031323]/80 px-4 py-2 sm:px-6 shrink-0">
          {(
            [
              { id: 'progress', label: isPl ? 'Poziomy i Postęp' : 'Levels & Progress', icon: TrendingUp },
              { id: 'resources', label: isPl ? 'Zasoby i Kolekcje' : 'Resources & Sets', icon: Coins },
              { id: 'prices', label: isPl ? 'Ceny' : 'Prices', icon: Sliders },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  soundEngine.playUiClick();
                  setTab(item.id);
                }}
                className={`flex h-9 flex-1 items-center justify-center gap-1.5 rounded-xl px-3 font-display text-xs font-extrabold transition-all cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-gradient-to-r from-cyan-300 to-emerald-300 text-slate-950'
                    : 'text-sky-200 hover:bg-white/10'
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {statusMsg && (
          <div className="bg-emerald-500/90 px-4 py-1.5 text-center text-xs font-extrabold text-slate-950 shrink-0">
            <Check className="mr-1 inline h-3.5 w-3.5" />
            {statusMsg}
          </div>
        )}

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
          {tab === 'progress' && (
            <>
              {/* Fish Profile Level */}
              <section className="rounded-2xl border border-white/12 bg-white/[0.04] p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h3 className="font-display text-sm font-extrabold text-amber-200">
                      {isPl ? 'Poziom Profilu Ryby' : 'Fish Profile Level'}
                    </h3>
                    <p className="text-[11px] text-sky-200/75">
                      {isPl
                        ? `Obecny: Poz. ${fishProfile.level}/${FISH_PROFILE_MAX_LEVEL} · Wolne pkt mocy: ${fishProfile.skillPoints}`
                        : `Current: Lv. ${fishProfile.level}/${FISH_PROFILE_MAX_LEVEL} · Free skill pts: ${fishProfile.skillPoints}`}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      const next = Math.max(1, fishProfile.level - 1);
                      setFishLvlInput(String(next));
                      onSetFishLevel(next);
                      flashStatus(`Poziom ryby: ${next}`);
                    }}
                    className="h-9 rounded-xl border border-white/15 bg-white/8 px-3 text-xs font-extrabold hover:bg-white/15 cursor-pointer"
                  >
                    -1
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const next = Math.min(FISH_PROFILE_MAX_LEVEL, fishProfile.level + 1);
                      setFishLvlInput(String(next));
                      onSetFishLevel(next);
                      flashStatus(`Poziom ryby: ${next}`);
                    }}
                    className="h-9 rounded-xl bg-emerald-400/90 px-3 text-xs font-extrabold text-slate-950 hover:bg-emerald-300 cursor-pointer"
                  >
                    +1 LVL
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const next = Math.min(FISH_PROFILE_MAX_LEVEL, fishProfile.level + 5);
                      setFishLvlInput(String(next));
                      onSetFishLevel(next);
                      flashStatus(`Poziom ryby: ${next}`);
                    }}
                    className="h-9 rounded-xl bg-cyan-300 px-3 text-xs font-extrabold text-slate-950 hover:bg-cyan-200 cursor-pointer"
                  >
                    +5 LVL
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setFishLvlInput(String(FISH_PROFILE_MAX_LEVEL));
                      onSetFishLevel(FISH_PROFILE_MAX_LEVEL);
                      flashStatus(`Poziom ryby: MAX (${FISH_PROFILE_MAX_LEVEL})`);
                    }}
                    className="h-9 rounded-xl bg-amber-300 px-3 text-xs font-extrabold text-slate-950 hover:bg-amber-200 cursor-pointer"
                  >
                    MAX ({FISH_PROFILE_MAX_LEVEL})
                  </button>

                  <div className="ml-auto flex items-center gap-1.5">
                    <input
                      type="number"
                      min={1}
                      max={FISH_PROFILE_MAX_LEVEL}
                      value={fishLvlInput}
                      onChange={(e) => setFishLvlInput(e.target.value)}
                      className="h-9 w-16 rounded-xl border border-white/20 bg-slate-950/75 px-2 text-center font-mono-tabular text-xs font-black text-white"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const target = Math.max(
                          1,
                          Math.min(FISH_PROFILE_MAX_LEVEL, Math.floor(Number(fishLvlInput) || 1))
                        );
                        setFishLvlInput(String(target));
                        onSetFishLevel(target);
                        flashStatus(`Ustawiono poziom ryby: ${target}`);
                      }}
                      className="h-9 rounded-xl bg-white/90 px-3 text-xs font-extrabold text-slate-950 hover:bg-white cursor-pointer"
                    >
                      {isPl ? 'Ustaw' : 'Set'}
                    </button>
                  </div>
                </div>
              </section>

              {/* Base Level & Instant Constructions */}
              <section className="rounded-2xl border border-white/12 bg-white/[0.04] p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-display text-sm font-extrabold text-cyan-200">
                      {isPl ? 'Poziom Bazy (Sanktuarium)' : 'Base Sanctuary Level'}
                    </h3>
                    <p className="text-[11px] text-sky-200/75">
                      {isPl
                        ? `Obecny: Poz. ${base.baseLevel}/${BASE_MAX_LEVEL}`
                        : `Current: Lv. ${base.baseLevel}/${BASE_MAX_LEVEL}`}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onFinishConstructions();
                      flashStatus(isPl ? 'Ukończono wszystkie budowy!' : 'All constructions finished!');
                    }}
                    className="inline-flex h-8 items-center gap-1 rounded-xl bg-amber-300 px-3 text-[11px] font-extrabold text-slate-950 hover:bg-amber-200 cursor-pointer"
                  >
                    <FastForward className="h-3.5 w-3.5" />
                    {isPl ? 'Zakończ budowy natychmiast' : 'Finish Builds Now'}
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  {[1, 5, 10, 15, 20].map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => {
                        setBaseLvlInput(String(lvl));
                        onSetBaseLevel(lvl);
                        flashStatus(`Poziom bazy: ${lvl}`);
                      }}
                      className={`h-9 rounded-xl px-3 text-xs font-extrabold cursor-pointer ${
                        base.baseLevel === lvl
                          ? 'bg-amber-300 text-slate-950'
                          : 'border border-white/15 bg-white/8 text-white hover:bg-white/15'
                      }`}
                    >
                      Poz. {lvl}
                    </button>
                  ))}

                  <div className="ml-auto flex items-center gap-1.5">
                    <input
                      type="number"
                      min={1}
                      max={BASE_MAX_LEVEL}
                      value={baseLvlInput}
                      onChange={(e) => setBaseLvlInput(e.target.value)}
                      className="h-9 w-16 rounded-xl border border-white/20 bg-slate-950/75 px-2 text-center font-mono-tabular text-xs font-black text-white"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const target = Math.max(
                          1,
                          Math.min(BASE_MAX_LEVEL, Math.floor(Number(baseLvlInput) || 1))
                        );
                        setBaseLvlInput(String(target));
                        onSetBaseLevel(target);
                        flashStatus(`Ustawiono poziom bazy: ${target}`);
                      }}
                      className="h-9 rounded-xl bg-white/90 px-3 text-xs font-extrabold text-slate-950 hover:bg-white cursor-pointer"
                    >
                      {isPl ? 'Ustaw' : 'Set'}
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      onBuildAllStructures();
                      flashStatus(isPl ? 'Postawiono wszystkie struktury (P5)!' : 'All structures built (L5)!');
                    }}
                    className="h-9 rounded-xl border border-cyan-300/35 bg-cyan-400/15 px-3 text-xs font-extrabold text-cyan-100 hover:bg-cyan-400/25 cursor-pointer"
                  >
                    {isPl ? 'Zbuduj wszystkie struktury (P5)' : 'Build All Structures (L5)'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onRecruitAllAllies();
                      flashStatus(isPl ? 'Zwerbowano wszystkich pomocników (R3)!' : 'All allies recruited (R3)!');
                    }}
                    className="h-9 rounded-xl border border-emerald-300/35 bg-emerald-400/15 px-3 text-xs font-extrabold text-emerald-100 hover:bg-emerald-400/25 cursor-pointer"
                  >
                    {isPl ? 'Zwerbuj wszystkich pomocników (R3)' : 'Recruit All Helpers (R3)'}
                  </button>
                </div>
              </section>

              {/* Stages & Species */}
              <section className="rounded-2xl border border-white/12 bg-white/[0.04] p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-display text-sm font-extrabold text-emerald-200">
                      {isPl ? 'Etapy i Gatunki Ryb' : 'Stages & Fish Species'}
                    </h3>
                    <p className="text-[11px] text-sky-200/75">
                      {isPl
                        ? `Odblokowany etap: ${getStageDisplayLabel(progression.maxUnlockedStage)} (R.1 + R.2)`
                        : `Unlocked stage: ${getStageDisplayLabel(progression.maxUnlockedStage)} (Ch.1 + Ch.2)`}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onSetMaxStage(14, true);
                      flashStatus(
                        isPl
                          ? 'Odblokowano wszystkie etapy (R.1 + R.2 Delfiny) i gatunki!'
                          : 'Unlocked all Ch.1 & Ch.2 stages and species!'
                      );
                    }}
                    className="h-8 rounded-xl bg-emerald-300 px-3 text-[11px] font-extrabold text-slate-950 hover:bg-emerald-200 cursor-pointer"
                  >
                    {isPl ? 'Odblokuj R.1 + R.2 + Gatunki' : 'Unlock Ch.1 + Ch.2 + Species'}
                  </button>
                </div>

                <div className="grid grid-cols-5 sm:grid-cols-7 gap-1.5">
                  {ALL_STAGES.map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => {
                        onSetMaxStage(st, true);
                        flashStatus(`Odblokowano etapy do ${getStageDisplayLabel(st)}`);
                      }}
                      className={`h-8 rounded-lg font-mono-tabular text-xs font-black cursor-pointer ${
                        progression.maxUnlockedStage >= st
                          ? st >= 12
                            ? 'bg-amber-300/25 border border-amber-300/70 text-amber-100'
                            : 'bg-cyan-300/25 border border-cyan-300/60 text-cyan-100'
                          : 'border border-white/12 bg-white/5 text-sky-200/60 hover:bg-white/10'
                      }`}
                    >
                      {getStageDisplayLabel(st)}
                    </button>
                  ))}
                </div>
              </section>
            </>
          )}

          {tab === 'resources' && (
            <>
              {/* Currencies */}
              <section className="rounded-2xl border border-white/12 bg-white/[0.04] p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-display text-sm font-extrabold text-amber-200">
                    {isPl ? 'Dodaj Waluty' : 'Grant Currencies'}
                  </h3>
                  <div className="flex items-center gap-1.5 text-xs">
                    <span className="text-sky-200/75">{isPl ? 'Własna ilość:' : 'Custom:'}</span>
                    <input
                      type="number"
                      min={1}
                      max={1000000}
                      value={customAmount}
                      onChange={(e) => setCustomAmount(e.target.value)}
                      className="h-8 w-24 rounded-lg border border-white/20 bg-slate-950/75 px-2 font-mono-tabular text-xs font-black text-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {(
                    [
                      { key: 'silver', label: isPl ? 'Srebro' : 'Silver', cur: shop.silverCoins },
                      { key: 'gold', label: isPl ? 'Złoto' : 'Gold', cur: shop.goldCoins },
                      { key: 'snowflakes', label: isPl ? 'Śnieżynki ❄' : 'Snowflakes ❄', cur: shop.snowflakes },
                      { key: 'shells', label: isPl ? 'Muszle' : 'Shells', cur: base.shells },
                      { key: 'pearls', label: isPl ? 'Perły' : 'Pearls', cur: base.pearls },
                    ] as const
                  ).map((row) => (
                    <div
                      key={row.key}
                      className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#031526]/80 px-3 py-2"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-extrabold text-white">{row.label}</p>
                        <p className="font-mono-tabular text-[11px] text-amber-200">
                          {row.cur.toLocaleString()}
                        </p>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            onAddCurrencies({ [row.key]: 500 });
                            flashStatus(`+500 ${row.label}`);
                          }}
                          className="h-7 rounded-lg bg-white/12 px-2 font-mono-tabular text-[11px] font-black hover:bg-white/20 cursor-pointer"
                        >
                          +500
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            onAddCurrencies({ [row.key]: parsedCustom });
                            flashStatus(`+${parsedCustom.toLocaleString()} ${row.label}`);
                          }}
                          className="h-7 rounded-lg bg-emerald-300 px-2 font-mono-tabular text-[11px] font-black text-slate-950 hover:bg-emerald-200 cursor-pointer"
                        >
                          +{parsedCustom >= 1000 ? `${Math.round(parsedCustom / 1000)}k` : parsedCustom}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    onAddCurrencies({
                      silver: 25000,
                      gold: 5000,
                      snowflakes: 5000,
                      shells: 50000,
                      pearls: 2000,
                    });
                    onAddArtifacts({
                      coral_crystal: 25,
                      abyssal_gear: 25,
                      volcanic_core: 25,
                      leviathan_scale: 25,
                    });
                    flashStatus(isPl ? 'Dodano pełny pakiet zasobów i artefaktów!' : 'Added full test resource pack!');
                  }}
                  className="h-10 w-full rounded-xl bg-gradient-to-r from-amber-300 via-yellow-200 to-emerald-300 font-display text-xs font-extrabold text-slate-950 hover:brightness-105 cursor-pointer"
                >
                  {isPl
                    ? '+ Pełny pakiet testowy (Waluty + 25 każdego Artefaktu)'
                    : '+ Full Test Pack (All Currencies + 25 Each Artifact)'}
                </button>
              </section>

              {/* Artifacts */}
              <section className="rounded-2xl border border-white/12 bg-white/[0.04] p-4 space-y-2.5">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-sm font-extrabold text-cyan-200">
                    {isPl ? 'Artefakty Bazy' : 'Base Artifacts'}
                  </h3>
                  <button
                    type="button"
                    onClick={() => {
                      onAddArtifacts({
                        coral_crystal: 10,
                        abyssal_gear: 10,
                        volcanic_core: 10,
                        leviathan_scale: 10,
                      });
                      flashStatus('+10 wszystkich artefaktów');
                    }}
                    className="h-7 rounded-lg bg-cyan-300 px-2.5 text-[11px] font-extrabold text-slate-950 cursor-pointer"
                  >
                    +10 {isPl ? 'Wszystkich' : 'All'}
                  </button>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {ALL_ARTIFACT_IDS.map((aId) => {
                    const def = BASE_ARTIFACT_DEFS[aId];
                    return (
                      <button
                        key={aId}
                        type="button"
                        onClick={() => {
                          onAddArtifacts({ [aId]: 5 });
                          flashStatus(`+5 ${def.shortPl}`);
                        }}
                        className="rounded-xl border border-white/12 bg-[#031526]/80 p-2 text-left hover:bg-white/10 cursor-pointer"
                      >
                        <div className="flex items-center justify-between text-xs font-black">
                          <span style={{ color: def.color }}>{def.symbol}</span>
                          <span className="font-mono-tabular">{base.artifacts[aId] ?? 0}</span>
                        </div>
                        <p className="mt-1 truncate text-[10px] font-bold text-sky-200">
                          +5 {isPl ? def.shortPl : def.shortEn}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* Cards & Collections */}
              <section className="rounded-2xl border border-white/12 bg-white/[0.04] p-4 space-y-2.5">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-sm font-extrabold text-fuchsia-200">
                    <Layers className="mr-1.5 inline h-4 w-4" />
                    {isPl
                      ? `Kolekcje i Karty (${cardsOwnedCount}/${cardsTotalCount})`
                      : `Collections & Cards (${cardsOwnedCount}/${cardsTotalCount})`}
                  </h3>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onGrantCard('standard');
                      flashStatus(isPl ? 'Wylosowano kartę + fajerwerki!' : 'Granted random card!');
                    }}
                    className="h-9 rounded-xl bg-cyan-300/90 px-3 text-xs font-extrabold text-slate-950 hover:bg-cyan-200 cursor-pointer"
                  >
                    {isPl ? '+ Losowa Karta' : '+ Random Card'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onGrantCard('holiday');
                      flashStatus(isPl ? 'Wylosowano Kartę Świąteczną!' : 'Granted Holiday Card!');
                    }}
                    className="h-9 rounded-xl bg-rose-400 px-3 text-xs font-extrabold text-slate-950 hover:bg-rose-300 cursor-pointer"
                  >
                    {isPl ? '+ Karta Świąteczna ❄️' : '+ Holiday Card ❄️'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onGrantCard('all');
                      flashStatus(isPl ? 'Odblokowano cały Album Kart!' : 'Unlocked full Card Album!');
                    }}
                    className="h-9 rounded-xl bg-amber-300 px-3 text-xs font-extrabold text-slate-950 hover:bg-amber-200 cursor-pointer"
                  >
                    {isPl ? 'Odblokuj Wszystkie Karty' : 'Unlock All Cards'}
                  </button>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      onGrantAllSkins();
                      flashStatus(isPl ? 'Odblokowano skórki bazy!' : 'Unlocked base skins!');
                    }}
                    className="h-9 rounded-xl border border-white/15 bg-white/8 px-2.5 text-[11px] font-extrabold hover:bg-white/15 cursor-pointer"
                  >
                    {isPl ? 'Skórki Bazy' : 'Base Skins'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onGrantAllHolidayItems();
                      flashStatus(isPl ? 'Odblokowano stroje świąteczne!' : 'Unlocked holiday gear!');
                    }}
                    className="h-9 rounded-xl border border-white/15 bg-white/8 px-2.5 text-[11px] font-extrabold hover:bg-white/15 cursor-pointer"
                  >
                    {isPl ? 'Stroje Świąt.' : 'Holiday Gear'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onCompletePuzzles();
                      flashStatus(isPl ? 'Ukończono wszystkie 3 albumy puzzli (w tym Gąbek + Ananasowa Rafa)!' : 'Completed all 3 puzzle albums!');
                    }}
                    className="h-9 rounded-xl border border-white/15 bg-white/8 px-2.5 text-[11px] font-extrabold hover:bg-white/15 cursor-pointer"
                  >
                    {isPl ? 'Ukończ Puzzle' : 'Complete Puzzles'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onMaxChestUpgrades();
                      flashStatus(isPl ? 'Wymaksowano ulepszenia ze skrzyń!' : 'Maxed chest upgrades!');
                    }}
                    className="h-9 rounded-xl border border-white/15 bg-white/8 px-2.5 text-[11px] font-extrabold hover:bg-white/15 cursor-pointer"
                  >
                    {isPl ? 'Max Skrzynie' : 'Max Chest Loot'}
                  </button>
                </div>
              </section>
            </>
          )}

          {tab === 'prices' && (
            <div className="space-y-4">
              {/* Global Multipliers */}
              <section className="rounded-2xl border border-white/12 bg-white/[0.04] p-4 space-y-3">
                <h3 className="font-display text-sm font-extrabold text-amber-200">
                  {isPl ? 'Mnożniki cen (Globalne)' : 'Global Price Multipliers'}
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="rounded-xl border border-white/10 bg-[#031526]/80 p-3 space-y-2">
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span>{isPl ? 'Mnożnik Sklepu' : 'Shop Multiplier'}</span>
                      <span className="font-mono-tabular text-amber-300">
                        ×{draftPrices.shopMultiplier}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {[0.1, 0.5, 1, 2].map((m) => (
                        <button
                          key={m}
                          type="button"
                          onClick={() =>
                            setDraftPrices((p) => ({ ...p, shopMultiplier: m }))
                          }
                          className={`h-7 rounded-lg px-2 text-[11px] font-black cursor-pointer ${
                            draftPrices.shopMultiplier === m
                              ? 'bg-amber-300 text-slate-950'
                              : 'bg-white/10 text-sky-100'
                          }`}
                        >
                          {Math.round(m * 100)}%
                        </button>
                      ))}
                      <input
                        type="number"
                        step="0.05"
                        min="0.05"
                        max="10"
                        value={draftPrices.shopMultiplier}
                        onChange={(e) =>
                          setDraftPrices((p) => ({
                            ...p,
                            shopMultiplier: Number(e.target.value) || 1,
                          }))
                        }
                        className="ml-auto h-7 w-16 rounded-lg border border-white/20 bg-slate-950 px-2 text-center font-mono-tabular text-xs font-black text-white"
                      />
                    </div>
                  </div>

                  <div className="rounded-xl border border-white/10 bg-[#031526]/80 p-3 space-y-2">
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span>{isPl ? 'Mnożnik Bazy (Muszle/Perły)' : 'Base Multiplier'}</span>
                      <span className="font-mono-tabular text-cyan-300">
                        ×{draftPrices.baseMultiplier}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {[0.1, 0.5, 1, 2].map((m) => (
                        <button
                          key={m}
                          type="button"
                          onClick={() =>
                            setDraftPrices((p) => ({ ...p, baseMultiplier: m }))
                          }
                          className={`h-7 rounded-lg px-2 text-[11px] font-black cursor-pointer ${
                            draftPrices.baseMultiplier === m
                              ? 'bg-cyan-300 text-slate-950'
                              : 'bg-white/10 text-sky-100'
                          }`}
                        >
                          {Math.round(m * 100)}%
                        </button>
                      ))}
                      <input
                        type="number"
                        step="0.05"
                        min="0.05"
                        max="10"
                        value={draftPrices.baseMultiplier}
                        onChange={(e) =>
                          setDraftPrices((p) => ({
                            ...p,
                            baseMultiplier: Number(e.target.value) || 1,
                          }))
                        }
                        className="ml-auto h-7 w-16 rounded-lg border border-white/20 bg-slate-950 px-2 text-center font-mono-tabular text-xs font-black text-white"
                      />
                    </div>
                  </div>
                </div>
              </section>

              {/* Individual Item Price Overrides */}
              <section className="rounded-2xl border border-white/12 bg-white/[0.04] p-4 space-y-3">
                <h3 className="font-display text-sm font-extrabold text-cyan-200">
                  {isPl
                    ? 'Nadpisanie pojedynczych cen (puste = domyślna × mnożnik)'
                    : 'Individual Item Price Overrides (blank = default × mult)'}
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                  <label className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#031526]/80 px-3 py-2">
                    <span className="truncate font-bold">
                      Dron Sklepowy (dom. {SHOP_DRONE_SILVER_COST} S)
                    </span>
                    <input
                      type="number"
                      min={0}
                      placeholder={String(SHOP_DRONE_SILVER_COST)}
                      value={draftPrices.shopDroneSilver ?? ''}
                      onChange={(e) =>
                        setDraftPrices((p) => ({
                          ...p,
                          shopDroneSilver: applyOptionalPriceInput(e.target.value),
                        }))
                      }
                      className="h-8 w-24 rounded-lg border border-white/20 bg-slate-950 px-2 text-right font-mono-tabular font-black text-white"
                    />
                  </label>

                  <label className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#031526]/80 px-3 py-2">
                    <span className="truncate font-bold">
                      Skrzynia Muszli (dom. {SHOP_SHELL_PACK_SILVER_COST} S)
                    </span>
                    <input
                      type="number"
                      min={0}
                      placeholder={String(SHOP_SHELL_PACK_SILVER_COST)}
                      value={draftPrices.shopShellPackSilver ?? ''}
                      onChange={(e) =>
                        setDraftPrices((p) => ({
                          ...p,
                          shopShellPackSilver: applyOptionalPriceInput(e.target.value),
                        }))
                      }
                      className="h-8 w-24 rounded-lg border border-white/20 bg-slate-950 px-2 text-right font-mono-tabular font-black text-white"
                    />
                  </label>

                  <label className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#031526]/80 px-3 py-2">
                    <span className="truncate font-bold">
                      Pakiet Prezentów (dom. {HOLIDAY_GIFT_PACK_SNOWFLAKE_COST} ❄)
                    </span>
                    <input
                      type="number"
                      min={0}
                      placeholder={String(HOLIDAY_GIFT_PACK_SNOWFLAKE_COST)}
                      value={draftPrices.holidayGiftPackSnowflakes ?? ''}
                      onChange={(e) =>
                        setDraftPrices((p) => ({
                          ...p,
                          holidayGiftPackSnowflakes: applyOptionalPriceInput(e.target.value),
                        }))
                      }
                      className="h-8 w-24 rounded-lg border border-white/20 bg-slate-950 px-2 text-right font-mono-tabular font-black text-white"
                    />
                  </label>

                  <label className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#031526]/80 px-3 py-2">
                    <span className="truncate font-bold">Pałac Posejdona (dom. 10000 Z)</span>
                    <input
                      type="number"
                      min={0}
                      placeholder="10000"
                      value={draftPrices.poseidonSkinGold ?? ''}
                      onChange={(e) =>
                        setDraftPrices((p) => ({
                          ...p,
                          poseidonSkinGold: applyOptionalPriceInput(e.target.value),
                        }))
                      }
                      className="h-8 w-24 rounded-lg border border-white/20 bg-slate-950 px-2 text-right font-mono-tabular font-black text-white"
                    />
                  </label>

                  <label className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#031526]/80 px-3 py-2">
                    <span className="truncate font-bold">Zimowa Twierdza (dom. 350 ❄)</span>
                    <input
                      type="number"
                      min={0}
                      placeholder="350"
                      value={draftPrices.winterSkinSnowflakes ?? ''}
                      onChange={(e) =>
                        setDraftPrices((p) => ({
                          ...p,
                          winterSkinSnowflakes: applyOptionalPriceInput(e.target.value),
                        }))
                      }
                      className="h-8 w-24 rounded-lg border border-white/20 bg-slate-950 px-2 text-right font-mono-tabular font-black text-white"
                    />
                  </label>

                  {STAGE_BOOST_DEFINITIONS.map((b) => (
                    <label
                      key={b.id}
                      className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#031526]/80 px-3 py-2"
                    >
                      <span className="truncate font-bold">
                        Boost: {b.id} ({b.cost} {b.currency === 'gold' ? 'Z' : 'S'})
                      </span>
                      <input
                        type="number"
                        min={0}
                        placeholder={String(b.cost)}
                        value={draftPrices.boostCosts[b.id] ?? ''}
                        onChange={(e) => {
                          const val = applyOptionalPriceInput(e.target.value);
                          setDraftPrices((p) => {
                            const nextBoosts = { ...p.boostCosts };
                            if (val === null) delete nextBoosts[b.id];
                            else nextBoosts[b.id] = val;
                            return { ...p, boostCosts: nextBoosts };
                          });
                        }}
                        className="h-8 w-24 rounded-lg border border-white/20 bg-slate-950 px-2 text-right font-mono-tabular font-black text-white"
                      />
                    </label>
                  ))}

                  {HOLIDAY_SHOP_ITEMS.map((item) => (
                    <label
                      key={item.id}
                      className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#031526]/80 px-3 py-2"
                    >
                      <span className="truncate font-bold">
                        ❄ {item.namePl} ({item.snowflakeCost} ❄)
                      </span>
                      <input
                        type="number"
                        min={0}
                        placeholder={String(item.snowflakeCost)}
                        value={draftPrices.holidayItemCosts[item.id] ?? ''}
                        onChange={(e) => {
                          const val = applyOptionalPriceInput(e.target.value);
                          setDraftPrices((p) => {
                            const nextMap = { ...p.holidayItemCosts };
                            if (val === null) delete nextMap[item.id];
                            else nextMap[item.id] = val;
                            return { ...p, holidayItemCosts: nextMap };
                          });
                        }}
                        className="h-8 w-24 rounded-lg border border-white/20 bg-slate-950 px-2 text-right font-mono-tabular font-black text-white"
                      />
                    </label>
                  ))}
                </div>

                {/* Permanent Damage 5-rank array */}
                <div className="rounded-xl border border-white/10 bg-[#031526]/80 p-3">
                  <p className="text-xs font-bold text-sky-200 mb-2">
                    {isPl
                      ? `Ulepszenie Obrażeń (5 rang, dom. ${SHOP_DAMAGE_COSTS.join(' / ')} S)`
                      : `Permanent Damage Costs (5 ranks)`}
                  </p>
                  <div className="grid grid-cols-5 gap-1.5">
                    {SHOP_DAMAGE_COSTS.map((defCost, idx) => (
                      <input
                        key={idx}
                        type="number"
                        min={0}
                        placeholder={String(defCost)}
                        value={draftPrices.shopDamageCosts?.[idx] ?? ''}
                        onChange={(e) => {
                          const val = applyOptionalPriceInput(e.target.value);
                          setDraftPrices((p) => {
                            const arr = p.shopDamageCosts
                              ? [...p.shopDamageCosts]
                              : [...SHOP_DAMAGE_COSTS];
                            arr[idx] = val ?? defCost;
                            return { ...p, shopDamageCosts: arr };
                          });
                        }}
                        className="h-8 rounded-lg border border-white/20 bg-slate-950 px-1.5 text-center font-mono-tabular text-xs font-black text-white"
                      />
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="button"
                    disabled={savingPrices}
                    onClick={() => void handleSavePrices(true)}
                    className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-300 to-cyan-300 px-4 font-display text-xs font-extrabold text-slate-950 hover:brightness-105 cursor-pointer disabled:opacity-60"
                  >
                    <Save className="h-4 w-4" />
                    {savingPrices
                      ? isPl
                        ? 'Zapisywanie...'
                        : 'Saving...'
                      : isPl
                      ? 'Zapisz ceny (Lokalnie + Chmura)'
                      : 'Save Prices (Local + Cloud)'}
                  </button>
                  <button
                    type="button"
                    disabled={savingPrices}
                    onClick={() => void handleResetPrices()}
                    className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-rose-300/40 bg-rose-500/20 px-3.5 text-xs font-extrabold text-rose-100 hover:bg-rose-500/35 cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    {isPl ? 'Domyślne' : 'Reset'}
                  </button>
                </div>
              </section>
            </div>
          )}
        </div>

        <footer className="flex items-center justify-between border-t border-white/10 bg-[#031323]/85 px-4 py-2.5 sm:px-6 text-[11px] text-sky-200/70 shrink-0">
          <span className="inline-flex items-center gap-1">
            <Sparkles className="h-3.5 w-3.5 text-cyan-300" />
            {isPl ? 'Skrót klawiszowy: Ctrl + Shift + T' : 'Shortcut: Ctrl + Shift + T'}
          </span>
          <button
            type="button"
            onClick={() => {
              soundEngine.playUiClick();
              onClose();
            }}
            className="rounded-xl bg-white/12 px-4 py-1.5 font-display text-xs font-extrabold text-white hover:bg-white/20 cursor-pointer"
          >
            {isPl ? 'Gotowe' : 'Done'}
          </button>
        </footer>
      </div>
    </div>
  );
}
