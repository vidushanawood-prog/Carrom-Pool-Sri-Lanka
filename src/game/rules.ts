import {
  BASELINE_BOTTOM_Y,
  BASELINE_MAX_X,
  BASELINE_MIN_X,
  BASELINE_TOP_Y,
  BOARD_CENTER,
  COIN_MASS,
  COIN_RADIUS,
  FREESTYLE_BLACK_POINTS,
  FREESTYLE_FOUL_PENALTY,
  FREESTYLE_QUEEN_POINTS,
  FREESTYLE_TARGET_SCORE,
  FREESTYLE_WHITE_POINTS,
  P1_COLOR,
  P2_COLOR,
  POINTS_FOR_QUEEN,
  POINTS_PER_COIN,
  STRIKER_MASS,
  STRIKER_RADIUS,
  TOTAL_COINS_PER_COLOR,
} from './constants';
import { findSafeBoardPosition } from './physics';
import type {
  AiDifficulty,
  GameMode,
  GameVariant,
  MatchState,
  Piece,
  PieceType,
  PlayerId,
  PocketEvent,
  QueenStatus,
  RoundSummary,
  StatusBanner,
} from './types';

let bannerCounter = 1;

export function makeBanner(
  text: string,
  tone: StatusBanner['tone'] = 'neutral'
): StatusBanner {
  return { id: bannerCounter++, text, tone };
}

export function getPlayerColor(player: PlayerId): 'white' | 'black' {
  return player === 1 ? P1_COLOR : P2_COLOR;
}

export function getOpponent(player: PlayerId): PlayerId {
  return player === 1 ? 2 : 1;
}

export function getBaselineY(player: PlayerId): number {
  return player === 1 ? BASELINE_BOTTOM_Y : BASELINE_TOP_Y;
}

export function createInitialPieces(variant: GameVariant = 'classic'): Piece[] {
  const pieces: Piece[] = [];
  const spacing = COIN_RADIUS * 2 + 0.8;

  // 1. Red Queen at exact board center (omitted in Disc Pool mode)
  if (variant !== 'disc_pool') {
    pieces.push({
      id: 'queen',
      type: 'queen',
      x: BOARD_CENTER,
      y: BOARD_CENTER,
      vx: 0,
      vy: 0,
      radius: COIN_RADIUS,
      mass: COIN_MASS,
      pocketed: false,
    });
  }

  // 2. Inner ring of 6 pieces (alternating White / Black)
  let whiteCount = 0;
  let blackCount = 0;

  for (let i = 0; i < 6; i++) {
    const angle = -Math.PI / 2 + (i * Math.PI) / 3;
    const isWhite = i % 2 === 0;
    const type: PieceType = isWhite ? 'white' : 'black';
    const id = isWhite ? `w${++whiteCount}` : `b${++blackCount}`;
    pieces.push({
      id,
      type,
      x: BOARD_CENTER + Math.cos(angle) * spacing,
      y: BOARD_CENTER + Math.sin(angle) * spacing,
      vx: 0,
      vy: 0,
      radius: COIN_RADIUS,
      mass: COIN_MASS,
      pocketed: false,
    });
  }

  // 3. Outer ring of 12 pieces (classic Y-formation)
  for (let i = 0; i < 6; i++) {
    const vAngle = -Math.PI / 2 + (i * Math.PI) / 3;
    pieces.push({
      id: `w${++whiteCount}`,
      type: 'white',
      x: BOARD_CENTER + Math.cos(vAngle) * (spacing * 2),
      y: BOARD_CENTER + Math.sin(vAngle) * (spacing * 2),
      vx: 0,
      vy: 0,
      radius: COIN_RADIUS,
      mass: COIN_MASS,
      pocketed: false,
    });

    const mAngle = vAngle + Math.PI / 6;
    const mDist = spacing * Math.sqrt(3);
    pieces.push({
      id: `b${++blackCount}`,
      type: 'black',
      x: BOARD_CENTER + Math.cos(mAngle) * mDist,
      y: BOARD_CENTER + Math.sin(mAngle) * mDist,
      vx: 0,
      vy: 0,
      radius: COIN_RADIUS,
      mass: COIN_MASS,
      pocketed: false,
    });
  }

  // 4. Striker on Player 1's baseline
  pieces.push({
    id: 'striker',
    type: 'striker',
    x: BOARD_CENTER,
    y: BASELINE_BOTTOM_Y,
    vx: 0,
    vy: 0,
    spin: 0,
    radius: STRIKER_RADIUS,
    mass: STRIKER_MASS,
    pocketed: false,
  });

  return pieces;
}

