import { useState } from 'react';
import {
  Award,
  CheckCircle2,
  Clock,
  Crown,
  Flame,
  Heart,
  Lock,
  Puzzle,
  ShieldCheck,
  Skull,
  Star,
  Swords,
  Trophy,
  X,
} from 'lucide-react';
import {
  ACHIEVEMENTS_TOTAL,
  ACHIEVEMENT_DEFINITIONS,
  AchievementId,
  AchievementTier,
  AchievementsState,
  getAchievementProgress,
} from '../game/achievements';
import { getTranslations } from '../game/i18n';
import { soundEngine } from '../game/sound';
import { Language } from '../game/types';

interface AchievementsModalProps {
  state: AchievementsState;
  language: Language;
  onClose: () => void;
}

type FilterMode = 'all' | 'unlocked' | 'locked';

export function AchievementIcon({
  id,
  className = 'h-5 w-5',
}: {
  id: AchievementId;
  className?: string;
}) {
  switch (id) {
    case 'kills_100':
      return <Skull className={className} />;
    case 'no_damage_wave':
      return <ShieldCheck className={className} />;
    case 'survive_5_min':
      return <Clock className={className} />;
    case 'first_blood':
      return <Swords className={className} />;
    case 'multikill_5':
      return <Flame className={className} />;
    case 'boss_slayer':
      return <Crown className={className} />;
    case 'wife_rescuer':
      return <Heart className={className} />;
    case 'campaign_master':
      return <Trophy className={className} />;
    case 'score_10k':
      return <Star className={className} />;
    case 'puzzle_collector':
      return <Puzzle className={className} />;
    default:
      return <Award className={className} />;
  }
}

function getTierStyles(tier: AchievementTier, unlocked: boolean) {
  if (!unlocked) {
    return {
      medalBg: 'bg-slate-200 border-[#020617] text-slate-600',
      barColor: 'bg-sky-500',
      cardClass: 'comic-speech',
    };
  }
  if (tier === 'gold') {
    return {
      medalBg: 'bg-gradient-to-br from-[#fef08a] via-[#fde047] to-[#f59e0b] border-[#020617] text-slate-950',
      barColor: 'bg-amber-500',
      cardClass: 'comic-speech-yellow',
    };
  }
  if (tier === 'silver') {
    return {
      medalBg: 'bg-gradient-to-br from-[#e0f2fe] via-[#7dd3fc] to-[#0ea5e9] border-[#020617] text-slate-950',
      barColor: 'bg-sky-500',
      cardClass: 'comic-speech',
    };
  }
  return {
    medalBg: 'bg-gradient-to-br from-[#fed7aa] via-[#fb923c] to-[#ea580c] border-[#020617] text-slate-950',
    barColor: 'bg-orange-500',
    cardClass: 'comic-speech',
  };
}

