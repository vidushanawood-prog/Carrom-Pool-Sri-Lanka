import {
  BOARD_CENTER,
  LINEAR_FRICTION,
  MAX_SHOT_SPEED,
  MIN_SHOT_SPEED,
  PHYSICS_SUBSTEPS,
  PLAY_MAX,
  PLAY_MIN,
  POCKET_CAPTURE_RADIUS,
  POCKET_PULL_RADIUS,
  POCKET_RADIUS,
  POCKETS,
  RESTITUTION_PIECE,
  RESTITUTION_WALL,
  SPIN_CURVE_ACCEL,
  SPIN_WALL_DEFLECTION,
  STOP_SPEED_THRESHOLD,
  STRIKER_RADIUS,
  VISCOUS_DAMPING,
} from './constants';
import type { AimPreview, CollisionEvent, Piece, PocketEvent, Vec2 } from './types';

export interface PhysicsStepResult {
  pocketed: PocketEvent[];
  collisions: CollisionEvent[];
  anyMoving: boolean;
}

/**
 * Convert normalized power [0..1] into initial striker velocity magnitude,
 * subtly scaled by the equipped striker's Force stat multiplier.
 */
export function powerToSpeed(power: number, forceMultiplier = 1): number {
  const p = Math.max(0, Math.min(1, power));
  const curved = Math.pow(p, 1.12);
  return (MIN_SHOT_SPEED + (MAX_SHOT_SPEED - MIN_SHOT_SPEED) * curved) * forceMultiplier;
}

function rotateVector(vx: number, vy: number, radians: number): Vec2 {
  const c = Math.cos(radians);
  const s = Math.sin(radians);
  return {
    x: vx * c - vy * s,
    y: vx * s + vy * c,
  };
}

function applyWallSpinDeflection(p: Piece): void {
  const spin = p.spin ?? 0;
  if (Math.abs(spin) < 0.02) return;
  const deflected = rotateVector(p.vx, p.vy, spin * SPIN_WALL_DEFLECTION);
  p.vx = deflected.x;
  p.vy = deflected.y;
  p.spin = spin * 0.35;
}

/**
 * Advance all active pieces by `dt` seconds using sub-stepped 2D circle physics.
 * Supports subtle striker english/spin on cushion rebounds and curved paths.
 */
