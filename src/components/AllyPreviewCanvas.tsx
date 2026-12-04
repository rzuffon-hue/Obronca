import { useEffect, useRef } from 'react';
import { drawBattleAllyModel } from '../game/renderer';
import { BattleAllyKind } from '../game/types';

interface AllyPreviewCanvasProps {
  kind: BattleAllyKind;
  rank?: number;
  size?: number;
  locked?: boolean;
  className?: string;
}

/**
 * Renders a live animated procedural character model of a recruited reef helper
 * (matching their exact in-game animated model instead of a static portrait).
 */
export function AllyPreviewCanvas({
  kind,
  rank = 1,
  size = 68,
  locked = false,
  className = '',
}: AllyPreviewCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(size * dpr);
    canvas.height = Math.round(size * dpr);

    let rafId = 0;
    const start = performance.now();

    const render = (now: number) => {
      const t = (now - start) / 1000;
      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, size, size);

      // Subtle underwater vignette disc behind the swimming helper
      const bg = ctx.createRadialGradient(
        size * 0.45,
        size * 0.35,
        2,
        size * 0.5,
        size * 0.5,
        size * 0.55
      );
      bg.addColorStop(0, 'rgba(56, 189, 248, 0.24)');
      bg.addColorStop(1, 'rgba(3, 24, 44, 0.72)');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, size, size);

      // Periodic micro action pulse so players can preview each ally's attack animation
      const cycle = t % 2.8;
      const actionFlash = cycle < 0.35 ? 1 - cycle / 0.35 : 0;
      const modelScale = (size / 76) * 0.92;

      drawBattleAllyModel(
        ctx,
        kind,
        size * 0.5,
        size * 0.5,
        Math.sin(t * 1.4) * 0.14,
        t * 6.5,
        locked ? 0 : actionFlash,
        rank,
        t,
        { scale: modelScale, showRankStars: false }
      );

      ctx.restore();
      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);
    return () => window.cancelAnimationFrame(rafId);
  }, [kind, rank, size, locked]);

  return (
    <canvas
      ref={canvasRef}
      style={{ width: size, height: size }}
      className={`block shrink-0 rounded-2xl border border-white/20 ${
        locked ? 'grayscale brightness-65' : ''
      } ${className}`}
    />
  );
}
