import {
  BASELINE_MAX_X,
  BASELINE_MIN_X,
  BASELINE_TOP_Y,
  BOARD_CENTER,
  COIN_RADIUS,
  PLAY_MAX,
  PLAY_MIN,
  POCKETS,
  STRIKER_RADIUS,
} from './constants';
import { powerToSpeed } from './physics';
import { countPocketed, findNearestValidStrikerX, isStrikerPositionValid } from './rules';
import type { AiDifficulty, GameVariant, Piece, QueenStatus, ShotPlan } from './types';

interface CandidateShot {
  strikerX: number;
  angle: number;
  power: number;
  spin: number;
  score: number;
}

function countObstaclesAlongSegment(
  pieces: Piece[],
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  corridorRadius: number,
  ignoreIds: Set<string>
): number {
  const vx = x2 - x1;
  const vy = y2 - y1;
  const segLenSq = vx * vx + vy * vy;
  if (segLenSq < 1) return 0;

  let obstacles = 0;
  for (const p of pieces) {
    if (p.pocketed || ignoreIds.has(p.id)) continue;
    const t = Math.max(0, Math.min(1, ((p.x - x1) * vx + (p.y - y1) * vy) / segLenSq));
    const projX = x1 + t * vx;
    const projY = y1 + t * vy;
    const dist = Math.hypot(p.x - projX, p.y - projY);
    if (dist < p.radius + corridorRadius) {
      obstacles++;
    }
  }
  return obstacles;
}

/**
 * Smart Carrom AI for Rookie, Pro, and Master difficulties across both
 * Classic Carrom and Disc Pool (Freestyle) modes. Evaluates direct shots,
 * angled cuts, cushion bank rebounds, and cluster breaks.
 */
