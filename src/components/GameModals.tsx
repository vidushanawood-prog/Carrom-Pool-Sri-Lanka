import React from 'react';
import { Award, Flame, ShoppingBag, Trophy } from 'lucide-react';
import {
  FREESTYLE_BLACK_POINTS,
  FREESTYLE_QUEEN_POINTS,
  FREESTYLE_TARGET_SCORE,
  FREESTYLE_WHITE_POINTS,
} from '../game/constants';
import {
  getBoardThemeById,
  getStrikerById,
  xpRequiredForLevel,
} from '../game/progression';
import type {
  AiDifficulty,
  GameMode,
  GameVariant,
  PlayerProfile,
  RoundSummary,
} from '../game/types';
import {
  BlackCoinIcon,
  GoldCoinIcon,
  QueenCoinIcon,
  StrikerSkinPreview,
  WhiteCoinIcon,
} from './PieceIcons';

interface ModeSelectorFieldsProps {
  variant: GameVariant;
  mode: GameMode;
  difficulty: AiDifficulty;
  onVariantChange: (v: GameVariant) => void;
  onModeChange: (mode: GameMode) => void;
  onDifficultyChange: (difficulty: AiDifficulty) => void;
}

const ModeSelectorFields: React.FC<ModeSelectorFieldsProps> = ({
  variant,
  mode,
  difficulty,
  onVariantChange,
  onModeChange,
  onDifficultyChange,
}) => (
  <div className="space-y-3.5">
    {/* Rule Variant: Disc Pool, Classic Carrom, Freestyle */}
    <div>
      <div className="text-xs font-semibold text-[#D8BE9A] mb-1.5">
        Match Mode
      </div>
      <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#1A0D07] border border-[#D9A441]/25">
        <button
          type="button"
          onClick={() => onVariantChange('disc_pool')}
          className={`min-h-[40px] px-2 py-2 text-xs sm:text-[13px] font-bold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
            variant === 'disc_pool'
              ? 'bg-[#10B981] text-[#051B12]'
              : 'text-[#E7D4B8] hover:bg-[#341A0F]'
          }`}
        >
          Disc Pool
        </button>
        <button
          type="button"
          onClick={() => onVariantChange('classic')}
          className={`min-h-[40px] px-2 py-2 text-xs sm:text-[13px] font-bold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
            variant === 'classic'
              ? 'bg-[#F5C95B] text-[#221008]'
              : 'text-[#E7D4B8] hover:bg-[#341A0F]'
          }`}
        >
          Classic
        </button>
        <button
          type="button"
          onClick={() => onVariantChange('freestyle')}
          className={`min-h-[40px] px-2 py-2 text-xs sm:text-[13px] font-bold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
            variant === 'freestyle'
              ? 'bg-[#D97706] text-[#FFF8E7]'
              : 'text-[#E7D4B8] hover:bg-[#341A0F]'
          }`}
        >
          Freestyle
        </button>
      </div>
    </div>

    {/* Opponent Mode */}
    <div>
      <div className="text-xs font-semibold text-[#D8BE9A] mb-1.5">
        Opponent
      </div>
      <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[#1A0D07] border border-[#D9A441]/25">
        <button
          type="button"
          onClick={() => onModeChange('1p')}
          className={`min-h-[40px] px-3 py-1.5 text-xs sm:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
            mode === '1p'
              ? 'bg-[#4E2A17] text-[#FFF8E7] border border-[#F5C95B]/60'
              : 'text-[#DEC8A8] hover:bg-[#32190E]'
          }`}
        >
          1P vs AI
        </button>
        <button
          type="button"
          onClick={() => onModeChange('2p')}
          className={`min-h-[40px] px-3 py-1.5 text-xs sm:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
            mode === '2p'
              ? 'bg-[#4E2A17] text-[#FFF8E7] border border-[#F5C95B]/60'
              : 'text-[#DEC8A8] hover:bg-[#32190E]'
          }`}
        >
          2P Pass &amp; Play
        </button>
      </div>
    </div>

    {/* AI Tier */}
    {mode === '1p' && (
      <div>
        <div className="text-xs font-semibold text-[#D8BE9A] mb-1.5">
          AI Tier
        </div>
        <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-[#1A0D07] border border-[#D9A441]/25">
          {(
            [
              { id: 'rookie', label: 'Rookie' },
              { id: 'pro', label: 'Pro' },
              { id: 'master', label: 'Master' },
            ] as const
          ).map((level) => (
            <button
              key={level.id}
              type="button"
              onClick={() => onDifficultyChange(level.id)}
              className={`min-h-[38px] px-2.5 py-1.5 text-xs sm:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                difficulty === level.id
                  ? 'bg-[#4E2A17] text-[#FDE047] border border-[#F5C95B]/65'
                  : 'text-[#C8AE8C] hover:bg-[#32190E] hover:text-[#FFF8E7]'
              }`}
            >
              {level.label}
            </button>
          ))}
        </div>
      </div>
    )}
  </div>
);

interface TitleOverlayProps {
  profile: PlayerProfile;
  variant: GameVariant;
  mode: GameMode;
  difficulty: AiDifficulty;
  onVariantChange: (v: GameVariant) => void;
  onModeChange: (mode: GameMode) => void;
  onDifficultyChange: (difficulty: AiDifficulty) => void;
  onOpenLocker: () => void;
  onStart: () => void;
}

/**
 * Unobstructed Compact Floating Start Bar docked neatly beneath the live Carrom board.
 * Keeps the wooden board, bumpers, and pucks 100% visible and inviting on entry across desktop & mobile.
 */
export const TitleOverlay: React.FC<TitleOverlayProps> = ({
  profile,
  variant,
  mode,
  difficulty,
  onVariantChange,
  onModeChange,
  onDifficultyChange,
  onOpenLocker,
  onStart,
}) => {
  const striker = getStrikerById(profile.selectedStrikerId);
  const board = getBoardThemeById(profile.selectedBoardId);

  const ruleHint =
    variant === 'disc_pool'
      ? `Clear all 9 White pucks before ${mode === '1p' ? 'AI' : 'Player 2'} clears Black · No Queen`
      : variant === 'freestyle'
        ? `Any puck scores: White +${FREESTYLE_WHITE_POINTS} · Black +${FREESTYLE_BLACK_POINTS} · Queen +${FREESTYLE_QUEEN_POINTS} · First to ${FREESTYLE_TARGET_SCORE}`
        : 'Sink 1 own puck first, then pocket & cover Red Queen (+3 pts)';

  return (
    <div
      className="w-full max-w-[820px] shrink-0 px-2.5 sm:px-4 pt-1 pb-2.5 sm:pb-3.5 z-20"
      role="region"
      aria-label="Carrom Royal Quick Start Bar"
    >
      <div className="rounded-2xl bg-[#2A140B]/96 border border-[#F5C95B]/45 px-3 sm:px-4 py-2.5 sm:py-3 shadow-[0_18px_48px_rgba(0,0,0,0.72)] space-y-2.5">
        {/* Row 1: Compact Match Mode + Opponent + AI Tier selectors */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          {/* 3-Mode Strip */}
          <div
            className="flex-1 min-w-[230px] grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#1A0C06] border border-[#D9A441]/25"
            role="group"
            aria-label="Match Mode"
          >
            <button
              type="button"
              onClick={() => onVariantChange('disc_pool')}
              className={`min-h-[36px] px-2 py-1 text-xs font-bold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                variant === 'disc_pool'
                  ? 'bg-[#10B981] text-[#051B12]'
                  : 'text-[#E7D4B8] hover:bg-[#351B0F]'
              }`}
            >
              Disc Pool
            </button>
            <button
              type="button"
              onClick={() => onVariantChange('classic')}
              className={`min-h-[36px] px-2 py-1 text-xs font-bold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                variant === 'classic'
                  ? 'bg-[#F5C95B] text-[#221008]'
                  : 'text-[#E7D4B8] hover:bg-[#351B0F]'
              }`}
            >
              Classic
            </button>
            <button
              type="button"
              onClick={() => onVariantChange('freestyle')}
              className={`min-h-[36px] px-2 py-1 text-xs font-bold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                variant === 'freestyle'
                  ? 'bg-[#D97706] text-[#FFF8E7]'
                  : 'text-[#E7D4B8] hover:bg-[#351B0F]'
              }`}
            >
              Freestyle
            </button>
          </div>

          {/* Opponent + AI Tier Compact Controls */}
          <div className="flex items-center gap-1.5 w-full sm:w-auto justify-between sm:justify-end">
            <div
              className="flex items-center gap-1 p-1 rounded-xl bg-[#1A0C06] border border-[#D9A441]/25"
              role="group"
              aria-label="Opponent"
            >
              <button
                type="button"
                onClick={() => onModeChange('1p')}
                className={`min-h-[34px] px-2.5 py-1 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                  mode === '1p'
                    ? 'bg-[#4E2A17] text-[#FFF8E7] border border-[#F5C95B]/55'
                    : 'text-[#C8AE8C] hover:text-[#FFF8E7]'
                }`}
              >
                1P vs AI
              </button>
              <button
                type="button"
                onClick={() => onModeChange('2p')}
                className={`min-h-[34px] px-2.5 py-1 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                  mode === '2p'
                    ? 'bg-[#4E2A17] text-[#FFF8E7] border border-[#F5C95B]/55'
                    : 'text-[#C8AE8C] hover:text-[#FFF8E7]'
                }`}
              >
                2P Pass
              </button>
            </div>

            {mode === '1p' && (
              <div
                className="flex items-center gap-0.5 p-1 rounded-xl bg-[#1A0C06] border border-[#D9A441]/25"
                role="group"
                aria-label="AI Tier"
              >
                {(
                  [
                    { id: 'rookie', label: 'Rookie' },
                    { id: 'pro', label: 'Pro' },
                    { id: 'master', label: 'Master' },
                  ] as const
                ).map((level) => (
                  <button
                    key={level.id}
                    type="button"
                    onClick={() => onDifficultyChange(level.id)}
                    className={`min-h-[34px] px-2 py-1 text-[11px] sm:text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                      difficulty === level.id
                        ? 'bg-[#4E2A17] text-[#FDE047] border border-[#F5C95B]/60'
                        : 'text-[#C8AE8C] hover:text-[#FFF8E7]'
                    }`}
                  >
                    {level.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Row 2: Concise Rule Hint + Loadout Button + Primary Play Match CTA */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-0.5 border-t border-[#D9A441]/18">
          <div className="flex items-center gap-2 text-xs text-[#E7D4B8] min-w-0">
            {variant === 'disc_pool' ? (
              <WhiteCoinIcon className="w-4 h-4 shrink-0" />
            ) : (
              <QueenCoinIcon className="w-4 h-4 shrink-0" />
            )}
            <span className="truncate">{ruleHint}</span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenLocker}
              aria-label={`Customize ${striker.name} and ${board.name}`}
              className="min-h-[42px] px-3 py-1.5 rounded-xl bg-[#3A1E11] hover:bg-[#4E2917] border border-[#D9A441]/35 flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
            >
              <StrikerSkinPreview skin={striker.id} className="w-6 h-6 shrink-0" />
              <span className="text-xs font-semibold text-[#F6E6CA] hidden sm:inline">
                {striker.name}
              </span>
              <ShoppingBag className="w-3.5 h-3.5 text-[#F5C95B] sm:hidden" />
            </button>

            <button
              type="button"
              data-start="true"
              onClick={onStart}
              className="flex-1 sm:flex-none min-h-[42px] px-6 py-2 rounded-xl bg-gradient-to-b from-[#FAD56B] to-[#E5A931] hover:from-[#FDE082] hover:to-[#EEB642] active:scale-[0.99] text-[#221008] font-extrabold text-sm tracking-wide transition-all cursor-pointer shadow-[0_6px_20px_rgba(245,201,91,0.34)] whitespace-nowrap"
            >
              Play Match
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

interface ModeModalProps {
  variant: GameVariant;
  mode: GameMode;
  difficulty: AiDifficulty;
  onVariantChange: (v: GameVariant) => void;
  onModeChange: (mode: GameMode) => void;
  onDifficultyChange: (difficulty: AiDifficulty) => void;
  onApply: () => void;
  onClose: () => void;
}

export const ModeModal: React.FC<ModeModalProps> = ({
  variant,
  mode,
  difficulty,
  onVariantChange,
  onModeChange,
  onDifficultyChange,
  onApply,
  onClose,
}) => (
  <div className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-black/75">
    <div
      className="w-full max-w-[390px] rounded-2xl bg-[#2B150C] border border-[#F5C95B]/48 p-5 sm:p-6 shadow-[0_24px_64px_rgba(0,0,0,0.85)] space-y-5"
      role="dialog"
      aria-modal="true"
      aria-label="Switch Arena Mode"
    >
      <h2 className="font-display text-2xl font-bold text-[#FFF8E7]">
        Switch Match Mode
      </h2>

      <ModeSelectorFields
        variant={variant}
        mode={mode}
        difficulty={difficulty}
        onVariantChange={onVariantChange}
        onModeChange={onModeChange}
        onDifficultyChange={onDifficultyChange}
      />

      <div className="flex items-center gap-3 pt-1">
        <button
          type="button"
          onClick={onClose}
          className="flex-1 min-h-[44px] px-4 py-2.5 rounded-xl bg-[#3D2013] hover:bg-[#522B1A] border border-[#D9A441]/28 text-[#F6E6CA] font-semibold text-sm transition-colors cursor-pointer"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={onApply}
          className="flex-1 min-h-[44px] px-4 py-2.5 rounded-xl bg-[#F5C95B] hover:bg-[#FBD674] text-[#221008] font-bold text-sm transition-colors cursor-pointer"
        >
          Start Match
        </button>
      </div>
    </div>
  </div>
);

interface PauseModalProps {
  variant: GameVariant;
  mode: GameMode;
  difficulty: AiDifficulty;
  onResume: () => void;
  onRestart: () => void;
  onOpenLocker: () => void;
  onOpenModeSwitch: () => void;
  onReturnTitle: () => void;
}

export const PauseModal: React.FC<PauseModalProps> = ({
  variant,
  mode,
  difficulty,
  onResume,
  onRestart,
  onOpenLocker,
  onOpenModeSwitch,
  onReturnTitle,
}) => (
  <div className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-black/75">
    <div
      className="w-full max-w-[360px] rounded-2xl bg-[#2B150C] border border-[#F5C95B]/48 p-6 shadow-[0_24px_64px_rgba(0,0,0,0.85)] space-y-5"
      role="dialog"
      aria-modal="true"
      aria-label="Match Paused"
    >
      <div>
        <h2 className="font-display text-2xl font-bold text-[#FFF8E7]">
          Match Paused
        </h2>
        <p className="text-xs text-[#D8BE9A] mt-1">
          {variant === 'disc_pool'
            ? 'Disc Pool'
            : variant === 'freestyle'
              ? 'Freestyle'
              : 'Classic Carrom'}{' '}
          ·{' '}
          {mode === '1p'
            ? `1P vs AI (${difficulty[0].toUpperCase() + difficulty.slice(1)})`
            : '2P Pass & Play'}
        </p>
      </div>

      <div className="space-y-2.5">
        <button
          type="button"
          onClick={onResume}
          className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-[#F5C95B] hover:bg-[#FBD674] text-[#221008] font-bold text-sm transition-colors cursor-pointer"
        >
          Resume Match
        </button>
        <button
          type="button"
          onClick={onRestart}
          className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-[#3E2012] hover:bg-[#522B1A] border border-[#D9A441]/25 text-[#FFF8E7] font-semibold text-sm transition-colors cursor-pointer"
        >
          Restart Match
        </button>
        <button
          type="button"
          onClick={onOpenLocker}
          className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-[#3E2012] hover:bg-[#522B1A] border border-[#D9A441]/25 text-[#F5C95B] font-semibold text-sm transition-colors cursor-pointer"
        >
          Equipment Locker &amp; Shop
        </button>
        <button
          type="button"
          onClick={onOpenModeSwitch}
          className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-[#3E2012] hover:bg-[#522B1A] border border-[#D9A441]/25 text-[#FFF8E7] font-semibold text-sm transition-colors cursor-pointer"
        >
          Switch Mode
        </button>
        <button
          type="button"
          onClick={onReturnTitle}
          className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-transparent hover:bg-[#3A1E11] border border-[#D9A441]/30 text-[#E7D4B8] font-medium text-sm transition-colors cursor-pointer"
        >
          Lobby Home
        </button>
      </div>
    </div>
  </div>
);

interface RoundSummaryModalProps {
  summary: RoundSummary;
  profile: PlayerProfile;
  mode: GameMode;
  onRematch: () => void;
  onOpenLocker: () => void;
  onSwitchMode: () => void;
}

export const RoundSummaryModal: React.FC<RoundSummaryModalProps> = ({
  summary,
  profile,
  mode,
  onRematch,
  onOpenLocker,
  onSwitchMode,
}) => {
  const p1Name = mode === '1p' ? profile.playerName : 'Player 1';
  const p2Name = mode === '1p' ? 'AI Opponent' : 'Player 2';
  const isVictory = summary.winner === 1;

  const headline =
    summary.winner === 'draw'
      ? 'Match Drawn'
      : summary.winner === 1
        ? mode === '1p'
          ? 'Victory!'
          : 'Player 1 Wins!'
        : mode === '1p'
          ? 'AI Wins Match'
          : 'Player 2 Wins!';

  const xpNeeded = xpRequiredForLevel(profile.level);
  const xpPct = Math.min(100, Math.round((profile.xp / xpNeeded) * 100));

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-black/78">
      <div
        className="w-full max-w-[430px] rounded-2xl bg-[#2B150C] border border-[#F5C95B]/55 p-6 shadow-[0_28px_80px_rgba(0,0,0,0.88)] space-y-5"
        role="dialog"
        aria-modal="true"
        aria-label="Match Celebration Summary"
      >
        <div className="text-center space-y-1.5">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-[#3F2113] border border-[#F5C95B]/55 flex items-center justify-center">
            {isVictory ? (
              <Trophy className="w-7 h-7 text-[#FDE047]" />
            ) : (
              <Award className="w-7 h-7 text-[#F5C95B]" />
            )}
          </div>
          <h2 className="font-display text-3xl font-bold text-[#FFF8E7]">
            {headline}
          </h2>
          <p className="text-xs sm:text-sm text-[#DEC8A8]">{summary.reason}</p>
        </div>

        {/* Scores & Shot Accuracy Breakdown */}
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-xl bg-[#1D0E08] border border-[#D9A441]/25 p-3.5 text-center space-y-1">
            <div className="flex items-center justify-center gap-1.5 text-xs text-[#E7D4B8]">
              <WhiteCoinIcon className="w-4 h-4 shrink-0" />
              <span className="truncate">{p1Name}</span>
            </div>
            <div className="font-mono-tabular text-3xl font-extrabold text-[#FDE047]">
              {summary.p1Score}
            </div>
            <div className="text-[11px] text-[#D8BE9A] font-mono-tabular">
              Accuracy: {summary.p1Accuracy}%
            </div>
          </div>

          <div className="rounded-xl bg-[#1D0E08] border border-[#D9A441]/25 p-3.5 text-center space-y-1">
            <div className="flex items-center justify-center gap-1.5 text-xs text-[#E7D4B8]">
              <BlackCoinIcon className="w-4 h-4 shrink-0" />
              <span className="truncate">{p2Name}</span>
            </div>
            <div className="font-mono-tabular text-3xl font-extrabold text-[#FDE047]">
              {summary.p2Score}
            </div>
            <div className="text-[11px] text-[#D8BE9A] font-mono-tabular">
              Accuracy: {summary.p2Accuracy}%
            </div>
          </div>
        </div>

        {/* Match Rewards (Coins, XP, Level & Streak) */}
        {summary.reward && (
          <div className="rounded-xl bg-[#361B10] border border-[#F5C95B]/35 p-3.5 space-y-2.5">
            <div className="flex items-center justify-between text-xs sm:text-sm font-bold">
              <span className="flex items-center gap-1.5 text-[#FDE047] font-mono-tabular">
                <GoldCoinIcon className="w-4 h-4" />
                +{summary.reward.coinsEarned} Coins
              </span>
              <span className="text-[#34D399] font-mono-tabular">
                +{summary.reward.xpEarned} XP
              </span>
              {profile.winStreak >= 2 && (
                <span className="flex items-center gap-1 text-[#FB923C] font-mono-tabular">
                  <Flame className="w-3.5 h-3.5" />
                  {profile.winStreak} Streak
                </span>
              )}
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between text-[11px] text-[#E7D4B8] font-mono-tabular">
                <span>
                  Level {profile.level}
                  {summary.reward.leveledUp ? ' · LEVEL UP!' : ''}
                </span>
                <span>
                  {profile.xp}/{xpNeeded} XP
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-[#190C07] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#F5C95B]"
                  style={{ width: `${xpPct}%` }}
                />
              </div>
            </div>
          </div>
        )}

        {/* Instant Rematch, Locker & Switch Mode */}
        <div className="space-y-2.5">
          <button
            type="button"
            data-start="true"
            onClick={onRematch}
            className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-gradient-to-b from-[#FAD56B] to-[#E5A931] hover:from-[#FDE082] hover:to-[#EEB642] text-[#221008] font-extrabold text-sm transition-colors cursor-pointer shadow-[0_6px_20px_rgba(245,201,91,0.3)]"
          >
            Play Again · Rematch
          </button>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={onOpenLocker}
              className="min-h-[42px] px-3 py-2 rounded-xl bg-[#3E2012] hover:bg-[#522B1A] border border-[#D9A441]/28 text-[#F5C95B] font-semibold text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Locker</span>
            </button>
            <button
              type="button"
              onClick={onSwitchMode}
              className="min-h-[42px] px-3 py-2 rounded-xl bg-[#3E2012] hover:bg-[#522B1A] border border-[#D9A441]/28 text-[#FFF8E7] font-semibold text-xs sm:text-sm transition-colors cursor-pointer whitespace-nowrap"
            >
              Switch Mode
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
