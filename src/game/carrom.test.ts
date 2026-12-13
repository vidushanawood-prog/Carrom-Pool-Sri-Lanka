import assert from 'node:assert/strict';
import test from 'node:test';
import { computeAiShot } from './ai';
import {
  BASELINE_MAX_X,
  BASELINE_MIN_X,
  BOARD_CENTER,
  COIN_MASS,
  COIN_RADIUS,
  FREESTYLE_BLACK_POINTS,
  FREESTYLE_FOUL_PENALTY,
  FREESTYLE_QUEEN_POINTS,
  FREESTYLE_TARGET_SCORE,
  FREESTYLE_WHITE_POINTS,
  PHYSICS_FIXED_DT,
  PLAY_MAX,
  PLAY_MIN,
  POCKETS,
  STRIKER_MASS,
  STRIKER_RADIUS,
} from './constants';
import { computeAimPreview, powerToSpeed, stepPhysics } from './physics';
import {
  applyMatchOutcome,
  createDefaultProfile,
  unlockOrEquipBoard,
  unlockOrEquipStriker,
} from './progression';
import {
  countPocketed,
  countRemaining,
  createInitialMatchState,
  createInitialPieces,
  handleTurnTimeout,
  resolveShotOutcome,
} from './rules';
import type { Piece } from './types';

test('initial racks: Classic/Freestyle have 19 pucks + striker; Disc Pool omits Queen (18 pucks + striker)', () => {
  const classicPieces = createInitialPieces('classic');
  assert.equal(classicPieces.filter((p) => p.type === 'white').length, 9);
  assert.equal(classicPieces.filter((p) => p.type === 'black').length, 9);
  assert.equal(classicPieces.filter((p) => p.type === 'queen').length, 1);
  assert.equal(classicPieces.filter((p) => p.type === 'striker').length, 1);

  const queen = classicPieces.find((p) => p.type === 'queen')!;
  assert.equal(queen.x, BOARD_CENTER);
  assert.equal(queen.y, BOARD_CENTER);

  const discPoolPieces = createInitialPieces('disc_pool');
  assert.equal(discPoolPieces.filter((p) => p.type === 'white').length, 9);
  assert.equal(discPoolPieces.filter((p) => p.type === 'black').length, 9);
  assert.equal(discPoolPieces.filter((p) => p.type === 'queen').length, 0);
  assert.equal(discPoolPieces.filter((p) => p.type === 'striker').length, 1);

  for (const pieces of [classicPieces, discPoolPieces]) {
    for (let i = 0; i < pieces.length; i++) {
      for (let j = i + 1; j < pieces.length; j++) {
        const a = pieces[i];
        const b = pieces[j];
        const dist = Math.hypot(a.x - b.x, a.y - b.y);
        assert.ok(dist >= a.radius + b.radius - 0.01);
      }
    }
  }
});

test('sub-stepped physics prevents tunneling at 100% power and settles to rest', () => {
  const pieces: Piece[] = [
    {
      id: 'w1',
      type: 'white',
      x: 500,
      y: 500,
      vx: 0,
      vy: 0,
      radius: COIN_RADIUS,
      mass: COIN_MASS,
      pocketed: false,
    },
    {
      id: 'striker',
      type: 'striker',
      x: 500,
      y: 802,
      vx: 0,
      vy: -powerToSpeed(1, 1.14),
      radius: STRIKER_RADIUS,
      mass: STRIKER_MASS,
      pocketed: false,
    },
  ];

  let coinMoved = false;
  let settled = false;

  for (let frame = 0; frame < 600; frame++) {
    const res = stepPhysics(pieces, PHYSICS_FIXED_DT);
    for (const p of pieces) {
      if (!p.pocketed) {
        assert.ok(p.x >= PLAY_MIN + p.radius - 0.1 && p.x <= PLAY_MAX - p.radius + 0.1);
        assert.ok(p.y >= PLAY_MIN + p.radius - 0.1 && p.y <= PLAY_MAX - p.radius + 0.1);
      }
    }
    if (Math.hypot(pieces[0].vx, pieces[0].vy) > 100) coinMoved = true;
    if (!res.anyMoving) {
      settled = true;
      break;
    }
  }

  assert.equal(coinMoved, true);
  assert.equal(settled, true);
});

test('ghost-ball aim preview detects piece hit, wall reflection, and spin bank deflection', () => {
  const state = createInitialMatchState('1p', 'pro', 'classic');
  const striker = state.pieces.find((p) => p.type === 'striker')!;

  const pieceHit = computeAimPreview(striker, state.pieces, -Math.PI / 2, 0.7, 0, 1.2);
  assert.equal(pieceHit.hitKind, 'piece');
  assert.ok(pieceHit.targetPieceStart && pieceHit.targetPieceEnd);

  const wallNeutral = computeAimPreview(striker, state.pieces, Math.PI, 0.7, 0, 1.0);
  const wallSpinRight = computeAimPreview(striker, state.pieces, Math.PI, 0.7, 0.75, 1.0);
  assert.equal(wallNeutral.hitKind, 'wall');
  assert.equal(wallSpinRight.hitKind, 'wall');
  assert.ok(wallNeutral.reflectionEnd && wallSpinRight.reflectionEnd);
  assert.notEqual(
    Math.round(wallNeutral.reflectionEnd.y),
    Math.round(wallSpinRight.reflectionEnd.y),
    'Spin english must deflect wall reflection trajectory'
  );
});

