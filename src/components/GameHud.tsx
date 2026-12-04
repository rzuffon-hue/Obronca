import { useEffect, useRef, useState } from 'react';
import {
  Award,
  Compass,
  Crosshair,
  Disc,
  DoorOpen,
  FastForward,
  Fish,
  Flame,
  Gauge,
  Gift,
  Hammer,
  Heart,
  Orbit,
  Pause,
  Play,
  Puzzle,
  Settings,
  Shield,
  ShieldPlus,
  ShoppingBag,
  Skull,
  Snowflake,
  Sparkles,
  Trophy,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import { ACHIEVEMENTS_TOTAL } from '../game/achievements';
import { BaseState } from '../game/base';
import { FISH_PROFILE_MAX_LEVEL, FishProfileState } from '../game/fishProfile';
import { getTranslations } from '../game/i18n';
import {
  PUZZLE_5X5_TOTAL_PIECES,
  PUZZLE_TOTAL_PIECES,
  PuzzleAlbumId,
  getAlbumForStage,
} from '../game/puzzle';
import { ShopState, StageBoostId } from '../game/shop';
import { HudSnapshot, Language } from '../game/types';
import { GoldCoinIcon, ShellIcon, SilverCoinIcon } from './ShopModal';

interface TopBattleBarProps {
  hud: HudSnapshot;
  fishProfile: FishProfileState;
  shop: ShopState;
  base: BaseState;
  bestScore: number;
  puzzleCount: number;
  puzzle5x5Count: number;
  achievementCount: number;
  hasUnseenAchievement: boolean;
  muted: boolean;
  language: Language;
  onToggleMute: () => void;
  onTogglePause: () => void;
  onToggleAutoFire: () => void;
  onOpenBase: () => void;
  onOpenProfile: () => void;
  onOpenShop: () => void;
  onOpenPuzzle: (album?: PuzzleAlbumId) => void;
  onOpenAchievements: () => void;
  onOpenOptions: () => void;
  onOpenRanking: () => void;
}

/**
 * Cheerful pop-art comic top bar positioned STRICTLY ABOVE the battle screen so it never overlaps
 * the combat arena, optimized with safe-area insets for mobile browsers.
 */
export function TopBattleBar({
  hud,
  fishProfile,
  shop,
  base,
  bestScore,
  puzzleCount,
  puzzle5x5Count,
  achievementCount,
  hasUnseenAchievement,
  muted,
  language,
  onToggleMute,
  onTogglePause,
  onToggleAutoFire,
  onOpenBase,
  onOpenProfile,
  onOpenShop,
  onOpenPuzzle,
  onOpenAchievements,
  onOpenOptions,
  onOpenRanking,
}: TopBattleBarProps) {
  const t = getTranslations(language);
  const isPl = language === 'pl';

  const hpPercent = Math.max(
    0,
    Math.min(100, (hud.fortressHp / Math.max(1, hud.fortressMaxHp)) * 100)
  );
  const xpPercent = Math.max(
    0,
    Math.min(100, (hud.xp / Math.max(1, hud.xpToNext)) * 100)
  );
  const hpBarColor =
    hpPercent > 60
      ? 'bg-emerald-400'
      : hpPercent > 30
      ? 'bg-amber-300'
      : 'bg-rose-500';

  const inBattle = hud.phase !== 'TITLE';
  const activeAlbum: PuzzleAlbumId = inBattle
    ? getAlbumForStage(hud.stage)
    : 'dory10x10';
  const displayedPuzzleCount =
    activeAlbum === 'doryFriends5x5' ? puzzle5x5Count : puzzleCount;
  const displayedPuzzleTotal =
    activeAlbum === 'doryFriends5x5'
      ? PUZZLE_5X5_TOTAL_PIECES
      : PUZZLE_TOTAL_PIECES;

  return (
    <header className="comic-bar-joy safe-top safe-x z-30 flex min-h-10 w-full shrink-0 items-center justify-between gap-1.5 sm:gap-2 overflow-hidden border-b-[3px] border-[#020617] px-2 sm:px-4 py-1">
      {/* Left: Brand (on Title), Chase Telemetry (Stages 7-9), Stage 10 Hybrid, or Combat HP/XP (Stages 1-6) */}
      {!inBattle ? (
        <div className="flex items-center gap-2 min-w-0">
          <span className="comic-title-ink font-display text-sm sm:text-base font-black italic tracking-tight text-[#fef08a] whitespace-nowrap shrink-0">
            {t.title}
          </span>
          <button
            type="button"
            onClick={onOpenProfile}
            className="hidden sm:inline-flex items-center gap-1 rounded-md border-2 border-[#020617] bg-[#fef08a] px-2 py-0.5 text-[11px] font-black text-slate-950 hover:bg-amber-300 cursor-pointer whitespace-nowrap"
          >
            <span>LVL {fishProfile.level}</span>
            {fishProfile.skillPoints > 0 && (
              <span className="rounded bg-[#4ade80] px-1 text-[10px] font-black text-slate-950">
                +{fishProfile.skillPoints}
              </span>
            )}
          </button>
          <span className="hidden md:inline-flex items-center gap-1 rounded-md border-2 border-[#020617] bg-[#fffdf0] px-2 py-0.5 text-[11px] font-black text-slate-950 whitespace-nowrap">
            {t.bestScore}:{' '}
            <strong className="font-mono-tabular text-amber-600">
              {bestScore.toLocaleString()}
            </strong>
          </span>
        </div>
      ) : hud.isChaseMode ? (
        <div className="flex items-center gap-1.5 sm:gap-2.5 min-w-0">
          {/* Hearts + Bubble Shield */}
          <div className="flex items-center gap-0.5 sm:gap-1 rounded-md border-2 border-[#020617] bg-[#fffdf0] px-1.5 py-0.5 shrink-0">
            {Array.from({ length: hud.chaseMaxHearts }).map((_, idx) => (
              <Heart
                key={idx}
                className={`h-3.5 w-3.5 shrink-0 ${
                  idx < hud.chaseHearts
                    ? 'fill-rose-500 text-rose-600'
                    : 'text-slate-300'
                }`}
              />
            ))}
            {hud.chaseHasShield && (
              <Shield className="ml-0.5 h-3.5 w-3.5 fill-cyan-400 text-sky-700 shrink-0" />
            )}
          </div>

          {/* Chase Progress Bar */}
          <div className="flex items-center gap-1.5 shrink-0">
            <span className="hidden md:inline rounded border-2 border-[#020617] bg-[#fef08a] px-1.5 py-0.2 text-[10px] font-black text-slate-950 whitespace-nowrap">
              {t.stage} {hud.stage}
            </span>
            <div className="h-2.5 w-14 sm:w-24 overflow-hidden rounded-full bg-slate-900 border-2 border-[#020617]">
              <div
                className="h-full bg-gradient-to-r from-cyan-300 via-yellow-300 to-rose-400 transition-all duration-100"
                style={{ width: `${Math.round(hud.chaseProgress * 100)}%` }}
              />
            </div>
            <span className="font-mono-tabular text-[11px] font-black text-[#fef08a] drop-shadow-[0_2px_4px_rgba(3,21,42,0.75)] whitespace-nowrap">
              {Math.round(hud.chaseProgress * 100)}%
            </span>
          </div>

          {/* Speedometer */}
          <span className="hidden lg:inline-flex items-center gap-1 rounded-md border-2 border-[#020617] bg-[#fffdf0] px-1.5 py-0.5 font-mono-tabular text-[11px] font-black text-slate-950 whitespace-nowrap">
            <Gauge className="h-3.5 w-3.5 text-sky-600 shrink-0" />
            {hud.chaseSpeedKmh} km/h
          </span>
        </div>
      ) : (
        <div className="flex items-center gap-1.5 sm:gap-2.5 min-w-0">
          {/* Compact Wall / Fish HP */}
          <div className="flex items-center gap-1 sm:gap-1.5 rounded-md border-2 border-[#020617] bg-[#fffdf0] px-1.5 py-0.5 shrink-0">
            <Shield className="h-3.5 w-3.5 text-emerald-600 sm:hidden shrink-0" />
            <span className="hidden sm:inline text-[10px] font-black uppercase text-slate-900 whitespace-nowrap">
              {hud.isHybridFinalMode || hud.isFreeRoamMode ? 'HP' : t.fortress}
            </span>
            <div className="h-2 w-10 sm:w-20 overflow-hidden rounded-full border border-[#020617] bg-slate-900">
              <div
                className={`h-full transition-all duration-150 ${hpBarColor}`}
                style={{ width: `${hpPercent}%` }}
              />
            </div>
            <span className="font-mono-tabular text-[11px] font-black text-slate-950 whitespace-nowrap">
              {hud.fortressHp}
            </span>
          </div>

          {/* Persistent Fish Profile Level & XP (Clickable -> Skill Tree!) */}
          <button
            type="button"
            onClick={onOpenProfile}
            title={t.profileLevelTitle}
            className="hidden sm:flex items-center gap-1.5 rounded-md border-2 border-[#020617] bg-[#fef08a] px-1.5 py-0.5 hover:bg-amber-300 cursor-pointer"
          >
            <span className="text-[10px] font-black text-slate-950 whitespace-nowrap">
              LVL {fishProfile.level}
            </span>
            <div className="h-2 w-12 overflow-hidden rounded-full border border-[#020617] bg-slate-900">
              <div
                className="h-full bg-gradient-to-r from-cyan-400 to-emerald-400 transition-all duration-150"
                style={{
                  width: `${
                    fishProfile.level >= FISH_PROFILE_MAX_LEVEL ? 100 : xpPercent
                  }%`,
                }}
              />
            </div>
            {fishProfile.skillPoints > 0 && (
              <span className="rounded bg-[#4ade80] px-1 text-[9px] font-black text-slate-950">
                +{fishProfile.skillPoints}
              </span>
            )}
          </button>

          {/* Free-Roam Zone Badge + 1-Min Boss Countdown OR Stage 10 Hybrid Progress OR Standard Stage & Wave */}
          {hud.isFreeRoamMode ? (
            <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
              <span className="inline-flex items-center gap-1 rounded-md border-2 border-[#020617] bg-[#6ee7b7] px-1.5 sm:px-2 py-0.5 text-[10px] sm:text-[11px] font-black text-slate-950 whitespace-nowrap">
                <Compass className="h-3 w-3 shrink-0" />
                <span className="max-w-[78px] sm:max-w-none truncate">
                  {t.freeRoamZones[hud.freeRoamZone]}
                </span>
              </span>
              {!hud.bossActive && hud.freeRoamBossCountdown > 0 && (
                <span className="inline-flex items-center gap-1 rounded-md border-2 border-[#020617] bg-fuchsia-200 px-1.5 py-0.5 font-mono-tabular text-[10px] font-black text-slate-950 whitespace-nowrap">
                  <Skull className="h-3 w-3 text-fuchsia-800 shrink-0" />
                  {Math.floor(hud.freeRoamBossCountdown / 60)}:
                  {(hud.freeRoamBossCountdown % 60).toString().padStart(2, '0')}
                </span>
              )}
              {hud.freeRoamEliteKills > 0 && (
                <span className="hidden md:inline-flex items-center gap-1 rounded-md border-2 border-[#020617] bg-orange-400 px-1.5 py-0.5 text-[10px] font-black text-slate-950 whitespace-nowrap">
                  <Skull className="h-3 w-3 shrink-0" />
                  ×{hud.freeRoamEliteKills}
                </span>
              )}
              {hud.elapsedSeconds >= 30 && (
                <span
                  title={
                    isPl
                      ? 'Co 30 s wrogów jest o 10% więcej i są o 5% mocniejsi'
                      : 'Every 30s enemies gain +10% count and +5% strength'
                  }
                  className="hidden sm:inline-flex items-center gap-1 rounded-md border-2 border-[#020617] bg-amber-300 px-1.5 py-0.5 font-mono-tabular text-[10px] font-black text-slate-950 whitespace-nowrap"
                >
                  <Flame className="h-3 w-3 text-rose-700 shrink-0" />
                  +{Math.round((Math.pow(1.1, Math.floor(hud.elapsedSeconds / 30)) - 1) * 100)}% / +{Math.round((Math.pow(1.05, Math.floor(hud.elapsedSeconds / 30)) - 1) * 100)}%
                </span>
              )}
            </div>
          ) : hud.isHybridFinalMode ? (
            <div className="flex items-center gap-1.5 shrink-0">
              <div className="hidden md:flex items-center gap-1 rounded-md border-2 border-[#020617] bg-[#fffdf0] px-1.5 py-0.5">
                <div className="h-2 w-14 overflow-hidden rounded-full border border-[#020617] bg-slate-900">
                  <div
                    className="h-full bg-gradient-to-r from-cyan-400 via-fuchsia-400 to-amber-300 transition-all duration-150"
                    style={{ width: `${Math.round(hud.chaseProgress * 100)}%` }}
                  />
                </div>
                <span className="font-mono-tabular text-[10px] font-black text-slate-950">
                  {Math.round(hud.chaseProgress * 100)}%
                </span>
              </div>
              {hud.wave >= 3 && !hud.bossActive && hud.sharksDefeated < hud.sharksTotal && (
                <span className="inline-flex items-center gap-1 rounded-md border-2 border-[#020617] bg-orange-400 px-1.5 py-0.5 text-[10px] font-black text-slate-950 whitespace-nowrap">
                  <Skull className="h-3 w-3 shrink-0" />
                  {isPl ? 'Rekiny' : 'Sharks'} {hud.sharksDefeated}/{hud.sharksTotal}
                </span>
              )}
            </div>
          ) : hud.isWinterEventMode ? (
            <div className="flex items-center gap-1 sm:gap-1.5 min-w-0 shrink-0">
              <span className="inline-flex items-center gap-1 rounded-md border-2 border-[#020617] bg-gradient-to-r from-sky-200 via-cyan-200 to-white px-1.5 sm:px-2 py-0.5 text-[10px] sm:text-[11px] font-black text-slate-950 whitespace-nowrap">
                <Snowflake className="h-3 w-3 text-sky-700 shrink-0" />
                {isPl ? `F${hud.wave}` : `W${hud.wave}`}
              </span>
              <span className="inline-flex items-center gap-1 rounded-md border-2 border-[#020617] bg-[#fffdf0] px-1.5 py-0.5 font-mono-tabular text-[10px] sm:text-[11px] font-black text-slate-950 whitespace-nowrap">
                {Math.floor(hud.elapsedSeconds / 60)}:
                {(hud.elapsedSeconds % 60).toString().padStart(2, '0')}
              </span>
              <span className="hidden sm:inline-flex items-center gap-0.5 rounded-md border-2 border-[#020617] bg-sky-100 px-1.5 py-0.5 font-mono-tabular text-[10px] font-black text-sky-900 whitespace-nowrap">
                ❄ +{hud.winterSnowflakesEarned}
              </span>
            </div>
          ) : hud.isEndlessMode ? (
            <div className="flex items-center gap-1 sm:gap-1.5 min-w-0 shrink-0">
              <span className="inline-flex items-center gap-1 rounded-md border-2 border-[#020617] bg-gradient-to-r from-rose-400 to-orange-300 px-1.5 sm:px-2 py-0.5 text-[10px] sm:text-[11px] font-black text-slate-950 whitespace-nowrap">
                <Flame className="h-3 w-3 shrink-0" />
                {isPl ? `F${hud.wave}` : `W${hud.wave}`}
              </span>
              <span className="inline-flex items-center gap-1 rounded-md border-2 border-[#020617] bg-[#fffdf0] px-1.5 py-0.5 font-mono-tabular text-[10px] sm:text-[11px] font-black text-slate-950 whitespace-nowrap">
                {Math.floor(hud.elapsedSeconds / 60)}:
                {(hud.elapsedSeconds % 60).toString().padStart(2, '0')}
              </span>
              <span className="hidden md:inline-flex items-center gap-1 rounded-md border-2 border-[#020617] bg-amber-200 px-1.5 py-0.5 font-mono-tabular text-[10px] font-black text-slate-950 whitespace-nowrap">
                <Skull className="h-3 w-3 shrink-0" />
                {hud.defeatedCount}
              </span>
            </div>
          ) : (
            <span className="inline-flex items-center rounded-md border-2 border-[#020617] bg-[#fffdf0] px-1.5 sm:px-2 py-0.5 text-[10px] sm:text-[11px] font-black text-slate-950 whitespace-nowrap shrink-0">
              <span className="sm:hidden">
                {hud.bossActive ? 'BOSS' : `E${hud.stage} · F${hud.wave}/${hud.totalWaves}`}
              </span>
              <span className="hidden sm:inline">
                {t.stage} {hud.stage} ·{' '}
                {hud.bossActive
                  ? t.finalBoss
                  : `${t.wave} ${hud.wave}/${hud.totalWaves}`}
              </span>
            </span>
          )}
        </div>
      )}

      {/* Center: Prominent Dedicated Real-Time Score Counter (never overlapped!) */}
      {inBattle && (
        <div className="flex items-center gap-1.5 sm:gap-2 min-w-0 shrink-0">
          <div className="flex items-baseline gap-1 sm:gap-1.5 rounded-xl border border-amber-200/80 bg-gradient-to-b from-[#fef9c3] to-[#fde047] px-2 sm:px-2.5 py-0.5 shadow-[0_4px_12px_rgba(3,21,42,0.35)]">
            <span className="hidden sm:inline text-[10px] font-black uppercase text-slate-800 whitespace-nowrap">
              {t.scoreLabel}
            </span>
            <span className="font-mono-tabular text-xs sm:text-base font-black text-slate-950 whitespace-nowrap">
              {hud.score.toLocaleString()}
            </span>
          </div>
          {hud.isWinterEventMode && (
            <span className="sm:hidden inline-flex items-center gap-0.5 rounded-md border-2 border-[#020617] bg-sky-100 px-1.5 py-0.5 font-mono-tabular text-[10px] font-black text-sky-900 whitespace-nowrap">
              ❄{hud.winterSnowflakesEarned}
            </span>
          )}
          {hud.isChaseMode && hud.chaseCombo >= 2 ? (
            <span className="hidden sm:inline-flex items-center gap-0.5 rounded-md border-2 border-[#020617] bg-orange-400 px-1.5 py-0.5 font-mono-tabular text-xs font-black text-slate-950 whitespace-nowrap">
              <Flame className="h-3.5 w-3.5 text-slate-950 shrink-0" />
              ×{hud.chaseCombo}
            </span>
          ) : null}
        </div>
      )}

      {/* Right: Clean, Uncluttered Controls (during combat, Base/Shop/Puzzle/Ranking live cleanly inside Pause Menu!) */}
      <div className="flex items-center gap-1 shrink-0">
        {inBattle && !hud.isChaseMode && (
          <button
            type="button"
            onClick={onToggleAutoFire}
            className={`hidden md:inline-flex h-7 items-center px-2 rounded-md text-[11px] font-black border-2 border-[#020617] whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              hud.autoFire
                ? 'bg-[#4ade80] text-slate-950 hover:bg-emerald-300'
                : 'bg-[#fffdf0] text-slate-900 hover:bg-amber-100'
            }`}
          >
            {t.autoFire}: {hud.autoFire ? t.on : t.off}
          </button>
        )}

        {/* Title-only quick shortcuts (never cluttering active battle HUD!) */}
        {!inBattle && (
          <>
            <button
              type="button"
              onClick={onOpenBase}
              aria-label={isPl ? 'Baza Rafy' : 'Reef Base'}
              title={isPl ? 'Baza Rafy · Tawerna i Budynki' : 'Reef Base Hub'}
              className="flex h-7 items-center gap-1 rounded-md bg-gradient-to-r from-[#6ee7b7] to-[#38bdf8] px-1.5 sm:px-2 text-[11px] font-black text-slate-950 border-2 border-[#020617] hover:brightness-105 transition-all cursor-pointer shrink-0 whitespace-nowrap"
            >
              <Hammer className="h-3.5 w-3.5 shrink-0" />
              <span className="hidden md:inline">
                {isPl ? `Baza P${base.baseLevel}` : `Base L${base.baseLevel}`}
              </span>
              <span className="inline-flex items-center gap-0.5 font-mono-tabular text-[10px]">
                <ShellIcon className="h-3 w-3 text-[7px]" />
                {base.shells}
              </span>
            </button>

            <button
              type="button"
              onClick={onOpenShop}
              aria-label={t.shopTitle}
              title={t.shopTitle}
              className="flex h-7 items-center gap-1 rounded-md bg-gradient-to-r from-[#fef08a] to-[#fb923c] px-1.5 sm:px-2 text-[11px] font-black text-slate-950 border-2 border-[#020617] hover:brightness-105 transition-all cursor-pointer shrink-0 whitespace-nowrap"
            >
              <ShoppingBag className="h-3.5 w-3.5 shrink-0" />
              <span className="inline-flex items-center gap-0.5 font-mono-tabular text-[10px]">
                <SilverCoinIcon className="h-3 w-3 text-[7px]" />
                {shop.silverCoins}
              </span>
              <span className="hidden sm:inline-flex items-center gap-0.5 font-mono-tabular text-[10px]">
                <GoldCoinIcon className="h-3 w-3 text-[7px]" />
                {shop.goldCoins}
              </span>
            </button>

            <button
              type="button"
              onClick={onOpenAchievements}
              aria-label={t.achievementsTitle}
              title={t.achievementsTitle}
              className={`hidden md:flex h-7 items-center gap-1 rounded-md px-1.5 sm:px-2 text-[11px] font-black border-2 border-[#020617] transition-colors cursor-pointer shrink-0 whitespace-nowrap ${
                hasUnseenAchievement
                  ? 'bg-[#4ade80] text-slate-950 hover:bg-emerald-300'
                  : 'bg-[#fffdf0] text-slate-950 hover:bg-emerald-100'
              }`}
            >
              <Award className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
              <span className="font-mono-tabular">
                {achievementCount}/{ACHIEVEMENTS_TOTAL}
              </span>
            </button>

            <button
              type="button"
              onClick={() => onOpenPuzzle(activeAlbum)}
              aria-label={t.puzzleBtn}
              title={t.puzzleTitle}
              className="hidden sm:flex h-7 items-center gap-1 rounded-md bg-[#fffdf0] px-1.5 sm:px-2 text-[11px] font-black text-slate-950 border-2 border-[#020617] hover:bg-sky-100 transition-colors cursor-pointer shrink-0 whitespace-nowrap"
            >
              <Puzzle className="h-3.5 w-3.5 text-sky-600 shrink-0" />
              <span className="font-mono-tabular">
                {displayedPuzzleCount}/{displayedPuzzleTotal}
              </span>
            </button>

            <button
              type="button"
              onClick={onOpenRanking}
              aria-label={t.ranking}
              title={t.ranking}
              className="hidden sm:flex h-7 items-center gap-1 rounded-md bg-[#fde047] px-1.5 sm:px-2 text-[11px] font-black text-slate-950 border-2 border-[#020617] hover:bg-amber-300 transition-colors cursor-pointer shrink-0 whitespace-nowrap"
            >
              <Trophy className="h-3.5 w-3.5 shrink-0" />
              <span className="hidden md:inline">{t.ranking}</span>
            </button>
          </>
        )}

        <button
          type="button"
          onClick={onToggleMute}
          aria-label={t.muteAll}
          className="flex h-7 w-7 items-center justify-center rounded-md bg-[#fffdf0] text-slate-950 border-2 border-[#020617] hover:bg-amber-100 transition-colors cursor-pointer shrink-0"
        >
          {muted ? (
            <VolumeX className="h-3.5 w-3.5 text-rose-600" />
          ) : (
            <Volume2 className="h-3.5 w-3.5" />
          )}
        </button>

        {!inBattle && (
          <button
            type="button"
            onClick={onOpenOptions}
            aria-label={t.options}
            title={t.options}
            className="flex h-7 w-7 items-center justify-center rounded-md bg-[#fffdf0] text-slate-950 border-2 border-[#020617] hover:bg-amber-100 transition-colors cursor-pointer shrink-0"
          >
            <Settings className="h-3.5 w-3.5" />
          </button>
        )}

        {inBattle && hud.phase !== 'INTRO' && (
          <button
            type="button"
            onClick={onTogglePause}
            aria-label={hud.phase === 'PAUSED' ? t.resume : t.paused}
            className="flex h-7 items-center justify-center gap-1 rounded-md bg-[#fde047] px-2 text-[11px] font-black text-slate-950 border-2 border-[#020617] hover:bg-amber-300 transition-colors cursor-pointer shrink-0 whitespace-nowrap"
          >
            {hud.phase === 'PAUSED' ? (
              <Play className="h-3.5 w-3.5 fill-slate-950" />
            ) : (
              <Pause className="h-3.5 w-3.5" />
            )}
            <span className="hidden sm:inline">
              {hud.phase === 'PAUSED' ? t.resume : t.paused}
            </span>
          </button>
        )}
      </div>
    </header>
  );
}

interface BottomPowersBarProps {
  hud: HudSnapshot;
  language: Language;
  onTurboHoldChange?: (held: boolean) => void;
  onExitFreeRoam?: () => void;
}

/**
 * Cheerful ultra-slim 1-row footer bar rendered STRICTLY BELOW the battle canvas in App.tsx.
 * Guarantees active upgrades, Turbo gauge, and cooldown bars NEVER cover the player's fish!
 */
export function BottomPowersBar({
  hud,
  language,
  onTurboHoldChange,
  onExitFreeRoam,
}: BottomPowersBarProps) {
  const t = getTranslations(language);
  const isPl = language === 'pl';

  if (hud.isChaseMode) {
    const turboPct = Math.round(hud.chaseTurboEnergy * 100);
    const hasFuel = turboPct >= 8 || hud.chaseTurboActive;
    return (
      <footer className="comic-bar-joy safe-bottom safe-x z-30 flex min-h-10 w-full shrink-0 items-center justify-center border-t-[3px] border-[#020617] px-2 sm:px-4 py-1">
        <div className="flex w-full max-w-4xl items-center justify-between sm:justify-center gap-2 sm:gap-4 text-[11px] text-slate-950">
          {/* Interactive Hold-to-Turbo Trigger + Live Fuel Bar */}
          <button
            type="button"
            onPointerDown={() => onTurboHoldChange?.(true)}
            onPointerUp={() => onTurboHoldChange?.(false)}
            onPointerLeave={() => onTurboHoldChange?.(false)}
            onPointerCancel={() => onTurboHoldChange?.(false)}
            className={`inline-flex h-7 items-center gap-1.5 rounded-md border-2 border-[#020617] px-2.5 font-black transition-colors shrink-0 whitespace-nowrap select-none touch-none ${
              hud.chaseTurboActive
                ? 'bg-gradient-to-r from-[#fde047] via-[#fb923c] to-[#f43f5e] text-slate-950 cursor-pointer'
                : hasFuel
                ? 'bg-[#fde047] text-slate-950 hover:bg-amber-300 cursor-pointer'
                : 'bg-slate-200 text-slate-500 cursor-default'
            }`}
          >
            <Zap className="h-3.5 w-3.5 shrink-0 fill-current" />
            <span>
              {hud.chaseTurboActive ? t.chaseTurboActiveLabel : t.chaseTurboBtn}
            </span>
            <span className="h-2 w-12 overflow-hidden rounded-full border border-[#020617] bg-slate-900">
              <span
                className={`block h-full transition-all duration-75 ${
                  hud.chaseTurboActive
                    ? 'bg-white'
                    : hasFuel
                    ? 'bg-gradient-to-r from-amber-300 to-orange-500'
                    : 'bg-slate-500'
                }`}
                style={{ width: `${turboPct}%` }}
              />
            </span>
          </button>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <span className="inline-flex items-center gap-1 rounded-md border-2 border-[#020617] bg-[#fffdf0] px-2 py-0.5 font-mono-tabular font-black text-amber-600 whitespace-nowrap">
              <Sparkles className="h-3 w-3 shrink-0" />
              {hud.chaseRings}
            </span>

            <span className="inline-flex items-center gap-1 rounded-md border-2 border-[#020617] bg-[#fef08a] px-2 py-0.5 font-mono-tabular font-black text-orange-700 whitespace-nowrap">
              <Flame className="h-3 w-3 shrink-0" />
              ×{Math.max(1, hud.chaseCombo)}
            </span>
          </div>

          <span className="hidden lg:inline truncate rounded-md border-2 border-[#020617] bg-[#fffdf0] px-2 py-0.5 text-[10px] font-bold text-slate-900">
            {t.chaseControlsHint}
          </span>
        </div>
      </footer>
    );
  }

  const hasPowers =
    hud.isHybridFinalMode ||
    hud.isFreeRoamMode ||
    hud.activeBoosts.length > 0 ||
    hud.droneCount > 0 ||
    hud.powers.repair > 0 ||
    hud.powers.shell > 0 ||
    hud.powers.whirlpool > 0 ||
    hud.bonusStreams > 0 ||
    hud.rapidFireRank > 0;

  const hybridTurboPct = Math.round(hud.chaseTurboEnergy * 100);
  const hybridHasFuel = hybridTurboPct >= 8 || hud.chaseTurboActive;

  return (
    <footer className="comic-bar-joy safe-bottom safe-x z-30 flex min-h-10 w-full shrink-0 items-center justify-center border-t-[3px] border-[#020617] px-2 sm:px-4 py-1">
      <div className="flex w-full max-w-4xl items-center justify-center gap-1.5 sm:gap-2.5 overflow-x-auto text-[11px] text-slate-950 [scrollbar-width:none]">
        {!hasPowers ? (
          <span className="truncate rounded-md border-2 border-[#020617] bg-[#fffdf0] px-2.5 py-0.5 text-center text-[11px] font-black text-slate-900">
            {hud.isWinterEventMode
              ? isPl
                ? '❄️ Ślizgaj się po lodzie, broń bazy i zbieraj Śnieżynki do Sklepu Świątecznego!'
                : '❄️ Slide across the ice, defend your base & earn Snowflakes for the Holiday Shop!'
              : !hud.autoFire && hud.defeatedCount === 0
              ? t.manualFireHint
              : t.noPowersHint}
          </span>
        ) : (
          <>
            {(hud.isHybridFinalMode || hud.isFreeRoamMode) && (
              <button
                type="button"
                onPointerDown={() => onTurboHoldChange?.(true)}
                onPointerUp={() => onTurboHoldChange?.(false)}
                onPointerLeave={() => onTurboHoldChange?.(false)}
                onPointerCancel={() => onTurboHoldChange?.(false)}
                className={`inline-flex h-7 items-center gap-1 rounded-md border-2 border-[#020617] px-2 font-black transition-colors shrink-0 whitespace-nowrap select-none touch-none ${
                  hud.chaseTurboActive
                    ? 'bg-gradient-to-r from-[#fde047] via-[#fb923c] to-[#f43f5e] text-slate-950 cursor-pointer'
                    : hybridHasFuel
                    ? 'bg-[#fde047] text-slate-950 hover:bg-amber-300 cursor-pointer'
                    : 'bg-slate-200 text-slate-500 cursor-default'
                }`}
              >
                <Zap className="h-3 w-3 shrink-0 fill-current" />
                <span>TURBO</span>
                <span className="h-1.5 w-9 overflow-hidden rounded-full border border-[#020617] bg-slate-900">
                  <span
                    className={`block h-full transition-all duration-75 ${
                      hud.chaseTurboActive
                        ? 'bg-white'
                        : hybridHasFuel
                        ? 'bg-gradient-to-r from-cyan-300 to-amber-400'
                        : 'bg-slate-500'
                    }`}
                    style={{ width: `${hybridTurboPct}%` }}
                  />
                </span>
              </button>
            )}
            {hud.isFreeRoamMode && onExitFreeRoam && (
              <button
                type="button"
                onClick={onExitFreeRoam}
                title={
                  isPl
                    ? 'Opuść Strefę Swobodną i zabierz wszystkie łupy do Sanktuarium'
                    : 'Leave Free-Roam safely and bank all loot to Sanctuary'
                }
                className="inline-flex h-7 items-center gap-1 rounded-md border-2 border-[#020617] bg-gradient-to-r from-[#34d399] to-[#fde047] px-2.5 text-[11px] font-black text-slate-950 hover:brightness-105 transition-all cursor-pointer shrink-0 whitespace-nowrap"
              >
                <DoorOpen className="h-3.5 w-3.5 shrink-0" />
                <span>
                  {hud.freeRoamExitProgress > 0.02
                    ? `${isPl ? 'Powrót' : 'Exiting'} ${Math.round(
                        hud.freeRoamExitProgress * 100
                      )}%`
                    : isPl
                    ? 'Wyjdź ze strefy'
                    : 'Leave Zone'}
                </span>
              </button>
            )}
            {hud.isFreeRoamMode && (
              <span className="hidden lg:inline truncate rounded-md border-2 border-[#020617] bg-[#fffdf0] px-2 py-0.5 text-[10px] font-bold text-slate-900">
                {t.freeRoamControlsHint}
              </span>
            )}
            {hud.activeBoosts.map((boostKey) => {
              const id = boostKey as StageBoostId;
              const copy = t.stageBoosts[id];
              if (!copy) return null;
              return (
                <span
                  key={id}
                  title={copy.desc}
                  className="inline-flex items-center gap-1 rounded-md border-2 border-[#020617] bg-gradient-to-r from-[#fb923c] to-[#fde047] px-1.5 py-0.5 font-black text-slate-950 whitespace-nowrap shrink-0"
                >
                  <Sparkles className="h-3 w-3 shrink-0" />
                  <span>{copy.shortLabel}</span>
                </span>
              );
            })}

            {hud.droneCount > 0 && (
              <span
                title={t.permanentUpgrades.droneFish.title}
                className="inline-flex items-center gap-1 rounded-md border-2 border-[#020617] bg-[#fde047] px-2 py-0.5 font-black text-slate-950 whitespace-nowrap shrink-0"
              >
                <Fish className="h-3 w-3 shrink-0" />
                <span>{t.droneHudLabel}</span>
                <span className="font-mono-tabular">×{hud.droneCount}</span>
              </span>
            )}

            {hud.rapidFireRank > 0 && (
              <span
                title={t.rapidStream}
                className="inline-flex items-center gap-1 rounded-md border-2 border-[#020617] bg-[#fffdf0] px-2 py-0.5 font-black text-slate-950 whitespace-nowrap shrink-0"
              >
                <Zap className="h-3 w-3 text-sky-600 shrink-0" />
                <span className="hidden sm:inline">{t.rapidStream}</span>
                <span className="sm:hidden">{isPl ? 'Ogień' : 'Rate'}</span>
                <span className="font-mono-tabular text-sky-700">
                  +{hud.rapidFireRank}
                </span>
              </span>
            )}

            {hud.bonusStreams > 0 && (
              <span
                title={t.multiStream}
                className="inline-flex items-center gap-1 rounded-md border-2 border-[#020617] bg-[#fffdf0] px-2 py-0.5 font-black text-slate-950 whitespace-nowrap shrink-0"
              >
                <Sparkles className="h-3 w-3 text-blue-600 shrink-0" />
                <span className="hidden sm:inline">{t.multiStream}</span>
                <span className="sm:hidden">{isPl ? 'Strumień' : 'Streams'}</span>
                <span className="font-mono-tabular text-blue-700">
                  +{hud.bonusStreams}
                </span>
              </span>
            )}

            {hud.powers.repair > 0 && (
              <span
                title={t.coralMend}
                className="inline-flex items-center gap-1 rounded-md border-2 border-[#020617] bg-[#a7f3d0] px-2 py-0.5 font-black text-slate-950 whitespace-nowrap shrink-0"
              >
                <ShieldPlus className="h-3 w-3 text-emerald-800 shrink-0" />
                <span className="hidden sm:inline">{t.coralMend}</span>
                <span className="sm:hidden">{isPl ? 'Mur' : 'Mend'}</span>
                <span className="font-mono-tabular">
                  {t.level} {hud.powers.repair}
                </span>
              </span>
            )}

            {hud.powers.shell > 0 && (
              <div
                title={t.spinningShell}
                className="inline-flex items-center gap-1 rounded-md border-2 border-[#020617] bg-[#fef08a] px-2 py-0.5 shrink-0"
              >
                <Disc className="h-3 w-3 text-amber-700 shrink-0" />
                <span className="font-black text-slate-950 whitespace-nowrap">
                  <span className="hidden sm:inline">{t.spinningShell} </span>
                  <span className="sm:hidden">{isPl ? 'Muszla ' : 'Shell '}</span>
                  <span className="font-mono-tabular">{hud.powers.shell}</span>
                </span>
                <div className="h-2 w-7 sm:w-10 overflow-hidden rounded-full border border-[#020617] bg-slate-900">
                  <div
                    className="h-full bg-amber-400 transition-all duration-75"
                    style={{
                      width: `${Math.round(hud.shellCooldownRatio * 100)}%`,
                    }}
                  />
                </div>
              </div>
            )}

            {hud.powers.whirlpool > 0 && (
              <div
                title={t.whirlpool}
                className="inline-flex items-center gap-1 rounded-md border-2 border-[#020617] bg-[#99f6e4] px-2 py-0.5 shrink-0"
              >
                <Orbit className="h-3 w-3 text-teal-800 shrink-0" />
                <span className="font-black text-slate-950 whitespace-nowrap">
                  <span className="hidden sm:inline">{t.whirlpool} </span>
                  <span className="sm:hidden">{isPl ? 'Wir ' : 'Vortex '}</span>
                  <span className="font-mono-tabular">
                    {hud.powers.whirlpool}
                  </span>
                </span>
                <div className="h-2 w-7 sm:w-10 overflow-hidden rounded-full border border-[#020617] bg-slate-900">
                  <div
                    className="h-full bg-teal-400 transition-all duration-75"
                    style={{
                      width: `${Math.round(hud.whirlpoolCooldownRatio * 100)}%`,
                    }}
                  />
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </footer>
  );
}

interface BattleOverlaysProps {
  hud: HudSnapshot;
  language: Language;
  onSkipIntro: () => void;
  onOpenChest: () => void;
}

/**
 * Bright, joyful Pop-Art Comic overlays inside the battle viewport container.
 * Uses crisp solid luminous typography + SVG comic starbursts (never muddy bg-clip-text!)
 * so callouts like RAMPAGE!, MONSTER KILL!, GODLIKE!, and wave banners pop off the screen!
 * Bottom space over the fish & fortress stays 100% clear at all times.
 */
export function BattleOverlays({
  hud,
  language,
  onSkipIntro,
  onOpenChest,
}: BattleOverlaysProps) {
  const t = getTranslations(language);

  const bossPercent = Math.max(
    0,
    Math.min(100, (hud.bossHp / Math.max(1, hud.bossMaxHp)) * 100)
  );

  // Bright, joyful pop-art starburst palette per multikill tier (zero dark muddy tones!)
  const multikillStyle =
    hud.multikillNotice && hud.multikillNotice.tier >= 5
      ? {
          burstFill: '#f472b6', // hot comic pink
          innerFill: '#fef08a', // sunny yellow core
          textClass: 'text-[#ffffff]',
          comboBg: 'bg-[#fde047]/85',
        }
      : hud.multikillNotice && hud.multikillNotice.tier >= 3
      ? {
          burstFill: '#fb923c', // bright comic orange
          innerFill: '#fef08a', // sunny yellow core
          textClass: 'text-[#ffffff]',
          comboBg: 'bg-[#fffdf0]/85',
        }
      : {
          burstFill: '#38bdf8', // bright sky cyan
          innerFill: '#fde047', // sunny yellow core
          textClass: 'text-[#ffffff]',
          comboBg: 'bg-[#fde047]/85',
        };

  const upgradeBadgeBg =
    hud.upgradeNotice?.accent === 'emerald'
      ? 'bg-[#4ade80]/85'
      : hud.upgradeNotice?.accent === 'amber'
      ? 'bg-[#fde047]/85'
      : 'bg-[#38bdf8]/85';

  if (hud.phase === 'INTRO') {
    return (
      <div className="pointer-events-none absolute inset-0 z-20 flex flex-col justify-between p-3 sm:p-4">
        <div className="flex justify-end">
          <button
            type="button"
            onClick={onSkipIntro}
            className="comic-btn pointer-events-auto inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#fde047] px-3.5 text-xs font-black text-slate-950 hover:bg-amber-300 cursor-pointer whitespace-nowrap"
          >
            <FastForward className="h-3.5 w-3.5" />
            {t.skipIntro}
          </button>
        </div>

        {hud.introCaption && (
          <div className="comic-speech mx-auto max-w-lg rounded-2xl px-5 py-2.5 text-center">
            <p className="font-display text-sm sm:text-base font-black text-slate-950">
              {hud.introCaption}
            </p>
          </div>
        )}
      </div>
    );
  }

  if (hud.phase === 'CHEST') {
    return (
      <div className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-between p-3 sm:p-5">
        <div className="comic-caption -rotate-1 rounded-lg bg-[#fde047] px-4 py-1 font-display text-xs sm:text-sm font-black tracking-wide text-slate-950 uppercase">
          {t.chestReadyTitle}
        </div>

        <div className="mb-3 flex flex-col items-center gap-2.5">
          {hud.chestPhase === 'READY' ? (
            <>
              <button
                type="button"
                onClick={onOpenChest}
                className="comic-panel animate-comic-burst pointer-events-auto inline-flex h-12 sm:h-14 items-center gap-2.5 rounded-2xl bg-gradient-to-r from-[#fef08a] via-[#fde047] to-[#fb923c] px-6 sm:px-8 font-display text-base sm:text-lg font-black tracking-wide text-slate-950 hover:brightness-105 active:translate-y-0.5 cursor-pointer whitespace-nowrap"
              >
                <Gift className="h-5 w-5 shrink-0" />
                {t.chestOpenBtn}
              </button>
              <div className="comic-speech rounded-xl px-3.5 py-1.5 text-center">
                <p className="text-[11px] sm:text-xs font-black text-slate-900">
                  {t.chestOddsHint}
                </p>
              </div>
            </>
          ) : (
            <div className="comic-speech max-w-lg rounded-2xl px-5 py-2.5 text-center">
              <p className="font-display text-sm sm:text-base font-black text-slate-950">
                {hud.chestPhase === 'OPENING' || hud.chestPhase === 'OPENED'
                  ? t.chestOpeningCaption
                  : t.chestSwimmingCaption}
              </p>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex flex-col items-center gap-1 p-1.5 sm:p-2">
      {hud.bossActive && (
        <div className="w-full max-w-[250px] sm:max-w-xs rounded-2xl border border-sky-200/40 bg-slate-950/65 backdrop-blur-md px-3 py-1.5 shadow-[0_10px_24px_rgba(2,12,28,0.45)]">
          <div className="flex items-baseline justify-between gap-2 text-[10px]">
            <span className="font-display font-bold tracking-wide text-rose-300 uppercase truncate">
              {hud.isFreeRoamMode && hud.freeRoamBossName
                ? hud.freeRoamBossName
                : t.stages[hud.stage].bossName}
              {hud.bossEnraged ? ` · ${t.enraged}!` : ''}
            </span>
            <span className="font-mono-tabular font-bold text-sky-50 shrink-0">
              {hud.bossHp.toLocaleString()} / {hud.bossMaxHp.toLocaleString()}
            </span>
          </div>
          <div className="mt-1 h-2.5 w-full overflow-hidden rounded-full border border-white/20 bg-slate-900/90">
            <div
              className={`h-full transition-all duration-100 ${
                hud.bossEnraged
                  ? 'bg-gradient-to-r from-rose-500 via-orange-400 to-yellow-300'
                  : 'bg-gradient-to-r from-fuchsia-500 via-rose-500 to-amber-300'
              }`}
              style={{ width: `${bossPercent}%` }}
            />
          </div>
        </div>
      )}

      {hud.waveBanner && (
        <div className="animate-comic-pop rounded-full border border-amber-200/75 bg-gradient-to-r from-sky-950/80 via-cyan-900/80 to-sky-950/80 backdrop-blur-md px-4 py-1 shadow-[0_8px_20px_rgba(2,16,36,0.45)]">
          <p className="font-display text-[11px] sm:text-xs font-bold tracking-wider text-amber-200 uppercase">
            {hud.waveBanner}
          </p>
        </div>
      )}

      {/* Compact, Semi-Transparent In-Game Upgrade Notice (never shown in Lodowa Jazda) */}
      {!hud.isWinterEventMode && hud.upgradeNotice && (
        <div
          key={hud.upgradeNotice.id}
          className="animate-comic-pop flex max-w-[240px] sm:max-w-[280px] items-center gap-2 rounded-2xl border border-white/40 bg-white/80 backdrop-blur-md px-3 py-1.5 text-left shadow-[0_10px_24px_rgba(3,21,42,0.35)] opacity-90"
        >
          <span
            className={`shrink-0 rounded-lg px-1.5 py-0.5 text-[8px] sm:text-[9px] font-black uppercase tracking-wide text-slate-950 ${upgradeBadgeBg}`}
          >
            {t.upgradeAddedTag}
          </span>
          <div className="min-w-0 leading-tight">
            <p className="font-display text-[11px] sm:text-xs font-bold text-slate-950 truncate">
              + {hud.upgradeNotice.title}
            </p>
            <p className="text-[9px] sm:text-[10px] font-semibold text-slate-700 truncate">
              {hud.upgradeNotice.subtitle}
            </p>
          </div>
        </div>
      )}

      {/* Compact, Translucent Pixar 2026 Luminous Callout (RAMPAGE! / DOUBLE KILL! / GODLIKE!) */}
      {hud.multikillNotice && (
        <div
          key={hud.multikillNotice.id}
          className="animate-comic-burst relative mt-0.5 flex flex-col items-center justify-center rounded-2xl border border-amber-200/60 bg-gradient-to-b from-sky-950/70 to-indigo-950/75 backdrop-blur-md px-5 py-1.5 sm:px-7 sm:py-2 shadow-[0_12px_28px_rgba(2,16,36,0.5),0_0_24px_rgba(253,224,71,0.28)]"
        >
          <p
            className={`comic-callout-text relative z-10 font-display text-sm sm:text-lg font-extrabold tracking-wide uppercase whitespace-nowrap ${multikillStyle.textClass}`}
          >
            {hud.multikillNotice.label}
          </p>

          {hud.multikillNotice.count >= 2 && (
            <span
              className={`relative z-10 mt-0.5 rounded-full px-2 py-0.5 font-mono-tabular text-[9px] sm:text-[10px] font-black text-slate-950 ${multikillStyle.comboBg}`}
            >
              ×{hud.multikillNotice.count} COMBO!
            </span>
          )}
        </div>
      )}
    </div>
  );
}

interface FreeRoamControlsProps {
  language: Language;
  turboEnergy: number;
  turboActive: boolean;
  onMoveChange: (dx: number, dy: number) => void;
  onFireHoldChange: (held: boolean) => void;
  onTurboHoldChange: (held: boolean) => void;
}

/**
 * Multi-touch translucent Virtual Joystick (bottom-left) + Fire & Turbo buttons (bottom-right)
 * for smooth 360° Free-Roam exploration on touchscreens and desktop alike.
 */
export function FreeRoamControls({
  language,
  turboEnergy,
  turboActive,
  onMoveChange,
  onFireHoldChange,
  onTurboHoldChange,
}: FreeRoamControlsProps) {
  const isPl = language === 'pl';
  const baseRef = useRef<HTMLDivElement | null>(null);
  const stickPointerIdRef = useRef<number | null>(null);
  const firePointerIdRef = useRef<number | null>(null);
  const turboPointerIdRef = useRef<number | null>(null);

  const [knobOffset, setKnobOffset] = useState({ x: 0, y: 0 });
  const [stickActive, setStickActive] = useState(false);
  const [fireHeld, setFireHeld] = useState(false);

  const callbacksRef = useRef({ onMoveChange, onFireHoldChange, onTurboHoldChange });
  callbacksRef.current = { onMoveChange, onFireHoldChange, onTurboHoldChange };

  useEffect(() => {
    return () => {
      callbacksRef.current.onMoveChange(0, 0);
      callbacksRef.current.onFireHoldChange(false);
      callbacksRef.current.onTurboHoldChange(false);
    };
  }, []);

  const MAX_RADIUS = 38;

  const updateStickFromClient = (clientX: number, clientY: number) => {
    const el = baseRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const rawX = clientX - cx;
    const rawY = clientY - cy;
    const dist = Math.hypot(rawX, rawY);
    const clamped = Math.min(MAX_RADIUS, dist);
    const angle = Math.atan2(rawY, rawX);
    const ox = dist > 1 ? Math.cos(angle) * clamped : 0;
    const oy = dist > 1 ? Math.sin(angle) * clamped : 0;
    setKnobOffset({ x: ox, y: oy });
    onMoveChange(ox / MAX_RADIUS, oy / MAX_RADIUS);
  };

  const resetStick = () => {
    stickPointerIdRef.current = null;
    setStickActive(false);
    setKnobOffset({ x: 0, y: 0 });
    onMoveChange(0, 0);
  };

  const turboPct = Math.round(Math.max(0, Math.min(1, turboEnergy)) * 100);

  return (
    <div className="pointer-events-none absolute inset-0 z-20 select-none">
      {/* Bottom-Left: Translucent Analog Virtual Joystick */}
      <div
        ref={baseRef}
        onPointerDown={(e) => {
          e.stopPropagation();
          if (stickPointerIdRef.current !== null) return;
          stickPointerIdRef.current = e.pointerId;
          e.currentTarget.setPointerCapture(e.pointerId);
          setStickActive(true);
          updateStickFromClient(e.clientX, e.clientY);
        }}
        onPointerMove={(e) => {
          e.stopPropagation();
          if (stickPointerIdRef.current !== e.pointerId) return;
          updateStickFromClient(e.clientX, e.clientY);
        }}
        onPointerUp={(e) => {
          e.stopPropagation();
          if (stickPointerIdRef.current !== e.pointerId) return;
          resetStick();
        }}
        onPointerCancel={(e) => {
          e.stopPropagation();
          if (stickPointerIdRef.current !== e.pointerId) return;
          resetStick();
        }}
        className={`pointer-events-auto absolute bottom-4 left-4 flex h-28 w-28 sm:h-32 sm:w-32 items-center justify-center rounded-full border-2 touch-none transition-colors ${
          stickActive
            ? 'border-[#fde047]/90 bg-[#02192b]/55'
            : 'border-cyan-300/60 bg-[#02192b]/40'
        } backdrop-blur-[2px] shadow-[0_3px_0_rgba(2,6,23,0.45)]`}
        aria-label="Joystick"
      >
        {/* Subtle cardinal direction markers */}
        <span className="pointer-events-none absolute top-2 h-1.5 w-1.5 rounded-full bg-cyan-200/55" />
        <span className="pointer-events-none absolute bottom-2 h-1.5 w-1.5 rounded-full bg-cyan-200/55" />
        <span className="pointer-events-none absolute left-2 h-1.5 w-1.5 rounded-full bg-cyan-200/55" />
        <span className="pointer-events-none absolute right-2 h-1.5 w-1.5 rounded-full bg-cyan-200/55" />

        {/* Draggable Joystick Knob */}
        <div
          className={`pointer-events-none flex h-12 w-12 items-center justify-center rounded-full border-2 border-[#020617]/90 shadow-[0_2px_0_rgba(2,6,23,0.55)] ${
            stickActive
              ? 'bg-gradient-to-br from-[#fef08a] to-[#38bdf8]'
              : 'bg-gradient-to-br from-cyan-300/85 to-sky-500/85'
          }`}
          style={{
            transform: `translate3d(${knobOffset.x}px, ${knobOffset.y}px, 0)`,
          }}
        >
          <Compass className="h-5 w-5 text-slate-950/85" />
        </div>
      </div>

      {/* Bottom-Right: Tactile Fire Button + Compact Turbo Button */}
      <div className="pointer-events-none absolute bottom-4 right-4 flex items-end gap-2.5 sm:gap-3">
        {/* Compact TURBO Button */}
        <button
          type="button"
          onPointerDown={(e) => {
            e.stopPropagation();
            turboPointerIdRef.current = e.pointerId;
            e.currentTarget.setPointerCapture(e.pointerId);
            onTurboHoldChange(true);
          }}
          onPointerUp={(e) => {
            e.stopPropagation();
            if (turboPointerIdRef.current !== e.pointerId) return;
            turboPointerIdRef.current = null;
            onTurboHoldChange(false);
          }}
          onPointerCancel={(e) => {
            e.stopPropagation();
            if (turboPointerIdRef.current !== e.pointerId) return;
            turboPointerIdRef.current = null;
            onTurboHoldChange(false);
          }}
          className={`pointer-events-auto mb-1 flex h-14 w-14 flex-col items-center justify-center rounded-full border-2 border-[#020617]/85 touch-none shadow-[0_3px_0_rgba(2,6,23,0.5)] transition-transform active:scale-95 cursor-pointer ${
            turboActive
              ? 'bg-gradient-to-br from-[#fde047] via-[#fb923c] to-[#f43f5e] text-slate-950'
              : 'bg-[#fde047]/75 text-slate-950 hover:bg-[#fde047]/90'
          }`}
          aria-label="TURBO"
        >
          <Zap className="h-5 w-5 fill-slate-950 shrink-0" />
          <span className="font-mono-tabular text-[9px] font-black leading-none mt-0.5">
            {turboPct}%
          </span>
        </button>

        {/* Primary FIRE / STRZAŁ Button */}
        <button
          type="button"
          onPointerDown={(e) => {
            e.stopPropagation();
            firePointerIdRef.current = e.pointerId;
            e.currentTarget.setPointerCapture(e.pointerId);
            setFireHeld(true);
            onFireHoldChange(true);
          }}
          onPointerUp={(e) => {
            e.stopPropagation();
            if (firePointerIdRef.current !== e.pointerId) return;
            firePointerIdRef.current = null;
            setFireHeld(false);
            onFireHoldChange(false);
          }}
          onPointerCancel={(e) => {
            e.stopPropagation();
            if (firePointerIdRef.current !== e.pointerId) return;
            firePointerIdRef.current = null;
            setFireHeld(false);
            onFireHoldChange(false);
          }}
          className={`pointer-events-auto flex h-20 w-20 sm:h-22 sm:w-22 flex-col items-center justify-center rounded-full border-[3px] border-[#020617]/90 touch-none shadow-[0_4px_0_rgba(2,6,23,0.55)] transition-transform cursor-pointer ${
            fireHeld
              ? 'scale-95 bg-gradient-to-br from-[#f43f5e] via-[#fb923c] to-[#fde047] text-slate-950'
              : 'bg-gradient-to-br from-[#fb923c]/85 via-[#f97316]/85 to-[#f43f5e]/85 text-slate-950 hover:brightness-105'
          }`}
          aria-label={isPl ? 'Strzał' : 'Fire'}
        >
          <Crosshair className="h-7 w-7 stroke-[2.6] shrink-0" />
          <span className="font-display text-[10px] sm:text-[11px] font-black uppercase tracking-wide leading-none mt-0.5">
            {isPl ? 'STRZAŁ' : 'FIRE'}
          </span>
        </button>
      </div>
    </div>
  );
}

