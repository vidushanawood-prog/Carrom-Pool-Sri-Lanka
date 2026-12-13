import React, { useEffect, useRef, useState } from 'react';
import { computeAiShot } from '../game/ai';
import { CarromAudio } from '../game/audio';
import {
  BASELINE_MAX_X,
  BASELINE_MIN_X,
  BOARD_SIZE,
  FREESTYLE_BLACK_POINTS,
  FREESTYLE_QUEEN_POINTS,
  FREESTYLE_WHITE_POINTS,
  MAX_PULL_DISTANCE,
  MIN_PULL_DISTANCE,
  PHYSICS_FIXED_DT,
  POCKETS,
  STRIKER_RADIUS,
} from '../game/constants';
import { computeAimPreview, powerToSpeed, stepPhysics } from '../game/physics';
import { CarromRenderer } from '../game/renderer';
import {
  getBaselineY,
  getPlayerColor,
  isStrikerPositionValid,
  resolveShotOutcome,
} from '../game/rules';
import type {
  AimPreview,
  AppScreenState,
  BoardThemeId,
  MatchState,
  PocketEvent,
  ShotPlan,
  StrikerSkinId,
  Vec2,
} from '../game/types';

export interface BoardEngineHandle {
  slideStrikerTo: (x: number) => void;
  nudgeStriker: (dx: number) => void;
  resetStrikerPosition: () => void;
  syncExternalMatch: (match: MatchState) => void;
  spawnPopup: (text: string, x: number, y: number, color: string) => void;
}

interface CarromBoardCanvasProps {
  initialMatch: MatchState;
  screenState: AppScreenState;
  boardThemeId: BoardThemeId;
  strikerSkinId: StrikerSkinId;
  forceMultiplier: number;
  aimMultiplier: number;
  spin: number;
  audio: CarromAudio;
  engineRef: React.MutableRefObject<BoardEngineHandle | null>;
  onMatchUpdate: (next: MatchState) => void;
  onRoundComplete: (next: MatchState) => void;
  onShotFired: () => void;
}

type PointerDragMode = 'none' | 'sliding' | 'aiming';

interface AiAnimState {
  plan: ShotPlan;
  startX: number;
  sweepStartAngle: number;
  elapsed: number;
  slideDuration: number;
  sweepDuration: number;
  chargeDuration: number;
}