test('Classic Carrom rules: own piece continues turn, striker foul returns coin, Queen cover works', () => {
  const s0 = createInitialMatchState('2p', 'pro', 'classic');
  s0.pieces.find((p) => p.id === 'w1')!.pocketed = true;

  const r1 = resolveShotOutcome(s0, [
    { pieceId: 'w1', pieceType: 'white', pocketIndex: 0 },
  ]);
  assert.equal(r1.nextState.currentPlayer, 1);
  assert.equal(r1.nextState.p1Score, 1);

  // Pocket Queen -> pending cover
  const sQueen = structuredClone(r1.nextState);
  sQueen.pieces.find((p) => p.type === 'queen')!.pocketed = true;
  const rPending = resolveShotOutcome(sQueen, [
    { pieceId: 'queen', pieceType: 'queen', pocketIndex: 1 },
  ]);
  assert.equal(rPending.nextState.queenStatus.state, 'pending_cover');
  assert.equal(rPending.nextState.currentPlayer, 1);

  // Cover Queen on next shot -> +3 bonus
  const sCover = structuredClone(rPending.nextState);
  sCover.pieces.find((p) => p.id === 'w2')!.pocketed = true;
  const rCovered = resolveShotOutcome(sCover, [
    { pieceId: 'w2', pieceType: 'white', pocketIndex: 0 },
  ]);
  assert.equal(rCovered.soundCue, 'cover');
  assert.equal(rCovered.nextState.queenStatus.state, 'covered');
  assert.equal(rCovered.nextState.p1Score, 5);

  // Striker foul returns 1 white coin & ends turn
  const sFoul = structuredClone(rCovered.nextState);
  sFoul.pieces.find((p) => p.type === 'striker')!.pocketed = true;
  const rFoul = resolveShotOutcome(sFoul, [
    { pieceId: 'striker', pieceType: 'striker', pocketIndex: 2 },
  ]);
  assert.equal(rFoul.soundCue, 'foul');
  assert.equal(rFoul.nextState.currentPlayer, 2);
  assert.equal(countPocketed(rFoul.nextState.pieces, 'white'), 1);
});

test('Disc Pool rules: assigned White/Black only, no Queen, clearing all 9 own pucks wins', () => {
  const s0 = createInitialMatchState('1p', 'pro', 'disc_pool');
  assert.equal(s0.queenStatus.state, 'none');
  assert.equal(s0.pieces.some((p) => p.type === 'queen'), false);

  // Pocketing opponent Black puck ends turn & credits opponent
  s0.pieces.find((p) => p.id === 'b1')!.pocketed = true;
  const rOpp = resolveShotOutcome(s0, [
    { pieceId: 'b1', pieceType: 'black', pocketIndex: 0 },
  ]);
  assert.equal(rOpp.nextState.currentPlayer, 2);
  assert.equal(rOpp.nextState.p2Pocketed, 1);

  // Clearing all 9 White pucks on Player 1 turn wins immediately without Queen
  const sWin = createInitialMatchState('1p', 'pro', 'disc_pool');
  for (const p of sWin.pieces) {
    if (p.type === 'white') p.pocketed = true;
  }
  const rWin = resolveShotOutcome(sWin, [
    { pieceId: 'w9', pieceType: 'white', pocketIndex: 1 },
  ]);
  assert.equal(rWin.soundCue, 'victory');
  assert.equal(rWin.nextState.roundSummary?.winner, 1);
  assert.equal(rWin.nextState.roundSummary?.variant, 'disc_pool');
  assert.equal(rWin.nextState.roundSummary?.queenOwner, null);
});

