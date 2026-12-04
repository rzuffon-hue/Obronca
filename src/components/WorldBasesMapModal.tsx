import { User } from 'firebase/auth';
import {
  ArrowLeft,
  Compass,
  Hammer,
  List,
  LogIn,
  MapPin,
  Navigation,
  RefreshCw,
  Shield,
  Users,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BASE_SKIN_DEFS,
  BASE_TIER_VISUALS,
  BaseSkinId,
  BaseState,
  BaseVisualTier,
  PURCHASABLE_BASE_SKIN_IDS,
  resolveBaseVisual,
} from '../game/base';
import { FishProfileState } from '../game/fishProfile';
import { drawCustomizedPlayerFish } from '../game/renderer';
import { soundEngine } from '../game/sound';
import { FishAppearance, Language } from '../game/types';
import {
  WORLD_MAP_HEIGHT,
  WORLD_MAP_WIDTH,
  WorldBaseEntry,
  buildLocalOwnWorldBase,
  fetchWorldBases,
  syncOwnWorldBaseToCloud,
} from '../game/worldBases';
import { MiniFishAvatar } from './FishPreviewCanvas';

const WORLD_OCEAN_TILE_URL = '/src/assets/images/world_ocean_floor_tile_1796213389064.jpg';

interface WorldSpriteAtlas {
  oceanTileImg: HTMLImageElement | null;
  oceanPattern: CanvasPattern | null;
  featheredBases: Record<string, HTMLCanvasElement>;
}

function buildFeatheredBaseSprite(img: HTMLImageElement): HTMLCanvasElement {
  const size = 320;
  const off = document.createElement('canvas');
  off.width = size;
  off.height = size;
  const octx = off.getContext('2d');
  if (!octx) return off;

  octx.drawImage(img, 0, 0, size, size);

  // Soft radial edge feather so the island citadel melts organically into the ocean seabed
  octx.globalCompositeOperation = 'destination-in';
  const r = size * 0.5;
  const maskGrad = octx.createRadialGradient(r, r, r * 0.62, r, r, r);
  maskGrad.addColorStop(0, 'rgba(0,0,0,1)');
  maskGrad.addColorStop(0.76, 'rgba(0,0,0,0.92)');
  maskGrad.addColorStop(0.9, 'rgba(0,0,0,0.34)');
  maskGrad.addColorStop(1, 'rgba(0,0,0,0)');
  octx.fillStyle = maskGrad;
  octx.fillRect(0, 0, size, size);
  octx.globalCompositeOperation = 'source-over';

  return off;
}

interface WorldBasesMapModalProps {
  language: Language;
  authUser: User | null;
  playerName: string;
  base: BaseState;
  baseSkin: BaseSkinId;
  fishProfile: FishProfileState;
  appearance: FishAppearance;
  onClose: () => void;
  onOpenOwnBase: () => void;
  onSignInGoogle: () => Promise<void>;
}

interface WorldDecorProp {
  x: number;
  y: number;
  kind: 'coral' | 'kelp' | 'clam' | 'ice' | 'anchor' | 'jelly';
  scale: number;
  phase: number;
  tint: string;
}

interface ClickRipple {
  x: number;
  y: number;
  age: number;
}

function createSeededRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function buildWorldDecorProps(): WorldDecorProp[] {
  const rand = createSeededRng(20260711);
  const props: WorldDecorProp[] = [];
  const coralPalette = ['#fb7185', '#f472b6', '#38bdf8', '#fbbf24', '#34d399', '#a78bfa'];

  for (let i = 0; i < 190; i++) {
    const x = 140 + rand() * (WORLD_MAP_WIDTH - 280);
    const y = 140 + rand() * (WORLD_MAP_HEIGHT - 280);
    const isEast = x >= WORLD_MAP_WIDTH * 0.5;
    const isSouth = y >= WORLD_MAP_HEIGHT * 0.5;

    let kind: WorldDecorProp['kind'] = 'coral';
    if (!isEast && !isSouth) {
      kind = rand() < 0.72 ? 'coral' : 'clam';
    } else if (isEast && !isSouth) {
      kind = rand() < 0.72 ? 'ice' : 'clam';
    } else if (!isEast && isSouth) {
      kind = rand() < 0.5 ? 'clam' : rand() < 0.75 ? 'anchor' : 'coral';
    } else {
      kind = rand() < 0.65 ? 'kelp' : 'jelly';
    }

    props.push({
      x,
      y,
      kind,
      scale: 0.72 + rand() * 0.85,
      phase: rand() * Math.PI * 2,
      tint: coralPalette[Math.floor(rand() * coralPalette.length)],
    });
  }
  return props;
}

function getBiomeInfo(x: number, y: number, isPl: boolean): string {
  const isEast = x >= WORLD_MAP_WIDTH * 0.5;
  const isSouth = y >= WORLD_MAP_HEIGHT * 0.5;
  if (!isEast && !isSouth) {
    return isPl ? 'Słoneczna Laguna Koralowa' : 'Sunlit Coral Lagoon';
  }
  if (isEast && !isSouth) {
    return isPl ? 'Lodowy Fiord Północy' : 'Northern Frost Fjord';
  }
  if (!isEast && isSouth) {
    return isPl ? 'Głębia Perłowych Grot' : 'Pearl Cavern Depths';
  }
  return isPl ? 'Złote Ogrody Kelpowe' : 'Golden Kelp Gardens';
}