export function isStrikerPositionValid(
  pieces: Piece[],
  x: number,
  player: PlayerId
): boolean {
  if (x < BASELINE_MIN_X - 0.5 || x > BASELINE_MAX_X + 0.5) return false;
  const y = getBaselineY(player);
  for (const p of pieces) {
    if (p.pocketed || p.type === 'striker') continue;
    const minDist = STRIKER_RADIUS + p.radius + 1.5;
    if (Math.hypot(p.x - x, p.y - y) < minDist) {
      return false;
    }
  }
  return true;
}

export function findNearestValidStrikerX(
  pieces: Piece[],
  desiredX: number,
  player: PlayerId
): { x: number; valid: boolean } {
  const clamped = Math.max(BASELINE_MIN_X, Math.min(BASELINE_MAX_X, desiredX));
  if (isStrikerPositionValid(pieces, clamped, player)) {
    return { x: clamped, valid: true };
  }

  for (let delta = 6; delta <= BASELINE_MAX_X - BASELINE_MIN_X; delta += 6) {
    const right = clamped + delta;
    if (right <= BASELINE_MAX_X && isStrikerPositionValid(pieces, right, player)) {
      return { x: right, valid: true };
    }
    const left = clamped - delta;
    if (left >= BASELINE_MIN_X && isStrikerPositionValid(pieces, left, player)) {
      return { x: left, valid: true };
    }
  }

  return { x: clamped, valid: false };
}

export function createInitialMatchState(
  mode: GameMode,
  difficulty: AiDifficulty,
  variant: GameVariant = 'disc_pool'
): MatchState {
  const pieces = createInitialPieces(variant);
  const strikerPos = findNearestValidStrikerX(pieces, BOARD_CENTER, 1);

  const introText =
    variant === 'freestyle'
      ? mode === '1p'
        ? `Freestyle! White +${FREESTYLE_WHITE_POINTS}, Black +${FREESTYLE_BLACK_POINTS}, Queen +${FREESTYLE_QUEEN_POINTS} — first to ${FREESTYLE_TARGET_SCORE} pts wins.`
        : `Player 1 break! White +${FREESTYLE_WHITE_POINTS}, Black +${FREESTYLE_BLACK_POINTS}, Queen +${FREESTYLE_QUEEN_POINTS} — first to ${FREESTYLE_TARGET_SCORE} pts.`
      : variant === 'disc_pool'
        ? mode === '1p'
          ? 'Disc Pool! Pocket all 9 White pucks first — no Queen required.'
          : 'Player 1 break (White). Pocket all 9 of your pucks first!'
        : mode === '1p'
          ? 'Classic Carrom (White). Clear your pucks & cover the Red Queen (+3).'
          : 'Player 1 break (White). Clear your pucks & cover the Red Queen.';

  return {
    mode,
    variant,
    difficulty,
    currentPlayer: 1,
    phase: 'positioning',
    pieces,
    strikerX: strikerPos.x,
    strikerValid: strikerPos.valid,
    queenStatus: variant === 'disc_pool' ? { state: 'none' } : { state: 'on_board' },
    p1Score: 0,
    p2Score: 0,
    p1Pocketed: 0,
    p2Pocketed: 0,
    p1Shots: 0,
    p1ScoringShots: 0,
    p2Shots: 0,
    p2ScoringShots: 0,
    shotsTaken: 0,
    banner: makeBanner(introText, 'neutral'),
    roundSummary: null,
  };
}

export function countRemaining(pieces: Piece[], type: 'white' | 'black'): number {
  let count = 0;
  for (const p of pieces) {
    if (p.type === type && !p.pocketed) count++;
  }
  return count;
}

export function countPocketed(pieces: Piece[], type: 'white' | 'black'): number {
  return TOTAL_COINS_PER_COLOR - countRemaining(pieces, type);
}

export function computeClassicScores(
  pieces: Piece[],
  queenStatus: QueenStatus
): { p1Score: number; p2Score: number; p1Pocketed: number; p2Pocketed: number } {
  const p1Pocketed = countPocketed(pieces, P1_COLOR);
  const p2Pocketed = countPocketed(pieces, P2_COLOR);
  const p1Queen = queenStatus.state === 'covered' && queenStatus.player === 1 ? POINTS_FOR_QUEEN : 0;
  const p2Queen = queenStatus.state === 'covered' && queenStatus.player === 2 ? POINTS_FOR_QUEEN : 0;
  return {
    p1Pocketed,
    p2Pocketed,
    p1Score: p1Pocketed * POINTS_PER_COIN + p1Queen,
    p2Score: p2Pocketed * POINTS_PER_COIN + p2Queen,
  };
}

function returnPieceToCenter(pieces: Piece[], piece: Piece): void {
  const pos = findSafeBoardPosition(pieces, piece.radius, BOARD_CENTER, BOARD_CENTER);
  piece.pocketed = false;
  piece.sinking = undefined;
  piece.x = pos.x;
  piece.y = pos.y;
  piece.vx = 0;
  piece.vy = 0;
}