test('Freestyle rules: White +10, Black +5, Queen +50, foul -10, reaching target wins', () => {
  const s0 = createInitialMatchState('1p', 'pro', 'freestyle');
  // Player 1 pockets 1 White (+10) and 1 Black (+5) -> +15 pts & keeps turn
  s0.pieces.find((p) => p.id === 'w1')!.pocketed = true;
  s0.pieces.find((p) => p.id === 'b1')!.pocketed = true;
  const r1 = resolveShotOutcome(s0, [
    { pieceId: 'w1', pieceType: 'white', pocketIndex: 0 },
    { pieceId: 'b1', pieceType: 'black', pocketIndex: 1 },
  ]);
  assert.equal(r1.nextState.currentPlayer, 1);
  assert.equal(
    r1.nextState.p1Score,
    FREESTYLE_WHITE_POINTS + FREESTYLE_BLACK_POINTS
  );

  // Pocket Red Queen in Freestyle -> instant +50 pts & keeps turn
  const sQ = structuredClone(r1.nextState);
  sQ.pieces.find((p) => p.type === 'queen')!.pocketed = true;
  const r2 = resolveShotOutcome(sQ, [
    { pieceId: 'queen', pieceType: 'queen', pocketIndex: 0 },
  ]);
  assert.equal(r2.nextState.queenStatus.state, 'covered');
  assert.equal(
    r2.nextState.p1Score,
    FREESTYLE_WHITE_POINTS + FREESTYLE_BLACK_POINTS + FREESTYLE_QUEEN_POINTS
  );
  assert.equal(r2.nextState.currentPlayer, 1);

  // Striker foul deducts FREESTYLE_FOUL_PENALTY and switches turn
  const sFoul = structuredClone(r2.nextState);
  sFoul.pieces.find((p) => p.type === 'striker')!.pocketed = true;
  const rFoul = resolveShotOutcome(sFoul, [
    { pieceId: 'striker', pieceType: 'striker', pocketIndex: 2 },
  ]);
  assert.equal(rFoul.soundCue, 'foul');
  assert.equal(rFoul.nextState.currentPlayer, 2);
  assert.equal(
    rFoul.nextState.p1Score,
    r2.nextState.p1Score - FREESTYLE_FOUL_PENALTY
  );

  // Reach target score (100) -> immediate victory
  const sWin = structuredClone(r2.nextState);
  sWin.p1Score = FREESTYLE_TARGET_SCORE - FREESTYLE_WHITE_POINTS;
  sWin.pieces.find((p) => p.id === 'w2')!.pocketed = true;
  const rWin = resolveShotOutcome(sWin, [
    { pieceId: 'w2', pieceType: 'white', pocketIndex: 3 },
  ]);
  assert.equal(rWin.soundCue, 'victory');
  assert.equal(rWin.nextState.roundSummary?.winner, 1);
  assert.equal(rWin.nextState.roundSummary?.variant, 'freestyle');
  assert.equal(rWin.nextState.p1Score, FREESTYLE_TARGET_SCORE);
});

test('turn timeout passes turn and returns pending Queen to center', () => {
  const s0 = createInitialMatchState('2p', 'pro', 'classic');
  s0.queenStatus = { state: 'pending_cover', player: 1 };
  s0.pieces.find((p) => p.type === 'queen')!.pocketed = true;
  const next = handleTurnTimeout(s0);
  assert.equal(next.currentPlayer, 2);
  assert.equal(next.queenStatus.state, 'on_board');
  assert.equal(next.pieces.find((p) => p.type === 'queen')!.pocketed, false);
});

test('AI planner computes valid shots for Rookie, Pro, and Master in all 3 modes', () => {
  for (const variant of ['disc_pool', 'classic', 'freestyle'] as const) {
    const state = createInitialMatchState('1p', 'master', variant);
    for (const diff of ['rookie', 'pro', 'master'] as const) {
      const plan = computeAiShot(state.pieces, state.queenStatus, diff, variant, () => 0.5);
      assert.ok(plan.strikerX >= BASELINE_MIN_X && plan.strikerX <= BASELINE_MAX_X);
      assert.ok(Number.isFinite(plan.vx) && Number.isFinite(plan.vy));
      assert.ok(Math.hypot(plan.vx, plan.vy) >= 200);
    }
  }
  assert.equal(POCKETS.length, 4);
  assert.equal(countRemaining(createInitialPieces('disc_pool'), 'white'), 9);
});

test('progression awards coins, XP, levels up, and handles Striker/Board shop unlocks', () => {
  const p0 = createDefaultProfile(); // starts with 250 coins
  // Buy Dragon Gold (200 coins)
  const buyStriker = unlockOrEquipStriker(p0, 'dragon-gold');
  assert.equal(buyStriker.changed, true);
  assert.equal(buyStriker.nextProfile.coins, 50);
  assert.equal(buyStriker.nextProfile.selectedStrikerId, 'dragon-gold');

  // Cannot buy Emerald Arena (200 coins) with only 50 coins
  const failBoard = unlockOrEquipBoard(buyStriker.nextProfile, 'emerald-club');
  assert.equal(failBoard.changed, false);
  assert.equal(failBoard.nextProfile.coins, 50);

  // Win a Pro match -> earn coins, XP, streak & level up
  const { nextProfile, reward } = applyMatchOutcome(
    buyStriker.nextProfile,
    {
      winner: 1,
      variant: 'disc_pool',
      reason: 'Reached 11 points!',
      p1Score: 11,
      p2Score: 4,
      p1Pocketed: 8,
      p2Pocketed: 4,
      p1Accuracy: 75,
      p2Accuracy: 40,
      queenOwner: 1,
      shotsTaken: 14,
    },
    '1p',
    'pro'
  );
  assert.ok(reward.coinsEarned >= 200);
  assert.equal(reward.leveledUp, true);
  assert.equal(nextProfile.level, 2);
  assert.equal(nextProfile.winStreak, 1);

  // Now Emerald Arena (200 coins) is affordable and unlocks cleanly
  const buyBoard = unlockOrEquipBoard(nextProfile, 'emerald-club');
  assert.equal(buyBoard.changed, true);
  assert.equal(buyBoard.nextProfile.selectedBoardId, 'emerald-club');
});
