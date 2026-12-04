import { useMemo, useState } from 'react';
import {
  Clock,
  Cloud,
  CloudUpload,
  Flame,
  LogIn,
  LogOut,
  Puzzle,
  RefreshCw,
  RotateCcw,
  Swords,
  Trophy,
  X,
  Zap,
} from 'lucide-react';
import { getTranslations } from '../game/i18n';
import {
  EndlessSortBy,
  RankingMetric,
  RankingStageFilter,
  getEndlessRanking,
  getFilteredRanking,
  mergeLocalAndCloudRanking,
} from '../game/ranking';
import { soundEngine } from '../game/sound';
import {
  ALL_STAGES,
  Language,
  RankingEntry,
  StageNumber,
  getStageDisplayLabel,
  isChapter2Stage,
  isChaseStage,
} from '../game/types';
import { MiniFishAvatar } from './FishPreviewCanvas';

interface RankingModalProps {
  localEntries: RankingEntry[];
  cloudEntries: RankingEntry[];
  cloudLoading: boolean;
  highlightId: string | null;
  initialStage?: RankingStageFilter;
  initialMetric?: RankingMetric;
  currentPuzzlesOwned: number;
  localCareerKills: number;
  language: Language;
  authUser: { uid: string | null; displayName: string | null } | null;
  lastSyncedDate: string | null;
  isSyncingDaily: boolean;
  cloudStatus?: { kind: 'info' | 'error'; text: string } | null;
  onSignInGoogle: () => void;
  onSignOutGoogle: () => void;
  onSyncTodayNow: () => void;
  onRefreshCloud: () => void;
  onResetLocal: () => void;
  onClose: () => void;
}

