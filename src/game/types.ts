export type PieceType = 'white' | 'black' | 'queen' | 'striker';

export type PlayerId = 1 | 2;

export type GameMode = '1p' | '2p';

export type GameVariant = 'disc_pool' | 'classic' | 'freestyle';

export type AiDifficulty = 'rookie' | 'pro' | 'master';

export type AppScreenState = 'title' | 'playing' | 'paused' | 'gameover';

export type TurnPhase = 'positioning' | 'aiming' | 'ai_thinking' | 'shooting' | 'resolving';

export interface Vec2 {
  x: number;
  y: number;
}

export interface Piece {
  id: string;
  type: PieceType;
  x: number;
  y: number;
  vx: number;
  vy: number;
  /** Subtle lateral english/spin (-1..1) carried by striker into cushion/piece impacts */
  spin?: number;
  radius: number;
  mass: number;
  pocketed: boolean;
  /** Used for smooth pocket-drop suction & spiral animation */
  sinking?: {
    pocketIndex: number;
    progress: number; // 0 -> 1
    startX: number;
    startY: number;
  };
}

export interface PocketEvent {
  pieceId: string;
  pieceType: PieceType;
  pocketIndex: number;
}

export interface CollisionEvent {
  type: 'piece' | 'wall';
  x: number;
  y: number;
  intensity: number; // 0..1 normalized impact strength
}

export interface FloatingPopup {
  id: number;
  text: string;
  x: number;
  y: number;
  color: string;
  life: number;
  maxLife: number;
  scale: number;
}

export interface AimPreview {
  origin: Vec2;
  hitPoint: Vec2;
  hitKind: 'wall' | 'piece' | 'pocket' | 'none';
  reflectionEnd?: Vec2;
  targetPieceId?: string;
  targetPieceStart?: Vec2;
  targetPieceEnd?: Vec2;
  /** Pocket index highlighted if predicted target path heads directly into a pocket */
  predictedPocketIndex?: number;
  power: number; // 0..1
  angle: number; // radians
  spin: number; // -1..1
}

export type QueenStatus =
  | { state: 'none' }
  | { state: 'on_board' }
  | { state: 'pending_cover'; player: PlayerId }
  | { state: 'covered'; player: PlayerId };

export type BannerTone = 'neutral' | 'good' | 'queen' | 'foul';

export interface StatusBanner {
  id: number;
  text: string;
  tone: BannerTone;
}

export interface MatchReward {
  coinsEarned: number;
  xpEarned: number;
  streakBonus: number;
  leveledUp: boolean;
  newLevel: number;
}

export interface RoundSummary {
  winner: PlayerId | 'draw';
  variant: GameVariant;
  reason: string;
  p1Score: number;
  p2Score: number;
  p1Pocketed: number;
  p2Pocketed: number;
  p1Accuracy: number; // 0..100 integer
  p2Accuracy: number; // 0..100 integer
  queenOwner: PlayerId | null;
  shotsTaken: number;
  reward?: MatchReward;
}

export interface MatchState {
  mode: GameMode;
  variant: GameVariant;
  difficulty: AiDifficulty;
  currentPlayer: PlayerId;
  phase: TurnPhase;
  pieces: Piece[];
  strikerX: number;
  strikerValid: boolean;
  queenStatus: QueenStatus;
  p1Score: number;
  p2Score: number;
  p1Pocketed: number;
  p2Pocketed: number;
  p1Shots: number;
  p1ScoringShots: number;
  p2Shots: number;
  p2ScoringShots: number;
  shotsTaken: number;
  banner: StatusBanner;
  roundSummary: RoundSummary | null;
}

export interface ShotPlan {
  strikerX: number;
  vx: number;
  vy: number;
  power: number; // 0..1
  angle: number;
  spin: number; // -1..1
}

export type StrikerSkinId = 'classic-ivory' | 'dragon-gold' | 'neon-cyber' | 'royal-ruby';
export type BoardThemeId = 'midnight-rosewood' | 'emerald-club' | 'royal-blue-pro' | 'obsidian-gold';
export type AvatarId = 'crown' | 'tiger' | 'falcon' | 'phoenix';

export interface StrikerItem {
  id: StrikerSkinId;
  name: string;
  tagline: string;
  price: number;
  stats: {
    force: number; // 0..100
    aim: number; // 0..100
    time: number; // 0..100
  };
  /** Derived gameplay multipliers */
  forceMultiplier: number;
  aimMultiplier: number;
  turnSeconds: number;
  previewColors: [string, string, string];
}

export interface BoardThemeItem {
  id: BoardThemeId;
  name: string;
  tagline: string;
  price: number;
  arenaBg: string;
  frameGrad: [string, string, string];
  bezelColor: string;
  surfaceGrad: [string, string, string];
  markingPrimary: string;
  markingAccent: string;
  accentGlow: string;
}

export interface PlayerProfile {
  playerName: string;
  avatarId: AvatarId;
  coins: number;
  xp: number;
  level: number;
  wins: number;
  matchesPlayed: number;
  winStreak: number;
  bestStreak: number;
  selectedStrikerId: StrikerSkinId;
  unlockedStrikers: StrikerSkinId[];
  selectedBoardId: BoardThemeId;
  unlockedBoards: BoardThemeId[];
}
