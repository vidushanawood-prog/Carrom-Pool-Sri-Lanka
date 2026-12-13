import type {
  AiDifficulty,
  AvatarId,
  BoardThemeId,
  BoardThemeItem,
  GameMode,
  MatchReward,
  PlayerProfile,
  RoundSummary,
  StrikerItem,
  StrikerSkinId,
} from './types';

export const PROFILE_STORAGE_KEY = 'carrom_royal_profile_v2';

export const STRIKERS: readonly StrikerItem[] = [
  {
    id: 'classic-ivory',
    name: 'Classic Ivory',
    tagline: 'Balanced tournament acrylic with brass compass inlay',
    price: 0,
    stats: { force: 66, aim: 70, time: 70 },
    forceMultiplier: 1.0,
    aimMultiplier: 1.0,
    turnSeconds: 20,
    previewColors: ['#F9F2E2', '#1C6E6B', '#C99538'],
  },
  {
    id: 'dragon-gold',
    name: 'Dragon Gold',
    tagline: '24K gilded bezel with heavy break-shot momentum',
    price: 200,
    stats: { force: 82, aim: 78, time: 76 },
    forceMultiplier: 1.06,
    aimMultiplier: 1.12,
    turnSeconds: 22,
    previewColors: ['#F7D469', '#2A190C', '#D97706'],
  },
  {
    id: 'neon-cyber',
    name: 'Neon Cyber',
    tagline: 'Precision laser-etched alloy with extended ghost sight',
    price: 450,
    stats: { force: 88, aim: 93, time: 86 },
    forceMultiplier: 1.09,
    aimMultiplier: 1.28,
    turnSeconds: 24,
    previewColors: ['#132433', '#22D3EE', '#10B981'],
  },
  {
    id: 'royal-ruby',
    name: 'Royal Ruby',
    tagline: 'Grandmaster crimson enamel with platinum crown core',
    price: 800,
    stats: { force: 96, aim: 96, time: 95 },
    forceMultiplier: 1.14,
    aimMultiplier: 1.38,
    turnSeconds: 26,
    previewColors: ['#E11D48', '#FCE7F3', '#F59E0B'],
  },
];

export const BOARD_THEMES: readonly BoardThemeItem[] = [
  {
    id: 'midnight-rosewood',
    name: 'Royal Mahogany',
    tagline: 'Warm carved mahogany parlor & brushed gold trim',
    price: 0,
    arenaBg: 'radial-gradient(circle at 50% 42%, #4A2414 0%, #2C140A 56%, #160A05 100%)',
    frameGrad: ['#6E3720', '#451E12', '#260F08'],
    bezelColor: '#E5B856',
    surfaceGrad: ['#F7E6C4', '#EBD19E', '#D5B074'],
    markingPrimary: '#241510',
    markingAccent: '#C5222C',
    accentGlow: '#F0B941',
  },
  {
    id: 'emerald-club',
    name: 'Emerald Arena',
    tagline: 'Championship emerald stadium & satin honey teak',
    price: 200,
    arenaBg: 'radial-gradient(circle at 46% 38%, #103A2E 0%, #082019 58%, #04110D 100%)',
    frameGrad: ['#4A2D19', '#2F1B0E', '#1F1108'],
    bezelColor: '#E8C468',
    surfaceGrad: ['#F6E8CA', '#E7CF9D', '#CFA769'],
    markingPrimary: '#153226',
    markingAccent: '#C8292F',
    accentGlow: '#2DD4A0',
  },
  {
    id: 'royal-blue-pro',
    name: 'Cobalt Pro Tour',
    tagline: 'Pro league royal blue arena & crisp platinum maple',
    price: 400,
    arenaBg: 'radial-gradient(circle at 46% 38%, #1B366B 0%, #0D1D3D 58%, #060F24 100%)',
    frameGrad: ['#2C3A52', '#1B2436', '#101624'],
    bezelColor: '#94C5FF',
    surfaceGrad: ['#FAF0DA', '#EFE0BE', '#D9C296'],
    markingPrimary: '#1B2B4B',
    markingAccent: '#D92D3A',
    accentGlow: '#38BDF8',
  },
  {
    id: 'obsidian-gold',
    name: 'Grand Master Gold',
    tagline: 'Obsidian prestige hall with 24K gold inlay frame',
    price: 750,
    arenaBg: 'radial-gradient(circle at 46% 38%, #2C2117 0%, #15100C 58%, #0A0806 100%)',
    frameGrad: ['#2E2620', '#1B1612', '#100D0B'],
    bezelColor: '#F5C95B',
    surfaceGrad: ['#F5DFB6', '#E4C38A', '#C99E5D'],
    markingPrimary: '#1E1510',
    markingAccent: '#C91D2A',
    accentGlow: '#F5C95B',
  },
];

export const AVATARS: readonly { id: AvatarId; name: string }[] = [
  { id: 'crown', name: 'Royal Ace' },
  { id: 'tiger', name: 'Golden Tiger' },
  { id: 'falcon', name: 'Cobalt Falcon' },
  { id: 'phoenix', name: 'Crimson Phoenix' },
];

export function xpRequiredForLevel(level: number): number {
  return 100 + (Math.max(1, level) - 1) * 60;
}

