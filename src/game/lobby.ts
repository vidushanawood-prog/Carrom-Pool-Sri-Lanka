import type { AiDifficulty, AvatarId, BoardThemeId, GameMode, GameVariant, StrikerSkinId } from './types';

export const LOBBY_STORAGE_KEY = 'carrom_royal_lobby_v1';

export type LobbyTabId = 'home' | 'friends' | 'equipment' | 'events' | 'shop';

export type LobbyModalId =
  | null
  | 'profile'
  | 'settings'
  | 'inbox'
  | 'free_rewards'
  | 'lucky_shot'
  | 'leaderboards'
  | 'collect_rewards'
  | 'gift_box'
  | 'prize_shop'
  | 'offer_dragon'
  | 'offer_packs'
  | 'offer_cinema_pass'
  | 'spin'
  | 'chests'
  | 'no_ads'
  | 'cinema_party'
  | 'club'
  | 'album'
  | 'play_mode';

export interface InboxMessage {
  id: string;
  title: string;
  body: string;
  coins: number;
  gems: number;
  claimed: boolean;
}

export interface ChestSlot {
  id: number;
  name: string;
  tier: 'silver' | 'gold' | 'royal';
  ready: boolean;
  opened: boolean;
  coins: number;
  gems: number;
}

export interface SpinReward {
  id: string;
  label: string;
  coins: number;
  gems: number;
  prizePoints: number;
  color: string;
}

export interface LobbyState {
  playerName: string;
  level: number;
  xp: number;
  gems: number;
  coins: number;
  prizePoints: number;
  avatarId: AvatarId;
  selectedStrikerId: StrikerSkinId;
  unlockedStrikers: StrikerSkinId[];
  selectedBoardId: BoardThemeId;
  unlockedBoards: BoardThemeId[];
  /** Badges & claimable items */
  settingsAlert: boolean;
  freeRewardsLeft: number;
  freeGiftAvailable: boolean;
  passRewardsClaimed: number;
  passRewardsTotal: number;
  eventsBadgeCount: number;
  noAdsOwned: boolean;
  freeSpinsLeft: number;
  inbox: InboxMessage[];
  chests: ChestSlot[];
  /** Remaining countdowns in seconds (anchored to reference timings) */
  luckyShotSec: number;
  leaderboardSec: number;
  dragonOfferSec: number;
  packOfferSec: number;
  cinemaOfferSec: number;
  /** Preferred quick-match settings */
  lastMode: GameMode;
  lastDifficulty: AiDifficulty;
  lastVariant: GameVariant;
}

export const SPIN_SEGMENTS: readonly SpinReward[] = [
  { id: 'c250', label: '250 Coins', coins: 250, gems: 0, prizePoints: 10, color: '#1F6ED4' },
  { id: 'g3', label: '3 Gems', coins: 0, gems: 3, prizePoints: 15, color: '#F59E0B' },
  { id: 'c500', label: '500 Coins', coins: 500, gems: 0, prizePoints: 20, color: '#10B981' },
  { id: 'c1000', label: '1,000 Coins', coins: 1000, gems: 0, prizePoints: 35, color: '#E11D48' },
  { id: 'g5', label: '5 Gems', coins: 0, gems: 5, prizePoints: 25, color: '#2563EB' },
  { id: 'c750', label: '750 Coins', coins: 750, gems: 0, prizePoints: 25, color: '#D97706' },
  { id: 'jackpot', label: '2,500 + 5G', coins: 2500, gems: 5, prizePoints: 60, color: '#7C3AED' },
  { id: 'c350', label: '350 Coins', coins: 350, gems: 0, prizePoints: 15, color: '#059669' },
];

export const INITIAL_TIMERS = {
  luckyShotSec: 23 * 3600 + 58 * 60 + 57, // 23h 58m 57s
  leaderboardSec: 1 * 86400 + 3 * 3600 + 16 * 60 + 50, // 1d 03h 16m
  dragonOfferSec: 1 * 86400 + 21 * 3600 + 59 * 60 + 50, // 1d 21h
  packOfferSec: 7 * 86400 + 21 * 3600 + 59 * 60 + 50, // 1w 21h
  cinemaOfferSec: 2 * 86400 + 21 * 3600 + 59 * 60 + 50, // 2d 21h
} as const;

