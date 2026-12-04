import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Compass,
  DoorOpen,
  Fish,
  Gem,
  Gift,
  Hammer,
  PhoneCall,
  Play,
  Puzzle,
  ShoppingBag,
  Sparkles,
  Target,
  X,
  Zap,
} from 'lucide-react';
import { getTranslations } from '../game/i18n';
import { drawCustomizedPlayerFish } from '../game/renderer';
import { soundEngine } from '../game/sound';
import { FishAppearance, Language } from '../game/types';
import { MiniFishAvatar } from './FishPreviewCanvas';

const INTRO_TUTORIAL_STORAGE_KEY = 'coral_bastion_intro_tutorial_v1';

export function hasSeenIntroTutorial(): boolean {
  try {
    return window.localStorage.getItem(INTRO_TUTORIAL_STORAGE_KEY) === 'done';
  } catch {
    return true;
  }
}

export function markIntroTutorialSeen(): void {
  try {
    window.localStorage.setItem(INTRO_TUTORIAL_STORAGE_KEY, 'done');
  } catch {
    // Ignore storage errors
  }
}

interface TakenIntroTutorialModalProps {
  fishAppearance: FishAppearance;
  language: Language;
  onStartStage1: () => void;
  onStartFreeRoam: () => void;
  onFinishToMenu: () => void;
}

type ActMode = 'intro' | 'tutorial';

interface MiniTarget {
  id: number;
  x: number;
  y: number;
  baseX: number;
  baseY: number;
  phase: number;
  color: string;
  alive: boolean;
  popTime: number;
}

interface MiniBolt {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
}

interface MiniPop {
  x: number;
  y: number;
  label: string;
  color: string;
  life: number;
}

const TURBO_DOLPHIN_LOOK: FishAppearance = {
  species: 'dolphin',
  bodyColor: 'aqua',
  pattern: 'stripes',
  outfit: 'cape',
  hat: 'shades',
};

const WIFE_FISH_LOOK: FishAppearance = {
  species: 'guardian',
  bodyColor: 'sakura',
  pattern: 'spots',
  outfit: 'none',
  hat: 'crown',
};

const HERO_SHADES_LOOK = (base: FishAppearance): FishAppearance => ({
  ...base,
  hat: 'shades',
});