export function createDefaultProfile(): PlayerProfile {
  return {
    playerName: 'Champion',
    avatarId: 'crown',
    coins: 250,
    xp: 0,
    level: 1,
    wins: 0,
    matchesPlayed: 0,
    winStreak: 0,
    bestStreak: 0,
    selectedStrikerId: 'classic-ivory',
    unlockedStrikers: ['classic-ivory'],
    selectedBoardId: 'midnight-rosewood',
    unlockedBoards: ['midnight-rosewood'],
  };
}

export function loadProfile(): PlayerProfile {
  const fallback = createDefaultProfile();
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(PROFILE_STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<PlayerProfile>;
    return {
      ...fallback,
      ...parsed,
      coins: typeof parsed.coins === 'number' && Number.isFinite(parsed.coins) ? Math.max(0, Math.round(parsed.coins)) : fallback.coins,
      xp: typeof parsed.xp === 'number' && Number.isFinite(parsed.xp) ? Math.max(0, Math.round(parsed.xp)) : fallback.xp,
      level: typeof parsed.level === 'number' && Number.isFinite(parsed.level) ? Math.max(1, Math.round(parsed.level)) : fallback.level,
      unlockedStrikers:
        Array.isArray(parsed.unlockedStrikers) && parsed.unlockedStrikers.length > 0
          ? parsed.unlockedStrikers
          : fallback.unlockedStrikers,
      unlockedBoards:
        Array.isArray(parsed.unlockedBoards) && parsed.unlockedBoards.length > 0
          ? parsed.unlockedBoards
          : fallback.unlockedBoards,
    };
  } catch {
    return fallback;
  }
}

export function saveProfile(profile: PlayerProfile): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile));
  } catch {
    // Ignore storage quota errors
  }
}

export function getStrikerById(id: StrikerSkinId): StrikerItem {
  return STRIKERS.find((s) => s.id === id) ?? STRIKERS[0];
}

export function getBoardThemeById(id: BoardThemeId): BoardThemeItem {
  return BOARD_THEMES.find((b) => b.id === id) ?? BOARD_THEMES[0];
}

/**
 * Pure progression reward calculator & profile updater after a match finishes.
 */
export function applyMatchOutcome(
  profile: PlayerProfile,
  summary: RoundSummary,
  mode: GameMode,
  difficulty: AiDifficulty
): { nextProfile: PlayerProfile; reward: MatchReward } {
  const won = summary.winner === 1;
  const diffBonus =
    mode === '2p'
      ? 60
      : difficulty === 'rookie'
        ? 80
        : difficulty === 'pro'
          ? 140
          : 220;

  const newStreak = won ? profile.winStreak + 1 : 0;
  const streakBonus = won && newStreak >= 2 ? Math.min(120, (newStreak - 1) * 25) : 0;
  const pointCoins = summary.p1Score * 8;
  const baseCoins = won ? diffBonus : 25;
  const coinsEarned = baseCoins + pointCoins + streakBonus;

  const xpEarned = (won ? 75 : 30) + summary.p1Score * 5 + (summary.p1Accuracy >= 60 ? 20 : 0);

  let xp = profile.xp + xpEarned;
  let level = profile.level;
  let leveledUp = false;

  while (xp >= xpRequiredForLevel(level)) {
    xp -= xpRequiredForLevel(level);
    level += 1;
    leveledUp = true;
  }

  const nextProfile: PlayerProfile = {
    ...profile,
    coins: profile.coins + coinsEarned,
    xp,
    level,
    wins: profile.wins + (won ? 1 : 0),
    matchesPlayed: profile.matchesPlayed + 1,
    winStreak: newStreak,
    bestStreak: Math.max(profile.bestStreak, newStreak),
  };

  return {
    nextProfile,
    reward: {
      coinsEarned,
      xpEarned,
      streakBonus,
      leveledUp,
      newLevel: level,
    },
  };
}

/**
 * Pure purchase / equip helper for Strikers.
 */
export function unlockOrEquipStriker(
  profile: PlayerProfile,
  id: StrikerSkinId
): { nextProfile: PlayerProfile; changed: boolean } {
  const item = getStrikerById(id);
  if (profile.unlockedStrikers.includes(id)) {
    return {
      nextProfile: { ...profile, selectedStrikerId: id },
      changed: true,
    };
  }
  if (profile.coins < item.price) {
    return { nextProfile: profile, changed: false };
  }
  return {
    nextProfile: {
      ...profile,
      coins: profile.coins - item.price,
      unlockedStrikers: [...profile.unlockedStrikers, id],
      selectedStrikerId: id,
    },
    changed: true,
  };
}

/**
 * Pure purchase / equip helper for Board Themes.
 */
export function unlockOrEquipBoard(
  profile: PlayerProfile,
  id: BoardThemeId
): { nextProfile: PlayerProfile; changed: boolean } {
  const item = getBoardThemeById(id);
  if (profile.unlockedBoards.includes(id)) {
    return {
      nextProfile: { ...profile, selectedBoardId: id },
      changed: true,
    };
  }
  if (profile.coins < item.price) {
    return { nextProfile: profile, changed: false };
  }
  return {
    nextProfile: {
      ...profile,
      coins: profile.coins - item.price,
      unlockedBoards: [...profile.unlockedBoards, id],
      selectedBoardId: id,
    },
    changed: true,
  };
}