export function createDefaultLobbyState(): LobbyState {
  return {
    playerName: 'Champion',
    level: 9,
    xp: 64,
    gems: 16,
    coins: 10447,
    prizePoints: 0,
    avatarId: 'crown',
    selectedStrikerId: 'classic-ivory',
    unlockedStrikers: ['classic-ivory'],
    selectedBoardId: 'midnight-rosewood',
    unlockedBoards: ['midnight-rosewood'],
    settingsAlert: true,
    freeRewardsLeft: 5,
    freeGiftAvailable: true,
    passRewardsClaimed: 1,
    passRewardsTotal: 6,
    eventsBadgeCount: 8,
    noAdsOwned: false,
    freeSpinsLeft: 2,
    inbox: [
      {
        id: 'welcome-bonus',
        title: 'Royal Arena Bonus',
        body: 'Welcome back to Carrom Royal! Claim your tournament coins and gems.',
        coins: 500,
        gems: 2,
        claimed: false,
      },
      {
        id: 'cricket-invite',
        title: 'Carrom Cricket Event Live',
        body: 'Special Event cup is open with double trophy points and bonus chests.',
        coins: 250,
        gems: 1,
        claimed: false,
      },
    ],
    chests: [
      { id: 1, name: 'Silver Chest', tier: 'silver', ready: true, opened: false, coins: 400, gems: 2 },
      { id: 2, name: 'Gold Chest', tier: 'gold', ready: true, opened: false, coins: 900, gems: 4 },
      { id: 3, name: 'Royal Chest', tier: 'royal', ready: true, opened: false, coins: 1500, gems: 6 },
      { id: 4, name: 'Victory Chest', tier: 'silver', ready: true, opened: false, coins: 600, gems: 2 },
    ],
    luckyShotSec: INITIAL_TIMERS.luckyShotSec,
    leaderboardSec: INITIAL_TIMERS.leaderboardSec,
    dragonOfferSec: INITIAL_TIMERS.dragonOfferSec,
    packOfferSec: INITIAL_TIMERS.packOfferSec,
    cinemaOfferSec: INITIAL_TIMERS.cinemaOfferSec,
    lastMode: '1p',
    lastDifficulty: 'pro',
    lastVariant: 'disc_pool',
  };
}

export function loadLobbyState(): LobbyState {
  const fallback = createDefaultLobbyState();
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(LOBBY_STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<LobbyState>;
    return {
      ...fallback,
      ...parsed,
      level:
        typeof parsed.level === 'number' && Number.isFinite(parsed.level)
          ? Math.max(1, Math.round(parsed.level))
          : fallback.level,
      gems:
        typeof parsed.gems === 'number' && Number.isFinite(parsed.gems)
          ? Math.max(0, Math.round(parsed.gems))
          : fallback.gems,
      coins:
        typeof parsed.coins === 'number' && Number.isFinite(parsed.coins)
          ? Math.max(0, Math.round(parsed.coins))
          : fallback.coins,
      prizePoints:
        typeof parsed.prizePoints === 'number' && Number.isFinite(parsed.prizePoints)
          ? Math.max(0, Math.round(parsed.prizePoints))
          : fallback.prizePoints,
      freeRewardsLeft:
        typeof parsed.freeRewardsLeft === 'number' && Number.isFinite(parsed.freeRewardsLeft)
          ? Math.max(0, Math.round(parsed.freeRewardsLeft))
          : fallback.freeRewardsLeft,
      inbox: Array.isArray(parsed.inbox) && parsed.inbox.length > 0 ? parsed.inbox : fallback.inbox,
      chests: Array.isArray(parsed.chests) && parsed.chests.length > 0 ? parsed.chests : fallback.chests,
    };
  } catch {
    return fallback;
  }
}

export function saveLobbyState(state: LobbyState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(LOBBY_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota issues
  }
}

/** Format large integer currency cleanly with comma separator (e.g. 10,447) */
export function formatCoins(amount: number): string {
  return Math.max(0, Math.round(amount)).toLocaleString('en-US');
}

/** Format seconds into `23h 58m 57s` */
export function formatHms(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  return `${String(h).padStart(2, '0')}h ${String(m).padStart(2, '0')}m ${String(sec).padStart(2, '0')}s`;
}

/** Format seconds into `1d 03h 16m` */
export function formatDhm(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const d = Math.floor(s / 86400);
  const h = Math.floor((s % 86400) / 3600);
  const m = Math.floor((s % 3600) / 60);
  return `${d}d ${String(h).padStart(2, '0')}h ${String(m).padStart(2, '0')}m`;
}

/** Format compact badge timers like `1d 21h`, `1w 21h`, `2d 21h` */
export function formatCompactOfferTimer(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const weeks = Math.floor(s / (7 * 86400));
  if (weeks >= 1) {
    const remHours = Math.floor((s % (7 * 86400)) / 3600);
    return `${weeks}w ${remHours}h`;
  }
  const days = Math.floor(s / 86400);
  const remHours = Math.floor((s % 86400) / 3600);
  return `${days}d ${remHours}h`;
}

export function tickLobbyTimers(state: LobbyState, deltaSeconds = 1): LobbyState {
  const d = Math.max(0, Math.floor(deltaSeconds));
  if (d === 0) return state;
  return {
    ...state,
    luckyShotSec: state.luckyShotSec > d ? state.luckyShotSec - d : INITIAL_TIMERS.luckyShotSec,
    leaderboardSec: state.leaderboardSec > d ? state.leaderboardSec - d : INITIAL_TIMERS.leaderboardSec,
    dragonOfferSec: Math.max(0, state.dragonOfferSec - d),
    packOfferSec: Math.max(0, state.packOfferSec - d),
    cinemaOfferSec: Math.max(0, state.cinemaOfferSec - d),
  };
}