function drawComicOctopus(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  t: number,
  sweating = false
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Wiggling cartoon tentacles
  for (let i = -3; i <= 3; i++) {
    const wave = Math.sin(t * 5.2 + i * 0.9) * 9;
    ctx.beginPath();
    ctx.moveTo(i * 9, 10);
    ctx.quadraticCurveTo(i * 14 + wave, 28, i * 16 - wave * 0.6, 44);
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 11;
    ctx.lineCap = 'round';
    ctx.stroke();

    ctx.strokeStyle = '#9333ea';
    ctx.lineWidth = 6.5;
    ctx.stroke();
  }

  // Big bulbous comic head
  ctx.beginPath();
  ctx.ellipse(0, -4, 30, 26, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#a855f7';
  ctx.fill();
  ctx.lineWidth = 3.5;
  ctx.strokeStyle = '#020617';
  ctx.stroke();

  // Glossy comic highlight
  ctx.fillStyle = 'rgba(255,255,255,0.28)';
  ctx.beginPath();
  ctx.ellipse(-10, -14, 10, 5, -0.4, 0, Math.PI * 2);
  ctx.fill();

  // Goofy pirate hat
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.moveTo(-26, -22);
  ctx.quadraticCurveTo(0, -48, 26, -22);
  ctx.closePath();
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#020617';
  ctx.stroke();

  // Gold band & skull dot
  ctx.fillStyle = '#facc15';
  ctx.fillRect(-16, -26, 32, 5);
  ctx.beginPath();
  ctx.arc(0, -33, 5, 0, Math.PI * 2);
  ctx.fillStyle = '#fffbeb';
  ctx.fill();
  ctx.lineWidth = 1.8;
  ctx.stroke();

  // Expressive eyes
  const eyeY = -2;
  for (const side of [-1, 1]) {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(side * 11, eyeY, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 2.4;
    ctx.strokeStyle = '#020617';
    ctx.stroke();

    ctx.fillStyle = '#020617';
    ctx.beginPath();
    ctx.arc(side * 11 + (sweating ? 0 : 2), eyeY + (sweating ? 1 : 0), 3.6, 0, Math.PI * 2);
    ctx.fill();

    // Eyebrows
    ctx.beginPath();
    if (sweating) {
      ctx.moveTo(side * 4, eyeY - 9);
      ctx.lineTo(side * 18, eyeY - 12);
    } else {
      ctx.moveTo(side * 4, eyeY - 11);
      ctx.lineTo(side * 18, eyeY - 7);
    }
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#020617';
    ctx.stroke();
  }

  // Mouth (evil grin vs nervous O)
  ctx.beginPath();
  if (sweating) {
    ctx.ellipse(0, 12, 6, 4.5, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#0f172a';
    ctx.fill();
    ctx.stroke();

    // Nervous cartoon sweat drop
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.moveTo(26, -18);
    ctx.quadraticCurveTo(32, -8, 26, -4);
    ctx.quadraticCurveTo(20, -8, 26, -18);
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#020617';
    ctx.stroke();
  } else {
    ctx.arc(0, 9, 10, 0.1, Math.PI - 0.1);
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#020617';
    ctx.stroke();
  }

  ctx.restore();
}

function drawConchPhone(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  t: number,
  ringing: boolean
) {
  ctx.save();
  ctx.translate(x, y);
  const wobble = ringing ? Math.sin(t * 28) * 0.22 : 0;
  ctx.rotate(wobble);
  ctx.scale(scale, scale);

  // Pink spiral conch shell handset
  ctx.fillStyle = '#fb7185';
  ctx.beginPath();
  ctx.ellipse(0, 0, 18, 12, -0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#020617';
  ctx.stroke();

  // Inner spiral & cream mouth
  ctx.fillStyle = '#fef08a';
  ctx.beginPath();
  ctx.ellipse(4, 2, 9, 6, -0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.stroke();

  // Sound wave arcs when ringing
  if (ringing) {
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 2.6;
    for (let i = 1; i <= 2; i++) {
      const pulse = ((t * 3 + i * 0.4) % 1) * 8;
      ctx.beginPath();
      ctx.arc(0, -4, 16 + i * 7 + pulse, -Math.PI * 0.85, -Math.PI * 0.15);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawGoofyJelly(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  color: string,
  t: number
) {
  ctx.save();
  ctx.translate(x, y);

  // Tentacles
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 6, 8);
    ctx.quadraticCurveTo(
      i * 7 + Math.sin(t * 6 + i) * 5,
      19,
      i * 6 - Math.cos(t * 6 + i) * 4,
      27
    );
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.stroke();
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.6;
    ctx.stroke();
  }

  // Dome
  ctx.beginPath();
  ctx.arc(0, 4, 20, Math.PI, 0);
  ctx.quadraticCurveTo(20, 12, 0, 12);
  ctx.quadraticCurveTo(-20, 12, -20, 4);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#020617';
  ctx.stroke();

  // Googly cartoon eyes
  for (const side of [-1, 1]) {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(side * 7, -1, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#020617';
    ctx.beginPath();
    ctx.arc(side * 7 + Math.sin(t * 3) * 1.5, -1, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Silly smile
  ctx.beginPath();
  ctx.arc(0, 5, 4.5, 0.1, Math.PI - 0.1);
  ctx.lineWidth = 2.2;
  ctx.strokeStyle = '#020617';
  ctx.stroke();

  ctx.restore();
}

function drawComicStarburst(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  fill: string,
  text: string
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.beginPath();
  const spikes = 10;
  for (let i = 0; i < spikes * 2; i++) {
    const r = i % 2 === 0 ? radius : radius * 0.56;
    const a = (i / (spikes * 2)) * Math.PI * 2 - Math.PI / 2;
    if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#020617';
  ctx.stroke();

  ctx.font = '900 13px Outfit, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#020617';
  ctx.fillText(text, 0, 1);
  ctx.restore();
}

function drawSunnyComicWater(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  theme: 'sunny' | 'dramatic' | 'turbo' | 'party'
) {
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  if (theme === 'dramatic') {
    grad.addColorStop(0, '#f59e0b');
    grad.addColorStop(0.5, '#ea580c');
    grad.addColorStop(1, '#7c2d12');
  } else if (theme === 'turbo') {
    grad.addColorStop(0, '#0284c7');
    grad.addColorStop(0.55, '#0369a1');
    grad.addColorStop(1, '#0c4a6e');
  } else if (theme === 'party') {
    grad.addColorStop(0, '#38bdf8');
    grad.addColorStop(0.55, '#0ea5e9');
    grad.addColorStop(1, '#0284c7');
  } else {
    grad.addColorStop(0, '#38bdf8');
    grad.addColorStop(0.6, '#0284c7');
    grad.addColorStop(1, '#075985');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Rotating joyful comic sunburst rays
  ctx.save();
  ctx.translate(w * 0.5, h * 0.45);
  ctx.fillStyle =
    theme === 'dramatic'
      ? 'rgba(254, 240, 138, 0.25)'
      : 'rgba(255, 255, 255, 0.14)';
  const rays = 14;
  for (let i = 0; i < rays; i++) {
    const a0 = (i / rays) * Math.PI * 2 + t * (theme === 'dramatic' ? 0.55 : 0.18);
    const a1 = a0 + Math.PI / 22;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a0) * w * 1.1, Math.sin(a0) * w * 1.1);
    ctx.lineTo(Math.cos(a1) * w * 1.1, Math.sin(a1) * w * 1.1);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // Crisp Ben-Day comic dots
  ctx.fillStyle = 'rgba(2, 6, 23, 0.12)';
  for (let dx = 8; dx < w; dx += 14) {
    for (let dy = 8; dy < h; dy += 14) {
      ctx.beginPath();
      ctx.arc(dx, dy, 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Rising joyful comic bubbles
  for (let i = 0; i < 14; i++) {
    const bx = ((i * 53 + Math.sin(t * 1.6 + i) * 14) % (w - 20)) + 10;
    const by = h - (((t * (26 + (i % 4) * 10) + i * 31) % (h + 24)) - 12);
    const r = 3 + (i % 4) * 1.4;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(bx, by, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
}

export function TakenIntroTutorialModal({
  fishAppearance,
  language,
  onStartStage1,
  onStartFreeRoam,
  onFinishToMenu,
}: TakenIntroTutorialModalProps) {
  const t = getTranslations(language);
  const intro = t.introTutorial;

  const [act, setAct] = useState<ActMode>('intro');
  const [sceneIdx, setSceneIdx] = useState(0); // 0..3 for Taken intro
  const [tutIdx, setTutIdx] = useState(0); // 0..4 for Turbo Dolphin tutorial

  // Interactive mini-training states
  const [shootHits, setShootHits] = useState(0);
  const [turboHolding, setTurboHolding] = useState(false);
  const [turboTested, setTurboTested] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fishRef = useRef(fishAppearance);
  fishRef.current = fishAppearance;
  const actRef = useRef(act);
  actRef.current = act;
  const sceneIdxRef = useRef(sceneIdx);
  sceneIdxRef.current = sceneIdx;
  const tutIdxRef = useRef(tutIdx);
  tutIdxRef.current = tutIdx;
  const turboHoldingRef = useRef(turboHolding);
  turboHoldingRef.current = turboHolding;
  const turboHoldDurationRef = useRef(0);
  const turboTestedRef = useRef(turboTested);
  turboTestedRef.current = turboTested;

  // Mini shooting range refs
  const aimPosRef = useRef({ x: 260, y: 72 });
  const targetsRef = useRef<MiniTarget[]>([]);
  const boltsRef = useRef<MiniBolt[]>([]);
  const popsRef = useRef<MiniPop[]>([]);

  const resetMiniShootingRange = useCallback(() => {
    targetsRef.current = [
      { id: 1, x: 115, y: 58, baseX: 115, baseY: 58, phase: 0, color: '#fb7185', alive: true, popTime: 0 },
      { id: 2, x: 260, y: 52, baseX: 260, baseY: 52, phase: 2.1, color: '#facc15', alive: true, popTime: 0 },
      { id: 3, x: 405, y: 60, baseX: 405, baseY: 60, phase: 4.2, color: '#c084fc', alive: true, popTime: 0 },
    ];
    boltsRef.current = [];
    popsRef.current = [];
    setShootHits(0);
  }, []);

  // Trigger playful comic SFX when stepping between panels
  useEffect(() => {
    if (act === 'intro') {
      if (sceneIdx === 1) {
        soundEngine.playPhoneRing();
      } else if (sceneIdx === 2) {
        soundEngine.playComicBam();
      } else if (sceneIdx === 3) {
        soundEngine.playDolphinCheer();
      }
    } else if (act === 'tutorial') {
      if (tutIdx === 0) {
        resetMiniShootingRange();
      } else if (tutIdx === 1) {
        turboHoldDurationRef.current = 0;
        setTurboHolding(false);
      } else if (tutIdx === 3) {
        soundEngine.playComicBam();
      } else if (tutIdx === 4) {
        soundEngine.playDolphinCheer();
      }
    }
  }, [act, sceneIdx, tutIdx, resetMiniShootingRange]);

  const handleCloseToMenu = useCallback(() => {
    soundEngine.playUiClick();
    markIntroTutorialSeen();
    onFinishToMenu();
  }, [onFinishToMenu]);

  const handleLaunchStage1 = useCallback(() => {
    soundEngine.playDolphinCheer();
    markIntroTutorialSeen();
    onStartStage1();
  }, [onStartStage1]);

  const handleLaunchFreeRoam = useCallback(() => {
    soundEngine.playDolphinCheer();
    markIntroTutorialSeen();
    onStartFreeRoam();
  }, [onStartFreeRoam]);

  const handleNext = useCallback(() => {
    soundEngine.playUiClick();
    if (act === 'intro') {
      if (sceneIdx < intro.takenScenes.length - 1) {
        setSceneIdx((prev) => prev + 1);
      } else {
        setAct('tutorial');
        setTutIdx(0);
        soundEngine.playDolphinCheer();
      }
    } else {
      if (tutIdx < intro.tutorialSteps.length - 1) {
        setTutIdx((prev) => prev + 1);
      } else {
        handleCloseToMenu();
      }
    }
  }, [act, sceneIdx, tutIdx, intro.takenScenes.length, intro.tutorialSteps.length, handleCloseToMenu]);

  const handlePrev = useCallback(() => {
    soundEngine.playUiClick();
    if (act === 'intro') {
      if (sceneIdx > 0) setSceneIdx((prev) => prev - 1);
    } else {
      if (tutIdx > 0) {
        setTutIdx((prev) => prev - 1);
      } else {
        setAct('intro');
        setSceneIdx(intro.takenScenes.length - 1);
      }
    }
  }, [act, sceneIdx, tutIdx, intro.takenScenes.length]);

  // Keyboard support (Space for Turbo on Step 2, Escape to skip, Arrows to flip)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        handleCloseToMenu();
        return;
      }
      if (act === 'tutorial' && tutIdx === 1 && e.key === ' ') {
        e.preventDefault();
        if (!turboHoldingRef.current) {
          soundEngine.playChaseDash();
        }
        setTurboHolding(true);
        return;
      }
      if (e.key === 'ArrowRight' || e.key === 'Enter') {
        e.preventDefault();
        handleNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handlePrev();
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === ' ') {
        setTurboHolding(false);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [act, tutIdx, handleCloseToMenu, handleNext, handlePrev]);

  // Interactive shooting range pointer handler
  const fireMiniShot = useCallback(
    (clientX: number, clientY: number) => {
      if (actRef.current !== 'tutorial' || tutIdxRef.current !== 0) return;
      const canvas = canvasRef.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const x = ((clientX - rect.left) / rect.width) * 520;
      const y = ((clientY - rect.top) / rect.height) * 210;
      aimPosRef.current = { x, y };

      const originX = 260;
      const originY = 172;
      const dx = x - originX;
      const dy = y - originY;
      const dist = Math.hypot(dx, dy) || 1;
      const speed = 480;

      boltsRef.current.push({
        x: originX,
        y: originY - 8,
        vx: (dx / dist) * speed,
        vy: (dy / dist) * speed,
        life: 1.2,
      });
      soundEngine.playShoot();
    },
    []
  );

  const handleCanvasPointerMove = useCallback(
    (e: React.PointerEvent<HTMLCanvasElement>) => {
      if (actRef.current !== 'tutorial' || tutIdxRef.current !== 0) return;
      const canvas = canvasRef.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      aimPosRef.current = {
        x: ((e.clientX - rect.left) / rect.width) * 520,
        y: ((e.clientY - rect.top) / rect.height) * 210,
      };
    },
    []
  );

  const handleCanvasPointerDown = useCallback(
    (e: React.PointerEvent<HTMLCanvasElement>) => {
      fireMiniShot(e.clientX, e.clientY);
    },
    [fireMiniShot]
  );

  // 60 FPS Live Animated Comic Theater Canvas Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 520;
    const H = 210;
    let rafId = 0;
    let lastTime = performance.now();
    const startTime = lastTime;

    const render = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const t = (now - startTime) / 1000;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (
        canvas.width !== Math.round(W * dpr) ||
        canvas.height !== Math.round(H * dpr)
      ) {
        canvas.width = Math.round(W * dpr);
        canvas.height = Math.round(H * dpr);
      }

      ctx.save();
      ctx.scale(dpr, dpr);

      const curAct = actRef.current;
      const curScene = sceneIdxRef.current;
      const curTut = tutIdxRef.current;
      const playerLook = fishRef.current;

      if (curAct === 'intro') {
        if (curScene === 0) {
          // SCENE 1: SUNNY REEF + GOOFY KIDNAPPING + CONCH PHONE DROP
          drawSunnyComicWater(ctx, W, H, t, 'sunny');

          // Sandy bright coral floor
          ctx.fillStyle = '#fde68a';
          ctx.beginPath();
          ctx.moveTo(0, H - 28);
          ctx.quadraticCurveTo(W * 0.5, H - 44, W, H - 26);
          ctx.lineTo(W, H);
          ctx.lineTo(0, H);
          ctx.closePath();
          ctx.fill();
          ctx.lineWidth = 3;
          ctx.strokeStyle = '#020617';
          ctx.stroke();

          // Hero fish shocked on the left
          ctx.save();
          ctx.translate(116, 134 + Math.sin(t * 4) * 4);
          ctx.scale(1.18, 1.18);
          drawCustomizedPlayerFish(ctx, 0, 0, -0.18, t * 11, 0, 0, playerLook, t);
          ctx.restore();

          // Octopus swooping up with Fish Wife inside a comic bubble cage!
          const liftY = 74 + Math.sin(t * 2.5) * 14;
          drawComicOctopus(ctx, 376, liftY - 10, 0.92, t, false);

          // Bubble cage with Wife Fish
          ctx.save();
          ctx.translate(312, liftY + 22);
          ctx.fillStyle = 'rgba(224, 242, 254, 0.36)';
          ctx.strokeStyle = '#020617';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(0, 0, 32, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.scale(0.75, 0.75);
          drawCustomizedPlayerFish(ctx, 0, 0, Math.PI + 0.15, t * 14, 0, 0, WIFE_FISH_LOOK, t);
          ctx.restore();

          // Dropped conch-shell phone bouncing on sand
          drawConchPhone(ctx, 214, 168 + Math.abs(Math.sin(t * 6)) * -6, 1.05, t, true);
          drawComicStarburst(ctx, 240, 48, 34, '#fde047', 'ŁUP!!');
        } else if (curScene === 1) {
          // SCENE 2: SPLIT-SCREEN CONCH PHONE CALL!
          // Left half (Villain Purple)
          ctx.fillStyle = '#581c87';
          ctx.fillRect(0, 0, W / 2, H);
          // Right half (Hero Sunny Cyan)
          ctx.fillStyle = '#0284c7';
          ctx.fillRect(W / 2, 0, W / 2, H);

          // Comic halftone over both halves
          ctx.fillStyle = 'rgba(2, 6, 23, 0.16)';
          for (let dx = 8; dx < W; dx += 12) {
            for (let dy = 8; dy < H; dy += 12) {
              ctx.beginPath();
              ctx.arc(dx, dy, 1.4, 0, Math.PI * 2);
              ctx.fill();
            }
          }

          // Villain octopus with conch phone on left
          drawComicOctopus(ctx, 118, 114 + Math.sin(t * 4) * 5, 1.1, t, false);
          drawConchPhone(ctx, 184, 108, 1.05, t, true);

          // Hero fish putting on shades with conch phone on right
          ctx.save();
          ctx.translate(392, 118 + Math.sin(t * 3.2) * 4);
          ctx.scale(1.45, 1.45);
          drawCustomizedPlayerFish(
            ctx,
            0,
            0,
            Math.PI - 0.08,
            t * 10,
            0,
            0,
            HERO_SHADES_LOOK(playerLook),
            t
          );
          ctx.restore();
          drawConchPhone(ctx, 326, 116, 1.05, t, true);

          // Jagged yellow comic lightning divider down the middle!
          ctx.beginPath();
          ctx.moveTo(W / 2 + 8, 0);
          ctx.lineTo(W / 2 - 12, H * 0.35);
          ctx.lineTo(W / 2 + 12, H * 0.65);
          ctx.lineTo(W / 2 - 8, H);
          ctx.lineWidth = 10;
          ctx.strokeStyle = '#020617';
          ctx.stroke();
          ctx.lineWidth = 5;
          ctx.strokeStyle = '#fde047';
          ctx.stroke();

          drawComicStarburst(ctx, W / 2, 36, 30, '#fde047', 'BZZZT!');
        } else if (curScene === 2) {
          // SCENE 3: ICONIC "TAKEN" SPEECH CLOSE-UP!
          drawSunnyComicWater(ctx, W, H, t, 'dramatic');

          // Dramatic radial action ink lines
          ctx.save();
          ctx.translate(W * 0.56, H * 0.55);
          ctx.strokeStyle = 'rgba(2, 6, 23, 0.32)';
          ctx.lineWidth = 2.5;
          for (let i = 0; i < 24; i++) {
            const a = (i / 24) * Math.PI * 2 + t * 0.3;
            ctx.beginPath();
            ctx.moveTo(Math.cos(a) * 68, Math.sin(a) * 68);
            ctx.lineTo(Math.cos(a) * 320, Math.sin(a) * 320);
            ctx.stroke();
          }
          ctx.restore();

          // Hero fish huge comic close-up with sunglasses & conch phone
          ctx.save();
          ctx.translate(310, 122 + Math.sin(t * 5) * 2.5);
          ctx.scale(2.15, 2.15);
          drawCustomizedPlayerFish(
            ctx,
            0,
            0,
            -0.06,
            t * 14,
            0,
            0,
            HERO_SHADES_LOOK(playerLook),
            t
          );
          ctx.restore();
          drawConchPhone(ctx, 386, 134, 1.2, t, false);

          // Comic inset box in top-left showing sweating Octopus!
          ctx.save();
          ctx.fillStyle = '#3b0764';
          ctx.strokeStyle = '#020617';
          ctx.lineWidth = 4;
          ctx.fillRect(16, 14, 124, 102);
          ctx.strokeRect(16, 14, 124, 102);
          drawComicOctopus(ctx, 78, 72, 0.72, t, true);
          ctx.restore();

          drawComicStarburst(ctx, 456, 46, 34, '#fde047', 'BAM!!');
        } else {
          // SCENE 4: ENTER TURBO DOLPHIN!
          drawSunnyComicWater(ctx, W, H, t, 'party');

          // Rainbow speed trail behind Turbo Dolphin
          const trailColors = ['#fde047', '#38bdf8', '#fb7185', '#4ade80'];
          const dX = 290 + Math.sin(t * 2.4) * 28;
          const dY = 104 + Math.cos(t * 3.4) * 14;
          trailColors.forEach((col, idx) => {
            ctx.beginPath();
            ctx.moveTo(30, dY - 14 + idx * 9);
            ctx.quadraticCurveTo(dX * 0.5, dY - 24 + idx * 9 + Math.sin(t * 6 + idx) * 8, dX - 35, dY - 12 + idx * 8);
            ctx.strokeStyle = col;
            ctx.lineWidth = 6;
            ctx.lineCap = 'round';
            ctx.stroke();
          });

          // Cheerful Turbo Dolphin soaring into frame
          ctx.save();
          ctx.translate(dX, dY);
          ctx.scale(1.95, 1.95);
          drawCustomizedPlayerFish(
            ctx,
            0,
            0,
            -0.1 + Math.sin(t * 3) * 0.08,
            t * 13,
            0,
            0,
            TURBO_DOLPHIN_LOOK,
            t
          );
          ctx.restore();

          drawComicStarburst(ctx, 444, 52, 36, '#fde047', 'TURBO!');
          drawComicStarburst(ctx, 88, 162, 28, '#4ade80', 'SIEMA!');
        }
      } else {
        // ACT 2: TURBO DOLPHIN MINI-TUTORIAL!
        if (curTut === 0) {
          // STEP 1: INTERACTIVE MINI SHOOTING RANGE
          drawSunnyComicWater(ctx, W, H, t, 'sunny');

          // Update & draw bolts
          const bolts = boltsRef.current;
          const targets = targetsRef.current;
          const pops = popsRef.current;

          for (let i = bolts.length - 1; i >= 0; i--) {
            const b = bolts[i];
            b.x += b.vx * dt;
            b.y += b.vy * dt;
            b.life -= dt;

            // Check collisions with goofy jellyfish
            let hit = false;
            for (const tg of targets) {
              if (!tg.alive) continue;
              if (Math.hypot(b.x - tg.x, b.y - tg.y) < 28) {
                tg.alive = false;
                tg.popTime = t;
                hit = true;
                soundEngine.playEnemyDefeat(false);
                pops.push({
                  x: tg.x,
                  y: tg.y,
                  label: ['PLUM!', 'BAM!', 'SUPER!'][tg.id - 1] ?? 'POW!',
                  color: '#fde047',
                  life: 0.9,
                });
                const aliveLeft = targets.filter((item) => item.alive).length;
                const totalHits = targets.length - aliveLeft;
                setShootHits(totalHits);
                if (aliveLeft === 0) {
                  soundEngine.playDolphinCheer();
                }
                break;
              }
            }

            if (hit || b.life <= 0 || b.x < -20 || b.x > W + 20 || b.y < -20) {
              bolts.splice(i, 1);
            }
          }

          // Draw goofy jellyfish targets
          for (const tg of targets) {
            if (!tg.alive) continue;
            tg.x = tg.baseX + Math.sin(t * 2.4 + tg.phase) * 28;
            tg.y = tg.baseY + Math.cos(t * 3.1 + tg.phase) * 10;
            drawGoofyJelly(ctx, tg.x, tg.y, tg.color, t);
          }

          // Draw comic bolts
          for (const b of bolts) {
            ctx.save();
            ctx.translate(b.x, b.y);
            ctx.rotate(Math.atan2(b.vy, b.vx));
            ctx.fillStyle = '#fde047';
            ctx.strokeStyle = '#020617';
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.ellipse(0, 0, 10, 5, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            ctx.restore();
          }

          // Draw pop starbursts
          for (let i = pops.length - 1; i >= 0; i--) {
            const p = pops[i];
            p.life -= dt;
            p.y -= 18 * dt;
            if (p.life <= 0) {
              pops.splice(i, 1);
              continue;
            }
            ctx.save();
            ctx.globalAlpha = Math.min(1, p.life * 2);
            drawComicStarburst(ctx, p.x, p.y, 26, p.color, p.label);
            ctx.restore();
          }

          // Cheerful Turbo Dolphin coaching from left corner
          ctx.save();
          ctx.translate(78, 162 + Math.sin(t * 4) * 5);
          ctx.scale(1.02, 1.02);
          drawCustomizedPlayerFish(ctx, 0, 0, -0.22, t * 12, 0, 0, TURBO_DOLPHIN_LOOK, t);
          ctx.restore();

          // Player hero fish at bottom-center aiming toward pointer
          const aimAngle = Math.atan2(aimPosRef.current.y - 172, aimPosRef.current.x - 260);
          ctx.save();
          ctx.translate(260, 172);
          ctx.scale(1.15, 1.15);
          drawCustomizedPlayerFish(ctx, 0, 0, aimAngle, t * 10, 0, 0, playerLook, t);
          ctx.restore();

          // Crisp comic target reticle
          ctx.save();
          ctx.translate(aimPosRef.current.x, aimPosRef.current.y);
          ctx.strokeStyle = '#fde047';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(0, 0, 12, 0, Math.PI * 2);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(-16, 0);
          ctx.lineTo(-7, 0);
          ctx.moveTo(7, 0);
          ctx.lineTo(16, 0);
          ctx.moveTo(0, -16);
          ctx.lineTo(0, -7);
          ctx.moveTo(0, 7);
          ctx.lineTo(0, 16);
          ctx.stroke();
          ctx.restore();
        } else if (curTut === 1) {
          // STEP 2: INTERACTIVE TURBO CHASE TEST
          const isTurbo = turboHoldingRef.current;
          if (isTurbo) {
            turboHoldDurationRef.current += dt;
            if (turboHoldDurationRef.current >= 0.7 && !turboTestedRef.current) {
              turboTestedRef.current = true;
              setTurboTested(true);
              soundEngine.playDolphinCheer();
            }
          }

          drawSunnyComicWater(ctx, W, H, t, isTurbo ? 'dramatic' : 'turbo');

          // High-speed comic streak lines
          const streakSpeed = isTurbo ? 680 : 210;
          ctx.strokeStyle = isTurbo
            ? 'rgba(254, 240, 138, 0.85)'
            : 'rgba(224, 242, 254, 0.45)';
          ctx.lineWidth = isTurbo ? 3.5 : 2;
          for (let i = 0; i < 16; i++) {
            const sx = W - (((t * streakSpeed + i * 73) % (W + 120)) - 60);
            const sy = 16 + ((i * 39) % (H - 32));
            const len = isTurbo ? 72 : 28;
            ctx.beginPath();
            ctx.moveTo(sx, sy);
            ctx.lineTo(sx + len, sy);
            ctx.stroke();
          }

          // Zipping comic sea mines & golden rings
          for (let i = 0; i < 3; i++) {
            const mx = W - (((t * (isTurbo ? 460 : 180) + i * 210) % (W + 140)) - 70);
            const my = i === 1 ? 156 : 52 + i * 16;

            // Sea mine
            ctx.save();
            ctx.translate(mx, my);
            ctx.fillStyle = '#334155';
            ctx.strokeStyle = '#020617';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(0, 0, 14, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = '#fb7185';
            ctx.beginPath();
            ctx.arc(0, 0, 5, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }

          // Golden Turbo Ring passing in center lane
          const rx = W - (((t * (isTurbo ? 440 : 190)) % (W + 120)) - 60);
          ctx.save();
          ctx.translate(rx, 108);
          ctx.strokeStyle = '#020617';
          ctx.lineWidth = 9;
          ctx.beginPath();
          ctx.ellipse(0, 0, 11, 28, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.strokeStyle = '#facc15';
          ctx.lineWidth = 5;
          ctx.stroke();
          ctx.restore();

          // Blazing turbo exhaust flame behind Turbo Dolphin & Hero Fish!
          const fishX = isTurbo ? 235 : 168;
          if (isTurbo) {
            ctx.save();
            ctx.fillStyle = '#fb923c';
            ctx.strokeStyle = '#020617';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(fishX - 28, 92);
            ctx.lineTo(fishX - 115 - Math.sin(t * 36) * 20, 108);
            ctx.lineTo(fishX - 28, 124);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = '#fef08a';
            ctx.beginPath();
            ctx.moveTo(fishX - 30, 99);
            ctx.lineTo(fishX - 85 - Math.cos(t * 42) * 14, 108);
            ctx.lineTo(fishX - 30, 117);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
          }

          ctx.save();
          ctx.translate(fishX, 108 + Math.sin(t * (isTurbo ? 18 : 6)) * 4);
          ctx.scale(1.42, 1.42);
          drawCustomizedPlayerFish(
            ctx,
            0,
            0,
            0,
            t * (isTurbo ? 26 : 12),
            0,
            0,
            TURBO_DOLPHIN_LOOK,
            t
          );
          ctx.restore();

          // Live cartoon speedometer badge on canvas
          const kmh = isTurbo ? 192 + Math.round(Math.sin(t * 20) * 6) : 84;
          drawComicStarburst(
            ctx,
            444,
            46,
            34,
            isTurbo ? '#fde047' : '#38bdf8',
            `${kmh} KM/H`
          );
        } else if (curTut === 2) {
          // STEP 3/7: CURRENCIES — XP PEARLS, BASE PEARLS, SHELLS, SILVER & GOLD COINS!
          drawSunnyComicWater(ctx, W, H, t, 'sunny');

          // Left: Defeated jelly popping glowing cyan XP Pearls flying into Hero Fish!
          const jellyX = 112;
          const jellyY = 104 + Math.sin(t * 3.2) * 8;
          drawGoofyJelly(ctx, jellyX, jellyY, '#fb7185', t);

          // Hero fish magnetically pulling cyan XP Pearls
          ctx.save();
          ctx.translate(226, 128 + Math.sin(t * 4) * 5);
          ctx.scale(1.12, 1.12);
          drawCustomizedPlayerFish(ctx, 0, 0, -0.15, t * 12, 0, 0, playerLook, t);
          ctx.restore();

          for (let i = 0; i < 4; i++) {
            const p = ((t * 0.9 + i * 0.25) % 1);
            const px = jellyX + 24 + (212 - (jellyX + 24)) * p;
            const py = jellyY + (126 - jellyY) * p - Math.sin(p * Math.PI) * 28;
            ctx.save();
            ctx.fillStyle = '#38bdf8';
            ctx.strokeStyle = '#020617';
            ctx.lineWidth = 2.4;
            ctx.beginPath();
            ctx.arc(px, py, 8, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = '#e0f2fe';
            ctx.beginPath();
            ctx.arc(px - 2.5, py - 2.5, 2.6, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }

          // Right showcase medallions: Base Pearls, Shells, Silver/Gold Coins
          const lootBubbles = [
            { x: 356, y: 74, fill: '#e879f9', label: 'PERŁA' },
            { x: 444, y: 78, fill: '#fbbf24', label: 'MUSZLA' },
            { x: 364, y: 152, fill: '#cbd5e1', label: 'SREBRO' },
            { x: 452, y: 150, fill: '#fde047', label: 'ZŁOTO' },
          ];
          for (let i = 0; i < lootBubbles.length; i++) {
            const b = lootBubbles[i];
            const bob = Math.sin(t * 3.8 + i * 1.4) * 5;
            ctx.save();
            ctx.translate(b.x, b.y + bob);
            ctx.fillStyle = b.fill;
            ctx.strokeStyle = '#020617';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(0, 0, 23, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = 'rgba(255,255,255,0.55)';
            ctx.beginPath();
            ctx.arc(-7, -7, 6, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#020617';
            ctx.font = '900 9px "Fredoka", sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(b.label, 0, 2);
            ctx.restore();
          }

          drawComicStarburst(ctx, 184, 42, 30, '#38bdf8', '+XP!');
        } else if (curTut === 3) {
          // STEP 4/7: REEF SANCTUARY BASE, CONSTRUCTION RING, 4 ARTIFACTS & TAVERN ALLY
          drawSunnyComicWater(ctx, W, H, t, 'sunny');

          // Terraced sandy reef plateau
          ctx.save();
          ctx.fillStyle = '#f59e0b';
          ctx.strokeStyle = '#020617';
          ctx.lineWidth = 3.5;
          ctx.beginPath();
          ctx.ellipse(260, 178, 210, 44, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = '#fde68a';
          ctx.beginPath();
          ctx.ellipse(260, 170, 175, 28, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();

          // Central Coral Sanctuary Dome with animated construction progress ring!
          const cx = 260;
          const cy = 114;
          ctx.save();
          ctx.translate(cx, cy);
          ctx.fillStyle = '#0ea5e9';
          ctx.strokeStyle = '#020617';
          ctx.lineWidth = 3.5;
          ctx.beginPath();
          ctx.arc(0, 8, 36, Math.PI, 0);
          ctx.lineTo(42, 42);
          ctx.lineTo(-42, 42);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          // Golden dome spire
          ctx.fillStyle = '#fde047';
          ctx.beginPath();
          ctx.moveTo(0, -40);
          ctx.lineTo(10, -24);
          ctx.lineTo(-10, -24);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          // Live SVG-like circular construction progress ring
          const prog = (t * 0.28) % 1;
          ctx.strokeStyle = 'rgba(2, 6, 23, 0.55)';
          ctx.lineWidth = 7;
          ctx.beginPath();
          ctx.arc(0, 6, 50, 0, Math.PI * 2);
          ctx.stroke();
          ctx.strokeStyle = '#4ade80';
          ctx.lineWidth = 5;
          ctx.beginPath();
          ctx.arc(0, 6, 50, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * prog);
          ctx.stroke();
          ctx.restore();

          // 4 orbiting Rare Mission Artifacts
          const artColors = ['#fb7185', '#fbbf24', '#38bdf8', '#c084fc'];
          for (let i = 0; i < 4; i++) {
            const ang = t * 1.35 + (i * Math.PI) / 2;
            const ax = cx + Math.cos(ang) * 96;
            const ay = cy + Math.sin(ang) * 44;
            ctx.save();
            ctx.translate(ax, ay);
            ctx.rotate(t * 2 + i);
            ctx.fillStyle = artColors[i];
            ctx.strokeStyle = '#020617';
            ctx.lineWidth = 2.4;
            ctx.beginPath();
            ctx.moveTo(0, -11);
            ctx.lineTo(9, 0);
            ctx.lineTo(0, 11);
            ctx.lineTo(-9, 0);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            ctx.restore();
          }

          // Tavern Ally Turtle/Dolphin guarding the reef on left & right
          ctx.save();
          ctx.translate(96, 124 + Math.sin(t * 3.5) * 6);
          ctx.scale(1.02, 1.02);
          drawCustomizedPlayerFish(ctx, 0, 0, -0.05, t * 10, 0, 0, playerLook, t);
          ctx.restore();

          ctx.save();
          ctx.translate(426, 118 + Math.cos(t * 3.5) * 6);
          ctx.scale(1.08, 1.08);
          drawCustomizedPlayerFish(ctx, 0, 0, Math.PI + 0.08, t * 12, 0, 0, TURBO_DOLPHIN_LOOK, t);
          ctx.restore();

          drawComicStarburst(ctx, 94, 42, 30, '#4ade80', 'BAZA!');
          drawComicStarburst(ctx, 434, 42, 30, '#f472b6', '4 RELIC');
        } else if (curTut === 4) {
          // STEP 5/7: MYTHIC PUZZLE RELICS + BOSS CHEST + WINGMAN DRONES SHOWCASE
          drawSunnyComicWater(ctx, W, H, t, 'party');

          // Glowing golden comic treasure chest in center
          const bounce = Math.sin(t * 4) * 4;
          ctx.save();
          ctx.translate(260, 128 + bounce);
          // Chest base
          ctx.fillStyle = '#b45309';
          ctx.strokeStyle = '#020617';
          ctx.lineWidth = 3.5;
          ctx.fillRect(-38, -6, 76, 40);
          ctx.strokeRect(-38, -6, 76, 40);
          // Gold straps
          ctx.fillStyle = '#facc15';
          ctx.fillRect(-26, -6, 10, 40);
          ctx.strokeRect(-26, -6, 10, 40);
          ctx.fillRect(16, -6, 10, 40);
          ctx.strokeRect(16, -6, 10, 40);
          // Open chest lid
          ctx.fillStyle = '#d97706';
          ctx.beginPath();
          ctx.moveTo(-40, -6);
          ctx.lineTo(-32, -34);
          ctx.lineTo(32, -34);
          ctx.lineTo(40, -6);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          // Sparkling golden loot glow
          ctx.fillStyle = '#fef08a';
          ctx.beginPath();
          ctx.arc(0, -10, 18 + Math.sin(t * 7) * 3, Math.PI, 0);
          ctx.fill();
          ctx.restore();

          // Mythic Sovereign Dory with glowing golden halo on left
          ctx.save();
          ctx.translate(108, 118 + Math.sin(t * 3.5) * 5);
          ctx.scale(1.12, 1.12);
          drawCustomizedPlayerFish(
            ctx,
            0,
            0,
            -0.08,
            t * 10,
            0,
            0,
            { ...playerLook, bodyColor: 'dory' },
            t
          );
          ctx.restore();

          // Mythic Solar Clownfish on right
          ctx.save();
          ctx.translate(414, 116 + Math.cos(t * 3.8) * 5);
          ctx.scale(1.14, 1.14);
          drawCustomizedPlayerFish(
            ctx,
            0,
            0,
            Math.PI + 0.08,
            t * 11,
            0,
            0,
            { ...playerLook, bodyColor: 'clownfish' },
            t
          );
          ctx.restore();

          drawComicStarburst(ctx, 260, 40, 34, '#fde047', 'MITYCZNE!');
        } else if (curTut === 5) {
          // STEP 6/7: OPEN-WORLD FREE-ROAM OCEAN MAP + SANCTUARY EXIT PORTAL!
          drawSunnyComicWater(ctx, W, H, t, 'turbo');

          // Soft biome glow zones across the open reef
          const zones = [
            { x: 96, y: 66, r: 58, col: 'rgba(16, 185, 129, 0.34)' },
            { x: 422, y: 62, r: 58, col: 'rgba(245, 158, 11, 0.32)' },
            { x: 108, y: 162, r: 56, col: 'rgba(139, 92, 246, 0.34)' },
            { x: 416, y: 164, r: 56, col: 'rgba(244, 63, 94, 0.32)' },
          ];
          for (const z of zones) {
            const g = ctx.createRadialGradient(z.x, z.y, 4, z.x, z.y, z.r);
            g.addColorStop(0, z.col);
            g.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(z.x, z.y, z.r, 0, Math.PI * 2);
            ctx.fill();
          }

          // Subtle open-world radar grid
          ctx.strokeStyle = 'rgba(186, 230, 253, 0.16)';
          ctx.lineWidth = 1;
          for (let gx = 40; gx < W; gx += 48) {
            ctx.beginPath();
            ctx.moveTo(gx, 0);
            ctx.lineTo(gx, H);
            ctx.stroke();
          }
          for (let gy = 36; gy < H; gy += 48) {
            ctx.beginPath();
            ctx.moveTo(0, gy);
            ctx.lineTo(W, gy);
            ctx.stroke();
          }

          // Glowing Emerald-Gold Sanctuary Return Portal on left-center!
          const portalX = 104;
          const portalY = 122;
          ctx.save();
          ctx.translate(portalX, portalY);
          const pg = ctx.createRadialGradient(0, 0, 6, 0, 0, 44);
          pg.addColorStop(0, 'rgba(254, 240, 138, 0.92)');
          pg.addColorStop(0.5, 'rgba(52, 211, 153, 0.65)');
          pg.addColorStop(1, 'rgba(16, 185, 129, 0)');
          ctx.fillStyle = pg;
          ctx.beginPath();
          ctx.arc(0, 0, 44, 0, Math.PI * 2);
          ctx.fill();

          ctx.rotate(t * 2.2);
          ctx.strokeStyle = '#34d399';
          ctx.lineWidth = 4;
          ctx.setLineDash([12, 8]);
          ctx.beginPath();
          ctx.arc(0, 0, 28, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.restore();

          // Portal nameplate
          ctx.save();
          ctx.fillStyle = 'rgba(2, 24, 38, 0.85)';
          ctx.strokeStyle = '#6ee7b7';
          ctx.lineWidth = 2;
          ctx.fillRect(portalX - 38, portalY - 48, 76, 17);
          ctx.strokeRect(portalX - 38, portalY - 48, 76, 17);
          ctx.fillStyle = '#a7f3d0';
          ctx.font = '900 9px "Fredoka", sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('WYJŚCIE', portalX, portalY - 39);
          ctx.restore();

          // Hero fish swimming smoothly in a 360° figure-8 loop
          const heroX = 274 + Math.sin(t * 1.45) * 74;
          const heroY = 114 + Math.sin(t * 2.9) * 36;
          const vx = Math.cos(t * 1.45) * 74 * 1.45;
          const vy = Math.cos(t * 2.9) * 36 * 2.9;
          const heading = Math.atan2(vy, vx);

          // Roaming goofy jellies
          const roamEnemies = [
            { x: 382 + Math.sin(t * 1.4) * 20, y: 138 + Math.cos(t * 2.0) * 14, col: '#facc15' },
            { x: 214 + Math.sin(t * 1.9) * 16, y: 162 + Math.cos(t * 1.5) * 10, col: '#c084fc' },
          ];
          for (const e of roamEnemies) {
            drawGoofyJelly(ctx, e.x, e.y, e.col, t);
          }

          // Glowing green coral healing orb
          const healPulse = 1 + Math.sin(t * 5) * 0.12;
          ctx.save();
          ctx.translate(362, 62);
          ctx.scale(healPulse, healPulse);
          ctx.fillStyle = '#4ade80';
          ctx.strokeStyle = '#020617';
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          ctx.arc(0, 0, 11, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(-5, -2, 10, 4);
          ctx.fillRect(-2, -5, 4, 10);
          ctx.restore();

          // Draw hero fish
          ctx.save();
          ctx.translate(heroX, heroY);
          ctx.scale(1.06, 1.06);
          drawCustomizedPlayerFish(ctx, 0, 0, heading, t * 14, 0, 0, playerLook, t);
          ctx.restore();

          // Cute translucent corner minimap preview with Emerald Exit Diamond!
          const mmW = 76;
          const mmH = 54;
          const mmX = W - mmW - 14;
          const mmY = H - mmH - 12;
          ctx.fillStyle = 'rgba(2, 18, 31, 0.78)';
          ctx.strokeStyle = '#38bdf8';
          ctx.lineWidth = 2;
          ctx.fillRect(mmX, mmY, mmW, mmH);
          ctx.strokeRect(mmX, mmY, mmW, mmH);

          // Minimap Exit Portal diamond beacon
          ctx.save();
          ctx.translate(mmX + mmW * 0.22, mmY + mmH * 0.54);
          ctx.rotate(Math.PI / 4);
          ctx.fillStyle = '#34d399';
          ctx.strokeStyle = '#fef08a';
          ctx.lineWidth = 1.4;
          ctx.fillRect(-3.5, -3.5, 7, 7);
          ctx.strokeRect(-3.5, -3.5, 7, 7);
          ctx.restore();

          ctx.fillStyle = '#fb7185';
          ctx.beginPath();
          ctx.arc(mmX + mmW * 0.76, mmY + mmH * 0.68, 2.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#fde047';
          ctx.beginPath();
          ctx.arc(mmX + (heroX / W) * mmW, mmY + (heroY / H) * mmH, 3.2, 0, Math.PI * 2);
          ctx.fill();

          drawComicStarburst(ctx, 250, 34, 30, '#34d399', 'BRAMA!');
        } else {
          // STEP 7/7: JOYFUL HIGH-FIVE FINALE!
          drawSunnyComicWater(ctx, W, H, t, 'party');

          // Colorful falling comic confetti stars
          const confettiCols = ['#fde047', '#fb7185', '#4ade80', '#ffffff', '#f97316'];
          for (let i = 0; i < 22; i++) {
            const cx = (i * 47 + Math.sin(t * 2 + i) * 18) % W;
            const cy = ((t * 52 + i * 29) % (H + 20)) - 10;
            ctx.save();
            ctx.translate(cx, cy);
            ctx.rotate(t * 3 + i);
            ctx.fillStyle = confettiCols[i % confettiCols.length];
            ctx.strokeStyle = '#020617';
            ctx.lineWidth = 1.5;
            ctx.fillRect(-4, -4, 8, 8);
            ctx.strokeRect(-4, -4, 8, 8);
            ctx.restore();
          }

          // Hero fish on left + Turbo Dolphin on right celebrating!
          ctx.save();
          ctx.translate(168, 122 + Math.sin(t * 5) * 8);
          ctx.scale(1.45, 1.45);
          drawCustomizedPlayerFish(ctx, 0, 0, -0.14, t * 15, 0, 0, playerLook, t);
          ctx.restore();

          ctx.save();
          ctx.translate(352, 118 + Math.cos(t * 5) * 8);
          ctx.scale(1.48, 1.48);
          drawCustomizedPlayerFish(
            ctx,
            0,
            0,
            Math.PI + 0.14,
            t * 15,
            0,
            0,
            TURBO_DOLPHIN_LOOK,
            t
          );
          ctx.restore();

          drawComicStarburst(ctx, 260, 56, 38, '#fde047', 'GO!!');
        }
      }

      // Bold inner comic ink frame
      ctx.strokeStyle = '#020617';
      ctx.lineWidth = 6;
      ctx.strokeRect(3, 3, W - 6, H - 6);

      ctx.restore();
      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const currentScene = intro.takenScenes[sceneIdx];
  const currentTutStep = intro.tutorialSteps[tutIdx];
  const isFinalStep = act === 'tutorial' && tutIdx === intro.tutorialSteps.length - 1;
  const shootComplete = shootHits >= 3;

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-[#02121f]/70 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="taken-intro-heading"
    >
      <div className="flex min-h-full items-center justify-center p-2.5 sm:p-4">
        <div className="comic-panel animate-comic-pop relative w-full max-w-2xl overflow-hidden rounded-2xl comic-joy-bg p-4 sm:p-5">
          {/* Comic halftone overlay */}
          <div className="comic-halftone-light pointer-events-none absolute inset-0 opacity-45" />

          <div className="relative z-10 flex flex-col gap-3">
            {/* Top Bar: Act Switcher Tabs + Skip Button */}
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 min-w-0">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playUiClick();
                    setAct('intro');
                    setSceneIdx(0);
                  }}
                  className={`comic-btn inline-flex h-8 sm:h-9 items-center gap-1.5 rounded-lg px-2.5 sm:px-3 font-display text-[11px] sm:text-xs font-black cursor-pointer whitespace-nowrap ${
                    act === 'intro'
                      ? 'bg-[#fde047] text-slate-950'
                      : 'bg-[#072a40] text-cyan-100 hover:bg-[#0b3d5c]'
                  }`}
                >
                  <PhoneCall className="h-3.5 w-3.5 shrink-0" />
                  <span>{intro.actIntroTab}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playDolphinCheer();
                    setAct('tutorial');
                    setTutIdx(0);
                  }}
                  className={`comic-btn inline-flex h-8 sm:h-9 items-center gap-1.5 rounded-lg px-2.5 sm:px-3 font-display text-[11px] sm:text-xs font-black cursor-pointer whitespace-nowrap ${
                    act === 'tutorial'
                      ? 'bg-[#4ade80] text-slate-950'
                      : 'bg-[#072a40] text-cyan-100 hover:bg-[#0b3d5c]'
                  }`}
                >
                  <Fish className="h-3.5 w-3.5 shrink-0" />
                  <span>{intro.actTutorialTab}</span>
                </button>
              </div>

              <button
                type="button"
                onClick={handleCloseToMenu}
                className="comic-btn inline-flex h-8 sm:h-9 items-center gap-1 rounded-lg bg-rose-400 px-2.5 sm:px-3 font-display text-xs font-black text-slate-950 hover:bg-rose-300 cursor-pointer shrink-0 whitespace-nowrap"
              >
                <span>{intro.skipAll}</span>
                <X className="h-3.5 w-3.5 stroke-[3]" />
              </button>
            </div>

            {/* Comic Stage Title & Progress Dots */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="min-w-0">
                <span className="comic-caption inline-block -rotate-1 rounded bg-[#fffdf0] px-2 py-0.5 text-[10px] sm:text-[11px] font-black text-slate-950 uppercase">
                  {act === 'intro' ? currentScene.badge : currentTutStep.badge}
                </span>
                <h2
                  id="taken-intro-heading"
                  className="comic-title-ink mt-1 font-display text-lg sm:text-2xl font-black italic text-[#fef08a] leading-tight"
                >
                  {act === 'intro' ? currentScene.title : currentTutStep.title}
                </h2>
              </div>

              {/* Progress Step Indicator */}
              <div className="flex items-center gap-1.5 shrink-0">
                {Array.from({
                  length:
                    act === 'intro'
                      ? intro.takenScenes.length
                      : intro.tutorialSteps.length,
                }).map((_, i) => {
                  const activeIdx = act === 'intro' ? sceneIdx : tutIdx;
                  const isCurrent = i === activeIdx;
                  const isDone = i < activeIdx;
                  return (
                    <button
                      key={i}
                      type="button"
                      aria-label={`Step ${i + 1}`}
                      onClick={() => {
                        soundEngine.playUiClick();
                        if (act === 'intro') setSceneIdx(i);
                        else setTutIdx(i);
                      }}
                      className={`h-3 rounded-sm border-2 border-[#020617] transition-all cursor-pointer ${
                        isCurrent
                          ? 'w-7 bg-[#fde047]'
                          : isDone
                          ? 'w-3.5 bg-[#4ade80]'
                          : 'w-3.5 bg-[#082f49]'
                      }`}
                    />
                  );
                })}
              </div>
            </div>

            {/* Live 60FPS Comic Stage Canvas */}
            <div className="comic-panel-sm relative overflow-hidden rounded-xl bg-[#0369a1]">
              <canvas
                ref={canvasRef}
                onPointerMove={handleCanvasPointerMove}
                onPointerDown={handleCanvasPointerDown}
                className={`block w-full aspect-[520/210] ${
                  act === 'tutorial' && tutIdx === 0
                    ? 'cursor-crosshair'
                    : 'cursor-default'
                }`}
              />

              {/* Animated Comic SFX Sticker */}
              {act === 'intro' && (
                <span
                  className={`comic-caption pointer-events-none absolute top-2.5 right-2.5 rounded-lg bg-[#fde047] px-2.5 py-0.5 font-display text-[11px] sm:text-xs font-black text-slate-950 ${
                    sceneIdx === 1 ? 'animate-comic-ring' : 'animate-comic-burst'
                  }`}
                >
                  {currentScene.sfx}
                </span>
              )}

              {/* Interactive Counter Badge on Shooting Practice */}
              {act === 'tutorial' && tutIdx === 0 && (
                <div className="comic-caption pointer-events-none absolute top-2.5 left-2.5 inline-flex items-center gap-1.5 rounded-lg bg-[#fffdf0] px-2.5 py-1 text-xs font-black text-slate-950">
                  <Target className="h-3.5 w-3.5 text-rose-500 shrink-0" />
                  <span className="font-mono-tabular">
                    {intro.shootProgress(shootHits, 3)}
                  </span>
                </div>
              )}
            </div>

            {/* Speech Bubbles & Interactive Controls */}
            {act === 'intro' ? (
              <div className="space-y-2">
                <div className="comic-speech rounded-xl px-3.5 py-2.5">
                  <p className="font-display text-[11px] font-black uppercase tracking-wide text-sky-700">
                    {currentScene.speaker}
                  </p>
                  <p className="mt-0.5 text-xs sm:text-sm font-bold leading-snug text-slate-950">
                    {currentScene.bubble}
                  </p>
                </div>

                {currentScene.replyBubble && (
                  <div className="comic-speech-yellow ml-4 sm:ml-10 rounded-xl px-3.5 py-2">
                    <p className="font-display text-[10px] sm:text-[11px] font-black uppercase tracking-wide text-rose-700">
                      {currentScene.replySpeaker}
                    </p>
                    <p className="mt-0.5 text-xs sm:text-sm font-extrabold leading-snug text-slate-950">
                      {currentScene.replyBubble}
                    </p>
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-2.5">
                {/* Turbo Dolphin Speech Bubble */}
                <div className="comic-speech flex items-start gap-2.5 rounded-xl px-3.5 py-2.5">
                  <div className="animate-comic-float shrink-0 pt-0.5">
                    <MiniFishAvatar
                      appearance={TURBO_DOLPHIN_LOOK}
                      width={52}
                      height={34}
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-display text-[11px] font-black uppercase tracking-wide text-sky-700">
                      Turbo Delfin
                    </p>
                    <p className="mt-0.5 text-xs sm:text-sm font-bold leading-snug text-slate-950">
                      {(tutIdx === 0 && shootComplete) ||
                      (tutIdx === 1 && turboTested)
                        ? currentTutStep.completedCheer
                        : currentTutStep.dolphinLine}
                    </p>
                    <p className="mt-1 text-[11px] font-bold text-emerald-700">
                      {currentTutStep.tip}
                    </p>
                  </div>
                </div>

                {/* Step-Specific Interactive Widget */}
                {tutIdx === 0 && (
                  <div className="flex items-center justify-between gap-2 rounded-xl border-2 border-[#020617] bg-[#041d2e]/90 px-3 py-2 text-xs font-bold text-amber-200">
                    <span className="flex items-center gap-1.5">
                      {shootComplete ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                      ) : (
                        <Target className="h-4 w-4 text-amber-300 shrink-0" />
                      )}
                      <span>
                        {shootComplete
                          ? currentTutStep.completedCheer
                          : currentTutStep.actionPrompt}
                      </span>
                    </span>
                    {shootComplete && (
                      <button
                        type="button"
                        onClick={resetMiniShootingRange}
                        className="comic-btn rounded-md bg-sky-300 px-2 py-1 text-[11px] font-black text-slate-950 cursor-pointer shrink-0 whitespace-nowrap"
                      >
                        +3
                      </button>
                    )}
                  </div>
                )}

                {tutIdx === 1 && (
                  <div className="flex flex-col sm:flex-row items-center gap-2">
                    <button
                      type="button"
                      onPointerDown={() => {
                        soundEngine.playChaseDash();
                        setTurboHolding(true);
                      }}
                      onPointerUp={() => setTurboHolding(false)}
                      onPointerLeave={() => setTurboHolding(false)}
                      onPointerCancel={() => setTurboHolding(false)}
                      className={`comic-btn inline-flex h-11 w-full sm:flex-1 items-center justify-center gap-2 rounded-xl font-display text-sm font-black select-none touch-none cursor-pointer whitespace-nowrap ${
                        turboHolding
                          ? 'bg-gradient-to-r from-orange-400 via-amber-300 to-yellow-300 text-slate-950'
                          : 'bg-[#fde047] text-slate-950 hover:bg-amber-300'
                      }`}
                    >
                      <Zap className="h-4 w-4 shrink-0 fill-slate-950" />
                      {turboHolding ? intro.turboHoldingBtn : intro.turboHoldBtn}
                    </button>
                    {turboTested && (
                      <span className="comic-caption inline-flex h-9 items-center gap-1 rounded-lg bg-emerald-300 px-3 font-display text-xs font-black text-slate-950 shrink-0 whitespace-nowrap">
                        <CheckCircle2 className="h-4 w-4 shrink-0" />
                        {intro.turboSuccess}
                      </span>
                    )}
                  </div>
                )}

                {tutIdx === 2 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <div className="comic-panel-sm rounded-xl bg-[#fffdf0] p-2.5 text-slate-950">
                      <div className="flex items-center gap-1.5 font-display text-xs font-black text-sky-700">
                        <Sparkles className="h-4 w-4 shrink-0 text-sky-500" />
                        <span>
                          {language === 'pl'
                            ? 'Niebieskie Perły XP (Poziom Ryby)'
                            : 'Cyan XP Pearls (Fish Level)'}
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] font-bold leading-snug text-slate-800">
                        {language === 'pl'
                          ? 'Wypadają z każdego pokonanego wroga w Etapach 1–6, Etapie 10 i na Mapie Swobodnej. Same przyciągają się do ryby!'
                          : 'Drop from every defeated enemy in Stages 1–6, Stage 10, and Free-Roam. They pull right into your fish!'}
                      </p>
                    </div>
                    <div className="comic-panel-sm rounded-xl bg-[#fffdf0] p-2.5 text-slate-950">
                      <div className="flex items-center gap-1.5 font-display text-xs font-black text-fuchsia-700">
                        <Gem className="h-4 w-4 shrink-0 text-fuchsia-500" />
                        <span>
                          {language === 'pl'
                            ? 'Fioletowe Perły Bazy (Rozbudowa)'
                            : 'Purple Base Pearls (Sanctuary)'}
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] font-bold leading-snug text-slate-800">
                        {language === 'pl'
                          ? 'Za wygrane Etapy, Elitarne Bossy w Strefie Swobodnej, Skarbiec Pereł w Bazie oraz Kamienie Milowe Puzzli.'
                          : 'Earned from clearing Stages, Free-Roam Elites, Base Pearl Vault harvests, and Puzzle Milestones.'}
                      </p>
                    </div>
                    <div className="comic-panel-sm rounded-xl bg-[#fffdf0] p-2.5 text-slate-950">
                      <div className="flex items-center gap-1.5 font-display text-xs font-black text-amber-700">
                        <Hammer className="h-4 w-4 shrink-0 text-amber-600" />
                        <span>
                          {language === 'pl'
                            ? 'Muszle i Artefakty Wypraw'
                            : 'Shells & Mission Artifacts'}
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] font-bold leading-snug text-slate-800">
                        {language === 'pl'
                          ? 'Muszle lecą z każdego zabójstwa i z Bazy; 4 rzadkie Artefakty znajdziesz po walkach i na Mapie Swobodnej.'
                          : 'Shells drop from every kill & Base farms; 4 rare Artifacts drop from stages and Free-Roam runs.'}
                      </p>
                    </div>
                    <div className="comic-panel-sm rounded-xl bg-[#fffdf0] p-2.5 text-slate-950">
                      <div className="flex items-center gap-1.5 font-display text-xs font-black text-emerald-700">
                        <ShoppingBag className="h-4 w-4 shrink-0 text-emerald-600" />
                        <span>
                          {language === 'pl'
                            ? 'Srebrne i Złote Monety (Sklep)'
                            : 'Silver & Gold Coins (Shop)'}
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] font-bold leading-snug text-slate-800">
                        {language === 'pl'
                          ? 'Srebrne za każde zabójstwo; Złote za pokonanie Bossów, Elitarne Rekiny i Skrzynie Puzzli.'
                          : 'Silver from every kill; Gold from Bosses, Free-Roam Elite Sharks, and Puzzle Milestone Chests.'}
                      </p>
                    </div>
                  </div>
                )}

                {tutIdx === 3 && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <div className="comic-panel-sm rounded-xl bg-[#fffdf0] p-2.5 text-slate-950">
                      <div className="flex items-center gap-1.5 font-display text-xs font-black text-emerald-700">
                        <Hammer className="h-4 w-4 shrink-0" />
                        <span>
                          {language === 'pl' ? 'Sanktuarium Rafy' : 'Reef Sanctuary'}
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] font-bold leading-snug text-slate-800">
                        {language === 'pl'
                          ? 'Klikaj tarasy na mapie Bazy, by budować i zbierać pasywne Muszle oraz Perły!'
                          : 'Tap plots across the reef panorama to build structures and collect passive Shells & Pearls!'}
                      </p>
                    </div>
                    <div className="comic-panel-sm rounded-xl bg-[#fffdf0] p-2.5 text-slate-950">
                      <div className="flex items-center gap-1.5 font-display text-xs font-black text-amber-700">
                        <Clock className="h-4 w-4 shrink-0" />
                        <span>
                          {language === 'pl' ? 'Czas i 4 Artefakty' : 'Timers & 4 Artifacts'}
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] font-bold leading-snug text-slate-800">
                        {language === 'pl'
                          ? 'Wyższe poziomy budują się w czasie rzeczywistym (możesz przyspieszyć Perłami) i wymagają rzadkich Artefaktów.'
                          : 'Higher tiers build over real time (speed up with Pearls) and require 4 rare Expedition Artifacts.'}
                      </p>
                    </div>
                    <div className="comic-panel-sm rounded-xl bg-[#fffdf0] p-2.5 text-slate-950">
                      <div className="flex items-center gap-1.5 font-display text-xs font-black text-sky-700">
                        <Fish className="h-4 w-4 shrink-0" />
                        <span>
                          {language === 'pl' ? 'Tawerna Muszli' : 'Shell Tavern'}
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] font-bold leading-snug text-slate-800">
                        {language === 'pl'
                          ? 'Rekrutuj 4 Sojuszników i przypisz ich do misji — walczą u Twego boku w każdej bitwie!'
                          : 'Recruit 4 reef Allies and assign them to missions — they fight right beside you in battle!'}
                      </p>
                    </div>
                  </div>
                )}

                {tutIdx === 4 && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <div className="comic-panel-sm rounded-xl bg-[#fffdf0] p-2.5 text-slate-950">
                      <div className="flex items-center gap-1.5 font-display text-xs font-black text-amber-700">
                        <Puzzle className="h-4 w-4 shrink-0 text-amber-600" />
                        <span>
                          {language === 'pl' ? 'Mityczne Puzzle' : 'Mythic Puzzles'}
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] font-bold leading-snug text-slate-800">
                        {language === 'pl'
                          ? 'Królewska Dory (10×10) i Słoneczny Błazenek (5×5) dają stałe supermoce, aury i 4 Skrzynie Progowe!'
                          : 'Sovereign Dory (10×10) & Solar Clownfish (5×5) grant permanent superpowers, auras & 4 Milestone Chests!'}
                      </p>
                    </div>
                    <div className="comic-panel-sm rounded-xl bg-[#fffdf0] p-2.5 text-slate-950">
                      <div className="flex items-center gap-1.5 font-display text-xs font-black text-emerald-700">
                        <Sparkles className="h-4 w-4 shrink-0" />
                        <span>{language === 'pl' ? 'Profil Ryby (LVL)' : 'Fish Profile (LVL)'}</span>
                      </div>
                      <p className="mt-1 text-[11px] font-bold leading-snug text-slate-800">
                        {intro.profileSkillsMini}
                      </p>
                    </div>
                    <div className="comic-panel-sm rounded-xl bg-[#fffdf0] p-2.5 text-slate-950">
                      <div className="flex items-center gap-1.5 font-display text-xs font-black text-sky-700">
                        <Gift className="h-4 w-4 shrink-0" />
                        <span>{language === 'pl' ? 'Sklep i Skrzynie' : 'Shop & Chests'}</span>
                      </div>
                      <p className="mt-1 text-[11px] font-bold leading-snug text-slate-800">
                        {intro.shopCoinsMini}
                      </p>
                    </div>
                  </div>
                )}

                {tutIdx === 5 && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {intro.freeRoamFeaturesMini.map((feat, idx) => (
                      <div
                        key={idx}
                        className="comic-panel-sm rounded-xl bg-[#fffdf0] p-2.5 text-slate-950"
                      >
                        <div className="flex items-center gap-1.5 font-display text-xs font-black text-emerald-700">
                          {idx === 0 ? (
                            <Compass className="h-4 w-4 shrink-0 text-sky-600" />
                          ) : idx === 1 ? (
                            <Sparkles className="h-4 w-4 shrink-0 text-amber-600" />
                          ) : (
                            <DoorOpen className="h-4 w-4 shrink-0 text-emerald-600" />
                          )}
                          <span>
                            {idx === 0
                              ? language === 'pl'
                                ? 'Otwarty Ocean'
                                : 'Open Ocean'
                              : idx === 1
                              ? language === 'pl'
                                ? 'Perły XP i Łupy'
                                : 'XP Pearls & Loot'
                              : language === 'pl'
                              ? 'Brama Wyjścia!'
                              : 'Exit Portal!'}
                          </span>
                        </div>
                        <p className="mt-1 text-[11px] font-bold leading-snug text-slate-800">
                          {feat}
                        </p>
                      </div>
                    ))}
                  </div>
                )}

                {tutIdx === 6 && (
                  <p className="text-center text-xs font-extrabold text-[#fef08a] drop-shadow-[0_1.5px_0_#020617]">
                    {intro.replayReminder}
                  </p>
                )}
              </div>
            )}

            {/* Bottom Navigation Controls */}
            {isFinalStep ? (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleLaunchStage1}
                  className="comic-btn inline-flex h-12 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#fde047] via-[#facc15] to-[#fb923c] px-3 font-display text-xs sm:text-sm font-black text-slate-950 cursor-pointer whitespace-nowrap"
                >
                  <Play className="h-4 w-4 fill-slate-950 shrink-0" />
                  {intro.startStage1Btn}
                </button>
                <button
                  type="button"
                  onClick={handleLaunchFreeRoam}
                  className="comic-btn inline-flex h-12 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#4ade80] via-[#34d399] to-[#2dd4bf] px-3 font-display text-xs sm:text-sm font-black text-slate-950 cursor-pointer whitespace-nowrap"
                >
                  <Compass className="h-4 w-4 shrink-0" />
                  {intro.startFreeRoamBtn}
                </button>
                <button
                  type="button"
                  onClick={handleCloseToMenu}
                  className="comic-btn inline-flex h-12 items-center justify-center gap-1.5 rounded-xl bg-[#fffdf0] px-3 font-display text-xs sm:text-sm font-black text-slate-950 cursor-pointer whitespace-nowrap"
                >
                  {intro.goToMenuBtn}
                </button>
              </div>
            ) : (
              <div className="flex items-center justify-between gap-2 pt-1">
                <button
                  type="button"
                  disabled={act === 'intro' && sceneIdx === 0}
                  onClick={handlePrev}
                  className="comic-btn inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#072a40] px-3.5 font-display text-xs sm:text-sm font-black text-white disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap"
                >
                  <ArrowLeft className="h-4 w-4 shrink-0" />
                  {intro.prevBtn}
                </button>

                <button
                  type="button"
                  onClick={handleNext}
                  className="comic-btn inline-flex h-11 flex-1 sm:flex-none sm:min-w-[210px] items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#fde047] via-[#facc15] to-[#4ade80] px-5 font-display text-sm sm:text-base font-black text-slate-950 cursor-pointer whitespace-nowrap"
                >
                  <span>
                    {act === 'intro' && sceneIdx === intro.takenScenes.length - 1
                      ? intro.startTutorialBtn
                      : intro.nextBtn}
                  </span>
                  <ArrowRight className="h-4 w-4 shrink-0" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
