import React, { useState } from 'react';
import { Check, Lock, X } from 'lucide-react';
import { AVATARS, BOARD_THEMES, STRIKERS } from '../game/progression';
import type {
  AvatarId,
  BoardThemeId,
  PlayerProfile,
  StrikerSkinId,
} from '../game/types';
import {
  GoldCoinIcon,
  PlayerAvatarSvg,
  StrikerSkinPreview,
} from './PieceIcons';

interface ShopLockerModalProps {
  profile: PlayerProfile;
  onSelectStriker: (id: StrikerSkinId) => void;
  onSelectBoard: (id: BoardThemeId) => void;
  onSelectAvatar: (id: AvatarId) => void;
  onClose: () => void;
}

type LockerTab = 'strikers' | 'boards' | 'avatars';

const StatBar: React.FC<{ label: string; value: number; color: string }> = ({
  label,
  value,
  color,
}) => (
  <div className="flex items-center gap-2 text-xs">
    <span className="w-11 text-[#D8BE9A] font-medium shrink-0">{label}</span>
    <div className="flex-1 h-2 rounded-full bg-[#190C07] border border-[#D9A441]/18 overflow-hidden">
      <div
        className="h-full rounded-full transition-transform duration-200 origin-left"
        style={{
          width: `${Math.min(100, Math.max(0, value))}%`,
          backgroundColor: color,
        }}
      />
    </div>
    <span className="w-7 text-right font-mono-tabular font-semibold text-[#FFF8E7] shrink-0">
      {value}
    </span>
  </div>
);

