import { useEffect, useState } from 'react';
import {
  CalendarDays,
  Check,
  CheckCircle2,
  Crown,
  Gift,
  Layers,
  Sparkles,
  Target,
  X,
} from 'lucide-react';
import { BASE_ARTIFACT_DEFS, BaseArtifactId } from '../game/base';
import {
  DAILY_ALL_MISSIONS_BONUS,
  DAILY_LOGIN_REWARDS,
  DAILY_MISSION_DEFS,
  DailyMissionId,
  DailyRewardPayload,
  DailySystemState,
  canClaimDailyAllBonus,
  canClaimDailyLogin,
  getNextLoginDayNumber,
} from '../game/dailySystem';
import { soundEngine } from '../game/sound';
import { Language } from '../game/types';
import { GoldCoinIcon, PearlIcon, ShellIcon, SilverCoinIcon } from './ShopModal';

export type DailyHubTab = 'login' | 'missions';

interface DailyHubModalProps {
  daily: DailySystemState;
  language: Language;
  initialTab?: DailyHubTab;
  onClaimLogin: () => void;
  onClaimMission: (missionId: DailyMissionId) => void;
  onClaimAllMissionsBonus: () => void;
  onClose: () => void;
}

function RewardChips({
  reward,
  isPl,
}: {
  reward: DailyRewardPayload;
  isPl: boolean;
}) {
  const artifactEntries = reward.artifacts
    ? (Object.entries(reward.artifacts) as [BaseArtifactId, number][])
    : [];

  return (
    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] font-mono-tabular font-bold text-sky-100">
      {reward.shells ? (
        <span className="inline-flex items-center gap-1 text-amber-200">
          <ShellIcon className="h-3.5 w-3.5" />+{reward.shells}
        </span>
      ) : null}
      {reward.pearls ? (
        <span className="inline-flex items-center gap-1 text-fuchsia-200">
          <PearlIcon className="h-3.5 w-3.5" />+{reward.pearls}
        </span>
      ) : null}
      {reward.silverCoins ? (
        <span className="inline-flex items-center gap-1 text-slate-200">
          <SilverCoinIcon className="h-3.5 w-3.5" />+{reward.silverCoins}
        </span>
      ) : null}
      {reward.goldCoins ? (
        <span className="inline-flex items-center gap-1 text-yellow-200">
          <GoldCoinIcon className="h-3.5 w-3.5" />+{reward.goldCoins}
        </span>
      ) : null}
      {artifactEntries.map(([aId, qty]) => {
        const def = BASE_ARTIFACT_DEFS[aId];
        if (!def) return null;
        return (
          <span key={aId} className="inline-flex items-center gap-0.5 text-cyan-200">
            <span style={{ color: def.color }}>{def.symbol}</span>+{qty}{' '}
            {isPl ? def.shortPl : def.shortEn}
          </span>
        );
      })}
      {reward.bonusCardMinRarity ? (
        <span className="inline-flex items-center gap-1 text-emerald-300">
          <Layers className="h-3 w-3 shrink-0" />
          {reward.bonusCardMinRarity === 'epic'
            ? isPl
              ? 'Karta Epicka+'
              : 'Epic+ Card'
            : isPl
            ? 'Karta Rzadka+'
            : 'Rare+ Card'}
        </span>
      ) : null}
    </div>
  );
}

