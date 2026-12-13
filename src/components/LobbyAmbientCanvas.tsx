import React, { useEffect, useRef } from 'react';

interface Spark {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  alpha: number;
  phase: number;
}

/**
 * Lightweight HTML5 Canvas backdrop for the warm mahogany/crimson arena.
 * Renders the rich radial mahogany-crimson glow, subtle warm wood spotlight,
 * and floating golden ember/sparkle dust behind the Collect Rewards banner & mode cards.
 * Throttled & respects prefers-reduced-motion so headless/mobile GPUs stay silky fast.
 */
export const LobbyAmbientCanvas: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = 1;
    let height = 1;
    let dpr = 1;

    // Deterministic seeded spark cluster around the center spotlight
    const sparks: Spark[] = Array.from({ length: 42 }, (_, i) => {
      const s1 = Math.sin(i * 12.9898) * 43758.5453;
      const r1 = s1 - Math.floor(s1);
      const s2 = Math.sin(i * 78.233 + 1.5) * 24634.6345;
      const r2 = s2 - Math.floor(s2);
      const s3 = Math.sin(i * 45.164 + 3.1) * 19283.1234;
      const r3 = s3 - Math.floor(s3);
      return {
        x: 0.14 + r1 * 0.72,
        y: 0.08 + r2 * 0.68,
        r: 1.1 + r3 * 2.2,
        vx: (r1 - 0.5) * 0.004,
        vy: -0.005 - r3 * 0.009,
        alpha: 0.25 + r2 * 0.65,
        phase: r1 * Math.PI * 2,
      };
    });

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, Math.round(rect.width));
      height = Math.max(1, Math.round(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
    };

    const drawFrame = (timeSec: number) => {
      ctx.save();
      ctx.scale(dpr, dpr);

      // Deep warm crimson-mahogany radial spotlight matching reference
      const cx = width * 0.5;
      const cy = height * 0.44;
      const rad = Math.max(width, height) * 0.72;
      const bg = ctx.createRadialGradient(cx, cy, rad * 0.04, cx, cy, rad);
      bg.addColorStop(0, '#A63A24');
      bg.addColorStop(0.32, '#852517');
      bg.addColorStop(0.68, '#54140D');
      bg.addColorStop(1, '#2D0906');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, width, height);

      // Warm golden aura bloom behind the Collect Rewards banner
      const bannerY = height * 0.22;
      const aura = ctx.createRadialGradient(cx, bannerY, 8, cx, bannerY, Math.min(width * 0.44, 240));
      aura.addColorStop(0, 'rgba(255, 198, 72, 0.34)');
      aura.addColorStop(0.5, 'rgba(226, 114, 34, 0.14)');
      aura.addColorStop(1, 'rgba(226, 114, 34, 0)');
      ctx.fillStyle = aura;
      ctx.fillRect(0, 0, width, height);

      // Subtle vertical warm spotlight vignette on left/right edges
      const edgeShadow = ctx.createLinearGradient(0, 0, width, 0);
      edgeShadow.addColorStop(0, 'rgba(22, 6, 4, 0.52)');
      edgeShadow.addColorStop(0.18, 'rgba(22, 6, 4, 0)');
      edgeShadow.addColorStop(0.82, 'rgba(22, 6, 4, 0)');
      edgeShadow.addColorStop(1, 'rgba(22, 6, 4, 0.52)');
      ctx.fillStyle = edgeShadow;
      ctx.fillRect(0, 0, width, height);

      // Subtle warm golden floating sparks
      for (const sp of sparks) {
        const px = ((sp.x + sp.vx * timeSec + 1) % 1) * width;
        const py = ((sp.y + sp.vy * timeSec + 1) % 1) * height;
        const twinkle = 0.45 + 0.55 * Math.sin(timeSec * 2.2 + sp.phase);
        const a = sp.alpha * twinkle;

        ctx.beginPath();
        ctx.arc(px, py, sp.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 224, 122, ${a.toFixed(3)})`;
        ctx.fill();
      }

      ctx.restore();
    };

    resize();
    drawFrame(0);

    const ro = new ResizeObserver(() => {
      resize();
      drawFrame(0);
    });
    ro.observe(canvas);

    if (prefersReducedMotion) {
      return () => ro.disconnect();
    }

    // Gentle 15 FPS ambient update so CPU remains ultra-light
    let timerId = 0;
    let elapsed = 0;
    timerId = window.setInterval(() => {
      elapsed += 0.066;
      drawFrame(elapsed);
    }, 66);

    return () => {
      window.clearInterval(timerId);
      ro.disconnect();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      data-testid="lobby-ambient-canvas"
      aria-hidden="true"
      className="absolute inset-0 w-full h-full pointer-events-none block"
    />
  );
};
