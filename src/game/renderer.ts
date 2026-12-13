import {
  BASELINE_BAND_HALF,
  BASELINE_BOTTOM_Y,
  BASELINE_END_CIRCLE_RADIUS,
  BASELINE_MAX_X,
  BASELINE_MIN_X,
  BASELINE_TOP_Y,
  BOARD_CENTER,
  BOARD_SIZE,
  CENTER_INNER_RADIUS,
  CENTER_OUTER_RADIUS,
  MAX_PULL_DISTANCE,
  PLAY_MAX,
  PLAY_MIN,
  PLAY_SIZE,
  POCKET_RADIUS,
  POCKETS,
} from './constants';
import { getBoardThemeById } from './progression';
import { getBaselineY } from './rules';
import type {
  AimPreview,
  BoardThemeId,
  BoardThemeItem,
  FloatingPopup,
  Piece,
  PlayerId,
  StrikerSkinId,
  TurnPhase,
  Vec2,
} from './types';

interface Particle {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
  ring?: boolean;
  ringGrow?: number;
}

const PARTICLE_POOL_SIZE = 96;

export interface RenderFrameState {
  pieces: Piece[];
  currentPlayer: PlayerId;
  phase: TurnPhase;
  strikerValid: boolean;
  aimPreview: AimPreview | null;
  pullPointer: Vec2 | null;
  isInteractive: boolean;
  timeSec: number;
  boardThemeId: BoardThemeId;
  strikerSkinId: StrikerSkinId;
}

/**
 * Pro-grade 3D-style Glossy HTML5 Canvas2D Carrom Arena Renderer.
 * Caches themed metallic/hardwood board + multi-layered 3D acrylic piece sprites
 * and drives zero-GC shockwaves, spark particles, pocket suction, and floating popups.
 */
export class CarromRenderer {
  private boardCache: HTMLCanvasElement | null = null;
  private cachedResolution = 0;
  private cachedThemeId: BoardThemeId | null = null;

  private spriteCache: Partial<Record<Piece['type'], HTMLCanvasElement>> = {};
  private spriteCacheScale = 0;
  private spriteCacheStrikerId: StrikerSkinId | null = null;

  private particles: Particle[] = [];
  private particleCursor = 0;
  private popups: FloatingPopup[] = [];
  private popupSeq = 1;
  private shakeTrauma = 0;

  constructor() {
    for (let i = 0; i < PARTICLE_POOL_SIZE; i++) {
      this.particles.push({
        active: false,
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
        life: 0,
        maxLife: 0.3,
        size: 3,
        color: '#FFF3D6',
      });
    }
  }

  public hasActiveEffects(): boolean {
    if (this.shakeTrauma > 0.005 || this.popups.length > 0) return true;
    for (let i = 0; i < PARTICLE_POOL_SIZE; i++) {
      if (this.particles[i].active) return true;
    }
    return false;
  }

  public addFloatingPopup(
    text: string,
    x: number,
    y: number,
    color = '#FDE047',
    scale = 1
  ): void {
    const safeX = Math.max(PLAY_MIN + 70, Math.min(PLAY_MAX - 70, x));
    const safeY = Math.max(PLAY_MIN + 50, Math.min(PLAY_MAX - 50, y));
    this.popups.push({
      id: this.popupSeq++,
      text,
      x: safeX,
      y: safeY,
      color,
      life: 0,
      maxLife: 1.05,
      scale,
    });
    if (this.popups.length > 10) {
      this.popups.shift();
    }
  }

  public addImpactParticles(x: number, y: number, intensity: number): void {
    // Shockwave ring on medium-to-hard collisions
    if (intensity > 0.32) {
      const ring = this.particles[this.particleCursor];
      this.particleCursor = (this.particleCursor + 1) % PARTICLE_POOL_SIZE;
      ring.active = true;
      ring.ring = true;
      ring.ringGrow = 22 + intensity * 30;
      ring.x = x;
      ring.y = y;
      ring.vx = 0;
      ring.vy = 0;
      ring.life = 0;
      ring.maxLife = 0.22 + intensity * 0.12;
      ring.size = 6;
      ring.color = intensity > 0.7 ? '#FDE047' : '#FFF4DC';
    }

    const count = Math.max(4, Math.min(14, Math.round(intensity * 13)));
    for (let i = 0; i < count; i++) {
      const p = this.particles[this.particleCursor];
      this.particleCursor = (this.particleCursor + 1) % PARTICLE_POOL_SIZE;
      const angle = Math.random() * Math.PI * 2;
      const speed = 65 + Math.random() * 210 * intensity;
      p.active = true;
      p.ring = false;
      p.x = x;
      p.y = y;
      p.vx = Math.cos(angle) * speed;
      p.vy = Math.sin(angle) * speed;
      p.life = 0;
      p.maxLife = 0.18 + Math.random() * 0.18;
      p.size = 2 + Math.random() * 2.8;
      p.color = intensity > 0.65 ? '#FDE047' : '#F8E7C8';
    }

    if (intensity > 0.48) {
      this.shakeTrauma = Math.min(1, this.shakeTrauma + intensity * 0.38);
    }
  }

  public addPocketBurst(pocketIndex: number, isQueen: boolean, isFoul: boolean): void {
    const pocket = POCKETS[pocketIndex];
    if (!pocket) return;

    // Expanding luminous halo shockwave
    const ring = this.particles[this.particleCursor];
    this.particleCursor = (this.particleCursor + 1) % PARTICLE_POOL_SIZE;
    ring.active = true;
    ring.ring = true;
    ring.ringGrow = isQueen ? 48 : 34;
    ring.x = pocket.x;
    ring.y = pocket.y;
    ring.vx = 0;
    ring.vy = 0;
    ring.life = 0;
    ring.maxLife = 0.45;
    ring.size = POCKET_RADIUS * 0.85;
    ring.color = isFoul ? '#FB7185' : isQueen ? '#F43F5E' : '#34D399';

    const count = isQueen ? 22 : 14;
    for (let i = 0; i < count; i++) {
      const p = this.particles[this.particleCursor];
      this.particleCursor = (this.particleCursor + 1) % PARTICLE_POOL_SIZE;
      const angle = (i / count) * Math.PI * 2 + Math.random() * 0.3;
      const speed = 85 + Math.random() * 190;
      p.active = true;
      p.ring = false;
      p.x = pocket.x;
      p.y = pocket.y;
      p.vx = Math.cos(angle) * speed;
      p.vy = Math.sin(angle) * speed;
      p.life = 0;
      p.maxLife = 0.32 + Math.random() * 0.28;
      p.size = isQueen ? 4.2 : 3.1;
      p.color = isFoul
        ? '#FB7185'
        : isQueen
          ? i % 2 === 0
            ? '#FF4D6D'
            : '#FDE047'
          : i % 2 === 0
            ? '#34D399'
            : '#FDE047';
    }

    this.shakeTrauma = Math.min(1, this.shakeTrauma + (isQueen ? 0.6 : 0.28));
  }

