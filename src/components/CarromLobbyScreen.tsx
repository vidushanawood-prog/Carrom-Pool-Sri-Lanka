import React from 'react';
import { Plus, Settings } from 'lucide-react';
import { LobbyAmbientCanvas } from './LobbyAmbientCanvas';
import {
  BoosterPacksArt,
  CarromCricketCardArt,
  CinemaPartyArt,
  ClassicCarromCardArt,
  ClubEagleArt,
  CrownCoinIcon,
  DiscPoolCardArt,
  DragonCoinArt,
  FilmReelArt,
  FreeRewardsArt,
  FreestyleCardArt,
  GemIcon,
  GiftBoxArt,
  LeaderboardPodiumArt,
  LevelStarBadge,
  LuckyShotArt,
  MailEnvelopeIcon,
  NavEquipmentIcon,
  NavEventsIcon,
  NavFriendsIcon,
  NavHomeIcon,
  NavShopIcon,
  NoAdsArt,
  PlayerAvatarArt,
  PrizeShopArt,
  RoyalShieldBadge,
  SpinWheelArt,
  StickerAlbumArt,
  TreasureChestArt,
} from './LobbyArtwork';
import { LobbyModals, LobbySecondaryTabView } from './LobbyModals';
import {
  formatCoins,
  formatCompactOfferTimer,
  formatDhm,
  formatHms,
  getUnreadInboxCount,
  LobbyModalId,
  LobbyState,
  LobbyTabId,
  SpinReward,
} from '../game/lobby';
import type {
  AiDifficulty,
  AvatarId,
  BoardThemeId,
  GameMode,
  GameVariant,
  StrikerSkinId,
} from '../game/types';

interface CarromLobbyScreenProps {
  lobby: LobbyState;
  activeTab: LobbyTabId;
  activeModal: LobbyModalId;
  selectedPlayVariant: GameVariant;
  isEventMode: boolean;
  muted: boolean;
  onTabChange: (tab: LobbyTabId) => void;
  onOpenModal: (modal: LobbyModalId) => void;
  onOpenPlayMode: (variant: GameVariant, isEvent?: boolean) => void;
  onToggleMute: () => void;
  onResetLobbyDemo: () => void;
  onClaimFreeReward: () => { coinsEarned: number; gemsEarned: number; claimed: boolean };
  onClaimGiftBox: () => { coinsEarned: number; gemsEarned: number; claimed: boolean };
  onClaimInbox: (id: string) => void;
  onClaimPassMilestone: () => void;
  onSpinComplete: (segmentIndex: number) => { reward: SpinReward; spun: boolean };
  onOpenChest: (chestId: number) => void;
  onGrantBundle: (coins: number, gems: number, costGems?: number) => boolean;
  onBuyNoAds: () => boolean;
  onSelectStriker: (id: StrikerSkinId) => void;
  onSelectBoard: (id: BoardThemeId) => void;
  onSelectAvatar: (id: AvatarId) => void;
  onLaunchMatch: (variant: GameVariant, mode: GameMode, difficulty: AiDifficulty) => void;
}

