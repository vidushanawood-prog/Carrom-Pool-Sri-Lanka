import type { Vec2 } from './types';

// Logical board coordinate space: 1000 x 1000
export const BOARD_SIZE = 1000;
export const BOARD_CENTER = 500;
export const FRAME_WIDTH = 76;

export const PLAY_MIN = FRAME_WIDTH; // 76
export const PLAY_MAX = BOARD_SIZE - FRAME_WIDTH; // 924
export const PLAY_SIZE = PLAY_MAX - PLAY_MIN; // 848

// Pocket geometry
export const POCKET_OFFSET = 31;
export const POCKET_RADIUS = 33.5;
export const POCKET_CAPTURE_RADIUS = 28;
export const POCKET_PULL_RADIUS = 41;

export const POCKETS: readonly Vec2[] = [
  { x: PLAY_MIN + POCKET_OFFSET, y: PLAY_MIN + POCKET_OFFSET }, // Top-Left (0)
  { x: PLAY_MAX - POCKET_OFFSET, y: PLAY_MIN + POCKET_OFFSET }, // Top-Right (1)
  { x: PLAY_MIN + POCKET_OFFSET, y: PLAY_MAX - POCKET_OFFSET }, // Bottom-Left (2)
  { x: PLAY_MAX - POCKET_OFFSET, y: PLAY_MAX - POCKET_OFFSET }, // Bottom-Right (3)
];

// Piece geometry & mass
export const COIN_RADIUS = 20.5;
export const STRIKER_RADIUS = 27.5;
export const COIN_MASS = 1.0;
export const STRIKER_MASS = 2.45;

// Center circle markings
export const CENTER_INNER_RADIUS = 22.5;
export const CENTER_OUTER_RADIUS = 104;

// Baselines (Player 1 at bottom, Player 2 / AI at top)
export const BASELINE_INSET = 122; // distance from inner wall (y = 198 / 802)
export const BASELINE_BOTTOM_Y = PLAY_MAX - BASELINE_INSET; // 802
export const BASELINE_TOP_Y = PLAY_MIN + BASELINE_INSET; // 198
export const BASELINE_MIN_X = 250;
export const BASELINE_MAX_X = 750;
export const BASELINE_END_CIRCLE_RADIUS = 16.5;
export const BASELINE_BAND_HALF = 16.5;

// Physics constants (units in logical px/sec and px/sec^2)
export const PHYSICS_FIXED_DT = 1 / 60;
export const PHYSICS_SUBSTEPS = 8;
export const RESTITUTION_PIECE = 0.9;
export const RESTITUTION_WALL = 0.82;

// Realistic polished lacquered board friction
export const LINEAR_FRICTION = 325;
export const VISCOUS_DAMPING = 0.4;
export const STOP_SPEED_THRESHOLD = 9.5;

// English / Spin physics constants
export const SPIN_WALL_DEFLECTION = 0.28; // radians max deflection at full spin on cushion hit
export const SPIN_CURVE_ACCEL = 95; // subtle lateral curve on fast moving striker

// Shot power parameters
export const MIN_PULL_DISTANCE = 15;
export const MAX_PULL_DISTANCE = 178;
export const MIN_SHOT_SPEED = 245;
export const MAX_SHOT_SPEED = 2020;

// Scoring & Mode targets
export const POINTS_PER_COIN = 1;
export const POINTS_FOR_QUEEN = 3;
export const TOTAL_COINS_PER_COLOR = 9;

// Freestyle mode scoring (White = 10, Black = 5, Queen = 50)
export const FREESTYLE_WHITE_POINTS = 10;
export const FREESTYLE_BLACK_POINTS = 5;
export const FREESTYLE_QUEEN_POINTS = 50;
export const FREESTYLE_TARGET_SCORE = 100;
export const FREESTYLE_FOUL_PENALTY = 10;

// Color assignments for Disc Pool & Classic Carrom
export const P1_COLOR = 'white' as const;
export const P2_COLOR = 'black' as const;