  public updateEffects(dt: number): void {
    const clamped = Math.min(dt, 0.05);
    this.shakeTrauma = Math.max(0, this.shakeTrauma - clamped * 2.8);

    for (let i = 0; i < PARTICLE_POOL_SIZE; i++) {
      const p = this.particles[i];
      if (!p.active) continue;
      p.life += clamped;
      if (p.life >= p.maxLife) {
        p.active = false;
        continue;
      }
      if (!p.ring) {
        p.x += p.vx * clamped;
        p.y += p.vy * clamped;
        p.vx *= 1 - clamped * 5.0;
        p.vy *= 1 - clamped * 5.0;
      }
    }

    for (let i = this.popups.length - 1; i >= 0; i--) {
      const pop = this.popups[i];
      pop.life += clamped;
      pop.y -= clamped * 44;
      if (pop.life >= pop.maxLife) {
        this.popups.splice(i, 1);
      }
    }
  }

  private ensurePieceSprite(
    type: Piece['type'],
    radius: number,
    scale: number,
    strikerSkinId: StrikerSkinId
  ): HTMLCanvasElement {
    if (
      Math.abs(this.spriteCacheScale - scale) > 0.08 ||
      (type === 'striker' && this.spriteCacheStrikerId !== strikerSkinId)
    ) {
      if (Math.abs(this.spriteCacheScale - scale) > 0.08) {
        this.spriteCache = {};
        this.spriteCacheScale = scale;
      } else {
        delete this.spriteCache.striker;
      }
      this.spriteCacheStrikerId = strikerSkinId;
    }

    const existing = this.spriteCache[type];
    if (existing) return existing;

    const pad = 10;
    const logicalBox = (radius + pad) * 2;
    const pxSize = Math.max(40, Math.ceil(logicalBox * scale));
    const off = document.createElement('canvas');
    off.width = pxSize;
    off.height = pxSize;
    const octx = off.getContext('2d')!;
    const drawScale = pxSize / logicalBox;
    octx.scale(drawScale, drawScale);
    octx.translate(logicalBox / 2, logicalBox / 2);
    this.drawPieceAtOrigin(octx, type, radius, true, strikerSkinId);
    this.spriteCache[type] = off;
    return off;
  }

  private ensureBoardCache(pixelSize: number, themeId: BoardThemeId): HTMLCanvasElement {
    const targetRes = Math.max(512, Math.min(2048, Math.round(pixelSize)));
    if (
      this.boardCache &&
      this.cachedThemeId === themeId &&
      Math.abs(this.cachedResolution - targetRes) < 32
    ) {
      return this.boardCache;
    }

    const theme = getBoardThemeById(themeId);
    const off = document.createElement('canvas');
    off.width = targetRes;
    off.height = targetRes;
    const ctx = off.getContext('2d')!;
    const scale = targetRes / BOARD_SIZE;
    ctx.scale(scale, scale);

    this.drawStaticBoard(ctx, theme);
    this.boardCache = off;
    this.cachedResolution = targetRes;
    this.cachedThemeId = themeId;
    return off;
  }

  private drawStaticBoard(ctx: CanvasRenderingContext2D, theme: BoardThemeItem): void {
    // 1. Metallic golden / platinum outer chassis rim
    const bezelGrad = ctx.createLinearGradient(0, 0, BOARD_SIZE, BOARD_SIZE);
    bezelGrad.addColorStop(0, '#FFF2C2');
    bezelGrad.addColorStop(0.22, theme.bezelColor);
    bezelGrad.addColorStop(0.52, '#8F6824');
    bezelGrad.addColorStop(0.78, theme.bezelColor);
    bezelGrad.addColorStop(1, '#6C4B16');

    this.roundRect(ctx, 0, 0, BOARD_SIZE, BOARD_SIZE, 42);
    ctx.fillStyle = bezelGrad;
    ctx.fill();

    // 2. Polished lacquered hardwood frame inset inside metallic outer rim
    const frameGrad = ctx.createLinearGradient(0, 0, BOARD_SIZE, BOARD_SIZE);
    frameGrad.addColorStop(0, theme.frameGrad[0]);
    frameGrad.addColorStop(0.45, theme.frameGrad[1]);
    frameGrad.addColorStop(1, theme.frameGrad[2]);

    this.roundRect(ctx, 7, 7, BOARD_SIZE - 14, BOARD_SIZE - 14, 36);
    ctx.fillStyle = frameGrad;
    ctx.fill();

    // Subtle lacquered wood grain + glossy top sheen on the frame
    ctx.save();
    this.roundRect(ctx, 7, 7, BOARD_SIZE - 14, BOARD_SIZE - 14, 36);
    ctx.clip();
    ctx.strokeStyle = 'rgba(255, 230, 190, 0.05)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 40; i++) {
      const offset = i * 26;
      ctx.beginPath();
      ctx.moveTo(0, offset);
      ctx.bezierCurveTo(320, offset + 8, 680, offset - 8, BOARD_SIZE, offset + 4);
      ctx.stroke();
    }
    // Top bevel specular glare
    const topSheen = ctx.createLinearGradient(0, 7, 0, 62);
    topSheen.addColorStop(0, 'rgba(255, 245, 220, 0.16)');
    topSheen.addColorStop(1, 'rgba(255, 245, 220, 0)');
    ctx.fillStyle = topSheen;
    ctx.fillRect(0, 7, BOARD_SIZE, 55);
    ctx.restore();

    // Inner metallic pinstripe inlay on frame
    this.roundRect(ctx, 21, 21, BOARD_SIZE - 42, BOARD_SIZE - 42, 26);
    ctx.strokeStyle = `${theme.bezelColor}66`;
    ctx.lineWidth = 1.8;
    ctx.stroke();

    // Sculpted metallic silver/gold corner bumpers wrapping all 4 corners of the rosewood frame
    this.drawMetallicCornerBumpers(ctx, theme);

    // 3. Recessed cushion lip + lacquered maple/birch playing surface
    this.roundRect(ctx, PLAY_MIN - 8, PLAY_MIN - 8, PLAY_SIZE + 16, PLAY_SIZE + 16, 20);
    ctx.fillStyle = '#120A06';
    ctx.fill();

    ctx.save();
    this.roundRect(ctx, PLAY_MIN, PLAY_MIN, PLAY_SIZE, PLAY_SIZE, 14);
    ctx.clip();

    // Overhead stadium spotlight on lacquered playing surface
    const surfGrad = ctx.createRadialGradient(
      BOARD_CENTER,
      BOARD_CENTER - 40,
      36,
      BOARD_CENTER,
      BOARD_CENTER,
      PLAY_SIZE * 0.74
    );
    surfGrad.addColorStop(0, theme.surfaceGrad[0]);
    surfGrad.addColorStop(0.58, theme.surfaceGrad[1]);
    surfGrad.addColorStop(1, theme.surfaceGrad[2]);
    ctx.fillStyle = surfGrad;
    ctx.fillRect(PLAY_MIN, PLAY_MIN, PLAY_SIZE, PLAY_SIZE);