export function stepPhysics(pieces: Piece[], dt: number): PhysicsStepResult {
  const clampedDt = Math.min(dt, 0.05);
  const subDt = clampedDt / PHYSICS_SUBSTEPS;
  const pocketed: PocketEvent[] = [];
  const collisions: CollisionEvent[] = [];

  // Advance sink suction animations for already-pocketed pieces
  for (const p of pieces) {
    if (p.sinking) {
      p.sinking.progress = Math.min(1, p.sinking.progress + clampedDt * 4.5);
      if (p.sinking.progress >= 1) {
        p.sinking = undefined;
      }
    }
  }

  for (let step = 0; step < PHYSICS_SUBSTEPS; step++) {
    // 1. Integrate positions, subtle spin curve, pocket-rim suction, and friction
    for (const p of pieces) {
      if (p.pocketed) continue;

      // Subtle lateral curve from striker english while moving briskly
      if (p.spin && Math.abs(p.spin) > 0.02) {
        const spd = Math.hypot(p.vx, p.vy);
        if (spd > 180) {
          const perpX = -p.vy / spd;
          const perpY = p.vx / spd;
          const curve = p.spin * SPIN_CURVE_ACCEL * Math.min(1, spd / 1200) * subDt;
          p.vx += perpX * curve;
          p.vy += perpY * curve;
          p.spin *= Math.max(0, 1 - subDt * 0.85);
        } else {
          p.spin *= Math.max(0, 1 - subDt * 3.0);
        }
      }

      p.x += p.vx * subDt;
      p.y += p.vy * subDt;

      // Pocket capture & suction pull around the pocket rim
      for (let i = 0; i < POCKETS.length; i++) {
        const pocket = POCKETS[i];
        const dx = pocket.x - p.x;
        const dy = pocket.y - p.y;
        const distSq = dx * dx + dy * dy;

        if (distSq <= POCKET_CAPTURE_RADIUS * POCKET_CAPTURE_RADIUS) {
          p.pocketed = true;
          p.vx = 0;
          p.vy = 0;
          p.spin = 0;
          p.sinking = {
            pocketIndex: i,
            progress: 0,
            startX: p.x,
            startY: p.y,
          };
          pocketed.push({
            pieceId: p.id,
            pieceType: p.type,
            pocketIndex: i,
          });
          break;
        } else if (distSq < POCKET_PULL_RADIUS * POCKET_PULL_RADIUS && distSq > 0.001) {
          const dist = Math.sqrt(distSq);
          const pullStrength = (1 - dist / POCKET_PULL_RADIUS) * 560;
          p.vx += (dx / dist) * pullStrength * subDt;
          p.vy += (dy / dist) * pullStrength * subDt;
        }
      }

      if (p.pocketed) continue;

      // Cushion wall bounces + spin english deflection
      const minX = PLAY_MIN + p.radius;
      const maxX = PLAY_MAX - p.radius;
      const minY = PLAY_MIN + p.radius;
      const maxY = PLAY_MAX - p.radius;

      if (p.x < minX) {
        const impact = Math.abs(p.vx);
        p.x = minX;
        p.vx = Math.abs(p.vx) * RESTITUTION_WALL;
        applyWallSpinDeflection(p);
        if (impact > 45) {
          collisions.push({
            type: 'wall',
            x: PLAY_MIN,
            y: p.y,
            intensity: Math.min(1, impact / 1200),
          });
        }
      } else if (p.x > maxX) {
        const impact = Math.abs(p.vx);
        p.x = maxX;
        p.vx = -Math.abs(p.vx) * RESTITUTION_WALL;
        applyWallSpinDeflection(p);
        if (impact > 45) {
          collisions.push({
            type: 'wall',
            x: PLAY_MAX,
            y: p.y,
            intensity: Math.min(1, impact / 1200),
          });
        }
      }

      if (p.y < minY) {
        const impact = Math.abs(p.vy);
        p.y = minY;
        p.vy = Math.abs(p.vy) * RESTITUTION_WALL;
        applyWallSpinDeflection(p);
        if (impact > 45) {
          collisions.push({
            type: 'wall',
            x: p.x,
            y: PLAY_MIN,
            intensity: Math.min(1, impact / 1200),
          });
        }
      } else if (p.y > maxY) {
        const impact = Math.abs(p.vy);
        p.y = maxY;
        p.vy = -Math.abs(p.vy) * RESTITUTION_WALL;
        applyWallSpinDeflection(p);
        if (impact > 45) {
          collisions.push({
            type: 'wall',
            x: p.x,
            y: PLAY_MAX,
            intensity: Math.min(1, impact / 1200),
          });
        }
      }

      // Coulomb kinetic friction + viscous drag
      const speed = Math.hypot(p.vx, p.vy);
      if (speed > 0) {
        const viscousDrop = speed * VISCOUS_DAMPING * subDt;
        const coulombDrop = LINEAR_FRICTION * subDt;
        const newSpeed = Math.max(0, speed - viscousDrop - coulombDrop);
        if (newSpeed < STOP_SPEED_THRESHOLD && step === PHYSICS_SUBSTEPS - 1) {
          p.vx = 0;
          p.vy = 0;
          p.spin = 0;
        } else if (newSpeed === 0) {
          p.vx = 0;
          p.vy = 0;
          p.spin = 0;
        } else {
          const ratio = newSpeed / speed;
          p.vx *= ratio;
          p.vy *= ratio;
        }
      }
    }

    // 2. Pairwise elastic circle-to-circle collisions
    const count = pieces.length;
    for (let i = 0; i < count; i++) {
      const a = pieces[i];
      if (a.pocketed) continue;

      for (let j = i + 1; j < count; j++) {
        const b = pieces[j];
        if (b.pocketed) continue;

        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const minDist = a.radius + b.radius;
        const distSq = dx * dx + dy * dy;

        if (distSq < minDist * minDist) {
          let dist = Math.sqrt(distSq);
          let nx = 1;
          let ny = 0;
          if (dist > 0.0001) {
            nx = dx / dist;
            ny = dy / dist;
          } else {
            dist = 0.0001;
          }

          const invMassA = 1 / a.mass;
          const invMassB = 1 / b.mass;
          const invMassSum = invMassA + invMassB;
          const overlap = minDist - dist;
          const correction = (overlap / invMassSum) * 1.005;

          a.x -= nx * correction * invMassA;
          a.y -= ny * correction * invMassA;
          b.x += nx * correction * invMassB;
          b.y += ny * correction * invMassB;

          clampPieceInsideWalls(a);
          clampPieceInsideWalls(b);

          const rvx = b.vx - a.vx;
          const rvy = b.vy - a.vy;
          const velAlongNormal = rvx * nx + rvy * ny;

          if (velAlongNormal < 0) {
            const jImpulse =
              (-(1 + RESTITUTION_PIECE) * velAlongNormal) / invMassSum;
            const impulseX = jImpulse * nx;
            const impulseY = jImpulse * ny;

            a.vx -= impulseX * invMassA;
            a.vy -= impulseY * invMassA;
            b.vx += impulseX * invMassB;
            b.vy += impulseY * invMassB;

            // Subtle throw transfer when striker carries english
            const spinTransfer = (a.spin ?? 0) - (b.spin ?? 0);
            if (Math.abs(spinTransfer) > 0.05) {
              const tx = -ny;
              const ty = nx;
              const throwMag = spinTransfer * Math.abs(velAlongNormal) * 0.06;
              b.vx += tx * throwMag;
              b.vy += ty * throwMag;
              if (a.spin) a.spin *= 0.45;
              if (b.spin) b.spin *= 0.45;
            }

            const impactSpeed = Math.abs(velAlongNormal);
            if (impactSpeed > 28) {
              collisions.push({
                type: 'piece',
                x: a.x + nx * a.radius,
                y: a.y + ny * a.radius,
                intensity: Math.min(1, impactSpeed / 1220),
              });
            }
          }
        }
      }
    }
  }

  let anyMoving = false;
  for (const p of pieces) {
    if (p.sinking) {
      anyMoving = true;
      continue;
    }
    if (!p.pocketed) {
      const spd = Math.hypot(p.vx, p.vy);
      if (spd >= STOP_SPEED_THRESHOLD) {
        anyMoving = true;
      } else {
        p.vx = 0;
        p.vy = 0;
        p.spin = 0;
      }
    }
  }

  return { pocketed, collisions, anyMoving };
}