function formatSurvivalTime(seconds?: number): string {
  const safe = Math.max(0, Math.round(seconds ?? 0));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

export function RankingModal({
  localEntries,
  cloudEntries,
  cloudLoading,
  highlightId,
  initialStage = 'all',
  initialMetric = 'score',
  currentPuzzlesOwned,
  localCareerKills,
  language,
  authUser,
  lastSyncedDate,
  isSyncingDaily,
  cloudStatus,
  onSignInGoogle,
  onSignOutGoogle,
  onSyncTodayNow,
  onRefreshCloud,
  onResetLocal,
  onClose,
}: RankingModalProps) {
  const t = getTranslations(language);
  const [stageFilter, setStageFilter] =
    useState<RankingStageFilter>(initialStage);
  const [metric, setMetric] = useState<RankingMetric>(initialMetric);
  const [endlessSort, setEndlessSort] = useState<EndlessSortBy>('time');

  const sourceEntries = useMemo(() => {
    const raw = mergeLocalAndCloudRanking(localEntries, cloudEntries);
    return raw.map((e) =>
      e.isPlayer &&
      (typeof e.puzzlesOwned !== 'number' || e.puzzlesOwned < currentPuzzlesOwned)
        ? { ...e, puzzlesOwned: currentPuzzlesOwned }
        : e
    );
  }, [localEntries, cloudEntries, currentPuzzlesOwned]);

  const visibleEntries = useMemo(() => {
    if (metric === 'puzzles') {
      // Puzzles are global per player — deduplicate so each player appears once with their highest owned puzzle total
      const sorted = getFilteredRanking(sourceEntries, 'all', 'puzzles');
      const byPlayer = new Map<string, RankingEntry>();
      for (const entry of sorted) {
        const key = entry.ownerUid
          ? `uid:${entry.ownerUid}`
          : entry.isPlayer
          ? 'player:self'
          : `name:${entry.name.trim().toLowerCase()}`;
        const existing = byPlayer.get(key);
        if (
          !existing ||
          (entry.puzzlesOwned ?? 0) > (existing.puzzlesOwned ?? 0) ||
          ((entry.puzzlesOwned ?? 0) === (existing.puzzlesOwned ?? 0) &&
            entry.score > existing.score)
        ) {
          byPlayer.set(key, entry);
        }
      }
      return Array.from(byPlayer.values()).sort(
        (a, b) =>
          (b.puzzlesOwned ?? 0) - (a.puzzlesOwned ?? 0) ||
          b.score - a.score ||
          b.createdAt - a.createdAt
      );
    }
    if (metric === 'endless') {
      return getEndlessRanking(sourceEntries, endlessSort);
    }
    return getFilteredRanking(
      sourceEntries,
      stageFilter,
      metric,
      localCareerKills
    );
  }, [sourceEntries, stageFilter, metric, endlessSort, localCareerKills]);

  const isPl = language === 'pl';
  const activeStageHeading =
    metric === 'endless'
      ? isPl
        ? 'Nieskończone Fale · Czas przetrwania, Fale i Zabójstwa'
        : 'Endless Waves · Survival Time, Waves & Kills'
      : metric === 'puzzles'
      ? t.rankingMetricPuzzles
      : stageFilter === 'all'
      ? metric === 'kills'
        ? isPl
          ? 'Wszystkie · Suma zabójstw (włącznie z powtórkami etapów)'
          : 'All Stages · Total kills (including stage replays)'
        : isPl
        ? 'Wszystkie · Suma punktów ze wszystkich etapów'
        : 'All Stages · Sum of best points across all stages'
      : `${t.stage} ${getStageDisplayLabel(stageFilter)} · ${t.stages[stageFilter].shortTitle}`;

  const activeMetricColumnLabel =
    metric === 'endless'
      ? isPl
        ? 'Czas · Fale · KO'
        : 'Time · Waves · KO'
      : metric === 'score'
      ? t.colScore
      : metric === 'kills'
      ? t.colKills
      : t.colPuzzles;

  const activeMetricHeaderColor =
    metric === 'endless'
      ? 'text-orange-800'
      : metric === 'score'
      ? 'text-amber-800'
      : metric === 'kills'
      ? 'text-rose-700'
      : 'text-indigo-700';

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-[#03263d]/55 backdrop-blur-[3px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ranking-heading"
    >
      <div className="flex min-h-full items-center justify-center p-2.5 sm:p-4">
        <div className="comic-panel comic-joy-bg relative w-full max-w-xl overflow-hidden rounded-3xl p-3.5 sm:p-5">
          <div className="comic-halftone-light pointer-events-none absolute inset-0 opacity-60" />

          <div className="relative z-10">
            {/* Joyful Comic Book Header */}
            <div className="flex items-start justify-between gap-2 border-b-[3px] border-[#020617] pb-2.5">
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 sm:gap-2">
                  <span className="comic-caption -rotate-2 rounded-lg bg-[#fde047] px-2 py-0.5 font-display text-[10px] sm:text-[11px] font-black uppercase text-slate-950 shrink-0">
                    TOP
                  </span>
                  <h2
                    id="ranking-heading"
                    className="comic-title-ink font-display text-lg sm:text-2xl font-black italic text-[#fef08a] truncate"
                  >
                    {t.rankingTitle}
                  </h2>
                </div>
                <p className="mt-1 inline-block rounded-md border-2 border-[#020617] bg-[#fffdf0] px-2 py-0.5 text-[11px] font-black text-slate-900">
                  {activeStageHeading}
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  soundEngine.playUiClick();
                  onClose();
                }}
                aria-label={t.done}
                className="comic-btn flex h-9 w-9 items-center justify-center rounded-xl bg-rose-400 text-slate-950 cursor-pointer shrink-0"
              >
                <X className="h-4 w-4 stroke-[3]" />
              </button>
            </div>

            {/* Shared Daily Database Auth & Sync Strip */}
            <div className="comic-speech-yellow mt-2.5 rounded-2xl p-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <Cloud className="h-4 w-4 text-sky-700 shrink-0" />
                  <p className="text-[11px] font-black text-slate-900 leading-snug">
                    {authUser
                      ? isPl
                        ? 'Zalogowano — Twoje wyniki wysyłają się automatycznie do wspólnego rankingu.'
                        : 'Signed in — your scores upload automatically to the shared rankings.'
                      : isPl
                      ? 'Zaloguj się przez Google, aby wysyłać swoje wyniki do wspólnego rankingu graczy.'
                      : 'Sign in with Google to send your scores to the shared player rankings.'}
                  </p>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  {!authUser ? (
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playUiClick();
                        onSignInGoogle();
                      }}
                      className="comic-btn inline-flex h-8 items-center gap-1.5 rounded-xl bg-[#4ade80] px-2.5 font-display text-[11px] sm:text-xs font-black text-slate-950 cursor-pointer whitespace-nowrap"
                    >
                      <LogIn className="h-3.5 w-3.5 shrink-0" />
                      {t.rankingSignInGoogle}
                    </button>
                  ) : (
                    <>
                      <button
                        type="button"
                        disabled={isSyncingDaily}
                        onClick={() => {
                          soundEngine.playUiClick();
                          onSyncTodayNow();
                        }}
                        className="comic-btn inline-flex h-8 items-center gap-1.5 rounded-xl bg-[#4ade80] px-2.5 font-display text-[11px] font-black text-slate-950 cursor-pointer whitespace-nowrap disabled:opacity-60"
                      >
                        <CloudUpload className="h-3.5 w-3.5 shrink-0" />
                        {isSyncingDaily
                          ? t.rankingSyncing
                          : lastSyncedDate
                          ? t.rankingDailySyncDone(lastSyncedDate)
                          : t.rankingSyncNowBtn}
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playUiClick();
                          onSignOutGoogle();
                        }}
                        title={authUser.displayName ?? t.rankingSignOut}
                        className="comic-btn inline-flex h-8 items-center gap-1 rounded-xl bg-[#fffdf0] px-2 text-[11px] font-black text-slate-900 hover:bg-rose-100 cursor-pointer whitespace-nowrap"
                      >
                        <LogOut className="h-3.5 w-3.5 shrink-0" />
                        <span className="hidden sm:inline">{t.rankingSignOut}</span>
                      </button>
                    </>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playUiClick();
                      onRefreshCloud();
                    }}
                    aria-label="Refresh"
                    className="comic-btn flex h-8 w-8 items-center justify-center rounded-xl bg-[#fffdf0] text-sky-700 hover:bg-sky-100 cursor-pointer shrink-0"
                  >
                    <RefreshCw
                      className={`h-3.5 w-3.5 ${cloudLoading ? 'animate-spin' : ''}`}
                    />
                  </button>
                </div>
              </div>
              {cloudStatus && (
                <p
                  className={`mt-2 rounded-lg border border-[#020617] px-2.5 py-1 text-[11px] font-black ${
                    cloudStatus.kind === 'error'
                      ? 'bg-rose-200 text-rose-950'
                      : 'bg-[#4ade80]/60 text-slate-950'
                  }`}
                >
                  {cloudStatus.text}
                </p>
              )}
            </div>

            {/* Crisp Non-Truncating Metric Switchers */}
            <div className="mt-2.5">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playUiClick();
                    setMetric('score');
                  }}
                  className={`comic-btn flex h-9 items-center justify-center gap-1 rounded-xl px-2 text-xs font-black cursor-pointer whitespace-nowrap ${
                    metric === 'score'
                      ? 'bg-gradient-to-r from-[#fef08a] to-[#fde047] text-slate-950'
                      : 'bg-[#fffdf0] text-slate-900 hover:bg-amber-100'
                  }`}
                >
                  <Trophy className="h-3.5 w-3.5 shrink-0 text-amber-700" />
                  <span>{t.colScore}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playUiClick();
                    setMetric('kills');
                  }}
                  className={`comic-btn flex h-9 items-center justify-center gap-1 rounded-xl px-2 text-xs font-black cursor-pointer whitespace-nowrap ${
                    metric === 'kills'
                      ? 'bg-gradient-to-r from-rose-400 to-orange-300 text-slate-950'
                      : 'bg-[#fffdf0] text-slate-900 hover:bg-rose-100'
                  }`}
                >
                  <Swords className="h-3.5 w-3.5 shrink-0 text-rose-700" />
                  <span>{t.colKills}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playUiClick();
                    setMetric('endless');
                  }}
                  className={`comic-btn flex h-9 items-center justify-center gap-1 rounded-xl px-2 text-xs font-black cursor-pointer whitespace-nowrap ${
                    metric === 'endless'
                      ? 'bg-gradient-to-r from-orange-400 via-rose-400 to-amber-300 text-slate-950'
                      : 'bg-[#fffdf0] text-slate-900 hover:bg-orange-100'
                  }`}
                >
                  <Flame className="h-3.5 w-3.5 shrink-0 text-orange-700" />
                  <span>{isPl ? 'Nieskończone' : 'Endless'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playUiClick();
                    setMetric('puzzles');
                  }}
                  className={`comic-btn flex h-9 items-center justify-center gap-1 rounded-xl px-2 text-xs font-black cursor-pointer whitespace-nowrap ${
                    metric === 'puzzles'
                      ? 'bg-gradient-to-r from-[#a78bfa] to-[#38bdf8] text-slate-950'
                      : 'bg-[#fffdf0] text-slate-900 hover:bg-sky-100'
                  }`}
                >
                  <Puzzle className="h-3.5 w-3.5 shrink-0 text-indigo-700" />
                  <span>{t.colPuzzles}</span>
                </button>
              </div>
            </div>

            {/* Endless Waves 3-Way Sort Switcher */}
            {metric === 'endless' && (
              <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playUiClick();
                    setEndlessSort('time');
                  }}
                  className={`comic-btn inline-flex h-7 items-center gap-1 rounded-lg px-2.5 text-[11px] font-black cursor-pointer whitespace-nowrap ${
                    endlessSort === 'time'
                      ? 'bg-orange-400 text-slate-950'
                      : 'bg-[#fffdf0] text-slate-900 hover:bg-orange-100'
                  }`}
                >
                  <Clock className="h-3 w-3 shrink-0" />
                  {isPl ? 'Najdłuższy czas' : 'Longest Time'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playUiClick();
                    setEndlessSort('waves');
                  }}
                  className={`comic-btn inline-flex h-7 items-center gap-1 rounded-lg px-2.5 text-[11px] font-black cursor-pointer whitespace-nowrap ${
                    endlessSort === 'waves'
                      ? 'bg-[#fde047] text-slate-950'
                      : 'bg-[#fffdf0] text-slate-900 hover:bg-amber-100'
                  }`}
                >
                  <Flame className="h-3 w-3 shrink-0" />
                  {isPl ? 'Najwięcej fal' : 'Most Waves'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playUiClick();
                    setEndlessSort('kills');
                  }}
                  className={`comic-btn inline-flex h-7 items-center gap-1 rounded-lg px-2.5 text-[11px] font-black cursor-pointer whitespace-nowrap ${
                    endlessSort === 'kills'
                      ? 'bg-rose-400 text-slate-950'
                      : 'bg-[#fffdf0] text-slate-900 hover:bg-rose-100'
                  }`}
                >
                  <Swords className="h-3 w-3 shrink-0" />
                  {isPl ? 'Najwięcej zabójstw' : 'Most Kills'}
                </button>
              </div>
            )}

            {/* Per-Stage Selector Bar (Hidden on global Puzzles & Endless Waves leaderboards) */}
            {metric !== 'puzzles' && metric !== 'endless' && (
              <div className="mt-2.5 flex flex-wrap items-center gap-1">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playUiClick();
                    setStageFilter('all');
                  }}
                  className={`comic-btn h-7 shrink-0 rounded-lg px-2 text-[11px] font-black cursor-pointer whitespace-nowrap ${
                    stageFilter === 'all'
                      ? 'bg-[#fde047] text-slate-950'
                      : 'bg-[#fffdf0] text-slate-900 hover:bg-amber-100'
                  }`}
                >
                  {t.rankingAllStages}
                </button>

                {ALL_STAGES.map((st) => {
                  const active = stageFilter === st;
                  const chase = isChaseStage(st);
                  const ch2 = isChapter2Stage(st);
                  const stLabel = getStageDisplayLabel(st);
                  return (
                    <button
                      key={st}
                      type="button"
                      title={`${t.stage} ${stLabel} · ${t.stages[st].shortTitle}`}
                      onClick={() => {
                        soundEngine.playUiClick();
                        setStageFilter(st);
                      }}
                      className={`comic-btn inline-flex h-7 shrink-0 items-center gap-0.5 rounded-lg px-2 font-mono-tabular text-[11px] font-black cursor-pointer whitespace-nowrap ${
                        active
                          ? ch2
                            ? 'bg-gradient-to-r from-cyan-400 to-sky-300 text-slate-950'
                            : chase
                            ? 'bg-gradient-to-r from-orange-400 to-[#fde047] text-slate-950'
                            : 'bg-[#4ade80] text-slate-950'
                          : ch2
                          ? 'bg-cyan-100 text-cyan-950 hover:bg-cyan-200'
                          : chase
                          ? 'bg-orange-100 text-orange-950 hover:bg-orange-200'
                          : 'bg-[#fffdf0] text-slate-900 hover:bg-sky-100'
                      }`}
                    >
                      {chase && <Zap className="h-2.5 w-2.5 shrink-0" />}
                      {ch2 ? stLabel : `${t.stage[0]}${st}`}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Responsive Zero-Overflow Ranking List (Shows ONLY the Selected Metric!) */}
            <div className="comic-speech mt-2.5 max-h-[44vh] overflow-y-auto overflow-x-hidden rounded-2xl">
              {cloudLoading && visibleEntries.length === 0 ? (
                <div className="flex flex-col items-center justify-center gap-2 py-10 text-center">
                  <RefreshCw className="h-6 w-6 animate-spin text-sky-600" />
                  <p className="font-display text-sm font-black text-slate-900">
                    {t.rankingLoadingCloud}
                  </p>
                </div>
              ) : visibleEntries.length === 0 ? (
                <div className="flex flex-col items-center justify-center gap-2 px-4 py-10 text-center">
                  <div className="comic-caption -rotate-2 rounded-lg bg-[#fde047] px-3 py-1 font-display text-xs font-black uppercase text-slate-950">
                    0 BOTÓW · 100% REAL
                  </div>
                  <p className="mt-1 font-display text-base font-black text-slate-950">
                    {t.rankingEmptyTitle}
                  </p>
                  <p className="max-w-sm text-xs font-bold text-slate-700">
                    {t.rankingEmptySub}
                  </p>
                </div>
              ) : (
                <div className="w-full">
                  {/* Sticky Column Header */}
                  <div className="sticky top-0 z-10 flex items-center gap-2 border-b-[2.5px] border-[#020617] bg-[#fef08a] px-3 py-2 text-[11px] font-black uppercase text-slate-950">
                    <span className="w-7 shrink-0 text-center">{t.colRank}</span>
                    <span className="min-w-0 flex-1">{t.colPlayer}</span>
                    <span className={`shrink-0 text-right ${activeMetricHeaderColor}`}>
                      {activeMetricColumnLabel}
                    </span>
                  </div>

                  {/* Clean Rows (Zero horizontal clipping on any phone!) */}
                  <div className="divide-y-2 divide-[#020617]/15">
                    {visibleEntries.map((entry, idx) => {
                      const rank = idx + 1;
                      const isHighlighted = entry.id === highlightId;
                      const rankBadgeClass =
                        rank === 1
                          ? 'bg-[#fde047] text-slate-950'
                          : rank === 2
                          ? 'bg-slate-200 text-slate-950'
                          : rank === 3
                          ? 'bg-orange-300 text-slate-950'
                          : 'bg-sky-100 text-slate-900';

                      const chaseEntry = isChaseStage(entry.stage as StageNumber);
                      const stagePill =
                        stageFilter === 'all'
                          ? isPl
                            ? `Suma · ${entry.stagesPlayedCount ?? 1}/10 etapów`
                            : `Total · ${entry.stagesPlayedCount ?? 1}/10 stages`
                          : entry.victory
                          ? `${t.stage[0]}${entry.stage} ✓`
                          : chaseEntry
                          ? `${t.stage[0]}${entry.stage} · S${entry.wave}`
                          : `${t.stage[0]}${entry.stage} · F${entry.wave}`;

                      return (
                        <div
                          key={entry.id}
                          className={`flex items-center gap-2 px-3 py-2 ${
                            isHighlighted
                              ? 'bg-amber-200/75 text-slate-950'
                              : entry.isPlayer
                              ? 'bg-sky-100/80 text-slate-950'
                              : 'text-slate-900 hover:bg-amber-50'
                          }`}
                        >
                          {/* Rank */}
                          <span
                            className={`inline-flex h-6 w-7 shrink-0 items-center justify-center rounded-md border-2 border-[#020617] font-mono-tabular text-xs font-black ${rankBadgeClass}`}
                          >
                            {rank}
                          </span>

                          {/* Avatar + Name + Compact Meta */}
                          <div className="flex min-w-0 flex-1 items-center gap-2">
                            <div className="shrink-0">
                              <MiniFishAvatar
                                appearance={{
                                  species: entry.fishSpecies ?? 'guardian',
                                  bodyColor: entry.fishColor,
                                  pattern: entry.fishPattern ?? 'stripes',
                                  outfit: entry.fishOutfit ?? 'none',
                                  hat: entry.fishHat,
                                }}
                                width={38}
                                height={26}
                              />
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-1 min-w-0">
                                <span className="font-display text-xs sm:text-sm font-black truncate">
                                  {entry.name}
                                </span>
                                {entry.isPlayer && (
                                  <span className="shrink-0 rounded border border-[#020617] bg-[#4ade80] px-1 text-[9px] font-black text-slate-950">
                                    {t.youTag}
                                  </span>
                                )}
                              </div>
                              <div className="flex flex-wrap items-center gap-1 text-[10px] font-bold text-slate-600 leading-tight">
                                {metric !== 'puzzles' && metric !== 'endless' && (
                                  <span className="font-mono-tabular font-black text-slate-700">
                                    {stagePill}
                                  </span>
                                )}
                                {metric === 'endless' && (
                                  <span className="font-mono-tabular font-black text-orange-800">
                                    {isPl
                                      ? `Nieskończone · ${entry.score.toLocaleString()} pkt`
                                      : `Endless · ${entry.score.toLocaleString()} pts`}
                                  </span>
                                )}
                                {entry.isCloud && entry.dateKey && (
                                  <span className="font-mono-tabular font-black text-emerald-700">
                                    {metric !== 'puzzles' ? '· ' : ''}
                                    {t.rankingCloudTag} · {entry.dateKey}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>

                          {/* Dedicated Metric Value Column */}
                          <div className="shrink-0 text-right font-mono-tabular">
                            {metric === 'endless' && (
                              <div className="flex flex-col items-end gap-0.5">
                                <span className="inline-flex items-center gap-1 text-xs sm:text-sm font-black text-orange-700">
                                  <Clock className="h-3.5 w-3.5 text-orange-600 shrink-0" />
                                  {formatSurvivalTime(entry.survivalSeconds)}
                                </span>
                                <div className="flex items-center gap-1.5 text-[10px] sm:text-[11px] font-black">
                                  <span className="inline-flex items-center gap-0.5 rounded bg-amber-100 px-1 py-0.2 text-amber-900">
                                    <Flame className="h-2.5 w-2.5 text-orange-600" />
                                    {isPl ? `F${entry.wave}` : `W${entry.wave}`}
                                  </span>
                                  <span className="inline-flex items-center gap-0.5 rounded bg-rose-100 px-1 py-0.2 text-rose-800">
                                    <Swords className="h-2.5 w-2.5 text-rose-600" />
                                    {entry.defeatedCount.toLocaleString()}
                                  </span>
                                </div>
                              </div>
                            )}
                            {metric === 'score' && (
                              <span className="inline-flex items-center gap-1 text-sm sm:text-base font-black text-amber-700">
                                <Trophy className="h-3.5 w-3.5 text-amber-600 shrink-0" />
                                {entry.score.toLocaleString()}
                              </span>
                            )}
                            {metric === 'kills' && (
                              <span className="inline-flex items-center gap-1 text-sm sm:text-base font-black text-rose-700">
                                <Swords className="h-3.5 w-3.5 text-rose-600 shrink-0" />
                                {entry.defeatedCount.toLocaleString()}
                              </span>
                            )}
                            {metric === 'puzzles' && (
                              <span className="inline-flex items-center gap-1 text-sm sm:text-base font-black text-indigo-700">
                                <Puzzle className="h-3.5 w-3.5 text-indigo-600 shrink-0" />
                                {(entry.puzzlesOwned ?? 0).toLocaleString()}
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

            <div className="mt-3.5 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playUiClick();
                  onResetLocal();
                }}
                className="comic-btn inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#fffdf0] px-3 text-xs font-black text-slate-900 hover:bg-rose-100 cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="h-3.5 w-3.5 shrink-0" />
                {t.resetRanking}
              </button>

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