    // Fine lacquered plywood wood grain
    for (let y = PLAY_MIN; y < PLAY_MAX; y += 6.5) {
      const alpha = ((Math.round(y) * 13) % 7) * 0.004 + 0.011;
      ctx.strokeStyle = `rgba(116, 74, 34, ${alpha.toFixed(3)})`;
      ctx.lineWidth = 1.15;
      ctx.beginPath();
      ctx.moveTo(PLAY_MIN, y);
      ctx.bezierCurveTo(
        PLAY_MIN + PLAY_SIZE * 0.33,
        y + Math.sin(y * 0.03) * 3.2,
        PLAY_MIN + PLAY_SIZE * 0.66,
        y - Math.cos(y * 0.025) * 3.2,
        PLAY_MAX,
        y
      );
      ctx.stroke();
    }

    // Deep realistic cushion edge cast shadows
    const sh = 26;
    const topSh = ctx.createLinearGradient(0, PLAY_MIN, 0, PLAY_MIN + sh);
    topSh.addColorStop(0, 'rgba(18, 9, 4, 0.42)');
    topSh.addColorStop(1, 'rgba(18, 9, 4, 0)');
    ctx.fillStyle = topSh;
    ctx.fillRect(PLAY_MIN, PLAY_MIN, PLAY_SIZE, sh);

    const botSh = ctx.createLinearGradient(0, PLAY_MAX, 0, PLAY_MAX - sh);
    botSh.addColorStop(0, 'rgba(18, 9, 4, 0.3)');
    botSh.addColorStop(1, 'rgba(18, 9, 4, 0)');
    ctx.fillStyle = botSh;
    ctx.fillRect(PLAY_MIN, PLAY_MAX - sh, PLAY_SIZE, sh);

    const leftSh = ctx.createLinearGradient(PLAY_MIN, 0, PLAY_MIN + sh, 0);
    leftSh.addColorStop(0, 'rgba(18, 9, 4, 0.36)');
    leftSh.addColorStop(1, 'rgba(18, 9, 4, 0)');
    ctx.fillStyle = leftSh;
    ctx.fillRect(PLAY_MIN, PLAY_MIN, sh, PLAY_SIZE);

    const rightSh = ctx.createLinearGradient(PLAY_MAX, 0, PLAY_MAX - sh, 0);
    rightSh.addColorStop(0, 'rgba(18, 9, 4, 0.3)');
    rightSh.addColorStop(1, 'rgba(18, 9, 4, 0)');
    ctx.fillStyle = rightSh;
    ctx.fillRect(PLAY_MAX - sh, PLAY_MIN, sh, PLAY_SIZE);

    // Classic Carrom Markings
    this.drawCenterRose(ctx, theme);
    this.drawDiagonalArrows(ctx, theme);
    this.drawAllBaselines(ctx, theme);
    this.drawPockets(ctx, theme);

    ctx.restore();

