import React from 'react';
import {
  Flame,
  Pause,
  RotateCcw,
  ShoppingBag,
  SlidersHorizontal,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  BASELINE_MAX_X,
  BASELINE_MIN_X,
  FREESTYLE_QUEEN_POINTS,
  FREESTYLE_TARGET_SCORE,
  TOTAL_COINS_PER_COLOR,
} from '../game/constants';
import { xpRequiredForLevel } from '../game/progression';
import type { GameVariant, MatchState, PlayerProfile } from '../game/types';
import {
  GoldCoinIcon,
  PlayerAvatarSvg,
  QueenCoinIcon,
  StrikerSkinPreview,
  WhiteCoinIcon,
} from './PieceIcons';

function getBannerStyle(tone: MatchState['banner']['tone']): string {
  switch (tone) {
    case 'good':
      return 'bg-[#123022]/95 border-[#10B981]/55 text-[#D1FAE5]';
    case 'queen':
      return 'bg-[#3F121E]/95 border-[#F43F5E]/60 text-[#FFE4E6]';
    case 'foul':
      return 'bg-[#451A10]/95 border-[#FB923C]/65 text-[#FFEDD5]';
    default:
      return 'bg-[#2B160D]/95 border-[#D9A441]/38 text-[#F6E6CA]';
  }
}

function getVariantLabel(variant: GameVariant): string {
  if (variant === 'disc_pool') return 'Disc Pool';
  if (variant === 'freestyle') return 'Freestyle';
  return 'Classic Carrom';
}

function getQueenShortText(match: MatchState): string {
  const { queenStatus, mode, variant } = match;
  if (variant === 'disc_pool' || queenStatus.state === 'none') return 'No Queen';
  if (queenStatus.state === 'on_board') return 'On Board';
  if (queenStatus.state === 'pending_cover') return 'Cover Next!';
  const owner =
    mode === '1p'
      ? queenStatus.player === 1
        ? 'You'
        : 'AI'
      : `P${queenStatus.player}`;
  const bonus = variant === 'freestyle' ? FREESTYLE_QUEEN_POINTS : 3;
  return `${owner} (+${bonus})`;
}

/**
 * Warm Mahogany & Brushed Gold Top Profile Bar on the Entry screen.
 * Keeps Avatar, Level/XP, Brand Wordmark, Coins, Locker, and Mute tidy in one sleek row.
 */