function returnOnePocketedCoin(pieces: Piece[], color?: 'white' | 'black'): boolean {
  const target = pieces.find(
    (p) =>
      p.pocketed &&
      (color ? p.type === color : p.type === 'white' || p.type === 'black')
  );
  if (!target) return false;
  returnPieceToCenter(pieces, target);
  return true;
}

function getPlayerLabel(player: PlayerId, mode: GameMode, variant: GameVariant): string {
  if (variant === 'freestyle') {
    if (mode === '1p') return player === 1 ? 'You' : 'AI';
    return player === 1 ? 'Player 1' : 'Player 2';
  }
  if (mode === '1p') {
    return player === 1 ? 'You (White)' : 'AI (Black)';
  }
  return player === 1 ? 'Player 1 (White)' : 'Player 2 (Black)';
}

function getTurnPrompt(player: PlayerId, mode: GameMode, variant: GameVariant): string {
  if (mode === '1p') {
    if (player === 1) {
      return variant === 'freestyle' ? 'Your turn.' : 'Your turn (White).';
    }
    return variant === 'freestyle' ? "AI's turn." : "AI's turn (Black).";
  }
  const colorHint = variant === 'freestyle' ? '' : player === 1 ? ' (White)' : ' (Black)';
  return `Player ${player}'s turn${colorHint}.`;
}

function calcAccuracy(scoring: number, total: number): number {
  if (total <= 0) return 0;
  return Math.round((scoring / total) * 100);
}

export interface PopupCue {
  text: string;
  color: string;
  x: number;
  y: number;
}

export interface ShotResolutionResult {
  nextState: MatchState;
  soundCue: 'none' | 'cover' | 'foul' | 'victory';
  popupCues: PopupCue[];
}

/**
 * Handles active turn timer expiration by cleanly passing the turn to the opponent.
 */
export function handleTurnTimeout(prevState: MatchState): MatchState {
  const pieces = prevState.pieces.map((p) => ({ ...p, sinking: undefined }));
  const current = prevState.currentPlayer;
  const opponent = getOpponent(current);
  let queenStatus = { ...prevState.queenStatus };

  // If player timed out while needing to cover the Queen, return Queen to center
  if (queenStatus.state === 'pending_cover' && queenStatus.player === current) {
    const queenPiece = pieces.find((p) => p.type === 'queen');
    if (queenPiece) {
      returnPieceToCenter(pieces, queenPiece);
    }
    queenStatus = { state: 'on_board' };
  }

  const strikerPiece = pieces.find((p) => p.type === 'striker')!;
  const nextStriker = findNearestValidStrikerX(pieces, BOARD_CENTER, opponent);
  strikerPiece.pocketed = false;
  strikerPiece.x = nextStriker.x;
  strikerPiece.y = getBaselineY(opponent);
  strikerPiece.vx = 0;
  strikerPiece.vy = 0;
  strikerPiece.spin = 0;

  const nextPhase =
    prevState.mode === '1p' && opponent === 2 ? 'ai_thinking' : 'positioning';

  return {
    ...prevState,
    currentPlayer: opponent,
    phase: nextPhase,
    pieces,
    strikerX: nextStriker.x,
    strikerValid: nextStriker.valid,
    queenStatus,
    banner: makeBanner(
      `Time's up! ${getTurnPrompt(opponent, prevState.mode, prevState.variant)}`,
      'foul'
    ),
  };
}

/**
 * Pure, deterministic rule engine supporting all 3 match modes:
 * - Disc Pool: Assigned White/Black pucks, no Queen.
 * - Classic Carrom: Assigned White/Black pucks + Red Queen cover rules.
 * - Freestyle: Any puck scores (White +10, Black +5, Queen +50), first to 100 pts wins.
 */
export function resolveShotOutcome(
  prevState: MatchState,
  pocketEvents: PocketEvent[]
): ShotResolutionResult {
  if (prevState.variant === 'disc_pool') {
    return resolveDiscPoolOutcome(prevState, pocketEvents);
  }
  if (prevState.variant === 'freestyle') {
    return resolveFreestyleOutcome(prevState, pocketEvents);
  }
  return resolveClassicOutcome(prevState, pocketEvents);
}

/**
 * Disc Pool: Pocket all 9 of your assigned color pucks first — no Red Queen.
 */