    // Inner gold/wood edge trim around playing surface
    this.roundRect(ctx, PLAY_MIN, PLAY_MIN, PLAY_SIZE, PLAY_SIZE, 14);
    ctx.strokeStyle = `${theme.bezelColor}70`;
    ctx.lineWidth = 2.2;
    ctx.stroke();
  }

  /**
   * Sculpted L-shaped brushed silver/gold metallic corner bumpers protecting all 4 corners
   * of the mahogany/rosewood frame (authentic tournament & Carrom Pool chassis look).
   */
  private drawMetallicCornerBumpers(
    ctx: CanvasRenderingContext2D,
    theme: BoardThemeItem
  ): void {
    const corners: Array<{ sx: number; sy: number }> = [
      { sx: 1, sy: 1 },
      { sx: -1, sy: 1 },
      { sx: 1, sy: -1 },
      { sx: -1, sy: -1 },
    ];

    const armLen = 132;
    const armThick = 24;
    const cornerPad = 50;

    for (const c of corners) {
      ctx.save();
      // Clip strictly to the outer rounded board silhouette
      this.roundRect(ctx, 2, 2, BOARD_SIZE - 4, BOARD_SIZE - 4, 41);
      ctx.clip();

      ctx.translate(BOARD_CENTER, BOARD_CENTER);
      ctx.scale(c.sx, c.sy);
      ctx.translate(-BOARD_CENTER, -BOARD_CENTER);

      // L-shaped corner bumper silhouette with curved inner elbow
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(armLen, 0);
      ctx.quadraticCurveTo(armLen - 4, armThick, armLen - 18, armThick);
      ctx.lineTo(cornerPad + 16, armThick);
      ctx.quadraticCurveTo(cornerPad - 12, armThick, armThick, cornerPad + 16);
      ctx.lineTo(armThick, armLen - 18);
      ctx.quadraticCurveTo(armThick, armLen - 4, 0, armLen);
      ctx.closePath();

      // Brushed champagne-gold / brushed-silver metallic gradient
      const metalGrad = ctx.createLinearGradient(0, 0, armLen * 0.85, armLen * 0.85);
      metalGrad.addColorStop(0, '#FFFDF5');
      metalGrad.addColorStop(0.22, '#E6E9F0');
      metalGrad.addColorStop(0.48, theme.bezelColor);
      metalGrad.addColorStop(0.75, '#B5BAC4');
      metalGrad.addColorStop(1, '#6E5A35');
      ctx.fillStyle = metalGrad;
      ctx.fill();

      // Crisp chamfer shadow border along the bumper edge
      ctx.strokeStyle = 'rgba(15, 8, 4, 0.72)';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Bright specular metallic bevel highlight along outer edge
      ctx.beginPath();
      ctx.moveTo(10, armLen - 14);
      ctx.lineTo(10, 26);
      ctx.quadraticCurveTo(10, 10, 26, 10);
      ctx.lineTo(armLen - 14, 10);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
      ctx.lineWidth = 2.2;
      ctx.lineCap = 'round';
      ctx.stroke();

      // Recessed corner bolts (2 per bumper + corner crest stud)
      const studs = [
        { x: 25, y: 25, r: 5.4 },
        { x: 96, y: 12.5, r: 3.6 },
        { x: 12.5, y: 96, r: 3.6 },
      ];
      for (const s of studs) {
        const sg = ctx.createRadialGradient(s.x - 1.5, s.y - 1.5, 0.5, s.x, s.y, s.r);
        sg.addColorStop(0, '#FFFFFF');
        sg.addColorStop(0.55, '#CBD5E1');
        sg.addColorStop(1, '#475569');
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = sg;
        ctx.fill();
        ctx.strokeStyle = 'rgba(15, 23, 42, 0.65)';
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }

      ctx.restore();
    }
  }

  private drawCenterRose(ctx: CanvasRenderingContext2D, theme: BoardThemeItem): void {
    const cx = BOARD_CENTER;
    const cy = BOARD_CENTER;

    ctx.beginPath();
    ctx.arc(cx, cy, CENTER_OUTER_RADIUS, 0, Math.PI * 2);
    ctx.strokeStyle = theme.markingPrimary;
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx, cy, CENTER_OUTER_RADIUS - 7, 0, Math.PI * 2);
    ctx.strokeStyle = theme.markingAccent;
    ctx.lineWidth = 1.6;
    ctx.stroke();

    ctx.save();
    ctx.translate(cx, cy);

    for (let i = 0; i < 16; i++) {
      const a = (i * Math.PI) / 8;
      ctx.beginPath();
      ctx.arc(
        Math.cos(a) * (CENTER_OUTER_RADIUS - 14),
        Math.sin(a) * (CENTER_OUTER_RADIUS - 14),
        2.1,
        0,
        Math.PI * 2
      );
      ctx.fillStyle = i % 2 === 0 ? theme.markingAccent : theme.markingPrimary;
      ctx.fill();
    }

    const outerR = CENTER_OUTER_RADIUS - 18;
    const midR = 40;
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4 - Math.PI / 2;
      const aLeft = a - Math.PI / 8;
      const aRight = a + Math.PI / 8;
      const tipX = Math.cos(a) * outerR;
      const tipY = Math.sin(a) * outerR;
      const leftX = Math.cos(aLeft) * midR;
      const leftY = Math.sin(aLeft) * midR;
      const rightX = Math.cos(aRight) * midR;
      const rightY = Math.sin(aRight) * midR;

      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(leftX, leftY);
      ctx.lineTo(tipX, tipY);
      ctx.closePath();
      ctx.fillStyle = i % 2 === 0 ? theme.markingAccent : theme.markingPrimary;
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(tipX, tipY);
      ctx.lineTo(rightX, rightY);
      ctx.closePath();
      ctx.fillStyle = i % 2 === 0 ? '#8E171D' : '#4E392E';
      ctx.fill();
    }

    ctx.beginPath();
    ctx.arc(0, 0, CENTER_INNER_RADIUS + 4, 0, Math.PI * 2);
    ctx.fillStyle = theme.surfaceGrad[1];
    ctx.fill();
    ctx.strokeStyle = theme.markingPrimary;
    ctx.lineWidth = 1.8;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, 0, CENTER_INNER_RADIUS, 0, Math.PI * 2);
    ctx.fillStyle = theme.markingAccent;
    ctx.fill();
    ctx.strokeStyle = theme.markingPrimary;
    ctx.lineWidth = 1.4;
    ctx.stroke();

    ctx.restore();
  }

  private drawDiagonalArrows(ctx: CanvasRenderingContext2D, theme: BoardThemeItem): void {
    const cx = BOARD_CENTER;
    const cy = BOARD_CENTER;

    ctx.save();
    ctx.strokeStyle = theme.markingPrimary;
    ctx.fillStyle = theme.markingPrimary;
    ctx.lineCap = 'round';

    for (const pocket of POCKETS) {
      const dx = pocket.x - cx;
      const dy = pocket.y - cy;
      const dist = Math.hypot(dx, dy);
      const ux = dx / dist;
      const uy = dy / dist;
      const angle = Math.atan2(uy, ux);

      const startDist = 148;
      const endDist = dist - 66;
      const sx = cx + ux * startDist;
      const sy = cy + uy * startDist;
      const ex = cx + ux * endDist;
      const ey = cy + uy * endDist;

      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(ex, ey);
      ctx.lineWidth = 2.1;
      ctx.stroke();

      ctx.save();
      ctx.translate(ex, ey);
      ctx.rotate(angle);
      ctx.beginPath();
      ctx.moveTo(6, 0);
      ctx.lineTo(-10, -6.5);
      ctx.lineTo(-6.5, 0);
      ctx.lineTo(-10, 6.5);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(angle);
      ctx.beginPath();
      ctx.arc(24, 0, 32, Math.PI * 0.66, Math.PI * 1.34);
      ctx.lineWidth = 1.9;
      ctx.stroke();

      const arcTips = [Math.PI * 0.66, Math.PI * 1.34];
      for (const tipAngle of arcTips) {
        const tx = 24 + Math.cos(tipAngle) * 32;
        const ty = Math.sin(tipAngle) * 32;
        ctx.beginPath();
        ctx.arc(tx, ty, 3, 0, Math.PI * 2);
        ctx.fillStyle = theme.markingAccent;
        ctx.fill();
      }
      ctx.restore();
    }
    ctx.restore();
  }

  private drawAllBaselines(ctx: CanvasRenderingContext2D, theme: BoardThemeItem): void {
    this.drawSingleBaseline(ctx, theme, BASELINE_MIN_X, BASELINE_BOTTOM_Y, BASELINE_MAX_X, BASELINE_BOTTOM_Y, true);
    this.drawSingleBaseline(ctx, theme, BASELINE_MIN_X, BASELINE_TOP_Y, BASELINE_MAX_X, BASELINE_TOP_Y, true);
    this.drawSingleBaseline(ctx, theme, BASELINE_TOP_Y, BASELINE_MIN_X, BASELINE_TOP_Y, BASELINE_MAX_X, false);
    this.drawSingleBaseline(ctx, theme, BASELINE_BOTTOM_Y, BASELINE_MIN_X, BASELINE_BOTTOM_Y, BASELINE_MAX_X, false);
  }

  private drawSingleBaseline(
    ctx: CanvasRenderingContext2D,
    theme: BoardThemeItem,
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    horizontal: boolean
  ): void {
    const h = BASELINE_BAND_HALF;
    ctx.save();
    ctx.strokeStyle = theme.markingPrimary;

    if (horizontal) {
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(x1, y1 - h);
      ctx.lineTo(x2, y2 - h);
      ctx.stroke();

      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(x1, y1 + h);
      ctx.lineTo(x2, y2 + h);
      ctx.stroke();
    } else {
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(x1 - h, y1);
      ctx.lineTo(x2 - h, y2);
      ctx.stroke();

      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(x1 + h, y1);
      ctx.lineTo(x2 + h, y2);
      ctx.stroke();
    }

    const ends = [
      { x: x1, y: y1 },
      { x: x2, y: y2 },
    ];
    for (const end of ends) {
      const cGrad = ctx.createRadialGradient(
        end.x - 4,
        end.y - 4,
        1,
        end.x,
        end.y,
        BASELINE_END_CIRCLE_RADIUS
      );
      cGrad.addColorStop(0, '#EE454D');
      cGrad.addColorStop(0.65, theme.markingAccent);
      cGrad.addColorStop(1, '#7D1419');

      ctx.beginPath();
      ctx.arc(end.x, end.y, BASELINE_END_CIRCLE_RADIUS, 0, Math.PI * 2);
      ctx.fillStyle = cGrad;
      ctx.fill();
      ctx.strokeStyle = theme.markingPrimary;
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(end.x, end.y, BASELINE_END_CIRCLE_RADIUS * 0.56, 0, Math.PI * 2);
      ctx.strokeStyle = theme.surfaceGrad[0];
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawPockets(ctx: CanvasRenderingContext2D, theme: BoardThemeItem): void {
    for (const pocket of POCKETS) {
      ctx.save();

      // Carved outer bezel rim
      ctx.beginPath();
      ctx.arc(pocket.x, pocket.y, POCKET_RADIUS + 4, 0, Math.PI * 2);
      ctx.fillStyle = '#3E2516';
      ctx.fill();
      ctx.strokeStyle = `${theme.bezelColor}55`;
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Deep dark velvet recess
      const pGrad = ctx.createRadialGradient(
        pocket.x - 5,
        pocket.y - 5,
        4,
        pocket.x,
        pocket.y,
        POCKET_RADIUS
      );
      pGrad.addColorStop(0, '#18131A');
      pGrad.addColorStop(0.55, '#0B090D');
      pGrad.addColorStop(1, '#040305');
      ctx.beginPath();
      ctx.arc(pocket.x, pocket.y, POCKET_RADIUS, 0, Math.PI * 2);
      ctx.fillStyle = pGrad;
      ctx.fill();

      // Woven net texture inside pocket
      ctx.save();
      ctx.beginPath();
      ctx.arc(pocket.x, pocket.y, POCKET_RADIUS - 2, 0, Math.PI * 2);
      ctx.clip();
      ctx.strokeStyle = 'rgba(240, 198, 120, 0.09)';
      ctx.lineWidth = 1;
      for (let d = -POCKET_RADIUS; d <= POCKET_RADIUS; d += 8) {
        ctx.beginPath();
        ctx.moveTo(pocket.x + d, pocket.y - POCKET_RADIUS);
        ctx.lineTo(pocket.x + d, pocket.y + POCKET_RADIUS);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(pocket.x - POCKET_RADIUS, pocket.y + d);
        ctx.lineTo(pocket.x + POCKET_RADIUS, pocket.y + d);
        ctx.stroke();
      }
      ctx.restore();

      // Deep inner drop shadow ring
      ctx.beginPath();
      ctx.arc(pocket.x, pocket.y, POCKET_RADIUS, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.82)';
      ctx.lineWidth = 3.2;
      ctx.stroke();

      ctx.restore();
    }
  }

  public render(
    ctx: CanvasRenderingContext2D,
    canvasCssSize: number,
    dpr: number,
    state: RenderFrameState
  ): void {
    const pixelSize = Math.round(canvasCssSize * dpr);
    const boardImg = this.ensureBoardCache(pixelSize, state.boardThemeId);

    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, pixelSize, pixelSize);

    const scale = pixelSize / BOARD_SIZE;
    ctx.scale(scale, scale);

    if (this.shakeTrauma > 0.005) {
      const mag = this.shakeTrauma * this.shakeTrauma * 7.5;
      ctx.translate((Math.random() * 2 - 1) * mag, (Math.random() * 2 - 1) * mag);
    }

    // 1. Blit pre-rendered themed board
    ctx.drawImage(boardImg, 0, 0, BOARD_SIZE, BOARD_SIZE);

    // 2. Highlight predicted target pocket when ghost-ball lines up a pocket shot!
    if (state.aimPreview && state.aimPreview.predictedPocketIndex !== undefined) {
      const targetPocket = POCKETS[state.aimPreview.predictedPocketIndex];
      if (targetPocket) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(targetPocket.x, targetPocket.y, POCKET_RADIUS + 5, 0, Math.PI * 2);
        ctx.strokeStyle = '#34D399';
        ctx.lineWidth = 4;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(targetPocket.x, targetPocket.y, POCKET_RADIUS + 11, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(52, 211, 153, 0.35)';
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.restore();
      }
    }

    // 3. Glowing active baseline indicator while positioning/aiming
    if (
      state.isInteractive &&
      (state.phase === 'positioning' || state.phase === 'aiming')
    ) {
      this.drawActiveBaselineHighlight(ctx, state.currentPlayer, state.strikerValid);
    }

    // 4. Sinking coins (pocket suction spiral drop)
    for (const p of state.pieces) {
      if (p.sinking) {
        this.drawSinkingPiece(ctx, p, state.strikerSkinId);
      }
    }

    // 5. Active coins on board using cached 3D glossy sprites
    for (const p of state.pieces) {
      if (p.pocketed || p.type === 'striker') continue;
      this.drawPieceCached(ctx, p, scale, state.strikerSkinId);
    }

    // 6. Miniclip-style ghost-ball aim trajectory, target deflection & reflection preview
    // Rendered above coins so target arrows are never occluded in tight racks, and below striker
    if (state.aimPreview) {
      this.drawAimPreview(ctx, state.aimPreview, state.pullPointer);
    }

    // 7. Striker on top with green/red validation ring or green->gold->red radial power meter
    const striker = state.pieces.find((p) => p.type === 'striker');
    if (striker && !striker.pocketed) {
      if (
        state.isInteractive &&
        (state.phase === 'positioning' || state.phase === 'aiming')
      ) {
        this.drawStrikerRing(
          ctx,
          striker,
          state.strikerValid,
          state.phase === 'aiming',
          state.aimPreview?.power ?? 0
        );
      }
      this.drawPieceCached(ctx, striker, scale, state.strikerSkinId);
    }

    // 8. Shockwaves & impact particles
    this.drawParticles(ctx);

    // 9. Juicy floating popups ("+1", "QUEEN!", "COVERED!", "FOUL!")
    this.drawFloatingPopups(ctx);

    ctx.restore();
  }

  private drawPieceCached(
    ctx: CanvasRenderingContext2D,
    piece: Piece,
    scale: number,
    strikerSkinId: StrikerSkinId
  ): void {
    const sprite = this.ensurePieceSprite(
      piece.type,
      piece.radius,
      scale,
      strikerSkinId
    );
    const pad = 10;
    const half = piece.radius + pad;
    ctx.drawImage(sprite, piece.x - half, piece.y - half, half * 2, half * 2);
  }

  private drawActiveBaselineHighlight(
    ctx: CanvasRenderingContext2D,
    player: PlayerId,
    strikerValid: boolean
  ): void {
    const by = getBaselineY(player);
    ctx.save();
    this.roundRect(
      ctx,
      BASELINE_MIN_X - BASELINE_END_CIRCLE_RADIUS,
      by - BASELINE_BAND_HALF,
      BASELINE_MAX_X - BASELINE_MIN_X + BASELINE_END_CIRCLE_RADIUS * 2,
      BASELINE_BAND_HALF * 2,
      BASELINE_BAND_HALF
    );
    ctx.fillStyle = strikerValid
      ? 'rgba(16, 185, 129, 0.14)'
      : 'rgba(239, 68, 68, 0.18)';
    ctx.fill();
    ctx.strokeStyle = strikerValid
      ? 'rgba(52, 211, 153, 0.72)'
      : 'rgba(248, 113, 113, 0.85)';
    ctx.lineWidth = 2.4;
    ctx.stroke();
    ctx.restore();
  }

  private drawStrikerRing(
    ctx: CanvasRenderingContext2D,
    striker: Piece,
    valid: boolean,
    isAiming: boolean,
    power: number
  ): void {
    ctx.save();
    const cx = striker.x;
    const cy = striker.y;

    if (!valid) {
      ctx.beginPath();
      ctx.arc(cx, cy, striker.radius + 10, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(239, 68, 68, 0.28)';
      ctx.fill();
      ctx.strokeStyle = '#EF4444';
      ctx.lineWidth = 3.5;
      ctx.stroke();
      ctx.restore();
      return;
    }

    if (isAiming && power > 0.01) {
      // Miniclip-style expanding radial power meter (Green -> Gold -> Red max)
      const ringR = striker.radius + 15 + power * 24;

      // Subtle translucent dark ring fill behind gauge
      ctx.beginPath();
      ctx.arc(cx, cy, ringR, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(10, 18, 30, 0.16)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.42)';
      ctx.lineWidth = 8;
      ctx.stroke();

      const gaugeColor =
        power < 0.45
          ? '#10B981' // Emerald green
          : power < 0.78
            ? '#F59E0B' // Tournament gold
            : '#EF4444'; // Max power crimson

      const startAngle = -Math.PI / 2;
      const endAngle = startAngle + Math.PI * 2 * power;
      ctx.beginPath();
      ctx.arc(cx, cy, ringR, startAngle, endAngle);
      ctx.strokeStyle = gaugeColor;
      ctx.lineWidth = 8;
      ctx.lineCap = 'round';
      ctx.stroke();

      // Inner bright core tick ring
      ctx.beginPath();
      ctx.arc(cx, cy, ringR - 5.5, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
      ctx.lineWidth = 1.2;
      ctx.stroke();
    } else {
      // Crisp emerald valid placement ring inviting drag/aim
      ctx.beginPath();
      ctx.arc(cx, cy, striker.radius + 8, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(16, 185, 129, 0.12)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(16, 185, 129, 0.85)';
      ctx.lineWidth = 2.6;
      ctx.setLineDash([7, 5]);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    ctx.restore();
  }

  private drawAimPreview(
    ctx: CanvasRenderingContext2D,
    preview: AimPreview,
    pullPointer: Vec2 | null
  ): void {
    ctx.save();
    const {
      origin,
      hitPoint,
      hitKind,
      reflectionEnd,
      targetPieceStart,
      targetPieceEnd,
      predictedPocketIndex,
      power,
      spin,
    } = preview;

    const powerColor =
      power < 0.45 ? '#10B981' : power < 0.78 ? '#F59E0B' : '#EF4444';

    // 1. Pull-back handle elastic cord + bold % badge
    if (pullPointer) {
      const dx = pullPointer.x - origin.x;
      const dy = pullPointer.y - origin.y;
      const dist = Math.hypot(dx, dy);
      const clampedDist = Math.min(dist, MAX_PULL_DISTANCE);
      const handleX = dist > 1 ? origin.x + (dx / dist) * clampedDist : origin.x;
      const handleY = dist > 1 ? origin.y + (dy / dist) * clampedDist : origin.y;

      ctx.beginPath();
      ctx.moveTo(origin.x, origin.y);
      ctx.lineTo(handleX, handleY);
      ctx.strokeStyle = 'rgba(12, 20, 32, 0.65)';
      ctx.lineWidth = 4;
      ctx.stroke();

      // Tactile metallic pull handle
      ctx.beginPath();
      ctx.arc(handleX, handleY, 11, 0, Math.PI * 2);
      ctx.fillStyle = powerColor;
      ctx.fill();
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 2.4;
      ctx.stroke();

      // Crisp numeric power % badge
      const pctText = `${Math.round(power * 100)}%`;
      const labelX = Math.max(PLAY_MIN + 40, Math.min(PLAY_MAX - 40, handleX));
      const labelY = Math.max(
        PLAY_MIN + 28,
        Math.min(PLAY_MAX - 22, handleY + (dy >= 0 ? 30 : -26))
      );

      ctx.font = '700 20px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineWidth = 6;
      ctx.strokeStyle = 'rgba(10, 16, 26, 0.92)';
      ctx.strokeText(pctText, labelX, labelY);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText(pctText, labelX, labelY);
    }

    // 2. Crisp dotted aim trajectory from striker to exact impact point
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(origin.x, origin.y);
    ctx.lineTo(hitPoint.x, hitPoint.y);
    ctx.strokeStyle = 'rgba(10, 18, 28, 0.62)';
    ctx.lineWidth = 5.6;
    ctx.setLineDash([2, 13]);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(origin.x, origin.y);
    ctx.lineTo(hitPoint.x, hitPoint.y);
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 3.2;
    ctx.setLineDash([2, 13]);
    ctx.stroke();
    ctx.setLineDash([]);

    // 3. True Ghost-Ball Target Circle at exact contact point
    if (hitKind === 'piece' || hitKind === 'wall') {
      ctx.beginPath();
      ctx.arc(hitPoint.x, hitPoint.y, 27.5, 0, Math.PI * 2);
      ctx.fillStyle =
        predictedPocketIndex !== undefined
          ? 'rgba(16, 185, 129, 0.18)'
          : 'rgba(255, 255, 255, 0.16)';
      ctx.fill();
      ctx.strokeStyle =
        predictedPocketIndex !== undefined ? '#10B981' : 'rgba(15, 23, 42, 0.72)';
      ctx.lineWidth = 2.4;
      ctx.stroke();

      // Inner white ghost ring + center pinpoint
      ctx.beginPath();
      ctx.arc(hitPoint.x, hitPoint.y, 25, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.lineWidth = 1.4;
      ctx.setLineDash([5, 4]);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.beginPath();
      ctx.arc(hitPoint.x, hitPoint.y, 3.6, 0, Math.PI * 2);
      ctx.fillStyle = predictedPocketIndex !== undefined ? '#10B981' : '#F59E0B';
      ctx.fill();
    }

    // 4. Cushion Bank Reflection Line (cyan/gold with spin indicator)
    if (hitKind === 'wall' && reflectionEnd) {
      ctx.beginPath();
      ctx.moveTo(hitPoint.x, hitPoint.y);
      ctx.lineTo(reflectionEnd.x, reflectionEnd.y);
      ctx.strokeStyle = 'rgba(10, 18, 28, 0.48)';
      ctx.lineWidth = 5;
      ctx.setLineDash([5, 9]);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(hitPoint.x, hitPoint.y);
      ctx.lineTo(reflectionEnd.x, reflectionEnd.y);
      ctx.strokeStyle = Math.abs(spin) > 0.05 ? '#38BDF8' : '#F59E0B';
      ctx.lineWidth = 3;
      ctx.setLineDash([5, 9]);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // 5. Predicted Target Coin Deflection Path + Striker Tangent Deflection
    if (hitKind === 'piece' && targetPieceStart && targetPieceEnd) {
      const locked = predictedPocketIndex !== undefined;
      const lineColor = locked ? '#10B981' : '#E11D48';

      ctx.beginPath();
      ctx.moveTo(targetPieceStart.x, targetPieceStart.y);
      ctx.lineTo(targetPieceEnd.x, targetPieceEnd.y);
      ctx.strokeStyle = 'rgba(10, 18, 28, 0.52)';
      ctx.lineWidth = 5.6;
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(targetPieceStart.x, targetPieceStart.y);
      ctx.lineTo(targetPieceEnd.x, targetPieceEnd.y);
      ctx.strokeStyle = lineColor;
      ctx.lineWidth = 3.4;
      ctx.stroke();

      // Crisp directional arrowhead on target coin path
      const ta = Math.atan2(
        targetPieceEnd.y - targetPieceStart.y,
        targetPieceEnd.x - targetPieceStart.x
      );
      ctx.save();
      ctx.translate(targetPieceEnd.x, targetPieceEnd.y);
      ctx.rotate(ta);
      ctx.beginPath();
      ctx.moveTo(8, 0);
      ctx.lineTo(-8, -6.5);
      ctx.lineTo(-5, 0);
      ctx.lineTo(-8, 6.5);
      ctx.closePath();
      ctx.fillStyle = lineColor;
      ctx.fill();
      ctx.restore();

      // Subtle striker deflection preview
      if (reflectionEnd) {
        ctx.beginPath();
        ctx.moveTo(hitPoint.x, hitPoint.y);
        ctx.lineTo(reflectionEnd.x, reflectionEnd.y);
        ctx.strokeStyle = 'rgba(15, 23, 42, 0.45)';
        ctx.lineWidth = 2.2;
        ctx.setLineDash([3, 7]);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }

    ctx.restore();
  }

  private drawSinkingPiece(
    ctx: CanvasRenderingContext2D,
    piece: Piece,
    strikerSkinId: StrikerSkinId
  ): void {
    if (!piece.sinking) return;
    const pocket = POCKETS[piece.sinking.pocketIndex];
    if (!pocket) return;
    const t = piece.sinking.progress;
    const ease = t * t;
    const x = piece.sinking.startX + (pocket.x - piece.sinking.startX) * ease;
    const y = piece.sinking.startY + (pocket.y - piece.sinking.startY) * ease;
    const scale = Math.max(0.08, 1 - ease * 0.86);
    const spinAngle = ease * Math.PI * 1.4;

    ctx.save();
    ctx.globalAlpha = Math.max(0, 1 - ease * 0.96);
    ctx.translate(x, y);
    ctx.rotate(spinAngle);
    ctx.scale(scale, scale);
    this.drawPieceAtOrigin(ctx, piece.type, piece.radius, false, strikerSkinId);
    ctx.restore();
  }

  /**
   * Multi-layered 3D acrylic/ivory piece renderer with specular top gloss,
   * concentric lathe rings, and distinct themed Striker artwork.
   */
  private drawPieceAtOrigin(
    ctx: CanvasRenderingContext2D,
    type: Piece['type'],
    r: number,
    withShadow: boolean,
    strikerSkinId: StrikerSkinId
  ): void {
    if (withShadow) {
      // Soft ambient shadow + crisp directional drop shadow
      ctx.beginPath();
      ctx.arc(3.2, 5.0, r * 1.01, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(14, 8, 4, 0.36)';
      ctx.fill();

      ctx.beginPath();
      ctx.arc(1.2, 2.2, r * 1.0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(14, 8, 4, 0.22)';
      ctx.fill();
    }

    if (type === 'white') {
      const grad = ctx.createRadialGradient(-r * 0.34, -r * 0.36, r * 0.08, 0, 0, r);
      grad.addColorStop(0, '#FFFFFF');
      grad.addColorStop(0.45, '#F9EFE0');
      grad.addColorStop(0.82, '#DEC59B');
      grad.addColorStop(1, '#AE8E5E');
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();

      ctx.strokeStyle = '#6D5232';
      ctx.lineWidth = 1.6;
      ctx.stroke();

      // Carved concentric rings
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.72, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(128, 95, 56, 0.45)';
      ctx.lineWidth = 1.4;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(0, 0, r * 0.42, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(128, 95, 56, 0.38)';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      // Glossy acrylic top-left specular crescent
      this.drawAcrylicGloss(ctx, r, 0.55);
    } else if (type === 'black') {
      const grad = ctx.createRadialGradient(-r * 0.36, -r * 0.36, r * 0.08, 0, 0, r);
      grad.addColorStop(0, '#5E5754');
      grad.addColorStop(0.38, '#2C2827');
      grad.addColorStop(0.78, '#161414');
      grad.addColorStop(1, '#080707');
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();

      ctx.strokeStyle = '#050404';
      ctx.lineWidth = 1.6;
      ctx.stroke();

      // Carved ebony rings
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.72, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255, 240, 215, 0.22)';
      ctx.lineWidth = 1.3;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(0, 0, r * 0.42, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255, 240, 215, 0.16)';
      ctx.lineWidth = 1.1;
      ctx.stroke();

      // Crisp obsidian acrylic gloss highlight
      this.drawAcrylicGloss(ctx, r, 0.38);
    } else if (type === 'queen') {
      const grad = ctx.createRadialGradient(-r * 0.34, -r * 0.36, r * 0.08, 0, 0, r);
      grad.addColorStop(0, '#FF6B7B');
      grad.addColorStop(0.42, '#D91E36');
      grad.addColorStop(0.82, '#990F22');
      grad.addColorStop(1, '#590712');
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();

      ctx.strokeStyle = '#4A060F';
      ctx.lineWidth = 1.7;
      ctx.stroke();

      // Golden filigree ring + royal 6-point starburst
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.68, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(253, 224, 114, 0.85)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.beginPath();
      for (let i = 0; i < 12; i++) {
        const a = (i * Math.PI) / 6 - Math.PI / 2;
        const rad = i % 2 === 0 ? r * 0.44 : r * 0.2;
        const px = Math.cos(a) * rad;
        const py = Math.sin(a) * rad;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fillStyle = '#FDE072';
      ctx.fill();

      this.drawAcrylicGloss(ctx, r, 0.48);
    } else {
      this.drawStrikerArt(ctx, r, strikerSkinId);
    }
  }

  private drawAcrylicGloss(ctx: CanvasRenderingContext2D, r: number, opacity: number): void {
    ctx.save();
    // 3D outer acrylic chamfer bevel highlight (top-left rim light)
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.91, -Math.PI * 0.88, -Math.PI * 0.14);
    ctx.strokeStyle = `rgba(255, 255, 255, ${(opacity * 0.95).toFixed(2)})`;
    ctx.lineWidth = 2.1;
    ctx.lineCap = 'round';
    ctx.stroke();

    // Glossy acrylic dome specular reflection
    ctx.beginPath();
    ctx.ellipse(-r * 0.28, -r * 0.32, r * 0.44, r * 0.24, -Math.PI / 5, 0, Math.PI * 2);
    const gloss = ctx.createLinearGradient(-r * 0.6, -r * 0.6, 0, 0);
    gloss.addColorStop(0, `rgba(255, 255, 255, ${opacity})`);
    gloss.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = gloss;
    ctx.fill();

    // Subtle bottom-right bounce rim highlight + acrylic thickness bevel
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.89, Math.PI * 0.12, Math.PI * 0.48);
    ctx.strokeStyle = `rgba(255, 248, 225, ${(opacity * 0.5).toFixed(2)})`;
    ctx.lineWidth = 1.7;
    ctx.lineCap = 'round';
    ctx.stroke();
    ctx.restore();
  }

  private drawStrikerArt(
    ctx: CanvasRenderingContext2D,
    r: number,
    skin: StrikerSkinId
  ): void {
    if (skin === 'dragon-gold') {
      // 24K Gilded Outer Rim + Obsidian Core + Fiery Dragon Medallion
      const grad = ctx.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.1, 0, 0, r);
      grad.addColorStop(0, '#FFF5C0');
      grad.addColorStop(0.55, '#EAB308');
      grad.addColorStop(0.88, '#B45309');
      grad.addColorStop(1, '#713F12');
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.strokeStyle = '#3B1F09';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Inner dark obsidian disc
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.74, 0, Math.PI * 2);
      ctx.fillStyle = '#1C1410';
      ctx.fill();
      ctx.strokeStyle = '#FDE047';
      ctx.lineWidth = 2;
      ctx.stroke();

      // 8-point gilded flame star
      ctx.beginPath();
      for (let i = 0; i < 16; i++) {
        const a = (i * Math.PI) / 8 - Math.PI / 2;
        const rad = i % 2 === 0 ? r * 0.58 : r * 0.25;
        const px = Math.cos(a) * rad;
        const py = Math.sin(a) * rad;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fillStyle = '#F59E0B';
      ctx.fill();
      ctx.strokeStyle = '#FEF08A';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(0, 0, r * 0.19, 0, Math.PI * 2);
      ctx.fillStyle = '#DC2626';
      ctx.fill();
      this.drawAcrylicGloss(ctx, r, 0.52);
      return;
    }

    if (skin === 'neon-cyber') {
      // Dark Gunmetal Titanium Alloy + Electric Cyan/Emerald Circuit Rings
      const grad = ctx.createRadialGradient(-r * 0.32, -r * 0.32, r * 0.08, 0, 0, r);
      grad.addColorStop(0, '#334155');
      grad.addColorStop(0.5, '#1E293B');
      grad.addColorStop(0.88, '#0F172A');
      grad.addColorStop(1, '#020617');
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = 2.4;
      ctx.stroke();

      // Segmented neon emerald arc ring
      ctx.lineCap = 'round';
      for (let i = 0; i < 4; i++) {
        const start = (i * Math.PI) / 2 + 0.18;
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.72, start, start + Math.PI / 2 - 0.36);
        ctx.strokeStyle = i % 2 === 0 ? '#22D3EE' : '#10B981';
        ctx.lineWidth = 3.2;
        ctx.stroke();
      }

      // Inner crosshair target
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.4, 0, Math.PI * 2);
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = 1.6;
      ctx.stroke();

      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * r * 0.24, Math.sin(a) * r * 0.24);
        ctx.lineTo(Math.cos(a) * r * 0.56, Math.sin(a) * r * 0.56);
        ctx.strokeStyle = '#67E8F9';
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      ctx.beginPath();
      ctx.arc(0, 0, r * 0.15, 0, Math.PI * 2);
      ctx.fillStyle = '#34D399';
      ctx.fill();
      this.drawAcrylicGloss(ctx, r, 0.45);
      return;
    }

    if (skin === 'royal-ruby') {
      // Jewel Crimson Enamel + Brushed Platinum Crown Ring
      const grad = ctx.createRadialGradient(-r * 0.32, -r * 0.32, r * 0.08, 0, 0, r);
      grad.addColorStop(0, '#FB7185');
      grad.addColorStop(0.45, '#E11D48');
      grad.addColorStop(0.84, '#9F1239');
      grad.addColorStop(1, '#4C0519');
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.strokeStyle = '#F8FAFC';
      ctx.lineWidth = 2.4;
      ctx.stroke();

      // Platinum ornate double ring
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.72, 0, Math.PI * 2);
      ctx.strokeStyle = '#FDE68A';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      // Royal diamond starburst
      ctx.beginPath();
      for (let i = 0; i < 12; i++) {
        const a = (i * Math.PI) / 6 - Math.PI / 2;
        const rad = i % 2 === 0 ? r * 0.54 : r * 0.26;
        const px = Math.cos(a) * rad;
        const py = Math.sin(a) * rad;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fillStyle = '#FFFBEB';
      ctx.fill();
      ctx.strokeStyle = '#F59E0B';
      ctx.lineWidth = 1.4;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(0, 0, r * 0.18, 0, Math.PI * 2);
      ctx.fillStyle = '#E11D48';
      ctx.fill();
      this.drawAcrylicGloss(ctx, r, 0.56);
      return;
    }

    // Default: Classic Ivory with glossy teal & gilded brass compass
    const grad = ctx.createRadialGradient(-r * 0.32, -r * 0.32, r * 0.1, 0, 0, r);
    grad.addColorStop(0, '#FFFFFF');
    grad.addColorStop(0.52, '#F7EFE0');
    grad.addColorStop(0.86, '#D9C7A3');
    grad.addColorStop(1, '#9E8558');
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fillStyle = grad;
    ctx.fill();

    ctx.strokeStyle = '#4A3520';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, 0, r * 0.72, 0, Math.PI * 2);
    ctx.strokeStyle = '#0F766E';
    ctx.lineWidth = 3.4;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, 0, r * 0.45, 0, Math.PI * 2);
    ctx.strokeStyle = '#D99B29';
    ctx.lineWidth = 1.8;
    ctx.stroke();

    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * (r * 0.3), Math.sin(a) * (r * 0.3));
      ctx.lineTo(Math.cos(a) * (r * 0.62), Math.sin(a) * (r * 0.62));
      ctx.strokeStyle = '#D99B29';
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    ctx.beginPath();
    ctx.arc(0, 0, r * 0.17, 0, Math.PI * 2);
    ctx.fillStyle = '#C81E2B';
    ctx.fill();
    this.drawAcrylicGloss(ctx, r, 0.58);
  }

  private drawParticles(ctx: CanvasRenderingContext2D): void {
    ctx.save();
    for (let i = 0; i < PARTICLE_POOL_SIZE; i++) {
      const p = this.particles[i];
      if (!p.active) continue;
      const t = p.life / p.maxLife;
      const alpha = Math.max(0, 1 - t);

      if (p.ring) {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size + t * (p.ringGrow ?? 30), 0, Math.PI * 2);
        ctx.strokeStyle = p.color;
        ctx.globalAlpha = alpha * 0.9;
        ctx.lineWidth = 4 * (1 - t * 0.65);
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (1 - t * 0.45), 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = alpha;
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
    ctx.restore();
  }

  private drawFloatingPopups(ctx: CanvasRenderingContext2D): void {
    if (this.popups.length === 0) return;
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    for (const pop of this.popups) {
      const t = pop.life / pop.maxLife;
      const popIn = t < 0.16 ? 0.75 + (t / 0.16) * 0.35 : 1.1 - Math.min(0.1, (t - 0.16) * 0.25);
      const alpha = t < 0.72 ? 1 : Math.max(0, 1 - (t - 0.72) / 0.28);

      ctx.save();
      ctx.translate(pop.x, pop.y);
      ctx.scale(popIn * pop.scale, popIn * pop.scale);
      ctx.globalAlpha = alpha;
      ctx.font = '800 30px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.lineWidth = 7;
      ctx.lineJoin = 'round';
      ctx.strokeStyle = 'rgba(10, 15, 25, 0.92)';
      ctx.strokeText(pop.text, 0, 0);
      ctx.fillStyle = pop.color;
      ctx.fillText(pop.text, 0, 0);
      ctx.restore();
    }

    ctx.restore();
  }

  private roundRect(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    r: number
  ): void {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
}