export const ShopLockerModal: React.FC<ShopLockerModalProps> = ({
  profile,
  onSelectStriker,
  onSelectBoard,
  onSelectAvatar,
  onClose,
}) => {
  const [tab, setTab] = useState<LockerTab>('strikers');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-5 bg-black/78">
      <div
        className="w-full max-w-[660px] max-h-[90dvh] flex flex-col rounded-2xl bg-[#29140C] border border-[#F5C95B]/48 shadow-[0_28px_80px_rgba(0,0,0,0.88)] overflow-hidden"
        role="dialog"
        aria-modal="true"
        aria-label="Striker and Board Locker"
      >
        {/* Modal Header */}
        <div className="px-4 sm:px-5 py-3.5 sm:py-4 flex items-center justify-between gap-2.5 bg-[#1F0F09] border-b border-[#D9A441]/25 shrink-0">
          <div className="min-w-0">
            <h2 className="font-display text-lg sm:text-2xl font-bold text-[#FFF8E7] leading-tight">
              Equipment Locker
            </h2>
            <p className="text-[11px] sm:text-xs text-[#D8BE9A] mt-0.5 leading-snug">
              Unlock tournament strikers &amp; arenas with match coins
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg bg-[#351B0F] border border-[#F5C95B]/42 font-mono-tabular text-xs sm:text-sm font-bold text-[#FDE047]">
              <GoldCoinIcon className="w-4 h-4 shrink-0" />
              <span>{profile.coins}</span>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Locker"
              className="w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center rounded-xl bg-[#3A1E11] hover:bg-[#522B1A] border border-[#D9A441]/28 text-[#FFF8E7] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Tab Bar (mobile-safe single-line tabs with zero clipping) */}
        <div className="px-3.5 sm:px-5 pt-3 pb-2 shrink-0 bg-[#29140C]">
          <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#1A0D07] border border-[#D9A441]/25">
            {(
              [
                { id: 'strikers', label: 'Strikers', short: 'Strikers' },
                { id: 'boards', label: 'Arenas & Boards', short: 'Arenas' },
                { id: 'avatars', label: 'Avatars', short: 'Avatars' },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`min-h-[40px] px-2 sm:px-3 py-2 rounded-lg text-xs sm:text-sm font-bold transition-colors whitespace-nowrap cursor-pointer ${
                  tab === t.id
                    ? 'bg-[#F5C95B] text-[#221008]'
                    : 'text-[#E7D4B8] hover:bg-[#381D11]'
                }`}
              >
                <span className="sm:hidden">{t.short}</span>
                <span className="hidden sm:inline">{t.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Scrollable Catalog Content */}
        <div className="flex-1 overflow-y-auto px-3.5 sm:px-5 py-3 space-y-3">
          {tab === 'strikers' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {STRIKERS.map((item) => {
                const owned = profile.unlockedStrikers.includes(item.id);
                const equipped = profile.selectedStrikerId === item.id;
                const canAfford = profile.coins >= item.price;

                return (
                  <div
                    key={item.id}
                    className={`rounded-xl p-3.5 sm:p-4 border transition-colors flex flex-col justify-between gap-3 ${
                      equipped
                        ? 'bg-[#3E2012] border-[#F5C95B]/90 shadow-[0_0_20px_rgba(245,201,91,0.14)]'
                        : 'bg-[#32190E] border-[#D9A441]/26'
                    }`}
                  >
                    <div className="space-y-3">
                      <div className="flex items-start gap-3">
                        <div className="w-13 h-13 sm:w-14 sm:h-14 rounded-xl bg-[#1C0E08] border border-[#D9A441]/28 flex items-center justify-center shrink-0">
                          <StrikerSkinPreview skin={item.id} className="w-10 h-10 sm:w-11 sm:h-11" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="font-bold text-sm sm:text-[15px] text-[#FFF8E7] leading-snug">
                            {item.name}
                          </div>
                          <p className="text-xs text-[#DEC8A8] leading-snug mt-0.5 break-words">
                            {item.tagline}
                          </p>
                        </div>
                      </div>

                      <div className="space-y-1.5 pt-1">
                        <StatBar label="Force" value={item.stats.force} color="#F59E0B" />
                        <StatBar label="Aim" value={item.stats.aim} color="#38BDF8" />
                        <StatBar label="Time" value={item.stats.time} color="#10B981" />
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={!owned && !canAfford}
                      onClick={() => onSelectStriker(item.id)}
                      className={`w-full min-h-[42px] px-3 py-2 rounded-lg text-xs sm:text-[13px] font-bold flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer ${
                        equipped
                          ? 'bg-[#10B981]/22 text-[#6EE7B7] border border-[#10B981]/55'
                          : owned
                            ? 'bg-[#542D19] hover:bg-[#6A3920] text-[#FFF8E7] border border-[#D9A441]/35'
                            : canAfford
                              ? 'bg-[#F5C95B] hover:bg-[#FBD674] text-[#221008]'
                              : 'bg-[#22110A] text-[#9E8466] border border-white/10 cursor-not-allowed'
                      }`}
                    >
                      {equipped ? (
                        <>
                          <Check className="w-4 h-4 shrink-0" />
                          <span>Equipped</span>
                        </>
                      ) : owned ? (
                        <span>Equip Striker</span>
                      ) : (
                        <>
                          {!canAfford && <Lock className="w-3.5 h-3.5 shrink-0" />}
                          <GoldCoinIcon className="w-3.5 h-3.5 shrink-0" />
                          <span>Unlock · {item.price}</span>
                        </>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'boards' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {BOARD_THEMES.map((board) => {
                const owned = profile.unlockedBoards.includes(board.id);
                const equipped = profile.selectedBoardId === board.id;
                const canAfford = profile.coins >= board.price;

                return (
                  <div
                    key={board.id}
                    className={`rounded-xl p-3.5 sm:p-4 border transition-colors flex flex-col justify-between gap-3 ${
                      equipped
                        ? 'bg-[#3E2012] border-[#F5C95B]/90 shadow-[0_0_20px_rgba(245,201,91,0.14)]'
                        : 'bg-[#32190E] border-[#D9A441]/26'
                    }`}
                  >
                    <div className="space-y-2.5">
                      {/* Visual Board & Arena Swatch Preview */}
                      <div
                        className="h-24 rounded-lg border border-[#D9A441]/30 p-3 flex items-center justify-center relative overflow-hidden"
                        style={{ background: board.arenaBg }}
                      >
                        <div
                          className="w-16 h-16 rounded-lg p-1.5 shadow-lg"
                          style={{
                            background: `linear-gradient(135deg, ${board.frameGrad[0]}, ${board.frameGrad[2]})`,
                            border: `2px solid ${board.bezelColor}`,
                          }}
                        >
                          <div
                            className="w-full h-full rounded flex items-center justify-center"
                            style={{
                              background: `radial-gradient(circle, ${board.surfaceGrad[0]}, ${board.surfaceGrad[2]})`,
                            }}
                          >
                            <div
                              className="w-5 h-5 rounded-full border-2"
                              style={{
                                borderColor: board.markingPrimary,
                                backgroundColor: board.markingAccent,
                              }}
                            />
                          </div>
                        </div>
                      </div>

                      <div className="min-w-0">
                        <div className="font-bold text-sm sm:text-[15px] text-[#FFF8E7] leading-snug">
                          {board.name}
                        </div>
                        <p className="text-xs text-[#DEC8A8] leading-snug mt-0.5 break-words">
                          {board.tagline}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={!owned && !canAfford}
                      onClick={() => onSelectBoard(board.id)}
                      className={`w-full min-h-[42px] px-3 py-2 rounded-lg text-xs sm:text-[13px] font-bold flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer ${
                        equipped
                          ? 'bg-[#10B981]/22 text-[#6EE7B7] border border-[#10B981]/55'
                          : owned
                            ? 'bg-[#542D19] hover:bg-[#6A3920] text-[#FFF8E7] border border-[#D9A441]/35'
                            : canAfford
                              ? 'bg-[#F5C95B] hover:bg-[#FBD674] text-[#221008]'
                              : 'bg-[#22110A] text-[#9E8466] border border-white/10 cursor-not-allowed'
                      }`}
                    >
                      {equipped ? (
                        <>
                          <Check className="w-4 h-4 shrink-0" />
                          <span>Equipped</span>
                        </>
                      ) : owned ? (
                        <span>Equip Arena</span>
                      ) : (
                        <>
                          {!canAfford && <Lock className="w-3.5 h-3.5 shrink-0" />}
                          <GoldCoinIcon className="w-3.5 h-3.5 shrink-0" />
                          <span>Unlock · {board.price}</span>
                        </>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'avatars' && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 py-1">
              {AVATARS.map((av) => {
                const selected = profile.avatarId === av.id;
                return (
                  <button
                    key={av.id}
                    type="button"
                    onClick={() => onSelectAvatar(av.id)}
                    className={`rounded-xl p-3.5 sm:p-4 border flex flex-col items-center gap-2 transition-colors cursor-pointer ${
                      selected
                        ? 'bg-[#3E2012] border-[#F5C95B]'
                        : 'bg-[#32190E] border-[#D9A441]/25 hover:bg-[#3E2012]'
                    }`}
                  >
                    <PlayerAvatarSvg avatarId={av.id} className="w-14 h-14" />
                    <span className="text-xs font-bold text-[#FFF8E7] text-center">
                      {av.name}
                    </span>
                    <span className="text-[11px] text-[#D8BE9A]">
                      {selected ? 'Selected' : 'Select'}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