function resolveDiscPoolOutcome(
  prevState: MatchState,
  pocketEvents: PocketEvent[]
): ShotResolutionResult {
  const pieces: Piece[] = prevState.pieces.map((p) => ({
    ...p,
    sinking: undefined,
  }));

  const current = prevState.currentPlayer;
  const opponent = getOpponent(current);
  const ownColor = getPlayerColor(current);
  const oppColor = getPlayerColor(opponent);
  const strikerPiece = pieces.find((p) => p.type === 'striker')!;

  const strikerPocketed = pocketEvents.some((e) => e.pieceType === 'striker');
  const ownPocketedThisShot = pocketEvents.filter((e) => e.pieceType === ownColor).length;
  const oppPocketedThisShot = pocketEvents.filter((e) => e.pieceType === oppColor).length;

  const p1Shots = prevState.p1Shots + (current === 1 ? 1 : 0);
  const p2Shots = prevState.p2Shots + (current === 2 ? 1 : 0);
  let p1ScoringShots = prevState.p1ScoringShots;
  let p2ScoringShots = prevState.p2ScoringShots;

  let nextPlayer: PlayerId = opponent;
  let bannerText = '';
  let bannerTone: StatusBanner['tone'] = 'neutral';
  let soundCue: ShotResolutionResult['soundCue'] = 'none';
  const popupCues: PopupCue[] = [];

  const currentLabel = getPlayerLabel(current, prevState.mode, 'disc_pool');
  const nextTurnText = getTurnPrompt(opponent, prevState.mode, 'disc_pool');

  if (strikerPocketed) {
    soundCue = 'foul';
    let details = 'Striker foul!';
    const returnedCoin = returnOnePocketedCoin(pieces, ownColor);
    if (returnedCoin) {
      details += ` One ${ownColor} puck returned.`;
    }
    nextPlayer = opponent;
    bannerText = `${details} ${nextTurnText}`;
    bannerTone = 'foul';
    popupCues.push({
      text: 'FOUL!',
      color: '#FB7185',
      x: BOARD_CENTER,
      y: getBaselineY(current) - 42,
    });
  } else if (ownPocketedThisShot > 0) {
    nextPlayer = current;
    if (current === 1) p1ScoringShots += 1;
    else p2ScoringShots += 1;
    bannerTone = 'good';
    if (oppPocketedThisShot > 0) {
      bannerText = `${currentLabel} sank ${ownPocketedThisShot} ${ownColor} & ${oppPocketedThisShot} ${oppColor}. Shoot again.`;
    } else {
      bannerText =
        ownPocketedThisShot > 1
          ? `${currentLabel} sank ${ownPocketedThisShot} ${ownColor} pucks! Shoot again.`
          : `${currentLabel} pocketed a ${ownColor} puck. Shoot again.`;
    }
  } else if (oppPocketedThisShot > 0) {
    nextPlayer = opponent;
    bannerTone = 'neutral';
    bannerText = `${oppColor[0].toUpperCase() + oppColor.slice(1)} puck credited to opponent. ${nextTurnText}`;
  } else {
    nextPlayer = opponent;
    bannerTone = 'neutral';
    bannerText = nextTurnText;
  }

  const p1Pocketed = countPocketed(pieces, P1_COLOR);
  const p2Pocketed = countPocketed(pieces, P2_COLOR);
  const p1Remaining = TOTAL_COINS_PER_COLOR - p1Pocketed;
  const p2Remaining = TOTAL_COINS_PER_COLOR - p2Pocketed;
  const shotsTaken = prevState.shotsTaken + 1;

  let roundSummary: RoundSummary | null = null;
  if (p1Remaining === 0 || p2Remaining === 0) {
    soundCue = 'victory';
    let winner: PlayerId | 'draw';
    let reason: string;

    if (p1Remaining === 0 && p2Remaining === 0) {
      winner = strikerPocketed ? opponent : current;
      reason = `${getPlayerLabel(winner, prevState.mode, 'disc_pool')} won the final double-clear!`;
    } else if (p1Remaining === 0) {
      winner = 1;
      reason = `${getPlayerLabel(1, prevState.mode, 'disc_pool')} cleared all 9 White pucks!`;
    } else {
      winner = 2;
      reason = `${getPlayerLabel(2, prevState.mode, 'disc_pool')} cleared all 9 Black pucks!`;
    }

    roundSummary = {
      winner,
      variant: 'disc_pool',
      reason,
      p1Score: p1Pocketed,
      p2Score: p2Pocketed,
      p1Pocketed,
      p2Pocketed,
      p1Accuracy: calcAccuracy(p1ScoringShots, p1Shots),
      p2Accuracy: calcAccuracy(p2ScoringShots, p2Shots),
      queenOwner: null,
      shotsTaken,
    };
    bannerText = reason;
    bannerTone = 'good';
  }

  const nextStriker = findNearestValidStrikerX(pieces, BOARD_CENTER, nextPlayer);
  strikerPiece.pocketed = false;
  strikerPiece.sinking = undefined;
  strikerPiece.x = nextStriker.x;
  strikerPiece.y = getBaselineY(nextPlayer);
  strikerPiece.vx = 0;
  strikerPiece.vy = 0;
  strikerPiece.spin = 0;

  const nextPhase = roundSummary
    ? 'positioning'
    : prevState.mode === '1p' && nextPlayer === 2
      ? 'ai_thinking'
      : 'positioning';

  return {
    soundCue,
    popupCues,
    nextState: {
      ...prevState,
      currentPlayer: nextPlayer,
      phase: nextPhase,
      pieces,
      strikerX: nextStriker.x,
      strikerValid: nextStriker.valid,
      queenStatus: { state: 'none' },
      p1Score: p1Pocketed,
      p2Score: p2Pocketed,
      p1Pocketed,
      p2Pocketed,
      p1Shots,
      p1ScoringShots,
      p2Shots,
      p2ScoringShots,
      shotsTaken,
      banner: makeBanner(bannerText, bannerTone),
      roundSummary,
    },
  };
}