export function DailyHubModal({
  daily,
  language,
  initialTab = 'login',
  onClaimLogin,
  onClaimMission,
  onClaimAllMissionsBonus,
  onClose,
}: DailyHubModalProps) {
  const isPl = language === 'pl';
  const loginClaimable = canClaimDailyLogin(daily);
  const nextLoginDay = getNextLoginDayNumber(daily);
  const claimableMissionsCount = DAILY_MISSION_DEFS.filter(
    (m) =>
      (daily.missionProgress[m.id] ?? 0) >= m.target &&
      !daily.claimedMissions.includes(m.id)
  ).length;
  const allBonusClaimable = canClaimDailyAllBonus(daily);

  const [activeTab, setActiveTab] = useState<DailyHubTab>(() => {
    if (!loginClaimable && (claimableMissionsCount > 0 || allBonusClaimable)) {
      return 'missions';
    }
    return initialTab;
  });

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        soundEngine.playUiClick();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const claimedMissionsTotal = daily.claimedMissions.length;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#021224]/78 p-2.5 sm:p-5 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="daily-hub-heading"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative flex max-h-[92dvh] w-full max-w-4xl flex-col overflow-hidden rounded-[28px] border border-amber-200/30 bg-gradient-to-br from-[#062442] via-[#062a4c] to-[#03162b] text-white shadow-[0_32px_84px_rgba(2,12,28,0.88)]"
      >
        {/* Subtle volumetric glow */}
        <div className="pointer-events-none absolute -top-24 left-1/2 h-56 w-[34rem] -translate-x-1/2 rounded-full bg-gradient-to-r from-amber-400/25 via-cyan-300/25 to-emerald-400/25 blur-3xl" />

        {/* Header */}
        <header className="relative z-10 flex items-center justify-between gap-3 border-b border-white/15 px-5 py-4 sm:px-6 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-300 via-yellow-300 to-orange-400 text-slate-950 shadow-lg">
              <CalendarDays className="h-6 w-6 stroke-[2.2]" />
            </span>
            <div className="min-w-0">
              <h2
                id="daily-hub-heading"
                className="font-display text-lg sm:text-2xl font-extrabold tracking-tight text-amber-100 truncate"
              >
                {isPl ? 'Codzienne Nagrody i Misje' : 'Daily Rewards & Missions'}
              </h2>
              <p className="text-xs font-medium text-sky-200/85 truncate">
                {isPl
                  ? `Kalendarz 7 dni · Dzień ${daily.loginDayCount}/7 · Misje ${claimedMissionsTotal}/${DAILY_MISSION_DEFS.length}`
                  : `7-Day Calendar · Day ${daily.loginDayCount}/7 · Missions ${claimedMissionsTotal}/${DAILY_MISSION_DEFS.length}`}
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
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-white/20 bg-white/10 text-white hover:bg-rose-500/80 transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </header>

        {/* 2-Tab Switcher */}
        <nav className="relative z-10 grid grid-cols-2 gap-2 border-b border-white/10 bg-[#03172a]/70 px-5 py-2.5 sm:px-6 shrink-0">
          <button
            type="button"
            onClick={() => {
              soundEngine.playUiClick();
              setActiveTab('login');
            }}
            className={`flex h-11 items-center justify-center gap-2 rounded-2xl border text-xs sm:text-sm font-extrabold transition-all cursor-pointer ${
              activeTab === 'login'
                ? 'border-amber-200 bg-gradient-to-r from-amber-300 via-yellow-300 to-orange-300 text-slate-950 shadow-md'
                : 'border-white/15 bg-white/6 text-sky-100 hover:bg-white/12'
            }`}
          >
            <Gift className="h-4 w-4 shrink-0" />
            <span>{isPl ? 'Logowanie 7 Dni' : '7-Day Login'}</span>
            {loginClaimable && (
              <span className="rounded-md bg-emerald-400 px-1.5 py-0.5 font-mono-tabular text-[10px] font-black text-slate-950">
                +1
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playUiClick();
              setActiveTab('missions');
            }}
            className={`flex h-11 items-center justify-center gap-2 rounded-2xl border text-xs sm:text-sm font-extrabold transition-all cursor-pointer ${
              activeTab === 'missions'
                ? 'border-cyan-200 bg-gradient-to-r from-cyan-300 via-sky-300 to-emerald-300 text-slate-950 shadow-md'
                : 'border-white/15 bg-white/6 text-sky-100 hover:bg-white/12'
            }`}
          >
            <Target className="h-4 w-4 shrink-0" />
            <span>{isPl ? 'Misje Dzienne' : 'Daily Missions'}</span>
            {claimableMissionsCount + (allBonusClaimable ? 1 : 0) > 0 && (
              <span className="rounded-md bg-emerald-400 px-1.5 py-0.5 font-mono-tabular text-[10px] font-black text-slate-950">
                +{claimableMissionsCount + (allBonusClaimable ? 1 : 0)}
              </span>
            )}
          </button>
        </nav>

        {/* Scrollable Content */}
        <div className="relative z-10 flex-1 overflow-y-auto p-4 sm:p-6">
          {activeTab === 'login' ? (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-300/35 bg-amber-400/10 px-4 py-3">
                <div>
                  <p className="font-display text-sm sm:text-base font-extrabold text-amber-100">
                    {loginClaimable
                      ? isPl
                        ? `Dzisiejsza nagroda (Dzień ${nextLoginDay}) czeka na odbiór!`
                        : `Today's reward (Day ${nextLoginDay}) is ready to claim!`
                      : isPl
                      ? 'Dzisiejsza nagroda za logowanie została już odebrana! Wróć jutro.'
                      : "Today's login reward has been claimed! Come back tomorrow."}
                  </p>
                  <p className="mt-0.5 text-xs text-sky-200/85">
                    {isPl
                      ? 'Dzień 6 i 7 gwarantują losowe Rzadkie / Epickie Karty Kolekcjonerskie z fajerwerkami!'
                      : 'Day 6 & 7 guarantee Rare / Epic Collectible Cards with fireworks!'}
                  </p>
                </div>

                {loginClaimable ? (
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playAchievementUnlock();
                      onClaimLogin();
                    }}
                    className="inline-flex h-11 items-center gap-2 rounded-2xl bg-gradient-to-r from-amber-300 via-yellow-300 to-emerald-300 px-5 font-display text-sm font-black text-slate-950 shadow-lg hover:brightness-105 cursor-pointer whitespace-nowrap"
                  >
                    <Gift className="h-4 w-4 shrink-0" />
                    {isPl ? `Odbierz Dzień ${nextLoginDay}!` : `Claim Day ${nextLoginDay}!`}
                  </button>
                ) : (
                  <span className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-300/40 bg-emerald-500/20 px-3 py-1.5 text-xs font-extrabold text-emerald-200 whitespace-nowrap">
                    <Check className="h-4 w-4" />
                    {isPl ? 'Odebrano dziś' : 'Claimed today'}
                  </span>
                )}
              </div>

              {/* 7-Day Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {DAILY_LOGIN_REWARDS.map((item) => {
                  const isClaimed =
                    item.day <= daily.loginDayCount &&
                    !(loginClaimable && daily.loginDayCount >= 7);
                  const isTodayReady = loginClaimable && item.day === nextLoginDay;
                  const isGrandDay = item.day === 7;

                  return (
                    <div
                      key={item.day}
                      className={`relative flex flex-col justify-between gap-3 rounded-2xl border p-3.5 transition-all ${
                        isGrandDay ? 'sm:col-span-2' : ''
                      } ${
                        isTodayReady
                          ? 'border-amber-300 bg-gradient-to-br from-amber-400/22 via-yellow-400/12 to-emerald-400/12 shadow-[0_0_26px_rgba(251,191,36,0.28)]'
                          : isClaimed
                          ? 'border-emerald-400/40 bg-emerald-950/35'
                          : item.highlight
                          ? 'border-cyan-300/35 bg-cyan-950/30'
                          : 'border-white/12 bg-white/[0.04]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="inline-flex items-center gap-1 font-mono-tabular text-[11px] font-black uppercase tracking-wider text-amber-300">
                            {isGrandDay && <Crown className="h-3.5 w-3.5" />}
                            {isPl ? `Dzień ${item.day}` : `Day ${item.day}`}
                          </span>
                          <h3 className="mt-0.5 font-display text-sm font-extrabold text-white">
                            {isPl ? item.titlePl : item.titleEn}
                          </h3>
                        </div>

                        {isClaimed ? (
                          <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-emerald-400 text-slate-950 shrink-0">
                            <Check className="h-3.5 w-3.5 stroke-[3]" />
                          </span>
                        ) : isTodayReady ? (
                          <span className="rounded-lg bg-amber-300 px-2 py-0.5 text-[10px] font-black text-slate-950 whitespace-nowrap">
                            {isPl ? 'DZIŚ!' : 'TODAY!'}
                          </span>
                        ) : null}
                      </div>

                      <RewardChips reward={item.reward} isPl={isPl} />

                      {isTodayReady && (
                        <button
                          type="button"
                          onClick={() => {
                            soundEngine.playAchievementUnlock();
                            onClaimLogin();
                          }}
                          className="mt-1 flex h-9 w-full items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-300 to-emerald-300 font-display text-xs font-black text-slate-950 hover:brightness-105 cursor-pointer"
                        >
                          <Sparkles className="h-3.5 w-3.5" />
                          {isPl ? 'Odbierz nagrodę' : 'Claim Reward'}
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Daily All-Missions Bonus Vault */}
              <div
                className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-4 ${
                  allBonusClaimable
                    ? 'border-amber-300 bg-gradient-to-r from-amber-400/20 via-emerald-400/15 to-cyan-400/20 shadow-[0_0_28px_rgba(251,191,36,0.28)]'
                    : daily.allMissionsBonusClaimed
                    ? 'border-emerald-400/40 bg-emerald-950/35'
                    : 'border-white/15 bg-white/[0.05]'
                }`}
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <Crown className="h-4 w-4 text-amber-300 shrink-0" />
                    <h3 className="font-display text-sm sm:text-base font-extrabold text-amber-100">
                      {isPl
                        ? `Skrzynia za wszystkie Misje Dzienne (${claimedMissionsTotal}/${DAILY_MISSION_DEFS.length})`
                        : `All Daily Missions Bonus Chest (${claimedMissionsTotal}/${DAILY_MISSION_DEFS.length})`}
                    </h3>
                  </div>
                  <RewardChips reward={DAILY_ALL_MISSIONS_BONUS} isPl={isPl} />
                </div>

                {daily.allMissionsBonusClaimed ? (
                  <span className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-300/40 bg-emerald-500/20 px-3 py-1.5 text-xs font-extrabold text-emerald-200 whitespace-nowrap">
                    <CheckCircle2 className="h-4 w-4" />
                    {isPl ? 'Odebrano' : 'Claimed'}
                  </span>
                ) : allBonusClaimable ? (
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playAchievementUnlock();
                      onClaimAllMissionsBonus();
                    }}
                    className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-300 via-yellow-300 to-emerald-300 px-4 font-display text-xs sm:text-sm font-black text-slate-950 shadow-md hover:brightness-105 cursor-pointer whitespace-nowrap"
                  >
                    <Gift className="h-4 w-4" />
                    {isPl ? 'Otwórz Skrzynię!' : 'Open Bonus Chest!'}
                  </button>
                ) : (
                  <span className="font-mono-tabular text-xs font-extrabold text-sky-200/80 whitespace-nowrap">
                    {claimedMissionsTotal}/{DAILY_MISSION_DEFS.length}
                  </span>
                )}
              </div>

              {/* Individual Daily Missions List */}
              <div className="space-y-2.5">
                {DAILY_MISSION_DEFS.map((m) => {
                  const cur = Math.min(m.target, daily.missionProgress[m.id] ?? 0);
                  const pct = Math.round((cur / m.target) * 100);
                  const claimed = daily.claimedMissions.includes(m.id);
                  const ready = cur >= m.target && !claimed;

                  return (
                    <div
                      key={m.id}
                      className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border p-3.5 transition-colors ${
                        ready
                          ? 'border-amber-300 bg-amber-400/14'
                          : claimed
                          ? 'border-emerald-400/35 bg-emerald-950/30'
                          : 'border-white/12 bg-white/[0.04]'
                      }`}
                    >
                      <div className="min-w-0 flex-1 space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <h4 className="font-display text-sm font-extrabold text-white">
                            {isPl ? m.titlePl : m.titleEn}
                          </h4>
                          <span className="font-mono-tabular text-xs font-extrabold text-amber-200 shrink-0">
                            {cur}/{m.target}
                          </span>
                        </div>
                        <p className="text-xs text-sky-200/85">
                          {isPl ? m.descPl : m.descEn}
                        </p>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-950/80 border border-white/10">
                          <div
                            className={`h-full rounded-full transition-all duration-300 ${
                              claimed || ready
                                ? 'bg-gradient-to-r from-emerald-400 to-amber-300'
                                : 'bg-gradient-to-r from-cyan-400 to-sky-400'
                            }`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <RewardChips reward={m.reward} isPl={isPl} />
                      </div>

                      <div className="shrink-0">
                        {claimed ? (
                          <span className="inline-flex items-center gap-1 rounded-xl border border-emerald-300/35 bg-emerald-500/15 px-3 py-1.5 text-xs font-extrabold text-emerald-300">
                            <Check className="h-3.5 w-3.5" />
                            {isPl ? 'Odebrano' : 'Claimed'}
                          </span>
                        ) : ready ? (
                          <button
                            type="button"
                            onClick={() => {
                              soundEngine.playAchievementUnlock();
                              onClaimMission(m.id);
                            }}
                            className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-300 to-emerald-300 px-4 font-display text-xs font-black text-slate-950 shadow-md hover:brightness-105 cursor-pointer whitespace-nowrap"
                          >
                            <Gift className="h-3.5 w-3.5" />
                            {isPl ? 'Odbierz!' : 'Claim!'}
                          </button>
                        ) : (
                          <span className="inline-flex rounded-xl border border-white/10 bg-white/[0.05] px-3 py-1.5 text-xs font-bold text-sky-200/75 whitespace-nowrap">
                            {isPl ? 'W trakcie' : 'In progress'}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