function clampPieceInsideWalls(p: Piece): void {
  const minX = PLAY_MIN + p.radius;
  const maxX = PLAY_MAX - p.radius;
  const minY = PLAY_MIN + p.radius;
  const maxY = PLAY_MAX - p.radius;
  if (p.x < minX) p.x = minX;
  else if (p.x > maxX) p.x = maxX;
  if (p.y < minY) p.y = minY;
  else if (p.y > maxY) p.y = maxY;
}

/**
 * Checks if a ray from (sx, sy) along unit vector (ux, uy) intersects any corner pocket.
 */
function findPocketAlongRay(sx: number, sy: number, ux: number, uy: number, maxDist: number): number | undefined {
  for (let i = 0; i < POCKETS.length; i++) {
    const pocket = POCKETS[i];
    const px = pocket.x - sx;
    const py = pocket.y - sy;
    const proj = px * ux + py * uy;
    if (proj <= 0 || proj > maxDist + 40) continue;
    const perpDist = Math.hypot(px - ux * proj, py - uy * proj);
    if (perpDist <= POCKET_RADIUS * 0.92) {
      return i;
    }
  }
  return undefined;
}

/**
 * Casts a swept striker circle ray along `angle` to compute Miniclip-style ghost-ball
 * exact contact point, predicted target coin deflection path (with pocket lock highlight),
 * and spin-aware cushion bank reflection line.
 */