/**
 * Freestyle: Pocket ANY puck (White = +10 pts, Black = +5 pts, Red Queen = +50 pts).
 * First player to reach FREESTYLE_TARGET_SCORE (100 pts) wins immediately.
 */
function resolveFreestyleOutcome(
  prevState: MatchState,
  pocketEvents: PocketEvent[]
): ShotResolutionResult {
  const pieces: Piece[] = prevState.pieces.map((p) => ({
    ...p,
    sinking: undefined,
  }));

  const current = prevState.currentPlayer;
  const opponent = getOpponent(current);
  let queenStatus: QueenStatus = { ...prevState.queenStatus };
  const strikerPiece = pieces.find((p) => p.type === 'striker')!;
  const queenPiece = pieces.find((p) => p.type === 'queen');

  const strikerPocketed = pocketEvents.some((e) => e.pieceType === 'striker');
  const queenPocketedThisShot = pocketEvents.some((e) => e.pieceType === 'queen');
  const whitePocketedThisShot = pocketEvents.filter((e) => e.pieceType === 'white').length;
  const blackPocketedThisShot = pocketEvents.filter((e) => e.pieceType === 'black').length;
  const coinsPocketedThisShot = whitePocketedThisShot + blackPocketedThisShot;

  let p1Score = prevState.p1Score;
  let p2Score = prevState.p2Score;
  let p1Pocketed = prevState.p1Pocketed;
  let p2Pocketed = prevState.p2Pocketed;
  const p1Shots = prevState.p1Shots + (current === 1 ? 1 : 0);
  const p2Shots = prevState.p2Shots + (current === 2 ? 1 : 0);
  let p1ScoringShots = prevState.p1ScoringShots;
  let p2ScoringShots = prevState.p2ScoringShots;

  let nextPlayer: PlayerId = opponent;
  let bannerText = '';
  let bannerTone: StatusBanner['tone'] = 'neutral';
  let soundCue: ShotResolutionResult['soundCue'] = 'none';
  const popupCues: PopupCue[] = [];

  const currentLabel = getPlayerLabel(current, prevState.mode, 'freestyle');
  const nextTurnText = getTurnPrompt(opponent, prevState.mode, 'freestyle');

  if (strikerPocketed) {
    soundCue = 'foul';
    let details = 'Striker foul!';
    if (queenPocketedThisShot && queenPiece) {
      returnPieceToCenter(pieces, queenPiece);
      queenStatus = { state: 'on_board' };
      details += ' Queen returned.';
    }
    const returned = returnOnePocketedCoin(pieces);
    if (current === 1) {
      p1Score = Math.max(0, p1Score - FREESTYLE_FOUL_PENALTY);
      if (returned) p1Pocketed = Math.max(0, p1Pocketed - 1);
    } else {
      p2Score = Math.max(0, p2Score - FREESTYLE_FOUL_PENALTY);
      if (returned) p2Pocketed = Math.max(0, p2Pocketed - 1);
    }
    details += returned
      ? ` -${FREESTYLE_FOUL_PENALTY} pts & puck returned.`
      : ` -${FREESTYLE_FOUL_PENALTY} pts.`;

    nextPlayer = opponent;
    bannerText = `${details} ${nextTurnText}`;
    bannerTone = 'foul';
    popupCues.push({
      text: `FOUL! -${FREESTYLE_FOUL_PENALTY}`,
      color: '#FB7185',
      x: BOARD_CENTER,
      y: getBaselineY(current) - 42,
    });
  } else {
    const gainedPoints =
      whitePocketedThisShot * FREESTYLE_WHITE_POINTS +
      blackPocketedThisShot * FREESTYLE_BLACK_POINTS +
      (queenPocketedThisShot ? FREESTYLE_QUEEN_POINTS : 0);

    if (gainedPoints > 0) {
      if (current === 1) {
        p1Score += gainedPoints;
        p1Pocketed += coinsPocketedThisShot;
        p1ScoringShots += 1;
      } else {
        p2Score += gainedPoints;
        p2Pocketed += coinsPocketedThisShot;
        p2ScoringShots += 1;
      }
      if (queenPocketedThisShot) {
        queenStatus = { state: 'covered', player: current };
        soundCue = 'cover';
        bannerTone = 'queen';
        bannerText = `${currentLabel} claimed the Red Queen (+${FREESTYLE_QUEEN_POINTS} pts)! Shoot again.`;
        popupCues.push({
          text: `QUEEN +${FREESTYLE_QUEEN_POINTS}!`,
          color: '#FDE047',
          x: BOARD_CENTER,
          y: BOARD_CENTER - 45,
        });
      } else {
        bannerTone = 'good';
        bannerText =
          coinsPocketedThisShot > 1
            ? `${currentLabel} sank ${coinsPocketedThisShot} pucks (+${gainedPoints} pts)! Turn continues.`
            : `${currentLabel} scored +${gainedPoints} pts! Shoot again.`;
      }
      nextPlayer = current;
    } else {
      nextPlayer = opponent;
      bannerText = nextTurnText;
      bannerTone = 'neutral';
    }
  }

  const remainingAll = pieces.filter((p) => !p.pocketed && p.type !== 'striker').length;
  const shotsTaken = prevState.shotsTaken + 1;
  let roundSummary: RoundSummary | null = null;

  if (
    p1Score >= FREESTYLE_TARGET_SCORE ||
    p2Score >= FREESTYLE_TARGET_SCORE ||
    remainingAll === 0
  ) {
    soundCue = 'victory';
    let winner: PlayerId | 'draw';
    let reason: string;

    if (p1Score > p2Score) {
      winner = 1;
      reason = `${getPlayerLabel(1, prevState.mode, 'freestyle')} won Freestyle with ${p1Score} pts!`;
    } else if (p2Score > p1Score) {
      winner = 2;
      reason = `${getPlayerLabel(2, prevState.mode, 'freestyle')} won Freestyle with ${p2Score} pts!`;
    } else {
      winner = 'draw';
      reason = `Board cleared in a ${p1Score}–${p2Score} tie!`;
    }

    roundSummary = {
      winner,
      variant: 'freestyle',
      reason,
      p1Score,
      p2Score,
      p1Pocketed,
      p2Pocketed,
      p1Accuracy: calcAccuracy(p1ScoringShots, p1Shots),
      p2Accuracy: calcAccuracy(p2ScoringShots, p2Shots),
      queenOwner: queenStatus.state === 'covered' ? queenStatus.player : null,
      shotsTaken,
    };
    bannerText = reason;
    bannerTone = 'good';
  }

  const nextStriker = findNearestValidStrikerX(pieces, BOARD_CENTER, nextPlayer);
  strikerPiece.pocketed = false;
  strikerPiece.sinking = undefined;
  strikerPiece.x = nextStriker.x;
  strikerPiece.y = getBaselineY(nextPlayer);
  strikerPiece.vx = 0;
  strikerPiece.vy = 0;
  strikerPiece.spin = 0;

  const nextPhase = roundSummary
    ? 'positioning'
    : prevState.mode === '1p' && nextPlayer === 2
      ? 'ai_thinking'
      : 'positioning';

  return {
    soundCue,
    popupCues,
    nextState: {
      ...prevState,
      currentPlayer: nextPlayer,
      phase: nextPhase,
      pieces,
      strikerX: nextStriker.x,
      strikerValid: nextStriker.valid,
      queenStatus,
      p1Score,
      p2Score,
      p1Pocketed,
      p2Pocketed,
      p1Shots,
      p1ScoringShots,
      p2Shots,
      p2ScoringShots,
      shotsTaken,
      banner: makeBanner(bannerText, bannerTone),
      roundSummary,
    },
  };
}