export const CarromLobbyScreen: React.FC<CarromLobbyScreenProps> = ({
  lobby,
  activeTab,
  activeModal,
  selectedPlayVariant,
  isEventMode,
  muted,
  onTabChange,
  onOpenModal,
  onOpenPlayMode,
  onToggleMute,
  onResetLobbyDemo,
  onClaimFreeReward,
  onClaimGiftBox,
  onClaimInbox,
  onClaimPassMilestone,
  onSpinComplete,
  onOpenChest,
  onGrantBundle,
  onBuyNoAds,
  onSelectStriker,
  onSelectBoard,
  onSelectAvatar,
  onLaunchMatch,
}) => {
  const unreadMail = getUnreadInboxCount(lobby);
  const readyChests = lobby.chests.map((c) => !c.opened);

  const navTabs: { id: LobbyTabId; label: string; badge?: number }[] = [
    { id: 'home', label: 'Home' },
    { id: 'friends', label: 'Friends' },
    { id: 'equipment', label: 'Equipment' },
    { id: 'events', label: 'Events', badge: lobby.eventsBadgeCount },
    { id: 'shop', label: 'Shop' },
  ];

  return (
    <div className="fixed inset-0 h-dvh w-screen overflow-hidden flex flex-col select-none bg-[#2D0906]">
      {/* 1. TOP WOOD & GOLD HEADER BAR */}
      <header className="wood-plank-header relative z-20 w-full shrink-0">
        <div className="w-full max-w-[960px] mx-auto px-2.5 sm:px-5 h-[56px] sm:h-[64px] flex items-center justify-between gap-2">
          {/* Left: Avatar + Lv. 9 Star Badge, Settings Gear (!), Mail/Inbox (red badge) */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onOpenModal('profile')}
              aria-label={`Player Profile Lv. ${lobby.level}`}
              className="relative w-10 h-10 sm:w-11 sm:h-11 rounded-md border-2 border-[#E7BC78] bg-[#A4CCF8] shadow-[0_3px_6px_rgba(0,0,0,0.48)] hover:brightness-105 active:scale-95 transition-transform cursor-pointer shrink-0"
            >
              <PlayerAvatarArt className="w-full h-full rounded-[4px]" />
              <div className="absolute -top-1.5 -right-2.5 pointer-events-none">
                <LevelStarBadge level={lobby.level} className="w-6 h-6 sm:w-7 sm:h-7" />
              </div>
              <span className="sr-only">Lv. {lobby.level}</span>
            </button>

            <button
              type="button"
              onClick={() => onOpenModal('settings')}
              aria-label="Settings"
              className="relative w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-gradient-to-b from-[#9E673D] to-[#6E3E1E] border border-[#512810] shadow-[inset_0_1px_0_rgba(255,226,184,0.45),0_2px_5px_rgba(0,0,0,0.45)] flex items-center justify-center text-[#FFF6E5] hover:brightness-110 active:scale-95 transition-transform cursor-pointer shrink-0"
            >
              <Settings className="w-5 h-5 drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)]" />
              {lobby.settingsAlert && (
                <span
                  aria-label="Settings alert"
                  className="absolute -top-1 -right-1 w-[18px] h-[18px] rounded-full bg-gradient-to-b from-[#FF3B47] to-[#BE111F] border-[1.5px] border-white text-[10px] font-black text-white flex items-center justify-center shadow"
                >
                  !
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => onOpenModal('inbox')}
              aria-label="Mail Inbox"
              className="relative w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-gradient-to-b from-[#9E673D] to-[#6E3E1E] border border-[#512810] shadow-[inset_0_1px_0_rgba(255,226,184,0.45),0_2px_5px_rgba(0,0,0,0.45)] flex items-center justify-center hover:brightness-110 active:scale-95 transition-transform cursor-pointer shrink-0"
            >
              <MailEnvelopeIcon className="w-[22px] h-[17px] drop-shadow-[0_1px_2px_rgba(0,0,0,0.5)]" />
              {unreadMail > 0 && (
                <span
                  aria-label={`${unreadMail} unread mail`}
                  className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-gradient-to-b from-[#FF3B47] to-[#BE111F] border-[1.5px] border-white text-[10px] font-black text-white flex items-center justify-center shadow font-mono-tabular"
                >
                  {unreadMail}
                </span>
              )}
            </button>
          </div>

          {/* Right: Gems Counter (16 +) and Coins Counter (10,447 +) */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Gems Pill */}
            <div className="relative flex items-center bg-gradient-to-b from-[#492311] to-[#2E1308] border border-[#B07A48]/70 rounded-full pl-5 sm:pl-6 pr-1 py-0.5 shadow-[inset_0_2px_4px_rgba(0,0,0,0.7),0_2px_4px_rgba(0,0,0,0.4)] min-w-[82px] sm:min-w-[98px] justify-between">
              <div className="absolute -left-2.5 top-1/2 -translate-y-1/2 pointer-events-none">
                <GemIcon className="w-7 h-7 sm:w-8 sm:h-8 drop-shadow-[0_2px_4px_rgba(0,0,0,0.65)]" />
              </div>
              <span
                data-testid="lobby-gems-count"
                className="text-xs sm:text-sm font-extrabold text-white font-mono-tabular px-1.5 lobby-text-shadow"
              >
                {lobby.gems}
              </span>
              <button
                type="button"
                onClick={() => onTabChange('shop')}
                aria-label="Add Gems"
                className="w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-gradient-to-b from-[#98F146] via-[#5AC91B] to-[#348A0A] border border-[#D8FF9B] shadow-[0_2px_4px_rgba(0,0,0,0.5)] flex items-center justify-center text-white hover:brightness-110 active:scale-95 transition-transform cursor-pointer shrink-0"
              >
                <Plus className="w-4 h-4 stroke-[3.2]" />
              </button>
            </div>

            {/* Coins Pill */}
            <div className="relative flex items-center bg-gradient-to-b from-[#492311] to-[#2E1308] border border-[#B07A48]/70 rounded-full pl-6 sm:pl-7 pr-1 py-0.5 shadow-[inset_0_2px_4px_rgba(0,0,0,0.7),0_2px_4px_rgba(0,0,0,0.4)] min-w-[106px] sm:min-w-[126px] justify-between">
              <div className="absolute -left-2 top-1/2 -translate-y-1/2 pointer-events-none">
                <CrownCoinIcon className="w-7 h-7 sm:w-8 sm:h-8 drop-shadow-[0_2px_4px_rgba(0,0,0,0.65)]" />
              </div>
              <span
                data-testid="lobby-coins-count"
                className="text-xs sm:text-sm font-extrabold text-white font-mono-tabular px-1.5 lobby-text-shadow whitespace-nowrap"
              >
                {formatCoins(lobby.coins)}
              </span>
              <button
                type="button"
                onClick={() => onTabChange('shop')}
                aria-label="Add Coins"
                className="w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-gradient-to-b from-[#98F146] via-[#5AC91B] to-[#348A0A] border border-[#D8FF9B] shadow-[0_2px_4px_rgba(0,0,0,0.5)] flex items-center justify-center text-white hover:brightness-110 active:scale-95 transition-transform cursor-pointer shrink-0"
              >
                <Plus className="w-4 h-4 stroke-[3.2]" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* CENTER WARM MAHOGANY / CRIMSON ARENA WITH HTML5 CANVAS AMBIENT GLOW */}
      <main className="relative flex-1 min-h-0 w-full flex flex-col overflow-hidden">
        <LobbyAmbientCanvas />

        <div className="relative z-10 flex-1 min-h-0 w-full flex flex-col">
          {activeTab === 'home' ? (
            <div className="w-full max-w-[820px] mx-auto flex-1 min-h-0 flex flex-col px-2 sm:px-5 pt-3.5 sm:pt-4 pb-1.5">
              {/* 2. TOP QUICK-ACTION CARDS ROW (3 COLUMNS) */}
              <section
                aria-label="Quick Actions"
                className="grid grid-cols-3 gap-1.5 sm:gap-3 shrink-0"
              >
                {/* Card 1: Free Rewards */}
                <button
                  type="button"
                  onClick={() => onOpenModal('free_rewards')}
                  className="wood-action-card relative rounded-xl pt-3 pb-1.5 px-1 sm:px-2 flex flex-col items-center justify-center text-center hover:brightness-110 active:scale-[0.98] transition-transform cursor-pointer min-h-[54px] sm:min-h-[62px]"
                >
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 pointer-events-none">
                    <FreeRewardsArt className="w-11 h-7" />
                  </div>
                  {lobby.freeRewardsLeft > 0 && (
                    <span
                      data-testid="free-rewards-badge"
                      className="absolute -top-2 -right-1 min-w-[20px] h-[20px] px-1 rounded-full bg-gradient-to-b from-[#FF3B47] to-[#BE111F] border-[1.5px] border-white text-[11px] font-black text-white flex items-center justify-center shadow font-mono-tabular"
                    >
                      {lobby.freeRewardsLeft}
                    </span>
                  )}
                  <span className="text-[11px] sm:text-sm font-extrabold text-white lobby-text-shadow leading-tight whitespace-nowrap">
                    Free Rewards
                  </span>
                  <span className="text-[10px] sm:text-xs font-bold text-[#FFE27A] lobby-text-shadow leading-tight whitespace-nowrap">
                    {lobby.freeRewardsLeft > 0 ? 'Collect Now!' : 'Claimed Today'}
                  </span>
                </button>

                {/* Card 2: Lucky Shot */}
                <button
                  type="button"
                  onClick={() => onOpenModal('lucky_shot')}
                  className="wood-action-card relative rounded-xl pt-3 pb-1.5 px-1 sm:px-2 flex flex-col items-center justify-center text-center hover:brightness-110 active:scale-[0.98] transition-transform cursor-pointer min-h-[54px] sm:min-h-[62px]"
                >
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 pointer-events-none">
                    <LuckyShotArt className="w-7 h-7 drop-shadow-[0_2px_4px_rgba(0,0,0,0.55)]" />
                  </div>
                  <span className="text-[11px] sm:text-sm font-extrabold text-white lobby-text-shadow leading-tight whitespace-nowrap">
                    Lucky Shot
                  </span>
                  <span className="text-[9px] sm:text-xs font-bold text-[#FBE0A3] lobby-text-shadow leading-tight font-mono-tabular whitespace-nowrap">
                    In {formatHms(lobby.luckyShotSec)}
                  </span>
                </button>

                {/* Card 3: Leaderboards */}
                <button
                  type="button"
                  onClick={() => onOpenModal('leaderboards')}
                  className="wood-action-card relative rounded-xl pt-3 pb-1.5 px-1 sm:px-2 flex flex-col items-center justify-center text-center hover:brightness-110 active:scale-[0.98] transition-transform cursor-pointer min-h-[54px] sm:min-h-[62px]"
                >
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 pointer-events-none">
                    <LeaderboardPodiumArt className="w-9 h-7 drop-shadow-[0_2px_4px_rgba(0,0,0,0.55)]" />
                  </div>
                  <span className="text-[11px] sm:text-sm font-extrabold text-white lobby-text-shadow leading-tight whitespace-nowrap">
                    Leaderboards
                  </span>
                  <span className="text-[8.5px] sm:text-xs font-bold text-[#FBE0A3] lobby-text-shadow leading-tight font-mono-tabular whitespace-nowrap">
                    Ends in: {formatDhm(lobby.leaderboardSec)}
                  </span>
                </button>
              </section>

              {/* 3. CENTER ARENA: LEFT RAIL + COLLECT REWARDS & 4 MODE CARDS + RIGHT RAIL */}
              <section
                aria-label="Carrom Royal Game Modes"
                className="flex-1 min-h-0 grid grid-cols-[56px_1fr_56px] sm:grid-cols-[84px_1fr_84px] gap-1.5 sm:gap-4 items-start pt-2.5 sm:pt-4"
              >
                {/* LEFT RAIL: Gift Box, Prize Shop, 3 Timed Offers */}
                <div className="flex flex-col items-center gap-2 sm:gap-2.5">
                  {/* Free Gift Box */}
                  <button
                    type="button"
                    onClick={() => onOpenModal('gift_box')}
                    aria-label="Free Gift Box"
                    className="relative flex flex-col items-center group cursor-pointer active:scale-95 transition-transform"
                  >
                    <GiftBoxArt className="w-10 h-10 sm:w-12 sm:h-12 drop-shadow-[0_4px_6px_rgba(0,0,0,0.55)] group-hover:scale-105 transition-transform" />
                    {lobby.freeGiftAvailable && (
                      <span className="absolute -top-0.5 right-0 w-[18px] h-[18px] rounded-full bg-gradient-to-b from-[#5EEB34] to-[#1A9E16] border-[1.5px] border-white text-[10px] font-black text-white flex items-center justify-center shadow">
                        1
                      </span>
                    )}
                    <span className="-mt-1 px-1.5 py-[1px] rounded bg-[#2B1208]/90 border border-[#C68642]/60 text-[9.5px] sm:text-[10.5px] font-extrabold text-[#9BF86F] lobby-text-shadow whitespace-nowrap">
                      Free
                    </span>
                  </button>

                  {/* PRIZE SHOP */}
                  <button
                    type="button"
                    onClick={() => onOpenModal('prize_shop')}
                    aria-label="Prize Shop"
                    className="relative flex flex-col items-center group cursor-pointer active:scale-95 transition-transform"
                  >
                    <PrizeShopArt className="w-11 h-11 sm:w-12 sm:h-12 drop-shadow-[0_4px_6px_rgba(0,0,0,0.55)] group-hover:scale-105 transition-transform" />
                    <span className="-mt-1.5 min-w-[24px] px-1.5 py-[1px] rounded-md bg-[#12163A] border border-[#F59E0B] text-[10px] font-black text-white text-center font-mono-tabular">
                      {lobby.prizePoints}
                    </span>
                  </button>

                  {/* Timed Badge 1: 1d 21h */}
                  <button
                    type="button"
                    onClick={() => onOpenModal('offer_dragon')}
                    aria-label={`Dragon Bundle ${formatCompactOfferTimer(lobby.dragonOfferSec)}`}
                    className="relative flex flex-col items-center group cursor-pointer active:scale-95 transition-transform"
                  >
                    <div className="w-12 h-11 sm:w-14 sm:h-12 rounded-xl bg-gradient-to-b from-[#7E4721] to-[#4A220D] border border-[#C48242] shadow-[0_3px_8px_rgba(0,0,0,0.55)] flex items-center justify-center group-hover:brightness-110">
                      <DragonCoinArt className="w-9 h-9 sm:w-10 sm:h-10" />
                    </div>
                    <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-gradient-to-b from-[#FF3B47] to-[#BE111F] border border-white text-[9px] font-black text-white flex items-center justify-center">
                      !
                    </span>
                    <span className="-mt-1.5 px-1.5 py-[1px] rounded bg-[#643216] border border-[#D49654]/70 text-[9px] sm:text-[10px] font-bold text-[#FFF5DD] font-mono-tabular whitespace-nowrap">
                      {formatCompactOfferTimer(lobby.dragonOfferSec)}
                    </span>
                  </button>

                  {/* Timed Badge 2: 1w 21h */}
                  <button
                    type="button"
                    onClick={() => onOpenModal('offer_packs')}
                    aria-label={`Card Packs ${formatCompactOfferTimer(lobby.packOfferSec)}`}
                    className="relative flex flex-col items-center group cursor-pointer active:scale-95 transition-transform"
                  >
                    <div className="w-12 h-11 sm:w-14 sm:h-12 rounded-xl bg-gradient-to-b from-[#7E4721] to-[#4A220D] border border-[#C48242] shadow-[0_3px_8px_rgba(0,0,0,0.55)] flex items-center justify-center group-hover:brightness-110">
                      <BoosterPacksArt className="w-9 h-9 sm:w-10 sm:h-10" />
                    </div>
                    <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-gradient-to-b from-[#FF3B47] to-[#BE111F] border border-white text-[9px] font-black text-white flex items-center justify-center">
                      !
                    </span>
                    <span className="-mt-1.5 px-1.5 py-[1px] rounded bg-[#643216] border border-[#D49654]/70 text-[9px] sm:text-[10px] font-bold text-[#FFF5DD] font-mono-tabular whitespace-nowrap">
                      {formatCompactOfferTimer(lobby.packOfferSec)}
                    </span>
                  </button>

                  {/* Timed Badge 3: 2d 21h */}
                  <button
                    type="button"
                    onClick={() => onOpenModal('offer_cinema_pass')}
                    aria-label={`Cinema Offer ${formatCompactOfferTimer(lobby.cinemaOfferSec)}`}
                    className="relative flex flex-col items-center group cursor-pointer active:scale-95 transition-transform"
                  >
                    <div className="w-12 h-11 sm:w-14 sm:h-12 rounded-xl bg-gradient-to-b from-[#7E4721] to-[#4A220D] border border-[#C48242] shadow-[0_3px_8px_rgba(0,0,0,0.55)] flex items-center justify-center group-hover:brightness-110">
                      <FilmReelArt className="w-9 h-9 sm:w-10 sm:h-10" />
                    </div>
                    <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-gradient-to-b from-[#FF3B47] to-[#BE111F] border border-white text-[9px] font-black text-white flex items-center justify-center">
                      !
                    </span>
                    <span className="-mt-1.5 px-1.5 py-[1px] rounded bg-[#643216] border border-[#D49654]/70 text-[9px] sm:text-[10px] font-bold text-[#FFF5DD] font-mono-tabular whitespace-nowrap">
                      {formatCompactOfferTimer(lobby.cinemaOfferSec)}
                    </span>
                  </button>
                </div>

                {/* CENTER COLUMN: GOLDEN COLLECT REWARDS BANNER + 4 WOOD-BORDERED MODE CARDS */}
                <div className="flex flex-col items-center w-full max-w-[460px] mx-auto gap-3 sm:gap-3.5 pt-2 sm:pt-3">
                  {/* Golden Collect Rewards Banner with Shield Emblem */}
                  <button
                    type="button"
                    onClick={() => onOpenModal('collect_rewards')}
                    className="gold-quilted-banner w-full h-[46px] sm:h-[54px] rounded-xl px-3 sm:px-4 flex items-center justify-center relative hover:brightness-105 active:scale-[0.98] transition-transform cursor-pointer"
                  >
                    <div className="absolute left-2.5 sm:left-3.5 top-1/2 -translate-y-1/2">
                      <RoyalShieldBadge className="w-8 h-8 sm:w-10 sm:h-10 drop-shadow-[0_2px_4px_rgba(0,0,0,0.4)]" />
                    </div>
                    <span className="text-base sm:text-xl font-black text-white tracking-tight lobby-text-shadow pl-5">
                      Collect Rewards
                    </span>
                  </button>

                  {/* Four Large Wood-Bordered Mode Buttons Stacked Vertically */}
                  <div className="w-full flex flex-col gap-2.5 sm:gap-3 pt-1 sm:pt-2">
                    {/* 1. Play Disc Pool (Blue) */}
                    <button
                      type="button"
                      onClick={() => onOpenPlayMode('disc_pool', false)}
                      className="wood-mode-frame w-full rounded-xl p-[5px] sm:p-[6px] group hover:brightness-110 active:scale-[0.98] transition-transform cursor-pointer"
                    >
                      <div className="relative h-[68px] sm:h-[82px] rounded-lg bg-gradient-to-r from-[#1D54AD] via-[#174699] to-[#0D2E73] border border-[#5FA2FF]/45 px-3.5 sm:px-5 flex items-center justify-between overflow-visible shadow-[inset_0_2px_0_rgba(147,197,253,0.45),inset_0_-3px_6px_rgba(4,16,52,0.7)]">
                        <div className="text-left leading-[1.08] z-10">
                          <div className="text-[19px] sm:text-2xl font-black text-white lobby-text-shadow">
                            Play
                          </div>
                          <div className="text-[18px] sm:text-2xl font-black text-white lobby-text-shadow whitespace-nowrap">
                            Disc Pool
                          </div>
                        </div>
                        <div className="relative -mr-2 sm:-mr-1 -my-3 group-hover:scale-105 transition-transform">
                          <DiscPoolCardArt className="w-[104px] h-[76px] sm:w-[126px] sm:h-[90px] drop-shadow-[0_6px_8px_rgba(0,0,0,0.55)]" />
                        </div>
                      </div>
                    </button>

                    {/* 2. Play Carrom (Emerald Green) */}
                    <button
                      type="button"
                      onClick={() => onOpenPlayMode('classic', false)}
                      className="wood-mode-frame w-full rounded-xl p-[5px] sm:p-[6px] group hover:brightness-110 active:scale-[0.98] transition-transform cursor-pointer"
                    >
                      <div className="relative h-[68px] sm:h-[82px] rounded-lg bg-gradient-to-r from-[#1A8452] via-[#136E43] to-[#0B4B2C] border border-[#6EE7B7]/45 px-3.5 sm:px-5 flex items-center justify-between overflow-visible shadow-[inset_0_2px_0_rgba(167,243,208,0.4),inset_0_-3px_6px_rgba(4,34,18,0.7)]">
                        <div className="text-left leading-[1.08] z-10">
                          <div className="text-[19px] sm:text-2xl font-black text-white lobby-text-shadow">
                            Play
                          </div>
                          <div className="text-[18px] sm:text-2xl font-black text-white lobby-text-shadow whitespace-nowrap">
                            Carrom
                          </div>
                        </div>
                        <div className="relative -mr-2 sm:-mr-1 -my-3 group-hover:scale-105 transition-transform">
                          <ClassicCarromCardArt className="w-[104px] h-[76px] sm:w-[126px] sm:h-[90px] drop-shadow-[0_6px_8px_rgba(0,0,0,0.55)]" />
                        </div>
                      </div>
                    </button>

                    {/* 3. Play Freestyle (Amber/Gold) */}
                    <button
                      type="button"
                      onClick={() => onOpenPlayMode('freestyle', false)}
                      className="wood-mode-frame w-full rounded-xl p-[5px] sm:p-[6px] group hover:brightness-110 active:scale-[0.98] transition-transform cursor-pointer"
                    >
                      <div className="relative h-[68px] sm:h-[82px] rounded-lg bg-gradient-to-r from-[#E59E31] via-[#CC7D1A] to-[#9E520B] border border-[#FDE68A]/55 px-3.5 sm:px-5 flex items-center justify-between overflow-visible shadow-[inset_0_2px_0_rgba(254,243,199,0.5),inset_0_-3px_6px_rgba(78,34,4,0.7)]">
                        <div className="text-left leading-[1.08] z-10">
                          <div className="text-[19px] sm:text-2xl font-black text-white lobby-text-shadow">
                            Play
                          </div>
                          <div className="text-[18px] sm:text-2xl font-black text-white lobby-text-shadow whitespace-nowrap">
                            Freestyle
                          </div>
                        </div>
                        <div className="relative -mr-2 sm:-mr-1 -my-3 group-hover:scale-105 transition-transform">
                          <FreestyleCardArt className="w-[104px] h-[76px] sm:w-[126px] sm:h-[90px] drop-shadow-[0_6px_8px_rgba(0,0,0,0.55)]" />
                        </div>
                      </div>
                    </button>

                    {/* 4. Play Event (Royal Blue + CARROM CRICKET badge) */}
                    <button
                      type="button"
                      onClick={() => onOpenPlayMode('freestyle', true)}
                      className="wood-mode-frame w-full rounded-xl p-[5px] sm:p-[6px] group hover:brightness-110 active:scale-[0.98] transition-transform cursor-pointer"
                    >
                      <div className="relative h-[68px] sm:h-[82px] rounded-lg bg-gradient-to-r from-[#2352F0] via-[#1B3FD1] to-[#112396] border border-[#93C5FD]/50 px-3.5 sm:px-5 flex items-center justify-between overflow-visible shadow-[inset_0_2px_0_rgba(191,219,254,0.45),inset_0_-3px_6px_rgba(8,14,72,0.75)]">
                        <div className="text-left leading-[1.08] z-10">
                          <div className="text-[19px] sm:text-2xl font-black text-white lobby-text-shadow">
                            Play
                          </div>
                          <div className="text-[18px] sm:text-2xl font-black text-white lobby-text-shadow whitespace-nowrap">
                            Event
                          </div>
                        </div>
                        <div className="relative -mr-1.5 sm:mr-0 -my-2 group-hover:scale-105 transition-transform">
                          <CarromCricketCardArt className="w-[106px] h-[72px] sm:w-[128px] sm:h-[84px] drop-shadow-[0_6px_8px_rgba(0,0,0,0.55)]" />
                        </div>
                      </div>
                    </button>
                  </div>
                </div>

                {/* RIGHT RAIL: SPIN, Chests, NO ADS!, CINEMA Party, CLUB, ALBUM */}
                <div className="flex flex-col items-center gap-1.5 sm:gap-2">
                  {/* SPIN */}
                  <button
                    type="button"
                    onClick={() => onOpenModal('spin')}
                    aria-label="Spin Wheel"
                    className="relative flex flex-col items-center group cursor-pointer active:scale-95 transition-transform"
                  >
                    <SpinWheelArt className="w-10 h-10 sm:w-12 sm:h-12 drop-shadow-[0_4px_6px_rgba(0,0,0,0.55)] group-hover:rotate-12 transition-transform" />
                    <span className="-mt-2 px-2 py-[1px] rounded bg-gradient-to-b from-[#EF4444] to-[#991B1B] border border-[#FDE047] text-[9.5px] sm:text-[10.5px] font-black text-white tracking-wide shadow">
                      SPIN
                    </span>
                  </button>

                  {/* Chests */}
                  <button
                    type="button"
                    onClick={() => onOpenModal('chests')}
                    aria-label="Chests"
                    className="relative flex flex-col items-center group cursor-pointer active:scale-95 transition-transform"
                  >
                    <TreasureChestArt className="w-10 h-9 sm:w-12 sm:h-10 drop-shadow-[0_4px_6px_rgba(0,0,0,0.55)] group-hover:scale-105 transition-transform" />
                    <div className="-mt-1 px-1.5 py-[2px] rounded bg-[#562912] border border-[#C48242] flex items-center gap-[3px]">
                      {readyChests.map((isReady, idx) => (
                        <span
                          key={idx}
                          className={`w-[7px] h-[7px] rounded-full border border-[#1E3A8A] ${
                            isReady ? 'bg-[#38BDF8]' : 'bg-[#3A2013]'
                          }`}
                        />
                      ))}
                    </div>
                    <span className="text-[8.5px] sm:text-[9.5px] font-extrabold text-[#FCE179] lobby-text-shadow leading-tight mt-0.5">
                      Chests
                    </span>
                  </button>

                  {/* NO ADS! */}
                  <button
                    type="button"
                    onClick={() => onOpenModal('no_ads')}
                    aria-label="NO ADS!"
                    className="relative flex flex-col items-center group cursor-pointer active:scale-95 transition-transform"
                  >
                    <NoAdsArt className="w-10 h-10 sm:w-11 sm:h-11 drop-shadow-[0_4px_6px_rgba(0,0,0,0.55)] group-hover:scale-105 transition-transform" />
                    <span className="-mt-1.5 text-[8.5px] sm:text-[10px] font-black text-[#FDE047] lobby-text-shadow whitespace-nowrap">
                      NO ADS!
                    </span>
                  </button>

                  {/* CINEMA Party */}
                  <button
                    type="button"
                    onClick={() => onOpenModal('cinema_party')}
                    aria-label="CINEMA Party"
                    className="relative flex flex-col items-center group cursor-pointer active:scale-95 transition-transform"
                  >
                    <CinemaPartyArt className="w-10 h-9 sm:w-11 sm:h-10 drop-shadow-[0_4px_6px_rgba(0,0,0,0.55)] group-hover:scale-105 transition-transform" />
                    <span className="-mt-1.5 px-1 py-[1px] rounded bg-gradient-to-b from-[#B91C1C] to-[#7F1D1D] border border-[#FDE047] text-[7px] sm:text-[8.5px] font-black text-[#FFF7D6] leading-tight text-center whitespace-nowrap">
                      CINEMA Party
                    </span>
                  </button>

                  {/* CLUB */}
                  <button
                    type="button"
                    onClick={() => onOpenModal('club')}
                    aria-label="Club"
                    className="relative flex flex-col items-center group cursor-pointer active:scale-95 transition-transform"
                  >
                    <ClubEagleArt className="w-10 h-10 sm:w-11 sm:h-11 drop-shadow-[0_4px_6px_rgba(0,0,0,0.55)] group-hover:scale-105 transition-transform" />
                    <span className="-mt-2 px-2 py-[1px] rounded bg-gradient-to-b from-[#DC2626] to-[#991B1B] border border-[#FDE047] text-[9px] sm:text-[10px] font-black text-white shadow">
                      CLUB
                    </span>
                  </button>

                  {/* ALBUM */}
                  <button
                    type="button"
                    onClick={() => onOpenModal('album')}
                    aria-label="Album"
                    className="relative flex flex-col items-center group cursor-pointer active:scale-95 transition-transform"
                  >
                    <StickerAlbumArt className="w-10 h-10 sm:w-11 sm:h-11 drop-shadow-[0_4px_6px_rgba(0,0,0,0.55)] group-hover:scale-105 transition-transform" />
                    <span className="-mt-2 px-1.5 py-[1px] rounded bg-gradient-to-b from-[#DC2626] to-[#991B1B] border border-[#FDE047] text-[9px] sm:text-[10px] font-black text-white shadow">
                      ALBUM
                    </span>
                  </button>
                </div>
              </section>
            </div>
          ) : (
            <LobbySecondaryTabView
              tab={activeTab}
              lobby={lobby}
              onSelectStriker={onSelectStriker}
              onSelectBoard={onSelectBoard}
              onGrantBundle={onGrantBundle}
              onLaunchVariant={onOpenPlayMode}
            />
          )}
        </div>
      </main>

      {/* 4. BOTTOM WOOD NAVIGATION BAR (5 TABS) */}
      <nav
        aria-label="Primary Lobby Navigation"
        className="wood-plank-footer relative z-20 w-full shrink-0"
      >
        <div className="w-full max-w-[960px] mx-auto grid grid-cols-5 h-[62px] sm:h-[68px]">
          {navTabs.map((t, index) => {
            const isActive = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => onTabChange(t.id)}
                className={`relative flex flex-col items-center justify-center gap-0.5 transition-all cursor-pointer ${
                  index > 0 ? 'border-l border-[#3D1C0B]/70' : ''
                } ${
                  isActive
                    ? 'bg-gradient-to-b from-[#FFE656] via-[#F7B61D] to-[#D6810A] shadow-[inset_0_2px_0_rgba(255,255,220,0.85),inset_0_-3px_4px_rgba(140,70,4,0.6)]'
                    : 'hover:bg-[#A66C42]/25'
                }`}
              >
                <div className="relative flex items-center justify-center">
                  {t.id === 'home' && <NavHomeIcon active={isActive} className="w-7 h-7 sm:w-8 sm:h-8" />}
                  {t.id === 'friends' && <NavFriendsIcon active={isActive} className="w-7 h-7 sm:w-8 sm:h-8" />}
                  {t.id === 'equipment' && <NavEquipmentIcon active={isActive} className="w-7 h-7 sm:w-8 sm:h-8" />}
                  {t.id === 'events' && <NavEventsIcon active={isActive} className="w-7 h-7 sm:w-8 sm:h-8" />}
                  {t.id === 'shop' && <NavShopIcon active={isActive} className="w-7 h-7 sm:w-8 sm:h-8" />}

                  {typeof t.badge === 'number' && t.badge > 0 && (
                    <span
                      data-testid="events-tab-badge"
                      className="absolute -top-1 -right-2.5 min-w-[18px] h-[18px] px-1 rounded-full bg-gradient-to-b from-[#FF3B47] to-[#BE111F] border-[1.5px] border-white text-[10px] font-black text-white flex items-center justify-center shadow font-mono-tabular"
                    >
                      {t.badge}
                    </span>
                  )}
                </div>
                <span
                  className={`text-[10.5px] sm:text-xs font-extrabold leading-none whitespace-nowrap ${
                    isActive
                      ? 'text-[#3B1805] drop-shadow-[0_1px_0_rgba(255,244,190,0.65)]'
                      : 'text-[#F6DCBA] lobby-text-shadow'
                  }`}
                >
                  {t.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* INTERACTIVE LOBBY MODALS */}
      <LobbyModals
        activeModal={activeModal}
        selectedPlayVariant={selectedPlayVariant}
        isEventMode={isEventMode}
        lobby={lobby}
        muted={muted}
        onClose={() => onOpenModal(null)}
        onToggleMute={onToggleMute}
        onResetLobbyDemo={onResetLobbyDemo}
        onClaimFreeReward={onClaimFreeReward}
        onClaimGiftBox={onClaimGiftBox}
        onClaimInbox={onClaimInbox}
        onClaimPassMilestone={onClaimPassMilestone}
        onSpinComplete={onSpinComplete}
        onOpenChest={onOpenChest}
        onGrantBundle={onGrantBundle}
        onBuyNoAds={onBuyNoAds}
        onSelectAvatar={onSelectAvatar}
        onLaunchMatch={onLaunchMatch}
      />
    </div>
  );
};
