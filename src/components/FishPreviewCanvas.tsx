import { useEffect, useRef } from 'react';
import { drawCustomizedPlayerFish } from '../game/renderer';
import { FishAppearance } from '../game/types';

interface FishPreviewCanvasProps {
  appearance: FishAppearance;
  size?: 'sm' | 'md';
}

export function FishPreviewCanvas({
  appearance,
  size = 'md',
}: FishPreviewCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const appearanceRef = useRef(appearance);
  appearanceRef.current = appearance;

  const w = size === 'sm' ? 128 : 220;
  const h = size === 'sm' ? 76 : 112;
  const fishScale = size === 'sm' ? 1.0 : 1.38;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    const startTime = performance.now();

    const render = (now: number) => {
      const t = (now - startTime) / 1000;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (
        canvas.width !== Math.round(w * dpr) ||
        canvas.height !== Math.round(h * dpr)
      ) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }

      ctx.save();
      ctx.scale(dpr, dpr);

      // Vibrant comic panel water gradient
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, '#0284c7');
      grad.addColorStop(0.55, '#0369a1');
      grad.addColorStop(1, '#082f49');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Subtle comic Ben-Day halftone dots
      ctx.fillStyle = 'rgba(2, 6, 23, 0.16)';
      for (let dx = 6; dx < w; dx += 10) {
        for (let dy = 6; dy < h; dy += 10) {
          ctx.beginPath();
          ctx.arc(dx, dy, 1.3, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Comic action radial burst behind hero
      ctx.save();
      ctx.translate(w / 2, h / 2);
      ctx.fillStyle = 'rgba(254, 240, 138, 0.12)';
      const rays = 12;
      for (let i = 0; i < rays; i++) {
        const a0 = (i / rays) * Math.PI * 2 + t * 0.2;
        const a1 = a0 + Math.PI / 22;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a0) * w, Math.sin(a0) * w);
        ctx.lineTo(Math.cos(a1) * w, Math.sin(a1) * w);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      // Gentle rising comic bubbles
      const bCount = size === 'sm' ? 6 : 10;
      for (let i = 0; i < bCount; i++) {
        const bx = (((i * 29 + Math.sin(t + i) * 7) % w) + w) % w;
        const by = h - (((t * (18 + (i % 3) * 8) + i * 19) % (h + 16)) - 8);
        ctx.strokeStyle = 'rgba(224, 242, 254, 0.55)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(bx, by, 1.6 + (i % 3), 0, Math.PI * 2);
        ctx.stroke();
      }

      ctx.save();
      ctx.translate(w / 2 + 4, h / 2 + Math.sin(t * 2.8) * 3);
      ctx.scale(fishScale, fishScale);
      drawCustomizedPlayerFish(
        ctx,
        0,
        0,
        -0.06 + Math.sin(t * 1.8) * 0.08,
        t * 9,
        0,
        0,
        appearanceRef.current,
        t
      );
      ctx.restore();

      ctx.restore();
      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [w, h, fishScale, size]);

  return (
    <canvas
      ref={canvasRef}
      style={size === 'md' ? { width: w, height: h } : undefined}
      className={
        size === 'sm'
          ? 'comic-caption block h-[60px] w-[108px] sm:h-[76px] sm:w-[128px] rounded-xl shrink-0'
          : 'comic-panel-sm block rounded-xl shrink-0'
      }
    />
  );
}

interface MiniFishAvatarProps {
  appearance: FishAppearance;
  width?: number;
  height?: number;
  className?: string;
}

/**
 * Crisp static comic-framed mini avatar of any customized fish (species + color + pattern + outfit + hat).
 * Renders once per prop change so ranking tables and species cards stay razor-sharp with zero animation overhead.
 */
export function MiniFishAvatar({
  appearance,
  width = 48,
  height = 32,
  className = '',
}: MiniFishAvatarProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);

    ctx.save();
    ctx.scale(dpr, dpr);

    // Comic ocean badge backdrop
    const grad = ctx.createLinearGradient(0, 0, 0, height);
    grad.addColorStop(0, '#0ea5e9');
    grad.addColorStop(1, '#082f49');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // Subtle halftone dots
    ctx.fillStyle = 'rgba(2, 6, 23, 0.16)';
    for (let dx = 4; dx < width; dx += 7) {
      for (let dy = 4; dy < height; dy += 7) {
        ctx.beginPath();
        ctx.arc(dx, dy, 1, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    const scale = Math.min(width / 96, height / 52) * 1.02;
    ctx.save();
    ctx.translate(width * 0.54, height * 0.52);
    ctx.scale(scale, scale);
    drawCustomizedPlayerFish(ctx, 0, 0, -0.05, 0.4, 0, 0, appearance, 0.8);
    ctx.restore();

    ctx.restore();
  }, [
    appearance.species,
    appearance.bodyColor,
    appearance.pattern,
    appearance.outfit,
    appearance.hat,
    width,
    height,
  ]);

  return (
    <canvas
      ref={canvasRef}
      style={{ width, height }}
      className={`block shrink-0 rounded-lg border-2 border-[#020617] shadow-[2px_2px_0_#020617] ${className}`}
    />
  );
}