export const ProfileTopBar: React.FC<{
  profile: PlayerProfile;
  muted: boolean;
  onOpenLocker: () => void;
  onToggleMute: () => void;
}> = ({ profile, muted, onOpenLocker, onToggleMute }) => {
  const xpNeeded = xpRequiredForLevel(profile.level);
  const xpPct = Math.min(100, Math.round((profile.xp / xpNeeded) * 100));

  return (
    <div className="w-full shrink-0 px-3 sm:px-6 py-2 flex items-center justify-between gap-2 bg-[#231109]/95 border-b border-[#D9A441]/32 shadow-[0_4px_18px_rgba(0,0,0,0.45)] z-20">
      {/* Player Avatar + Level/XP */}
      <div className="flex items-center gap-2.5 min-w-0">
        <button
          type="button"
          onClick={onOpenLocker}
          aria-label="Customize Profile Avatar"
          className="relative shrink-0 rounded-full focus-visible:outline-2 focus-visible:outline-[#F5C95B] cursor-pointer"
        >
          <PlayerAvatarSvg avatarId={profile.avatarId} className="w-9 h-9 sm:w-10 sm:h-10" />
          <span className="absolute -bottom-0.5 -right-1 px-1.5 py-0.5 rounded-full bg-[#F5C95B] text-[#221008] font-mono-tabular text-[10px] font-extrabold leading-none border border-[#221008]">
            {profile.level}
          </span>
        </button>

        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-xs sm:text-sm font-bold text-[#FFF8E7] truncate">
              {profile.playerName}
            </span>
            {profile.winStreak > 0 && (
              <span className="hidden sm:inline-flex items-center gap-1 text-xs font-semibold text-[#FDBA74] font-mono-tabular whitespace-nowrap">
                <Flame className="w-3.5 h-3.5 text-[#FB923C]" />
                {profile.winStreak} Streak
              </span>
            )}
          </div>
          <div className="flex items-center gap-2 mt-0.5">
            <div className="w-16 sm:w-28 h-1.5 rounded-full bg-[#160A05] border border-[#D9A441]/20 overflow-hidden">
              <div
                className="h-full rounded-full bg-[#F5C95B]"
                style={{ width: `${xpPct}%` }}
              />
            </div>
            <span className="text-[11px] text-[#D8BE9A] font-mono-tabular whitespace-nowrap">
              {profile.xp}/{xpNeeded} XP
            </span>
          </div>
        </div>
      </div>

      {/* Centered Brand Crest on Medium+ Screens */}
      <div className="hidden md:flex items-center gap-2.5 shrink-0">
        <QueenCoinIcon className="w-6 h-6 shrink-0" />
        <span className="font-display text-xl font-bold tracking-wide text-[#FFF8E7] whitespace-nowrap">
          Carrom Royal
        </span>
      </div>

      {/* Coins + Locker + Mute */}
      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
        <div
          aria-label={`Coin balance ${profile.coins}`}
          className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-[#341A0F] border border-[#F5C95B]/40 font-mono-tabular text-xs sm:text-sm font-bold text-[#FDE047]"
        >
          <GoldCoinIcon className="w-4 h-4 shrink-0" />
          <span>{profile.coins}</span>
        </div>

        <button
          type="button"
          onClick={onOpenLocker}
          className="min-h-[38px] sm:min-h-[40px] px-2.5 sm:px-3.5 py-1.5 rounded-xl bg-[#3E2012] hover:bg-[#522B18] border border-[#F5C95B]/45 text-[#FFF8E7] text-xs sm:text-sm font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer"
        >
          <ShoppingBag className="w-4 h-4 text-[#F5C95B] shrink-0" />
          <span>Locker</span>
        </button>

        <button
          type="button"
          onClick={onToggleMute}
          aria-label={muted ? 'Unmute Sound' : 'Mute Sound'}
          className="w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center rounded-xl bg-[#341A0F] hover:bg-[#492516] border border-[#D9A441]/28 text-[#F6E6CA] transition-colors cursor-pointer"
        >
          {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
        </button>
      </div>
    </div>
  );
};

/**
 * Circular SVG Turn Timer Ring wrapping the player's avatar in the tournament HUD.
 */
const AvatarWithTimer: React.FC<{
  avatarId: PlayerProfile['avatarId'] | 'ai';
  active: boolean;
  progress: number; // 0..1 remaining
}> = ({ avatarId, active, progress }) => {
  const r = 21;
  const circ = 2 * Math.PI * r;
  const clamped = Math.max(0, Math.min(1, progress));
  const offset = circ * (1 - clamped);
  const strokeColor = !active
    ? 'rgba(217, 164, 65, 0.24)'
    : clamped > 0.45
      ? '#10B981'
      : clamped > 0.22
        ? '#F59E0B'
        : '#EF4444';

  return (
    <div className="relative w-11 h-11 sm:w-12 sm:h-12 shrink-0 flex items-center justify-center">
      <svg
        viewBox="0 0 48 48"
        className="absolute inset-0 w-full h-full -rotate-90"
        aria-hidden="true"
      >
        <circle
          cx="24"
          cy="24"
          r={r}
          fill="none"
          stroke="rgba(24, 11, 6, 0.88)"
          strokeWidth="3.5"
        />
        <circle
          cx="24"
          cy="24"
          r={r}
          fill="none"
          stroke={strokeColor}
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={active ? offset : 0}
        />
      </svg>
      <PlayerAvatarSvg avatarId={avatarId} className="w-8 h-8 sm:w-9 sm:h-9 relative z-10" />
    </div>
  );
};

/**
 * Compact Warm Mahogany & Gold Tournament Top HUD Bar with Player Cards, Puck Pips /
 * Freestyle Progress Bar, Turn Timer Rings, Mode/Queen Status, and Utility Controls.
 */
export const TournamentTopHud: React.FC<{
  match: MatchState;
  profile: PlayerProfile;
  turnProgress: number; // 0..1
  muted: boolean;
  onOpenLocker: () => void;
  onOpenModeSwitch: () => void;
  onToggleMute: () => void;
  onPause: () => void;
}> = ({
  match,
  profile,
  turnProgress,
  muted,
  onOpenLocker,
  onOpenModeSwitch,
  onToggleMute,
  onPause,
}) => {
  const isFreestyle = match.variant === 'freestyle';
  const isDiscPool = match.variant === 'disc_pool';
  const p1Remaining = TOTAL_COINS_PER_COLOR - match.p1Pocketed;
  const p2Remaining = TOTAL_COINS_PER_COLOR - match.p2Pocketed;
  const p1Active = match.currentPlayer === 1;
  const p2Active = match.currentPlayer === 2;

  const p1Name = match.mode === '1p' ? profile.playerName : 'Player 1';
  const p2Name =
    match.mode === '1p'
      ? `AI · ${match.difficulty[0].toUpperCase() + match.difficulty.slice(1)}`
      : 'Player 2';

  return (
    <div className="w-full shrink-0 px-2.5 sm:px-5 py-2 bg-[#231109]/95 border-b border-[#D9A441]/30 shadow-[0_4px_18px_rgba(0,0,0,0.45)]">
      <div className="max-w-[1180px] mx-auto flex items-center justify-between gap-2 sm:gap-4">
        {/* Player 1 Card */}
        <div
          className={`flex-1 min-w-0 max-w-[330px] rounded-xl px-2.5 sm:px-3.5 py-1.5 border transition-colors flex items-center justify-between gap-2 ${
            p1Active
              ? 'bg-[#3C1F12] border-[#F5C95B]/90 shadow-[0_0_20px_rgba(245,201,91,0.2)]'
              : 'bg-[#2B150C]/85 border-[#D9A441]/22 opacity-85'
          }`}
        >
          <div className="flex items-center gap-2 min-w-0">
            <AvatarWithTimer
              avatarId={profile.avatarId}
              active={p1Active}
              progress={turnProgress}
            />
            <div className="min-w-0">
              <div className="text-xs sm:text-sm font-bold text-[#FFF8E7] truncate">
                {p1Name}
              </div>
              {isFreestyle ? (
                <div className="flex items-center gap-1.5 mt-0.5">
                  <div className="w-14 sm:w-20 h-1.5 rounded-full bg-[#180B06] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#10B981]"
                      style={{
                        width: `${Math.min(100, (match.p1Score / FREESTYLE_TARGET_SCORE) * 100)}%`,
                      }}
                    />
                  </div>
                  <span className="text-[10px] text-[#D8BE9A] font-mono-tabular">
                    /{FREESTYLE_TARGET_SCORE}
                  </span>
                </div>
              ) : (
                <div
                  className="flex items-center gap-0.5 mt-1"
                  aria-label={`${p1Remaining} White pucks remaining`}
                >
                  {Array.from({ length: TOTAL_COINS_PER_COLOR }).map((_, idx) => (
                    <span
                      key={idx}
                      className={`w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full border ${
                        idx < p1Remaining
                          ? 'bg-[#F8ECDA] border-[#9B7A4E]'
                          : 'bg-[#190C07] border-[#D9A441]/20'
                      }`}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="text-right shrink-0 pl-1">
            <div className="font-mono-tabular text-lg sm:text-2xl font-extrabold text-[#FDE047] leading-none">
              {match.p1Score}
            </div>
            <div className="text-[10px] text-[#D8BE9A] mt-0.5">
              {isFreestyle ? 'pts' : 'White'}
            </div>
          </div>
        </div>

        {/* Center Compact Mode + Queen Status + Utility Controls */}
        <div className="hidden md:flex items-center gap-3 shrink-0">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#31180E] border border-[#D9A441]/30">
            {isDiscPool ? (
              <WhiteCoinIcon className="w-5 h-5 shrink-0" />
            ) : (
              <QueenCoinIcon className="w-5 h-5 shrink-0" />
            )}
            <div className="leading-tight">
              <div className="text-[10px] text-[#D8BE9A] font-medium">
                {getVariantLabel(match.variant)}
              </div>
              <div className="text-xs font-bold text-[#FFF8E7] whitespace-nowrap">
                {getQueenShortText(match)}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={(e) => {
                e.currentTarget.blur();
                onOpenLocker();
              }}
              tabIndex={-1}
              aria-label="Open Equipment Locker"
              title="Equipment Locker"
              className="w-10 h-10 flex items-center justify-center rounded-xl bg-[#381D11] hover:bg-[#4C2817] border border-[#D9A441]/30 text-[#F5C95B] cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.currentTarget.blur();
                onOpenModeSwitch();
              }}
              tabIndex={-1}
              aria-label="Switch Mode"
              title="Switch Mode"
              className="w-10 h-10 flex items-center justify-center rounded-xl bg-[#381D11] hover:bg-[#4C2817] border border-[#D9A441]/30 text-[#F6E6CA] cursor-pointer"
            >
              <SlidersHorizontal className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.currentTarget.blur();
                onToggleMute();
              }}
              tabIndex={-1}
              aria-label={muted ? 'Unmute Sound' : 'Mute Sound'}
              title="Mute (M)"
              className="w-10 h-10 flex items-center justify-center rounded-xl bg-[#381D11] hover:bg-[#4C2817] border border-[#D9A441]/30 text-[#F6E6CA] cursor-pointer"
            >
              {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.currentTarget.blur();
                onPause();
              }}
              tabIndex={-1}
              aria-label="Pause Match"
              title="Pause (P)"
              className="w-10 h-10 flex items-center justify-center rounded-xl bg-[#381D11] hover:bg-[#4C2817] border border-[#D9A441]/30 text-[#F6E6CA] cursor-pointer"
            >
              <Pause className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Player 2 / AI Card */}
        <div
          className={`flex-1 min-w-0 max-w-[330px] rounded-xl px-2.5 sm:px-3.5 py-1.5 border transition-colors flex items-center justify-between gap-2 ${
            p2Active
              ? 'bg-[#3C1F12] border-[#F5C95B]/90 shadow-[0_0_20px_rgba(245,201,91,0.2)]'
              : 'bg-[#2B150C]/85 border-[#D9A441]/22 opacity-85'
          }`}
        >
          <div className="text-left shrink-0 pr-1">
            <div className="font-mono-tabular text-lg sm:text-2xl font-extrabold text-[#FDE047] leading-none">
              {match.p2Score}
            </div>
            <div className="text-[10px] text-[#D8BE9A] mt-0.5">
              {isFreestyle ? 'pts' : 'Black'}
            </div>
          </div>

          <div className="flex items-center gap-2 min-w-0">
            <div className="min-w-0 text-right">
              <div className="text-xs sm:text-sm font-bold text-[#FFF8E7] truncate">
                {p2Name}
              </div>
              {isFreestyle ? (
                <div className="flex items-center justify-end gap-1.5 mt-0.5">
                  <span className="text-[10px] text-[#D8BE9A] font-mono-tabular">
                    /{FREESTYLE_TARGET_SCORE}
                  </span>
                  <div className="w-14 sm:w-20 h-1.5 rounded-full bg-[#180B06] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#F5C95B] ml-auto"
                      style={{
                        width: `${Math.min(100, (match.p2Score / FREESTYLE_TARGET_SCORE) * 100)}%`,
                      }}
                    />
                  </div>
                </div>
              ) : (
                <div
                  className="flex items-center justify-end gap-0.5 mt-1"
                  aria-label={`${p2Remaining} Black pucks remaining`}
                >
                  {Array.from({ length: TOTAL_COINS_PER_COLOR }).map((_, idx) => (
                    <span
                      key={idx}
                      className={`w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full border ${
                        idx < p2Remaining
                          ? 'bg-[#2B2523] border-[#BFA482]/75'
                          : 'bg-[#190C07] border-[#D9A441]/20'
                      }`}
                    />
                  ))}
                </div>
              )}
            </div>
            <AvatarWithTimer
              avatarId={match.mode === '1p' ? 'ai' : 'falcon'}
              active={p2Active}
              progress={p2Active && match.mode === '2p' ? turnProgress : 1}
            />
          </div>
        </div>
      </div>

      {/* Mobile-only compact utility sub-row (Mode/Queen + Locker + Mode + Mute + Pause) */}
      <div className="md:hidden flex items-center justify-between gap-2 mt-1.5 pt-1.5 border-t border-[#D9A441]/16">
        <div className="flex items-center gap-1.5 text-xs text-[#F6E6CA] min-w-0">
          {isDiscPool ? (
            <WhiteCoinIcon className="w-4 h-4 shrink-0" />
          ) : (
            <QueenCoinIcon className="w-4 h-4 shrink-0" />
          )}
          <span className="font-semibold truncate">
            {getVariantLabel(match.variant)} · {getQueenShortText(match)}
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={(e) => {
              e.currentTarget.blur();
              onOpenLocker();
            }}
            aria-label="Open Equipment Locker"
            className="w-9 h-9 flex items-center justify-center rounded-lg bg-[#381D11] border border-[#D9A441]/30 text-[#F5C95B]"
          >
            <ShoppingBag className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.currentTarget.blur();
              onOpenModeSwitch();
            }}
            aria-label="Switch Mode"
            className="w-9 h-9 flex items-center justify-center rounded-lg bg-[#381D11] border border-[#D9A441]/30 text-[#F6E6CA]"
          >
            <SlidersHorizontal className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.currentTarget.blur();
              onToggleMute();
            }}
            aria-label={muted ? 'Unmute Sound' : 'Mute Sound'}
            className="w-9 h-9 flex items-center justify-center rounded-lg bg-[#381D11] border border-[#D9A441]/30 text-[#F6E6CA]"
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.currentTarget.blur();
              onPause();
            }}
            aria-label="Pause Match"
            className="w-9 h-9 flex items-center justify-center rounded-lg bg-[#381D11] border border-[#D9A441]/30 text-[#F6E6CA]"
          >
            <Pause className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