export function getUnreadInboxCount(state: LobbyState): number {
  return state.inbox.filter((m) => !m.claimed).length;
}

export function claimFreeReward(state: LobbyState): {
  next: LobbyState;
  coinsEarned: number;
  gemsEarned: number;
  claimed: boolean;
} {
  if (state.freeRewardsLeft <= 0) {
    return { next: state, coinsEarned: 0, gemsEarned: 0, claimed: false };
  }
  const tier = 6 - state.freeRewardsLeft; // 1..5
  const coinsEarned = 200 * tier;
  const gemsEarned = tier % 2 === 0 ? 2 : 1;
  return {
    next: {
      ...state,
      coins: state.coins + coinsEarned,
      gems: state.gems + gemsEarned,
      prizePoints: state.prizePoints + 15,
      freeRewardsLeft: state.freeRewardsLeft - 1,
    },
    coinsEarned,
    gemsEarned,
    claimed: true,
  };
}

export function claimFreeGiftBox(state: LobbyState): {
  next: LobbyState;
  coinsEarned: number;
  gemsEarned: number;
  claimed: boolean;
} {
  if (!state.freeGiftAvailable) {
    return { next: state, coinsEarned: 0, gemsEarned: 0, claimed: false };
  }
  return {
    next: {
      ...state,
      coins: state.coins + 350,
      gems: state.gems + 2,
      prizePoints: state.prizePoints + 25,
      freeGiftAvailable: false,
    },
    coinsEarned: 350,
    gemsEarned: 2,
    claimed: true,
  };
}

export function claimInboxMessage(
  state: LobbyState,
  messageId: string
): { next: LobbyState; claimed: boolean } {
  const target = state.inbox.find((m) => m.id === messageId && !m.claimed);
  if (!target) return { next: state, claimed: false };
  return {
    next: {
      ...state,
      coins: state.coins + target.coins,
      gems: state.gems + target.gems,
      inbox: state.inbox.map((m) => (m.id === messageId ? { ...m, claimed: true } : m)),
    },
    claimed: true,
  };
}

export function claimPassMilestone(state: LobbyState): {
  next: LobbyState;
  coinsEarned: number;
  gemsEarned: number;
  claimed: boolean;
} {
  if (state.passRewardsClaimed >= state.passRewardsTotal) {
    return { next: state, coinsEarned: 0, gemsEarned: 0, claimed: false };
  }
  const tier = state.passRewardsClaimed + 1;
  const coinsEarned = 300 * tier;
  const gemsEarned = 2;
  return {
    next: {
      ...state,
      coins: state.coins + coinsEarned,
      gems: state.gems + gemsEarned,
      prizePoints: state.prizePoints + 30,
      passRewardsClaimed: tier,
    },
    coinsEarned,
    gemsEarned,
    claimed: true,
  };
}

export function applySpinResult(
  state: LobbyState,
  segmentIndex: number
): { next: LobbyState; reward: SpinReward; spun: boolean } {
  const safeIndex = ((segmentIndex % SPIN_SEGMENTS.length) + SPIN_SEGMENTS.length) % SPIN_SEGMENTS.length;
  const reward = SPIN_SEGMENTS[safeIndex];
  const usingFree = state.freeSpinsLeft > 0;
  if (!usingFree && state.gems < 2) {
    return { next: state, reward, spun: false };
  }
  return {
    next: {
      ...state,
      freeSpinsLeft: usingFree ? state.freeSpinsLeft - 1 : state.freeSpinsLeft,
      gems: state.gems - (usingFree ? 0 : 2) + reward.gems,
      coins: state.coins + reward.coins,
      prizePoints: state.prizePoints + reward.prizePoints,
    },
    reward,
    spun: true,
  };
}

export function openChestSlot(
  state: LobbyState,
  chestId: number
): { next: LobbyState; chest: ChestSlot | null; opened: boolean } {
  const target = state.chests.find((c) => c.id === chestId && c.ready && !c.opened);
  if (!target) return { next: state, chest: null, opened: false };
  return {
    next: {
      ...state,
      coins: state.coins + target.coins,
      gems: state.gems + target.gems,
      prizePoints: state.prizePoints + 20,
      chests: state.chests.map((c) => (c.id === chestId ? { ...c, opened: true, ready: false } : c)),
    },
    chest: target,
    opened: true,
  };
}

export function grantCurrencyBundle(
  state: LobbyState,
  addCoins: number,
  addGems: number,
  costGems = 0
): { next: LobbyState; ok: boolean } {
  if (costGems > 0 && state.gems < costGems) {
    return { next: state, ok: false };
  }
  return {
    next: {
      ...state,
      coins: state.coins + addCoins,
      gems: state.gems - costGems + addGems,
    },
    ok: true,
  };
}