export function computeAiShot(
  pieces: Piece[],
  queenStatus: QueenStatus,
  difficulty: AiDifficulty,
  variant: GameVariant = 'classic',
  rng: () => number = Math.random
): ShotPlan {
  const aiPocketedBlack = countPocketed(pieces, 'black');
  const mustCoverQueen =
    variant === 'classic' &&
    queenStatus.state === 'pending_cover' &&
    queenStatus.player === 2;

  const targets = pieces.filter((p) => {
    if (p.pocketed || p.type === 'striker') return false;
    if (variant === 'freestyle') return true; // Any puck scores in Freestyle!
    if (variant === 'disc_pool') return p.type === 'black'; // Disc Pool: own color only, no Queen
    if (p.type === 'black') return true;
    if (p.type === 'queen' && !mustCoverQueen && aiPocketedBlack >= 1) return true;
    return false;
  });

  const baselineSamples: number[] = [];
  const step = difficulty === 'master' ? 22 : 28;
  for (let x = BASELINE_MIN_X; x <= BASELINE_MAX_X; x += step) {
    if (isStrikerPositionValid(pieces, x, 2)) {
      baselineSamples.push(x);
    }
  }
  if (baselineSamples.length === 0) {
    baselineSamples.push(findNearestValidStrikerX(pieces, BOARD_CENTER, 2).x);
  }

  const candidates: CandidateShot[] = [];

  for (const target of targets) {
    const isQueen = target.type === 'queen';
    const isWhite = target.type === 'white';
    const ignoreForCoin = new Set<string>(['striker', target.id]);

    for (let pIdx = 0; pIdx < POCKETS.length; pIdx++) {
      const pocket = POCKETS[pIdx];
      const toPocketX = pocket.x - target.x;
      const toPocketY = pocket.y - target.y;
      const distToPocket = Math.hypot(toPocketX, toPocketY);
      if (distToPocket < 5) continue;

      const ux = toPocketX / distToPocket;
      const uy = toPocketY / distToPocket;
      const contactDist = STRIKER_RADIUS + COIN_RADIUS - 1.5;
      const ghostX = target.x - ux * contactDist;
      const ghostY = target.y - uy * contactDist;

      const coinPathBlockers = countObstaclesAlongSegment(
        pieces,
        target.x,
        target.y,
        pocket.x,
        pocket.y,
        COIN_RADIUS * 0.86,
        ignoreForCoin
      );

      for (const sx of baselineSamples) {
        const sy = BASELINE_TOP_Y;
        const shotDx = ghostX - sx;
        const shotDy = ghostY - sy;
        const shotDist = Math.hypot(shotDx, shotDy);
        if (shotDist < STRIKER_RADIUS + 8) continue;

        const sUx = shotDx / shotDist;
        const sUy = shotDy / shotDist;
        const alignment = sUx * ux + sUy * uy;

        // 1. Direct & cut shots
        if (alignment >= 0.34) {
          const strikerPathBlockers = countObstaclesAlongSegment(
            pieces,
            sx,
            sy,
            ghostX,
            ghostY,
            STRIKER_RADIUS * 0.84,
            ignoreForCoin
          );

          const neededPower = Math.max(
            0.28,
            Math.min(0.95, (shotDist + distToPocket * 1.12) / (1080 * Math.max(0.45, alignment)))
          );

          let score = 105;
          score += alignment * 78;
          score -= (shotDist + distToPocket) * 0.062;
          score -= coinPathBlockers * 65;
          score -= strikerPathBlockers * 55;
          if (variant === 'freestyle') {
            if (isQueen) score += 58;
            else if (isWhite) score += 20;
            else score += 6;
          } else {
            if (isQueen) score += 30;
            if (mustCoverQueen && target.type === 'black') score += 22;
          }
          if (pIdx >= 2) score += 12;

          candidates.push({
            strikerX: sx,
            angle: Math.atan2(shotDy, shotDx),
            power: neededPower,
            spin: 0,
            score,
          });
        }

        // 2. Pro & Master cushion bank shot evaluation when piece sits behind baseline (top pockets)
        if (difficulty !== 'rookie' && target.y < BASELINE_TOP_Y + 95 && pIdx < 2) {
          // Mirror ghost point across bottom cushion (y = PLAY_MAX - STRIKER_RADIUS)
          const wallY = PLAY_MAX - STRIKER_RADIUS;
          const mirroredGhostY = 2 * wallY - ghostY;
          const bDx = ghostX - sx;
          const bDy = mirroredGhostY - sy;
          const bDist = Math.hypot(bDx, bDy);
          if (bDist > 120) {
            const tWall = (wallY - sy) / bDy;
            const hitWallX = sx + bDx * tWall;
            if (hitWallX > PLAY_MIN + 70 && hitWallX < PLAY_MAX - 70) {
              const incomingUx = (ghostX - hitWallX) / Math.hypot(ghostX - hitWallX, ghostY - wallY);
              const incomingUy = (ghostY - wallY) / Math.hypot(ghostX - hitWallX, ghostY - wallY);
              const bankAlign = incomingUx * ux + incomingUy * uy;
              if (bankAlign > 0.55) {
                const blockers1 = countObstaclesAlongSegment(
                  pieces,
                  sx,
                  sy,
                  hitWallX,
                  wallY,
                  STRIKER_RADIUS * 0.85,
                  ignoreForCoin
                );
                const blockers2 = countObstaclesAlongSegment(
                  pieces,
                  hitWallX,
                  wallY,
                  ghostX,
                  ghostY,
                  STRIKER_RADIUS * 0.85,
                  ignoreForCoin
                );
                const bankScore =
                  86 +
                  bankAlign * 55 -
                  (blockers1 + blockers2) * 58 -
                  coinPathBlockers * 65 -
                  bDist * 0.045 +
                  (isQueen ? 24 : 0);

                candidates.push({
                  strikerX: sx,
                  angle: Math.atan2(bDy, bDx),
                  power: Math.min(0.95, 0.56 + bDist / 2200),
                  spin: 0,
                  score: bankScore,
                });
              }
            }
          }
        }
      }
    }
  }

  // Fallback cluster break shot into densest target group
  if (candidates.length === 0 && targets.length > 0) {
    const sx = baselineSamples[Math.floor(baselineSamples.length / 2)];
    const target = targets[0];
    const angle = Math.atan2(target.y - BASELINE_TOP_Y, target.x - sx);
    candidates.push({
      strikerX: sx,
      angle,
      power: 0.82,
      spin: 0,
      score: 12,
    });
  }

  candidates.sort((a, b) => b.score - a.score);

  let chosen: CandidateShot;
  let angleJitterDeg: number;
  let powerJitter: number;

  if (difficulty === 'rookie') {
    const pool = Math.min(candidates.length, 6);
    chosen = candidates[Math.floor(rng() * pool)] ?? candidates[0];
    angleJitterDeg = 4.6;
    powerJitter = 0.14;
  } else if (difficulty === 'pro') {
    const pool = Math.min(candidates.length, 3);
    chosen = candidates[Math.floor(rng() * pool)] ?? candidates[0];
    angleJitterDeg = 1.65;
    powerJitter = 0.06;
  } else {
    chosen = candidates[0];
    angleJitterDeg = 0.38;
    powerJitter = 0.022;
  }

  const finalStrikerX = chosen ? chosen.strikerX : BOARD_CENTER;
  const jitterRad = ((rng() * 2 - 1) * angleJitterDeg * Math.PI) / 180;
  const finalAngle = (chosen ? chosen.angle : Math.PI / 2) + jitterRad;
  const finalPower = Math.max(
    0.24,
    Math.min(0.98, (chosen ? chosen.power : 0.74) + (rng() * 2 - 1) * powerJitter)
  );
  const speed = powerToSpeed(finalPower);

  return {
    strikerX: finalStrikerX,
    angle: finalAngle,
    power: finalPower,
    spin: chosen?.spin ?? 0,
    vx: Math.cos(finalAngle) * speed,
    vy: Math.sin(finalAngle) * speed,
  };
}