function drawWorldCitadel(
  ctx: CanvasRenderingContext2D,
  entry: WorldBaseEntry,
  time: number,
  isSelected: boolean,
  isPl: boolean,
  atlas: WorldSpriteAtlas
): void {
  const { worldX: x, worldY: y, baseLevel: lvl, isOwn } = entry;
  const visual = resolveBaseVisual(lvl, entry.baseSkin);
  const sprite = atlas.featheredBases[visual.key];
  // Purchased skins retain a fixed, prestigious visual scale completely unaffected by base level!
  const effectiveTier = visual.tier ?? 5;
  const baseR = visual.isSkin ? 94 : 54 + effectiveTier * 9;

  ctx.save();
  ctx.translate(x, y);

  // Soft ocean caustic territory aura around the citadel
  const auraR = baseR + 34 + Math.sin(time * 2.1 + x * 0.01) * 4;
  const auraGrad = ctx.createRadialGradient(0, 0, baseR * 0.35, 0, 0, auraR);
  if (visual.skinId === 'poseidon_palace') {
    auraGrad.addColorStop(0, 'rgba(251, 191, 36, 0.42)');
    auraGrad.addColorStop(0.6, 'rgba(245, 158, 11, 0.24)');
    auraGrad.addColorStop(1, 'rgba(245, 158, 11, 0)');
  } else if (visual.skinId === 'winter_citadel') {
    auraGrad.addColorStop(0, 'rgba(224, 242, 254, 0.44)');
    auraGrad.addColorStop(0.58, 'rgba(248, 113, 113, 0.24)');
    auraGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
  } else if (isOwn) {
    auraGrad.addColorStop(0, 'rgba(250, 204, 21, 0.34)');
    auraGrad.addColorStop(0.62, 'rgba(52, 211, 153, 0.22)');
    auraGrad.addColorStop(1, 'rgba(52, 211, 153, 0)');
  } else if (isSelected) {
    auraGrad.addColorStop(0, 'rgba(125, 211, 252, 0.48)');
    auraGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
  } else {
    auraGrad.addColorStop(0, 'rgba(56, 189, 248, 0.24)');
    auraGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
  }
  ctx.fillStyle = auraGrad;
  ctx.beginPath();
  ctx.arc(0, 0, auraR, 0, Math.PI * 2);
  ctx.fill();

  // Selection or Own-Base crisp outer beacon ring
  if (isOwn || isSelected) {
    ctx.strokeStyle = isOwn ? 'rgba(253, 224, 71, 0.94)' : 'rgba(186, 230, 253, 0.95)';
    ctx.lineWidth = isSelected ? 3.2 : 2.4;
    ctx.setLineDash([10, 7]);
    ctx.beginPath();
    ctx.arc(0, 4, baseR + 16 + Math.sin(time * 3) * 2.5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  let tagY = -(baseR + 22);

  if (sprite) {
    // High-resolution illustrated 2026 underwater citadel blended smoothly into the seabed
    const drawSize = visual.isSkin ? 226 : 144 + effectiveTier * 18;
    const bob = Math.sin(time * 1.4 + (x + y) * 0.005) * 1.8;

    // Deep seabed ambient shadow beneath the coral reef island
    ctx.fillStyle = 'rgba(2, 14, 30, 0.42)';
    ctx.beginPath();
    ctx.ellipse(0, drawSize * 0.22, drawSize * 0.42, drawSize * 0.24, 0, 0, Math.PI * 2);
    ctx.fill();

    // Subtle sunlit shimmer ripple ring around island shore
    ctx.strokeStyle =
      visual.skinId === 'poseidon_palace'
        ? 'rgba(253, 224, 71, 0.48)'
        : visual.skinId === 'winter_citadel'
        ? 'rgba(224, 242, 254, 0.48)'
        : isOwn
        ? 'rgba(254, 240, 138, 0.34)'
        : 'rgba(186, 230, 253, 0.25)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(
      0,
      drawSize * 0.14,
      drawSize * 0.44 + Math.sin(time * 2.2 + x) * 2.5,
      drawSize * 0.27 + Math.sin(time * 2.2 + x) * 1.5,
      0,
      0,
      Math.PI * 2
    );
    ctx.stroke();

    ctx.drawImage(sprite, -drawSize / 2, -drawSize / 2 - 6 + bob, drawSize, drawSize);
    tagY = -drawSize * 0.5 - 16;
  } else {
    // Procedural fallback while high-res sprites decode
    const rockGrad = ctx.createRadialGradient(-10, -10, 8, 0, 6, baseR + 6);
    rockGrad.addColorStop(0, '#38bdf8');
    rockGrad.addColorStop(0.45, '#0e7490');
    rockGrad.addColorStop(1, '#082f49');
    ctx.fillStyle = rockGrad;
    ctx.beginPath();
    ctx.ellipse(0, 10, baseR + 5, baseR * 0.66, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(186, 230, 253, 0.45)';
    ctx.lineWidth = 2;
    ctx.stroke();

    const keepW = 44 + effectiveTier * 8;
    const keepH = 34 + effectiveTier * 7;
    const domeR = 14 + effectiveTier * 3;
    ctx.fillStyle =
      visual.skinId === 'poseidon_palace'
        ? '#b45309'
        : visual.skinId === 'winter_citadel'
        ? '#dc2626'
        : isOwn
        ? '#0f766e'
        : '#0284c7';
    ctx.beginPath();
    ctx.roundRect(-keepW / 2, -keepH + 10, keepW, keepH, 11);
    ctx.fill();
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(0, -keepH + 10, domeR, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    tagY = -keepH - domeR - 18;
  }

  // Friendly patrolling miniature Fish Guardian swimming around its own Citadel
  const orbitAng = time * 0.9 + (x + y) * 0.004;
  const gx = Math.cos(orbitAng) * (baseR + 16);
  const gy = 10 + Math.sin(orbitAng) * (baseR * 0.56);
  ctx.save();
  ctx.translate(gx, gy);
  ctx.scale(0.48, 0.48);
  drawCustomizedPlayerFish(
    ctx,
    0,
    0,
    Math.atan2(Math.cos(orbitAng) * 0.56, -Math.sin(orbitAng)),
    time * 7,
    0,
    0,
    entry.appearance,
    time
  );
  ctx.restore();

  // CLEAR FLOATING LEVEL CREST & NICKNAME PLATE ABOVE THE BASE
  const lvlText = isPl ? `POZ. ${lvl}` : `LV. ${lvl}`;
  const nameText = entry.playerName;

  ctx.font = '700 13px "Fredoka", system-ui, sans-serif';
  const nameW = ctx.measureText(nameText).width;
  ctx.font = '700 12px "JetBrains Mono", monospace';
  const lvlW = ctx.measureText(lvlText).width;

  const badgeW = Math.max(96, nameW + lvlW + 30);
  const badgeH = 26;
  const badgeX = -badgeW / 2;
  const badgeY = tagY - badgeH / 2;

  ctx.fillStyle = isOwn ? 'rgba(6, 78, 59, 0.92)' : 'rgba(4, 26, 48, 0.88)';
  ctx.strokeStyle = isOwn
    ? 'rgba(253, 224, 71, 0.95)'
    : isSelected
    ? 'rgba(125, 211, 252, 0.95)'
    : 'rgba(255, 255, 255, 0.45)';
  ctx.lineWidth = isOwn || isSelected ? 2 : 1.25;
  ctx.beginPath();
  ctx.roundRect(badgeX, badgeY, badgeW, badgeH, 13);
  ctx.fill();
  ctx.stroke();

  // Level highlight capsule inside the crest
  const lvlPillW = lvlW + 12;
  ctx.fillStyle = isOwn ? '#fde047' : '#38bdf8';
  ctx.beginPath();
  ctx.roundRect(badgeX + 3, badgeY + 3, lvlPillW, badgeH - 6, 10);
  ctx.fill();

  ctx.fillStyle = '#04192e';
  ctx.font = '700 11px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(lvlText, badgeX + 3 + lvlPillW / 2, tagY + 0.5);

  ctx.fillStyle = '#ffffff';
  ctx.font = '700 12.5px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(nameText, badgeX + lvlPillW + 10, tagY + 0.5);

  if (isOwn) {
    ctx.fillStyle = '#fef08a';
    ctx.font = '700 10px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(isPl ? 'TWOJA BAZA' : 'YOUR BASE', 0, tagY - 19);
  }

  ctx.restore();
}

export function WorldBasesMapModal({
  language,
  authUser,
  playerName,
  base,
  baseSkin,
  fishProfile,
  appearance,
  onClose,
  onOpenOwnBase,
  onSignInGoogle,
}: WorldBasesMapModalProps) {
  const isPl = language === 'pl';
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const decorRef = useRef<WorldDecorProp[]>(buildWorldDecorProps());
  const atlasRef = useRef<WorldSpriteAtlas>({
    oceanTileImg: null,
    oceanPattern: null,
    featheredBases: {},
  });

  const [bases, setBases] = useState<WorldBaseEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [selectedBaseId, setSelectedBaseId] = useState<string | null>(null);
  const [directoryOpen, setDirectoryOpen] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [cardImgFailed, setCardImgFailed] = useState(false);

  // Live swimming fish & smooth camera state in refs for 60fps canvas animation
  const basesRef = useRef<WorldBaseEntry[]>([]);
  basesRef.current = bases;
  const selectedIdRef = useRef<string | null>(null);
  selectedIdRef.current = selectedBaseId;
  const appearanceRef = useRef(appearance);
  appearanceRef.current = appearance;

  const swimmerRef = useRef({
    x: WORLD_MAP_WIDTH * 0.5,
    y: WORLD_MAP_HEIGHT * 0.5,
    angle: 0,
    targetX: null as number | null,
    targetY: null as number | null,
    initialized: false,
  });

  const cameraRef = useRef({
    x: WORLD_MAP_WIDTH * 0.5,
    y: WORLD_MAP_HEIGHT * 0.5,
    followSwimmer: true,
  });

  const keysRef = useRef<Set<string>>(new Set());
  const dragRef = useRef({
    active: false,
    moved: false,
    startX: 0,
    startY: 0,
    camStartX: 0,
    camStartY: 0,
  });
  const ripplesRef = useRef<ClickRipple[]>([]);
  const [hudCoords, setHudCoords] = useState({
    x: Math.round(WORLD_MAP_WIDTH * 0.5),
    y: Math.round(WORLD_MAP_HEIGHT * 0.5),
  });

  const ownBase = useMemo(() => bases.find((b) => b.isOwn) ?? null, [bases]);
  const selectedBase = useMemo(
    () => bases.find((b) => b.id === selectedBaseId) ?? null,
    [bases, selectedBaseId]
  );

  const sortedDirectory = useMemo(
    () =>
      [...bases].sort(
        (a, b) =>
          b.baseLevel - a.baseLevel ||
          b.defensePower - a.defensePower ||
          a.playerName.localeCompare(b.playerName)
      ),
    [bases]
  );

  useEffect(() => {
    setCardImgFailed(false);
  }, [selectedBaseId]);

  // Preload & build feathered high-resolution World Map citadel sprites (5 tiers + purchasable skins)
  useEffect(() => {
    let active = true;

    const tileImg = new Image();
    tileImg.decoding = 'async';
    tileImg.referrerPolicy = 'no-referrer';
    tileImg.onload = () => {
      if (!active) return;
      atlasRef.current.oceanTileImg = tileImg;
      atlasRef.current.oceanPattern = null;
    };
    tileImg.src = WORLD_OCEAN_TILE_URL;

    const spriteEntries: { key: string; url: string }[] = [
      ...([1, 2, 3, 4, 5] as BaseVisualTier[]).map((tier) => ({
        key: `tier_${tier}`,
        url: BASE_TIER_VISUALS[tier].imageSrc,
      })),
      ...PURCHASABLE_BASE_SKIN_IDS.map((skinId) => ({
        key: `skin_${skinId}`,
        url: BASE_SKIN_DEFS[skinId].imageSrc,
      })),
    ];

    spriteEntries.forEach(({ key, url }) => {
      const img = new Image();
      img.decoding = 'async';
      img.referrerPolicy = 'no-referrer';
      img.onload = () => {
        if (!active) return;
        atlasRef.current.featheredBases[key] = buildFeatheredBaseSprite(img);
      };
      img.src = url;
    });

    return () => {
      active = false;
    };
  }, []);

  const loadAndSyncBases = useCallback(async () => {
    setLoading(true);
    setSyncError(null);

    try {
      const fetched = await fetchWorldBases(authUser?.uid ?? null);
      let merged = [...fetched];

      if (authUser && authUser.emailVerified) {
        const syncedOwn = await syncOwnWorldBaseToCloud(
          authUser,
          { playerName, base, baseSkin, fishProfile, appearance },
          fetched
        );
        if (syncedOwn) {
          merged = [
            syncedOwn,
            ...fetched.filter((item) => item.uid !== authUser.uid),
          ];
        }
      } else {
        const localOwn = buildLocalOwnWorldBase(
          { playerName, base, baseSkin, fishProfile, appearance },
          fetched,
          authUser?.uid ?? null
        );
        merged = [localOwn, ...fetched];
      }

      setBases(merged);

      const own = merged.find((b) => b.isOwn);
      if (own && !swimmerRef.current.initialized) {
        swimmerRef.current.x = own.worldX;
        swimmerRef.current.y = own.worldY + 110;
        swimmerRef.current.targetX = null;
        swimmerRef.current.targetY = null;
        swimmerRef.current.initialized = true;
        cameraRef.current.x = own.worldX;
        cameraRef.current.y = own.worldY;
        cameraRef.current.followSwimmer = true;
        setHudCoords({ x: own.worldX, y: own.worldY });
      }
    } catch (err) {
      console.error('World bases load/sync error:', err);
      setSyncError(
        isPl
          ? 'Nie udało się wczytać wszystkich baz z chmury — pokazano lokalną bazę.'
          : 'Could not load all cloud bases — showing local base.'
      );
      const fallbackOwn = buildLocalOwnWorldBase(
        { playerName, base, baseSkin, fishProfile, appearance },
        [],
        authUser?.uid ?? null
      );
      setBases([fallbackOwn]);
      if (!swimmerRef.current.initialized) {
        swimmerRef.current.x = fallbackOwn.worldX;
        swimmerRef.current.y = fallbackOwn.worldY + 110;
        swimmerRef.current.initialized = true;
        cameraRef.current.x = fallbackOwn.worldX;
        cameraRef.current.y = fallbackOwn.worldY;
      }
    } finally {
      setLoading(false);
    }
  }, [authUser, playerName, base, baseSkin, fishProfile, appearance, isPl]);

  useEffect(() => {
    void loadAndSyncBases();
  }, [loadAndSyncBases]);

  // Keyboard navigation + Escape to close
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (selectedIdRef.current) {
          setSelectedBaseId(null);
        } else if (directoryOpen) {
          setDirectoryOpen(false);
        } else {
          onClose();
        }
        return;
      }
      const k = e.key.toLowerCase();
      if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) {
        keysRef.current.add(k);
        cameraRef.current.followSwimmer = true;
        swimmerRef.current.targetX = null;
        swimmerRef.current.targetY = null;
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current.delete(e.key.toLowerCase());
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [onClose, directoryOpen]);

  // 60FPS Peaceful Underwater World Canvas Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let lastTime = performance.now();
    let hudSyncAccum = 0;

    const renderFrame = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      const t = now / 1000;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const vw = Math.max(320, canvas.clientWidth || window.innerWidth);
      const vh = Math.max(320, canvas.clientHeight || window.innerHeight);
      const tw = Math.round(vw * dpr);
      const th = Math.round(vh * dpr);
      if (canvas.width !== tw || canvas.height !== th) {
        canvas.width = tw;
        canvas.height = th;
      }

      // 1. Update peaceful swimming fish position
      const swim = swimmerRef.current;
      const keys = keysRef.current;
      let kx = 0;
      let ky = 0;
      if (keys.has('w') || keys.has('arrowup')) ky -= 1;
      if (keys.has('s') || keys.has('arrowdown')) ky += 1;
      if (keys.has('a') || keys.has('arrowleft')) kx -= 1;
      if (keys.has('d') || keys.has('arrowright')) kx += 1;

      const speed = 390;
      if (kx !== 0 || ky !== 0) {
        const len = Math.hypot(kx, ky);
        const vx = (kx / len) * speed;
        const vy = (ky / len) * speed;
        swim.x = Math.max(80, Math.min(WORLD_MAP_WIDTH - 80, swim.x + vx * dt));
        swim.y = Math.max(80, Math.min(WORLD_MAP_HEIGHT - 80, swim.y + vy * dt));
        swim.angle = Math.atan2(vy, vx);
      } else if (swim.targetX !== null && swim.targetY !== null) {
        const dx = swim.targetX - swim.x;
        const dy = swim.targetY - swim.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 14) {
          const step = Math.min(dist, speed * dt);
          swim.x = Math.max(
            80,
            Math.min(WORLD_MAP_WIDTH - 80, swim.x + (dx / dist) * step)
          );
          swim.y = Math.max(
            80,
            Math.min(WORLD_MAP_HEIGHT - 80, swim.y + (dy / dist) * step)
          );
          swim.angle = Math.atan2(dy, dx);
        } else {
          swim.targetX = null;
          swim.targetY = null;
        }
      }

      // 2. Smooth camera tracking
      const cam = cameraRef.current;
      if (cam.followSwimmer && !dragRef.current.active) {
        cam.x += (swim.x - cam.x) * Math.min(1, dt * 5.2);
        cam.y += (swim.y - cam.y) * Math.min(1, dt * 5.2);
      }
      cam.x = Math.max(vw * 0.5, Math.min(WORLD_MAP_WIDTH - vw * 0.5, cam.x));
      cam.y = Math.max(vh * 0.5, Math.min(WORLD_MAP_HEIGHT - vh * 0.5, cam.y));
      if (WORLD_MAP_WIDTH <= vw) cam.x = WORLD_MAP_WIDTH * 0.5;
      if (WORLD_MAP_HEIGHT <= vh) cam.y = WORLD_MAP_HEIGHT * 0.5;

      const camLeft = cam.x - vw * 0.5;
      const camTop = cam.y - vh * 0.5;

      hudSyncAccum += dt;
      if (hudSyncAccum >= 0.25) {
        hudSyncAccum = 0;
        setHudCoords({ x: Math.round(cam.x), y: Math.round(cam.y) });
      }

      // 3. Draw Lush High-Res Textured 4-Biome Underwater Ocean Terrain
      ctx.save();
      ctx.scale(dpr, dpr);

      const bgGrad = ctx.createLinearGradient(0, 0, 0, vh);
      bgGrad.addColorStop(0, '#07426d');
      bgGrad.addColorStop(0.5, '#053154');
      bgGrad.addColorStop(1, '#03203a');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, vw, vh);

      ctx.save();
      ctx.translate(-camLeft, -camTop);

      // Seamless high-res ocean floor seabed tile pattern
      const atlas = atlasRef.current;
      if (atlas.oceanTileImg && !atlas.oceanPattern) {
        atlas.oceanPattern = ctx.createPattern(atlas.oceanTileImg, 'repeat');
      }
      if (atlas.oceanPattern) {
        ctx.save();
        ctx.globalAlpha = 0.72;
        const tileScale = 0.65;
        ctx.scale(tileScale, tileScale);
        ctx.fillStyle = atlas.oceanPattern;
        ctx.fillRect(
          Math.floor(camLeft / tileScale) - 10,
          Math.floor(camTop / tileScale) - 10,
          Math.ceil(vw / tileScale) + 20,
          Math.ceil(vh / tileScale) + 20
        );
        ctx.restore();
      }

      // Soft biome color washes across the 4 huge ocean quadrants
      const drawBiomeWash = (
        cx: number,
        cy: number,
        r: number,
        inner: string,
        outer: string
      ) => {
        const g = ctx.createRadialGradient(cx, cy, 120, cx, cy, r);
        g.addColorStop(0, inner);
        g.addColorStop(1, outer);
        ctx.fillStyle = g;
        ctx.fillRect(
          Math.max(camLeft, cx - r),
          Math.max(camTop, cy - r),
          Math.min(vw + r, r * 2),
          Math.min(vh + r, r * 2)
        );
      };

      drawBiomeWash(1500, 1000, 1800, 'rgba(34, 211, 238, 0.2)', 'rgba(34, 211, 238, 0)');
      drawBiomeWash(4500, 1000, 1800, 'rgba(186, 230, 253, 0.22)', 'rgba(186, 230, 253, 0)');
      drawBiomeWash(1500, 3000, 1800, 'rgba(45, 212, 191, 0.16)', 'rgba(45, 212, 191, 0)');
      drawBiomeWash(4500, 3000, 1800, 'rgba(99, 102, 241, 0.18)', 'rgba(99, 102, 241, 0)');

      // Subtle seabed nautical coordinate grid lines
      const gridStep = 400;
      const startGX = Math.max(0, Math.floor(camLeft / gridStep) * gridStep);
      const endGX = Math.min(WORLD_MAP_WIDTH, camLeft + vw + gridStep);
      const startGY = Math.max(0, Math.floor(camTop / gridStep) * gridStep);
      const endGY = Math.min(WORLD_MAP_HEIGHT, camTop + vh + gridStep);
      ctx.strokeStyle = 'rgba(186, 230, 253, 0.08)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let gx = startGX; gx <= endGX; gx += gridStep) {
        ctx.moveTo(gx, Math.max(0, camTop));
        ctx.lineTo(gx, Math.min(WORLD_MAP_HEIGHT, camTop + vh));
      }
      for (let gy = startGY; gy <= endGY; gy += gridStep) {
        ctx.moveTo(Math.max(0, camLeft), gy);
        ctx.lineTo(Math.min(WORLD_MAP_WIDTH, camLeft + vw), gy);
      }
      ctx.stroke();

      // World Ocean Boundary Reef Border
      ctx.strokeStyle = 'rgba(125, 211, 252, 0.35)';
      ctx.lineWidth = 6;
      ctx.strokeRect(40, 40, WORLD_MAP_WIDTH - 80, WORLD_MAP_HEIGHT - 80);

      // 4. Viewport-culled peaceful seabed landmarks & flora
      for (const prop of decorRef.current) {
        if (
          prop.x < camLeft - 90 ||
          prop.x > camLeft + vw + 90 ||
          prop.y < camTop - 90 ||
          prop.y > camTop + vh + 90
        ) {
          continue;
        }
        ctx.save();
        ctx.translate(prop.x, prop.y);
        ctx.scale(prop.scale, prop.scale);

        if (prop.kind === 'coral') {
          ctx.fillStyle = 'rgba(2, 24, 46, 0.35)';
          ctx.beginPath();
          ctx.ellipse(0, 14, 24, 10, 0, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = prop.tint;
          ctx.globalAlpha = 0.78;
          ctx.beginPath();
          ctx.arc(-10, 2, 11, 0, Math.PI * 2);
          ctx.arc(9, 4, 9, 0, Math.PI * 2);
          ctx.arc(0, -6, 12, 0, Math.PI * 2);
          ctx.fill();
        } else if (prop.kind === 'kelp') {
          const sway = Math.sin(t * 1.6 + prop.phase) * 9;
          ctx.strokeStyle = 'rgba(52, 211, 153, 0.55)';
          ctx.lineWidth = 5;
          ctx.lineCap = 'round';
          for (const ox of [-8, 0, 8]) {
            ctx.beginPath();
            ctx.moveTo(ox, 20);
            ctx.quadraticCurveTo(ox + sway, 0, ox + sway * 1.2, -24);
            ctx.stroke();
          }
        } else if (prop.kind === 'clam') {
          ctx.fillStyle = 'rgba(125, 211, 252, 0.45)';
          ctx.beginPath();
          ctx.ellipse(0, 6, 18, 10, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#fef9c3';
          ctx.beginPath();
          ctx.arc(0, 2, 6, 0, Math.PI * 2);
          ctx.fill();
        } else if (prop.kind === 'ice') {
          ctx.fillStyle = 'rgba(224, 242, 254, 0.38)';
          ctx.beginPath();
          ctx.moveTo(0, -24);
          ctx.lineTo(15, 10);
          ctx.lineTo(-15, 10);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
          ctx.lineWidth = 1.4;
          ctx.stroke();
        } else if (prop.kind === 'anchor') {
          ctx.strokeStyle = 'rgba(148, 163, 184, 0.42)';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(0, -14);
          ctx.lineTo(0, 14);
          ctx.moveTo(-10, -6);
          ctx.lineTo(10, -6);
          ctx.arc(0, 8, 10, 0.15 * Math.PI, 0.85 * Math.PI);
          ctx.stroke();
        } else {
          // Peaceful drifting translucent jellyfish
          const bob = Math.sin(t * 2 + prop.phase) * 8;
          ctx.fillStyle = 'rgba(216, 180, 254, 0.42)';
          ctx.beginPath();
          ctx.arc(0, bob, 11, Math.PI, 0);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      }

      // 5. Swim Destination Click Ripples
      for (let i = ripplesRef.current.length - 1; i >= 0; i--) {
        const rip = ripplesRef.current[i];
        rip.age += dt;
        if (rip.age >= 0.9) {
          ripplesRef.current.splice(i, 1);
          continue;
        }
        const p = rip.age / 0.9;
        ctx.strokeStyle = `rgba(186, 230, 253, ${(1 - p) * 0.85})`;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(rip.x, rip.y, 10 + p * 36, 0, Math.PI * 2);
        ctx.stroke();
      }

      // 6. Render All Player Bases (viewport-culled, sorted by Y for natural depth!)
      const visibleBases = basesRef.current
        .filter(
          (b) =>
            b.worldX >= camLeft - 240 &&
            b.worldX <= camLeft + vw + 240 &&
            b.worldY >= camTop - 240 &&
            b.worldY <= camTop + vh + 240
        )
        .sort((a, b) => a.worldY - b.worldY);

      for (const b of visibleBases) {
        drawWorldCitadel(ctx, b, t, b.id === selectedIdRef.current, isPl, atlas);
      }

      // 7. Render the Exploring Player's Customized Fish
      ctx.save();
      ctx.translate(swim.x, swim.y);
      // Soft spotlight ring beneath player's swimming fish
      const fishGlow = ctx.createRadialGradient(0, 0, 6, 0, 0, 38);
      fishGlow.addColorStop(0, 'rgba(254, 240, 138, 0.34)');
      fishGlow.addColorStop(1, 'rgba(254, 240, 138, 0)');
      ctx.fillStyle = fishGlow;
      ctx.beginPath();
      ctx.arc(0, 0, 38, 0, Math.PI * 2);
      ctx.fill();

      drawCustomizedPlayerFish(
        ctx,
        0,
        0,
        swim.angle,
        t * 9,
        0,
        0,
        appearanceRef.current,
        t
      );
      ctx.restore();

      ctx.restore();
      ctx.restore();

      rafId = requestAnimationFrame(renderFrame);
    };

    rafId = requestAnimationFrame(renderFrame);
    return () => cancelAnimationFrame(rafId);
  }, [isPl]);

  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    (e.currentTarget as HTMLCanvasElement).setPointerCapture(e.pointerId);
    dragRef.current = {
      active: true,
      moved: false,
      startX: e.clientX,
      startY: e.clientY,
      camStartX: cameraRef.current.x,
      camStartY: cameraRef.current.y,
    };
  };

  const handleCanvasPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    if (Math.hypot(dx, dy) > 7) {
      dragRef.current.moved = true;
      cameraRef.current.followSwimmer = false;
      cameraRef.current.x = dragRef.current.camStartX - dx;
      cameraRef.current.y = dragRef.current.camStartY - dy;
    }
  };

  const handleCanvasPointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const wasDrag = dragRef.current.moved;
    dragRef.current.active = false;
    dragRef.current.moved = false;
    if (wasDrag) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const sx = e.clientX - rect.left;
    const sy = e.clientY - rect.top;
    const worldX = cameraRef.current.x - rect.width * 0.5 + sx;
    const worldY = cameraRef.current.y - rect.height * 0.5 + sy;

    // Check if the click/tap hit a Player Base Citadel
    let clickedBase: WorldBaseEntry | null = null;
    let closestDist = 104;
    for (const b of basesRef.current) {
      const d = Math.hypot(worldX - b.worldX, worldY - b.worldY);
      if (d < closestDist) {
        closestDist = d;
        clickedBase = b;
      }
    }

    if (clickedBase) {
      soundEngine.playUiClick();
      setSelectedBaseId(clickedBase.id);
      cameraRef.current.followSwimmer = false;
      cameraRef.current.x = clickedBase.worldX;
      cameraRef.current.y = clickedBase.worldY;
      return;
    }

    // Otherwise smoothly swim the player's fish to that peaceful ocean spot!
    setSelectedBaseId(null);
    swimmerRef.current.targetX = Math.max(80, Math.min(WORLD_MAP_WIDTH - 80, worldX));
    swimmerRef.current.targetY = Math.max(80, Math.min(WORLD_MAP_HEIGHT - 80, worldY));
    cameraRef.current.followSwimmer = true;
    ripplesRef.current.push({ x: worldX, y: worldY, age: 0 });
  };

  const focusBase = (entry: WorldBaseEntry, swimThere = false) => {
    soundEngine.playUiClick();
    setSelectedBaseId(entry.id);
    if (swimThere) {
      swimmerRef.current.targetX = entry.worldX;
      swimmerRef.current.targetY = Math.min(WORLD_MAP_HEIGHT - 100, entry.worldY + 95);
      cameraRef.current.followSwimmer = true;
    } else {
      cameraRef.current.followSwimmer = false;
      cameraRef.current.x = entry.worldX;
      cameraRef.current.y = entry.worldY;
    }
    setHudCoords({ x: entry.worldX, y: entry.worldY });
  };

  const handleMinimapClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const rx = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const ry = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    const wx = rx * WORLD_MAP_WIDTH;
    const wy = ry * WORLD_MAP_HEIGHT;
    cameraRef.current.followSwimmer = false;
    cameraRef.current.x = wx;
    cameraRef.current.y = wy;
    setHudCoords({ x: Math.round(wx), y: Math.round(wy) });
  };

  const handleGoogleSignIn = async () => {
    setSigningIn(true);
    try {
      await onSignInGoogle();
    } finally {
      setSigningIn(false);
    }
  };

  const biomeLabel = getBiomeInfo(hudCoords.x, hudCoords.y, isPl);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={isPl ? 'Mapa Świata — Bazy Graczy' : 'World Map — Player Bases'}
      className="fixed inset-0 z-50 overflow-hidden bg-[#03203a] select-none"
    >
      {/* FULL-SCREEN PEACEFUL OCEAN CANVAS */}
      <canvas
        ref={canvasRef}
        onPointerDown={handleCanvasPointerDown}
        onPointerMove={handleCanvasPointerMove}
        onPointerUp={handleCanvasPointerUp}
        className="block h-full w-full cursor-grab active:cursor-grabbing touch-none"
      />

      {/* TOP FLOATING HUD BAR */}
      <div className="pointer-events-none fixed inset-x-0 top-0 z-20 flex flex-wrap items-start justify-between gap-3 p-3 sm:p-4 safe-top">
        {/* Top-Left: Back Pearl + Current Biome & Coordinates */}
        <div className="pointer-events-auto flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              soundEngine.playUiClick();
              onClose();
            }}
            aria-label={isPl ? 'Wróć do menu' : 'Back to menu'}
            className="pearl-orb pearl-moon flex h-11 w-11 shrink-0 items-center justify-center text-slate-950 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-200"
          >
            <ArrowLeft className="relative z-10 h-5 w-5 stroke-[2.5]" />
          </button>

          <div className="rounded-2xl border border-white/20 bg-[#041d35]/80 px-3.5 py-2 backdrop-blur-md">
            <div className="flex items-center gap-2">
              <Compass className="h-4 w-4 text-cyan-300 shrink-0" />
              <span className="font-display text-sm sm:text-base font-bold text-[#fef3c7] whitespace-nowrap">
                {isPl ? 'Mapa Świata · Bazy Graczy' : 'World Map · Player Bases'}
              </span>
            </div>
            <div className="mt-0.5 flex flex-wrap items-center gap-x-2 text-[11px] font-semibold text-sky-100/90">
              <span>{biomeLabel}</span>
              <span aria-hidden="true" className="text-sky-200/45">·</span>
              <span className="font-mono-tabular">
                X:{hudCoords.x} Y:{hudCoords.y}
              </span>
              <span aria-hidden="true" className="text-sky-200/45">·</span>
              <span className="font-mono-tabular text-emerald-300">
                {isPl ? `Baz: ${bases.length}` : `Bases: ${bases.length}`}
              </span>
            </div>
          </div>
        </div>

        {/* Top-Right: Pearl Controls + Live Minimap Radar */}
        <div className="pointer-events-auto flex flex-col items-end gap-2.5 ml-auto">
          <div className="flex items-center gap-2.5">
            {ownBase && (
              <button
                type="button"
                onClick={() => focusBase(ownBase, true)}
                title={isPl ? 'Wróć do mojej bazy' : 'Go to my base'}
                className="group flex flex-col items-center gap-1 cursor-pointer focus-visible:outline-none"
              >
                <span className="pearl-orb pearl-emerald flex h-11 w-11 items-center justify-center text-slate-950">
                  <MapPin className="relative z-10 h-5 w-5 stroke-[2.3]" />
                </span>
                <span className="pearl-label-shadow font-display text-[10px] font-bold text-white whitespace-nowrap">
                  {isPl ? 'Moja Baza' : 'My Base'}
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                soundEngine.playUiClick();
                setDirectoryOpen((prev) => !prev);
              }}
              title={isPl ? 'Lista wszystkich baz graczy i ich poziomów' : 'List all player bases'}
              className="group flex flex-col items-center gap-1 cursor-pointer focus-visible:outline-none"
            >
              <span className="pearl-orb pearl-amber flex h-11 w-11 items-center justify-center text-slate-950">
                <List className="relative z-10 h-5 w-5 stroke-[2.3]" />
              </span>
              <span className="pearl-label-shadow font-display text-[10px] font-bold text-white whitespace-nowrap">
                {isPl ? 'Lista Baz' : 'Bases'}
              </span>
            </button>

            <button
              type="button"
              disabled={loading}
              onClick={() => {
                soundEngine.playUiClick();
                void loadAndSyncBases();
              }}
              title={isPl ? 'Odśwież bazy graczy' : 'Refresh player bases'}
              className="group flex flex-col items-center gap-1 cursor-pointer disabled:opacity-60 focus-visible:outline-none"
            >
              <span className="pearl-orb pearl-frost flex h-11 w-11 items-center justify-center text-slate-950">
                <RefreshCw
                  className={`relative z-10 h-5 w-5 stroke-[2.3] ${
                    loading ? 'animate-spin' : ''
                  }`}
                />
              </span>
              <span className="pearl-label-shadow font-display text-[10px] font-bold text-white whitespace-nowrap">
                {isPl ? 'Odśwież' : 'Refresh'}
              </span>
            </button>
          </div>

          {/* Interactive Ocean Radar Minimap (Desktop / Tablet) */}
          <div
            onClick={handleMinimapClick}
            title={isPl ? 'Kliknij radar, aby przejść w ten rejon oceanu' : 'Click radar to jump to that ocean sector'}
            className="relative hidden sm:block h-[106px] w-[160px] overflow-hidden rounded-2xl border border-white/25 bg-[#03182b]/85 shadow-lg backdrop-blur-md cursor-crosshair"
          >
            {/* Subtle quadrant lines */}
            <div className="pointer-events-none absolute inset-x-0 top-1/2 h-px bg-white/10" />
            <div className="pointer-events-none absolute inset-y-0 left-1/2 w-px bg-white/10" />

            {/* Every base dot on the minimap */}
            {bases.map((b) => (
              <span
                key={b.id}
                style={{
                  left: `${(b.worldX / WORLD_MAP_WIDTH) * 100}%`,
                  top: `${(b.worldY / WORLD_MAP_HEIGHT) * 100}%`,
                }}
                className={`pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full ${
                  b.isOwn
                    ? 'h-2.5 w-2.5 bg-amber-300 ring-2 ring-emerald-300'
                    : 'h-2 w-2 bg-cyan-300'
                }`}
              />
            ))}

            {/* Camera center marker */}
            <span
              style={{
                left: `${(hudCoords.x / WORLD_MAP_WIDTH) * 100}%`,
                top: `${(hudCoords.y / WORLD_MAP_HEIGHT) * 100}%`,
              }}
              className="pointer-events-none absolute h-4 w-6 -translate-x-1/2 -translate-y-1/2 rounded border border-white/75"
            />
          </div>
        </div>
      </div>

      {/* GUEST CLOUD PUBLISH PROMPT / STATUS NOTICE */}
      {(!authUser || syncError) && (
        <div className="pointer-events-none fixed inset-x-0 bottom-3 z-20 flex justify-center px-3">
          {!selectedBase && (
            <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-3 rounded-2xl border border-white/20 bg-[#041d35]/85 px-4 py-2 text-xs text-sky-100 backdrop-blur-md">
              {syncError ? (
                <span className="text-amber-200 font-semibold">{syncError}</span>
              ) : (
                <>
                  <span>
                    {isPl
                      ? 'Zaloguj się przez Google, aby inni gracze widzieli Twoją bazę i jej poziom na mapie świata.'
                      : 'Sign in with Google so other players can see your base and level on the World Map.'}
                  </span>
                  <button
                    type="button"
                    disabled={signingIn}
                    onClick={() => void handleGoogleSignIn()}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#fef08a] to-[#facc15] px-3 py-1.5 font-display text-xs font-bold text-slate-950 cursor-pointer whitespace-nowrap"
                  >
                    <LogIn className="h-3.5 w-3.5 shrink-0" />
                    {signingIn
                      ? isPl
                        ? 'Logowanie...'
                        : 'Signing in...'
                      : isPl
                      ? 'Zaloguj Google'
                      : 'Google Sign-In'}
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      )}

      {/* PEACEFUL NAVIGATION HINT (bottom-left on desktop) */}
      {!selectedBase && (
        <div className="pointer-events-none fixed bottom-4 left-4 z-10 hidden lg:block">
          <p className="pearl-label-shadow text-xs font-medium text-sky-100/85">
            {isPl
              ? 'Bez walki · Przeciągnij mapę, kliknij wodę lub użyj WASD · Kliknij dowolną bazę, aby sprawdzić jej poziom'
              : 'Peaceful ocean · Drag map, click water, or use WASD · Click any base to inspect its level'}
          </p>
        </div>
      )}

      {/* SELECTED BASE INSPECTION CARD */}
      {selectedBase && (() => {
        const visual = resolveBaseVisual(selectedBase.baseLevel, selectedBase.baseSkin);
        const visualTitle = isPl ? visual.titlePl : visual.titleEn;
        const visualSubtitle = isPl ? visual.subtitlePl : visual.subtitleEn;
        return (
        <div className="fixed inset-x-0 bottom-4 z-30 flex justify-center px-3 safe-bottom">
          <div className="animate-comic-pop relative flex w-full max-w-lg flex-col gap-3 rounded-3xl border border-white/25 bg-[#05233e]/94 p-4 sm:p-5 text-white shadow-[0_28px_60px_-14px_rgba(2,12,28,0.9)] backdrop-blur-lg">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl border border-white/25 bg-gradient-to-br from-sky-700 to-cyan-950 shadow-md">
                  {!cardImgFailed ? (
                    <img
                      src={visual.imageSrc}
                      alt={visualTitle}
                      referrerPolicy="no-referrer"
                      onError={() => setCardImgFailed(true)}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center">
                      <MiniFishAvatar
                        appearance={selectedBase.appearance}
                        width={52}
                        height={38}
                      />
                    </div>
                  )}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="font-display text-lg font-bold text-[#fef3c7] truncate">
                      {selectedBase.playerName}
                    </h3>
                    <span className="font-mono-tabular text-xs font-bold text-emerald-300 whitespace-nowrap">
                      {selectedBase.isOwn
                        ? isPl
                          ? '· Twoja Baza'
                          : '· Your Base'
                        : isPl
                        ? '· Gracz Online'
                        : '· Online Player'}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs font-semibold text-amber-200/95 truncate">
                    {visualTitle}
                  </p>
                  <p className="mt-0.5 text-[11px] font-medium text-sky-200/85 truncate">
                    {visualSubtitle} ·{' '}
                    <span className="font-mono-tabular">
                      X:{selectedBase.worldX} Y:{selectedBase.worldY}
                    </span>
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedBaseId(null)}
                aria-label={isPl ? 'Zamknij kartę bazy' : 'Close base card'}
                className="pearl-orb pearl-moon flex h-9 w-9 shrink-0 items-center justify-center text-slate-950 cursor-pointer"
              >
                <X className="relative z-10 h-4 w-4 stroke-[2.5]" />
              </button>
            </div>

            {/* Clean Unboxed Stats Grid */}
            <div className="grid grid-cols-4 gap-2 border-y border-white/15 py-2.5 text-center">
              <div>
                <p className="text-[11px] font-medium text-sky-200/80">
                  {isPl ? 'Poziom Bazy' : 'Base Level'}
                </p>
                <p className="mt-0.5 font-mono-tabular text-lg font-bold text-[#fef08a]">
                  {selectedBase.baseLevel}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-medium text-sky-200/80">
                  {isPl ? 'Moc Obrony' : 'Power'}
                </p>
                <p className="mt-0.5 font-mono-tabular text-lg font-bold text-emerald-300">
                  {selectedBase.defensePower.toLocaleString()}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-medium text-sky-200/80">
                  {isPl ? 'Budynki' : 'Buildings'}
                </p>
                <p className="mt-0.5 font-mono-tabular text-lg font-bold text-cyan-200">
                  {selectedBase.buildingsCount}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-medium text-sky-200/80">
                  {isPl ? 'Sojusznicy' : 'Allies'}
                </p>
                <p className="mt-0.5 font-mono-tabular text-lg font-bold text-amber-200">
                  {selectedBase.alliesCount}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-sky-200/90 font-mono-tabular">
                {isPl
                  ? `Poziom Rybki: ${selectedBase.fishLevel}`
                  : `Fish Level: ${selectedBase.fishLevel}`}
              </span>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => focusBase(selectedBase, true)}
                  className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-white/25 bg-white/10 px-3.5 font-display text-xs font-bold text-white hover:bg-white/20 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Navigation className="h-3.5 w-3.5 shrink-0" />
                  {isPl ? 'Płyń tutaj' : 'Swim Here'}
                </button>

                {selectedBase.isOwn && (
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playUiClick();
                      onClose();
                      onOpenOwnBase();
                    }}
                    className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#6ee7b7] to-[#34d399] px-4 font-display text-xs font-bold text-slate-950 cursor-pointer whitespace-nowrap"
                  >
                    <Hammer className="h-3.5 w-3.5 shrink-0" />
                    {isPl ? 'Wejdź do Bazy' : 'Enter Base'}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
        );
      })()}

      {/* SORTABLE PLAYER BASES DIRECTORY SIDEBAR */}
      {directoryOpen && (
        <div className="fixed inset-y-0 right-0 z-40 flex w-full max-w-sm flex-col border-l border-white/20 bg-[#041d35]/95 text-white shadow-2xl backdrop-blur-xl">
          <div className="flex items-center justify-between gap-3 border-b border-white/15 px-4 py-4">
            <div className="flex items-center gap-2">
              <Users className="h-5 w-5 text-cyan-300 shrink-0" />
              <h2 className="font-display text-base font-bold text-[#fef3c7]">
                {isPl
                  ? `Bazy na Mapie (${sortedDirectory.length})`
                  : `Bases on Map (${sortedDirectory.length})`}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setDirectoryOpen(false)}
              aria-label={isPl ? 'Zamknij listę baz' : 'Close bases list'}
              className="pearl-orb pearl-moon flex h-9 w-9 items-center justify-center text-slate-950 cursor-pointer"
            >
              <X className="relative z-10 h-4 w-4 stroke-[2.5]" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-white/10 px-3 py-2">
            {sortedDirectory.map((entry, idx) => (
              <button
                key={entry.id}
                type="button"
                onClick={() => {
                  focusBase(entry, false);
                  setDirectoryOpen(false);
                }}
                className="flex w-full items-center justify-between gap-3 rounded-xl px-2.5 py-2.5 text-left hover:bg-white/10 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="font-mono-tabular text-xs font-bold text-sky-300/80 w-5 shrink-0">
                    {idx + 1}.
                  </span>
                  <MiniFishAvatar
                    appearance={entry.appearance}
                    width={42}
                    height={30}
                    className="rounded-lg"
                  />
                  <div className="min-w-0">
                    <p className="font-display text-sm font-bold text-white truncate">
                      {entry.playerName}
                      {entry.isOwn && (
                        <span className="ml-1.5 text-[11px] font-semibold text-emerald-300">
                          ({isPl ? 'Ty' : 'You'})
                        </span>
                      )}
                    </p>
                    <p className="font-mono-tabular text-[11px] text-sky-200/80">
                      <Shield className="mr-1 inline h-3 w-3 text-emerald-300" />
                      {entry.defensePower.toLocaleString()} · X:{entry.worldX} Y:{entry.worldY}
                    </p>
                  </div>
                </div>

                <span className="font-mono-tabular text-sm font-bold text-[#fef08a] shrink-0 whitespace-nowrap">
                  {isPl ? `Poz. ${entry.baseLevel}` : `Lv.${entry.baseLevel}`}
                </span>
              </button>
            ))}

            {!loading && sortedDirectory.length === 0 && (
              <p className="py-10 text-center text-sm text-sky-200/80">
                {isPl ? 'Brak baz na mapie.' : 'No bases found on the map yet.'}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