export function AchievementsModal({
  state,
  language,
  onClose,
}: AchievementsModalProps) {
  const t = getTranslations(language);
  const [filter, setFilter] = useState<FilterMode>('all');

  const unlockedCount = Object.keys(state.unlocked).length;
  const overallPercent = Math.round((unlockedCount / ACHIEVEMENTS_TOTAL) * 100);

  const visibleDefs = ACHIEVEMENT_DEFINITIONS.filter((def) => {
    const isUnlocked = Boolean(state.unlocked[def.id]);
    if (filter === 'unlocked') return isUnlocked;
    if (filter === 'locked') return !isUnlocked;
    return true;
  });

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-[#03263d]/55 backdrop-blur-[3px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="achievements-heading"
    >
      <div className="flex min-h-full items-center justify-center p-3 sm:p-4">
        <div className="comic-panel comic-joy-bg relative w-full max-w-2xl overflow-hidden rounded-3xl p-4 sm:p-6">
          <div className="comic-halftone-light pointer-events-none absolute inset-0 opacity-60" />

          <div className="relative z-10">
            {/* Joyful Header */}
            <div className="flex items-start justify-between gap-3 border-b-[3px] border-[#020617] pb-3.5">
              <div className="flex items-start gap-3 min-w-0">
                <div className="comic-panel-sm flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#fef08a] to-[#4ade80] text-slate-950">
                  <Award className="h-6 w-6" />
                </div>
                <div className="min-w-0">
                  <h2
                    id="achievements-heading"
                    className="comic-title-ink font-display text-xl sm:text-2xl font-black italic text-[#fef08a] leading-tight"
                  >
                    {t.achievementsTitle}
                  </h2>
                  <p className="mt-1 inline-block rounded-md border-2 border-[#020617] bg-[#fffdf0] px-2 py-0.5 text-xs font-bold text-slate-900">
                    {t.achievementsSubtitle}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  soundEngine.playUiClick();
                  onClose();
                }}
                aria-label={t.done}
                className="comic-btn flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-rose-400 text-slate-950 cursor-pointer"
              >
                <X className="h-4 w-4 stroke-[3]" />
              </button>
            </div>

            {/* Overall Progress & Interactive Filter Tabs */}
            <div className="comic-speech mt-3.5 flex flex-col gap-3 rounded-2xl p-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex-1 min-w-0">
                <div className="flex items-baseline justify-between gap-2 text-xs font-black">
                  <span className="text-slate-900">
                    {t.achievementStatusUnlocked}:{' '}
                    <strong className="font-mono-tabular text-emerald-700">
                      {unlockedCount} / {ACHIEVEMENTS_TOTAL}
                    </strong>
                  </span>
                  <span className="font-mono-tabular text-sky-700">
                    {overallPercent}%
                  </span>
                </div>
                <div className="mt-1.5 h-3 w-full overflow-hidden rounded-full bg-slate-200 border-2 border-[#020617]">
                  <div
                    className="h-full bg-gradient-to-r from-[#4ade80] via-[#38bdf8] to-[#fde047] transition-all duration-300"
                    style={{ width: `${overallPercent}%` }}
                  />
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                {(
                  [
                    { id: 'all', label: t.achievementsFilterAll },
                    { id: 'unlocked', label: t.achievementsFilterUnlocked },
                    { id: 'locked', label: t.achievementsFilterLocked },
                  ] as { id: FilterMode; label: string }[]
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      soundEngine.playUiClick();
                      setFilter(tab.id);
                    }}
                    className={`comic-btn h-8 rounded-lg px-2.5 text-xs font-black cursor-pointer whitespace-nowrap ${
                      filter === tab.id
                        ? 'bg-[#fde047] text-slate-950'
                        : 'bg-white text-slate-900 hover:bg-amber-100'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Achievement Cards Grid */}
            <div className="mt-3.5 max-h-[52vh] overflow-y-auto pr-1">
              {visibleDefs.length === 0 ? (
                <div className="comic-speech rounded-2xl py-10 text-center text-sm font-black text-slate-800">
                  {t.achievementEmptyFilter}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {visibleDefs.map((def) => {
                    const unlocked = Boolean(state.unlocked[def.id]);
                    const copy = t.achievements[def.id];
                    const progress = getAchievementProgress(
                      def,
                      state.stats,
                      unlocked
                    );
                    const styles = getTierStyles(def.tier, unlocked);

                    return (
                      <div
                        key={def.id}
                        className={`${styles.cardClass} flex items-start gap-3 rounded-2xl p-3`}
                      >
                        <div
                          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border-2 ${styles.medalBg}`}
                        >
                          <AchievementIcon id={def.id} className="h-5 w-5" />
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <h3 className="font-display text-sm font-black text-slate-950 truncate">
                              {copy.title}
                            </h3>
                            {unlocked ? (
                              <span className="inline-flex items-center gap-1 rounded bg-[#4ade80] border border-[#020617] px-1.5 py-0.2 text-[10px] font-black text-slate-950 shrink-0 whitespace-nowrap">
                                <CheckCircle2 className="h-3 w-3" />
                                {t.achievementStatusUnlocked}
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-[10px] font-black text-slate-500 shrink-0 whitespace-nowrap">
                                <Lock className="h-3 w-3" />
                                {t.achievementStatusLocked}
                              </span>
                            )}
                          </div>

                          <p className="mt-0.5 text-xs font-bold leading-snug text-slate-700">
                            {copy.description}
                          </p>

                          <div className="mt-2 flex items-center gap-2">
                            <div className="h-2 flex-1 overflow-hidden rounded-full border border-[#020617] bg-slate-200">
                              <div
                                className={`h-full transition-all duration-300 ${styles.barColor}`}
                                style={{
                                  width: `${Math.round(progress.ratio * 100)}%`,
                                }}
                              />
                            </div>
                            <span className="font-mono-tabular text-[11px] font-black text-slate-900 whitespace-nowrap">
                              {progress.label}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Footer Action */}
            <div className="mt-4 flex justify-end border-t-[3px] border-[#020617] pt-3">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playUiClick();
                  onClose();
                }}
                className="comic-btn h-10 rounded-xl bg-gradient-to-r from-[#fef08a] via-[#fde047] to-[#4ade80] px-6 font-display text-sm font-black uppercase text-slate-950 cursor-pointer whitespace-nowrap"
              >
                {t.done}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