export const CarromBoardCanvas: React.FC<CarromBoardCanvasProps> = ({
  initialMatch,
  screenState,
  boardThemeId,
  strikerSkinId,
  forceMultiplier,
  aimMultiplier,
  spin,
  audio,
  engineRef,
  onMatchUpdate,
  onRoundComplete,
  onShotFired,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [boardPx, setBoardPx] = useState<number>(520);
  const boardPxRef = useRef<number>(520);
  const dirtyRef = useRef<boolean>(true);

  const matchRef = useRef<MatchState>(initialMatch);
  const screenRef = useRef<AppScreenState>(screenState);
  const boardThemeRef = useRef<BoardThemeId>(boardThemeId);
  const strikerSkinRef = useRef<StrikerSkinId>(strikerSkinId);
  const forceMultRef = useRef<number>(forceMultiplier);
  const aimMultRef = useRef<number>(aimMultiplier);
  const spinRef = useRef<number>(spin);
  const rendererRef = useRef<CarromRenderer | null>(null);

  const onMatchUpdateRef = useRef(onMatchUpdate);
  const onRoundCompleteRef = useRef(onRoundComplete);
  const onShotFiredRef = useRef(onShotFired);
  onMatchUpdateRef.current = onMatchUpdate;
  onRoundCompleteRef.current = onRoundComplete;
  onShotFiredRef.current = onShotFired;

  if (
    screenRef.current !== screenState ||
    boardThemeRef.current !== boardThemeId ||
    strikerSkinRef.current !== strikerSkinId ||
    spinRef.current !== spin
  ) {
    screenRef.current = screenState;
    boardThemeRef.current = boardThemeId;
    strikerSkinRef.current = strikerSkinId;
    spinRef.current = spin;
    dirtyRef.current = true;
  }
  forceMultRef.current = forceMultiplier;
  aimMultRef.current = aimMultiplier;

  const dragModeRef = useRef<PointerDragMode>('none');
  const activePointerIdRef = useRef<number | null>(null);
  const pullPointerRef = useRef<Vec2 | null>(null);
  const aimPreviewRef = useRef<AimPreview | null>(null);
  const shotPocketsRef = useRef<PocketEvent[]>([]);
  const aiAnimRef = useRef<AiAnimState | null>(null);
  const accumulatorRef = useRef<number>(0);

  // Measure container content-box via ResizeObserver for maximum clean square fit
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const updateSize = () => {
      const cs = window.getComputedStyle(el);
      const padX = parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight);
      const padY = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom);
      const availW = el.clientWidth - padX;
      const availH = el.clientHeight - padY;
      const maxSquare = Math.floor(Math.min(availW, availH));
      if (maxSquare > 120 && maxSquare !== boardPxRef.current) {
        boardPxRef.current = maxSquare;
        dirtyRef.current = true;
        setBoardPx(maxSquare);
      }
    };

    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const emitState = (next: MatchState) => {
    matchRef.current = next;
    dirtyRef.current = true;
    onMatchUpdateRef.current(next);
  };

  const applyStrikerX = (rawX: number) => {
    const cur = matchRef.current;
    if (cur.phase !== 'positioning') return;
    if (cur.mode === '1p' && cur.currentPlayer === 2) return;

    const clamped = Math.max(BASELINE_MIN_X, Math.min(BASELINE_MAX_X, rawX));
    const striker = cur.pieces.find((p) => p.type === 'striker');
    if (!striker || striker.pocketed) return;

    striker.x = clamped;
    striker.y = getBaselineY(cur.currentPlayer);
    const valid = isStrikerPositionValid(cur.pieces, clamped, cur.currentPlayer);

    emitState({
      ...cur,
      strikerX: clamped,
      strikerValid: valid,
    });
  };

  useEffect(() => {
    engineRef.current = {
      slideStrikerTo: (x: number) => {
        applyStrikerX(x);
      },
      nudgeStriker: (dx: number) => {
        applyStrikerX(matchRef.current.strikerX + dx);
      },
      resetStrikerPosition: () => {
        const cur = matchRef.current;
        if (cur.phase !== 'positioning' && cur.phase !== 'aiming') return;
        if (cur.mode === '1p' && cur.currentPlayer === 2) return;
        dragModeRef.current = 'none';
        pullPointerRef.current = null;
        aimPreviewRef.current = null;
        applyStrikerX(500);
      },
      syncExternalMatch: (next: MatchState) => {
        matchRef.current = next;
        dragModeRef.current = 'none';
        activePointerIdRef.current = null;
        pullPointerRef.current = null;
        aimPreviewRef.current = null;
        shotPocketsRef.current = [];
        aiAnimRef.current = null;
        accumulatorRef.current = 0;
        dirtyRef.current = true;
      },
      spawnPopup: (text: string, x: number, y: number, color: string) => {
        rendererRef.current?.addFloatingPopup(text, x, y, color, 1.05);
        dirtyRef.current = true;
      },
    };
  }, [engineRef]);

  useEffect(() => {
    const clearDrag = () => {
      if (dragModeRef.current === 'aiming') {
        dragModeRef.current = 'none';
        activePointerIdRef.current = null;
        pullPointerRef.current = null;
        aimPreviewRef.current = null;
        dirtyRef.current = true;
        if (matchRef.current.phase === 'aiming') {
          emitState({ ...matchRef.current, phase: 'positioning' });
        }
      } else {
        dragModeRef.current = 'none';
        activePointerIdRef.current = null;
      }
    };
    window.addEventListener('blur', clearDrag);
    document.addEventListener('visibilitychange', clearDrag);
    return () => {
      window.removeEventListener('blur', clearDrag);
      document.removeEventListener('visibilitychange', clearDrag);
    };
  }, []);

  // Main 60fps simulation + smart dirty-flag rendering loop
  useEffect(() => {
    if (!rendererRef.current) {
      rendererRef.current = new CarromRenderer();
    }

    let rafId = 0;
    let lastTime = performance.now();

    const loop = (now: number) => {
      const rawDt = (now - lastTime) / 1000;
      lastTime = now;
      const dt = Math.min(Math.max(rawDt, 0), 0.05);
      const timeSec = now / 1000;

      const renderer = rendererRef.current!;
      const screen = screenRef.current;
      const cur = matchRef.current;
      let needsRender = dirtyRef.current;

      if (screen === 'playing') {
        if (renderer.hasActiveEffects()) {
          renderer.updateEffects(dt);
          needsRender = true;
        }

        // 1. Human-like AI choreography: smooth baseline slide -> realistic aim sweep -> power charge -> fire
        if (cur.phase === 'ai_thinking') {
          needsRender = true;
          const striker = cur.pieces.find((p) => p.type === 'striker');
          if (striker) {
            if (!aiAnimRef.current) {
              const plan = computeAiShot(
                cur.pieces,
                cur.queenStatus,
                cur.difficulty,
                cur.variant
              );
              const sweepOffset = (Math.random() > 0.5 ? 1 : -1) * 0.24;
              aiAnimRef.current = {
                plan,
                startX: striker.x,
                sweepStartAngle: plan.angle + sweepOffset,
                elapsed: 0,
                slideDuration: 0.4,
                sweepDuration: 0.28,
                chargeDuration: 0.36,
              };
            }

            const anim = aiAnimRef.current;
            anim.elapsed += dt;
            const tSlideEnd = anim.slideDuration;
            const tSweepEnd = tSlideEnd + anim.sweepDuration;
            const tTotal = tSweepEnd + anim.chargeDuration;

            if (anim.elapsed < tSlideEnd) {
              const t = anim.elapsed / anim.slideDuration;
              const ease = 1 - Math.pow(1 - t, 3);
              striker.x = anim.startX + (anim.plan.strikerX - anim.startX) * ease;
              striker.y = getBaselineY(2);
              aimPreviewRef.current = null;
              pullPointerRef.current = null;
            } else if (anim.elapsed < tSweepEnd) {
              striker.x = anim.plan.strikerX;
              striker.y = getBaselineY(2);
              const st = (anim.elapsed - tSlideEnd) / anim.sweepDuration;
              const ease = 1 - Math.pow(1 - st, 2);
              const curAngle =
                anim.sweepStartAngle + (anim.plan.angle - anim.sweepStartAngle) * ease;
              const previewPower = 0.22 + ease * 0.2;
              aimPreviewRef.current = computeAimPreview(
                striker,
                cur.pieces,
                curAngle,
                previewPower,
                anim.plan.spin,
                1.0
              );
              const pullDist = previewPower * MAX_PULL_DISTANCE;
              pullPointerRef.current = {
                x: striker.x - Math.cos(curAngle) * pullDist,
                y: striker.y - Math.sin(curAngle) * pullDist,
              };
            } else if (anim.elapsed < tTotal) {
              striker.x = anim.plan.strikerX;
              striker.y = getBaselineY(2);
              const ct = (anim.elapsed - tSweepEnd) / anim.chargeDuration;
              const easedPower =
                0.42 + (anim.plan.power - 0.42) * Math.min(1, ct * 1.12);
              const clampedPower = Math.max(0.2, Math.min(1, easedPower));
              aimPreviewRef.current = computeAimPreview(
                striker,
                cur.pieces,
                anim.plan.angle,
                clampedPower,
                anim.plan.spin,
                1.0
              );
              const pullDist = clampedPower * MAX_PULL_DISTANCE;
              pullPointerRef.current = {
                x: striker.x - Math.cos(anim.plan.angle) * pullDist,
                y: striker.y - Math.sin(anim.plan.angle) * pullDist,
              };
            } else {
              striker.x = anim.plan.strikerX;
              striker.y = getBaselineY(2);
              striker.vx = anim.plan.vx;
              striker.vy = anim.plan.vy;
              striker.spin = anim.plan.spin;
              audio.playShotRelease(anim.plan.power);

              aimPreviewRef.current = null;
              pullPointerRef.current = null;
              shotPocketsRef.current = [];
              aiAnimRef.current = null;

              emitState({
                ...cur,
                strikerX: striker.x,
                phase: 'shooting',
              });
            }
          }
        }

        // 2. Fixed-timestep sub-stepped physics while pieces are moving
        if (matchRef.current.phase === 'shooting') {
          needsRender = true;
          accumulatorRef.current += dt;
          let stillMoving = true;

          while (accumulatorRef.current >= PHYSICS_FIXED_DT) {
            accumulatorRef.current -= PHYSICS_FIXED_DT;
            const res = stepPhysics(matchRef.current.pieces, PHYSICS_FIXED_DT);
            stillMoving = res.anyMoving;

            for (const c of res.collisions) {
              if (c.type === 'piece') {
                audio.playWoodClack(c.intensity);
              } else {
                audio.playCushionHit(c.intensity);
              }
              renderer.addImpactParticles(c.x, c.y, c.intensity);
            }

            for (const pe of res.pocketed) {
              shotPocketsRef.current.push(pe);
              const isQueen = pe.pieceType === 'queen';
              const isFoul = pe.pieceType === 'striker';
              if (isFoul) {
                audio.playFoul();
              } else {
                audio.playPocketDrop(isQueen);
              }
              renderer.addPocketBurst(pe.pocketIndex, isQueen, isFoul);

              // Instant juicy floating popup right above the pocket!
              const pocket = POCKETS[pe.pocketIndex];
              if (pocket) {
                const activeMatch = matchRef.current;
                const px = pocket.x + (pocket.x < 500 ? 48 : -48);
                const py = pocket.y + (pocket.y < 500 ? 46 : -42);
                if (isFoul) {
                  renderer.addFloatingPopup('FOUL!', px, py, '#FB7185', 1.1);
                } else if (isQueen) {
                  const qText =
                    activeMatch.variant === 'freestyle'
                      ? `+${FREESTYLE_QUEEN_POINTS} QUEEN!`
                      : 'QUEEN!';
                  renderer.addFloatingPopup(qText, px, py, '#FDE047', 1.2);
                } else if (activeMatch.variant === 'freestyle') {
                  const pts =
                    pe.pieceType === 'white'
                      ? FREESTYLE_WHITE_POINTS
                      : FREESTYLE_BLACK_POINTS;
                  renderer.addFloatingPopup(
                    `+${pts}`,
                    px,
                    py,
                    pe.pieceType === 'white' ? '#34D399' : '#38BDF8',
                    1.05
                  );
                } else {
                  const ownColor = getPlayerColor(activeMatch.currentPlayer);
                  const isOwn = pe.pieceType === ownColor;
                  renderer.addFloatingPopup(
                    '+1',
                    px,
                    py,
                    isOwn ? '#34D399' : '#E2E8F0',
                    1.0
                  );
                }
              }
            }

            if (!stillMoving) break;
          }

          if (!stillMoving) {
            accumulatorRef.current = 0;
            const { nextState, soundCue, popupCues } = resolveShotOutcome(
              matchRef.current,
              shotPocketsRef.current
            );
            shotPocketsRef.current = [];

            if (soundCue === 'cover') audio.playCoverSuccess();
            else if (soundCue === 'foul') audio.playFoul();
            else if (soundCue === 'victory') audio.playVictory();

            for (const cue of popupCues) {
              renderer.addFloatingPopup(cue.text, cue.x, cue.y, cue.color, 1.12);
            }

            emitState(nextState);
            if (nextState.roundSummary) {
              onRoundCompleteRef.current(nextState);
            }
          }
        }
      }

      // 3. Draw onto high-DPI Canvas when active or dirty
      const canvas = canvasRef.current;
      if (canvas) {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const cssSize = canvas.clientWidth || boardPxRef.current;
        const targetPx = Math.round(cssSize * dpr);
        if (canvas.width !== targetPx || canvas.height !== targetPx) {
          canvas.width = targetPx;
          canvas.height = targetPx;
          needsRender = true;
        }
        if (needsRender) {
          const ctx = canvas.getContext('2d');
          if (ctx) {
            const latest = matchRef.current;
            renderer.render(ctx, cssSize, dpr, {
              pieces: latest.pieces,
              currentPlayer: latest.currentPlayer,
              phase: latest.phase,
              strikerValid: latest.strikerValid,
              aimPreview: aimPreviewRef.current,
              pullPointer: pullPointerRef.current,
              isInteractive: screen === 'playing',
              timeSec,
              boardThemeId: boardThemeRef.current,
              strikerSkinId: strikerSkinRef.current,
            });
            dirtyRef.current = false;
          }
        }
      }

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [audio]);

  const screenToBoard = (clientX: number, clientY: number): Vec2 | null => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    return {
      x: ((clientX - rect.left) / rect.width) * BOARD_SIZE,
      y: ((clientY - rect.top) / rect.height) * BOARD_SIZE,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (screenRef.current !== 'playing') return;
    audio.unlock();

    const cur = matchRef.current;
    if (cur.phase !== 'positioning') return;
    if (cur.mode === '1p' && cur.currentPlayer === 2) return;

    const pt = screenToBoard(e.clientX, e.clientY);
    if (!pt) return;

    const striker = cur.pieces.find((p) => p.type === 'striker');
    if (!striker || striker.pocketed) return;

    const distToStriker = Math.hypot(pt.x - striker.x, pt.y - striker.y);
    const baselineY = getBaselineY(cur.currentPlayer);
    const nearBaseline =
      Math.abs(pt.y - baselineY) <= 46 &&
      pt.x >= BASELINE_MIN_X - 30 &&
      pt.x <= BASELINE_MAX_X + 30;

    if (distToStriker <= STRIKER_RADIUS * 1.75) {
      e.currentTarget.setPointerCapture(e.pointerId);
      activePointerIdRef.current = e.pointerId;
      if (!cur.strikerValid) {
        dragModeRef.current = 'sliding';
        applyStrikerX(pt.x);
      } else {
        dragModeRef.current = 'aiming';
        pullPointerRef.current = pt;
        aimPreviewRef.current = null;
        emitState({ ...cur, phase: 'aiming' });
      }
    } else if (nearBaseline) {
      e.currentTarget.setPointerCapture(e.pointerId);
      activePointerIdRef.current = e.pointerId;
      dragModeRef.current = 'sliding';
      applyStrikerX(pt.x);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (activePointerIdRef.current !== e.pointerId) return;
    const pt = screenToBoard(e.clientX, e.clientY);
    if (!pt) return;

    const cur = matchRef.current;
    const striker = cur.pieces.find((p) => p.type === 'striker');
    if (!striker) return;

    if (dragModeRef.current === 'sliding') {
      applyStrikerX(pt.x);
    } else if (dragModeRef.current === 'aiming') {
      pullPointerRef.current = pt;
      const pullDx = striker.x - pt.x;
      const pullDy = striker.y - pt.y;
      const pullDist = Math.hypot(pullDx, pullDy);

      if (pullDist < MIN_PULL_DISTANCE) {
        aimPreviewRef.current = null;
      } else {
        const power = Math.min(
          1,
          (pullDist - MIN_PULL_DISTANCE) / (MAX_PULL_DISTANCE - MIN_PULL_DISTANCE)
        );
        const angle = Math.atan2(pullDy, pullDx);
        aimPreviewRef.current = computeAimPreview(
          striker,
          cur.pieces,
          angle,
          power,
          spinRef.current,
          aimMultRef.current
        );
      }
      dirtyRef.current = true;
    }
  };

  const finishPointer = (e: React.PointerEvent<HTMLCanvasElement>, cancelled: boolean) => {
    if (activePointerIdRef.current !== e.pointerId) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }

    const mode = dragModeRef.current;
    dragModeRef.current = 'none';
    activePointerIdRef.current = null;

    if (mode !== 'aiming') return;

    const cur = matchRef.current;
    const preview = aimPreviewRef.current;
    const striker = cur.pieces.find((p) => p.type === 'striker');

    pullPointerRef.current = null;
    aimPreviewRef.current = null;

    if (!cancelled && preview && striker && cur.strikerValid && preview.power > 0.01) {
      const speed = powerToSpeed(preview.power, forceMultRef.current);
      striker.vx = Math.cos(preview.angle) * speed;
      striker.vy = Math.sin(preview.angle) * speed;
      striker.spin = spinRef.current;
      shotPocketsRef.current = [];
      audio.playShotRelease(preview.power);
      onShotFiredRef.current();

      emitState({
        ...cur,
        phase: 'shooting',
      });
    } else {
      emitState({
        ...cur,
        phase: 'positioning',
      });
    }
  };

  return (
    <div
      ref={containerRef}
      className="flex-1 w-full min-h-0 flex items-center justify-center p-2 sm:p-3 lg:p-4"
    >
      <canvas
        ref={canvasRef}
        data-testid="carrom-board-canvas"
        style={{ width: boardPx, height: boardPx }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={(e) => finishPointer(e, false)}
        onPointerCancel={(e) => finishPointer(e, true)}
        className="block rounded-[24px] shadow-[0_26px_72px_rgba(0,0,0,0.78)] touch-none select-none cursor-grab active:cursor-grabbing"
      />
    </div>
  );
};