/**
 * Warm Mahogany & Gold Bottom Striker Glide Bar with Spin Control, Reset Striker,
 * New Game, and Live Contextual / Overlap Warning Banner.
 */
export const BottomProControlDock: React.FC<{
  match: MatchState;
  strikerSkinId: PlayerProfile['selectedStrikerId'];
  spin: number;
  canControlStriker: boolean;
  onStrikerSlide: (x: number) => void;
  onSpinChange: (spin: number) => void;
  onResetStriker: () => void;
  onNewGame: () => void;
}> = ({
  match,
  strikerSkinId,
  spin,
  canControlStriker,
  onStrikerSlide,
  onSpinChange,
  onResetStriker,
  onNewGame,
}) => {
  const showOverlapWarning = canControlStriker && !match.strikerValid;
  const activeTone = showOverlapWarning ? 'foul' : match.banner.tone;
  const activeText = showOverlapWarning
    ? 'Striker overlaps a puck — slide along the baseline to a clear spot!'
    : match.banner.text;

  return (
    <div className="w-full max-w-[740px] shrink-0 px-2.5 sm:px-4 pt-1 pb-2.5 sm:pb-3 space-y-1.5">
      {/* Slim Live Rules & Overlap Warning Banner */}
      <div
        className={`px-3 py-1.5 rounded-xl border text-xs sm:text-sm font-medium text-center truncate ${getBannerStyle(
          activeTone
        )}`}
        role="status"
        aria-live="polite"
      >
        {activeText}
      </div>

      {/* Carved Wood Striker Glide Track + Spin Micro-Control + Action Buttons */}
      <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 sm:gap-3 px-3 py-2 rounded-2xl bg-[#29140B]/96 border border-[#F5C95B]/42 shadow-[0_12px_32px_rgba(0,0,0,0.58)]">
        {/* Striker Skin Icon + Glide Slider */}
        <div className="flex items-center gap-2.5 flex-1 min-w-[200px]">
          <StrikerSkinPreview skin={strikerSkinId} className="w-6 h-6 shrink-0" />
          <input
            id="striker-baseline-slider"
            type="range"
            min={BASELINE_MIN_X}
            max={BASELINE_MAX_X}
            step={1}
            value={Math.round(match.strikerX)}
            disabled={!canControlStriker}
            onChange={(e) => onStrikerSlide(Number(e.target.value))}
            aria-label="Slide striker along baseline"
            className="carrom-slider flex-1 h-7"
          />
        </div>

        {/* English / Spin Selector + Reset & New */}
        <div className="flex items-center justify-between sm:justify-end gap-2 w-full sm:w-auto shrink-0">
          <div
            className="flex items-center gap-0.5 pl-2 pr-0.5 py-0.5 rounded-lg bg-[#1A0D07] border border-[#D9A441]/25"
            role="group"
            aria-label="Striker spin english"
          >
            <span className="text-[11px] font-semibold text-[#D8BE9A] mr-1 select-none">
              Spin
            </span>
            {(
              [
                { val: -0.75, label: 'L', aria: 'Left spin' },
                { val: 0, label: '0', aria: 'No spin' },
                { val: 0.75, label: 'R', aria: 'Right spin' },
              ] as const
            ).map((opt) => {
              const active = Math.abs(spin - opt.val) < 0.1;
              return (
                <button
                  key={opt.label}
                  type="button"
                  disabled={!canControlStriker}
                  aria-label={opt.aria}
                  aria-pressed={active}
                  onClick={(e) => {
                    e.currentTarget.blur();
                    onSpinChange(opt.val);
                  }}
                  className={`min-h-[34px] min-w-[30px] px-2 py-1 rounded-md text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                    active
                      ? opt.val === 0
                        ? 'bg-[#4C2918] text-[#FFF8E7]'
                        : 'bg-[#F5C95B] text-[#221008]'
                      : 'text-[#C8AE8C] hover:text-[#FFF8E7]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={(e) => {
                e.currentTarget.blur();
                onResetStriker();
              }}
              disabled={!canControlStriker}
              aria-label="Reset Striker"
              title="Reset Striker (R)"
              className="min-h-[36px] px-2.5 py-1.5 rounded-lg bg-[#3D2013] hover:bg-[#522C1A] border border-[#D9A441]/28 disabled:opacity-40 text-[#F6E6CA] text-xs font-semibold flex items-center gap-1 whitespace-nowrap cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.currentTarget.blur();
                onNewGame();
              }}
              aria-label="New Game"
              className="min-h-[36px] px-3 py-1.5 rounded-lg bg-[#F5C95B] hover:bg-[#FBD674] text-[#221008] text-xs font-bold flex items-center gap-1 whitespace-nowrap cursor-pointer shadow-[0_2px_10px_rgba(245,201,91,0.28)]"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>New</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