export function computeAimPreview(
  striker: Piece,
  pieces: Piece[],
  angle: number,
  power: number,
  spin = 0,
  aimMultiplier = 1
): AimPreview {
  const ox = striker.x;
  const oy = striker.y;
  const dx = Math.cos(angle);
  const dy = Math.sin(angle);
  const r = striker.radius || STRIKER_RADIUS;

  let bestT = Infinity;
  let hitKind: AimPreview['hitKind'] = 'none';
  let wallNormal: Vec2 = { x: 0, y: 0 };
  let hitPiece: Piece | null = null;

  // 1. Check cushion walls (inset by striker radius)
  const minX = PLAY_MIN + r;
  const maxX = PLAY_MAX - r;
  const minY = PLAY_MIN + r;
  const maxY = PLAY_MAX - r;

  if (dx < -1e-6) {
    const t = (minX - ox) / dx;
    if (t > 0 && t < bestT) {
      bestT = t;
      hitKind = 'wall';
      wallNormal = { x: 1, y: 0 };
    }
  } else if (dx > 1e-6) {
    const t = (maxX - ox) / dx;
    if (t > 0 && t < bestT) {
      bestT = t;
      hitKind = 'wall';
      wallNormal = { x: -1, y: 0 };
    }
  }

  if (dy < -1e-6) {
    const t = (minY - oy) / dy;
    if (t > 0 && t < bestT) {
      bestT = t;
      hitKind = 'wall';
      wallNormal = { x: 0, y: 1 };
    }
  } else if (dy > 1e-6) {
    const t = (maxY - oy) / dy;
    if (t > 0 && t < bestT) {
      bestT = t;
      hitKind = 'wall';
      wallNormal = { x: 0, y: -1 };
    }
  }

  // 2. Check swept-circle intersections with every active coin on the board
  for (const p of pieces) {
    if (p.pocketed || p.type === 'striker') continue;
    const fx = ox - p.x;
    const fy = oy - p.y;
    const sumR = r + p.radius;
    const b = 2 * (fx * dx + fy * dy);
    const c = fx * fx + fy * fy - sumR * sumR;
    const disc = b * b - 4 * c;
    if (disc >= 0) {
      const t = (-b - Math.sqrt(disc)) * 0.5;
      if (t > 0.5 && t < bestT) {
        bestT = t;
        hitKind = 'piece';
        hitPiece = p;
      }
    }
  }

  const maxReach = (390 + power * 700) * aimMultiplier;
  const clampedT = Math.min(bestT, maxReach);
  const hitPoint: Vec2 = {
    x: ox + dx * clampedT,
    y: oy + dy * clampedT,
  };

  const preview: AimPreview = {
    origin: { x: ox, y: oy },
    hitPoint,
    hitKind: clampedT < bestT ? 'none' : hitKind,
    power,
    angle,
    spin,
  };

  if (preview.hitKind === 'wall') {
    // Reflection vector across cushion normal + spin english deflection
    const dot = dx * wallNormal.x + dy * wallNormal.y;
    let rx = dx - 2 * dot * wallNormal.x;
    let ry = dy - 2 * dot * wallNormal.y;
    if (Math.abs(spin) > 0.02) {
      const rot = rotateVector(rx, ry, spin * SPIN_WALL_DEFLECTION);
      rx = rot.x;
      ry = rot.y;
    }
    const reflectLen = (165 + power * 230) * aimMultiplier;
    preview.reflectionEnd = {
      x: Math.max(PLAY_MIN + 14, Math.min(PLAY_MAX - 14, hitPoint.x + rx * reflectLen)),
      y: Math.max(PLAY_MIN + 14, Math.min(PLAY_MAX - 14, hitPoint.y + ry * reflectLen)),
    };
  } else if (preview.hitKind === 'piece' && hitPiece) {
    // Normal vector from ghost striker center to target piece center
    const nx = hitPiece.x - hitPoint.x;
    const ny = hitPiece.y - hitPoint.y;
    const len = Math.hypot(nx, ny) || 1;
    let ux = nx / len;
    let uy = ny / len;

    // Slight spin throw preview on target coin
    if (Math.abs(spin) > 0.05) {
      const thrown = rotateVector(ux, uy, spin * 0.055);
      ux = thrown.x;
      uy = thrown.y;
    }

    const targetLen = (155 + power * 235) * aimMultiplier;
    preview.targetPieceId = hitPiece.id;
    preview.targetPieceStart = { x: hitPiece.x, y: hitPiece.y };
    preview.targetPieceEnd = {
      x: Math.max(PLAY_MIN + 14, Math.min(PLAY_MAX - 14, hitPiece.x + ux * targetLen)),
      y: Math.max(PLAY_MIN + 14, Math.min(PLAY_MAX - 14, hitPiece.y + uy * targetLen)),
    };
    preview.predictedPocketIndex = findPocketAlongRay(
      hitPiece.x,
      hitPiece.y,
      ux,
      uy,
      targetLen + 260
    );

    // Striker post-impact tangent deflection line
    const tx = -uy;
    const ty = ux;
    const side = dx * tx + dy * ty >= 0 ? 1 : -1;
    const deflLen = (68 + power * 68) * Math.min(1.2, aimMultiplier);
    preview.reflectionEnd = {
      x: Math.max(PLAY_MIN + 14, Math.min(PLAY_MAX - 14, hitPoint.x + tx * side * deflLen)),
      y: Math.max(PLAY_MIN + 14, Math.min(PLAY_MAX - 14, hitPoint.y + ty * side * deflLen)),
    };
  }

  return preview;
}

/**
 * Find the closest non-overlapping point near (targetX, targetY) for returning
 * a Queen or penalty coin back onto the board.
 */
export function findSafeBoardPosition(
  pieces: Piece[],
  radius: number,
  targetX = BOARD_CENTER,
  targetY = BOARD_CENTER
): Vec2 {
  const isClear = (x: number, y: number): boolean => {
    if (
      x < PLAY_MIN + radius + 8 ||
      x > PLAY_MAX - radius - 8 ||
      y < PLAY_MIN + radius + 8 ||
      y > PLAY_MAX - radius - 8
    ) {
      return false;
    }
    for (const p of pieces) {
      if (p.pocketed || p.type === 'striker') continue;
      const minD = p.radius + radius + 2.5;
      if (Math.hypot(p.x - x, p.y - y) < minD) return false;
    }
    return true;
  };

  if (isClear(targetX, targetY)) {
    return { x: targetX, y: targetY };
  }

  for (let ring = 1; ring <= 14; ring++) {
    const dist = ring * 18;
    const samples = 16;
    for (let s = 0; s < samples; s++) {
      const angle = (s / samples) * Math.PI * 2;
      const cx = targetX + Math.cos(angle) * dist;
      const cy = targetY + Math.sin(angle) * dist;
      if (isClear(cx, cy)) {
        return { x: cx, y: cy };
      }
    }
  }

  return { x: targetX, y: targetY };
}