/**
 * Classic Carrom rule engine: Assigned White vs Black coins + Red Queen cover rules.
 */
function resolveClassicOutcome(
  prevState: MatchState,
  pocketEvents: PocketEvent[]
): ShotResolutionResult {
  const pieces: Piece[] = prevState.pieces.map((p) => ({
    ...p,
    sinking: undefined,
  }));

  const current = prevState.currentPlayer;
  const opponent = getOpponent(current);
  const ownColor = getPlayerColor(current);
  const oppColor = getPlayerColor(opponent);

  let queenStatus: QueenStatus = { ...prevState.queenStatus };
  const queenPiece = pieces.find((p) => p.type === 'queen')!;
  const strikerPiece = pieces.find((p) => p.type === 'striker')!;

  const strikerPocketed = pocketEvents.some((e) => e.pieceType === 'striker');
  const queenPocketedThisShot = pocketEvents.some((e) => e.pieceType === 'queen');
  const ownPocketedThisShot = pocketEvents.filter((e) => e.pieceType === ownColor).length;
  const oppPocketedThisShot = pocketEvents.filter((e) => e.pieceType === oppColor).length;

  const ownPocketedTotal = countPocketed(pieces, ownColor);
  const ownPocketedBeforeShot = ownPocketedTotal - ownPocketedThisShot;

  const p1Shots = prevState.p1Shots + (current === 1 ? 1 : 0);
  const p2Shots = prevState.p2Shots + (current === 2 ? 1 : 0);
  let p1ScoringShots = prevState.p1ScoringShots;
  let p2ScoringShots = prevState.p2ScoringShots;

  let nextPlayer: PlayerId = opponent;
  let bannerText = '';
  let bannerTone: StatusBanner['tone'] = 'neutral';
  let soundCue: ShotResolutionResult['soundCue'] = 'none';
  const popupCues: PopupCue[] = [];

  const currentLabel = getPlayerLabel(current, prevState.mode, 'classic');
  const nextTurnText = getTurnPrompt(opponent, prevState.mode, 'classic');

  if (strikerPocketed) {
    soundCue = 'foul';
    let details = 'Striker foul!';

    if (
      queenPocketedThisShot ||
      (queenStatus.state === 'pending_cover' && queenStatus.player === current)
    ) {
      returnPieceToCenter(pieces, queenPiece);
      queenStatus = { state: 'on_board' };
      details += ' Queen returned to center.';
    }

    const returnedCoin = returnOnePocketedCoin(pieces, ownColor);
    if (returnedCoin) {
      details += ` One ${ownColor} coin returned.`;
    }

    nextPlayer = opponent;
    bannerText = `${details} ${nextTurnText}`;
    bannerTone = 'foul';
    popupCues.push({
      text: 'FOUL!',
      color: '#FB7185',
      x: BOARD_CENTER,
      y: getBaselineY(current) - 42,
    });
  } else {
    const wasPendingCover =
      queenStatus.state === 'pending_cover' && queenStatus.player === current;

    if (wasPendingCover) {
      if (ownPocketedThisShot > 0) {
        queenStatus = { state: 'covered', player: current };
        soundCue = 'cover';
        nextPlayer = current;
        if (current === 1) p1ScoringShots += 1;
        else p2ScoringShots += 1;
        bannerText = `${currentLabel} covered the Red Queen (+3 pts)! Shoot again.`;
        bannerTone = 'queen';
        popupCues.push({
          text: 'COVERED! +3',
          color: '#FDE047',
          x: BOARD_CENTER,
          y: BOARD_CENTER - 48,
        });
      } else {
        returnPieceToCenter(pieces, queenPiece);
        queenStatus = { state: 'on_board' };
        nextPlayer = opponent;
        bannerText = `Queen not covered — returned to center. ${nextTurnText}`;
        bannerTone = 'foul';
        popupCues.push({
          text: 'QUEEN RETURNED',
          color: '#FCA5A5',
          x: BOARD_CENTER,
          y: BOARD_CENTER - 42,
        });
      }
    } else if (queenPocketedThisShot) {
      const eligibleForQueen = ownPocketedBeforeShot > 0 || ownPocketedThisShot > 0;
      if (!eligibleForQueen) {
        returnPieceToCenter(pieces, queenPiece);
        queenStatus = { state: 'on_board' };
        nextPlayer = opponent;
        bannerText = `Queen returned — pocket at least one ${ownColor} piece first.`;
        bannerTone = 'foul';
        popupCues.push({
          text: 'POCKET OWN FIRST',
          color: '#FCA5A5',
          x: BOARD_CENTER,
          y: BOARD_CENTER - 42,
        });
      } else if (ownPocketedThisShot > 0) {
        queenStatus = { state: 'covered', player: current };
        soundCue = 'cover';
        nextPlayer = current;
        if (current === 1) p1ScoringShots += 1;
        else p2ScoringShots += 1;
        bannerText = `${currentLabel} pocketed & covered the Red Queen (+3 pts)!`;
        bannerTone = 'queen';
        popupCues.push({
          text: 'COVERED! +3',
          color: '#FDE047',
          x: BOARD_CENTER,
          y: BOARD_CENTER - 48,
        });
      } else {
        queenStatus = { state: 'pending_cover', player: current };
        nextPlayer = current;
        if (current === 1) p1ScoringShots += 1;
        else p2ScoringShots += 1;
        bannerText = `Red Queen pocketed! Sink a ${ownColor} piece next shot to cover.`;
        bannerTone = 'queen';
        popupCues.push({
          text: 'COVER QUEEN!',
          color: '#FB7185',
          x: BOARD_CENTER,
          y: BOARD_CENTER - 48,
        });
      }
    } else if (ownPocketedThisShot > 0) {
      nextPlayer = current;
      if (current === 1) p1ScoringShots += 1;
      else p2ScoringShots += 1;
      bannerTone = 'good';
      if (oppPocketedThisShot > 0) {
        bannerText = `${currentLabel} pocketed ${ownPocketedThisShot} ${ownColor} & ${oppPocketedThisShot} ${oppColor}. Shoot again.`;
      } else {
        bannerText =
          ownPocketedThisShot > 1
            ? `${currentLabel} sank ${ownPocketedThisShot} ${ownColor} coins! Turn continues.`
            : `${currentLabel} pocketed a ${ownColor} coin. Shoot again.`;
      }
    } else if (oppPocketedThisShot > 0) {
      nextPlayer = opponent;
      bannerTone = 'neutral';
      bannerText = `${oppColor[0].toUpperCase() + oppColor.slice(1)} piece credited to opponent. ${nextTurnText}`;
    } else {
      nextPlayer = opponent;
      bannerTone = 'neutral';
      bannerText = nextTurnText;
    }
  }

  // Safeguard: prevent clearing final coin while Queen is unclaimed on board
  const p1RemCheck = countRemaining(pieces, P1_COLOR);
  const p2RemCheck = countRemaining(pieces, P2_COLOR);

  if (queenStatus.state === 'on_board') {
    if (p1RemCheck === 0) {
      returnOnePocketedCoin(pieces, P1_COLOR);
      if (current === 1) {
        nextPlayer = 2;
        bannerText = 'Sink & cover the Red Queen before clearing your final White piece!';
        bannerTone = 'foul';
      }
    } else if (p2RemCheck === 0) {
      returnOnePocketedCoin(pieces, P2_COLOR);
      if (current === 2) {
        nextPlayer = 1;
        bannerText = 'Sink & cover the Red Queen before clearing your final Black piece!';
        bannerTone = 'foul';
      }
    }
  }

  const scores = computeClassicScores(pieces, queenStatus);
  const p1Remaining = TOTAL_COINS_PER_COLOR - scores.p1Pocketed;
  const p2Remaining = TOTAL_COINS_PER_COLOR - scores.p2Pocketed;
  const shotsTaken = prevState.shotsTaken + 1;

  let roundSummary: RoundSummary | null = null;
  const queenSettled = queenStatus.state === 'covered';

  if (queenSettled && (p1Remaining === 0 || p2Remaining === 0)) {
    soundCue = 'victory';
    let winner: PlayerId | 'draw';
    let reason: string;

    if (p1Remaining === 0 && p2Remaining === 0) {
      winner = scores.p1Score > scores.p2Score ? 1 : scores.p2Score > scores.p1Score ? 2 : 'draw';
      reason = 'Both colors cleared — decided by Queen bonus points.';
    } else if (p1Remaining === 0) {
      winner = 1;
      reason = `${getPlayerLabel(1, prevState.mode, 'classic')} cleared all 9 White pieces!`;
    } else {
      winner = 2;
      reason = `${getPlayerLabel(2, prevState.mode, 'classic')} cleared all 9 Black pieces!`;
    }

    roundSummary = {
      winner,
      variant: 'classic',
      reason,
      p1Score: scores.p1Score,
      p2Score: scores.p2Score,
      p1Pocketed: scores.p1Pocketed,
      p2Pocketed: scores.p2Pocketed,
      p1Accuracy: calcAccuracy(p1ScoringShots, p1Shots),
      p2Accuracy: calcAccuracy(p2ScoringShots, p2Shots),
      queenOwner: queenStatus.state === 'covered' ? queenStatus.player : null,
      shotsTaken,
    };
    bannerText = reason;
    bannerTone = 'good';
  }

  const nextStriker = findNearestValidStrikerX(pieces, BOARD_CENTER, nextPlayer);
  strikerPiece.pocketed = false;
  strikerPiece.sinking = undefined;
  strikerPiece.x = nextStriker.x;
  strikerPiece.y = getBaselineY(nextPlayer);
  strikerPiece.vx = 0;
  strikerPiece.vy = 0;
  strikerPiece.spin = 0;

  const nextPhase = roundSummary
    ? 'positioning'
    : prevState.mode === '1p' && nextPlayer === 2
      ? 'ai_thinking'
      : 'positioning';

  return {
    soundCue,
    popupCues,
    nextState: {
      ...prevState,
      currentPlayer: nextPlayer,
      phase: nextPhase,
      pieces,
      strikerX: nextStriker.x,
      strikerValid: nextStriker.valid,
      queenStatus,
      p1Score: scores.p1Score,
      p2Score: scores.p2Score,
      p1Pocketed: scores.p1Pocketed,
      p2Pocketed: scores.p2Pocketed,
      p1Shots,
      p1ScoringShots,
      p2Shots,
      p2ScoringShots,
      shotsTaken,
      banner: makeBanner(bannerText, bannerTone),
      roundSummary,
    },
  };
}
