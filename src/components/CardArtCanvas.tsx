import { useEffect, useRef } from 'react';
import { BossStyle, EnemyKind } from '../game/types';

interface CardArtCanvasProps {
  kind: 'enemy' | 'boss';
  enemyKind?: Exclude<EnemyKind, 'ink_orb'>;
  bossStyle?: BossStyle;
  locked?: boolean;
  className?: string;
}

/**
 * Renders animated 2026 Pixar-inspired Pokémon card artwork for every enemy and boss
 * directly on a crisp HiDPI canvas with holographic underwater energy effects.
 */
export function CardArtCanvas({
  kind,
  enemyKind,
  bossStyle,
  locked = false,
  className = '',
}: CardArtCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const W = 240;
    const H = 156;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    let rafId = 0;
    const startTime = performance.now();

    const drawBackdrop = (t: number) => {
      const grad = ctx.createLinearGradient(0, 0, W, H);
      if (kind === 'boss') {
        if (bossStyle === 'magma_leviathan') {
          grad.addColorStop(0, '#431407');
          grad.addColorStop(0.55, '#9a3412');
          grad.addColorStop(1, '#f97316');
        } else if (bossStyle === 'pirate_kraken') {
          grad.addColorStop(0, '#042f2e');
          grad.addColorStop(0.55, '#115e59');
          grad.addColorStop(1, '#0f172a');
        } else if (bossStyle === 'sea_lion_king') {
          grad.addColorStop(0, '#0c4a6e');
          grad.addColorStop(0.55, '#0369a1');
          grad.addColorStop(1, '#f59e0b');
        } else if (bossStyle === 'camo_octopus') {
          grad.addColorStop(0, '#1e1b4b');
          grad.addColorStop(0.5, '#581c87');
          grad.addColorStop(1, '#0e7490');
        } else if (bossStyle === 'dolphin_warlord') {
          grad.addColorStop(0, '#082f49');
          grad.addColorStop(0.5, '#1d4ed8');
          grad.addColorStop(1, '#06b6d4');
        } else {
          grad.addColorStop(0, '#1e1b4b');
          grad.addColorStop(0.55, '#4c1d95');
          grad.addColorStop(1, '#0f172a');
        }
      } else {
        switch (enemyKind) {
          case 'jellyfish':
            grad.addColorStop(0, '#1e1b4b');
            grad.addColorStop(0.6, '#4338ca');
            grad.addColorStop(1, '#06b6d4');
            break;
          case 'puffer':
            grad.addColorStop(0, '#083344');
            grad.addColorStop(0.55, '#0e7490');
            grad.addColorStop(1, '#ca8a04');
            break;
          case 'barracuda':
            grad.addColorStop(0, '#0f172a');
            grad.addColorStop(0.55, '#1e3a8a');
            grad.addColorStop(1, '#38bdf8');
            break;
          case 'seagull':
            grad.addColorStop(0, '#0284c7');
            grad.addColorStop(0.55, '#38bdf8');
            grad.addColorStop(1, '#bae6fd');
            break;
          case 'crab':
            grad.addColorStop(0, '#164e63');
            grad.addColorStop(0.55, '#0e7490');
            grad.addColorStop(1, '#b45309');
            break;
          case 'crazy_dolphin':
            grad.addColorStop(0, '#0c4a6e');
            grad.addColorStop(0.55, '#0284c7');
            grad.addColorStop(1, '#22d3ee');
            break;
          case 'cyber_dolphin':
            grad.addColorStop(0, '#0f172a');
            grad.addColorStop(0.55, '#312e81');
            grad.addColorStop(1, '#06b6d4');
            break;
          case 'stingray':
          case 'angler':
          case 'shark_boss':
            grad.addColorStop(0, '#020617');
            grad.addColorStop(0.55, '#1e293b');
            grad.addColorStop(1, '#0f766e');
            break;
          default:
            grad.addColorStop(0, '#0c4a6e');
            grad.addColorStop(0.6, '#0284c7');
            grad.addColorStop(1, '#22d3ee');
        }
      }
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      // Sunbeams / Holographic energy rays
      ctx.save();
      ctx.globalAlpha = 0.2;
      for (let i = 0; i < 4; i++) {
        const bx = ((i * 68 + t * 14) % (W + 80)) - 40;
        ctx.fillStyle = '#e0f2fe';
        ctx.beginPath();
        ctx.moveTo(bx, 0);
        ctx.lineTo(bx + 26, 0);
        ctx.lineTo(bx - 16, H);
        ctx.lineTo(bx - 36, H);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      // Rising luminous bubbles / sparks
      ctx.save();
      for (let i = 0; i < 9; i++) {
        const seed = i * 37.1;
        const x = (seed * 7.3) % W;
        const y = H - (((t * (18 + (i % 4) * 8) + seed * 11) % (H + 24)) - 12);
        const r = 2 + (i % 3) * 1.6;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255,255,255,0.28)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.55)';
        ctx.lineWidth = 0.8;
        ctx.stroke();
      }
      ctx.restore();
    };

    const drawEnemy = (t: number) => {
      const cx = W * 0.5;
      const cy = H * 0.54 + Math.sin(t * 2.8) * 5;
      ctx.save();
      ctx.translate(cx, cy);

      if (enemyKind === 'dartfish') {
        const wag = Math.sin(t * 8) * 6;
        // Tail
        ctx.fillStyle = '#0284c7';
        ctx.beginPath();
        ctx.moveTo(-34, 0);
        ctx.lineTo(-58, -18 + wag);
        ctx.lineTo(-50, 0);
        ctx.lineTo(-58, 18 + wag);
        ctx.closePath();
        ctx.fill();
        // Sleek body
        const g = ctx.createLinearGradient(-34, -22, 42, 22);
        g.addColorStop(0, '#38bdf8');
        g.addColorStop(0.55, '#0ea5e9');
        g.addColorStop(1, '#fef08a');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.ellipse(2, 0, 42, 20, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#082f49';
        ctx.lineWidth = 2.5;
        ctx.stroke();
        // Racing stripe
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(-16, -5, 34, 6);
        // Eye
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(24, -4, 6.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(26, -4, 3.2, 0, Math.PI * 2);
        ctx.fill();
      } else if (enemyKind === 'jellyfish') {
        const pulse = Math.sin(t * 4.5) * 4;
        // Tentacles
        ctx.strokeStyle = '#67e8f9';
        ctx.lineWidth = 3;
        for (let i = -3; i <= 3; i++) {
          ctx.beginPath();
          ctx.moveTo(i * 9, 8);
          ctx.quadraticCurveTo(
            i * 11 + Math.sin(t * 5 + i) * 8,
            30,
            i * 8 + Math.cos(t * 4 + i) * 7,
            52
          );
          ctx.stroke();
        }
        // Glowing dome
        const g = ctx.createRadialGradient(-8, -14, 6, 0, 0, 40);
        g.addColorStop(0, '#f0abfc');
        g.addColorStop(0.6, '#c026d3');
        g.addColorStop(1, '#4c1d95');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(0, 4, 34 + pulse * 0.4, Math.PI, 0, false);
        ctx.quadraticCurveTo(34, 16, 0, 12);
        ctx.quadraticCurveTo(-34, 16, -34 - pulse * 0.4, 4);
        ctx.fill();
        ctx.strokeStyle = '#f5d0fe';
        ctx.lineWidth = 2;
        ctx.stroke();
        // Eyes
        for (const ex of [-11, 11]) {
          ctx.fillStyle = '#fef08a';
          ctx.beginPath();
          ctx.arc(ex, -4, 5, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#0f172a';
          ctx.beginPath();
          ctx.arc(ex, -4, 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (enemyKind === 'puffer') {
        const r = 34 + Math.sin(t * 5) * 3;
        // Spikes
        ctx.fillStyle = '#fef08a';
        for (let i = 0; i < 16; i++) {
          const a = (i / 16) * Math.PI * 2 + t * 0.4;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a - 0.14) * (r - 2), Math.sin(a - 0.14) * (r - 2));
          ctx.lineTo(Math.cos(a) * (r + 12), Math.sin(a) * (r + 12));
          ctx.lineTo(Math.cos(a + 0.14) * (r - 2), Math.sin(a + 0.14) * (r - 2));
          ctx.closePath();
          ctx.fill();
        }
        const g = ctx.createRadialGradient(-10, -10, 5, 0, 0, r);
        g.addColorStop(0, '#fde047');
        g.addColorStop(0.65, '#f59e0b');
        g.addColorStop(1, '#b45309');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#451a03';
        ctx.lineWidth = 2.5;
        ctx.stroke();
        // Belly
        ctx.fillStyle = '#fef9c3';
        ctx.beginPath();
        ctx.ellipse(0, 12, r * 0.65, r * 0.38, 0, 0, Math.PI * 2);
        ctx.fill();
        // Angry eyes
        for (const ex of [-12, 12]) {
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(ex, -7, 7, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#0f172a';
          ctx.beginPath();
          ctx.arc(ex, -7, 3.2, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (enemyKind === 'barracuda') {
        const wag = Math.sin(t * 7) * 5;
        ctx.fillStyle = '#64748b';
        ctx.beginPath();
        ctx.moveTo(-54, 0);
        ctx.lineTo(-78, -20 + wag);
        ctx.lineTo(-66, 0);
        ctx.lineTo(-78, 20 + wag);
        ctx.closePath();
        ctx.fill();
        const g = ctx.createLinearGradient(-55, -18, 62, 18);
        g.addColorStop(0, '#334155');
        g.addColorStop(0.5, '#cbd5e1');
        g.addColorStop(1, '#f8fafc');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.ellipse(4, 0, 62, 17, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 2.5;
        ctx.stroke();
        // Dark bars
        ctx.fillStyle = 'rgba(15,23,42,0.45)';
        for (let i = -30; i <= 20; i += 14) {
          ctx.fillRect(i, -14, 5, 14);
        }
        // Sharp teeth
        ctx.fillStyle = '#ffffff';
        for (let i = 34; i <= 56; i += 6) {
          ctx.beginPath();
          ctx.moveTo(i, 5);
          ctx.lineTo(i + 3, 12);
          ctx.lineTo(i + 6, 5);
          ctx.fill();
        }
        // Fierce eye
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.arc(38, -4, 5.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(40, -4, 2.5, 0, Math.PI * 2);
        ctx.fill();
      } else if (enemyKind === 'seagull') {
        const flap = Math.sin(t * 6.5) * 14;
        // Wings
        ctx.fillStyle = '#e2e8f0';
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(-12, 0);
        ctx.quadraticCurveTo(-48, -32 + flap, -72, -10 + flap);
        ctx.quadraticCurveTo(-42, 8, -12, 8);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(12, 0);
        ctx.quadraticCurveTo(48, -32 + flap, 72, -10 + flap);
        ctx.quadraticCurveTo(42, 8, 12, 8);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Body
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.ellipse(0, 6, 26, 22, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Beak
        ctx.fillStyle = '#f59e0b';
        ctx.beginPath();
        ctx.moveTo(-8, 12);
        ctx.lineTo(0, 32);
        ctx.lineTo(8, 12);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Eyes
        for (const ex of [-9, 9]) {
          ctx.fillStyle = '#0f172a';
          ctx.beginPath();
          ctx.arc(ex, 0, 3.6, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (enemyKind === 'crab') {
        const snap = Math.sin(t * 6) * 4;
        // Legs
        ctx.strokeStyle = '#991b1b';
        ctx.lineWidth = 4;
        for (const s of [-1, 1]) {
          for (let j = 0; j < 3; j++) {
            ctx.beginPath();
            ctx.moveTo(s * 24, 6 + j * 7);
            ctx.lineTo(s * 48, 14 + j * 10);
            ctx.stroke();
          }
          // Big claws
          ctx.fillStyle = '#ef4444';
          ctx.beginPath();
          ctx.arc(s * 44, -18 + snap * s, 14, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#450a0a';
          ctx.lineWidth = 2;
          ctx.stroke();
        }
        // Shell
        const g = ctx.createRadialGradient(-8, -8, 6, 0, 4, 38);
        g.addColorStop(0, '#fb7185');
        g.addColorStop(0.65, '#dc2626');
        g.addColorStop(1, '#7f1d1d');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.ellipse(0, 6, 36, 24, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#450a0a';
        ctx.lineWidth = 2.5;
        ctx.stroke();
        // Eye stalks
        for (const ex of [-13, 13]) {
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(ex, -20, 7, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#0f172a';
          ctx.beginPath();
          ctx.arc(ex, -20, 3.2, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (enemyKind === 'stingray') {
        const flap = Math.sin(t * 4) * 10;
        // Whip tail
        ctx.strokeStyle = '#312e81';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(0, 22);
        ctx.quadraticCurveTo(Math.sin(t * 5) * 16, 46, 0, 64);
        ctx.stroke();
        // Diamond wings
        const g = ctx.createRadialGradient(0, -4, 8, 0, 0, 66);
        g.addColorStop(0, '#818cf8');
        g.addColorStop(0.55, '#4338ca');
        g.addColorStop(1, '#1e1b4b');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(0, -34);
        ctx.quadraticCurveTo(54, -14 + flap, 68, 8 + flap);
        ctx.quadraticCurveTo(30, 28, 0, 24);
        ctx.quadraticCurveTo(-30, 28, -68, 8 + flap);
        ctx.quadraticCurveTo(-54, -14 + flap, 0, -34);
        ctx.fill();
        ctx.strokeStyle = '#c7d2fe';
        ctx.lineWidth = 2;
        ctx.stroke();
        for (const ex of [-14, 14]) {
          ctx.fillStyle = '#38bdf8';
          ctx.beginPath();
          ctx.arc(ex, -8, 4.5, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (enemyKind === 'angler') {
        // Glowing lantern stalk
        const glowR = 12 + Math.sin(t * 6) * 3;
        ctx.strokeStyle = '#94a3b8';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(12, -26);
        ctx.quadraticCurveTo(40, -54, 48, -22);
        ctx.stroke();
        const lg = ctx.createRadialGradient(48, -20, 2, 48, -20, glowR + 10);
        lg.addColorStop(0, '#fef08a');
        lg.addColorStop(0.5, 'rgba(56,189,248,0.65)');
        lg.addColorStop(1, 'rgba(56,189,248,0)');
        ctx.fillStyle = lg;
        ctx.beginPath();
        ctx.arc(48, -20, glowR + 10, 0, Math.PI * 2);
        ctx.fill();
        // Body
        const g = ctx.createRadialGradient(-8, -8, 6, 0, 4, 42);
        g.addColorStop(0, '#475569');
        g.addColorStop(0.65, '#1e293b');
        g.addColorStop(1, '#020617');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.ellipse(-4, 4, 40, 32, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 2;
        ctx.stroke();
        // Big glowing teeth
        ctx.fillStyle = '#f8fafc';
        for (let i = 4; i <= 30; i += 7) {
          ctx.beginPath();
          ctx.moveTo(i, 12);
          ctx.lineTo(i + 3, 24);
          ctx.lineTo(i + 6, 12);
          ctx.fill();
        }
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.arc(16, -6, 6, 0, Math.PI * 2);
        ctx.fill();
      } else if (enemyKind === 'crazy_dolphin' || enemyKind === 'cyber_dolphin') {
        const isCyber = enemyKind === 'cyber_dolphin';
        const wag = Math.sin(t * 7) * 6;
        // Dorsal fin
        ctx.fillStyle = isCyber ? '#312e81' : '#0369a1';
        ctx.beginPath();
        ctx.moveTo(-8, -18);
        ctx.lineTo(-22, -46);
        ctx.lineTo(14, -20);
        ctx.closePath();
        ctx.fill();
        // Tail fluke
        ctx.beginPath();
        ctx.moveTo(-52, 0);
        ctx.lineTo(-76, -24 + wag);
        ctx.lineTo(-64, 0);
        ctx.lineTo(-76, 22 + wag);
        ctx.closePath();
        ctx.fill();
        // Sleek dolphin body
        const g = ctx.createLinearGradient(-56, -22, 62, 22);
        if (isCyber) {
          g.addColorStop(0, '#1e1b4b');
          g.addColorStop(0.55, '#4338ca');
          g.addColorStop(1, '#22d3ee');
        } else {
          g.addColorStop(0, '#0c4a6e');
          g.addColorStop(0.55, '#0284c7');
          g.addColorStop(1, '#7dd3fc');
        }
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.ellipse(2, 0, 58, 22, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 2.5;
        ctx.stroke();
        // Pointed dolphin snout
        ctx.beginPath();
        ctx.moveTo(46, -8);
        ctx.quadraticCurveTo(72, -3, 74, 5);
        ctx.quadraticCurveTo(64, 13, 44, 11);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        if (isCyber) {
          ctx.fillStyle = '#0f172a';
          ctx.fillRect(22, -13, 24, 12);
          ctx.fillStyle = '#22d3ee';
          ctx.fillRect(25, -10, 18, 6);
        } else {
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(34, -6, 8, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#ef4444';
          ctx.beginPath();
          ctx.arc(37, -6, 3.5, 0, Math.PI * 2);
          ctx.fill();
        }
        // Manic grin
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.moveTo(40, 8);
        ctx.quadraticCurveTo(56, 15, 68, 6);
        ctx.lineTo(40, 6);
        ctx.closePath();
        ctx.fill();
      } else {
        // shark_boss
        const wag = Math.sin(t * 5) * 6;
        // Dorsal fin
        ctx.fillStyle = '#334155';
        ctx.beginPath();
        ctx.moveTo(-8, -20);
        ctx.lineTo(-22, -52);
        ctx.lineTo(14, -22);
        ctx.closePath();
        ctx.fill();
        // Tail
        ctx.beginPath();
        ctx.moveTo(-54, 0);
        ctx.lineTo(-82, -26 + wag);
        ctx.lineTo(-68, 0);
        ctx.lineTo(-82, 22 + wag);
        ctx.closePath();
        ctx.fill();
        // Muscular shark body
        const g = ctx.createLinearGradient(-60, -24, 65, 24);
        g.addColorStop(0, '#1e293b');
        g.addColorStop(0.55, '#64748b');
        g.addColorStop(1, '#e2e8f0');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.ellipse(4, 0, 64, 24, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 2.5;
        ctx.stroke();
        // White belly
        ctx.fillStyle = '#f8fafc';
        ctx.beginPath();
        ctx.ellipse(10, 12, 46, 10, 0, 0, Math.PI * 2);
        ctx.fill();
        // Teeth
        ctx.fillStyle = '#ffffff';
        for (let i = 34; i <= 56; i += 6) {
          ctx.beginPath();
          ctx.moveTo(i, 6);
          ctx.lineTo(i + 3, 14);
          ctx.lineTo(i + 6, 6);
          ctx.fill();
        }
        // Fierce red-amber eye
        ctx.fillStyle = '#fb7185';
        ctx.beginPath();
        ctx.arc(38, -6, 5.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(40, -6, 2.4, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    };

    const drawBoss = (t: number) => {
      const cx = W * 0.5;
      const cy = H * 0.52 + Math.sin(t * 2.4) * 5;
      ctx.save();
      ctx.translate(cx, cy);

      const mainColor =
        bossStyle === 'magma_leviathan'
          ? '#ea580c'
          : bossStyle === 'pirate_kraken'
          ? '#0f766e'
          : bossStyle === 'sea_lion_king'
          ? '#b45309'
          : bossStyle === 'giant_squid'
          ? '#be185d'
          : bossStyle === 'camo_octopus'
          ? '#f97316'
          : '#7e22ce';

      const accentColor =
        bossStyle === 'magma_leviathan'
          ? '#fde047'
          : bossStyle === 'pirate_kraken'
          ? '#5eead4'
          : bossStyle === 'sea_lion_king'
          ? '#fde68a'
          : bossStyle === 'giant_squid'
          ? '#f9a8d4'
          : bossStyle === 'camo_octopus'
          ? '#38bdf8'
          : '#e879f9';

      // Aura ring
      const aura = ctx.createRadialGradient(0, 0, 18, 0, 0, 76);
      aura.addColorStop(0, `${accentColor}55`);
      aura.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(0, 0, 76, 0, Math.PI * 2);
      ctx.fill();

      if (bossStyle === 'sea_lion_king') {
        // Flippers
        ctx.fillStyle = '#78350f';
        for (const s of [-1, 1]) {
          ctx.beginPath();
          ctx.ellipse(s * 42, 22, 24, 11, s * 0.4, 0, Math.PI * 2);
          ctx.fill();
        }
        // Royal body
        const g = ctx.createRadialGradient(-10, -14, 8, 0, 6, 48);
        g.addColorStop(0, '#d97706');
        g.addColorStop(0.65, '#92400e');
        g.addColorStop(1, '#451a03');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.ellipse(0, 6, 40, 38, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#fde68a';
        ctx.lineWidth = 2.4;
        ctx.stroke();
        // Snout & mustache
        ctx.fillStyle = '#fde68a';
        ctx.beginPath();
        ctx.ellipse(0, 12, 20, 13, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(0, 6, 6, 0, Math.PI * 2);
        ctx.fill();
        // Golden crown
        ctx.fillStyle = '#facc15';
        ctx.beginPath();
        ctx.moveTo(-20, -28);
        ctx.lineTo(-24, -48);
        ctx.lineTo(-8, -36);
        ctx.lineTo(0, -52);
        ctx.lineTo(8, -36);
        ctx.lineTo(24, -48);
        ctx.lineTo(20, -28);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#854d0e';
        ctx.lineWidth = 2;
        ctx.stroke();
      } else if (bossStyle === 'dolphin_warlord') {
        const wag = Math.sin(t * 5.5) * 6;
        // Swept cyber fins
        ctx.fillStyle = '#0284c7';
        for (const s of [-1, 1]) {
          ctx.beginPath();
          ctx.moveTo(s * 24, 4);
          ctx.quadraticCurveTo(s * 68, -14 + wag, s * 62, 24);
          ctx.quadraticCurveTo(s * 34, 24, s * 20, 16);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = '#22d3ee';
          ctx.lineWidth = 2;
          ctx.stroke();
        }
        // Armored Warlord hull
        const g = ctx.createRadialGradient(-10, -14, 8, 0, 0, 50);
        g.addColorStop(0, '#38bdf8');
        g.addColorStop(0.6, '#1d4ed8');
        g.addColorStop(1, '#0f172a');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.ellipse(0, 4, 42, 38, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#67e8f9';
        ctx.lineWidth = 2.4;
        ctx.stroke();
        // Golden Conqueror Crown
        ctx.fillStyle = '#facc15';
        ctx.beginPath();
        ctx.moveTo(-22, -26);
        ctx.lineTo(-28, -48);
        ctx.lineTo(-10, -35);
        ctx.lineTo(0, -52);
        ctx.lineTo(10, -35);
        ctx.lineTo(28, -48);
        ctx.lineTo(22, -26);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#854d0e';
        ctx.lineWidth = 2;
        ctx.stroke();
        // Cyber Visor
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(-28, -12, 56, 16);
        ctx.strokeStyle = '#22d3ee';
        ctx.strokeRect(-28, -12, 56, 16);
      } else {
        // Sweeping tentacles
        const armCount = bossStyle === 'camo_octopus' ? 7 : 8;
        ctx.strokeStyle = mainColor;
        ctx.lineWidth = 9;
        ctx.lineCap = 'round';
        for (let i = 0; i < armCount; i++) {
          const frac = (i / (armCount - 1)) * 2 - 1;
          const wave = Math.sin(t * 4.2 + i * 0.9) * 10;
          ctx.beginPath();
          ctx.moveTo(frac * 26, 16);
          ctx.quadraticCurveTo(frac * 58 + wave, 34, frac * 68 - wave * 0.6, 56);
          ctx.stroke();
        }

        // Mantle / Head
        const g = ctx.createRadialGradient(-12, -16, 8, 0, -4, 48);
        g.addColorStop(0, accentColor);
        g.addColorStop(0.55, mainColor);
        g.addColorStop(1, '#0f172a');
        ctx.fillStyle = g;
        ctx.beginPath();
        if (bossStyle === 'giant_squid') {
          ctx.moveTo(0, -56);
          ctx.quadraticCurveTo(42, -20, 34, 20);
          ctx.quadraticCurveTo(0, 30, -34, 20);
          ctx.quadraticCurveTo(-42, -20, 0, -56);
        } else {
          ctx.ellipse(0, -4, 42, 36, 0, 0, Math.PI * 2);
        }
        ctx.fill();
        ctx.strokeStyle = accentColor;
        ctx.lineWidth = 2.4;
        ctx.stroke();

        // Pirate hat for Pirate Kraken
        if (bossStyle === 'pirate_kraken') {
          ctx.fillStyle = '#0f172a';
          ctx.beginPath();
          ctx.moveTo(-42, -26);
          ctx.quadraticCurveTo(0, -64, 42, -26);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = '#facc15';
          ctx.lineWidth = 2.2;
          ctx.stroke();
        }
      }

      // Glowing boss eyes
      for (const ex of [-14, 14]) {
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.arc(ex, -4, 7.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(ex + (ex > 0 ? 1 : -1), -4, 3.6, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    };

    const render = (now: number) => {
      const t = (now - startTime) / 1000;
      ctx.clearRect(0, 0, W, H);
      drawBackdrop(t);
      if (kind === 'boss') {
        drawBoss(t);
      } else {
        drawEnemy(t);
      }

      if (locked) {
        ctx.fillStyle = 'rgba(2, 12, 27, 0.72)';
        ctx.fillRect(0, 0, W, H);
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [kind, enemyKind, bossStyle, locked]);

  return (
    <canvas
      ref={canvasRef}
      className={`block h-full w-full ${locked ? 'grayscale brightness-50' : ''} ${className}`}
    />
  );
}
