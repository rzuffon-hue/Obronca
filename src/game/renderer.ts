import {
  ActiveBattleAlly,
  AllyVisualEffect,
  AmbientBubble,
  ArenaMetrics,
  BattleAllyKind,
  BloodCloud,
  BouncingShell,
  CaptiveKind,
  ChaseObstacle,
  ChasePickup,
  ChaseState,
  ChestCutsceneState,
  CompanionDrone,
  CoralProp,
  Enemy,
  EnemyFragment,
  FISH_COLOR_PALETTES,
  FishAppearance,
  FishSpeciesId,
  FloatingText,
  FreeRoamHealOrb,
  FreeRoamProp,
  FreeRoamState,
  IceBloodSmear,
  IntroCutsceneState,
  Language,
  OctopusBoss,
  Particle,
  PlayerFish,
  Projectile,
  StageNumber,
  Whirlpool,
  XpPearl,
  isChaseStage,
  isHybridFinalStage,
} from './types';
import { BASE_ALLY_DEFS } from './base';
import { getTranslations } from './i18n';

export interface RenderSceneState {
  metrics: ArenaMetrics;
  stage: StageNumber;
  time: number;
  fortressHp: number;
  fortressMaxHp: number;
  fortressHitFlash: number;
  fortressHealFlash: number;
  screenShake: number;
  player: PlayerFish;
  companionDrones?: CompanionDrone[];
  battleAllies?: ActiveBattleAlly[];
  allyEffects?: AllyVisualEffect[];
  fishAppearance: FishAppearance;
  intro: IntroCutsceneState;
  chest: ChestCutsceneState;
  chase: ChaseState;
  freeRoam?: FreeRoamState;
  projectiles: Projectile[];
  shells: BouncingShell[];
  whirlpools: Whirlpool[];
  enemies: Enemy[];
  boss: OctopusBoss;
  xpPearls: XpPearl[];
  particles: Particle[];
  enemyFragments?: EnemyFragment[];
  bloodClouds?: BloodCloud[];
  iceBloodSmears?: IceBloodSmear[];
  waterBloodTint?: number;
  floatingTexts: FloatingText[];
  ambientBubbles: AmbientBubble[];
  coralProps: CoralProp[];
  showCrosshair: boolean;
  isPlaying: boolean;
  isWinterEventMode?: boolean;
  language: Language;
}

function roundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

export function createCoralProps(metrics: ArenaMetrics): CoralProp[] {
  const props: CoralProp[] = [];
  const palette = [
    { color: '#fb7185', accent: '#fda4af' },
    { color: '#f97316', accent: '#fdba74' },
    { color: '#a855f7', accent: '#d8b4fe' },
    { color: '#14b8a6', accent: '#5eead4' },
    { color: '#eab308', accent: '#fde047' },
    { color: '#ec4899', accent: '#f9a8d4' },
  ];
  const kinds: CoralProp['kind'][] = ['staghorn', 'fan', 'anemone', 'kelp', 'brain'];

  // Left full-height reef wall props
  for (let y = 64; y < metrics.fortressWallY - 30; y += 84) {
    const idx = Math.floor((y * 17) % palette.length);
    const kind = kinds[Math.floor((y * 13) % kinds.length)];
    props.push({
      x: metrics.corridorLeft - 4 - ((y * 7) % 8),
      y: y + ((y * 29) % 24) - 12,
      scale: 0.76 + ((y * 11) % 36) / 100,
      kind,
      color: kind === 'kelp' ? '#10b981' : palette[idx].color,
      accent: kind === 'kelp' ? '#6ee7b7' : palette[idx].accent,
      side: 'left',
      phase: (y * 0.03) % (Math.PI * 2),
    });
  }

  // Right full-height reef wall props
  for (let y = 90; y < metrics.fortressWallY - 30; y += 88) {
    const idx = Math.floor((y * 23 + 3) % palette.length);
    const kind = kinds[Math.floor((y * 19 + 1) % kinds.length)];
    props.push({
      x: metrics.corridorRight + 4 + ((y * 5) % 8),
      y: y + ((y * 31) % 24) - 12,
      scale: 0.74 + ((y * 13) % 36) / 100,
      kind,
      color: kind === 'kelp' ? '#0d9488' : palette[idx].color,
      accent: kind === 'kelp' ? '#5eead4' : palette[idx].accent,
      side: 'right',
      phase: (y * 0.04) % (Math.PI * 2),
    });
  }

  return props;
}

export function createAmbientBubbles(metrics: ArenaMetrics): AmbientBubble[] {
  const count = Math.max(48, Math.min(110, Math.round((metrics.width * metrics.height) / 14000)));
  const bubbles: AmbientBubble[] = [];
  for (let i = 0; i < count; i++) {
    bubbles.push({
      x: Math.random() * metrics.width,
      y: Math.random() * metrics.height,
      r: 1.6 + Math.random() * 4.4,
      speed: 22 + Math.random() * 44,
      wobble: Math.random() * Math.PI * 2,
      alpha: 0.14 + Math.random() * 0.32,
      glow: i % 4 === 0,
    });
  }
  return bubbles;
}

export function renderScene(
  ctx: CanvasRenderingContext2D,
  scene: RenderSceneState
): void {
  const { metrics } = scene;
  ctx.save();

  if (scene.screenShake > 0.2) {
    const sx = (Math.random() - 0.5) * scene.screenShake * 2;
    const sy = (Math.random() - 0.5) * scene.screenShake * 2;
    ctx.translate(sx, sy);
  }

  if (scene.freeRoam && scene.freeRoam.active) {
    renderFreeRoamScene(ctx, scene, scene.freeRoam);
    ctx.restore();
    return;
  }

  const chaseScroll = scene.chase.active ? scene.chase.scrollOffset : 0;
  const chaseStage = isChaseStage(scene.stage);
  const hybridStage = isHybridFinalStage(scene.stage);
  const isWinter = Boolean(scene.isWinterEventMode);

  if (isWinter) {
    drawIceRinkBackdrop(ctx, metrics, scene.time);
    if (scene.iceBloodSmears && scene.iceBloodSmears.length > 0) {
      drawIceBloodSmears(ctx, scene.iceBloodSmears);
    }
  } else {
    drawWaterBackdrop(ctx, metrics, scene.stage, scene.time, chaseScroll);
    drawBackgroundReefSilhouettes(ctx, metrics, scene.stage, scene.time, chaseScroll);
    drawWaterBloodTint(ctx, metrics, scene.waterBloodTint ?? 0, scene.time);
    drawAmbientBubbles(ctx, scene.ambientBubbles, scene.time);
  }

  // Swirling underwater crimson blood clouds billowing behind actors
  if (!isWinter && scene.bloodClouds && scene.bloodClouds.length > 0) {
    drawBloodClouds(ctx, scene.bloodClouds, scene.time);
  }

  // Whirlpools behind enemies so suction reads cleanly
  for (const wp of scene.whirlpools) {
    drawWhirlpool(ctx, wp, scene.time);
  }

  // Left & Right full-height biome corridor walls (frozen festive walls in Winter Event!)
  if (isWinter) {
    drawIceCorridorWalls(ctx, metrics, scene.time);
  } else {
    drawCorridorWalls(
      ctx,
      metrics,
      scene.coralProps,
      scene.stage,
      scene.time,
      chaseScroll
    );
  }

  // Full-width Fortress Bastion across the bottom
  if (!chaseStage && !hybridStage && !scene.chase.active) {
    if (isWinter) {
      drawIceFortress(
        ctx,
        metrics,
        scene.fortressHp,
        scene.fortressMaxHp,
        scene.fortressHitFlash,
        scene.fortressHealFlash,
        scene.time
      );
    } else {
      drawCoralFortress(
        ctx,
        metrics,
        scene.fortressHp,
        scene.fortressMaxHp,
        scene.fortressHitFlash,
        scene.fortressHealFlash,
        scene.stage,
        scene.time
      );
    }
  }

  // High-Speed Arcade Chase Entities (Stages 7-9 + Stage 10 Hybrid Chase)
  if (scene.chase.active) {
    drawChaseSpeedLines(ctx, metrics, scene.chase, scene.stage, scene.time);

    for (const obs of scene.chase.obstacles) {
      drawChaseObstacle(ctx, obs, metrics, scene.stage, scene.time);
    }

    for (const pickup of scene.chase.pickups) {
      if (!pickup.collected) {
        drawChasePickup(ctx, pickup, scene.time);
      }
    }

    if (!hybridStage && !scene.boss.active) {
      drawChaseKidnapper(ctx, scene.chase, scene.player, scene.time);
    }

    // Sonic Dash translucent afterimages behind player
    for (const ghost of scene.chase.afterimages) {
      ctx.save();
      ctx.globalAlpha = ghost.alpha * 0.45;
      drawCustomizedPlayerFish(
        ctx,
        ghost.x,
        ghost.y,
        ghost.angle,
        scene.player.swimPhase,
        0,
        0,
        scene.fishAppearance,
        scene.time
      );
      ctx.restore();
    }
  }

  // Magnetizing XP pearls
  for (const pearl of scene.xpPearls) {
    drawXpPearl(ctx, pearl, scene.time);
  }

  if (scene.showCrosshair && scene.isPlaying) {
    drawAimLine(ctx, scene.player, scene.time);
  }

  for (const enemy of scene.enemies) {
    if (isWinter && enemy.kind !== 'ink_orb') {
      drawIceSlidingEnemyWrapper(ctx, enemy, scene.time);
    } else {
      drawEnemy(ctx, enemy, scene.time);
    }
  }

  // Tumbling dismembered enemy fragments breaking apart in the water
  if (scene.enemyFragments && scene.enemyFragments.length > 0) {
    drawEnemyFragments(ctx, scene.enemyFragments, scene.time);
  }

  if (scene.boss.active) {
    drawOctopusBoss(ctx, scene.boss, scene.player, scene.time);
    if (isWinter && !scene.boss.defeated) {
      drawMiniSantaHat(
        ctx,
        scene.boss.x,
        scene.boss.y - scene.boss.radius * 0.85,
        2.1,
        Math.sin(scene.time * 4) * 0.12
      );
    }
    // Show Princess (Stage 1) or Fish Wife (Stages 2 & 3) trapped in a shimmering bubble during Boss fight
    if (!scene.boss.defeated) {
      const px = scene.boss.x + scene.boss.radius + 36;
      const py = scene.boss.y - 18 + Math.sin(scene.time * 3.4) * 10;
      ctx.save();
      ctx.strokeStyle =
        scene.boss.style === 'pirate_kraken' || scene.boss.style === 'camo_octopus'
          ? 'rgba(94, 234, 212, 0.58)'
          : scene.boss.style === 'magma_leviathan' || scene.boss.style === 'giant_squid'
          ? 'rgba(251, 146, 60, 0.65)'
          : scene.boss.style === 'sea_lion_king'
          ? 'rgba(253, 224, 71, 0.65)'
          : 'rgba(216, 180, 254, 0.55)';
      ctx.lineWidth = 2.5;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.moveTo(scene.boss.x + scene.boss.radius * 0.7, scene.boss.y - 6);
      ctx.lineTo(px - 22, py);
      ctx.stroke();
      ctx.restore();
      drawFishPrincess(ctx, px, py, scene.time, true, true, scene.boss.captiveKind);
    } else {
      const freedProgress = Math.min(1, scene.boss.defeatTimer / 1.4);
      const px =
        scene.boss.x + (scene.player.x - scene.boss.x) * freedProgress * 0.45;
      const py =
        scene.boss.y +
        (scene.metrics.fortressWallY - 120 - scene.boss.y) * freedProgress;
      drawFishPrincess(ctx, px, py, scene.time, false, false, scene.boss.captiveKind);
    }
  }

  // Mario-style Kidnapping Intro Cutscene entities
  if (scene.intro.active) {
    drawIntroCutsceneOverlay(ctx, scene.intro, scene.player, scene.time);
  }

  // Post-boss Victory Treasure Chest & Rescued Companion celebration
  if (scene.chest.active) {
    drawVictoryChestBackplate(ctx, scene.chest, scene.time);
  }

  for (const proj of scene.projectiles) {
    drawProjectile(ctx, proj);
  }

  for (const shell of scene.shells) {
    drawBouncingShell(ctx, shell);
  }

  // Player fish (with Chase invulnerability blink, blazing Turbo flame aura, Shield dome & Turbo bar)
  ctx.save();
  if (
    scene.chase.active &&
    scene.chase.invulnTimer > 0 &&
    Math.floor(scene.time * 22) % 2 === 0
  ) {
    ctx.globalAlpha = 0.42;
  }

  if (scene.chase.active && scene.chase.turboActive) {
    drawChaseTurboAura(ctx, scene.player.x, scene.player.y, scene.player.angle, scene.time);
  }

  if (isWinter) {
    // Comical fish lying flat on the ice, bouncing & flopping sideways as it slides!
    const flopPhase = scene.player.iceFlopPhase ?? scene.time * 7;
    const flopIntensity = scene.player.iceFlopIntensity ?? 0.25;
    const idleFlop = Math.pow(Math.max(0, Math.sin(scene.time * 2.6)), 8) * 0.55;
    const activeFlop = Math.min(1.4, flopIntensity + idleFlop);
    const flopWave = Math.sin(flopPhase);
    const hopY = Math.abs(Math.sin(flopPhase * 0.85)) * 7.5 * activeFlop;
    const wobbleRot =
      (scene.player.iceTilt ?? 0) * 0.65 + flopWave * 0.26 * activeFlop;
    const stretchX = 1 + flopWave * 0.12 * activeFlop;
    const squashY = 0.78 - Math.abs(flopWave) * 0.08 * activeFlop;

    // Soft icy shadow & frost skid crescent beneath the fish lying on the ice
    ctx.save();
    ctx.translate(scene.player.x, scene.player.y + 11);
    ctx.fillStyle = 'rgba(14, 116, 144, 0.24)';
    ctx.beginPath();
    ctx.ellipse(0, 0, 26 - hopY * 0.5, 11 - hopY * 0.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(0, 2, 24, Math.PI * 0.18, Math.PI * 0.82);
    ctx.stroke();
    ctx.restore();

    ctx.save();
    ctx.translate(scene.player.x, scene.player.y - hopY);
    ctx.rotate(wobbleRot);
    ctx.scale(stretchX, squashY);
    drawCustomizedPlayerFish(
      ctx,
      0,
      0,
      scene.player.angle,
      scene.player.swimPhase + flopPhase * 1.4,
      scene.player.recoil,
      scene.player.muzzleFlash,
      scene.fishAppearance,
      scene.time
    );
    ctx.restore();
  } else {
    drawCustomizedPlayerFish(
      ctx,
      scene.player.x,
      scene.player.y,
      scene.player.angle,
      scene.player.swimPhase,
      scene.player.recoil,
      scene.player.muzzleFlash,
      scene.fishAppearance,
      scene.time
    );
  }
  ctx.restore();

  // Permanent Companion Drone Fish sidekicks flanking the player!
  if (scene.companionDrones && scene.companionDrones.length > 0 && !scene.chase.active) {
    for (const drone of scene.companionDrones) {
      drawCompanionDroneFish(ctx, drone, scene.fishAppearance, scene.time);
    }
  }

  // Tavern Recruited Base Allies & their signature Pixar 3D combat abilities!
  if (scene.allyEffects && scene.allyEffects.length > 0) {
    drawAllyEffects(ctx, scene.allyEffects, scene.time);
  }
  if (scene.battleAllies && scene.battleAllies.length > 0 && !scene.chase.active) {
    drawBattleAllies(ctx, scene.battleAllies, scene.time);
  }

  if (scene.chase.active) {
    if (scene.chase.hasShield) {
      drawChaseBubbleShield(ctx, scene.player.x, scene.player.y, scene.time);
    }
    if (scene.chase.turboEnergy < 99 || scene.chase.turboActive) {
      const turboRatio = Math.max(0, Math.min(1, scene.chase.turboEnergy / 100));
      drawChaseTurboBar(
        ctx,
        scene.player.x,
        scene.player.y + 34,
        turboRatio,
        scene.chase.turboActive
      );
    }
  }

  if (scene.chest.active) {
    drawVictoryChestForeground(ctx, scene.chest, scene.player, scene.time, scene.language);
  }

  // Speech bubble drawn above characters during intro
  if (scene.intro.active && scene.intro.speechText && scene.intro.speechSpeaker) {
    let sx = scene.player.x;
    let sy = scene.player.y - 54;
    let accent = '#38bdf8';
    if (scene.intro.speechSpeaker === 'princess') {
      sx = scene.intro.princessX;
      sy = scene.intro.princessY - 48;
      accent = '#f472b6';
    } else if (scene.intro.speechSpeaker === 'boss') {
      sx = scene.intro.bossX;
      sy = scene.intro.bossY - 108;
      accent = '#fb7185';
    }
    drawSpeechBubble(ctx, sx, sy, scene.intro.speechText, accent);
  }

  drawParticles(ctx, scene.particles);
  drawFloatingTexts(ctx, scene.floatingTexts);

  if (scene.chase.active && scene.chase.hitFlash > 0) {
    drawChaseHitVignette(ctx, metrics, scene.chase.hitFlash);
  }

  if (scene.showCrosshair && scene.isPlaying) {
    drawCrosshair(ctx, scene.player.aimX, scene.player.aimY, scene.time);
  }

  if (isWinter) {
    drawFallingSnowOverlay(ctx, metrics, scene.time);
  }

  // Theatrical Pixar 2026 underwater depth vignette & delicate luminous pearl rim
  drawPixarViewportVignette(ctx, metrics, isWinter ? 0 : scene.waterBloodTint ?? 0, scene.time);

  ctx.restore();
}

function drawWaterBackdrop(
  ctx: CanvasRenderingContext2D,
  metrics: ArenaMetrics,
  stage: StageNumber,
  time: number,
  scrollOffset = 0
): void {
  const { width, height, corridorLeft, corridorRight } = metrics;
  const grad = ctx.createLinearGradient(0, 0, 0, height);
  if (stage === 2) {
    // Stage 2: Haunted Sunken Shipwreck (Deep Indigo & Ghostly Emerald)
    grad.addColorStop(0, '#0f3d4c');
    grad.addColorStop(0.32, '#0d2942');
    grad.addColorStop(0.7, '#091a32');
    grad.addColorStop(1, '#040d1c');
  } else if (stage === 3) {
    // Stage 3: Abyssal Volcanic Trench (Obsidian & Molten Crimson Glow)
    grad.addColorStop(0, '#3b1020');
    grad.addColorStop(0.32, '#240b18');
    grad.addColorStop(0.68, '#170812');
    grad.addColorStop(1, '#0c0409');
  } else if (stage === 4) {
    // Stage 4: Finding Dory — Sunlit Kelp Forest (Emerald & Golden Canopy)
    grad.addColorStop(0, '#0f766e');
    grad.addColorStop(0.32, '#065f46');
    grad.addColorStop(0.68, '#064e3b');
    grad.addColorStop(1, '#022c22');
  } else if (stage === 5) {
    // Stage 5: Finding Dory — Sea Lion Rock (Bright Pacific Turquoise Cove)
    grad.addColorStop(0, '#0284c7');
    grad.addColorStop(0.32, '#0369a1');
    grad.addColorStop(0.68, '#075985');
    grad.addColorStop(1, '#0c4a6e');
  } else if (stage === 6) {
    // Stage 6: Finding Dory — Marine Life Institute (Crystal Glass Aquarium Hall)
    grad.addColorStop(0, '#0891b2');
    grad.addColorStop(0.32, '#155e75');
    grad.addColorStop(0.68, '#164e63');
    grad.addColorStop(1, '#082f49');
  } else if (stage === 7) {
    // Stage 7: High-Speed Chase — East Australian Current (Electric Supersonic Cyan-Blue)
    grad.addColorStop(0, '#0284c7');
    grad.addColorStop(0.3, '#0369a1');
    grad.addColorStop(0.65, '#075985');
    grad.addColorStop(1, '#082f49');
  } else if (stage === 8) {
    // Stage 8: High-Speed Chase — Shipwreck Canyon (Stormy Abyssal Teal & Indigo)
    grad.addColorStop(0, '#134e4a');
    grad.addColorStop(0.34, '#0f2f40');
    grad.addColorStop(0.7, '#0a1c2e');
    grad.addColorStop(1, '#030b16');
  } else if (stage === 9) {
    // Stage 9: High-Speed Chase — Magma Escape Tunnel (Blazing Crimson & Obsidian)
    grad.addColorStop(0, '#7c2d12');
    grad.addColorStop(0.32, '#451218');
    grad.addColorStop(0.68, '#230912');
    grad.addColorStop(1, '#0d0308');
  } else if (stage === 10) {
    // Stage 10: Chapter Finale — Kraken Storm Trench (Electric Abyssal Indigo & Cyan-Violet)
    grad.addColorStop(0, '#1e1b4b');
    grad.addColorStop(0.32, '#162447');
    grad.addColorStop(0.68, '#0f172a');
    grad.addColorStop(1, '#020617');
  } else {
    // Stage 1: Sunlit Turquoise Coral Reef
    grad.addColorStop(0, '#0e7490');
    grad.addColorStop(0.28, '#0b5273');
    grad.addColorStop(0.68, '#063350');
    grad.addColorStop(1, '#041d31');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Light shafts / magma shimmer spanning the full width
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  const rayCount = Math.max(5, Math.ceil(width / 150));
  const rayStep = width / rayCount;
  for (let i = 0; i < rayCount; i++) {
    const baseX = rayStep * (i + 0.45) + Math.sin(time * 0.45 + i * 1.3) * 32;
    const rayW = 48 + (i % 3) * 26;
    const alpha = 0.052 + Math.sin(time * 0.8 + i * 1.7) * 0.024;
    const rayGrad = ctx.createLinearGradient(baseX, 0, baseX - 90, height * 0.82);
    if (stage === 2 || stage === 8) {
      rayGrad.addColorStop(0, `rgba(94, 234, 212, ${alpha * 1.7})`);
      rayGrad.addColorStop(0.55, `rgba(20, 184, 166, ${alpha * 0.85})`);
      rayGrad.addColorStop(1, 'rgba(13, 148, 136, 0)');
    } else if (stage === 3 || stage === 9) {
      rayGrad.addColorStop(0, `rgba(251, 146, 60, ${alpha * 1.85})`);
      rayGrad.addColorStop(0.55, `rgba(239, 68, 68, ${alpha * 0.9})`);
      rayGrad.addColorStop(1, 'rgba(153, 27, 27, 0)');
    } else if (stage === 4) {
      rayGrad.addColorStop(0, `rgba(253, 224, 71, ${alpha * 1.85})`);
      rayGrad.addColorStop(0.55, `rgba(52, 211, 153, ${alpha * 0.95})`);
      rayGrad.addColorStop(1, 'rgba(6, 95, 70, 0)');
    } else if (stage === 5) {
      rayGrad.addColorStop(0, `rgba(254, 240, 138, ${alpha * 1.95})`);
      rayGrad.addColorStop(0.55, `rgba(56, 189, 248, ${alpha * 1.1})`);
      rayGrad.addColorStop(1, 'rgba(3, 105, 161, 0)');
    } else if (stage === 6 || stage === 7) {
      rayGrad.addColorStop(0, `rgba(207, 250, 254, ${alpha * 2.15})`);
      rayGrad.addColorStop(0.55, `rgba(34, 211, 238, ${alpha * 1.15})`);
      rayGrad.addColorStop(1, 'rgba(8, 145, 178, 0)');
    } else {
      rayGrad.addColorStop(0, `rgba(165, 243, 252, ${alpha * 1.95})`);
      rayGrad.addColorStop(0.55, `rgba(56, 189, 248, ${alpha})`);
      rayGrad.addColorStop(1, 'rgba(14, 116, 144, 0)');
    }
    ctx.fillStyle = rayGrad;
    ctx.beginPath();
    ctx.moveTo(baseX, 0);
    ctx.lineTo(baseX + rayW, 0);
    ctx.lineTo(baseX + rayW - 115, height * 0.9);
    ctx.lineTo(baseX - 135, height * 0.9);
    ctx.closePath();
    ctx.fill();
  }

  // Gentle vertical ocean currents / fast chase highway jet-streams
  ctx.lineWidth = scrollOffset > 0 ? 2.4 : 1.5;
  const wispCount = Math.max(
    scrollOffset > 0 ? 8 : 4,
    Math.floor((corridorRight - corridorLeft) / (scrollOffset > 0 ? 90 : 145))
  );
  const span = corridorRight - corridorLeft;
  const wispColor =
    stage === 2 || stage === 8
      ? 'rgba(94, 234, 212, 0.16)'
      : stage === 3 || stage === 9
      ? 'rgba(251, 146, 60, 0.2)'
      : stage === 4
      ? 'rgba(110, 231, 183, 0.14)'
      : stage === 5
      ? 'rgba(253, 224, 71, 0.12)'
      : stage === 6 || stage === 7
      ? 'rgba(165, 243, 252, 0.22)'
      : 'rgba(125, 211, 252, 0.11)';
  for (let i = 0; i < wispCount; i++) {
    const x = corridorLeft + ((i + 0.5) / wispCount) * span;
    const travel =
      scrollOffset > 0
        ? scrollOffset * (0.95 + (i % 3) * 0.18) + i * 170
        : time * (62 + i * 9);
    const offset = (travel % (height + 260)) - 130;
    const startY = offset;
    const wispGrad = ctx.createLinearGradient(x, startY - 120, x, startY + 120);
    wispGrad.addColorStop(0, 'rgba(125, 211, 252, 0)');
    wispGrad.addColorStop(0.5, wispColor);
    wispGrad.addColorStop(1, 'rgba(125, 211, 252, 0)');
    ctx.strokeStyle = wispGrad;
    ctx.beginPath();
    for (let dy = -120; dy <= 120; dy += 24) {
      const py = startY + dy;
      const px =
        scrollOffset > 0
          ? x + Math.sin((py + scrollOffset * 0.12) * 0.014 + i) * 5
          : x + Math.sin((py - time * 55) * 0.015 + i) * 8;
      if (dy === -120) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
  }

  // Pixar 2026 Animated Underwater Caustic Light Webs & Sunlit Bokeh Motes
  const causticTint =
    stage === 3 || stage === 9
      ? 'rgba(253, 186, 116, 0.085)'
      : stage === 4
      ? 'rgba(167, 243, 208, 0.105)'
      : stage === 2 || stage === 8
      ? 'rgba(153, 246, 228, 0.095)'
      : 'rgba(207, 250, 254, 0.115)';
  ctx.strokeStyle = causticTint;
  ctx.lineWidth = 2.2;
  const ribbonRows = 4;
  for (let row = 0; row < ribbonRows; row++) {
    const baseY = 38 + row * (height * 0.14);
    ctx.beginPath();
    for (let x = -20; x <= width + 20; x += 28) {
      const waveY =
        baseY +
        Math.sin(x * 0.015 + time * (1.2 + row * 0.25) + row * 1.9) * 14 +
        Math.cos(x * 0.029 - time * 0.9 + row) * 7;
      if (x === -20) ctx.moveTo(x, waveY);
      else ctx.lineTo(x, waveY);
    }
    ctx.stroke();
  }

  // Floating sunlit underwater plankton bokeh motes
  const moteCount = Math.min(26, Math.max(12, Math.floor(width / 54)));
  for (let m = 0; m < moteCount; m++) {
    const mx = ((m * 137.5 + Math.sin(time * 0.42 + m * 1.7) * 34) % (width + 40)) - 20;
    const my =
      ((m * 93.7 + time * (9 + (m % 4) * 3.5) + scrollOffset * 0.12) % (height + 40)) - 20;
    const mr = 2.2 + (m % 4) * 1.5;
    const pulse = 0.08 + (Math.sin(time * 1.9 + m * 2.1) * 0.5 + 0.5) * 0.12;
    const moteGrad = ctx.createRadialGradient(mx, my, 0, mx, my, mr * 2.4);
    moteGrad.addColorStop(
      0,
      stage === 3 || stage === 9
        ? `rgba(254, 215, 170, ${pulse * 1.35})`
        : `rgba(224, 242, 254, ${pulse * 1.3})`
    );
    moteGrad.addColorStop(1, 'rgba(224, 242, 254, 0)');
    ctx.fillStyle = moteGrad;
    ctx.beginPath();
    ctx.arc(mx, my, mr * 2.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawWaterBloodTint(
  ctx: CanvasRenderingContext2D,
  metrics: ArenaMetrics,
  waterBloodTint: number,
  time: number
): void {
  if (waterBloodTint <= 0.004) return;
  const tint = Math.min(0.85, Math.max(0, waterBloodTint));
  const { width, height } = metrics;
  ctx.save();

  // Gradual crimson-ruby ambient water diffusion (clear enough to preserve gameplay readability)
  const washGrad = ctx.createLinearGradient(0, 0, 0, height);
  washGrad.addColorStop(0, `rgba(153, 18, 38, ${tint * 0.24})`);
  washGrad.addColorStop(0.48, `rgba(127, 16, 34, ${tint * 0.36})`);
  washGrad.addColorStop(1, `rgba(76, 8, 22, ${tint * 0.44})`);
  ctx.fillStyle = washGrad;
  ctx.fillRect(0, 0, width, height);

  // Drifting volumetric ruby dye currents swirling through the ocean column
  for (let i = 0; i < 4; i++) {
    const cx =
      width * (0.18 + i * 0.22) + Math.sin(time * (0.32 + i * 0.09) + i * 2.1) * (width * 0.09);
    const cy =
      height * (0.24 + (i % 2) * 0.34) + Math.cos(time * (0.28 + i * 0.07) + i * 1.4) * 48;
    const rad = Math.max(width, height) * (0.26 + (i % 3) * 0.06);
    const plume = ctx.createRadialGradient(cx, cy, rad * 0.06, cx, cy, rad);
    plume.addColorStop(0, `rgba(185, 22, 46, ${tint * 0.22})`);
    plume.addColorStop(0.55, `rgba(136, 14, 34, ${tint * 0.11})`);
    plume.addColorStop(1, 'rgba(127, 16, 34, 0)');
    ctx.fillStyle = plume;
    ctx.beginPath();
    ctx.arc(cx, cy, rad, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawBloodClouds(
  ctx: CanvasRenderingContext2D,
  bloodClouds: BloodCloud[],
  time: number,
  camX = 0,
  camY = 0,
  viewW = 0,
  viewH = 0
): void {
  if (bloodClouds.length === 0) return;
  const cull = viewW > 0 && viewH > 0;
  ctx.save();
  for (const c of bloodClouds) {
    if (c.life <= 0) continue;
    if (
      cull &&
      (c.x + c.radius * 1.6 < camX ||
        c.x - c.radius * 1.6 > camX + viewW ||
        c.y + c.radius * 1.6 < camY ||
        c.y - c.radius * 1.6 > camY + viewH)
    ) {
      continue;
    }

    const lifeRatio = Math.max(0, Math.min(1, c.life / c.maxLife));
    // Smooth fade-in on burst, then slow organic dissipation in water
    const fadeIn = Math.min(1, (1 - lifeRatio) * 10 + 0.35);
    const fadeOut = Math.pow(lifeRatio, 1.35);
    const alpha = c.alpha * fadeIn * fadeOut;
    if (alpha <= 0.005) continue;

    const r = Math.max(4, c.radius);
    const drift1X = Math.sin(time * 0.9 + c.wobblePhase) * r * 0.18;
    const drift1Y = Math.cos(time * 0.75 + c.wobblePhase) * r * 0.14;
    const drift2X = Math.cos(time * 0.8 + c.wobblePhase * 1.3) * r * 0.22;
    const drift2Y = Math.sin(time * 0.65 + c.wobblePhase * 1.7) * r * 0.16;

    const coreRed = Math.round(168 + c.hueShift * 1.4);
    const midRed = Math.round(132 + c.hueShift);
    const deepRed = Math.round(86 + c.hueShift * 0.6);

    // Primary billowing arterial plume
    const grad = ctx.createRadialGradient(c.x, c.y, r * 0.06, c.x, c.y, r);
    grad.addColorStop(0, `rgba(${coreRed}, 16, 36, ${alpha * 0.82})`);
    grad.addColorStop(0.45, `rgba(${midRed}, 14, 30, ${alpha * 0.48})`);
    grad.addColorStop(0.78, `rgba(${deepRed}, 10, 24, ${alpha * 0.18})`);
    grad.addColorStop(1, 'rgba(76, 8, 22, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(c.x, c.y, r, 0, Math.PI * 2);
    ctx.fill();

    // Secondary swirling lobe for realistic fluid dispersion
    const lobe1R = r * 0.72;
    const grad1 = ctx.createRadialGradient(
      c.x + drift1X,
      c.y + drift1Y,
      lobe1R * 0.05,
      c.x + drift1X,
      c.y + drift1Y,
      lobe1R
    );
    grad1.addColorStop(0, `rgba(${Math.min(220, coreRed + 24)}, 24, 44, ${alpha * 0.52})`);
    grad1.addColorStop(0.6, `rgba(${midRed}, 14, 30, ${alpha * 0.22})`);
    grad1.addColorStop(1, 'rgba(90, 10, 26, 0)');
    ctx.fillStyle = grad1;
    ctx.beginPath();
    ctx.arc(c.x + drift1X, c.y + drift1Y, lobe1R, 0, Math.PI * 2);
    ctx.fill();

    // Third outer tendril lobe
    const lobe2R = r * 0.6;
    const grad2 = ctx.createRadialGradient(
      c.x - drift2X,
      c.y + drift2Y,
      lobe2R * 0.05,
      c.x - drift2X,
      c.y + drift2Y,
      lobe2R
    );
    grad2.addColorStop(0, `rgba(${midRed}, 12, 28, ${alpha * 0.44})`);
    grad2.addColorStop(1, 'rgba(80, 10, 22, 0)');
    ctx.fillStyle = grad2;
    ctx.beginPath();
    ctx.arc(c.x - drift2X, c.y + drift2Y, lobe2R, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawEnemyFragments(
  ctx: CanvasRenderingContext2D,
  fragments: EnemyFragment[],
  time: number,
  camX = 0,
  camY = 0,
  viewW = 0,
  viewH = 0
): void {
  if (fragments.length === 0) return;
  const cull = viewW > 0 && viewH > 0;
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  for (const f of fragments) {
    if (f.life <= 0) continue;
    if (
      cull &&
      (f.x + 48 < camX ||
        f.x - 48 > camX + viewW ||
        f.y + 48 < camY ||
        f.y - 48 > camY + viewH)
    ) {
      continue;
    }

    const t = Math.max(0, Math.min(1, f.life / f.maxLife));
    const alpha = Math.min(1, t * 2.4);
    const s = f.size * (0.72 + t * 0.28);

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(f.x, f.y);
    ctx.rotate(f.rotation);

    // Subtle trailing crimson blood wisp behind tumbling severed piece
    const speed = Math.hypot(f.vx, f.vy);
    if (speed > 28) {
      const trailLen = Math.min(26, speed * 0.085);
      const trailGrad = ctx.createLinearGradient(0, 0, -trailLen, 0);
      trailGrad.addColorStop(0, 'rgba(185, 22, 46, 0.55)');
      trailGrad.addColorStop(1, 'rgba(153, 18, 36, 0)');
      ctx.strokeStyle = trailGrad;
      ctx.lineWidth = Math.max(2, s * 0.45);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(-trailLen, 0);
      ctx.stroke();
    }

    if (f.shape === 'eye') {
      // Popping Pixar 3D eyeball with trailing crimson optic thread
      ctx.strokeStyle = '#991b1b';
      ctx.lineWidth = Math.max(1.8, s * 0.28);
      ctx.beginPath();
      ctx.moveTo(-s * 0.65, 0);
      ctx.quadraticCurveTo(-s * 1.4, Math.sin(time * 12 + f.rotation) * s * 0.35, -s * 1.9, s * 0.15);
      ctx.stroke();

      const eyeGrad = ctx.createRadialGradient(-s * 0.25, -s * 0.25, s * 0.1, 0, 0, s);
      eyeGrad.addColorStop(0, '#ffffff');
      eyeGrad.addColorStop(0.7, '#e2e8f0');
      eyeGrad.addColorStop(1, '#94a3b8');
      ctx.fillStyle = eyeGrad;
      ctx.beginPath();
      ctx.arc(0, 0, s, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = f.accent;
      ctx.beginPath();
      ctx.arc(s * 0.18, 0, s * 0.52, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#090d16';
      ctx.beginPath();
      ctx.arc(s * 0.24, 0, s * 0.28, 0, Math.PI * 2);
      ctx.fill();

      // Twin Pixar glossy catchlights
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(-s * 0.05, -s * 0.28, s * 0.22, 0, Math.PI * 2);
      ctx.arc(s * 0.38, s * 0.22, s * 0.1, 0, Math.PI * 2);
      ctx.fill();
    } else if (f.shape === 'fin') {
      // Severed translucent reef fin slice with exposed crimson base
      const w = s * f.aspect;
      const h = s * 0.85;
      const finGrad = ctx.createLinearGradient(-w, 0, w, 0);
      finGrad.addColorStop(0, f.innerColor);
      finGrad.addColorStop(0.32, f.color);
      finGrad.addColorStop(1, f.accent);
      ctx.fillStyle = finGrad;
      ctx.beginPath();
      ctx.moveTo(-w * 0.9, -h * 0.45);
      ctx.quadraticCurveTo(w * 0.2, -h * 1.15, w * 1.05, -h * 0.15);
      ctx.quadraticCurveTo(w * 0.35, h * 0.95, -w * 0.85, h * 0.5);
      ctx.closePath();
      ctx.fill();

      // Crimson severed flesh root
      ctx.fillStyle = '#b91c1c';
      ctx.beginPath();
      ctx.ellipse(-w * 0.78, 0, s * 0.26, h * 0.44, 0, 0, Math.PI * 2);
      ctx.fill();

      // Glossy Pixar wet rim highlight
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(-w * 0.4, -h * 0.55);
      ctx.quadraticCurveTo(w * 0.25, -h * 0.82, w * 0.75, -h * 0.22);
      ctx.stroke();
    } else if (f.shape === 'tentacle') {
      // Curled severed tentacle segment with glossy suckers & crimson cut end
      const len = s * 1.55;
      const thick = s * 0.52;
      const tGrad = ctx.createLinearGradient(-len, -thick, len, thick);
      tGrad.addColorStop(0, f.color);
      tGrad.addColorStop(0.7, f.accent);
      tGrad.addColorStop(1, f.color);
      ctx.fillStyle = tGrad;
      ctx.beginPath();
      ctx.moveTo(-len, -thick * 0.75);
      ctx.quadraticCurveTo(0, -thick * 1.35, len, -thick * 0.28);
      ctx.quadraticCurveTo(len * 1.15, thick * 0.12, len * 0.88, thick * 0.42);
      ctx.quadraticCurveTo(0, thick * 0.65, -len, thick * 0.75);
      ctx.closePath();
      ctx.fill();

      // Glossy suckers along underside
      ctx.fillStyle = 'rgba(255, 241, 242, 0.78)';
      for (const sx of [-len * 0.45, 0, len * 0.45]) {
        ctx.beginPath();
        ctx.arc(sx, thick * 0.45, Math.max(1.5, thick * 0.34), 0, Math.PI * 2);
        ctx.fill();
      }

      // Crimson cut stump
      ctx.fillStyle = '#991b1b';
      ctx.beginPath();
      ctx.ellipse(-len * 0.92, 0, thick * 0.42, thick * 0.74, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.ellipse(-len * 0.92, 0, thick * 0.22, thick * 0.4, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (f.shape === 'shell') {
      // Curved glossy carapace/chitin shard with cracked specular edge
      const w = s * f.aspect;
      const h = s * 0.75;
      ctx.fillStyle = f.innerColor;
      ctx.beginPath();
      ctx.moveTo(-w, h * 0.35);
      ctx.quadraticCurveTo(0, -h * 1.1, w, h * 0.2);
      ctx.lineTo(w * 0.65, h * 0.65);
      ctx.quadraticCurveTo(0, -h * 0.25, -w * 0.7, h * 0.7);
      ctx.closePath();
      ctx.fill();

      const shellGrad = ctx.createLinearGradient(-w, -h, w, h);
      shellGrad.addColorStop(0, f.accent);
      shellGrad.addColorStop(0.55, f.color);
      shellGrad.addColorStop(1, '#1e293b');
      ctx.fillStyle = shellGrad;
      ctx.beginPath();
      ctx.moveTo(-w * 0.95, h * 0.2);
      ctx.quadraticCurveTo(0, -h * 1.18, w * 0.95, h * 0.08);
      ctx.quadraticCurveTo(0, -h * 0.48, -w * 0.95, h * 0.2);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-w * 0.55, -h * 0.28);
      ctx.quadraticCurveTo(0, -h * 0.72, w * 0.55, -h * 0.32);
      ctx.stroke();
    } else {
      // 'chunk': 3D Pixar torn body piece with glossy skin & exposed crimson cut flesh
      const rx = s * f.aspect;
      const ry = s * 0.85;
      // Exposed crimson flesh base
      const fleshGrad = ctx.createRadialGradient(-rx * 0.2, ry * 0.2, s * 0.1, 0, 0, rx * 1.15);
      fleshGrad.addColorStop(0, '#ef4444');
      fleshGrad.addColorStop(0.55, f.innerColor);
      fleshGrad.addColorStop(1, '#7f1d1d');
      ctx.fillStyle = fleshGrad;
      ctx.beginPath();
      ctx.moveTo(-rx, -ry * 0.25);
      ctx.lineTo(-rx * 0.35, -ry);
      ctx.lineTo(rx * 0.65, -ry * 0.72);
      ctx.lineTo(rx, ry * 0.15);
      ctx.lineTo(rx * 0.35, ry * 0.95);
      ctx.lineTo(-rx * 0.62, ry * 0.78);
      ctx.closePath();
      ctx.fill();

      // Glossy outer creature skin covering top-right half of torn chunk
      const skinGrad = ctx.createRadialGradient(-rx * 0.15, -ry * 0.35, s * 0.08, 0, 0, rx);
      skinGrad.addColorStop(0, f.accent);
      skinGrad.addColorStop(0.65, f.color);
      skinGrad.addColorStop(1, f.innerColor);
      ctx.fillStyle = skinGrad;
      ctx.beginPath();
      ctx.moveTo(-rx * 0.85, -ry * 0.15);
      ctx.lineTo(-rx * 0.32, -ry * 0.92);
      ctx.lineTo(rx * 0.6, -ry * 0.65);
      ctx.lineTo(rx * 0.88, ry * 0.12);
      ctx.quadraticCurveTo(0, -ry * 0.05, -rx * 0.85, -ry * 0.15);
      ctx.closePath();
      ctx.fill();

      // Wet Pixar specular catchlight
      ctx.fillStyle = 'rgba(255, 255, 255, 0.42)';
      ctx.beginPath();
      ctx.ellipse(-rx * 0.08, -ry * 0.42, rx * 0.36, ry * 0.18, -0.25, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  ctx.restore();
}

function drawPixarViewportVignette(
  ctx: CanvasRenderingContext2D,
  metrics: ArenaMetrics,
  waterBloodTint: number,
  time: number
): void {
  const { width, height } = metrics;
  ctx.save();

  // Soft theatrical deep-ocean vignette framing the 3D scene
  const cx = width * 0.5;
  const cy = height * 0.48;
  const innerR = Math.min(width, height) * 0.42;
  const outerR = Math.hypot(width, height) * 0.62;
  const vig = ctx.createRadialGradient(cx, cy, innerR, cx, cy, outerR);
  vig.addColorStop(0, 'rgba(2, 18, 36, 0)');
  vig.addColorStop(0.75, 'rgba(3, 18, 36, 0.16)');
  vig.addColorStop(1, 'rgba(2, 12, 26, 0.44)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, width, height);

  // Subtle crimson blood-stained optical edge glow when water is stained
  if (waterBloodTint > 0.04) {
    const pulse = 0.88 + Math.sin(time * 2.2) * 0.12;
    const bloodVig = ctx.createRadialGradient(cx, cy, innerR * 0.78, cx, cy, outerR);
    bloodVig.addColorStop(0, 'rgba(127, 16, 34, 0)');
    bloodVig.addColorStop(0.72, `rgba(136, 14, 34, ${waterBloodTint * 0.16 * pulse})`);
    bloodVig.addColorStop(1, `rgba(92, 8, 22, ${waterBloodTint * 0.34 * pulse})`);
    ctx.fillStyle = bloodVig;
    ctx.fillRect(0, 0, width, height);
  }

  // Crisp luminous pearl-glass inner frame (replaces harsh comic black ink border)
  ctx.strokeStyle = 'rgba(186, 230, 253, 0.22)';
  ctx.lineWidth = 2;
  ctx.strokeRect(1, 1, width - 2, height - 2);
  ctx.restore();
}

function drawBackgroundReefSilhouettes(
  ctx: CanvasRenderingContext2D,
  metrics: ArenaMetrics,
  stage: StageNumber,
  time: number,
  scrollOffset = 0
): void {
  const { corridorLeft, corridorRight, fortressWallY, height, width } = metrics;
  const span = corridorRight - corridorLeft;
  ctx.save();

  if (stage === 7) {
    // Stage 7: East Australian Current — Passing luminescent current arches & highway chevron lanes
    const spacing = 220;
    const off = scrollOffset % spacing;
    ctx.strokeStyle = 'rgba(125, 211, 252, 0.16)';
    ctx.lineWidth = 4;
    for (let y = -spacing + off; y < height + spacing; y += spacing) {
      ctx.beginPath();
      ctx.moveTo(corridorLeft + 20, y + 36);
      ctx.quadraticCurveTo(width / 2, y - 34, corridorRight - 20, y + 36);
      ctx.stroke();

      // Subtle forward flow chevrons along highway center
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.13)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(width / 2 - 42, y + 72);
      ctx.lineTo(width / 2, y + 48);
      ctx.lineTo(width / 2 + 42, y + 72);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(125, 211, 252, 0.16)';
      ctx.lineWidth = 4;
    }
    ctx.restore();
    return;
  } else if (stage === 8) {
    // Stage 8: Shipwreck Canyon — Scrolling sunken wooden hull ribs & ghostly chains
    const spacing = 240;
    const off = scrollOffset % spacing;
    for (let y = -spacing + off; y < height + spacing; y += spacing) {
      ctx.fillStyle = 'rgba(4, 24, 38, 0.42)';
      ctx.beginPath();
      ctx.moveTo(corridorLeft, y);
      ctx.quadraticCurveTo(corridorLeft + span * 0.24, y + 26, corridorLeft + span * 0.12, y + 84);
      ctx.lineTo(corridorLeft, y + 96);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(corridorRight, y + 110);
      ctx.quadraticCurveTo(corridorRight - span * 0.24, y + 136, corridorRight - span * 0.12, y + 194);
      ctx.lineTo(corridorRight, y + 206);
      ctx.closePath();
      ctx.fill();

      // Ghostly horizontal beam shadow
      ctx.strokeStyle = 'rgba(45, 212, 191, 0.1)';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(corridorLeft + 10, y + 45);
      ctx.lineTo(corridorRight - 10, y + 62);
      ctx.stroke();
    }
    ctx.restore();
    return;
  } else if (stage === 9) {
    // Stage 9: Magma Escape Tunnel — Glowing volcanic ribs & molten lava veins scrolling past
    const spacing = 210;
    const off = scrollOffset % spacing;
    const glow = 0.24 + Math.sin(time * 4.5) * 0.08;
    for (let y = -spacing + off; y < height + spacing; y += spacing) {
      ctx.strokeStyle = `rgba(251, 146, 60, ${glow})`;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(corridorLeft, y + 20);
      ctx.bezierCurveTo(
        width * 0.34,
        y - 24,
        width * 0.66,
        y + 58,
        corridorRight,
        y + 12
      );
      ctx.stroke();

      // Dark volcanic rock rib silhouette
      ctx.fillStyle = 'rgba(20, 4, 10, 0.46)';
      ctx.beginPath();
      ctx.moveTo(corridorLeft, y + 90);
      ctx.lineTo(corridorLeft + 74, y + 124);
      ctx.lineTo(corridorLeft, y + 158);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(corridorRight, y + 40);
      ctx.lineTo(corridorRight - 74, y + 74);
      ctx.lineTo(corridorRight, y + 108);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  if (stage === 2) {
    // Stage 2: Sunken Pirate Galleon hull & crooked mast silhouettes in the abyssal mist
    const shipX = width * 0.5;
    const shipY = fortressWallY - 58;
    ctx.fillStyle = 'rgba(6, 26, 44, 0.55)';
    ctx.beginPath();
    ctx.moveTo(shipX - 180, shipY - 22);
    ctx.quadraticCurveTo(shipX - 80, shipY + 42, shipX + 190, shipY - 10);
    ctx.lineTo(shipX + 150, fortressWallY);
    ctx.lineTo(shipX - 155, fortressWallY);
    ctx.closePath();
    ctx.fill();

    // Tilted broken masts & tattered sails
    ctx.strokeStyle = 'rgba(12, 46, 68, 0.55)';
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(shipX - 35, shipY + 10);
    ctx.lineTo(shipX - 52, shipY - 210);
    ctx.moveTo(shipX - 95, shipY - 145);
    ctx.lineTo(shipX + 15, shipY - 135);
    ctx.moveTo(shipX + 68, shipY + 12);
    ctx.lineTo(shipX + 90, shipY - 160);
    ctx.stroke();

    // Glowing ghostly green portholes
    const pulse = 0.45 + Math.sin(time * 2.5) * 0.25;
    ctx.fillStyle = `rgba(94, 234, 212, ${pulse * 0.55})`;
    for (const ox of [-95, -45, 10, 62, 112]) {
      ctx.beginPath();
      ctx.arc(shipX + ox, shipY + 12, 6, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (stage === 3) {
    // Stage 3: Volcanic jagged basalt spires + glowing lava magma fissures
    ctx.fillStyle = 'rgba(30, 8, 16, 0.65)';
    ctx.beginPath();
    ctx.moveTo(corridorLeft, fortressWallY);
    const peaks = Math.max(5, Math.floor(span / 130));
    for (let i = 0; i < peaks; i++) {
      const x0 = corridorLeft + (i / peaks) * span;
      const xMid = corridorLeft + ((i + 0.5) / peaks) * span;
      const x1 = corridorLeft + ((i + 1) / peaks) * span;
      const crest = fortressWallY - (95 + (i % 3) * 48);
      if (i === 0) ctx.lineTo(x0, fortressWallY - 30);
      ctx.lineTo(xMid, crest);
      ctx.lineTo(x1, fortressWallY - 36);
    }
    ctx.lineTo(corridorRight, fortressWallY);
    ctx.closePath();
    ctx.fill();

    // Pulsing molten magma fissures along seabed
    const lavaPulse = 0.5 + Math.sin(time * 3.4) * 0.28;
    ctx.strokeStyle = `rgba(251, 146, 60, ${0.42 * lavaPulse})`;
    ctx.lineWidth = 4;
    ctx.beginPath();
    for (let i = 0; i < 4; i++) {
      const lx = corridorLeft + ((i + 0.4) / 4) * span;
      ctx.moveTo(lx, fortressWallY);
      ctx.quadraticCurveTo(lx + 16, fortressWallY - 48, lx - 10, fortressWallY - 90);
    }
    ctx.stroke();
  } else if (stage === 4) {
    // Stage 4: Towering Kelp Forest stalks & Sunken Shipping Container (Finding Dory!)
    const boxX = width * 0.5;
    const boxY = fortressWallY - 72;
    ctx.save();
    ctx.translate(boxX, boxY);
    ctx.rotate(-0.08);
    ctx.fillStyle = 'rgba(2, 44, 34, 0.6)';
    roundedRectPath(ctx, -140, -52, 280, 96, 8);
    ctx.fill();
    ctx.strokeStyle = 'rgba(16, 185, 129, 0.25)';
    ctx.lineWidth = 3;
    for (let rx = -115; rx <= 115; rx += 26) {
      ctx.beginPath();
      ctx.moveTo(rx, -44);
      ctx.lineTo(rx, 36);
      ctx.stroke();
    }
    ctx.restore();

    // Tall swaying kelp columns rising full height
    const stalks = Math.max(7, Math.floor(span / 85));
    for (let i = 0; i < stalks; i++) {
      const bx = corridorLeft + ((i + 0.4) / stalks) * span;
      const sway = Math.sin(time * 1.15 + i * 1.1) * 18;
      ctx.strokeStyle = i % 2 === 0 ? 'rgba(6, 78, 59, 0.55)' : 'rgba(4, 120, 87, 0.36)';
      ctx.lineWidth = 8 - (i % 2) * 2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(bx, fortressWallY);
      ctx.bezierCurveTo(
        bx + sway * 0.6,
        fortressWallY * 0.65,
        bx - sway * 0.5,
        fortressWallY * 0.35,
        bx + sway,
        36
      );
      ctx.stroke();
    }
  } else if (stage === 5) {
    // Stage 5: Sea Lion Rock — Rocky Cove Boulders & Wooden Harbor Pier Pilings
    ctx.fillStyle = 'rgba(7, 45, 76, 0.52)';
    const pilings = Math.max(5, Math.floor(span / 120));
    for (let i = 0; i < pilings; i++) {
      const px = corridorLeft + ((i + 0.5) / pilings) * span;
      ctx.fillRect(px - 12, 0, 24, fortressWallY * 0.72);
    }
    ctx.fillRect(corridorLeft, 28, span, 18);

    // Smooth coastal boulders along bottom
    ctx.fillStyle = 'rgba(12, 54, 86, 0.58)';
    for (let i = 0; i < 5; i++) {
      const rx = corridorLeft + ((i + 0.5) / 5) * span;
      ctx.beginPath();
      ctx.ellipse(rx, fortressWallY - 12, 74 + (i % 2) * 24, 52 + (i % 3) * 18, 0, Math.PI, 0);
      ctx.fill();
    }
  } else if (stage === 6) {
    // Stage 6: Marine Life Institute — Glass Observation Tunnels & Aquarium Arches
    ctx.strokeStyle = 'rgba(165, 243, 252, 0.16)';
    ctx.lineWidth = 4;
    const archCount = 3;
    for (let i = 0; i < archCount; i++) {
      const ax = corridorLeft + ((i + 0.5) / archCount) * span;
      ctx.beginPath();
      ctx.arc(ax, fortressWallY - 40, Math.min(130, span * 0.24), Math.PI, 0);
      ctx.stroke();
    }
    // Curved acrylic glass tunnel ribs
    ctx.strokeStyle = 'rgba(103, 232, 249, 0.12)';
    ctx.lineWidth = 2;
    for (let y = 90; y < fortressWallY - 60; y += 110) {
      ctx.beginPath();
      ctx.moveTo(corridorLeft, y);
      ctx.quadraticCurveTo(width / 2, y - 34, corridorRight, y);
      ctx.stroke();
    }
    // Subtle shimmering aquarium beacon lights
    const pulse = 0.4 + Math.sin(time * 2.2) * 0.2;
    ctx.fillStyle = `rgba(165, 243, 252, ${pulse * 0.35})`;
    for (let i = 0; i < 4; i++) {
      const lx = corridorLeft + ((i + 0.5) / 4) * span;
      ctx.beginPath();
      ctx.arc(lx, 54, 14, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    ctx.fillStyle = 'rgba(4, 38, 60, 0.45)';
    ctx.beginPath();
    ctx.moveTo(corridorLeft, fortressWallY);
    const hills = Math.max(4, Math.floor(span / 160));
    for (let i = 0; i < hills; i++) {
      const x0 = corridorLeft + (i / hills) * span;
      const xMid = corridorLeft + ((i + 0.5) / hills) * span;
      const x1 = corridorLeft + ((i + 1) / hills) * span;
      const crest = fortressWallY - (72 + (i % 3) * 32);
      if (i === 0) ctx.lineTo(x0, fortressWallY - 40);
      ctx.quadraticCurveTo(xMid, crest, x1, fortressWallY - 34);
    }
    ctx.lineTo(corridorRight, fortressWallY);
    ctx.closePath();
    ctx.fill();

    // Distant side coral arches
    ctx.fillStyle = 'rgba(5, 48, 74, 0.34)';
    ctx.beginPath();
    ctx.arc(corridorLeft + 18, height * 0.34, 110, -Math.PI * 0.5, Math.PI * 0.5);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(corridorRight - 18, height * 0.54, 124, Math.PI * 0.5, Math.PI * 1.5);
    ctx.fill();

    // Swaying kelp silhouettes along the seabed behind the fortress
    ctx.strokeStyle = 'rgba(8, 64, 92, 0.48)';
    ctx.lineCap = 'round';
    const kelpCount = Math.max(6, Math.floor(span / 105));
    for (let i = 0; i < kelpCount; i++) {
      const baseX = corridorLeft + ((i + 0.5) / kelpCount) * span;
      const h = 75 + (i % 3) * 32;
      const sway = Math.sin(time * 1.1 + i * 0.9) * 14;
      ctx.lineWidth = 6 - (i % 2) * 1.5;
      ctx.beginPath();
      ctx.moveTo(baseX, fortressWallY);
      ctx.quadraticCurveTo(
        baseX + sway * 0.6,
        fortressWallY - h * 0.5,
        baseX + sway,
        fortressWallY - h
      );
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawAmbientBubbles(
  ctx: CanvasRenderingContext2D,
  bubbles: AmbientBubble[],
  time: number
): void {
  ctx.save();
  for (const b of bubbles) {
    const bx = b.x + Math.sin(time * 1.6 + b.wobble) * 6;
    if (b.glow) {
      // Bioluminescent plankton mote
      const pulse = 0.55 + Math.sin(time * 3.5 + b.wobble) * 0.45;
      ctx.fillStyle = `rgba(103, 232, 249, ${b.alpha * 1.2 * pulse})`;
      ctx.beginPath();
      ctx.arc(bx, b.y, b.r * 1.25, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.strokeStyle = `rgba(186, 230, 253, ${b.alpha})`;
      ctx.fillStyle = `rgba(224, 242, 254, ${b.alpha * 0.25})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(bx, b.y, b.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = `rgba(255, 255, 255, ${b.alpha * 0.9})`;
      ctx.beginPath();
      ctx.arc(
        bx - b.r * 0.32,
        b.y - b.r * 0.32,
        Math.max(0.7, b.r * 0.26),
        0,
        Math.PI * 2
      );
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawCorridorWalls(
  ctx: CanvasRenderingContext2D,
  metrics: ArenaMetrics,
  coralProps: CoralProp[],
  stage: StageNumber,
  time: number,
  scrollOffset = 0
): void {
  const { width, height, corridorLeft, corridorRight, fortressWallY } = metrics;
  const loopHeight = height + 90;
  for (const prop of coralProps) {
    if (scrollOffset > 0) {
      const wrappedY = ((prop.y + scrollOffset) % loopHeight) - 45;
      drawCoralProp(ctx, { ...prop, y: wrappedY }, time);
    } else {
      drawCoralProp(ctx, prop, time);
    }
  }

  const wallDark =
    stage === 2 || stage === 8
      ? '#081b26'
      : stage === 3 || stage === 9
      ? '#1a070b'
      : stage === 4
      ? '#022c22'
      : stage === 5
      ? '#0f2942'
      : stage === 6 || stage === 7
      ? '#082f49'
      : '#061c2e';
  const wallMid =
    stage === 2 || stage === 8
      ? '#113c47'
      : stage === 3 || stage === 9
      ? '#451218'
      : stage === 4
      ? '#065f46'
      : stage === 5
      ? '#1e4e6e'
      : stage === 6 || stage === 7
      ? '#0369a1'
      : '#0f3d58';
  const wallEdge =
    stage === 2 || stage === 8
      ? '#1e606b'
      : stage === 3 || stage === 9
      ? '#9a3412'
      : stage === 4
      ? '#10b981'
      : stage === 5
      ? '#38bdf8'
      : stage === 6 || stage === 7
      ? '#22d3ee'
      : '#1c5d7a';
  const rimGlow =
    stage === 2 || stage === 8
      ? 'rgba(94, 234, 212, 0.5)'
      : stage === 3 || stage === 9
      ? 'rgba(251, 146, 60, 0.65)'
      : stage === 4
      ? 'rgba(110, 231, 183, 0.52)'
      : stage === 5
      ? 'rgba(253, 224, 71, 0.48)'
      : stage === 6 || stage === 7
      ? 'rgba(165, 243, 252, 0.68)'
      : 'rgba(103, 232, 249, 0.4)';

  const rimEndY = scrollOffset > 0 || isChaseStage(stage) ? height : fortressWallY;

  ctx.save();
  // Left sculpted wall
  const leftGrad = ctx.createLinearGradient(0, 0, corridorLeft + 10, 0);
  leftGrad.addColorStop(0, wallDark);
  leftGrad.addColorStop(0.68, wallMid);
  leftGrad.addColorStop(1, wallEdge);
  ctx.fillStyle = leftGrad;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(corridorLeft - 4, 0);
  for (let y = 0; y <= height + 64; y += 52) {
    const sy = y - scrollOffset;
    const ridge = Math.sin(sy * 0.022) * 5.5 + Math.cos(sy * 0.052) * 3.5;
    ctx.lineTo(corridorLeft - 3 + ridge, y);
  }
  ctx.lineTo(0, height);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = rimGlow;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  for (let y = 0; y <= rimEndY; y += 36) {
    const sy = y - scrollOffset;
    const ridge = Math.sin(sy * 0.022) * 4.5 + Math.cos(sy * 0.052) * 3;
    if (y === 0) ctx.moveTo(corridorLeft - 2 + ridge, y);
    else ctx.lineTo(corridorLeft - 2 + ridge, y);
  }
  ctx.stroke();

  // Right sculpted wall
  const rightGrad = ctx.createLinearGradient(corridorRight - 10, 0, width, 0);
  rightGrad.addColorStop(0, wallEdge);
  rightGrad.addColorStop(0.32, wallMid);
  rightGrad.addColorStop(1, wallDark);
  ctx.fillStyle = rightGrad;
  ctx.beginPath();
  ctx.moveTo(width, 0);
  ctx.lineTo(corridorRight + 4, 0);
  for (let y = 0; y <= height + 64; y += 52) {
    const sy = y - scrollOffset;
    const ridge = Math.cos(sy * 0.024) * 5.5 + Math.sin(sy * 0.048) * 3.5;
    ctx.lineTo(corridorRight + 3 + ridge, y);
  }
  ctx.lineTo(width, height);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = rimGlow;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  for (let y = 0; y <= rimEndY; y += 36) {
    const sy = y - scrollOffset;
    const ridge = Math.cos(sy * 0.024) * 4.5 + Math.sin(sy * 0.048) * 3;
    if (y === 0) ctx.moveTo(corridorRight + 2 + ridge, y);
    else ctx.lineTo(corridorRight + 2 + ridge, y);
  }
  ctx.stroke();
  ctx.restore();
}

function drawCoralProp(
  ctx: CanvasRenderingContext2D,
  prop: CoralProp,
  time: number
): void {
  ctx.save();
  ctx.translate(prop.x, prop.y);
  if (prop.side === 'left') {
    ctx.rotate(Math.PI / 2);
  } else {
    ctx.rotate(-Math.PI / 2);
  }
  ctx.scale(prop.scale, prop.scale);

  const sway = Math.sin(time * 1.8 + prop.phase) * 5;

  if (prop.kind === 'staghorn') {
    ctx.strokeStyle = prop.color;
    ctx.lineCap = 'round';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(0, 6);
    ctx.quadraticCurveTo(sway * 0.3, -18, -14 + sway * 0.6, -34);
    ctx.moveTo(0, -10);
    ctx.quadraticCurveTo(6 + sway * 0.3, -24, 14 + sway * 0.7, -38);
    ctx.moveTo(-6 + sway * 0.3, -20);
    ctx.lineTo(-2 + sway * 0.8, -42);
    ctx.stroke();

    ctx.fillStyle = prop.accent;
    ctx.beginPath();
    ctx.arc(-14 + sway * 0.6, -34, 3.5, 0, Math.PI * 2);
    ctx.arc(14 + sway * 0.7, -38, 3.5, 0, Math.PI * 2);
    ctx.arc(-2 + sway * 0.8, -42, 3.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (prop.kind === 'fan') {
    ctx.strokeStyle = prop.color;
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(0, 4);
      ctx.quadraticCurveTo(
        i * 7 + sway * 0.4,
        -18,
        i * 12 + sway * 0.8,
        -32 + Math.abs(i) * 4
      );
      ctx.stroke();
    }
    ctx.strokeStyle = prop.accent;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(sway * 0.4, -18, 16, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
  } else if (prop.kind === 'anemone') {
    ctx.fillStyle = prop.color;
    ctx.beginPath();
    ctx.ellipse(0, 2, 16, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    for (let i = -3; i <= 3; i++) {
      const tipX = i * 5.2 + Math.sin(time * 2.8 + prop.phase + i) * 4;
      const tipY = -22 + Math.abs(i) * 2.2;
      ctx.strokeStyle = prop.color;
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(i * 3, 0);
      ctx.quadraticCurveTo(i * 4, -12, tipX, tipY);
      ctx.stroke();

      ctx.fillStyle = prop.accent;
      ctx.beginPath();
      ctx.arc(tipX, tipY, 2.6, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (prop.kind === 'kelp') {
    ctx.strokeStyle = prop.color;
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 6);
    ctx.bezierCurveTo(-10 + sway, -16, 12 + sway, -34, sway * 1.4, -52);
    ctx.stroke();

    ctx.fillStyle = prop.accent;
    for (let k = 1; k <= 3; k++) {
      const ly = -k * 13;
      const lx = sway * (k * 0.35) + (k % 2 === 0 ? 7 : -7);
      ctx.beginPath();
      ctx.ellipse(lx, ly, 7, 3.2, k % 2 === 0 ? -0.4 : 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    ctx.fillStyle = prop.color;
    ctx.beginPath();
    ctx.arc(0, 4, 18, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = prop.accent;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(-5, -2, 6, Math.PI * 1.05, Math.PI * 1.9);
    ctx.moveTo(3, -3);
    ctx.arc(6, -1, 5, Math.PI * 1.1, Math.PI * 1.95);
    ctx.stroke();
  }

  ctx.restore();
}

function drawCoralFortress(
  ctx: CanvasRenderingContext2D,
  metrics: ArenaMetrics,
  hp: number,
  maxHp: number,
  hitFlash: number,
  healFlash: number,
  stage: StageNumber,
  time: number
): void {
  const { width, height, corridorLeft, corridorRight, fortressWallY } = metrics;
  const ratio = Math.max(0, Math.min(1, hp / Math.max(1, maxHp)));
  ctx.save();

  const wallGrad = ctx.createLinearGradient(0, height, 0, fortressWallY - 14);
  if (stage === 2) {
    // Timber & Mossy Sunken Hull Bulwark
    wallGrad.addColorStop(0, '#13262f');
    wallGrad.addColorStop(0.45, '#1f4952');
    wallGrad.addColorStop(0.82, '#2c7a7b');
    wallGrad.addColorStop(1, '#5eead4');
  } else if (stage === 3) {
    // Obsidian & Molten Lava Rampart
    wallGrad.addColorStop(0, '#1c0a0a');
    wallGrad.addColorStop(0.45, '#591c12');
    wallGrad.addColorStop(0.82, '#b91c1c');
    wallGrad.addColorStop(1, '#fb923c');
  } else if (stage === 4) {
    // Lush Emerald Kelp & Anemone Barrier
    wallGrad.addColorStop(0, '#022c22');
    wallGrad.addColorStop(0.45, '#065f46');
    wallGrad.addColorStop(0.82, '#059669');
    wallGrad.addColorStop(1, '#34d399');
  } else if (stage === 5) {
    // Sun-Warmed Coastal Rock & Pier Bulwark
    wallGrad.addColorStop(0, '#292524');
    wallGrad.addColorStop(0.45, '#57534e');
    wallGrad.addColorStop(0.82, '#b45309');
    wallGrad.addColorStop(1, '#fbbf24');
  } else if (stage === 6) {
    // Marine Life Institute Brushed Steel & Acrylic Glass Wall
    wallGrad.addColorStop(0, '#0f172a');
    wallGrad.addColorStop(0.45, '#1e3a5f');
    wallGrad.addColorStop(0.82, '#0284c7');
    wallGrad.addColorStop(1, '#67e8f9');
  } else {
    wallGrad.addColorStop(0, '#3b1d45');
    wallGrad.addColorStop(0.45, '#7c2d5c');
    wallGrad.addColorStop(0.82, '#c24667');
    wallGrad.addColorStop(1, '#f4727e');
  }

  ctx.fillStyle = wallGrad;
  ctx.beginPath();
  ctx.moveTo(0, height);
  ctx.lineTo(0, fortressWallY + 8);

  const steps = Math.max(10, Math.round(width / 60));
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const x = t * width;
    const bulge = i % 2 === 0 ? -7 : 6;
    const y = fortressWallY + bulge - Math.sin(t * Math.PI) * 9;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(width, height);
  ctx.closePath();
  ctx.fill();

  // Carved reef arches across the full width with soft ambient occlusion
  ctx.fillStyle = 'rgba(255, 228, 220, 0.16)';
  for (let x = 76; x < width - 86; x += 120) {
    roundedRectPath(ctx, x, fortressWallY + 34, 68, 38, 14);
    ctx.fill();
  }

  // Pixar 2026 underwater caustic light shimmer gliding over the coral bastion
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  ctx.strokeStyle = 'rgba(224, 242, 254, 0.24)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  for (let x = 0; x <= width; x += 26) {
    const cy = fortressWallY + 14 + Math.sin(x * 0.032 + time * 2.1) * 6;
    if (x === 0) ctx.moveTo(x, cy);
    else ctx.lineTo(x, cy);
  }
  ctx.stroke();
  ctx.restore();

  // Living sculpted 3D coral crown tufts distributed across the bastion
  const tuftCount = Math.max(5, Math.round(width / 150));
  for (let i = 0; i < tuftCount; i++) {
    const t = (i + 0.5) / tuftCount;
    const tx = corridorLeft + t * (corridorRight - corridorLeft);
    const ty = fortressWallY + (Math.abs(t - 0.5) < 0.12 ? -6 : 3);
    const pulse = Math.sin(time * 2.4 + i) * 2;
    const tr = 16 + pulse * 0.4;
    const tuftGrad = ctx.createRadialGradient(tx - 5, ty - 5, 2, tx, ty, tr);
    tuftGrad.addColorStop(0, '#fef08a');
    tuftGrad.addColorStop(0.45, i % 2 === 0 ? '#fb7185' : '#fb923c');
    tuftGrad.addColorStop(1, i % 2 === 0 ? '#9f1239' : '#9a3412');
    ctx.fillStyle = tuftGrad;
    ctx.beginPath();
    ctx.arc(tx, ty, tr, 0, Math.PI * 2);
    ctx.fill();

    // Wet specular catchlight
    ctx.fillStyle = 'rgba(255, 255, 255, 0.48)';
    ctx.beginPath();
    ctx.ellipse(tx - 5, ty - 5, 5.2, 3.1, -0.45, 0, Math.PI * 2);
    ctx.fill();
  }

  // Central Heart of the Reef crystal core
  const coreX = width / 2;
  const coreY = fortressWallY + Math.min(54, (height - fortressWallY) * 0.48);
  const corePulse = 0.85 + Math.sin(time * 3.5) * 0.15;
  const coreColor =
    ratio > 0.6
      ? `rgba(56, 189, 248, ${0.5 * corePulse})`
      : ratio > 0.3
      ? `rgba(251, 191, 36, ${0.5 * corePulse})`
      : `rgba(248, 113, 113, ${0.62 * corePulse})`;

  const coreGlow = ctx.createRadialGradient(coreX, coreY, 6, coreX, coreY, 68);
  coreGlow.addColorStop(0, coreColor);
  coreGlow.addColorStop(1, 'rgba(56, 189, 248, 0)');
  ctx.fillStyle = coreGlow;
  ctx.beginPath();
  ctx.arc(coreX, coreY, 68, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.arc(coreX, coreY, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#fda4af';
  ctx.lineWidth = 3;
  ctx.stroke();

  const innerGrad = ctx.createRadialGradient(coreX - 5, coreY - 5, 3, coreX, coreY, 17);
  innerGrad.addColorStop(0, '#ffffff');
  innerGrad.addColorStop(0.45, ratio > 0.35 ? '#67e8f9' : '#fca5a5');
  innerGrad.addColorStop(1, ratio > 0.35 ? '#0284c7' : '#dc2626');
  ctx.fillStyle = innerGrad;
  ctx.beginPath();
  ctx.arc(coreX, coreY, 17 * (0.94 + corePulse * 0.06), 0, Math.PI * 2);
  ctx.fill();

  // Protective aqua shimmer barrier across full corridor width
  const shimmerAlpha = 0.24 + ratio * 0.3 + Math.sin(time * 4) * 0.06;
  ctx.strokeStyle =
    ratio > 0.35
      ? `rgba(103, 232, 249, ${shimmerAlpha})`
      : `rgba(251, 113, 133, ${shimmerAlpha + 0.16})`;
  ctx.lineWidth = 3;
  ctx.beginPath();
  for (let x = corridorLeft; x <= corridorRight; x += 20) {
    const y = fortressWallY - 11 + Math.sin(x * 0.03 + time * 3) * 3;
    if (x === corridorLeft) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();

  // Visible damage fissures
  if (ratio < 0.72) {
    ctx.strokeStyle = '#1e0b1a';
    ctx.lineWidth = 2.6;
    const crackCount = ratio < 0.38 ? 7 : 4;
    const span = corridorRight - corridorLeft;
    for (let c = 0; c < crackCount; c++) {
      const cx = corridorLeft + ((c + 0.5) / crackCount) * span;
      ctx.beginPath();
      ctx.moveTo(cx, fortressWallY + 4);
      ctx.lineTo(cx + (c % 2 === 0 ? 12 : -14), fortressWallY + 24);
      ctx.lineTo(cx + (c % 2 === 0 ? -6 : 8), fortressWallY + 44);
      ctx.stroke();
    }
  }

  if (hitFlash > 0) {
    ctx.fillStyle = `rgba(244, 63, 94, ${hitFlash * 0.45})`;
    ctx.fillRect(0, fortressWallY - 14, width, height - fortressWallY + 14);
  }

  if (healFlash > 0) {
    const healGrad = ctx.createLinearGradient(0, fortressWallY - 18, width, height);
    healGrad.addColorStop(0, `rgba(110, 231, 183, ${healFlash * 0.52})`);
    healGrad.addColorStop(0.5, `rgba(253, 224, 71, ${healFlash * 0.58})`);
    healGrad.addColorStop(1, `rgba(56, 189, 248, ${healFlash * 0.45})`);
    ctx.fillStyle = healGrad;
    ctx.fillRect(0, fortressWallY - 18, width, height - fortressWallY + 18);
  }

  ctx.restore();
}

function drawAimLine(
  ctx: CanvasRenderingContext2D,
  player: PlayerFish,
  time: number
): void {
  const dx = player.aimX - player.x;
  const dy = player.aimY - player.y;
  const dist = Math.hypot(dx, dy);
  if (dist < 40) return;

  ctx.save();
  const maxLen = Math.min(dist - 16, 440);
  const steps = Math.floor(maxLen / 28);
  const ux = dx / dist;
  const uy = dy / dist;

  for (let i = 1; i <= steps; i++) {
    const offset = (time * 150) % 28;
    const d = i * 28 + offset;
    if (d > maxLen) continue;
    const px = player.x + ux * (d + 18);
    const py = player.y + uy * (d + 18);
    const fade = 1 - d / maxLen;
    ctx.fillStyle = `rgba(165, 243, 252, ${fade * 0.45})`;
    ctx.beginPath();
    ctx.arc(px, py, 2.5 * fade + 1, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function traceSpeciesBodyPath(
  ctx: CanvasRenderingContext2D,
  species: FishSpeciesId
): void {
  if (species === 'carp') {
    // Plump, chubby Royal Comic Carp silhouette (rounded snout, full belly, broad torso)
    ctx.beginPath();
    ctx.moveTo(25, 0);
    ctx.bezierCurveTo(24, -14.5, 11, -19.5, -4, -18);
    ctx.bezierCurveTo(-16, -16.5, -21, -8.5, -24, -4.8);
    ctx.lineTo(-24, 4.8);
    ctx.bezierCurveTo(-21, 8.5, -16, 16.5, -4, 18);
    ctx.bezierCurveTo(11, 19.5, 24, 14.5, 25, 0);
    ctx.closePath();
    return;
  }

  if (species === 'catfish') {
    // Broad flat-headed Comic Catfish silhouette (wide cheeky head tapering smoothly back)
    ctx.beginPath();
    ctx.moveTo(24, -4.5);
    ctx.quadraticCurveTo(27.5, 0, 24, 4.5);
    ctx.bezierCurveTo(22, 15.5, 10, 18.5, -3, 15);
    ctx.bezierCurveTo(-14, 12, -20, 6.5, -25, 3.8);
    ctx.lineTo(-25, -3.8);
    ctx.bezierCurveTo(-20, -6.5, -14, -12, -3, -15);
    ctx.bezierCurveTo(10, -18.5, 22, -15.5, 24, -4.5);
    ctx.closePath();
    return;
  }

  if (species === 'dolphin') {
    // Sleek Comic Bottlenose Dolphin silhouette with iconic protruding snout/rostrum
    ctx.beginPath();
    ctx.moveTo(32.5, 0);
    ctx.bezierCurveTo(31.5, -4.2, 24.5, -4.6, 21.5, -6.5);
    ctx.bezierCurveTo(17, -14.5, 6, -16, -6, -13.5);
    ctx.bezierCurveTo(-16, -11.5, -22, -6, -26, -3.5);
    ctx.lineTo(-26, 3.5);
    ctx.bezierCurveTo(-22, 6, -16, 11.5, -6, 13.5);
    ctx.bezierCurveTo(6, 16, 17, 14.5, 21.5, 6.5);
    ctx.bezierCurveTo(24.5, 4.6, 31.5, 4.2, 32.5, 0);
    ctx.closePath();
    return;
  }

  // Default: Sculpted aerodynamic Reef Guardian silhouette
  ctx.beginPath();
  ctx.moveTo(26, 0);
  ctx.bezierCurveTo(23, -12, 8, -16.5, -5, -14.5);
  ctx.bezierCurveTo(-15, -13, -20, -6.5, -24, -3.6);
  ctx.lineTo(-24, 3.6);
  ctx.bezierCurveTo(-20, 6.5, -15, 13, -5, 14.5);
  ctx.bezierCurveTo(8, 16.5, 23, 12, 26, 0);
  ctx.closePath();
}

export function drawCustomizedPlayerFish(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angle: number,
  swimPhase: number,
  recoil: number,
  muzzleFlash: number,
  appearance: FishAppearance,
  time: number
): void {
  const species: FishSpeciesId = appearance.species ?? 'guardian';
  const pal = FISH_COLOR_PALETTES[appearance.bodyColor] ?? FISH_COLOR_PALETTES.coral;
  // Soft Pixar 3D deep-ocean contour instead of harsh comic-book jet-black ink
  const ink = 'rgba(7, 25, 48, 0.58)';

  ctx.save();
  const recoilOffset = recoil * 7;
  const drawX = x - Math.cos(angle) * recoilOffset + Math.sin(time * 4.5) * 2.2;
  const drawY = y - Math.sin(angle) * recoilOffset;

  ctx.translate(drawX, drawY);
  ctx.rotate(angle);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  const tailWag = Math.sin(swimPhase) * 6.8;
  const tailSecondary = Math.sin(swimPhase - 0.8) * 3.6;
  const finFlutter = Math.sin(swimPhase * 1.35) * 0.3;

  // Punchy comic hero backdrop glow
  const aura = ctx.createRadialGradient(2, 0, 6, 2, 0, 44);
  aura.addColorStop(0, species === 'sponge_hero' ? 'rgba(253, 224, 71, 0.55)' : pal.aura);
  aura.addColorStop(1, 'rgba(103, 232, 249, 0)');
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(2, 0, 44, 0, Math.PI * 2);
  ctx.fill();

  // SPECIAL PLAYABLE HERO: Square Sponge Hero (Gąbek Kanciastoporty!)
  if (species === 'sponge_hero') {
    const bounce = Math.sin(swimPhase * 1.1) * 1.8;
    ctx.save();
    // Rotate upright-friendly forward orientation (nose/eyes toward +X firing direction)
    // Waving little sponge arms & bubble wand on right/left
    const armWave = Math.sin(swimPhase * 1.4) * 5;
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(4, -15);
    ctx.quadraticCurveTo(16, -24 + armWave, 24, -18 + armWave);
    ctx.moveTo(4, 15);
    ctx.quadraticCurveTo(16, 24 - armWave, 24, 18 - armWave);
    ctx.stroke();

    // Little brown shoes / legs kicking behind
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-16, -7);
    ctx.lineTo(-27, -9 + tailWag * 0.4);
    ctx.moveTo(-16, 7);
    ctx.lineTo(-27, 9 - tailWag * 0.4);
    ctx.stroke();
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.ellipse(-29, -9 + tailWag * 0.4, 4.5, 3.2, 0, 0, Math.PI * 2);
    ctx.ellipse(-29, 9 - tailWag * 0.4, 4.5, 3.2, 0, 0, Math.PI * 2);
    ctx.fill();

    // Brown square pants (rear portion)
    ctx.fillStyle = '#92400e';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(-20, -14.5, 9, 29, 4);
    ctx.fill();
    ctx.stroke();

    // Crisp white shirt collar strip
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.roundRect(-12, -14.5, 6, 29, 2);
    ctx.fill();
    ctx.stroke();

    // Iconic red tie!
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.moveTo(-12, 0);
    ctx.lineTo(-16, -4.5);
    ctx.lineTo(-20, 0);
    ctx.lineTo(-16, 4.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Bright yellow porous square sponge body!
    const sGrad = ctx.createLinearGradient(-8, -17, 22, 17);
    sGrad.addColorStop(0, '#fef08a');
    sGrad.addColorStop(0.55, '#facc15');
    sGrad.addColorStop(1, '#eab308');
    ctx.fillStyle = sGrad;
    ctx.beginPath();
    ctx.roundRect(-7, -16 + bounce * 0.3, 28, 32, 6);
    ctx.fill();
    ctx.stroke();

    // Cute darker-yellow sponge pores
    ctx.fillStyle = 'rgba(161, 98, 7, 0.42)';
    for (const [px, py, pr] of [
      [-1, -11, 2.6],
      [-2, 10, 2.4],
      [14, -12, 2.2],
      [15, 11, 2.5],
      [4, 12.5, 1.8],
    ]) {
      ctx.beginPath();
      ctx.arc(px, py, pr, 0, Math.PI * 2);
      ctx.fill();
    }

    // Two big cheerful cartoon blue eyes
    for (const ey of [-6.5, 6.5]) {
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(10.5, ey, 5.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#0ea5e9';
      ctx.beginPath();
      ctx.arc(11.8, ey, 2.8, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(12.2, ey, 1.4, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(13, ey - 1.2, 0.9, 0, Math.PI * 2);
      ctx.fill();
    }

    // Happy buck-tooth grin + golden bubble wand tip at nose
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.1;
    ctx.fillRect(19, -3.5, 3, 2.6);
    ctx.strokeRect(19, -3.5, 3, 2.6);
    ctx.fillRect(19, 0.9, 3, 2.6);
    ctx.strokeRect(19, 0.9, 3, 2.6);

    // Muzzle bubble sparkle when firing
    if (muzzleFlash > 0.05) {
      ctx.fillStyle = `rgba(254, 240, 138, ${muzzleFlash * 0.85})`;
      ctx.beginPath();
      ctx.arc(27, 0, 5 + muzzleFlash * 6, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
    ctx.restore();
    return;
  }

  // MYTHIC PUZZLE REWARD PRESTIGE AURAS (Distinct in-battle visual flair!)
  if (appearance.bodyColor === 'dory') {
    // Mythic Sovereign Dory: shimmering golden tidal current ring + 3 orbiting luminous pearls
    ctx.save();
    ctx.strokeStyle = 'rgba(253, 224, 71, 0.72)';
    ctx.lineWidth = 2.2;
    ctx.setLineDash([12, 8]);
    ctx.beginPath();
    ctx.arc(0, 0, 34 + Math.sin(time * 4) * 2, time * 1.8, time * 1.8 + Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    for (let i = 0; i < 3; i++) {
      const pa = time * 2.6 + (i * Math.PI * 2) / 3;
      const px = Math.cos(pa) * 34;
      const py = Math.sin(pa) * 26;
      const pg = ctx.createRadialGradient(px - 1.5, py - 1.5, 0.5, px, py, 5.5);
      pg.addColorStop(0, '#ffffff');
      pg.addColorStop(0.55, '#fef08a');
      pg.addColorStop(1, '#38bdf8');
      ctx.fillStyle = pg;
      ctx.beginPath();
      ctx.arc(px, py, 4.6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  } else if (appearance.bodyColor === 'clownfish') {
    // Mythic Solar Clownfish: blooming coral-anemone solar ring + orbiting fiery golden embers
    ctx.save();
    ctx.strokeStyle = 'rgba(251, 146, 60, 0.78)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(0, 0, 32 + Math.sin(time * 5) * 2.2, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 5; i++) {
      const pa = -time * 2.2 + (i * Math.PI * 2) / 5;
      const px = Math.cos(pa) * 33;
      const py = Math.sin(pa) * 27;
      ctx.fillStyle = i % 2 === 0 ? '#fde047' : '#fb7185';
      ctx.beginPath();
      ctx.ellipse(px, py, 5.5, 2.8, pa, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Flowing Comic Hero Cape, Royal Mantle, Santa Cloak, or Fluttering Winter Scarf (drawn behind body)
  if (
    appearance.outfit === 'cape' ||
    appearance.outfit === 'royal_robe' ||
    appearance.outfit === 'santa_suit' ||
    appearance.outfit === 'winter_scarf'
  ) {
    const wave = Math.sin(time * 10 + swimPhase * 0.5) * 6.5;
    if (appearance.outfit === 'winter_scarf') {
      // Fluttering red-and-white peppermint striped winter scarf tails!
      ctx.save();
      ctx.fillStyle = '#dc2626';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(4, -8);
      ctx.quadraticCurveTo(-14, -18 + wave * 0.5, -36, -12 + wave);
      ctx.lineTo(-34, -2 + wave);
      ctx.quadraticCurveTo(-14, -8 + wave * 0.4, 4, 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // White candy stripes on scarf tail
      ctx.fillStyle = '#ffffff';
      for (const sx of [-10, -20, -30]) {
        ctx.fillRect(sx, -13 + wave * ((Math.abs(sx) / 36) * 0.9), 4.5, 9);
      }
      ctx.restore();
    } else {
      const isRoyal = appearance.outfit === 'royal_robe';
      const isSanta = appearance.outfit === 'santa_suit';
      ctx.save();
      ctx.fillStyle = isRoyal ? '#9333ea' : isSanta ? '#dc2626' : '#ef4444';
      ctx.beginPath();
      ctx.moveTo(5, -13);
      ctx.bezierCurveTo(-12, -25 + wave * 0.4, -30, -24 + wave * 0.8, isRoyal ? -48 : -44, -17 + wave);
      ctx.quadraticCurveTo(-38, wave * 0.5, isRoyal ? -48 : -44, 17 + wave);
      ctx.bezierCurveTo(-30, 24 + wave * 0.8, -12, 25 + wave * 0.4, 5, 13);
      ctx.closePath();
      ctx.fill();

      // Hard comic cel-shadow fold on lower half of cape
      ctx.fillStyle = isRoyal ? '#581c87' : '#991b1b';
      ctx.beginPath();
      ctx.moveTo(5, 2);
      ctx.quadraticCurveTo(-18, 6 + wave * 0.4, isRoyal ? -48 : -44, 17 + wave);
      ctx.bezierCurveTo(-30, 24 + wave * 0.8, -12, 25 + wave * 0.4, 5, 13);
      ctx.closePath();
      ctx.fill();

      // Plush white Santa fur trim OR gold inner trim + bold comic black ink outline
      ctx.strokeStyle = isSanta ? '#ffffff' : isRoyal ? '#fde047' : '#fbbf24';
      ctx.lineWidth = isSanta ? 5.2 : isRoyal ? 4.4 : 3.6;
      ctx.beginPath();
      ctx.moveTo(5, -13);
      ctx.bezierCurveTo(-12, -25 + wave * 0.4, -30, -24 + wave * 0.8, isRoyal ? -48 : -44, -17 + wave);
      ctx.quadraticCurveTo(-38, wave * 0.5, isRoyal ? -48 : -44, 17 + wave);
      ctx.bezierCurveTo(-30, 24 + wave * 0.8, -12, 25 + wave * 0.4, 5, 13);
      ctx.closePath();
      ctx.stroke();

      ctx.strokeStyle = ink;
      ctx.lineWidth = 3;
      ctx.stroke();

      if (isRoyal) {
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.arc(-20, -8 + wave * 0.4, 2.4, 0, Math.PI * 2);
        ctx.arc(-20, 8 + wave * 0.4, 2.4, 0, Math.PI * 2);
        ctx.arc(-32, wave * 0.6, 2.6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  // Bold Comic-Inked Forked Caudal Tail Fin
  const isDory = appearance.bodyColor === 'dory';
  const isClownfish = appearance.bodyColor === 'clownfish';
  const isGolden = appearance.bodyColor === 'golden';
  const isPrism = appearance.bodyColor === 'prism';
  const tailGrad = ctx.createLinearGradient(-20, 0, -43, 0);
  if (isDory) {
    tailGrad.addColorStop(0, '#facc15');
    tailGrad.addColorStop(0.65, '#fde047');
    tailGrad.addColorStop(1, '#fef08a');
  } else if (isClownfish) {
    tailGrad.addColorStop(0, '#fb923c');
    tailGrad.addColorStop(0.7, '#f97316');
    tailGrad.addColorStop(1, '#0f172a');
  } else {
    tailGrad.addColorStop(0, pal.tail);
    tailGrad.addColorStop(0.7, pal.bodyEnd);
    tailGrad.addColorStop(1, '#ffffff');
  }
  ctx.fillStyle = tailGrad;
  const traceSpeciesTail = () => {
    ctx.beginPath();
    if (species === 'carp') {
      // Wide scalloped Koi/Carp comic fan tail
      ctx.moveTo(-21, -5);
      ctx.bezierCurveTo(-30, -16 + tailSecondary, -38, -22 + tailWag, -44, -14 + tailWag);
      ctx.quadraticCurveTo(-46, -5 + tailWag * 0.8, -42, tailWag * 0.5);
      ctx.quadraticCurveTo(-46, 5 + tailWag * 0.8, -44, 14 + tailWag);
      ctx.bezierCurveTo(-38, 22 + tailWag, -30, 16 + tailSecondary, -21, 5);
    } else if (species === 'catfish') {
      // Chunky rounded paddle comic catfish tail
      ctx.moveTo(-22, -4.5);
      ctx.bezierCurveTo(-31, -13 + tailSecondary, -42, -16 + tailWag, -45, -7 + tailWag);
      ctx.quadraticCurveTo(-48, tailWag * 0.7, -45, 7 + tailWag);
      ctx.bezierCurveTo(-42, 16 + tailWag, -31, 13 + tailSecondary, -22, 4.5);
    } else if (species === 'dolphin') {
      // Sleek sweeping crescent dolphin tail flukes
      ctx.moveTo(-23, -3.5);
      ctx.bezierCurveTo(-31, -12 + tailSecondary, -38, -23 + tailWag, -46, -21 + tailWag);
      ctx.quadraticCurveTo(-37, -7 + tailWag * 0.6, -34, tailWag * 0.35);
      ctx.quadraticCurveTo(-37, 7 + tailWag * 0.6, -46, 21 + tailWag);
      ctx.bezierCurveTo(-38, 23 + tailWag, -31, 12 + tailSecondary, -23, 3.5);
    } else {
      ctx.moveTo(-20, -4);
      ctx.bezierCurveTo(-28, -12 + tailSecondary, -35, -19 + tailWag, -43, -16 + tailWag);
      ctx.quadraticCurveTo(-33, -4 + tailWag * 0.5, -30, tailWag * 0.35);
      ctx.quadraticCurveTo(-33, 4 + tailWag * 0.5, -43, 16 + tailWag);
      ctx.bezierCurveTo(-35, 19 + tailWag, -28, 12 + tailSecondary, -20, 4);
    }
    ctx.closePath();
  };
  traceSpeciesTail();
  ctx.fill();

  // Crisp comic ink tail rays
  if (species !== 'dolphin') {
    ctx.strokeStyle = 'rgba(2, 6, 23, 0.45)';
    ctx.lineWidth = 1.6;
    for (const offset of [-10, -4.5, 4.5, 10]) {
      ctx.beginPath();
      ctx.moveTo(-22, offset * 0.2);
      ctx.quadraticCurveTo(-30, offset * 0.65 + tailSecondary * 0.5, -39, offset + tailWag * 0.85);
      ctx.stroke();
    }
  }

  // Delicate sculpted tail rim contour
  ctx.strokeStyle = ink;
  ctx.lineWidth = 1.9;
  traceSpeciesTail();
  ctx.stroke();

  // Comic-Inked Fluttering Pectoral Fins
  for (const dir of [-1, 1]) {
    ctx.save();
    ctx.translate(1, dir * 12.2);
    ctx.rotate(dir * (0.38 - finFlutter));
    const finGrad = ctx.createLinearGradient(4, 0, -14, dir * 13);
    if (isDory) {
      finGrad.addColorStop(0, '#2563eb');
      finGrad.addColorStop(0.55, '#0f172a');
      finGrad.addColorStop(1, '#fde047');
    } else if (isClownfish) {
      finGrad.addColorStop(0, '#fb923c');
      finGrad.addColorStop(0.68, '#ea580c');
      finGrad.addColorStop(1, '#0f172a');
    } else {
      finGrad.addColorStop(0, pal.fin);
      finGrad.addColorStop(0.75, pal.bodyEnd);
      finGrad.addColorStop(1, '#ffffff');
    }
    ctx.fillStyle = finGrad;
    ctx.beginPath();
    ctx.moveTo(6, 0);
    ctx.bezierCurveTo(2, dir * 11, -8, dir * 15.5, -15, dir * 10);
    ctx.bezierCurveTo(-11, dir * 4, -5, dir * 1.5, -4, 0);
    ctx.closePath();
    ctx.fill();

    // Comic fin rays
    ctx.strokeStyle = 'rgba(2, 6, 23, 0.45)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(2, dir * 1.5);
    ctx.lineTo(-9.5, dir * 9.5);
    ctx.moveTo(-1, dir * 1.2);
    ctx.lineTo(-12, dir * 6.8);
    ctx.stroke();

    // Sculpted Pixar fin contour
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.moveTo(6, 0);
    ctx.bezierCurveTo(2, dir * 11, -8, dir * 15.5, -15, dir * 10);
    ctx.bezierCurveTo(-11, dir * 4, -5, dir * 1.5, -4, 0);
    ctx.closePath();
    ctx.stroke();
    ctx.restore();
  }

  // Vibrant Comic Cel-Shaded Fish Body
  if (isPrism) {
    const hue0 = (time * 95) % 360;
    const hue1 = (hue0 + 115) % 360;
    const hue2 = (hue0 + 230) % 360;
    const prismGrad = ctx.createLinearGradient(26, -15, -24, 15);
    prismGrad.addColorStop(0, `hsl(${hue0}, 98%, 68%)`);
    prismGrad.addColorStop(0.5, `hsl(${hue1}, 98%, 62%)`);
    prismGrad.addColorStop(1, `hsl(${hue2}, 94%, 56%)`);
    ctx.fillStyle = prismGrad;
  } else if (isGolden) {
    const goldGrad = ctx.createLinearGradient(0, -16, 0, 16);
    goldGrad.addColorStop(0, '#fef9c3');
    goldGrad.addColorStop(0.42, '#facc15');
    goldGrad.addColorStop(0.72, '#f59e0b');
    goldGrad.addColorStop(1, '#b45309');
    ctx.fillStyle = goldGrad;
  } else {
    const bodyGrad = ctx.createLinearGradient(10, -16, -10, 16);
    bodyGrad.addColorStop(0, pal.bodyEnd);
    bodyGrad.addColorStop(0.52, pal.bodyMid);
    bodyGrad.addColorStop(1, pal.bodyStart);
    ctx.fillStyle = bodyGrad;
  }
  traceSpeciesBodyPath(ctx, species);
  ctx.fill();

  // Clipped Comic Cel-Shading, Halftone Dots, Patterns & Outfits
  ctx.save();
  traceSpeciesBodyPath(ctx, species);
  ctx.clip();

  // Dolphin sleek pale belly sweep
  if (species === 'dolphin') {
    ctx.fillStyle = 'rgba(248, 250, 252, 0.56)';
    ctx.beginPath();
    ctx.ellipse(2, 10.5, 22, 6.2, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (species === 'carp') {
    // Extra chunky koi/carp scales hint
    ctx.strokeStyle = 'rgba(2, 6, 23, 0.25)';
    ctx.lineWidth = 1.6;
    for (let sx = -15; sx <= 6; sx += 7) {
      for (let sy = -12; sy <= 12; sy += 6.5) {
        ctx.beginPath();
        ctx.arc(sx, sy, 3.8, -Math.PI * 0.45, Math.PI * 0.45);
        ctx.stroke();
      }
    }
  }

  // Volumetric Pixar 2026 3D lower-body ambient occlusion & subsurface ocean bounce
  const aoGrad = ctx.createLinearGradient(0, -14, 0, 17);
  aoGrad.addColorStop(0, 'rgba(255, 255, 255, 0.14)');
  aoGrad.addColorStop(0.55, 'rgba(7, 25, 48, 0)');
  aoGrad.addColorStop(0.86, 'rgba(4, 18, 38, 0.28)');
  aoGrad.addColorStop(1, 'rgba(103, 232, 249, 0.22)'); // aqua subsurface belly bounce
  ctx.fillStyle = aoGrad;
  ctx.fillRect(-30, -22, 66, 44);

  // Soft wet Pixar specular sheen along upper sculpted flank
  const specGrad = ctx.createRadialGradient(4, -10, 1, 2, -9.2, 18);
  specGrad.addColorStop(0, 'rgba(255, 255, 255, 0.72)');
  specGrad.addColorStop(0.55, 'rgba(224, 242, 254, 0.26)');
  specGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = specGrad;
  ctx.beginPath();
  ctx.ellipse(2, -9.2, 18, 5.2, -0.06, 0, Math.PI * 2);
  ctx.fill();

  if (isDory) {
    // Signature Royal Blue Tang ("Gdzie jest Dory") jet-black painter's palette flank crescent!
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.moveTo(-24, -4);
    ctx.quadraticCurveTo(-8, -13.5, 12, -8);
    ctx.quadraticCurveTo(4, -3, -8, -4);
    ctx.quadraticCurveTo(-15, 0, -8, 4);
    ctx.quadraticCurveTo(4, 3, 12, 8);
    ctx.quadraticCurveTo(-8, 13.5, -24, 4);
    ctx.closePath();
    ctx.fill();
  } else if (isClownfish) {
    // Signature Nemo / Reef Clownfish crisp pearly-white stripes with heavy comic ink borders!
    for (const band of [
      { cx: 10, w: 4.6 },
      { cx: -2.5, w: 6.4 },
      { cx: -16, w: 3.8 },
    ]) {
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(band.cx + band.w * 0.5, -18);
      ctx.quadraticCurveTo(band.cx + band.w * 0.9, 0, band.cx + band.w * 0.5, 18);
      ctx.lineTo(band.cx - band.w * 0.5, 18);
      ctx.quadraticCurveTo(band.cx - band.w * 0.1, 0, band.cx - band.w * 0.5, -18);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  } else if (appearance.pattern === 'stripes') {
    ctx.fillStyle = pal.patternColor;
    for (const sx of [-10, 4]) {
      ctx.beginPath();
      ctx.moveTo(sx + 2.6, -17);
      ctx.quadraticCurveTo(sx - 2, 0, sx + 2.6, 17);
      ctx.lineTo(sx - 3, 17);
      ctx.quadraticCurveTo(sx - 7.2, 0, sx - 3, -17);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.7;
      ctx.stroke();
    }
  } else if (appearance.pattern === 'spots') {
    ctx.fillStyle = pal.patternColor;
    ctx.strokeStyle = 'rgba(2, 6, 23, 0.72)';
    ctx.lineWidth = 1.4;
    const spots = [
      { sx: -13, sy: -4, sr: 3.2 },
      { sx: -9, sy: 6, sr: 2.8 },
      { sx: -2, sy: -7.5, sr: 3.3 },
      { sx: 0, sy: 5.5, sr: 3.3 },
      { sx: -4, sy: -0.5, sr: 2.9 },
      { sx: 6, sy: -3.5, sr: 2.3 },
      { sx: 6, sy: 3.5, sr: 2.3 },
    ];
    for (const sp of spots) {
      ctx.beginPath();
      ctx.arc(sp.sx, sp.sy, sp.sr, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  } else if (appearance.pattern === 'scales') {
    ctx.strokeStyle = ink;
    ctx.globalAlpha = 0.35;
    ctx.lineWidth = 1.6;
    for (let sx = -16; sx <= 8; sx += 6) {
      for (let sy = -11; sy <= 11; sy += 5.5) {
        ctx.beginPath();
        ctx.arc(
          sx + (Math.round(sy) % 2 === 0 ? 2.5 : 0),
          sy,
          3.4,
          -Math.PI * 0.48,
          Math.PI * 0.48
        );
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
  }

  // Bold comic curved gill ink marks behind head
  ctx.strokeStyle = 'rgba(2, 6, 23, 0.62)';
  ctx.lineWidth = 2.1;
  ctx.beginPath();
  ctx.arc(10, -7, 5.5, Math.PI * 0.75, Math.PI * 1.25);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(10, 7, 5.5, Math.PI * 0.75, Math.PI * 1.25);
  ctx.stroke();

  // Comic-Inked Outfits cleanly fitted to sculpted body
  if (appearance.outfit === 'armor') {
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(-14, -16, 19, 32);
    ctx.fillStyle = '#64748b';
    ctx.fillRect(-14, 2, 19, 14);
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.2;
    ctx.strokeRect(-14, -16, 19, 32);
    // Glowing cyan armor chevron & rivets
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-6, -15);
    ctx.lineTo(2, 0);
    ctx.lineTo(-6, 15);
    ctx.stroke();
    ctx.fillStyle = '#fde68a';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.2;
    for (const ry of [-8, 8]) {
      ctx.beginPath();
      ctx.arc(-10, ry, 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  } else if (appearance.outfit === 'tuxedo') {
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-16, -16, 22, 32);
    ctx.fillStyle = '#f8fafc';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(7, -6.5);
    ctx.lineTo(7, 6.5);
    ctx.lineTo(-4, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Crisp crimson comic bow tie
    ctx.fillStyle = '#ef4444';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(5.5, 0);
    ctx.lineTo(9.8, -5.2);
    ctx.lineTo(9.8, 5.2);
    ctx.closePath();
    ctx.moveTo(5.5, 0);
    ctx.lineTo(1.2, -5.2);
    ctx.lineTo(1.2, 5.2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fca5a5';
    ctx.beginPath();
    ctx.arc(5.5, 0, 1.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (appearance.outfit === 'diver') {
    ctx.fillStyle = '#b45309';
    ctx.fillRect(-12, -16, 16, 32);
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(-2, -16, 4.5, 32);
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2;
    ctx.strokeRect(-12, -16, 16, 32);
    ctx.fillStyle = '#22d3ee';
    ctx.beginPath();
    ctx.arc(-6, 0, 4.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2;
    ctx.stroke();
  } else if (appearance.outfit === 'cape') {
    ctx.fillStyle = '#fde047';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.8;
    ctx.fillRect(3, -15, 4, 30);
    ctx.strokeRect(3, -15, 4, 30);
    ctx.fillStyle = '#f43f5e';
    ctx.beginPath();
    ctx.arc(5, 0, 2.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (appearance.outfit === 'royal_robe') {
    ctx.fillStyle = '#7e22ce';
    ctx.fillRect(-13, -16, 17, 32);
    ctx.fillStyle = '#fde047';
    ctx.fillRect(2, -16, 4.8, 32);
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2;
    ctx.strokeRect(-13, -16, 17, 32);
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.arc(4.2, 0, 3.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (appearance.outfit === 'santa_suit') {
    // Velvet crimson Santa coat + fluffy white fur collar & hem + black belt with gold buckle!
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(-16, -17, 23, 34);
    // White plush vertical fur trim along front & back
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(4, -17, 4.8, 34);
    ctx.fillRect(-17, -17, 4.2, 34);
    // Wide black Santa belt
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-8, -17, 5.5, 34);
    // Shiny golden belt buckle
    ctx.fillStyle = '#facc15';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.6;
    ctx.fillRect(-9.2, -5.5, 7.8, 11);
    ctx.strokeRect(-9.2, -5.5, 7.8, 11);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-7.2, -3, 3.8, 6);
  } else if (appearance.outfit === 'elf_tunic') {
    // Festive emerald Santa's Helper elf tunic + red zigzag collar + golden jingle buttons!
    ctx.fillStyle = '#15803d';
    ctx.fillRect(-15, -17, 21, 34);
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.moveTo(7, -16);
    ctx.lineTo(1, -11);
    ctx.lineTo(7, -6);
    ctx.lineTo(1, 0);
    ctx.lineTo(7, 6);
    ctx.lineTo(1, 11);
    ctx.lineTo(7, 16);
    ctx.lineTo(9, 16);
    ctx.lineTo(9, -16);
    ctx.closePath();
    ctx.fill();
    // Black elf belt with gold clasp & jingle bells
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-9, -17, 4.5, 34);
    ctx.fillStyle = '#fde047';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.4;
    for (const by of [-8, 0, 8]) {
      ctx.beginPath();
      ctx.arc(-6.8, by, 2.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  } else if (appearance.outfit === 'winter_scarf') {
    // Cozy Nordic blue-white knit sweater + red-white peppermint collar scarf
    ctx.fillStyle = '#0284c7';
    ctx.fillRect(-15, -17, 20, 34);
    // Snowflake knit diamonds across sweater
    ctx.fillStyle = '#e0f2fe';
    for (const sy of [-10, 0, 10]) {
      ctx.beginPath();
      ctx.moveTo(-6, sy - 3);
      ctx.lineTo(-3, sy);
      ctx.lineTo(-6, sy + 3);
      ctx.lineTo(-9, sy);
      ctx.closePath();
      ctx.fill();
    }
    // Red-and-white knit scarf wrapped around neck
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(2, -16, 6.2, 32);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(2, -11, 6.2, 4.5);
    ctx.fillRect(2, 1, 6.2, 4.5);
    ctx.fillRect(2, 11, 6.2, 4.5);
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.6;
    ctx.strokeRect(2, -16, 6.2, 32);
  }
  if (isGolden || isPrism) {
    // Sparkling comic specular slash moving across metallic/prism scales
    const glintX = ((time * 36) % 56) - 28;
    ctx.fillStyle = 'rgba(255,255,255,0.52)';
    ctx.beginPath();
    ctx.moveTo(glintX - 4, -18);
    ctx.lineTo(glintX + 4, -18);
    ctx.lineTo(glintX - 2, 18);
    ctx.lineTo(glintX - 10, 18);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // Delicate Pixar 3D backlit rim glow + refined ocean contour around fish body
  ctx.strokeStyle = 'rgba(186, 230, 253, 0.34)';
  ctx.lineWidth = 3.2;
  traceSpeciesBodyPath(ctx, species);
  ctx.stroke();

  ctx.strokeStyle = ink;
  ctx.lineWidth = 2.0;
  traceSpeciesBodyPath(ctx, species);
  ctx.stroke();

  // Species-Specific Signature Comic Details (Carp Barbels, Catfish Whiskers, Dolphin Dorsal Fin)
  if (species === 'carp') {
    // Cute curled comic Carp mouth barbels (wąsiki karpia!) + scalloped dorsal ridge
    const wiggle = Math.sin(swimPhase * 1.1) * 2.4;
    for (const dir of [-1, 1]) {
      ctx.strokeStyle = ink;
      ctx.lineWidth = 4.4;
      ctx.beginPath();
      ctx.moveTo(22.5, dir * 5.2);
      ctx.bezierCurveTo(28, dir * (9 + wiggle * 0.4), 25, dir * (15 + wiggle * 0.6), 19.5, dir * (13.5 + wiggle * 0.5));
      ctx.stroke();
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    // Scalloped comic Carp dorsal ridge
    ctx.fillStyle = pal.fin;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-16, -2.5);
    ctx.quadraticCurveTo(-11, -7, -6, -2.8);
    ctx.quadraticCurveTo(-1, -7.2, 4, -2.4);
    ctx.quadraticCurveTo(-1, 2.5, -16, 2.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (species === 'catfish') {
    // Iconic 4 Long Undulating Comic Catfish Whiskers!
    const sway1 = Math.sin(swimPhase * 0.9) * 4.5;
    const sway2 = Math.cos(swimPhase * 1.1) * 3.2;
    for (const dir of [-1, 1]) {
      // Long sweeping main whisker
      ctx.strokeStyle = ink;
      ctx.lineWidth = 4.6;
      ctx.beginPath();
      ctx.moveTo(21, dir * 7.5);
      ctx.bezierCurveTo(27, dir * (16 + sway1 * 0.35), 14, dir * (25 + sway1 * 0.7), -1, dir * (22 + sway1));
      ctx.stroke();
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Secondary shorter chin whisker
      ctx.strokeStyle = ink;
      ctx.lineWidth = 3.6;
      ctx.beginPath();
      ctx.moveTo(23.5, dir * 4);
      ctx.quadraticCurveTo(30, dir * (9.5 + sway2 * 0.4), 24, dir * (14.5 + sway2 * 0.6));
      ctx.stroke();
      ctx.strokeStyle = '#fde68a';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
    // Wide cheerful comic catfish grin
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(21.5, 0, 5.2, -0.55, 0.55);
    ctx.stroke();
  } else if (species === 'dolphin') {
    // Prominent Comic Dolphin Swept Dorsal Fin + Blowhole
    ctx.fillStyle = pal.bodyMid;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(4, -3.2);
    ctx.bezierCurveTo(-1, -13.5, -11, -14.5, -14, -7.5);
    ctx.quadraticCurveTo(-8, -3, -11, 2.5);
    ctx.quadraticCurveTo(-2, 3.2, 4, -3.2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Comic dolphin joyful snout smile line & blowhole
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(22, 2.5);
    ctx.quadraticCurveTo(27, 3.2, 31, 0.5);
    ctx.stroke();

    ctx.fillStyle = ink;
    ctx.beginPath();
    ctx.ellipse(9, 0, 1.5, 2.4, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Bold Comic Dorsal Spine Fin Highlight
    ctx.strokeStyle = ink;
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.moveTo(-15, 0);
    ctx.lineTo(4, 0);
    ctx.stroke();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.moveTo(-14.5, 0);
    ctx.lineTo(3.5, 0);
    ctx.stroke();

    // Confident Heroic Comic Smirk near snout
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(21.5, 2.2, 3.4, 0.25, 1.35);
    ctx.stroke();
  }

  // Glowing Water-Orb Pearl Crest near snout
  const gemX = species === 'dolphin' ? 25.5 : 20;
  const gemGlow = ctx.createRadialGradient(gemX, 0, 0.5, gemX, 0, 5.5);
  gemGlow.addColorStop(0, '#ffffff');
  gemGlow.addColorStop(0.55, '#67e8f9');
  gemGlow.addColorStop(1, 'rgba(34, 211, 238, 0)');
  ctx.fillStyle = gemGlow;
  ctx.beginPath();
  ctx.arc(gemX, 0, 5.5, 0, Math.PI * 2);
  ctx.fill();

  // Expressive Oversized Comic Eyes (or Chunky Comic Aviator Shades)
  if (appearance.hat === 'shades') {
    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 3.2;
    roundedRectPath(ctx, 9.5, -12, 9.2, 9.4, 2.8);
    ctx.fill();
    ctx.stroke();
    roundedRectPath(ctx, 9.5, 2.6, 9.2, 9.4, 2.8);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.8;
    roundedRectPath(ctx, 9.5, -12, 9.2, 9.4, 2.8);
    ctx.stroke();
    roundedRectPath(ctx, 9.5, 2.6, 9.2, 9.4, 2.8);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(14, -2.6);
    ctx.lineTo(14, 2.6);
    ctx.stroke();

    // Crisp comic white lens reflection slashes
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.moveTo(11.5, -9.8);
    ctx.lineTo(16.8, -5.2);
    ctx.moveTo(11.5, 4.8);
    ctx.lineTo(16.8, 9.4);
    ctx.stroke();
  } else {
    for (const sy of [-6.6, 6.6]) {
      const dir = sy < 0 ? -1 : 1;
      // Bold black-outlined white comic sclera
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2.3;
      ctx.beginPath();
      ctx.arc(13.2, sy, 5.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Vibrant comic iris
      ctx.fillStyle = isDory ? '#e879f9' : '#0ea5e9';
      ctx.beginPath();
      ctx.arc(14.6, sy, isDory ? 3.5 : 3.1, 0, Math.PI * 2);
      ctx.fill();

      // Crisp jet-black pupil
      ctx.fillStyle = ink;
      ctx.beginPath();
      ctx.arc(15.2, sy, 2.0, 0, Math.PI * 2);
      ctx.fill();

      // Punchy dual comic catchlights
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(16.1, sy - 1.2, 1.25, 0, Math.PI * 2);
      ctx.arc(14.0, sy + 1.2, 0.7, 0, Math.PI * 2);
      ctx.fill();

      // Determined Heroic Comic Eyebrow!
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(9.2, sy + dir * 4.8);
      ctx.lineTo(15.8, sy + dir * 2.2);
      ctx.stroke();
    }
  }

  // Comic-Inked Headwear / Accessories
  if (appearance.hat === 'crown') {
    ctx.save();
    ctx.translate(4, 0);
    ctx.fillStyle = '#fde047';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-6, -11);
    ctx.lineTo(3.5, -13.5);
    ctx.lineTo(0.8, -5);
    ctx.lineTo(8.5, 0);
    ctx.lineTo(0.8, 5);
    ctx.lineTo(3.5, 13.5);
    ctx.lineTo(-6, 11);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f43f5e';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(-0.5, 0, 2.7, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.arc(-2.5, -6.5, 1.7, 0, Math.PI * 2);
    ctx.arc(-2.5, 6.5, 1.7, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  } else if (appearance.hat === 'pirate') {
    ctx.save();
    ctx.translate(2, 0);
    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(-7, -15.5);
    ctx.quadraticCurveTo(9.5, -12, 8.5, 0);
    ctx.quadraticCurveTo(9.5, 12, -7, 15.5);
    ctx.quadraticCurveTo(-2, 0, -7, -15.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.8;
    ctx.stroke();
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.arc(2, 0, 3.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  } else if (appearance.hat === 'helmet') {
    ctx.save();
    ctx.fillStyle = '#e2e8f0';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(6.5, 0, 12.8, -Math.PI * 0.56, Math.PI * 0.56);
    ctx.lineTo(1.5, 11.2);
    ctx.quadraticCurveTo(6, 0, 1.5, -11.2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f43f5e';
    ctx.beginPath();
    ctx.ellipse(-2.5, 0, 9.8, 3.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  } else if (appearance.hat === 'halo') {
    ctx.save();
    const bob = Math.sin(time * 6) * 1.5;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 5.4;
    ctx.beginPath();
    ctx.ellipse(-5 + bob, 0, 6.5, 12, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.ellipse(-5 + bob, 0, 6.5, 12, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  } else if (appearance.hat === 'trident_crown') {
    // Rare 1% Poseidon Trident Tiara with bold comic ink & glowing aqua ocean crystal!
    ctx.save();
    ctx.translate(4, 0);
    ctx.fillStyle = '#fde047';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-6, -11);
    ctx.lineTo(6.5, -14.8);
    ctx.lineTo(2, -7);
    ctx.lineTo(13.5, 0);
    ctx.lineTo(2, 7);
    ctx.lineTo(6.5, 14.8);
    ctx.lineTo(-6, 11);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Glowing Poseidon Sea Gem in center
    ctx.fillStyle = '#38bdf8';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(1.5, 0, 3.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(2.5, -0.9, 1.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  } else if (appearance.hat === 'santa_hat') {
    // Classic plush crimson Santa Hat with fluffy snowy fur brim & bouncing pom-pom!
    ctx.save();
    const sway = Math.sin(time * 7 + swimPhase * 0.4) * 2.4;
    // Crimson cap sweeping backward
    ctx.fillStyle = '#dc2626';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(8, -11);
    ctx.quadraticCurveTo(16, -2, 8, 11);
    ctx.quadraticCurveTo(-4, 14, -14, 6 + sway);
    ctx.quadraticCurveTo(-6, -12, 8, -11);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Plush white fur brim band
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(8.5, 0, 4.2, 12.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Bouncy white pom-pom
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-15, 6.5 + sway, 4.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  } else if (appearance.hat === 'reindeer_antlers') {
    // Cute branching Reindeer Antlers with golden jingle bells + glowing red Rudolph nose!
    ctx.save();
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 3.8;
    ctx.lineCap = 'round';
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(4, dir * 10);
      ctx.lineTo(-3, dir * 21);
      ctx.moveTo(1, dir * 15);
      ctx.lineTo(7, dir * 19);
      ctx.moveTo(-1, dir * 18);
      ctx.lineTo(-9, dir * 20);
      ctx.stroke();
      // Tiny golden jingle bell hanging from antler
      ctx.fillStyle = '#fde047';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(3, dir * 16, 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 3.8;
    }
    // Glowing Rudolph red nose right at the front tip of the fish snout!
    const pulse = 0.78 + Math.sin(time * 8) * 0.22;
    ctx.fillStyle = `rgba(239, 68, 68, ${0.38 * pulse})`;
    ctx.beginPath();
    ctx.arc(24, 0, 8.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ef4444';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(23.5, 0, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(24.7, -1.2, 1.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  } else if (appearance.hat === 'snowman_tophat') {
    // Frosty black Snowman Top Hat with red ribbon & holly berries!
    ctx.save();
    ctx.translate(4, 0);
    // Wide brim
    ctx.fillStyle = '#1e293b';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(2, 0, 4.4, 14.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Hat cylinder
    ctx.fillStyle = '#0f172a';
    roundedRectPath(ctx, -11, -9.5, 13, 19, 3);
    ctx.fill();
    ctx.stroke();
    // Crimson festive ribbon
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(-2.5, -9.2, 4, 18.4);
    // Holly leaf & berries
    ctx.fillStyle = '#22c55e';
    ctx.beginPath();
    ctx.ellipse(-1, -5.5, 3.2, 1.8, -0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(0.5, -4, 1.9, 0, Math.PI * 2);
    ctx.arc(0.5, -7, 1.7, 0, Math.PI * 2);
    ctx.fill();
    // Frosty snow highlight on crown
    ctx.fillStyle = 'rgba(224, 242, 254, 0.78)';
    ctx.fillRect(-10.5, -7, 2.8, 14);
    ctx.restore();
  }

  if (muzzleFlash > 0) {
    ctx.fillStyle = `rgba(165, 243, 252, ${muzzleFlash * 0.9})`;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(28, 0, 11 * muzzleFlash + 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore();
}

function drawFishPrincess(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  time: number,
  scared: boolean,
  trappedInBubble: boolean,
  captiveKind: CaptiveKind = 'princess'
): void {
  if (captiveKind === 'reef_flag') {
    // Chapter 2: No kidnapped fish — render the radiant Coral Reef Sanctuary Standard!
    ctx.save();
    ctx.translate(x, y + Math.sin(time * 4) * 3);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    const glow = ctx.createRadialGradient(0, 0, 4, 0, 0, 38);
    glow.addColorStop(0, 'rgba(56, 189, 248, 0.55)');
    glow.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, 38, 0, Math.PI * 2);
    ctx.fill();

    // Golden Trident Flagpole
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-6, 22);
    ctx.lineTo(-6, -24);
    ctx.stroke();

    // Fluttering Azure-Gold Reef Banner
    const wave = Math.sin(time * 8) * 4;
    const fGrad = ctx.createLinearGradient(-6, -22, 28, 2);
    fGrad.addColorStop(0, '#0284c7');
    fGrad.addColorStop(1, '#38bdf8');
    ctx.fillStyle = fGrad;
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-5, -22);
    ctx.quadraticCurveTo(10, -25 + wave, 26, -18 + wave);
    ctx.lineTo(20, -10 + wave * 0.7);
    ctx.lineTo(26, -2 + wave);
    ctx.quadraticCurveTo(10, -5 + wave * 0.5, -5, -2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Coral Star Crest on banner
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(8, -11 + wave * 0.4, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  const isWife = captiveKind === 'wife';
  const ink = '#020617';
  ctx.save();
  const wobble = scared ? Math.sin(time * 24) * 3.5 : Math.sin(time * 4) * 3;
  ctx.translate(x + wobble * 0.5, y + Math.sin(time * 5) * 4);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Soft royal halo
  const glow = ctx.createRadialGradient(0, 0, 4, 0, 0, 38);
  glow.addColorStop(0, isWife ? 'rgba(253, 224, 71, 0.45)' : 'rgba(249, 168, 212, 0.5)');
  glow.addColorStop(1, 'rgba(244, 114, 182, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, 0, 38, 0, Math.PI * 2);
  ctx.fill();

  // Flowing comic-inked veil tail fin
  const wag = Math.sin(time * (scared ? 18 : 7.5)) * 5.5;
  const veilGrad = ctx.createLinearGradient(14, 0, 38, 0);
  veilGrad.addColorStop(0, isWife ? '#fb923c' : '#f472b6');
  veilGrad.addColorStop(0.65, isWife ? '#fef08a' : '#fbcfe8');
  veilGrad.addColorStop(1, '#ffffff');
  ctx.fillStyle = veilGrad;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(14, -3);
  ctx.bezierCurveTo(24, -14 + wag * 0.5, 32, -19 + wag, 38, -14 + wag);
  ctx.quadraticCurveTo(28, wag * 0.4, 38, 14 + wag);
  ctx.bezierCurveTo(32, 19 + wag, 24, 14 + wag * 0.5, 14, 3);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Sweeping comic dorsal & ventral fins
  ctx.fillStyle = isWife ? '#fb923c' : '#f472b6';
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(-5, -10);
  ctx.bezierCurveTo(4, -26, 18, -24, 23, -16);
  ctx.quadraticCurveTo(12, -11, 8, -9);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(-5, 10);
  ctx.bezierCurveTo(4, 26, 18, 24, 23, 16);
  ctx.quadraticCurveTo(12, 11, 8, 9);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Cel-shaded sculpted comic body
  ctx.fillStyle = isWife ? '#fde047' : '#f9a8d4';
  ctx.beginPath();
  ctx.moveTo(-20, 0);
  ctx.bezierCurveTo(-16, -13, -1, -15, 10, -10);
  ctx.bezierCurveTo(16, -7, 17, -2, 17, 0);
  ctx.bezierCurveTo(17, 2, 16, 7, 10, 10);
  ctx.bezierCurveTo(-1, 15, -16, 13, -20, 0);
  ctx.closePath();
  ctx.fill();

  // Hard cel-shaded bottom shadow & glossy comic highlight pill
  ctx.save();
  ctx.clip();
  ctx.fillStyle = isWife ? '#f97316' : '#ec4899';
  ctx.beginPath();
  ctx.ellipse(2, 10, 22, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
  ctx.beginPath();
  ctx.ellipse(-2, -8, 10, 3.2, -0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.strokeStyle = ink;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-20, 0);
  ctx.bezierCurveTo(-16, -13, -1, -15, 10, -10);
  ctx.bezierCurveTo(16, -7, 17, -2, 17, 0);
  ctx.bezierCurveTo(17, 2, 16, 7, 10, 10);
  ctx.bezierCurveTo(-1, 15, -16, 13, -20, 0);
  ctx.closePath();
  ctx.stroke();

  if (isWife) {
    // Inked pearl necklace for the beloved Fish Wife!
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.3;
    for (const [px, py] of [
      [-1, -8.5],
      [1.2, -4.5],
      [2, 0],
      [1.2, 4.5],
      [-1, 8.5],
    ]) {
      ctx.beginPath();
      ctx.arc(px, py, 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    // Bold comic crimson ribbon bow on top!
    ctx.fillStyle = '#f43f5e';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-2, -13);
    ctx.lineTo(-10.5, -21);
    ctx.lineTo(-8, -11);
    ctx.closePath();
    ctx.moveTo(-2, -13);
    ctx.lineTo(7.5, -21);
    ctx.lineTo(5, -11);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.arc(-2, -14, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else {
    // Golden Royal Comic Tiara with aqua gem
    ctx.fillStyle = '#fde047';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.3;
    ctx.beginPath();
    ctx.moveTo(-10, -11);
    ctx.lineTo(-12.5, -21.5);
    ctx.lineTo(-5, -15);
    ctx.lineTo(-1, -24.5);
    ctx.lineTo(3, -15);
    ctx.lineTo(9.5, -20.5);
    ctx.lineTo(6, -11);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#38bdf8';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(-1, -15, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Expressive Oversized Comic Eye + Inked Eyelashes
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(-8.5, -1.8, scared ? 5.6 : 5.0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#0ea5e9';
  ctx.beginPath();
  ctx.arc(-9.6, -1.8, scared ? 2.8 : 3.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = ink;
  ctx.beginPath();
  ctx.arc(-10.0, -1.8, scared ? 1.9 : 2.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(-10.8, -3.2, 1.3, 0, Math.PI * 2);
  ctx.fill();

  // Bold comic eyelashes
  ctx.strokeStyle = ink;
  ctx.lineWidth = 1.9;
  ctx.beginPath();
  ctx.moveTo(-6, -5.8);
  ctx.lineTo(-3.8, -8.2);
  ctx.moveTo(-4.2, -4.2);
  ctx.lineTo(-1.8, -5.8);
  ctx.stroke();

  // Cute rosy comic cheek
  ctx.fillStyle = 'rgba(244, 63, 94, 0.5)';
  ctx.beginPath();
  ctx.ellipse(-6, 4.8, 3.8, 2.2, 0, 0, Math.PI * 2);
  ctx.fill();

  // Expressive comic mouth (worried "O" when scared, happy smile when safe!)
  if (scared) {
    ctx.fillStyle = '#be185d';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(-15.5, 3, 2.7, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else {
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(-14.5, 2.5, 3, 0.2, Math.PI * 0.85);
    ctx.stroke();
  }

  // Iridescent comic bubble cage when captured by the Boss
  if (trappedInBubble) {
    const br = 31 + Math.sin(time * 6) * 1.5;
    const bGrad = ctx.createRadialGradient(-8, -10, 4, 0, 0, br);
    bGrad.addColorStop(0, 'rgba(255, 255, 255, 0.34)');
    bGrad.addColorStop(0.65, 'rgba(216, 180, 254, 0.18)');
    bGrad.addColorStop(1, 'rgba(103, 232, 249, 0.48)');
    ctx.fillStyle = bGrad;
    ctx.beginPath();
    ctx.arc(0, 0, br, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(240, 171, 252, 0.92)';
    ctx.lineWidth = 2.6;
    ctx.stroke();

    ctx.fillStyle = 'rgba(255, 255, 255, 0.86)';
    ctx.beginPath();
    ctx.ellipse(-10, -12, 6.2, 3.2, -0.6, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function drawIntroCutsceneOverlay(
  ctx: CanvasRenderingContext2D,
  intro: IntroCutsceneState,
  player: PlayerFish,
  time: number
): void {
  // Draw Stage Boss swooping down during cutscene
  if (intro.bossVisible) {
    const fakeBoss: OctopusBoss = {
      active: true,
      style: intro.bossStyle,
      captiveKind: intro.captiveKind,
      x: intro.bossX,
      y: intro.bossY,
      targetX: intro.bossX,
      targetY: intro.bossY,
      radius: 76,
      hp: 1950,
      maxHp: 1950,
      hitFlash: 0,
      phase: time,
      inkCooldown: 2,
      summonThresholdIndex: 0,
      tentacleSwipeTimer: intro.princessGrabbed ? 0.4 : 0,
      enraged: false,
      defeated: false,
      defeatTimer: 0,
    };
    drawOctopusBoss(ctx, fakeBoss, player, time);

    // Grabbing tentacle curled right around the Princess or Fish Wife (skipped for Chapter 2 reef_flag!)
    if (intro.princessGrabbed && intro.captiveKind !== 'reef_flag') {
      const tentacleOuter =
        intro.bossStyle === 'pirate_kraken'
          ? '#0f766e'
          : intro.bossStyle === 'magma_leviathan'
          ? '#9a3412'
          : '#9d174d';
      const tentacleInner =
        intro.bossStyle === 'pirate_kraken'
          ? '#2dd4bf'
          : intro.bossStyle === 'magma_leviathan'
          ? '#fb923c'
          : '#ec4899';
      ctx.save();
      ctx.strokeStyle = tentacleOuter;
      ctx.lineWidth = 15;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(intro.bossX + 20, intro.bossY + 34);
      ctx.quadraticCurveTo(
        (intro.bossX + intro.princessX) * 0.5 + 24,
        (intro.bossY + intro.princessY) * 0.5 + 12,
        intro.princessX,
        intro.princessY + 4
      );
      ctx.stroke();

      ctx.strokeStyle = tentacleInner;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(intro.princessX, intro.princessY, 17, 0.2, Math.PI * 1.45);
      ctx.stroke();
      ctx.restore();
    }
  }

  drawFishPrincess(
    ctx,
    intro.princessX,
    intro.princessY,
    time,
    intro.princessScared,
    intro.princessGrabbed,
    intro.captiveKind
  );
}

/**
 * Draws the radiant golden sunbeam aura & ornate Underwater Treasure Chest behind the swimming heroes.
 */
function drawVictoryChestBackplate(
  ctx: CanvasRenderingContext2D,
  chest: ChestCutsceneState,
  time: number
): void {
  const shakeX =
    chest.shakeIntensity > 0
      ? (Math.random() - 0.5) * chest.shakeIntensity * 2
      : 0;
  const shakeY =
    chest.shakeIntensity > 0
      ? (Math.random() - 0.5) * chest.shakeIntensity * 1.4
      : 0;
  const bob = chest.phase === 'READY' ? Math.sin(time * 3.8) * 5 : 0;
  const cx = chest.chestX + shakeX;
  const cy = chest.chestY + bob + shakeY;

  ctx.save();

  // Volumetric comic golden sunburst rays radiating from the chest!
  const rayRadius = 150 + chest.glowIntensity * 190;
  const rayAlpha = Math.min(0.65, 0.16 + chest.glowIntensity * 0.34);
  ctx.save();
  ctx.translate(cx, cy - 8);
  ctx.rotate(time * (chest.phase === 'OPENING' || chest.phase === 'OPENED' ? 0.9 : 0.25));
  ctx.globalCompositeOperation = 'screen';
  const rayCount = 12;
  for (let i = 0; i < rayCount; i++) {
    const a0 = (i / rayCount) * Math.PI * 2;
    const a1 = a0 + (Math.PI / rayCount) * 0.72;
    const g = ctx.createRadialGradient(0, 0, 12, 0, 0, rayRadius);
    g.addColorStop(0, `rgba(254, 240, 138, ${rayAlpha})`);
    g.addColorStop(0.5, `rgba(250, 204, 21, ${rayAlpha * 0.45})`);
    g.addColorStop(1, 'rgba(250, 204, 21, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, rayRadius, a0, a1);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // Pulsing golden click-invitation halo ring when READY
  if (chest.phase === 'READY') {
    const pulse = (time * 1.25) % 1;
    ctx.strokeStyle = `rgba(253, 224, 71, ${(1 - pulse) * 0.78})`;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.ellipse(cx, cy + 6, 68 + pulse * 48, 48 + pulse * 34, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Soft seabed shadow under the chest
  ctx.fillStyle = 'rgba(2, 6, 23, 0.42)';
  ctx.beginPath();
  ctx.ellipse(cx, cy + 48, 66, 17, 0, 0, Math.PI * 2);
  ctx.fill();

  // CHEST BODY (ornate coral-pirate treasure chest with bold comic ink outlines!)
  ctx.save();
  ctx.translate(cx, cy);
  const w = 116;
  const h = 72;
  const lidOpen = chest.lidAngle; // 0..1

  // Back interior cavity + glowing golden treasure pile visible as lid pops open
  if (lidOpen > 0.04) {
    ctx.fillStyle = '#451a03';
    roundedRectPath(ctx, -w * 0.47, -h * 0.34, w * 0.94, h * 0.48, 8);
    ctx.fill();

    // Overflowing coins, pearls, and glowing gems!
    const treasureGlow = ctx.createRadialGradient(0, -14, 6, 0, -14, 76);
    treasureGlow.addColorStop(0, `rgba(255, 255, 255, ${0.95 * lidOpen})`);
    treasureGlow.addColorStop(0.4, `rgba(253, 224, 71, ${0.85 * lidOpen})`);
    treasureGlow.addColorStop(1, 'rgba(250, 204, 21, 0)');
    ctx.fillStyle = treasureGlow;
    ctx.beginPath();
    ctx.arc(0, -16, 76, 0, Math.PI * 2);
    ctx.fill();

    const gems = [
      { gx: -32, gy: -10, r: 9, c: '#facc15' },
      { gx: -16, gy: -15, r: 10, c: '#fde047' },
      { gx: 0, gy: -18, r: 12, c: '#38bdf8' },
      { gx: 18, gy: -14, r: 10, c: '#f472b6' },
      { gx: 33, gy: -9, r: 9, c: '#fbbf24' },
    ];
    for (const g of gems) {
      ctx.fillStyle = g.c;
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(g.gx, g.gy, g.r * (0.65 + lidOpen * 0.35), 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }

  // Chest lower wooden box
  const woodGrad = ctx.createLinearGradient(0, -8, 0, h * 0.55);
  woodGrad.addColorStop(0, '#b45309');
  woodGrad.addColorStop(0.5, '#92400e');
  woodGrad.addColorStop(1, '#5c2808');
  ctx.fillStyle = woodGrad;
  ctx.strokeStyle = '#020617';
  ctx.lineWidth = 4;
  roundedRectPath(ctx, -w * 0.5, -8, w, h * 0.68, 10);
  ctx.fill();
  ctx.stroke();

  // Horizontal wood plank lines
  ctx.strokeStyle = 'rgba(2, 6, 23, 0.38)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-w * 0.48, 10);
  ctx.lineTo(w * 0.48, 10);
  ctx.moveTo(-w * 0.48, 26);
  ctx.lineTo(w * 0.48, 26);
  ctx.stroke();

  // Gleaming golden vertical iron-gold reinforcing bands on chest body
  const goldBand = ctx.createLinearGradient(-w * 0.5, -8, w * 0.5, h * 0.55);
  goldBand.addColorStop(0, '#f59e0b');
  goldBand.addColorStop(0.5, '#fef08a');
  goldBand.addColorStop(1, '#d97706');
  ctx.fillStyle = goldBand;
  ctx.strokeStyle = '#020617';
  ctx.lineWidth = 2.6;
  for (const bx of [-w * 0.44, w * 0.32]) {
    roundedRectPath(ctx, bx, -8, 14, h * 0.68, 3);
    ctx.fill();
    ctx.stroke();
  }

  // Animated Hinged Lid (flips upward & tilts back cleanly as lidOpen goes 0 -> 1)
  ctx.save();
  ctx.translate(0, -8 - lidOpen * 26);
  ctx.scale(1, Math.max(0.45, 1 - lidOpen * 0.42));

  const lidGrad = ctx.createLinearGradient(0, -34, 0, 2);
  lidGrad.addColorStop(0, '#d97706');
  lidGrad.addColorStop(0.45, '#b45309');
  lidGrad.addColorStop(1, '#78350f');
  ctx.fillStyle = lidGrad;
  ctx.strokeStyle = '#020617';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-w * 0.52, 2);
  ctx.bezierCurveTo(-w * 0.5, -38, w * 0.5, -38, w * 0.52, 2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Gold straps across curved lid
  ctx.fillStyle = goldBand;
  ctx.lineWidth = 2.4;
  for (const bx of [-w * 0.44, w * 0.32]) {
    roundedRectPath(ctx, bx, -26, 14, 28, 4);
    ctx.fill();
    ctx.stroke();
  }

  // Golden rim trim at lid seam
  ctx.fillStyle = '#fde047';
  roundedRectPath(ctx, -w * 0.52, -4, w * 1.04, 8, 3);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Ornate Central Golden Lock Plate & Glowing Keyhole
  const lockY = -4 - lidOpen * 6;
  ctx.fillStyle = '#fde047';
  ctx.strokeStyle = '#020617';
  ctx.lineWidth = 3;
  roundedRectPath(ctx, -14, lockY - 6, 28, 24, 6);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = chest.phase === 'OPENING' || lidOpen > 0.1 ? '#ffffff' : '#0f172a';
  ctx.beginPath();
  ctx.arc(0, lockY + 3, 4.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-2.2, lockY + 5);
  ctx.lineTo(2.2, lockY + 5);
  ctx.lineTo(3.4, lockY + 13);
  ctx.lineTo(-3.4, lockY + 13);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
  ctx.restore();
}

/**
 * Draws the rescued Princess / Fish Wife swimming right beside the Treasure Chest
 * plus cheerful comic speech bubbles inviting the player to open it!
 */
function drawVictoryChestForeground(
  ctx: CanvasRenderingContext2D,
  chest: ChestCutsceneState,
  player: PlayerFish,
  time: number,
  language: Language
): void {
  drawFishPrincess(
    ctx,
    chest.captiveX,
    chest.captiveY,
    time,
    false,
    false,
    chest.captiveKind
  );

  if (chest.phase === 'READY') {
    const t = getTranslations(language);
    drawSpeechBubble(ctx, player.x, player.y - 54, t.chestSpeechHero, '#38bdf8');
    drawSpeechBubble(
      ctx,
      chest.captiveX,
      chest.captiveY - 52,
      t.chestSpeechCaptive,
      '#f472b6'
    );
  }
}

function drawSpeechBubble(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  text: string,
  accentColor: string
): void {
  ctx.save();
  ctx.font = '800 17px "Outfit", sans-serif';
  const metrics = ctx.measureText(text);
  const padX = 16;
  const w = Math.max(94, metrics.width + padX * 2);
  const h = 36;
  const bx = x - w / 2;
  const by = y - h / 2;

  ctx.fillStyle = 'rgba(255, 255, 255, 0.96)';
  ctx.strokeStyle = accentColor;
  ctx.lineWidth = 3;
  roundedRectPath(ctx, bx, by, w, h, 14);
  ctx.fill();
  ctx.stroke();

  // Pointer triangle
  ctx.fillStyle = 'rgba(255, 255, 255, 0.96)';
  ctx.beginPath();
  ctx.moveTo(x - 7, by + h - 1);
  ctx.lineTo(x + 7, by + h - 1);
  ctx.lineTo(x, by + h + 10);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = accentColor;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(x - 7, by + h);
  ctx.lineTo(x, by + h + 10);
  ctx.lineTo(x + 7, by + h);
  ctx.stroke();

  ctx.fillStyle = '#0f172a';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y + 1);
  ctx.restore();
}

function drawCompanionDroneFish(
  ctx: CanvasRenderingContext2D,
  drone: CompanionDrone,
  appearance: FishAppearance,
  time: number
): void {
  const pal = FISH_COLOR_PALETTES[appearance.bodyColor] ?? FISH_COLOR_PALETTES.coral;
  const ink = '#020617';

  ctx.save();
  const recoilOff = drone.recoil * 4.5;
  ctx.translate(
    drone.x - Math.cos(drone.angle) * recoilOff,
    drone.y - Math.sin(drone.angle) * recoilOff
  );
  ctx.rotate(drone.angle);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Electric helper-drone halo ring
  const pulse = 1 + Math.sin(time * 7 + drone.slotIndex) * 0.08;
  ctx.strokeStyle = 'rgba(253, 224, 71, 0.45)';
  ctx.lineWidth = 2;
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  ctx.arc(0, 0, 17 * pulse, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  const tailWag = Math.sin(drone.swimPhase) * 4.5;

  // Mini comic tail
  ctx.fillStyle = '#fde047';
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-10, -2.5);
  ctx.lineTo(-20, -9 + tailWag);
  ctx.lineTo(-16, tailWag * 0.4);
  ctx.lineTo(-20, 9 + tailWag);
  ctx.lineTo(-10, 2.5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Mini side wings/fins
  ctx.fillStyle = '#38bdf8';
  for (const dir of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(2, dir * 7);
    ctx.lineTo(-7, dir * 13);
    ctx.lineTo(-5, dir * 5.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Plump comic mini drone fish body
  const bodyGrad = ctx.createLinearGradient(12, -9, -12, 9);
  bodyGrad.addColorStop(0, '#fef08a');
  bodyGrad.addColorStop(0.55, pal.bodyMid);
  bodyGrad.addColorStop(1, pal.bodyStart);
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.ellipse(0, 0, 13.5, 9.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2.8;
  ctx.stroke();

  // Cute comic drone visor goggles
  ctx.fillStyle = '#0f172a';
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 2;
  roundedRectPath(ctx, 2.5, -6.5, 7.2, 13, 3);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#67e8f9';
  ctx.beginPath();
  ctx.arc(6.2, -2.6, 1.8, 0, Math.PI * 2);
  ctx.arc(6.2, 2.6, 1.8, 0, Math.PI * 2);
  ctx.fill();

  // Mini nose blaster cannon + comic muzzle star flash
  ctx.fillStyle = '#fde047';
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(13.5, 0, 3.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  if (drone.muzzleFlash > 0.05) {
    ctx.fillStyle = '#fef08a';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.6;
    const rOuter = 8 + drone.muzzleFlash * 5;
    const rInner = 3.5;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      const r = i % 2 === 0 ? rOuter : rInner;
      const px = 17 + Math.cos(a) * r;
      const py = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore();
}

function drawProjectile(ctx: CanvasRenderingContext2D, proj: Projectile): void {
  ctx.save();

  if (proj.trail.length > 1) {
    for (let i = 1; i < proj.trail.length; i++) {
      const p0 = proj.trail[i - 1];
      const p1 = proj.trail[i];
      const t = i / proj.trail.length;
      ctx.strokeStyle = proj.glowColor;
      ctx.globalAlpha = t * 0.72;
      ctx.lineWidth = proj.radius * (0.45 + t * 1.1);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.lineTo(p1.x, p1.y);
      ctx.stroke();
    }
  }

  ctx.globalAlpha = 1;
  const glow = ctx.createRadialGradient(
    proj.x,
    proj.y,
    1,
    proj.x,
    proj.y,
    proj.radius * 2.8
  );
  glow.addColorStop(0, '#ffffff');
  glow.addColorStop(0.4, proj.color);
  glow.addColorStop(1, 'rgba(56, 189, 248, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(proj.x, proj.y, proj.radius * 2.8, 0, Math.PI * 2);
  ctx.fill();

  const angle = Math.atan2(proj.vy, proj.vx);
  ctx.translate(proj.x, proj.y);
  ctx.rotate(angle);

  // Bold Comic-Inked Energy Capsule
  ctx.fillStyle = proj.color;
  ctx.strokeStyle = '#020617';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.ellipse(0, 0, proj.radius * 1.65, proj.radius * 0.95, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.ellipse(proj.radius * 0.3, -proj.radius * 0.15, proj.radius * 0.8, proj.radius * 0.42, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawBouncingShell(ctx: CanvasRenderingContext2D, shell: BouncingShell): void {
  ctx.save();

  if (shell.trail.length > 1) {
    for (let i = 1; i < shell.trail.length; i++) {
      const p0 = shell.trail[i - 1];
      const p1 = shell.trail[i];
      const t = i / shell.trail.length;
      ctx.strokeStyle = `rgba(56, 189, 248, ${t * 0.52})`;
      ctx.lineWidth = shell.radius * t * 1.25;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.lineTo(p1.x, p1.y);
      ctx.stroke();
    }
  }

  ctx.translate(shell.x, shell.y);

  const halo = ctx.createRadialGradient(
    0,
    0,
    shell.radius * 0.4,
    0,
    0,
    shell.radius * 1.85
  );
  halo.addColorStop(0, 'rgba(103, 232, 249, 0.42)');
  halo.addColorStop(1, 'rgba(103, 232, 249, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(0, 0, shell.radius * 1.85, 0, Math.PI * 2);
  ctx.fill();

  ctx.rotate(shell.rotation);

  const r = shell.radius;
  const shellGrad = ctx.createRadialGradient(-r * 0.25, -r * 0.25, r * 0.1, 0, 0, r);
  shellGrad.addColorStop(0, '#fffbeb');
  shellGrad.addColorStop(0.6, '#fed7aa');
  shellGrad.addColorStop(1, '#ea580c');
  ctx.fillStyle = shellGrad;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#c2410c';
  ctx.lineWidth = 2.6;
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(
      Math.cos(a + 0.45) * r * 0.55,
      Math.sin(a + 0.45) * r * 0.55,
      Math.cos(a) * r * 0.94,
      Math.sin(a) * r * 0.94
    );
    ctx.stroke();
  }

  ctx.strokeStyle = '#67e8f9';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.24, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawWhirlpool(
  ctx: CanvasRenderingContext2D,
  wp: Whirlpool,
  time: number
): void {
  const lifeRatio =
    Math.min(1, wp.life / 0.45) * Math.min(1, (wp.maxLife - wp.life) / 0.55);
  const alpha = Math.max(0, Math.min(1, lifeRatio));
  const r = wp.radius * (0.85 + 0.15 * Math.min(1, wp.life / 0.3));

  ctx.save();
  ctx.translate(wp.x, wp.y);
  ctx.globalAlpha = alpha;

  const basin = ctx.createRadialGradient(0, 0, 8, 0, 0, r);
  basin.addColorStop(0, 'rgba(3, 28, 46, 0.88)');
  basin.addColorStop(0.35, 'rgba(13, 148, 136, 0.48)');
  basin.addColorStop(0.75, 'rgba(56, 189, 248, 0.24)');
  basin.addColorStop(1, 'rgba(56, 189, 248, 0)');
  ctx.fillStyle = basin;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.rotate(wp.rotation * 0.5);
  ctx.strokeStyle = 'rgba(103, 232, 249, 0.46)';
  ctx.lineWidth = 2;
  ctx.setLineDash([12, 10]);
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.94, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  ctx.rotate(wp.rotation);
  const arms = 4;
  for (let a = 0; a < arms; a++) {
    const startAngle = (a / arms) * Math.PI * 2;
    ctx.strokeStyle =
      a % 2 === 0 ? 'rgba(94, 234, 212, 0.82)' : 'rgba(125, 211, 252, 0.76)';
    ctx.lineWidth = 3.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    for (let s = 0; s <= 24; s++) {
      const frac = s / 24;
      const dist = r * 0.9 * (1 - frac * 0.88);
      const ang = startAngle + frac * 3.4;
      const px = Math.cos(ang) * dist;
      const py = Math.sin(ang) * dist;
      if (s === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
  }

  const eyePulse = 10 + Math.sin(time * 9) * 2.5;
  ctx.fillStyle = 'rgba(224, 242, 254, 0.92)';
  ctx.beginPath();
  ctx.arc(0, 0, eyePulse * 0.48, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawEnemy(ctx: CanvasRenderingContext2D, e: Enemy, time: number): void {
  ctx.save();
  ctx.translate(e.x, e.y);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  if (e.kind === 'jellyfish') {
    drawJellyfishDown(ctx, e, time);
  } else if (e.kind === 'puffer') {
    drawPufferfishDown(ctx, e, time);
  } else if (e.kind === 'barracuda') {
    drawBarracudaDown(ctx, e, time);
  } else if (e.kind === 'seagull') {
    drawSeagullDown(ctx, e, time);
  } else if (e.kind === 'crab') {
    drawCrabDown(ctx, e, time);
  } else if (e.kind === 'stingray') {
    drawStingrayDown(ctx, e, time);
  } else if (e.kind === 'angler') {
    drawAnglerDown(ctx, e, time);
  } else if (e.kind === 'shark_boss') {
    drawSharkBossDown(ctx, e, time);
  } else if (e.kind === 'crazy_dolphin' || e.kind === 'cyber_dolphin') {
    drawCrazyDolphinDown(ctx, e, time);
  } else if (e.kind === 'ink_orb') {
    drawInkOrb(ctx, e, time);
  } else {
    drawDartfishDown(ctx, e, time);
  }

  // Subtle Pixar 3D wet specular sheen & crimson hit bloom over enemies
  if (e.kind !== 'ink_orb') {
    const glint = ctx.createRadialGradient(
      -e.radius * 0.28,
      -e.radius * 0.32,
      1,
      -e.radius * 0.2,
      -e.radius * 0.25,
      e.radius * 0.72
    );
    glint.addColorStop(0, 'rgba(255, 255, 255, 0.26)');
    glint.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = glint;
    ctx.beginPath();
    ctx.arc(0, 0, e.radius * 0.92, 0, Math.PI * 2);
    ctx.fill();

    if (e.hitFlash > 0) {
      const hitGlow = ctx.createRadialGradient(0, 0, 2, 0, 0, e.radius * 1.25);
      hitGlow.addColorStop(0, `rgba(239, 68, 68, ${Math.min(0.45, e.hitFlash * 2.5)})`);
      hitGlow.addColorStop(1, 'rgba(239, 68, 68, 0)');
      ctx.fillStyle = hitGlow;
      ctx.beginPath();
      ctx.arc(0, 0, e.radius * 1.25, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  if ((e.hp < e.maxHp || e.kind === 'shark_boss') && e.kind !== 'ink_orb') {
    const isShark = e.kind === 'shark_boss';
    const barW = isShark ? Math.max(78, e.radius * 1.95) : Math.max(30, e.radius * 1.7);
    const barH = isShark ? 8 : 5.5;
    const bx = -barW / 2;
    const by = -e.radius - (isShark ? 22 : 17);
    ctx.fillStyle = 'rgba(6, 22, 42, 0.72)';
    roundedRectPath(ctx, bx - 2, by - 2, barW + 4, barH + 4, 4);
    ctx.fill();
    ctx.strokeStyle = 'rgba(186, 230, 253, 0.35)';
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    roundedRectPath(ctx, bx, by, barW, barH, 3);
    ctx.fill();

    const hpFrac = Math.max(0, e.hp / e.maxHp);
    ctx.fillStyle = isShark
      ? hpFrac > 0.45
        ? '#f97316'
        : '#ef4444'
      : hpFrac > 0.45
      ? '#fb7185'
      : '#fde047';
    roundedRectPath(ctx, bx, by, Math.max(2, barW * hpFrac), barH, 3);
    ctx.fill();
  }

  ctx.restore();
}

function drawSharkBossDown(
  ctx: CanvasRenderingContext2D,
  e: Enemy,
  time: number
): void {
  const ink = '#020617';
  const r = e.radius;
  const wag = Math.sin(time * 9 + e.phase) * 9;
  const jawSnap = 0.5 + Math.sin(time * 8 + e.phase) * 0.5;
  const flash = e.hitFlash > 0;

  ctx.save();
  ctx.rotate(Math.sin(time * 2.8 + e.phase) * 0.08);

  // Powerful Comic Crescent Shark Tail (top, swimming downward toward hero!)
  ctx.fillStyle = flash ? '#ffffff' : e.tint;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 3.6;
  ctx.beginPath();
  ctx.moveTo(-r * 0.24, -r * 0.85);
  ctx.quadraticCurveTo(-r * 0.65 + wag * 0.6, -r * 1.35, -r * 0.92 + wag, -r * 1.72);
  ctx.quadraticCurveTo(wag * 0.35, -r * 1.25, r * 0.92 + wag, -r * 1.72);
  ctx.quadraticCurveTo(r * 0.65 + wag * 0.6, -r * 1.35, r * 0.24, -r * 0.85);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Wide Swept Pectoral Fins
  ctx.fillStyle = flash ? '#ffffff' : e.accent;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(side * r * 0.52, -r * 0.12);
    ctx.quadraticCurveTo(side * r * 1.45, -r * 0.28, side * r * 1.38, r * 0.28);
    ctx.quadraticCurveTo(side * r * 0.92, r * 0.36, side * r * 0.48, r * 0.26);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Muscular Torpedo Shark Body
  const bodyGrad = ctx.createLinearGradient(-r * 0.7, 0, r * 0.7, 0);
  bodyGrad.addColorStop(0, flash ? '#ffffff' : e.tint);
  bodyGrad.addColorStop(0.5, flash ? '#ffffff' : e.accent);
  bodyGrad.addColorStop(1, flash ? '#ffffff' : e.tint);
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.moveTo(0, r * 1.18);
  ctx.bezierCurveTo(r * 0.82, r * 0.96, r * 0.84, -r * 0.25, r * 0.26, -r * 0.94);
  ctx.lineTo(-r * 0.26, -r * 0.94);
  ctx.bezierCurveTo(-r * 0.84, -r * 0.25, -r * 0.82, r * 0.96, 0, r * 1.18);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Pale Comic Shark Belly & Armored Gill Slits
  ctx.fillStyle = flash ? '#fef08a' : '#f1f5f9';
  ctx.beginPath();
  ctx.ellipse(0, r * 0.32, r * 0.42, r * 0.62, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = ink;
  ctx.lineWidth = 2.6;
  for (const side of [-1, 1]) {
    for (let g = 0; g < 3; g++) {
      const gy = -r * 0.08 + g * 8;
      ctx.beginPath();
      ctx.moveTo(side * r * 0.56, gy);
      ctx.lineTo(side * r * 0.38, gy + 3);
      ctx.stroke();
    }
  }

  // Iconic Tall Dorsal Fin Ridge along back
  ctx.fillStyle = flash ? '#ffffff' : e.tint;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, -r * 0.62);
  ctx.quadraticCurveTo(r * 0.22, -r * 0.22, 0, r * 0.08);
  ctx.quadraticCurveTo(-r * 0.22, -r * 0.22, 0, -r * 0.62);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Chomp-Snapping Comic Jaws with Jagged White Teeth
  const mouthOpen = 6 + jawSnap * 6;
  ctx.fillStyle = '#991b1b';
  ctx.beginPath();
  ctx.ellipse(0, r * 0.78, r * 0.38, mouthOpen, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  for (let i = -2; i <= 2; i++) {
    const tx = i * (r * 0.13);
    ctx.beginPath();
    ctx.moveTo(tx - 4.5, r * 0.72);
    ctx.lineTo(tx, r * 0.72 + mouthOpen * 0.9);
    ctx.lineTo(tx + 4.5, r * 0.72);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Fierce Slanted Comic Eyes (glowing amber-yellow with dark pupils & angry brows)
  for (const side of [-1, 1]) {
    const ex = side * r * 0.34;
    const ey = r * 0.38;
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(ex, ey, 7.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = ink;
    ctx.beginPath();
    ctx.arc(ex - side * 1.2, ey + 1.8, 3.6, 0, Math.PI * 2);
    ctx.fill();

    // Angry slanted brow
    ctx.strokeStyle = ink;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(ex - side * 9, ey - 8);
    ctx.lineTo(ex + side * 8, ey - 3);
    ctx.stroke();
  }

  // Glowing Boss Crown/Warning Halo Ring when charging
  if (e.isCharging) {
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.28, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.restore();
}

function drawDartfishDown(ctx: CanvasRenderingContext2D, e: Enemy, time: number): void {
  const ink = '#020617';
  ctx.save();
  ctx.rotate(Math.sin(time * 3.8 + e.phase) * 0.14);
  const wag = Math.sin(time * 14 + e.phase) * 5.2;
  const finWave = Math.sin(time * 14 + e.phase) * 0.24;
  const r = e.radius;

  // Bold Comic-Inked Forked Tail
  ctx.fillStyle = e.hitFlash > 0 ? '#ffffff' : e.accent;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.moveTo(-3, -r * 0.8);
  ctx.quadraticCurveTo(-r * 0.68 + wag * 0.5, -r * 1.3, -r * 0.88 + wag, -r * 1.66);
  ctx.quadraticCurveTo(wag * 0.35, -r * 1.2, r * 0.88 + wag, -r * 1.66);
  ctx.quadraticCurveTo(r * 0.68 + wag * 0.5, -r * 1.3, 3, -r * 0.8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Fluttering Comic Pectoral Fins
  for (const dir of [-1, 1]) {
    ctx.save();
    ctx.translate(dir * r * 0.56, -r * 0.05);
    ctx.rotate(dir * (0.25 + finWave));
    ctx.fillStyle = e.hitFlash > 0 ? '#ffffff' : e.accent;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.22);
    ctx.bezierCurveTo(dir * r * 0.58, -r * 0.58, dir * r * 0.78, -r * 0.26, dir * r * 0.45, r * 0.25);
    ctx.lineTo(0, r * 0.24);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Cel-Shaded Comic Torpedo Raider Body
  const traceBody = () => {
    ctx.beginPath();
    ctx.moveTo(0, r * 1.22);
    ctx.bezierCurveTo(-r * 0.8, r * 0.84, -r * 0.82, -r * 0.28, -r * 0.2, -r * 0.96);
    ctx.lineTo(r * 0.2, -r * 0.96);
    ctx.bezierCurveTo(r * 0.82, -r * 0.28, r * 0.8, r * 0.84, 0, r * 1.22);
    ctx.closePath();
  };

  ctx.fillStyle = e.hitFlash > 0 ? '#ffffff' : e.tint;
  traceBody();
  ctx.fill();

  if (e.hitFlash <= 0) {
    ctx.save();
    traceBody();
    ctx.clip();
    // Hard cel shadow along right flank
    ctx.fillStyle = 'rgba(2, 6, 23, 0.28)';
    ctx.fillRect(r * 0.16, -r * 1.2, r, r * 2.6);
    // Glossy comic highlight pill along left flank
    ctx.fillStyle = 'rgba(255, 255, 255, 0.42)';
    ctx.beginPath();
    ctx.ellipse(-r * 0.34, r * 0.05, r * 0.18, r * 0.52, 0.1, 0, Math.PI * 2);
    ctx.fill();
    // Crisp inked comic chevron stripes
    ctx.strokeStyle = ink;
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.moveTo(-r * 0.5, -2);
    ctx.quadraticCurveTo(0, 4, r * 0.5, -2);
    ctx.moveTo(-r * 0.42, -9);
    ctx.quadraticCurveTo(0, -3.5, r * 0.42, -9);
    ctx.stroke();
    ctx.strokeStyle = '#fff1f2';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  }

  // Heavy comic ink body outline
  ctx.strokeStyle = ink;
  ctx.lineWidth = 3.2;
  traceBody();
  ctx.stroke();

  // Oversized Comic Predator Eyes + Fierce Scowling Eyebrows
  for (const dir of [-1, 1]) {
    const sx = dir * r * 0.37;
    ctx.fillStyle = '#fef08a';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.arc(sx, r * 0.44, 4.7, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = ink;
    ctx.beginPath();
    ctx.arc(sx, r * 0.52, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(sx - 1.1, r * 0.38, 1.1, 0, Math.PI * 2);
    ctx.fill();

    // Thick angry comic brow
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(sx - dir * 4.2, r * 0.25);
    ctx.lineTo(sx + dir * 3.8, r * 0.12);
    ctx.stroke();
  }

  // Tiny snarling comic fangs at nose
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = ink;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(-3.5, r * 0.94);
  ctx.lineTo(-1.8, r * 1.12);
  ctx.lineTo(0, r * 0.96);
  ctx.lineTo(1.8, r * 1.12);
  ctx.lineTo(3.5, r * 0.94);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

function drawJellyfishDown(ctx: CanvasRenderingContext2D, e: Enemy, time: number): void {
  const ink = '#020617';
  const pulse = Math.sin(time * 5.2 + e.phase);
  const rx = e.radius * (0.98 - pulse * 0.09);
  const ry = e.radius * (0.9 + pulse * 0.11);

  // Bioluminescent comic halo
  const glow = ctx.createRadialGradient(0, 2, 4, 0, 2, e.radius * 1.85);
  glow.addColorStop(
    0,
    e.hitFlash > 0 ? 'rgba(255,255,255,0.65)' : 'rgba(232, 121, 249, 0.38)'
  );
  glow.addColorStop(1, 'rgba(192, 132, 252, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, 2, e.radius * 1.85, 0, Math.PI * 2);
  ctx.fill();

  // Bold Comic-Inked Wavy Ribbon Tentacles
  for (let i = -2; i <= 2; i++) {
    const startX = i * (e.radius * 0.28);
    const pts: Array<[number, number]> = [[startX, -ry * 0.25]];
    for (let seg = 1; seg <= 5; seg++) {
      const ty = -ry * 0.25 - seg * 8.0;
      const tx = startX + Math.sin(time * 6.8 + e.phase + seg * 1.05 + i) * (4.5 + seg * 0.6);
      pts.push([tx, ty]);
    }
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let k = 1; k < pts.length; k++) ctx.lineTo(pts[k][0], pts[k][1]);
    ctx.strokeStyle = ink;
    ctx.lineWidth = i === 0 ? 6.2 : 4.8;
    ctx.stroke();

    ctx.strokeStyle = e.hitFlash > 0 ? '#ffffff' : i % 2 === 0 ? '#f0abfc' : '#c084fc';
    ctx.lineWidth = i === 0 ? 3.2 : 2.2;
    ctx.stroke();

    const [lastX, lastY] = pts[pts.length - 1];
    ctx.fillStyle = '#fef08a';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(lastX, lastY, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Cel-Shaded Scalloped Comic Dome Bell
  const traceBell = () => {
    ctx.beginPath();
    ctx.arc(0, 0, rx, 0, Math.PI);
    ctx.quadraticCurveTo(-rx * 0.66, -ry * 0.44, -rx * 0.33, -ry * 0.26);
    ctx.quadraticCurveTo(0, -ry * 0.5, rx * 0.33, -ry * 0.26);
    ctx.quadraticCurveTo(rx * 0.66, -ry * 0.44, rx, 0);
    ctx.closePath();
  };

  ctx.fillStyle = e.hitFlash > 0 ? '#ffffff' : e.tint;
  traceBell();
  ctx.fill();

  if (e.hitFlash <= 0) {
    ctx.save();
    traceBell();
    ctx.clip();
    // Hard comic right shadow crescent
    ctx.fillStyle = 'rgba(59, 7, 100, 0.36)';
    ctx.beginPath();
    ctx.arc(rx * 0.46, 0, rx * 0.9, 0, Math.PI * 2);
    ctx.fill();
    // Glossy comic shine beans on top-left dome
    ctx.fillStyle = 'rgba(255, 255, 255, 0.82)';
    ctx.beginPath();
    ctx.ellipse(-rx * 0.38, ry * 0.52, 5.2, 2.6, -0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(-rx * 0.14, ry * 0.7, 1.9, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Heavy comic black ink bell outline
  ctx.strokeStyle = ink;
  ctx.lineWidth = 3.2;
  traceBell();
  ctx.stroke();

  // Mischievous Comic Villain Eyes & Smirk on the Bell!
  for (const dir of [-1, 1]) {
    const ex = dir * rx * 0.34;
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.arc(ex, ry * 0.26, 4.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = ink;
    ctx.beginPath();
    ctx.arc(ex, ry * 0.32, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(ex - 1, ry * 0.2, 1.1, 0, Math.PI * 2);
    ctx.fill();

    // Cheeky furrowed comic eyebrow
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(ex - dir * 4.5, ry * 0.08);
    ctx.lineTo(ex + dir * 3.8, -ry * 0.02);
    ctx.stroke();
  }

  // Wavy wicked comic grin
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2.1;
  ctx.beginPath();
  ctx.moveTo(-5, ry * 0.58);
  ctx.quadraticCurveTo(0, ry * 0.74, 5, ry * 0.58);
  ctx.stroke();
}

function drawPufferfishDown(ctx: CanvasRenderingContext2D, e: Enemy, time: number): void {
  const ink = '#020617';
  const puffScale = e.puffed ? 1.18 + Math.sin(time * 8 + e.phase) * 0.04 : 1;
  const r = e.radius * puffScale;
  const finFlutter = Math.sin(time * 16 + e.phase) * 0.35;

  // Comic-Inked Fluttering Side Fins
  for (const dir of [-1, 1]) {
    ctx.save();
    ctx.translate(dir * r * 0.9, -r * 0.1);
    ctx.rotate(dir * (0.25 + finFlutter));
    ctx.fillStyle = e.hitFlash > 0 ? '#ffffff' : '#fde047';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(dir * 6, 0, 7.8, 4.5, dir * 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Bold Comic Conical Spines around Perimeter
  const spikes = 14;
  for (let i = 0; i < spikes; i++) {
    const a = (i / spikes) * Math.PI * 2 + Math.sin(time * 2 + e.phase) * 0.05;
    const tip = r + (e.puffed ? 11.5 : 6);
    ctx.fillStyle = e.hitFlash > 0 ? '#ffffff' : i % 2 === 0 ? '#fef08a' : '#f59e0b';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a - 0.15) * (r * 0.84), Math.sin(a - 0.15) * (r * 0.84));
    ctx.lineTo(Math.cos(a) * tip, Math.sin(a) * tip);
    ctx.lineTo(Math.cos(a + 0.15) * (r * 0.84), Math.sin(a + 0.15) * (r * 0.84));
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Plump Cel-Shaded Comic Body
  ctx.fillStyle = e.hitFlash > 0 ? '#ffffff' : e.tint;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();

  if (e.hitFlash <= 0) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.clip();
    // Creamy underbelly patch
    ctx.fillStyle = '#fef9c3';
    ctx.beginPath();
    ctx.ellipse(0, r * 0.45, r * 0.78, r * 0.56, 0, 0, Math.PI * 2);
    ctx.fill();
    // Hard cel-shadow crescent on upper/right edge
    ctx.fillStyle = 'rgba(133, 77, 14, 0.34)';
    ctx.beginPath();
    ctx.arc(r * 0.35, -r * 0.32, r * 0.95, 0, Math.PI * 2);
    ctx.fill();
    // Glossy comic shine pill
    ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
    ctx.beginPath();
    ctx.ellipse(-r * 0.38, -r * 0.38, r * 0.24, r * 0.13, -0.6, 0, Math.PI * 2);
    ctx.fill();
    // Inked cartoon spots on back
    ctx.fillStyle = 'rgba(133, 77, 14, 0.52)';
    for (const sp of [
      { x: -r * 0.38, y: -r * 0.28, sr: 3.8 },
      { x: r * 0.36, y: -r * 0.34, sr: 3.4 },
      { x: 0, y: -r * 0.52, sr: 4.2 },
    ]) {
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, sp.sr, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Heavy Comic Ink Body Contour
  ctx.strokeStyle = ink;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.stroke();

  // Huge Bulging Cartoon Pufferfish Eyes & Super Grumpy Eyebrows!
  for (const dir of [-1, 1]) {
    const sx = dir * r * 0.39;
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.3;
    ctx.beginPath();
    ctx.arc(sx, r * 0.28, 6.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = ink;
    ctx.beginPath();
    ctx.arc(sx, r * 0.34, 2.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(sx - 1.3, r * 0.2, 1.35, 0, Math.PI * 2);
    ctx.fill();

    // Thick comic angry brow
    ctx.strokeStyle = ink;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(sx - dir * 5.2, r * 0.04);
    ctx.lineTo(sx + dir * 4.5, r * 0.18);
    ctx.stroke();
  }

  // Puffed rosy comic cheeks
  ctx.fillStyle = 'rgba(244, 63, 94, 0.45)';
  ctx.beginPath();
  ctx.ellipse(-r * 0.54, r * 0.54, 4.2, 2.5, 0, 0, Math.PI * 2);
  ctx.ellipse(r * 0.54, r * 0.54, 4.2, 2.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Grumpy comic zigzag/grimacing mouth
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-5.5, r * 0.72);
  ctx.lineTo(-2, r * 0.64);
  ctx.lineTo(2, r * 0.74);
  ctx.lineTo(5.5, r * 0.65);
  ctx.stroke();
}

function drawBarracudaDown(ctx: CanvasRenderingContext2D, e: Enemy, time: number): void {
  const ink = '#020617';
  const r = e.radius;
  const wag = Math.sin(time * 20 + e.phase) * 5.5;

  if (e.isCharging) {
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-8, -r * 1.3);
    ctx.lineTo(-8, -r * 2.9);
    ctx.moveTo(8, -r * 1.3);
    ctx.lineTo(8, -r * 2.7);
    ctx.moveTo(0, -r * 1.6);
    ctx.lineTo(0, -r * 3.1);
    ctx.stroke();
  }

  // Comic-Inked Razor-Forked Tail Fin
  ctx.fillStyle = e.hitFlash > 0 ? '#ffffff' : '#38bdf8';
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.moveTo(0, -r * 1.1);
  ctx.lineTo(-r * 0.86 + wag, -r * 2.02);
  ctx.lineTo(wag * 0.25, -r * 1.54);
  ctx.lineTo(r * 0.86 + wag, -r * 2.02);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Swept-Back Comic Razor Pectoral Fins
  ctx.fillStyle = e.hitFlash > 0 ? '#ffffff' : '#22d3ee';
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2.6;
  for (const dir of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(dir * r * 0.42, r * 0.14);
    ctx.lineTo(dir * r * 1.1, -r * 0.58);
    ctx.lineTo(dir * r * 0.34, -r * 0.42);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Cel-Shaded Comic Needle-Sleek Predator Hull
  const traceHull = () => {
    ctx.beginPath();
    ctx.moveTo(0, r * 1.76);
    ctx.bezierCurveTo(-r * 0.7, r * 0.86, -r * 0.6, -r * 0.35, -r * 0.18, -r * 1.25);
    ctx.lineTo(r * 0.18, -r * 1.25);
    ctx.bezierCurveTo(r * 0.6, -r * 0.35, r * 0.7, r * 0.86, 0, r * 1.76);
    ctx.closePath();
  };

  ctx.fillStyle = e.hitFlash > 0 ? '#ffffff' : '#22d3ee';
  traceHull();
  ctx.fill();

  if (e.hitFlash <= 0) {
    ctx.save();
    traceHull();
    ctx.clip();
    // Hard cel-shadow on right side + glossy metallic comic stripe on left
    ctx.fillStyle = '#0e7490';
    ctx.fillRect(r * 0.1, -r * 1.4, r, r * 3.4);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.58)';
    ctx.fillRect(-r * 0.36, -r * 1.1, r * 0.2, r * 2.4);
    // Bold comic tiger bars
    ctx.strokeStyle = ink;
    ctx.lineWidth = 3;
    for (const by of [-r * 0.68, -r * 0.22, r * 0.22]) {
      ctx.beginPath();
      ctx.moveTo(-r * 0.42, by);
      ctx.lineTo(r * 0.42, by);
      ctx.stroke();
    }
    ctx.restore();
  }

  ctx.strokeStyle = ink;
  ctx.lineWidth = 3.2;
  traceHull();
  ctx.stroke();

  // Snapping Comic Shark/Barracuda Fangs near Snout!
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = ink;
  ctx.lineWidth = 1.5;
  for (const dir of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(dir * r * 0.32, r * 1.05);
    ctx.lineTo(dir * r * 0.48, r * 1.32);
    ctx.lineTo(dir * r * 0.16, r * 1.38);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Fierce Black-Outlined Glowing Hunting Eyes + Angry V-Brows
  for (const dir of [-1, 1]) {
    const sx = dir * r * 0.31;
    ctx.fillStyle = e.isCharging ? '#fb923c' : '#fde047';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.arc(sx, r * 0.72, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = ink;
    ctx.beginPath();
    ctx.arc(sx, r * 0.8, 2.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(sx - 1, r * 0.66, 1, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(sx - dir * 4.5, r * 0.56);
    ctx.lineTo(sx + dir * 3.5, r * 0.42);
    ctx.stroke();
  }
}

function drawInkOrb(ctx: CanvasRenderingContext2D, e: Enemy, time: number): void {
  const ink = '#020617';
  const pulse = 1 + Math.sin(time * 10 + e.phase) * 0.1;
  const r = e.radius * pulse;

  const glow = ctx.createRadialGradient(0, 0, 3, 0, 0, r * 1.85);
  glow.addColorStop(0, 'rgba(192, 132, 252, 0.78)');
  glow.addColorStop(1, 'rgba(88, 28, 135, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, 0, r * 1.85, 0, Math.PI * 2);
  ctx.fill();

  // Comic inked dark purple blob
  ctx.fillStyle = e.hitFlash > 0 ? '#f5d0fe' : '#2e1065';
  ctx.strokeStyle = ink;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Bright comic neon inner rim
  ctx.strokeStyle = '#e879f9';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, r - 2.4, 0, Math.PI * 2);
  ctx.stroke();

  // Glossy comic shine dot + mischievous glowing eyes!
  ctx.fillStyle = '#f5d0fe';
  ctx.beginPath();
  ctx.arc(-r * 0.34, -r * 0.34, r * 0.22, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#fde047';
  ctx.beginPath();
  ctx.arc(-r * 0.26, r * 0.12, 2.6, 0, Math.PI * 2);
  ctx.arc(r * 0.26, r * 0.12, 2.6, 0, Math.PI * 2);
  ctx.fill();
}

function drawSeagullDown(ctx: CanvasRenderingContext2D, e: Enemy, time: number): void {
  const ink = '#020617';
  const r = e.radius;
  const flap = Math.sin(time * (e.isCharging ? 20 : 12) + e.phase) * 0.42;

  ctx.save();
  // Bold Comic Flapping Seagull Wings ("Mine! Mine!")
  for (const dir of [-1, 1]) {
    ctx.save();
    ctx.translate(dir * r * 0.45, -r * 0.05);
    ctx.rotate(dir * flap);
    ctx.fillStyle = e.hitFlash > 0 ? '#ffffff' : '#f1f5f9';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.36);
    ctx.quadraticCurveTo(dir * r * 1.15, -r * 0.88, dir * r * 1.6, -r * 0.12);
    ctx.quadraticCurveTo(dir * r * 0.96, r * 0.24, 0, r * 0.3);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Bold slate comic wingtip feathers
    ctx.fillStyle = '#475569';
    ctx.beginPath();
    ctx.moveTo(dir * r * 1.05, -r * 0.45);
    ctx.lineTo(dir * r * 1.6, -r * 0.12);
    ctx.lineTo(dir * r * 1.0, r * 0.08);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Comic Tail Feathers at Top
  ctx.fillStyle = e.hitFlash > 0 ? '#ffffff' : '#cbd5e1';
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-r * 0.38, -r * 0.82);
  ctx.lineTo(0, -r * 1.38);
  ctx.lineTo(r * 0.38, -r * 0.82);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Plump Cel-Shaded White Cartoon Gull Body
  ctx.fillStyle = e.hitFlash > 0 ? '#ffffff' : '#ffffff';
  ctx.beginPath();
  ctx.ellipse(0, 0, r * 0.72, r * 0.96, 0, 0, Math.PI * 2);
  ctx.fill();

  if (e.hitFlash <= 0) {
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 0.72, r * 0.96, 0, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = '#cbd5e1';
    ctx.beginPath();
    ctx.ellipse(r * 0.34, -r * 0.1, r * 0.56, r * 0.92, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  ctx.strokeStyle = ink;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.ellipse(0, 0, r * 0.72, r * 0.96, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Chunky Yellow Comic Diving Beak
  ctx.fillStyle = '#facc15';
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-r * 0.3, r * 0.72);
  ctx.lineTo(0, r * 1.5);
  ctx.lineTo(r * 0.3, r * 0.72);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Oversized Goofy Cartoon Eyes ("MINE!")
  for (const dir of [-1, 1]) {
    const ex = dir * r * 0.3;
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.3;
    ctx.beginPath();
    ctx.arc(ex, r * 0.34, dir === -1 ? 5.8 : 5.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = ink;
    ctx.beginPath();
    ctx.arc(ex + dir * 0.7, r * 0.42, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(ex - 0.8, r * 0.24, 1.2, 0, Math.PI * 2);
    ctx.fill();

    // Expressive goofy arched comic eyebrows
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(ex, r * 0.12, 4.5, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
  }
  ctx.restore();
}

function drawCrabDown(ctx: CanvasRenderingContext2D, e: Enemy, time: number): void {
  const ink = '#020617';
  const r = e.radius;
  const snip = Math.sin(time * 10 + e.phase) * 0.25;
  const legWiggle = Math.sin(time * 14 + e.phase) * 3;

  ctx.save();
  // Bold Comic-Inked Scuttling Armored Legs
  for (const dir of [-1, 1]) {
    for (let l = -1; l <= 1; l++) {
      const ly = l * r * 0.34;
      ctx.beginPath();
      ctx.moveTo(dir * r * 0.76, ly);
      ctx.lineTo(dir * r * 1.24, ly - 4 + (l % 2 === 0 ? legWiggle : -legWiggle));
      ctx.lineTo(dir * r * 1.4, ly + 8);
      ctx.strokeStyle = ink;
      ctx.lineWidth = 6.4;
      ctx.stroke();
      ctx.strokeStyle = e.hitFlash > 0 ? '#ffffff' : '#ef4444';
      ctx.lineWidth = 3.2;
      ctx.stroke();
    }
  }

  // Big Chunky Comic Snapping Front Claws
  for (const dir of [-1, 1]) {
    ctx.save();
    ctx.translate(dir * r * 0.7, r * 0.55);
    ctx.rotate(dir * (0.28 + snip));
    ctx.fillStyle = e.hitFlash > 0 ? '#ffffff' : '#ef4444';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.arc(0, r * 0.36, r * 0.4, 0.38, Math.PI * 2 - 0.38);
    ctx.lineTo(0, r * 0.36);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Claw comic highlight dot
    ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.beginPath();
    ctx.arc(-dir * 3, r * 0.24, 2.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Glossy Cel-Shaded Armored Crimson Crab Shell
  ctx.fillStyle = e.hitFlash > 0 ? '#ffffff' : '#ef4444';
  ctx.beginPath();
  ctx.ellipse(0, 0, r * 1.04, r * 0.78, 0, 0, Math.PI * 2);
  ctx.fill();

  if (e.hitFlash <= 0) {
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 1.04, r * 0.78, 0, 0, Math.PI * 2);
    ctx.clip();
    // Hard cel-shadow band
    ctx.fillStyle = '#991b1b';
    ctx.beginPath();
    ctx.ellipse(r * 0.26, -r * 0.28, r * 0.95, r * 0.72, 0, 0, Math.PI * 2);
    ctx.fill();
    // Crisp comic glossy shine pill
    ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
    ctx.beginPath();
    ctx.ellipse(-r * 0.38, -r * 0.22, r * 0.28, r * 0.14, -0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  ctx.strokeStyle = ink;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.ellipse(0, 0, r * 1.04, r * 0.78, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Tall Comic Eyestalks & Expressive Angry Crab Eyes
  for (const dir of [-1, 1]) {
    const ex = dir * r * 0.34;
    ctx.beginPath();
    ctx.moveTo(ex, r * 0.44);
    ctx.lineTo(ex * 1.15, r * 0.88);
    ctx.strokeStyle = ink;
    ctx.lineWidth = 5.6;
    ctx.stroke();
    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 2.8;
    ctx.stroke();

    ctx.fillStyle = '#fef08a';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(ex * 1.15, r * 0.92, 5.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = ink;
    ctx.beginPath();
    ctx.arc(ex * 1.15, r * 0.98, 2.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(ex * 1.15 - 1.1, r * 0.85, 1.1, 0, Math.PI * 2);
    ctx.fill();

    // Angry slanted comic brow over eye
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(ex * 1.15 - dir * 4.8, r * 0.74);
    ctx.lineTo(ex * 1.15 + dir * 4.2, r * 0.64);
    ctx.stroke();
  }

  // Snappy comic zigzag crab mouth
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-6, r * 0.42);
  ctx.lineTo(-2, r * 0.54);
  ctx.lineTo(2, r * 0.42);
  ctx.lineTo(6, r * 0.54);
  ctx.stroke();
  ctx.restore();
}

function drawStingrayDown(ctx: CanvasRenderingContext2D, e: Enemy, time: number): void {
  const ink = '#020617';
  const r = e.radius;
  const wingWave = Math.sin(time * 7.2 + e.phase) * 6.5;

  ctx.save();
  // Bold Comic-Inked Whip Tail
  ctx.beginPath();
  ctx.moveTo(0, -r * 0.7);
  ctx.quadraticCurveTo(wingWave * 0.8, -r * 1.45, -wingWave * 0.7, -r * 2.08);
  ctx.strokeStyle = ink;
  ctx.lineWidth = 6.2;
  ctx.stroke();
  ctx.strokeStyle = e.hitFlash > 0 ? '#ffffff' : '#3b82f6';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Cel-Shaded Comic Spotted Eagle-Ray Wings (Mr. Ray inspired!)
  const traceWings = () => {
    ctx.beginPath();
    ctx.moveTo(0, r * 1.2);
    ctx.quadraticCurveTo(-r * 0.82, r * 0.54, -r * 1.58, -r * 0.08 + wingWave);
    ctx.quadraticCurveTo(-r * 0.76, -r * 0.66, 0, -r * 0.9);
    ctx.quadraticCurveTo(r * 0.76, -r * 0.66, r * 1.58, -r * 0.08 + wingWave);
    ctx.quadraticCurveTo(r * 0.82, r * 0.54, 0, r * 1.2);
    ctx.closePath();
  };

  ctx.fillStyle = e.hitFlash > 0 ? '#ffffff' : '#3b82f6';
  traceWings();
  ctx.fill();

  if (e.hitFlash <= 0) {
    ctx.save();
    traceWings();
    ctx.clip();
    // Hard cel-shadow on right wing
    ctx.fillStyle = '#1d4ed8';
    ctx.fillRect(0, -r * 1.2, r * 1.8, r * 2.6);
    // Glossy comic highlight on left wing
    ctx.fillStyle = 'rgba(255, 255, 255, 0.34)';
    ctx.beginPath();
    ctx.ellipse(-r * 0.55, r * 0.15, r * 0.36, r * 0.18, -0.3, 0, Math.PI * 2);
    ctx.fill();

    // Comic-inked crisp white spots along wings
    ctx.fillStyle = '#e0f2fe';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.4;
    for (const sp of [
      { x: -r * 0.68, y: -r * 0.06, sr: 3.1 },
      { x: r * 0.68, y: -r * 0.06, sr: 3.1 },
      { x: -r * 0.38, y: -r * 0.36, sr: 2.5 },
      { x: r * 0.38, y: -r * 0.36, sr: 2.5 },
      { x: 0, y: -r * 0.2, sr: 3.3 },
    ]) {
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, sp.sr, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  ctx.strokeStyle = ink;
  ctx.lineWidth = 3.2;
  traceWings();
  ctx.stroke();

  // Wide-Set Expressive Comic Ray Eyes & Cheeky Smile
  for (const dir of [-1, 1]) {
    const ex = dir * r * 0.4;
    ctx.fillStyle = '#fef08a';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.arc(ex, r * 0.48, 4.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = ink;
    ctx.beginPath();
    ctx.arc(ex, r * 0.55, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(ex - 1, r * 0.42, 1.1, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.strokeStyle = ink;
  ctx.lineWidth = 2.1;
  ctx.beginPath();
  ctx.arc(0, r * 0.72, 4.2, 0.15, Math.PI - 0.15);
  ctx.stroke();
  ctx.restore();
}

function drawAnglerDown(ctx: CanvasRenderingContext2D, e: Enemy, time: number): void {
  const ink = '#020617';
  const r = e.radius;
  const lureSwing = Math.sin(time * 6.5 + e.phase) * 7;

  ctx.save();
  // Bold Comic-Inked Spiny Tail & Pectoral Fins
  ctx.fillStyle = e.hitFlash > 0 ? '#ffffff' : '#6366f1';
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.moveTo(0, -r * 0.85);
  ctx.lineTo(-r * 0.62, -r * 1.52);
  ctx.lineTo(r * 0.62, -r * 1.52);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  for (const dir of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(dir * r * 0.94, -r * 0.05, r * 0.34, r * 0.2, dir * 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Round Bulbous Cel-Shaded Comic Angler Body
  ctx.fillStyle = e.hitFlash > 0 ? '#ffffff' : '#4f46e5';
  ctx.beginPath();
  ctx.ellipse(0, 0, r * 0.94, r * 1.0, 0, 0, Math.PI * 2);
  ctx.fill();

  if (e.hitFlash <= 0) {
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 0.94, r * 1.0, 0, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = '#1e1b4b';
    ctx.beginPath();
    ctx.ellipse(r * 0.32, -r * 0.25, r * 0.88, r * 0.96, 0, 0, Math.PI * 2);
    ctx.fill();
    // Glossy comic shine pill
    ctx.fillStyle = 'rgba(199, 210, 254, 0.55)';
    ctx.beginPath();
    ctx.ellipse(-r * 0.36, -r * 0.34, r * 0.26, r * 0.15, -0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  ctx.strokeStyle = ink;
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.ellipse(0, 0, r * 0.94, r * 1.0, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Huge Comic Gaping Mouth + Razor-Sharp Black-Outlined Fangs!
  ctx.fillStyle = '#0f172a';
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(0, r * 0.54, r * 0.5, 0.1, Math.PI - 0.1);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.lineWidth = 1.6;
  for (const tx of [-r * 0.3, -r * 0.1, r * 0.1, r * 0.3]) {
    ctx.beginPath();
    ctx.moveTo(tx - 3.2, r * 0.58);
    ctx.lineTo(tx, r * 0.94);
    ctx.lineTo(tx + 3.2, r * 0.58);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Intense Bulging Cartoon Eyes + Thick Manic Eyebrows
  for (const dir of [-1, 1]) {
    const ex = dir * r * 0.38;
    ctx.fillStyle = '#fef08a';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.3;
    ctx.beginPath();
    ctx.arc(ex, r * 0.2, 5.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = ink;
    ctx.beginPath();
    ctx.arc(ex, r * 0.26, 2.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(ex - 1.2, r * 0.12, 1.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = ink;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(ex - dir * 5, -r * 0.02);
    ctx.lineTo(ex + dir * 4.4, r * 0.08);
    ctx.stroke();
  }

  // Comic-Inked Bioluminescent Dangling Angler Lure Bulb!
  const bulbX = lureSwing;
  const bulbY = r * 1.5;
  ctx.beginPath();
  ctx.moveTo(0, -r * 0.25);
  ctx.quadraticCurveTo(lureSwing * 1.2, r * 0.85, bulbX, bulbY);
  ctx.strokeStyle = ink;
  ctx.lineWidth = 4.6;
  ctx.stroke();
  ctx.strokeStyle = '#c7d2fe';
  ctx.lineWidth = 2.2;
  ctx.stroke();

  const glow = ctx.createRadialGradient(bulbX, bulbY, 1, bulbX, bulbY, 16);
  glow.addColorStop(0, 'rgba(254, 240, 138, 0.95)');
  glow.addColorStop(0.5, 'rgba(250, 204, 21, 0.42)');
  glow.addColorStop(1, 'rgba(250, 204, 21, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(bulbX, bulbY, 16, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#fef08a';
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(bulbX, bulbY, 5.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawOctopusBoss(
  ctx: CanvasRenderingContext2D,
  boss: OctopusBoss,
  player: PlayerFish,
  time: number
): void {
  ctx.save();
  ctx.translate(boss.x, boss.y);

  if (boss.defeated) {
    const t = Math.max(0, 1 - boss.defeatTimer / 1.4);
    ctx.globalAlpha = t;
    ctx.translate((Math.random() - 0.5) * 14, (Math.random() - 0.5) * 14);
  }

  const r = boss.radius;
  const enraged = boss.enraged;
  if (boss.style === 'dolphin_warlord') {
    // CHAPTER 2 BOSS: Armored Crazy Dolphin Warlord!
    const wag = Math.sin(time * (enraged ? 9 : 5.5)) * 14;
    const pulse = Math.sin(time * 6) * 0.5 + 0.5;

    // Electric sonic aura ring
    const aura = ctx.createRadialGradient(0, 0, r * 0.35, 0, 0, r * 1.55);
    aura.addColorStop(0, enraged ? 'rgba(244, 63, 94, 0.35)' : 'rgba(34, 211, 238, 0.32)');
    aura.addColorStop(1, 'rgba(14, 165, 233, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.55, 0, Math.PI * 2);
    ctx.fill();

    // Tail fluke behind top
    ctx.fillStyle = boss.hitFlash > 0 ? '#e0f2fe' : '#1e3a8a';
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.65);
    ctx.lineTo(-42 + wag * 0.5, -r * 1.25);
    ctx.lineTo(0, -r * 0.98);
    ctx.lineTo(42 + wag * 0.5, -r * 1.25);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Swept armored pectoral fins
    for (const s of [-1, 1]) {
      ctx.fillStyle = boss.hitFlash > 0 ? '#f0f9ff' : '#0284c7';
      ctx.beginPath();
      ctx.moveTo(s * 34, -8);
      ctx.quadraticCurveTo(s * 88, -16 + wag * 0.4, s * 74, 24);
      ctx.quadraticCurveTo(s * 48, 22, s * 28, 14);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Cyan sonic blade trim
      ctx.strokeStyle = enraged ? '#fb7185' : '#22d3ee';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(s * 44, -6);
      ctx.lineTo(s * 76, 16);
      ctx.stroke();
      ctx.strokeStyle = '#020617';
      ctx.lineWidth = 3.5;
    }

    // Muscular Dolphin Warlord hull facing down toward player
    const bGrad = ctx.createRadialGradient(-14, -18, 10, 0, 0, r * 1.15);
    if (boss.hitFlash > 0) {
      bGrad.addColorStop(0, '#ffffff');
      bGrad.addColorStop(1, '#bae6fd');
    } else {
      bGrad.addColorStop(0, enraged ? '#38bdf8' : '#7dd3fc');
      bGrad.addColorStop(0.55, enraged ? '#1d4ed8' : '#0369a1');
      bGrad.addColorStop(1, '#0f172a');
    }
    ctx.fillStyle = bGrad;
    ctx.beginPath();
    ctx.moveTo(0, r * 1.05);
    ctx.bezierCurveTo(r * 0.55, r * 0.85, r * 0.82, 0, r * 0.58, -r * 0.65);
    ctx.quadraticCurveTo(0, -r * 0.95, -r * 0.58, -r * 0.65);
    ctx.bezierCurveTo(-r * 0.82, 0, -r * 0.55, r * 0.85, 0, r * 1.05);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Titanium chest armor plate + glowing core
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.roundRect(-36, -30, 72, 46, 14);
    ctx.fill();
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2.4;
    ctx.stroke();

    ctx.fillStyle = enraged ? '#f43f5e' : `rgba(34, 211, 238, ${0.7 + pulse * 0.3})`;
    ctx.beginPath();
    ctx.arc(0, -8, 12, 0, Math.PI * 2);
    ctx.fill();

    // Tactical Cyber Visor & Manic Glowing Eyes
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.roundRect(-34, 18, 68, 22, 8);
    ctx.fill();
    ctx.strokeStyle = enraged ? '#fb7185' : '#22d3ee';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    for (const ex of [-16, 16]) {
      ctx.fillStyle = enraged ? '#fde047' : '#67e8f9';
      ctx.beginPath();
      ctx.ellipse(ex, 29, 8.5, 5, ex > 0 ? -0.25 : 0.25, 0, Math.PI * 2);
      ctx.fill();
    }

    // Manic toothy grin on snout
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-20, 50);
    ctx.quadraticCurveTo(0, 68, 20, 50);
    ctx.quadraticCurveTo(0, 56, -20, 50);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Golden Conqueror Crown Crest on forehead
    ctx.fillStyle = '#facc15';
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-26, -34);
    ctx.lineTo(-32, -56);
    ctx.lineTo(-10, -44);
    ctx.lineTo(0, -64);
    ctx.lineTo(10, -44);
    ctx.lineTo(32, -56);
    ctx.lineTo(26, -34);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.restore();
    return;
  }

  const isPirate = boss.style === 'pirate_kraken';
  const isMagma = boss.style === 'magma_leviathan';
  const isSquid = boss.style === 'giant_squid';
  const isSeaLion = boss.style === 'sea_lion_king';
  const isCamo = boss.style === 'camo_octopus';

  // Shifting chameleon hue pulse for Stage 6 Camouflage Octopus (Hank-inspired!)
  const camoShift = isCamo ? Math.sin(time * 2.4) > 0 : false;

  const bodyPrimary =
    boss.hitFlash > 0
      ? '#ffe4e6'
      : isPirate
      ? enraged
        ? '#0f766e'
        : '#115e59'
      : isMagma
      ? enraged
        ? '#9a3412'
        : '#451a03'
      : isSquid
      ? enraged
        ? '#dc2626'
        : '#b91c1c'
      : isSeaLion
      ? enraged
        ? '#92400e'
        : '#78350f'
      : isCamo
      ? camoShift
        ? '#ea580c'
        : '#0d9488'
      : enraged
      ? '#be123c'
      : '#9d174d';

  const bodySecondary = isPirate
    ? '#064e3b'
    : isMagma
    ? '#290f04'
    : isSquid
    ? '#7f1d1d'
    : isSeaLion
    ? '#451a03'
    : isCamo
    ? camoShift
      ? '#9a3412'
      : '#115e59'
    : '#831843';

  const bodyHighlight =
    boss.hitFlash > 0
      ? '#ffffff'
      : isPirate
      ? enraged
        ? '#5eead4'
        : '#2dd4bf'
      : isMagma
      ? enraged
        ? '#fde047'
        : '#f97316'
      : isSquid
      ? enraged
        ? '#fda4af'
        : '#fb7185'
      : isSeaLion
      ? enraged
        ? '#fbbf24'
        : '#d97706'
      : isCamo
      ? camoShift
        ? '#fdba74'
        : '#5eead4'
      : enraged
      ? '#fb7185'
      : '#ec4899';

  const spotColor = isPirate
    ? '#5eead4'
    : isMagma
    ? '#fde047'
    : isSquid
    ? '#fde047'
    : isSeaLion
    ? '#fef08a'
    : isCamo
    ? '#67e8f9'
    : enraged
    ? '#fbbf24'
    : '#38bdf8';

  const aura = ctx.createRadialGradient(0, 0, r * 0.4, 0, 0, r * 2.15);
  aura.addColorStop(
    0,
    isPirate || isCamo
      ? 'rgba(45, 212, 191, 0.34)'
      : isMagma || isSquid
      ? 'rgba(249, 115, 22, 0.42)'
      : isSeaLion
      ? 'rgba(251, 191, 36, 0.36)'
      : enraged
      ? 'rgba(244, 63, 94, 0.35)'
      : 'rgba(168, 85, 247, 0.28)'
  );
  aura.addColorStop(1, 'rgba(15, 23, 42, 0)');
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(0, 0, r * 2.15, 0, Math.PI * 2);
  ctx.fill();

  const tentacleOffsets = isCamo
    ? [-1.18, -0.82, -0.46, 0, 0.46, 0.82, 1.18]
    : [-1.18, -0.84, -0.5, -0.17, 0.17, 0.5, 0.84, 1.18];
  for (let i = 0; i < tentacleOffsets.length; i++) {
    const baseAngle = Math.PI / 2 + tentacleOffsets[i];
    const length = r * (isSquid ? 1.95 : isSeaLion ? 1.25 : 1.72 + (i % 2) * 0.26);
    const waveSpeed = enraged ? 4.6 : 3.1;
    const swipeBoost =
      boss.tentacleSwipeTimer > 0 ? Math.sin(boss.tentacleSwipeTimer * 10) * 24 : 0;

    ctx.save();
    ctx.lineCap = 'round';

    const pts: { x: number; y: number }[] = [];
    const segments = 10;
    for (let s = 0; s <= segments; s++) {
      const f = s / segments;
      const dist = r * 0.48 + f * length;
      const lateral =
        Math.sin(time * waveSpeed + i * 1.15 - f * 3.4) * (13 + f * 22) +
        swipeBoost * f;
      const px = Math.cos(baseAngle) * dist - Math.sin(baseAngle) * lateral;
      const py = Math.sin(baseAngle) * dist + Math.cos(baseAngle) * lateral;
      pts.push({ x: px, y: py });
    }

    for (let s = 0; s < segments; s++) {
      const f = s / segments;
      ctx.strokeStyle = i % 2 === 0 ? bodyPrimary : bodySecondary;
      if (boss.hitFlash > 0) ctx.strokeStyle = '#ffe4e6';
      ctx.lineWidth = (1 - f * 0.74) * (isSeaLion ? 18 : 22);
      ctx.beginPath();
      ctx.moveTo(pts[s].x, pts[s].y);
      ctx.lineTo(pts[s + 1].x, pts[s + 1].y);
      ctx.stroke();
    }

    if (boss.hitFlash <= 0 && !isSeaLion) {
      ctx.fillStyle =
        isPirate || isCamo ? '#99f6e4' : isMagma || isSquid ? '#fdba74' : '#fbcfe8';
      for (let s = 2; s < segments; s += 2) {
        const f = s / segments;
        ctx.beginPath();
        ctx.arc(pts[s].x, pts[s].y + 4, (1 - f * 0.65) * 4.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.restore();
  }

  const mantleGrad = ctx.createRadialGradient(-r * 0.2, -r * 0.45, 12, 0, -24, r * 1.35);
  mantleGrad.addColorStop(0, bodyHighlight);
  mantleGrad.addColorStop(0.55, bodyPrimary);
  mantleGrad.addColorStop(
    1,
    isPirate
      ? '#042f2e'
      : isMagma
      ? '#1c0a00'
      : isSquid
      ? '#450a0a'
      : isSeaLion
      ? '#451a03'
      : isCamo
      ? '#134e4a'
      : '#4c0519'
  );

  ctx.fillStyle = mantleGrad;
  ctx.beginPath();
  ctx.ellipse(0, -24, r * 0.96, r * 1.12, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = bodyPrimary;
  ctx.beginPath();
  ctx.ellipse(0, r * 0.3, r * 0.76, r * 0.62, 0, 0, Math.PI * 2);
  ctx.fill();

  if (boss.hitFlash <= 0) {
    const spotPulse = 0.65 + Math.sin(time * 4.5) * 0.35;
    ctx.fillStyle = spotColor;
    ctx.globalAlpha = 0.78 * spotPulse;
    const spots = [
      { x: -38, y: -44, sr: 11 },
      { x: 0, y: -74, sr: 14 },
      { x: 38, y: -46, sr: 12 },
      { x: -50, y: -12, sr: 8 },
      { x: 48, y: -12, sr: 9 },
    ];
    for (const sp of spots) {
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, sp.sr, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  // Boss-specific Iconic Headgear / Features
  if (isPirate) {
    ctx.save();
    ctx.translate(0, -r * 1.05);
    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(-76, 18);
    ctx.quadraticCurveTo(0, -48, 76, 18);
    ctx.quadraticCurveTo(0, 32, -76, 18);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.arc(0, -4, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(-4, -5, 2.5, 0, Math.PI * 2);
    ctx.arc(4, -5, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  } else if (isMagma) {
    ctx.save();
    ctx.translate(0, -r * 0.92);
    const hornGrad = ctx.createLinearGradient(0, -50, 0, 20);
    hornGrad.addColorStop(0, '#fef08a');
    hornGrad.addColorStop(0.5, '#f97316');
    hornGrad.addColorStop(1, '#7c2d12');
    ctx.fillStyle = hornGrad;
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-58, 18);
    ctx.lineTo(-76, -34);
    ctx.lineTo(-28, -4);
    ctx.lineTo(0, -52);
    ctx.lineTo(28, -4);
    ctx.lineTo(76, -34);
    ctx.lineTo(58, 18);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  } else if (isSquid) {
    // Stage 4: Giant Shipwreck Squid — Pointed Arrow-Head Squid Mantle Fins!
    ctx.save();
    ctx.translate(0, -r * 1.02);
    ctx.fillStyle = '#dc2626';
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, -58);
    ctx.lineTo(-74, 24);
    ctx.lineTo(0, 4);
    ctx.lineTo(74, 24);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  } else if (isSeaLion) {
    // Stage 5: Sea Lion Baron — Golden Buoy Crown + Big Mustache Whiskers!
    ctx.save();
    ctx.translate(0, -r * 1.0);
    ctx.fillStyle = '#fbbf24';
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-48, 16);
    ctx.lineTo(-56, -24);
    ctx.lineTo(-20, -4);
    ctx.lineTo(0, -34);
    ctx.lineTo(20, -4);
    ctx.lineTo(56, -24);
    ctx.lineTo(48, 16);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Snout & sweeping whiskers
    ctx.fillStyle = '#fde68a';
    ctx.beginPath();
    ctx.ellipse(0, r * 0.62, 28, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.ellipse(0, r * 0.54, 10, 6.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fef9c3';
    ctx.lineWidth = 2.6;
    for (const dir of [-1, 1]) {
      for (const wy of [-4, 2, 8]) {
        ctx.beginPath();
        ctx.moveTo(dir * 18, r * 0.6 + wy * 0.5);
        ctx.lineTo(dir * 54, r * 0.56 + wy * 1.8);
        ctx.stroke();
      }
    }
  } else if (isCamo) {
    // Stage 6: Camouflage Octopus — Marine Institute Quarantine Tag Cap!
    ctx.save();
    ctx.translate(0, -r * 1.02);
    ctx.fillStyle = '#0ea5e9';
    ctx.strokeStyle = '#e0f2fe';
    ctx.lineWidth = 3;
    roundedRectPath(ctx, -44, -22, 88, 34, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.arc(0, -5, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  const lookAngle = Math.atan2(player.y - boss.y, player.x - boss.x);
  const eyeOffsets = [
    { x: -26, y: r * 0.36 },
    { x: 26, y: r * 0.36 },
  ];

  for (let i = 0; i < eyeOffsets.length; i++) {
    const eo = eyeOffsets[i];
    if (isPirate && i === 0) {
      // Pirate Captain Eyepatch over left eye!
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-64, eo.y - 26);
      ctx.lineTo(34, eo.y + 18);
      ctx.stroke();
      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(eo.x, eo.y, 17, 14, -0.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      continue;
    }

    ctx.fillStyle = isPirate ? '#042f2e' : isMagma ? '#450a0a' : '#3b0723';
    ctx.beginPath();
    ctx.ellipse(eo.x, eo.y, 16, 13.5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = isMagma ? '#fef08a' : isPirate ? '#5eead4' : enraged ? '#fde047' : '#fbbf24';
    ctx.beginPath();
    ctx.ellipse(eo.x, eo.y, 13, 10.5, 0, 0, Math.PI * 2);
    ctx.fill();

    const px = eo.x + Math.cos(lookAngle) * 3.2;
    const py = eo.y + Math.sin(lookAngle) * 3.2;
    ctx.fillStyle = isMagma ? '#dc2626' : '#0f172a';
    roundedRectPath(ctx, px - 6, py - 2.6, 12, 5.2, 2.5);
    ctx.fill();

    ctx.strokeStyle = isPirate ? '#042f2e' : isMagma ? '#450a0a' : '#3b0723';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    if (i === 0) {
      ctx.moveTo(eo.x - 16, eo.y - 12);
      ctx.lineTo(eo.x + 12, eo.y - 5);
    } else {
      ctx.moveTo(eo.x + 16, eo.y - 12);
      ctx.lineTo(eo.x - 12, eo.y - 5);
    }
    ctx.stroke();
  }

  ctx.restore();
}

function drawXpPearl(ctx: CanvasRenderingContext2D, pearl: XpPearl, time: number): void {
  const pulse = 1 + Math.sin(time * 8 + pearl.id) * 0.14;
  const r = (pearl.value >= 18 ? 7.2 : 5.2) * pulse;

  ctx.save();
  ctx.translate(pearl.x, pearl.y);

  const glow = ctx.createRadialGradient(0, 0, 1, 0, 0, r * 2.5);
  glow.addColorStop(0, 'rgba(254, 240, 138, 0.92)');
  glow.addColorStop(0.5, 'rgba(45, 212, 191, 0.48)');
  glow.addColorStop(1, 'rgba(45, 212, 191, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, 0, r * 2.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#fef9c3';
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(-r * 0.3, -r * 0.3, r * 0.35, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawParticles(ctx: CanvasRenderingContext2D, particles: Particle[]): void {
  ctx.save();
  for (const p of particles) {
    const t = Math.max(0, p.life / p.maxLife);
    ctx.globalAlpha = t * p.alpha;

    if (p.kind === 'blood_drop') {
      // Glossy 3D Pixar liquid crimson droplet with dark rim & bright specular dot
      const r = Math.max(1.2, p.size * (0.45 + t * 0.65));
      const dropGrad = ctx.createRadialGradient(p.x - r * 0.3, p.y - r * 0.3, r * 0.1, p.x, p.y, r);
      dropGrad.addColorStop(0, '#f87171');
      dropGrad.addColorStop(0.45, p.color);
      dropGrad.addColorStop(1, '#5c0615');
      ctx.fillStyle = dropGrad;
      ctx.beginPath();
      ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
      ctx.fill();

      if (r >= 2.2) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
        ctx.beginPath();
        ctx.arc(p.x - r * 0.32, p.y - r * 0.32, r * 0.28, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (p.kind === 'blood_streak') {
      // Tapered organic fluid arterial blood spray jet
      const ang = Math.atan2(p.vy, p.vx);
      const len = p.size * (3.1 + t * 2.8);
      const tx = p.x - Math.cos(ang) * len;
      const ty = p.y - Math.sin(ang) * len;
      const sGrad = ctx.createLinearGradient(p.x, p.y, tx, ty);
      sGrad.addColorStop(0, p.color);
      sGrad.addColorStop(0.55, '#991b1b');
      sGrad.addColorStop(1, 'rgba(127, 29, 29, 0)');
      ctx.strokeStyle = sGrad;
      ctx.lineWidth = Math.max(1.8, p.size * 0.85 * t);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(tx, ty);
      ctx.stroke();

      // Glossy wet leading droplet bead
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(p.x, p.y, Math.max(1.3, p.size * 0.48 * t), 0, Math.PI * 2);
      ctx.fill();
    } else if (p.kind === 'ring') {
      const expand = 1 + (1 - t) * 2.6;
      ctx.strokeStyle = p.color;
      ctx.lineWidth = Math.max(1.2, 3.4 * t);
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * expand, 0, Math.PI * 2);
      ctx.stroke();
    } else if (p.kind === 'bubble') {
      const r = p.size;
      const bGrad = ctx.createRadialGradient(p.x - r * 0.3, p.y - r * 0.3, r * 0.1, p.x, p.y, r);
      bGrad.addColorStop(0, 'rgba(255, 255, 255, 0.55)');
      bGrad.addColorStop(0.55, 'rgba(186, 230, 253, 0.16)');
      bGrad.addColorStop(1, 'rgba(125, 211, 252, 0.38)');
      ctx.fillStyle = bGrad;
      ctx.strokeStyle = p.color;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (p.kind === 'heal') {
      ctx.strokeStyle = p.color;
      ctx.lineWidth = 2.6;
      ctx.lineCap = 'round';
      const s = p.size * (0.7 + t * 0.5);
      ctx.beginPath();
      ctx.moveTo(p.x - s, p.y);
      ctx.lineTo(p.x + s, p.y);
      ctx.moveTo(p.x, p.y - s);
      ctx.lineTo(p.x, p.y + s);
      ctx.stroke();
    } else if (p.kind === 'streak') {
      const ang = Math.atan2(p.vy, p.vx);
      const len = p.size * (2.6 + t * 2.2);
      ctx.strokeStyle = p.color;
      ctx.lineWidth = Math.max(1.5, p.size * 0.65 * t);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x - Math.cos(ang) * len, p.y - Math.sin(ang) * len);
      ctx.stroke();
    } else if (p.kind === 'star') {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation ?? 0);
      const s = p.size * (0.45 + t * 0.85);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.moveTo(0, -s * 1.4);
      ctx.lineTo(s * 0.38, -s * 0.38);
      ctx.lineTo(s * 1.4, 0);
      ctx.lineTo(s * 0.38, s * 0.38);
      ctx.lineTo(0, s * 1.4);
      ctx.lineTo(-s * 0.38, s * 0.38);
      ctx.lineTo(-s * 1.4, 0);
      ctx.lineTo(-s * 0.38, -s * 0.38);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    } else if (p.kind === 'heart') {
      ctx.save();
      ctx.translate(p.x, p.y);
      const s = p.size * (0.6 + t * 0.55);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.moveTo(0, s * 0.65);
      ctx.bezierCurveTo(-s * 1.15, -s * 0.1, -s * 0.7, -s * 1.15, 0, -s * 0.45);
      ctx.bezierCurveTo(s * 0.7, -s * 1.15, s * 1.15, -s * 0.1, 0, s * 0.65);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    } else if (p.kind === 'coral') {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation ?? 0);
      const s = p.size * (0.5 + t * 0.6);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.moveTo(-s, -s * 0.6);
      ctx.lineTo(s, -s * 0.3);
      ctx.lineTo(s * 0.4, s);
      ctx.lineTo(-s * 0.7, s * 0.5);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    } else {
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * (0.4 + t * 0.65), 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawFloatingTexts(
  ctx: CanvasRenderingContext2D,
  texts: FloatingText[]
): void {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  for (const ft of texts) {
    const t = Math.max(0, ft.life / ft.maxLife);
    const alpha = Math.min(1, t * 1.6);
    const popScale = t > 0.8 ? 1 + (1 - t) * 1.25 : 1;
    const isHeroCallout =
      ft.scale >= 1.12 || ft.text.includes('!') || ft.text.includes('×');

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(ft.x, ft.y);
    ctx.scale(popScale, popScale);

    if (isHeroCallout) {
      // Luminous Pixar 2026 soft radial aura behind milestone callouts
      const rx = Math.max(36, ft.text.length * 6.2) * ft.scale * 0.82;
      const ry = 20 * ft.scale;
      const glow = ctx.createRadialGradient(0, 0, 4, 0, 0, rx * 1.25);
      glow.addColorStop(0, 'rgba(253, 224, 71, 0.42)');
      glow.addColorStop(0.6, 'rgba(56, 189, 248, 0.16)');
      glow.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.ellipse(0, 0, rx * 1.2, ry * 1.2, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    const fontSize = Math.round((isHeroCallout ? 19 : 16) * ft.scale);
    ctx.font = `700 ${fontSize}px "Fredoka", "Plus Jakarta Sans", sans-serif`;
    ctx.shadowColor = 'rgba(2, 16, 36, 0.65)';
    ctx.shadowBlur = 8;
    ctx.shadowOffsetY = 2;
    ctx.strokeStyle = 'rgba(4, 20, 42, 0.88)';
    ctx.lineWidth = isHeroCallout ? 4.2 : 3.4;
    ctx.strokeText(ft.text, 0, 0);
    ctx.fillStyle = isHeroCallout ? '#fef08a' : ft.color;
    ctx.fillText(ft.text, 0, 0);
    ctx.restore();
  }
  ctx.restore();
}

function drawCrosshair(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  time: number
): void {
  ctx.save();
  ctx.translate(x, y);
  const pulse = 1 + Math.sin(time * 6) * 0.08;
  ctx.scale(pulse, pulse);

  ctx.strokeStyle = 'rgba(165, 243, 252, 0.88)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, 12, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(0, 0, 2.5, 0, Math.PI * 2);
  ctx.fill();

  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2 + time * 0.6;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * 15, Math.sin(a) * 15);
    ctx.lineTo(Math.cos(a) * 20, Math.sin(a) * 20);
    ctx.stroke();
  }

  ctx.restore();
}

// ============================================================================
// HIGH-SPEED ARCADE CHASE RENDERERS (STAGES 7, 8, 9)
// ============================================================================

function drawChaseSpeedLines(
  ctx: CanvasRenderingContext2D,
  metrics: ArenaMetrics,
  chase: ChaseState,
  stage: StageNumber,
  time: number
): void {
  const { corridorLeft, corridorRight, height } = metrics;
  const boostFactor = chase.boostTimer > 0 || chase.turboActive ? 1.75 : 1;
  const lineCount = chase.boostTimer > 0 || chase.turboActive ? 20 : 11;
  const color = chase.turboActive
    ? 'rgba(253, 224, 71, 0.44)'
    : stage === 10
    ? 'rgba(56, 189, 248, 0.36)'
    : stage === 9
    ? 'rgba(253, 186, 116, 0.28)'
    : stage === 8
    ? 'rgba(94, 234, 212, 0.24)'
    : 'rgba(224, 242, 254, 0.3)';

  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineCap = 'round';
  for (let i = 0; i < lineCount; i++) {
    const isLeft = i % 2 === 0;
    const inset = 14 + ((i * 29) % 72);
    const x = isLeft ? corridorLeft + inset : corridorRight - inset;
    const speedMult = 1.4 + (i % 4) * 0.28;
    const y =
      ((chase.scrollOffset * speedMult + i * 137) % (height + 160)) - 80;
    const len = (42 + (i % 3) * 26) * boostFactor;
    ctx.lineWidth = (1.6 + (i % 2) * 1.1) * (boostFactor > 1 ? 1.3 : 1);
    ctx.beginPath();
    ctx.moveTo(x, y - len * 0.5);
    ctx.lineTo(x + Math.sin(time * 2 + i) * 1.5, y + len * 0.5);
    ctx.stroke();
  }
  ctx.restore();
}

function drawChaseObstacle(
  ctx: CanvasRenderingContext2D,
  obs: ChaseObstacle,
  metrics: ArenaMetrics,
  stage: StageNumber,
  time: number
): void {
  const { corridorLeft, corridorRight } = metrics;
  ctx.save();

  if (obs.kind === 'coral_gate') {
    const gapX = obs.gapX ?? metrics.width / 2;
    const gapW = obs.gapWidth ?? 160;
    const leftEnd = Math.max(corridorLeft, gapX - gapW / 2);
    const rightStart = Math.min(corridorRight, gapX + gapW / 2);
    const barH = obs.height;
    const topY = obs.y - barH / 2;

    const fillMain =
      stage === 9 ? '#451218' : stage === 8 ? '#134e4a' : '#0f3d58';
    const fillTrim =
      stage === 9 ? '#f97316' : stage === 8 ? '#2dd4bf' : '#38bdf8';
    const dangerStripe =
      stage === 9 ? '#fde047' : stage === 8 ? '#fb7185' : '#fb7185';

    // Left wall barrier
    if (leftEnd > corridorLeft + 6) {
      const w = leftEnd - corridorLeft;
      ctx.fillStyle = fillMain;
      ctx.strokeStyle = '#020617';
      ctx.lineWidth = 3;
      roundedRectPath(ctx, corridorLeft - 4, topY, w + 4, barH, 10);
      ctx.fill();
      ctx.stroke();

      // Comic highlight + coral spikes
      ctx.fillStyle = fillTrim;
      roundedRectPath(ctx, corridorLeft, topY + 3, Math.max(4, w - 6), 6, 3);
      ctx.fill();

      // Glowing end bumper next to safe gap
      ctx.fillStyle = dangerStripe;
      roundedRectPath(ctx, leftEnd - 12, topY + 4, 9, barH - 8, 4);
      ctx.fill();
    }

    // Right wall barrier
    if (rightStart < corridorRight - 6) {
      const w = corridorRight - rightStart;
      ctx.fillStyle = fillMain;
      ctx.strokeStyle = '#020617';
      ctx.lineWidth = 3;
      roundedRectPath(ctx, rightStart, topY, w + 4, barH, 10);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = fillTrim;
      roundedRectPath(ctx, rightStart + 6, topY + 3, Math.max(4, w - 6), 6, 3);
      ctx.fill();

      ctx.fillStyle = dangerStripe;
      roundedRectPath(ctx, rightStart + 3, topY + 4, 9, barH - 8, 4);
      ctx.fill();
    }

    // Subtle safe-gap pass-through arrows
    const arrowAlpha = 0.35 + Math.sin(time * 8 + obs.id) * 0.2;
    ctx.strokeStyle = `rgba(110, 231, 183, ${arrowAlpha})`;
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(gapX - 14, obs.y + 6);
    ctx.lineTo(gapX, obs.y - 7);
    ctx.lineTo(gapX + 14, obs.y + 6);
    ctx.stroke();
  } else if (obs.kind === 'sea_mine') {
    ctx.translate(obs.x, obs.y);
    const r = obs.radius;
    const blink = Math.sin(time * 9 + obs.phase) > 0;

    // Outer warning halo (dodge cleanly for Close Call turbo bonus!)
    const halo = ctx.createRadialGradient(0, 0, r * 0.7, 0, 0, r * 1.65);
    halo.addColorStop(
      0,
      blink ? 'rgba(244, 63, 94, 0.36)' : 'rgba(251, 146, 60, 0.22)'
    );
    halo.addColorStop(1, 'rgba(244, 63, 94, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.65, 0, Math.PI * 2);
    ctx.fill();

    // Iron spikes around perimeter
    ctx.save();
    ctx.rotate(time * 0.8 + obs.phase);
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      ctx.save();
      ctx.rotate(a);
      ctx.fillStyle = '#334155';
      ctx.strokeStyle = '#020617';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(r - 4, -5);
      ctx.lineTo(r + 11, 0);
      ctx.lineTo(r - 4, 5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();

    // Main spherical iron hull
    const hullGrad = ctx.createRadialGradient(-r * 0.3, -r * 0.3, 3, 0, 0, r);
    hullGrad.addColorStop(0, '#475569');
    hullGrad.addColorStop(0.55, '#1e293b');
    hullGrad.addColorStop(1, '#0f172a');
    ctx.fillStyle = hullGrad;
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Blinking armed core beacon
    ctx.fillStyle = blink ? '#fb7185' : '#991b1b';
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.36, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff1f2';
    ctx.beginPath();
    ctx.arc(-r * 0.12, -r * 0.12, r * 0.14, 0, Math.PI * 2);
    ctx.fill();
  } else if (obs.kind === 'sweeping_beam') {
    const hw = obs.width / 2;
    const hh = obs.height / 2;
    ctx.translate(obs.x, obs.y);

    // Outer hazard energy glow
    ctx.shadowColor = stage === 9 ? '#fb923c' : '#f43f5e';
    ctx.shadowBlur = 14;
    ctx.fillStyle = stage === 9 ? '#ea580c' : '#e11d48';
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 3;
    roundedRectPath(ctx, -hw, -hh, obs.width, obs.height, hh);
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Bright warning chevrons / electric core stripe
    ctx.fillStyle = '#fef08a';
    roundedRectPath(ctx, -hw + 12, -hh * 0.32, obs.width - 24, hh * 0.64, 4);
    ctx.fill();

    // Metallic anchor pods on both ends
    for (const ex of [-hw + 6, hw - 6]) {
      ctx.fillStyle = '#1e293b';
      ctx.strokeStyle = '#020617';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(ex, 0, hh + 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(ex, 0, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (obs.kind === 'geyser_jet') {
    const isLeft = obs.side !== 'right';
    const jetLen = obs.width;
    const jetH = obs.height;
    const startX = isLeft ? corridorLeft : corridorRight - jetLen;
    const topY = obs.y - jetH / 2;

    if (obs.warnTimer > 0) {
      // Flashing telegraph danger zone before jet erupts!
      const pulse = 0.45 + Math.sin(time * 24) * 0.35;
      ctx.fillStyle =
        stage === 9
          ? `rgba(251, 146, 60, ${0.24 * pulse})`
          : `rgba(56, 189, 248, ${0.24 * pulse})`;
      ctx.fillRect(startX, topY, jetLen, jetH);

      ctx.strokeStyle =
        stage === 9
          ? `rgba(253, 224, 71, ${0.85 * pulse})`
          : `rgba(251, 191, 36, ${0.85 * pulse})`;
      ctx.lineWidth = 2.5;
      ctx.setLineDash([10, 8]);
      ctx.strokeRect(startX, topY, jetLen, jetH);
      ctx.setLineDash([]);

      // Comic "!" Warning badge at nozzle
      const badgeX = isLeft ? corridorLeft + 26 : corridorRight - 26;
      ctx.fillStyle = '#fde047';
      ctx.strokeStyle = '#020617';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(badgeX, obs.y, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#020617';
      ctx.font = '900 17px "Outfit", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('!', badgeX, obs.y + 1);
    } else {
      // Active roaring hydro-geyser or molten lava blast!
      const jetGrad = ctx.createLinearGradient(0, topY, 0, topY + jetH);
      if (stage === 9) {
        jetGrad.addColorStop(0, 'rgba(234, 88, 12, 0.25)');
        jetGrad.addColorStop(0.25, '#f97316');
        jetGrad.addColorStop(0.5, '#fef08a');
        jetGrad.addColorStop(0.75, '#f97316');
        jetGrad.addColorStop(1, 'rgba(234, 88, 12, 0.25)');
      } else {
        jetGrad.addColorStop(0, 'rgba(56, 189, 248, 0.25)');
        jetGrad.addColorStop(0.25, '#22d3ee');
        jetGrad.addColorStop(0.5, '#f0f9ff');
        jetGrad.addColorStop(0.75, '#22d3ee');
        jetGrad.addColorStop(1, 'rgba(56, 189, 248, 0.25)');
      }
      ctx.fillStyle = jetGrad;
      roundedRectPath(ctx, startX, topY, jetLen, jetH, jetH * 0.45);
      ctx.fill();

      // Animated high-pressure foam streaks inside jet
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
      ctx.lineWidth = 2.2;
      for (let i = 0; i < 4; i++) {
        const sy = topY + jetH * (0.22 + i * 0.19);
        const shift = ((time * 520 + i * 70) % jetLen);
        const lx = isLeft ? startX + shift : startX + jetLen - shift;
        ctx.beginPath();
        ctx.moveTo(lx, sy);
        ctx.lineTo(lx + (isLeft ? 34 : -34), sy);
        ctx.stroke();
      }
    }
  } else if (obs.kind === 'whirlpool_hazard') {
    ctx.translate(obs.x, obs.y);
    const r = obs.radius;

    // Pull warning outer ring
    ctx.strokeStyle = 'rgba(192, 132, 252, 0.36)';
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Swirling abyssal vortex arms
    ctx.rotate(time * 5.2 + obs.phase);
    const vortexGrad = ctx.createRadialGradient(0, 0, 4, 0, 0, r);
    vortexGrad.addColorStop(0, '#020617');
    vortexGrad.addColorStop(0.55, 'rgba(88, 28, 135, 0.85)');
    vortexGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = vortexGrad;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#c084fc';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    for (let arm = 0; arm < 4; arm++) {
      ctx.save();
      ctx.rotate((arm * Math.PI) / 2);
      ctx.beginPath();
      ctx.arc(r * 0.26, 0, r * 0.56, 0, Math.PI * 1.15);
      ctx.stroke();
      ctx.restore();
    }
  } else if (obs.kind === 'boulder') {
    ctx.translate(obs.x, obs.y);
    const r = obs.radius;

    // Fiery / bubble wake trailing upward behind falling boulder
    ctx.fillStyle =
      stage === 9 ? 'rgba(251, 146, 60, 0.36)' : 'rgba(148, 163, 184, 0.25)';
    ctx.beginPath();
    ctx.moveTo(-r * 0.72, -r * 0.2);
    ctx.lineTo(0, -r * 2.15);
    ctx.lineTo(r * 0.72, -r * 0.2);
    ctx.closePath();
    ctx.fill();

    ctx.rotate(time * 3.1 + obs.phase);
    ctx.fillStyle = stage === 9 ? '#57201c' : '#334155';
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 3;
    ctx.beginPath();
    const verts = 7;
    for (let i = 0; i < verts; i++) {
      const a = (i / verts) * Math.PI * 2;
      const rad = r * (0.86 + ((i * 37) % 10) * 0.025);
      const px = Math.cos(a) * rad;
      const py = Math.sin(a) * rad;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Glowing crack / highlight
    ctx.strokeStyle = stage === 9 ? '#fb923c' : '#94a3b8';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-r * 0.45, -r * 0.2);
    ctx.lineTo(0, r * 0.1);
    ctx.lineTo(r * 0.42, -r * 0.35);
    ctx.stroke();
  }

  ctx.restore();
}

function drawChasePickup(
  ctx: CanvasRenderingContext2D,
  pickup: ChasePickup,
  time: number
): void {
  ctx.save();
  ctx.translate(pickup.x, pickup.y);
  const pulse = 1 + Math.sin(time * 7 + pickup.phase) * 0.1;
  ctx.scale(pulse, pulse);

  if (pickup.kind === 'turbo_ring') {
    const r = pickup.radius;
    const glow = ctx.createRadialGradient(0, 0, r * 0.3, 0, 0, r * 1.6);
    glow.addColorStop(0, 'rgba(254, 240, 138, 0.48)');
    glow.addColorStop(1, 'rgba(250, 204, 21, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.6, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 8.5;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();

    // Double upward turbo chevrons inside ring
    ctx.strokeStyle = '#fef9c3';
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    for (const dy of [-4, 5]) {
      ctx.beginPath();
      ctx.moveTo(-8, dy + 4);
      ctx.lineTo(0, dy - 4);
      ctx.lineTo(8, dy + 4);
      ctx.stroke();
    }
  } else {
    // Bubble Shield pickup
    const r = pickup.radius;
    const glow = ctx.createRadialGradient(0, 0, 4, 0, 0, r * 1.5);
    glow.addColorStop(0, 'rgba(103, 232, 249, 0.55)');
    glow.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(34, 211, 238, 0.28)';
    ctx.strokeStyle = '#67e8f9';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Shield emblem inside bubble
    ctx.fillStyle = '#e0f2fe';
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -10);
    ctx.lineTo(9, -6);
    ctx.lineTo(8, 3);
    ctx.quadraticCurveTo(0, 11, 0, 12);
    ctx.quadraticCurveTo(0, 11, -8, 3);
    ctx.lineTo(-9, -6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore();
}

function drawChaseKidnapper(
  ctx: CanvasRenderingContext2D,
  chase: ChaseState,
  player: PlayerFish,
  time: number
): void {
  // Lightweight synthetic boss object for reusing the rich comic boss art!
  const syntheticBoss: OctopusBoss = {
    active: true,
    style: chase.kidnapperStyle,
    captiveKind: 'wife',
    x: chase.kidnapperX,
    y: chase.kidnapperY,
    targetX: chase.kidnapperX,
    targetY: chase.kidnapperY,
    radius: 42,
    hp: 100,
    maxHp: 100,
    hitFlash: chase.caught ? 0.25 : 0,
    phase: time * 4,
    inkCooldown: 99,
    summonThresholdIndex: 0,
    tentacleSwipeTimer: 0,
    enraged: chase.sector === 3,
    defeated: chase.caught,
    defeatTimer: chase.caught ? Math.min(1.4, chase.caughtTimer) : 0,
  };

  drawOctopusBoss(ctx, syntheticBoss, player, time);

  // Kidnapped Fish Wife tethered in a shimmering bubble right beside the fleeing villain
  const wx = chase.kidnapperX + 54;
  const wy = chase.kidnapperY + 12 + Math.sin(time * 5.2) * 8;
  if (!chase.caught) {
    ctx.save();
    ctx.strokeStyle = 'rgba(244, 114, 182, 0.72)';
    ctx.lineWidth = 2.4;
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    ctx.moveTo(chase.kidnapperX + 26, chase.kidnapperY + 6);
    ctx.lineTo(wx - 20, wy);
    ctx.stroke();
    ctx.restore();
    drawFishPrincess(ctx, wx, wy, time, true, true, 'wife');
  } else {
    const t = Math.min(1, chase.caughtTimer / 0.9);
    const fx = wx + (player.x + 42 - wx) * t;
    const fy = wy + (player.y - wy) * t;
    drawFishPrincess(ctx, fx, fy, time, false, false, 'wife');
  }
}

function drawChaseTurboAura(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angle: number,
  time: number
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  const flicker = 1 + Math.sin(time * 42) * 0.16;

  // Blazing comic turbo exhaust flame jet behind tail
  ctx.fillStyle = '#f97316';
  ctx.strokeStyle = '#020617';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-26, -12);
  ctx.lineTo(-56 * flicker, -5);
  ctx.lineTo(-44 * flicker, 0);
  ctx.lineTo(-64 * flicker, 0);
  ctx.lineTo(-44 * flicker, 0);
  ctx.lineTo(-56 * flicker, 5);
  ctx.lineTo(-26, 12);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Inner bright yellow-white plasma core
  ctx.fillStyle = '#fef08a';
  ctx.beginPath();
  ctx.moveTo(-26, -7);
  ctx.lineTo(-49 * flicker, 0);
  ctx.lineTo(-26, 7);
  ctx.closePath();
  ctx.fill();

  // Crisp comic slipstream speed arcs hugging the fish
  ctx.strokeStyle = '#fde047';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(6, 0, 29, -Math.PI * 0.38, -Math.PI * 0.12);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(6, 0, 29, Math.PI * 0.12, Math.PI * 0.38);
  ctx.stroke();

  ctx.restore();
}

function drawChaseBubbleShield(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  time: number
): void {
  ctx.save();
  ctx.translate(x, y);
  const r = 34 + Math.sin(time * 5.5) * 2;
  ctx.fillStyle = 'rgba(56, 189, 248, 0.16)';
  ctx.strokeStyle = 'rgba(103, 232, 249, 0.88)';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Glossy specular highlight
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.78)';
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(0, 0, r - 5, -Math.PI * 0.78, -Math.PI * 0.45);
  ctx.stroke();
  ctx.restore();
}

function drawChaseTurboBar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  turboRatio: number,
  turboActive: boolean
): void {
  ctx.save();
  const w = 40;
  const h = 6;
  ctx.fillStyle = '#020617';
  roundedRectPath(ctx, x - w / 2 - 1.5, y - 1.5, w + 3, h + 3, 3.5);
  ctx.fill();
  ctx.fillStyle = '#1e293b';
  roundedRectPath(ctx, x - w / 2, y, w, h, 2.5);
  ctx.fill();
  ctx.fillStyle = turboActive
    ? '#f97316'
    : turboRatio > 0.28
    ? '#fde047'
    : '#fb7185';
  roundedRectPath(ctx, x - w / 2, y, Math.max(2, w * turboRatio), h, 2.5);
  ctx.fill();
  ctx.restore();
}

function drawChaseHitVignette(
  ctx: CanvasRenderingContext2D,
  metrics: ArenaMetrics,
  hitFlash: number
): void {
  const { width, height } = metrics;
  const alpha = Math.min(0.48, hitFlash * 0.9);
  ctx.save();
  const vig = ctx.createRadialGradient(
    width / 2,
    height / 2,
    Math.min(width, height) * 0.3,
    width / 2,
    height / 2,
    Math.max(width, height) * 0.65
  );
  vig.addColorStop(0, 'rgba(244, 63, 94, 0)');
  vig.addColorStop(1, `rgba(244, 63, 94, ${alpha})`);
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, width, height);
  ctx.restore();
}

function renderFreeRoamScene(
  ctx: CanvasRenderingContext2D,
  scene: RenderSceneState,
  fr: FreeRoamState
): void {
  const { metrics } = scene;
  const camX = fr.cameraX;
  const camY = fr.cameraY;

  // Base ocean fill in screen space
  const bg = ctx.createLinearGradient(0, 0, 0, metrics.height);
  bg.addColorStop(0, '#074263');
  bg.addColorStop(0.55, '#052b44');
  bg.addColorStop(1, '#031a2c');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, metrics.width, metrics.height);

  // Gradual crimson blood-stained ocean tint + screen-space ambient bubbles
  drawWaterBloodTint(ctx, metrics, scene.waterBloodTint ?? 0, scene.time);
  drawAmbientBubbles(ctx, scene.ambientBubbles, scene.time);

  // World-space camera transform
  ctx.save();
  ctx.translate(-camX, -camY);

  drawFreeRoamWorld(ctx, fr, metrics, scene.time);

  // World-space swirling underwater blood clouds (viewport culled)
  if (scene.bloodClouds && scene.bloodClouds.length > 0) {
    drawBloodClouds(ctx, scene.bloodClouds, scene.time, camX, camY, metrics.width, metrics.height);
  }

  // Whirlpools
  for (const wp of scene.whirlpools) {
    drawWhirlpool(ctx, wp, scene.time);
  }

  // Sanctuary Return Portal (In-world Free-Roam Exit Zone!)
  drawFreeRoamExitPortal(ctx, fr, scene.time, scene.language);

  // Healing coral orbs
  for (const orb of fr.healOrbs) {
    if (
      orb.x < camX - 60 ||
      orb.x > camX + metrics.width + 60 ||
      orb.y < camY - 60 ||
      orb.y > camY + metrics.height + 60
    ) {
      continue;
    }
    drawFreeRoamHealOrb(ctx, orb, scene.time);
  }

  // XP Pearls
  for (const pearl of scene.xpPearls) {
    drawXpPearl(ctx, pearl, scene.time);
  }

  // Aim line in world space
  if (scene.showCrosshair && scene.isPlaying) {
    drawAimLine(ctx, scene.player, scene.time);
  }

  // Roaming enemies (viewport culled for crisp 60FPS)
  for (const enemy of scene.enemies) {
    if (
      enemy.x < camX - 160 ||
      enemy.x > camX + metrics.width + 160 ||
      enemy.y < camY - 160 ||
      enemy.y > camY + metrics.height + 160
    ) {
      continue;
    }
    drawEnemy(ctx, enemy, scene.time);
  }

  // Dismembered tumbling enemy fragments in Free-Roam (viewport culled)
  if (scene.enemyFragments && scene.enemyFragments.length > 0) {
    drawEnemyFragments(
      ctx,
      scene.enemyFragments,
      scene.time,
      camX,
      camY,
      metrics.width,
      metrics.height
    );
  }

  // Active 1-minute Free-Roam Ocean Boss!
  if (scene.boss.active) {
    drawOctopusBoss(ctx, scene.boss, scene.player, scene.time);
  }

  // Projectiles & bouncing shells
  for (const proj of scene.projectiles) {
    drawProjectile(ctx, proj);
  }
  for (const shell of scene.shells) {
    drawBouncingShell(ctx, shell);
  }

  // Turbo afterimages
  for (const ghost of scene.chase.afterimages) {
    ctx.save();
    ctx.globalAlpha = ghost.alpha * 0.42;
    drawCustomizedPlayerFish(
      ctx,
      ghost.x,
      ghost.y,
      ghost.angle,
      scene.player.swimPhase,
      0,
      0,
      scene.fishAppearance,
      scene.time
    );
    ctx.restore();
  }

  // Player fish
  ctx.save();
  if (scene.chase.invulnTimer > 0 && Math.floor(scene.time * 22) % 2 === 0) {
    ctx.globalAlpha = 0.45;
  }
  if (scene.chase.turboActive) {
    drawChaseTurboAura(ctx, scene.player.x, scene.player.y, scene.player.angle, scene.time);
  }
  drawCustomizedPlayerFish(
    ctx,
    scene.player.x,
    scene.player.y,
    scene.player.angle,
    scene.player.swimPhase,
    scene.player.recoil,
    scene.player.muzzleFlash,
    scene.fishAppearance,
    scene.time
  );
  ctx.restore();

  if (scene.chase.hasShield) {
    drawChaseBubbleShield(ctx, scene.player.x, scene.player.y, scene.time);
  }

  if (scene.chase.turboEnergy < 99 || scene.chase.turboActive) {
    const turboRatio = Math.max(0, Math.min(1, scene.chase.turboEnergy / 100));
    drawChaseTurboBar(
      ctx,
      scene.player.x,
      scene.player.y + 34,
      turboRatio,
      scene.chase.turboActive
    );
  }

  // Companion drones
  if (scene.companionDrones && scene.companionDrones.length > 0) {
    for (const drone of scene.companionDrones) {
      drawCompanionDroneFish(ctx, drone, scene.fishAppearance, scene.time);
    }
  }

  // Tavern Base Allies & their signature combat abilities in Free-Roam!
  if (scene.allyEffects && scene.allyEffects.length > 0) {
    drawAllyEffects(ctx, scene.allyEffects, scene.time);
  }
  if (scene.battleAllies && scene.battleAllies.length > 0) {
    drawBattleAllies(ctx, scene.battleAllies, scene.time);
  }

  // Particles & floating texts
  drawParticles(ctx, scene.particles);
  drawFloatingTexts(ctx, scene.floatingTexts);

  if (scene.showCrosshair && scene.isPlaying) {
    drawCrosshair(ctx, scene.player.aimX, scene.player.aimY, scene.time);
  }

  ctx.restore();

  // Hit vignette
  if (scene.chase.hitFlash > 0) {
    drawChaseHitVignette(ctx, metrics, scene.chase.hitFlash);
  }

  // Compact translucent minimap (top-right, below TopBattleBar)
  drawFreeRoamMinimap(ctx, scene, fr);

  // Off-screen directional pointer toward the Sanctuary Return Portal
  drawFreeRoamExitDirectionPointer(ctx, scene, fr);

  // Theatrical Pixar 2026 underwater depth vignette & luminous pearl glass rim
  drawPixarViewportVignette(ctx, metrics, scene.waterBloodTint ?? 0, scene.time);
}

function drawFreeRoamWorld(
  ctx: CanvasRenderingContext2D,
  fr: FreeRoamState,
  metrics: ArenaMetrics,
  time: number
): void {
  const { worldWidth: W, worldHeight: H, cameraX: camX, cameraY: camY } = fr;

  // 5 distinct radial ocean biome washes
  const biomes: { x: number; y: number; r: number; inner: string; outer: string }[] = [
    // Center: Sunlit Coral Shallows
    { x: W * 0.5, y: H * 0.5, r: 780, inner: 'rgba(14, 165, 233, 0.34)', outer: 'rgba(14, 165, 233, 0)' },
    // NW: Emerald Kelp Grove
    { x: W * 0.2, y: H * 0.22, r: 760, inner: 'rgba(16, 185, 129, 0.32)', outer: 'rgba(16, 185, 129, 0)' },
    // NE: Sunken Shipwreck
    { x: W * 0.82, y: H * 0.22, r: 760, inner: 'rgba(99, 102, 241, 0.30)', outer: 'rgba(99, 102, 241, 0)' },
    // SE: Abyssal Kraken Trench
    { x: W * 0.82, y: H * 0.8, r: 780, inner: 'rgba(147, 51, 234, 0.32)', outer: 'rgba(147, 51, 234, 0)' },
    // SW: Volcanic Vents
    { x: W * 0.2, y: H * 0.8, r: 760, inner: 'rgba(239, 68, 68, 0.28)', outer: 'rgba(239, 68, 68, 0)' },
  ];

  for (const b of biomes) {
    if (
      b.x + b.r < camX ||
      b.x - b.r > camX + metrics.width ||
      b.y + b.r < camY ||
      b.y - b.r > camY + metrics.height
    ) {
      continue;
    }
    const g = ctx.createRadialGradient(b.x, b.y, 40, b.x, b.y, b.r);
    g.addColorStop(0, b.inner);
    g.addColorStop(1, b.outer);
    ctx.fillStyle = g;
    ctx.fillRect(
      Math.max(0, b.x - b.r),
      Math.max(0, b.y - b.r),
      b.r * 2,
      b.r * 2
    );
  }

  // Soft seabed current grid for crisp sense of swimming motion & scale
  const cell = 140;
  const startX = Math.max(0, Math.floor(camX / cell) * cell);
  const endX = Math.min(W, Math.ceil((camX + metrics.width) / cell) * cell);
  const startY = Math.max(0, Math.floor(camY / cell) * cell);
  const endY = Math.min(H, Math.ceil((camY + metrics.height) / cell) * cell);

  ctx.save();
  ctx.strokeStyle = 'rgba(125, 211, 252, 0.08)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  for (let gx = startX; gx <= endX; gx += cell) {
    ctx.moveTo(gx, startY);
    ctx.lineTo(gx, endY);
  }
  for (let gy = startY; gy <= endY; gy += cell) {
    ctx.moveTo(startX, gy);
    ctx.lineTo(endX, gy);
  }
  ctx.stroke();

  // Gentle sunlit sand ripples on seabed
  ctx.strokeStyle = 'rgba(186, 230, 253, 0.09)';
  ctx.lineWidth = 2;
  for (let gx = startX; gx < endX; gx += cell * 2) {
    for (let gy = startY; gy < endY; gy += cell * 2) {
      const sway = Math.sin(time * 1.4 + gx * 0.01 + gy * 0.01) * 10;
      ctx.beginPath();
      ctx.arc(gx + 70 + sway, gy + 70, 26, 0.25, Math.PI - 0.25);
      ctx.stroke();
    }
  }
  ctx.restore();

  // Center Coral Plaza Landmark Ring
  if (
    W * 0.5 + 220 > camX &&
    W * 0.5 - 220 < camX + metrics.width &&
    H * 0.5 + 220 > camY &&
    H * 0.5 - 220 < camY + metrics.height
  ) {
    ctx.save();
    ctx.strokeStyle = 'rgba(253, 224, 71, 0.22)';
    ctx.lineWidth = 4;
    ctx.setLineDash([16, 12]);
    ctx.beginPath();
    ctx.arc(W * 0.5, H * 0.5, 165, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(56, 189, 248, 0.1)';
    ctx.beginPath();
    ctx.arc(W * 0.5, H * 0.5, 76, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Viewport-culled reef props
  for (const prop of fr.props) {
    if (
      prop.x + prop.radius + 30 < camX ||
      prop.x - prop.radius - 30 > camX + metrics.width ||
      prop.y + prop.radius + 30 < camY ||
      prop.y - prop.radius - 30 > camY + metrics.height
    ) {
      continue;
    }
    drawFreeRoamProp(ctx, prop, time);
  }

  // Outer Coral Reef Boundary Perimeter
  ctx.save();
  ctx.strokeStyle = '#020617';
  ctx.lineWidth = 18;
  ctx.strokeRect(14, 14, W - 28, H - 28);
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 5;
  ctx.setLineDash([24, 14]);
  ctx.strokeRect(18, 18, W - 36, H - 36);
  ctx.setLineDash([]);
  ctx.restore();
}

function drawFreeRoamProp(
  ctx: CanvasRenderingContext2D,
  prop: FreeRoamProp,
  time: number
): void {
  ctx.save();
  ctx.translate(prop.x, prop.y);
  const r = prop.radius;

  // Soft seabed shadow
  ctx.fillStyle = 'rgba(2, 6, 23, 0.28)';
  ctx.beginPath();
  ctx.ellipse(4, 7, r * 1.05, r * 0.72, 0, 0, Math.PI * 2);
  ctx.fill();

  if (prop.kind === 'coral') {
    ctx.fillStyle = prop.color;
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 2.6;
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 + prop.phase;
      const sway = Math.sin(time * 1.8 + prop.phase + i) * 2.5;
      ctx.beginPath();
      ctx.ellipse(
        Math.cos(a) * r * 0.45 + sway,
        Math.sin(a) * r * 0.45,
        r * 0.46,
        r * 0.34,
        a,
        0,
        Math.PI * 2
      );
      ctx.fill();
      ctx.stroke();
    }
    ctx.fillStyle = prop.accent;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.3, 0, Math.PI * 2);
    ctx.fill();
  } else if (prop.kind === 'kelp') {
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    for (let s = -1; s <= 1; s++) {
      const sway = Math.sin(time * 2.2 + prop.phase + s) * 8;
      ctx.beginPath();
      ctx.moveTo(s * 9, r * 0.4);
      ctx.quadraticCurveTo(s * 12 + sway, 0, s * 6 + sway * 1.3, -r * 0.85);
      ctx.stroke();
      ctx.strokeStyle = s === 0 ? prop.accent : prop.color;
      ctx.lineWidth = 3.2;
      ctx.stroke();
      ctx.strokeStyle = '#020617';
      ctx.lineWidth = 6;
    }
  } else if (prop.kind === 'wreck') {
    ctx.rotate(prop.phase * 0.5);
    ctx.fillStyle = prop.color;
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 2.8;
    roundedRectPath(ctx, -r, -r * 0.48, r * 2, r * 0.96, 8);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = prop.accent;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-r * 0.7, -r * 0.15);
    ctx.lineTo(r * 0.7, -r * 0.15);
    ctx.moveTo(-r * 0.65, r * 0.18);
    ctx.lineTo(r * 0.65, r * 0.18);
    ctx.stroke();
  } else if (prop.kind === 'vent') {
    ctx.fillStyle = '#334155';
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    const glow = 0.55 + Math.sin(time * 3.5 + prop.phase) * 0.3;
    ctx.fillStyle = `rgba(249, 115, 22, ${glow})`;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.52, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.22, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Rock
    ctx.fillStyle = prop.color;
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.ellipse(0, 0, r, r * 0.76, prop.phase * 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = prop.accent;
    ctx.globalAlpha = 0.4;
    ctx.beginPath();
    ctx.ellipse(-r * 0.25, -r * 0.2, r * 0.35, r * 0.22, -0.3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawFreeRoamHealOrb(
  ctx: CanvasRenderingContext2D,
  orb: FreeRoamHealOrb,
  time: number
): void {
  const pulse = 1 + Math.sin(time * 4.5 + orb.phase) * 0.12;
  ctx.save();
  ctx.translate(orb.x, orb.y + Math.sin(time * 3 + orb.phase) * 4);
  ctx.scale(pulse, pulse);

  // Outer emerald glow
  const g = ctx.createRadialGradient(0, 0, 2, 0, 0, orb.radius * 1.9);
  g.addColorStop(0, 'rgba(74, 222, 128, 0.7)');
  g.addColorStop(1, 'rgba(74, 222, 128, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, orb.radius * 1.9, 0, Math.PI * 2);
  ctx.fill();

  // Bubble sphere
  ctx.fillStyle = '#22c55e';
  ctx.strokeStyle = '#020617';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(0, 0, orb.radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Crisp white healing cross
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(-3, -orb.radius * 0.52, 6, orb.radius * 1.04);
  ctx.fillRect(-orb.radius * 0.52, -3, orb.radius * 1.04, 6);
  ctx.restore();
}

function drawFreeRoamMinimap(
  ctx: CanvasRenderingContext2D,
  scene: RenderSceneState,
  fr: FreeRoamState
): void {
  const { metrics } = scene;
  const mapW = Math.min(136, Math.max(94, Math.round(metrics.width * 0.21)));
  const mapH = Math.round(mapW * (fr.worldHeight / fr.worldWidth));
  const mx = metrics.width - mapW - 14;
  const my = 76;

  ctx.save();
  ctx.globalAlpha = 0.84;

  // Minimap dark translucent card
  ctx.fillStyle = 'rgba(2, 18, 34, 0.72)';
  ctx.strokeStyle = '#020617';
  ctx.lineWidth = 3;
  roundedRectPath(ctx, mx, my, mapW, mapH, 10);
  ctx.fill();
  ctx.stroke();

  ctx.save();
  roundedRectPath(ctx, mx + 2, my + 2, mapW - 4, mapH - 4, 8);
  ctx.clip();

  // Subtle biome quadrants
  ctx.fillStyle = 'rgba(16, 185, 129, 0.16)';
  ctx.fillRect(mx, my, mapW * 0.5, mapH * 0.5);
  ctx.fillStyle = 'rgba(99, 102, 241, 0.16)';
  ctx.fillRect(mx + mapW * 0.5, my, mapW * 0.5, mapH * 0.5);
  ctx.fillStyle = 'rgba(239, 68, 68, 0.15)';
  ctx.fillRect(mx, my + mapH * 0.5, mapW * 0.5, mapH * 0.5);
  ctx.fillStyle = 'rgba(147, 51, 234, 0.16)';
  ctx.fillRect(mx + mapW * 0.5, my + mapH * 0.5, mapW * 0.5, mapH * 0.5);

  const sx = mapW / fr.worldWidth;
  const sy = mapH / fr.worldHeight;

  // Viewport rectangle
  ctx.strokeStyle = 'rgba(186, 230, 253, 0.42)';
  ctx.lineWidth = 1;
  ctx.strokeRect(
    mx + fr.cameraX * sx,
    my + fr.cameraY * sy,
    metrics.width * sx,
    metrics.height * sy
  );

  // Heal orbs (green dots)
  ctx.fillStyle = '#4ade80';
  for (const orb of fr.healOrbs) {
    ctx.beginPath();
    ctx.arc(mx + orb.x * sx, my + orb.y * sy, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Enemies (red dots; Elite Shark pulsing golden-orange ring!)
  for (const e of scene.enemies) {
    const ex = mx + e.x * sx;
    const ey = my + e.y * sy;
    if (e.kind === 'shark_boss') {
      const pulse = 4.2 + Math.sin(scene.time * 8) * 1.4;
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(ex, ey, pulse, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#f97316';
      ctx.beginPath();
      ctx.arc(ex, ey, 3.2, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = '#fb7185';
      ctx.beginPath();
      ctx.arc(ex, ey, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Active Free-Roam Boss marker (big pulsing magenta-gold ring on minimap)
  if (scene.boss.active && !scene.boss.defeated) {
    const bx = mx + scene.boss.x * sx;
    const by = my + scene.boss.y * sy;
    const pulse = 5.5 + Math.sin(scene.time * 9) * 1.8;
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(bx, by, pulse, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#e879f9';
    ctx.beginPath();
    ctx.arc(bx, by, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  // Sanctuary Return Portal marker (bright emerald-gold pulsing diamond on minimap)
  const exitMx = mx + fr.exitPortalX * sx;
  const exitMy = my + fr.exitPortalY * sy;
  const exitPulse = 4.6 + Math.sin(scene.time * 6) * 1.3;
  ctx.strokeStyle = '#fde047';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(exitMx, exitMy, exitPulse, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#34d399';
  ctx.beginPath();
  ctx.moveTo(exitMx, exitMy - 4.2);
  ctx.lineTo(exitMx + 4.2, exitMy);
  ctx.lineTo(exitMx, exitMy + 4.2);
  ctx.lineTo(exitMx - 4.2, exitMy);
  ctx.closePath();
  ctx.fill();

  // Player marker (bright cyan/yellow arrow dot)
  const px = mx + scene.player.x * sx;
  const py = my + scene.player.y * sy;
  ctx.fillStyle = '#fde047';
  ctx.strokeStyle = '#020617';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(px, py, 3.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.restore();

  // Thin bright inner border
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.55)';
  ctx.lineWidth = 1.2;
  roundedRectPath(ctx, mx + 1.5, my + 1.5, mapW - 3, mapH - 3, 8.5);
  ctx.stroke();
  ctx.restore();
}

function drawFreeRoamExitPortal(
  ctx: CanvasRenderingContext2D,
  fr: FreeRoamState,
  time: number,
  language: Language
): void {
  const { exitPortalX: x, exitPortalY: y, exitPortalRadius: r, exitHoldProgress } = fr;
  const isPl = language === 'pl';
  ctx.save();
  ctx.translate(x, y);

  // Outer emerald-gold luminous sanctuary halo
  const halo = ctx.createRadialGradient(0, 0, r * 0.2, 0, 0, r * 1.65);
  halo.addColorStop(0, 'rgba(52, 211, 153, 0.55)');
  halo.addColorStop(0.55, 'rgba(250, 204, 21, 0.25)');
  halo.addColorStop(1, 'rgba(16, 185, 129, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(0, 0, r * 1.65, 0, Math.PI * 2);
  ctx.fill();

  // Swirling portal vortex rings
  ctx.save();
  ctx.rotate(time * 1.4);
  ctx.strokeStyle = 'rgba(110, 231, 183, 0.85)';
  ctx.lineWidth = 4;
  ctx.setLineDash([18, 12]);
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  ctx.save();
  ctx.rotate(-time * 2.1);
  ctx.strokeStyle = 'rgba(253, 224, 71, 0.88)';
  ctx.lineWidth = 3;
  ctx.setLineDash([10, 14]);
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.72, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  // Inner glowing pearl-emerald sanctuary gateway core
  const core = ctx.createRadialGradient(0, 0, 6, 0, 0, r * 0.62);
  core.addColorStop(0, 'rgba(254, 249, 195, 0.92)');
  core.addColorStop(0.45, 'rgba(52, 211, 153, 0.62)');
  core.addColorStop(1, 'rgba(6, 95, 70, 0.18)');
  ctx.fillStyle = core;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.62, 0, Math.PI * 2);
  ctx.fill();

  // Twin sculpted coral sanctuary pillars flanking the portal
  for (const side of [-1, 1]) {
    ctx.fillStyle = '#0f766e';
    ctx.strokeStyle = '#021526';
    ctx.lineWidth = 3;
    roundedRectPath(ctx, side * (r * 0.86) - 10, -28, 20, 56, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.arc(side * (r * 0.86), -18, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Active extraction progress arc when player swims inside!
  if (exitHoldProgress > 0.01) {
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(
      0,
      0,
      r + 8,
      -Math.PI / 2,
      -Math.PI / 2 + Math.PI * 2 * exitHoldProgress
    );
    ctx.stroke();
  }

  // Crisp readable floating nameplate above the portal
  const label =
    exitHoldProgress > 0.05
      ? isPl
        ? `OPUSZCZANIE STREFY... ${Math.round(exitHoldProgress * 100)}%`
        : `LEAVING ZONE... ${Math.round(exitHoldProgress * 100)}%`
      : isPl
      ? 'WYJŚCIE · POWRÓT DO BAZY'
      : 'EXIT · RETURN TO BASE';
  ctx.font = '800 12px "Outfit", sans-serif';
  const textW = ctx.measureText(label).width;
  const pillW = textW + 22;
  ctx.fillStyle = 'rgba(2, 24, 42, 0.88)';
  ctx.strokeStyle = exitHoldProgress > 0.05 ? '#fde047' : '#34d399';
  ctx.lineWidth = 2;
  roundedRectPath(ctx, -pillW / 2, -r - 36, pillW, 24, 10);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = exitHoldProgress > 0.05 ? '#fef08a' : '#a7f3d0';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 0, -r - 24);
  ctx.restore();
}

function drawFreeRoamExitDirectionPointer(
  ctx: CanvasRenderingContext2D,
  scene: RenderSceneState,
  fr: FreeRoamState
): void {
  const { metrics } = scene;
  const screenX = fr.exitPortalX - fr.cameraX;
  const screenY = fr.exitPortalY - fr.cameraY;

  // Only show edge arrow when Exit Portal is outside current camera view
  if (
    screenX > 64 &&
    screenX < metrics.width - 64 &&
    screenY > 64 &&
    screenY < metrics.height - 64
  ) {
    return;
  }

  const cx = metrics.width * 0.5;
  const cy = metrics.height * 0.5;
  const ang = Math.atan2(screenY - cy, screenX - cx);
  const padX = Math.max(80, metrics.width * 0.5 - 52);
  const padY = Math.max(80, metrics.height * 0.5 - 64);
  const cos = Math.cos(ang);
  const sin = Math.sin(ang);
  const tx = Math.abs(cos) > 0.001 ? padX / Math.abs(cos) : Infinity;
  const ty = Math.abs(sin) > 0.001 ? padY / Math.abs(sin) : Infinity;
  const tEdge = Math.min(tx, ty);
  const ix = cx + cos * tEdge;
  const iy = cy + sin * tEdge;
  const distMeters = Math.round(
    Math.hypot(fr.exitPortalX - scene.player.x, fr.exitPortalY - scene.player.y) / 14
  );

  ctx.save();
  ctx.translate(ix, iy);
  ctx.fillStyle = 'rgba(2, 26, 44, 0.88)';
  ctx.strokeStyle = '#34d399';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Directional arrowhead pointing straight to the Exit Portal
  ctx.save();
  ctx.rotate(ang);
  ctx.fillStyle = '#fde047';
  ctx.beginPath();
  ctx.moveTo(15, 0);
  ctx.lineTo(4, -7);
  ctx.lineTo(6, 0);
  ctx.lineTo(4, 7);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  ctx.fillStyle = '#a7f3d0';
  ctx.font = '800 9px "Outfit", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(scene.language === 'pl' ? 'WYJŚCIE' : 'EXIT', 0, -5);
  ctx.fillStyle = '#fef08a';
  ctx.font = '800 9px "Outfit", monospace';
  ctx.fillText(`${distMeters}m`, 0, 7);
  ctx.restore();
}

// --- 2026 Animated Procedural Tavern Battle Allies & Signature Ability Effects ---

function drawAllyEffects(
  ctx: CanvasRenderingContext2D,
  effects: AllyVisualEffect[],
  time: number
): void {
  for (const fx of effects) {
    const t = Math.max(0, Math.min(1, fx.life / Math.max(0.01, fx.maxLife)));
    ctx.save();
    ctx.globalAlpha = Math.min(1, t * 1.35);

    if (fx.kind === 'tongue' && fx.points.length >= 2) {
      const [p0, p1] = fx.points;
      // Stretchy glossy Pixar pink frog tongue with sticky curled tip
      ctx.lineCap = 'round';
      ctx.strokeStyle = 'rgba(190, 24, 93, 0.55)';
      ctx.lineWidth = 11;
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.lineTo(p1.x, p1.y);
      ctx.stroke();

      ctx.strokeStyle = '#f472b6';
      ctx.lineWidth = 6.5;
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.lineTo(p1.x, p1.y);
      ctx.stroke();

      ctx.strokeStyle = '#fbcfe8';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y - 1.5);
      ctx.lineTo(p1.x, p1.y - 1.5);
      ctx.stroke();

      // Sticky impact bulb
      ctx.fillStyle = '#f472b6';
      ctx.beginPath();
      ctx.arc(p1.x, p1.y, 9 * (0.7 + t * 0.4), 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff1f2';
      ctx.beginPath();
      ctx.arc(p1.x - 2.5, p1.y - 2.5, 3, 0, Math.PI * 2);
      ctx.fill();
    } else if (fx.kind === 'lightning' && fx.points.length >= 2) {
      // Crackling electric cyan-gold chain lightning across multiple enemies
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      const buildZigzag = () => {
        ctx.beginPath();
        ctx.moveTo(fx.points[0].x, fx.points[0].y);
        for (let i = 1; i < fx.points.length; i++) {
          const a = fx.points[i - 1];
          const b = fx.points[i];
          const segs = 4;
          for (let s = 1; s < segs; s++) {
            const frac = s / segs;
            const jitter = Math.sin(time * 42 + i * 7 + s * 11) * 9;
            const mx = a.x + (b.x - a.x) * frac + jitter;
            const my = a.y + (b.y - a.y) * frac - jitter * 0.6;
            ctx.lineTo(mx, my);
          }
          ctx.lineTo(b.x, b.y);
        }
      };

      ctx.shadowColor = '#22d3ee';
      ctx.shadowBlur = 16;
      ctx.strokeStyle = 'rgba(34, 211, 238, 0.72)';
      ctx.lineWidth = 7;
      buildZigzag();
      ctx.stroke();

      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 2.6;
      buildZigzag();
      ctx.stroke();

      for (let i = 1; i < fx.points.length; i++) {
        const pt = fx.points[i];
        ctx.fillStyle = '#e0f2fe';
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 7 * t, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (fx.kind === 'repair' && fx.points.length >= 2) {
      const [p0, p1] = fx.points;
      ctx.lineCap = 'round';
      ctx.shadowColor = '#34d399';
      ctx.shadowBlur = 14;
      ctx.strokeStyle = 'rgba(52, 211, 153, 0.6)';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.lineTo(p1.x, p1.y);
      ctx.stroke();

      ctx.strokeStyle = '#d1fae5';
      ctx.lineWidth = 2.6;
      ctx.setLineDash([6, 6]);
      ctx.lineDashOffset = -time * 60;
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.lineTo(p1.x, p1.y);
      ctx.stroke();
      ctx.setLineDash([]);
    } else if (fx.kind === 'sonar' && fx.points.length >= 1) {
      const c = fx.points[0];
      const maxR = fx.radius ?? 90;
      const r = maxR * (1 - t * 0.72);
      ctx.strokeStyle = fx.color || '#38bdf8';
      ctx.lineWidth = 3.5 * t + 1;
      ctx.beginPath();
      ctx.arc(c.x, c.y, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(224, 242, 254, 0.7)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(c.x, c.y, r * 0.72, 0, Math.PI * 2);
      ctx.stroke();
    } else if (fx.kind === 'sniper' && fx.points.length >= 2) {
      const [p0, p1] = fx.points;
      ctx.lineCap = 'round';
      ctx.shadowColor = '#facc15';
      ctx.shadowBlur = 16;
      ctx.strokeStyle = 'rgba(250, 204, 21, 0.7)';
      ctx.lineWidth = 6 * t + 2;
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.lineTo(p1.x, p1.y);
      ctx.stroke();

      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.lineTo(p1.x, p1.y);
      ctx.stroke();

      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(p1.x, p1.y, 12 * t, 0, Math.PI * 2);
      ctx.fill();
    } else if (fx.kind === 'mortar' && fx.points.length >= 1) {
      const c = fx.points[0];
      const maxR = fx.radius ?? 108;
      const r = maxR * (1 - t * 0.65);
      const grad = ctx.createRadialGradient(c.x, c.y, 4, c.x, c.y, r);
      grad.addColorStop(0, 'rgba(254, 240, 138, 0.65)');
      grad.addColorStop(0.55, 'rgba(251, 146, 60, 0.42)');
      grad.addColorStop(1, 'rgba(20, 184, 166, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(c.x, c.y, r, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#fb923c';
      ctx.lineWidth = 3.5 * t + 1;
      ctx.beginPath();
      ctx.arc(c.x, c.y, r, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.restore();
  }
}

export function drawBattleAllyModel(
  ctx: CanvasRenderingContext2D,
  kind: BattleAllyKind,
  x: number,
  y: number,
  angle: number,
  swimPhase: number,
  actionFlash: number,
  rank: number,
  time: number,
  options?: { scale?: number; showRankStars?: boolean }
): void {
  const def = BASE_ALLY_DEFS[kind];
  const scale = options?.scale ?? 1;
  const showRankStars = options?.showRankStars ?? true;
  const ink = 'rgba(7, 25, 48, 0.58)';

  const bob = Math.sin(swimPhase * 0.9) * 3.2;
  const lunge = actionFlash * 4.5;
  const normAngle = Math.atan2(Math.sin(angle), Math.cos(angle));
  const facingLeft = Math.abs(normAngle) > Math.PI * 0.5;

  // Upright aquatic creatures (jellyfish, octopus, crab, seahorse) tilt subtly instead of full 360 roll
  const isUprightCreature =
    kind === 'lightning_jelly' ||
    kind === 'builder_octopus' ||
    kind === 'shield_crab' ||
    kind === 'sniper_seahorse';

  ctx.save();
  ctx.translate(x + Math.cos(angle) * lunge, y + bob + Math.sin(angle) * lunge);
  ctx.scale(scale, scale);

  // Soft bioluminescent underwater ambient halo (not a bubble frame!)
  const haloGrad = ctx.createRadialGradient(0, 0, 4, 0, 0, 34);
  haloGrad.addColorStop(0, `${def.color}40`);
  haloGrad.addColorStop(1, 'rgba(14, 165, 233, 0)');
  ctx.fillStyle = haloGrad;
  ctx.beginPath();
  ctx.arc(0, 0, 34, 0, Math.PI * 2);
  ctx.fill();

  // Subtle trailing motion bubbles (only 2 tiny micro-bubbles behind creature)
  ctx.save();
  for (let b = 0; b < 2; b++) {
    const bCycle = (time * 1.4 + b * 0.5 + swimPhase * 0.08) % 1;
    const bx = -Math.cos(angle) * (18 + bCycle * 14) + Math.sin(time * 5 + b * 3) * 3;
    const by = -Math.sin(angle) * (18 + bCycle * 14) - bCycle * 6;
    ctx.globalAlpha = (1 - bCycle) * 0.42;
    ctx.strokeStyle = '#e0f2fe';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(bx, by, 2.2 - bCycle * 1.1, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();

  // Transform into character local space (+X = forward)
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  if (isUprightCreature) {
    const tilt = Math.max(-0.28, Math.min(0.28, Math.cos(angle) * 0.24));
    ctx.rotate(tilt);
    if (facingLeft) {
      ctx.scale(-1, 1);
    }
  } else {
    ctx.rotate(angle);
    if (facingLeft) {
      ctx.scale(1, -1);
    }
  }

  const pulse = 1 + actionFlash * 0.14;
  ctx.scale(pulse, pulse);

  const wag2 = Math.cos(swimPhase);
  const fastFlutter = Math.sin(swimPhase * 2.4);

  if (kind === 'yellow_frog') {
    // 1) ŻÓŁTA ŻABA (RZULTA RZABA) — kicking webbed legs, golden spotted body, big frog eyes, tongue lunge
    const kick = Math.sin(swimPhase * 1.15);
    const legExtend = (kick + 1) * 0.5; // 0..1 frog kick

    // Back webbed kicking legs
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.translate(-12, side * 9);
      ctx.rotate(side * (0.35 - legExtend * 0.55));
      ctx.fillStyle = '#eab308';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.8;
      // Thigh
      ctx.beginPath();
      ctx.ellipse(-6, side * 3, 9, 4.8, side * 0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Webbed foot
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.moveTo(-13, side * 4);
      ctx.lineTo(-22 - legExtend * 4, side * 1);
      ctx.lineTo(-20 - legExtend * 3, side * 6);
      ctx.lineTo(-22 - legExtend * 4, side * 10);
      ctx.lineTo(-13, side * 7);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Front paddling frog arms
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.translate(6, side * 12);
      ctx.rotate(side * (-0.3 + wag2 * 0.35));
      ctx.fillStyle = '#facc15';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(3, side * 4, 7, 3.3, side * 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Plump volumetric golden frog torso
    const bodyGrad = ctx.createRadialGradient(4, -5, 2, 0, 0, 22);
    bodyGrad.addColorStop(0, '#fef9c3');
    bodyGrad.addColorStop(0.42, '#facc15');
    bodyGrad.addColorStop(0.85, '#eab308');
    bodyGrad.addColorStop(1, '#a16207');
    ctx.fillStyle = bodyGrad;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 0, 19, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Soft cream throat / belly highlight
    ctx.fillStyle = 'rgba(254, 252, 232, 0.72)';
    ctx.beginPath();
    ctx.ellipse(4, 6, 12, 6.5 + Math.sin(time * 5) * 0.8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Cute olive-gold frog spots on back
    ctx.fillStyle = 'rgba(161, 98, 7, 0.38)';
    ctx.beginPath();
    ctx.arc(-8, -5, 3.2, 0, Math.PI * 2);
    ctx.arc(-3, -9, 2.4, 0, Math.PI * 2);
    ctx.arc(-11, 2, 2.5, 0, Math.PI * 2);
    ctx.fill();

    // Rosy cheeks
    ctx.fillStyle = 'rgba(244, 114, 182, 0.55)';
    ctx.beginPath();
    ctx.ellipse(12, 4, 3.5, 2.2, 0, 0, Math.PI * 2);
    ctx.fill();

    // Expressive mouth (opens wide with pink inner mouth on tongue attack!)
    if (actionFlash > 0.1) {
      ctx.fillStyle = '#9d174d';
      ctx.beginPath();
      ctx.ellipse(16, 1, 5.5, 4.8 * actionFlash + 2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f472b6';
      ctx.beginPath();
      ctx.ellipse(18, 1, 3.5, 2.4, 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.strokeStyle = '#713f12';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(13, 1, 5.5, -0.35, 0.65);
      ctx.stroke();
    }

    // Bulging top frog eyes
    for (const ey of [-9, -3]) {
      const ex = ey === -9 ? 8 : 13;
      ctx.fillStyle = '#facc15';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(ex, ey, 6.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(ex + 1, ey - 0.5, 4.3, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(ex + 2.1, ey - 0.5, 2.3, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(ex + 2.8, ey - 1.7, 1.0, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (kind === 'shield_crab') {
    // 2) KRAB TARCZA — faceted crimson shell, scuttling legs, snapping claws, glowing pearl buckler
    // Protective reef shield dome aura
    const shieldR = 31 + Math.sin(time * 5) * 1.8 + actionFlash * 6;
    const shieldGrad = ctx.createRadialGradient(0, 0, 14, 0, 0, shieldR);
    shieldGrad.addColorStop(0, 'rgba(253, 224, 71, 0.04)');
    shieldGrad.addColorStop(0.75, 'rgba(56, 189, 248, 0.16)');
    shieldGrad.addColorStop(1, `rgba(253, 224, 71, ${0.42 + actionFlash * 0.4})`);
    ctx.fillStyle = shieldGrad;
    ctx.beginPath();
    ctx.arc(0, 0, shieldR, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = `rgba(253, 224, 71, ${0.65 + actionFlash * 0.35})`;
    ctx.lineWidth = 2 + actionFlash * 1.5;
    ctx.beginPath();
    ctx.arc(0, 0, shieldR, 0, Math.PI * 2);
    ctx.stroke();

    // 3 pairs of articulated scuttling legs
    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 3.2;
    for (const side of [-1, 1]) {
      for (let leg = 0; leg < 3; leg++) {
        const phase = swimPhase * 1.4 + leg * 1.4 + (side > 0 ? Math.PI : 0);
        const step = Math.sin(phase) * 4;
        const baseX = side * (11 + leg * 2.5);
        const baseY = 4 + leg * 3.5;
        ctx.beginPath();
        ctx.moveTo(baseX * 0.7, baseY - 2);
        ctx.lineTo(baseX + side * 9, baseY - 1 + step * 0.5);
        ctx.lineTo(baseX + side * 13, baseY + 7 + step);
        ctx.stroke();
      }
    }

    // Armored faceted ruby carapace
    const shellGrad = ctx.createRadialGradient(-4, -7, 3, 0, 0, 22);
    shellGrad.addColorStop(0, '#fca5a5');
    shellGrad.addColorStop(0.35, '#ef4444');
    shellGrad.addColorStop(0.82, '#b91c1c');
    shellGrad.addColorStop(1, '#7f1d1d');
    ctx.fillStyle = shellGrad;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.ellipse(0, 2, 20, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Golden armor crest chevrons on carapace
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-9, -3);
    ctx.lineTo(0, -8);
    ctx.lineTo(9, -3);
    ctx.stroke();

    // Snapping pincer claws
    const snap = Math.abs(Math.sin(swimPhase * 0.8)) * 0.25 + actionFlash * 0.45;
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.translate(side * 16, -7);
      ctx.rotate(side * (0.25 - actionFlash * 0.3));
      // Arm segment
      ctx.strokeStyle = '#dc2626';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-side * 4, 5);
      ctx.lineTo(side * 3, -2);
      ctx.stroke();
      // Upper pincer
      ctx.fillStyle = '#ef4444';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.7;
      ctx.beginPath();
      ctx.ellipse(side * 5, -7 - snap * 4, 8, 4.2, side * (-0.4 - snap), 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Lower pincer
      ctx.beginPath();
      ctx.ellipse(side * 5, -2 + snap * 3, 6.5, 3.2, side * (0.3 + snap), 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Translucent golden-pearl buckler shield held in front
    ctx.save();
    ctx.translate(0, -14 - actionFlash * 3);
    const bucklerGrad = ctx.createLinearGradient(-15, -5, 15, 5);
    bucklerGrad.addColorStop(0, '#fef08a');
    bucklerGrad.addColorStop(0.5, '#38bdf8');
    bucklerGrad.addColorStop(1, '#f59e0b');
    ctx.fillStyle = bucklerGrad;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-14, 2);
    ctx.quadraticCurveTo(0, -9, 14, 2);
    ctx.quadraticCurveTo(0, 6, -14, 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Expressive eye stalks
    for (const side of [-1, 1]) {
      const sx = side * 6.5;
      ctx.strokeStyle = '#b91c1c';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(sx, -8);
      ctx.lineTo(sx + side * 1.5, -14);
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(sx + side * 1.5, -15, 3.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(sx + side * 2, -15.2, 1.9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(sx + side * 1.4, -16.1, 0.8, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (kind === 'scout_dolphin') {
    // 3) MAŁY DELFIN ZWIADOWCA — sleek hydrodynamic dolphin, undulating fluke, sonar crest
    const tailSweep = Math.sin(swimPhase * 1.35) * 6.5;
    const flipperWave = Math.sin(swimPhase * 1.35 + 0.7) * 0.35;

    // Subtle sonar haste aura ring
    ctx.strokeStyle = `rgba(56, 189, 248, ${0.28 + actionFlash * 0.45})`;
    ctx.lineWidth = 1.5;
    ctx.setLineDash([5, 6]);
    ctx.beginPath();
    ctx.arc(0, 0, 29 + Math.sin(time * 4) * 2, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Undulating tail stock & crescent tail fluke
    const tailGrad = ctx.createLinearGradient(-12, 0, -32, 0);
    tailGrad.addColorStop(0, '#0284c7');
    tailGrad.addColorStop(1, '#38bdf8');
    ctx.fillStyle = tailGrad;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-12, -5);
    ctx.quadraticCurveTo(-22, -3 + tailSweep * 0.4, -27, tailSweep);
    ctx.lineTo(-34, -8 + tailSweep * 1.15);
    ctx.quadraticCurveTo(-28, tailSweep * 0.9, -34, 8 + tailSweep * 1.15);
    ctx.lineTo(-27, tailSweep);
    ctx.quadraticCurveTo(-22, 4 + tailSweep * 0.4, -12, 5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Swept dorsal fin
    ctx.fillStyle = '#0284c7';
    ctx.beginPath();
    ctx.moveTo(-4, -10);
    ctx.quadraticCurveTo(-1, -22, -11, -19);
    ctx.quadraticCurveTo(-8, -13, -10, -9);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Sleek hydrodynamic dolphin body
    const bodyGrad = ctx.createLinearGradient(0, -14, 0, 14);
    bodyGrad.addColorStop(0, '#7dd3fc');
    bodyGrad.addColorStop(0.42, '#0ea5e9');
    bodyGrad.addColorStop(0.75, '#bae6fd');
    bodyGrad.addColorStop(1, '#f0f9ff');
    ctx.fillStyle = bodyGrad;
    ctx.beginPath();
    ctx.moveTo(22, 2); // bottlenose snout tip
    ctx.quadraticCurveTo(18, -2, 13, -6);
    ctx.bezierCurveTo(6, -15, -10, -14, -17, -4);
    ctx.quadraticCurveTo(-19, 0, -17, 4);
    ctx.bezierCurveTo(-8, 13, 8, 12, 16, 6);
    ctx.quadraticCurveTo(21, 5, 22, 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Glossy specular highlight along dorsal ridge
    ctx.fillStyle = 'rgba(255, 255, 255, 0.48)';
    ctx.beginPath();
    ctx.ellipse(1, -6.5, 10, 2.8, -0.1, 0, Math.PI * 2);
    ctx.fill();

    // Pectoral flipper
    ctx.save();
    ctx.translate(2, 6);
    ctx.rotate(0.45 + flipperWave);
    ctx.fillStyle = '#0284c7';
    ctx.beginPath();
    ctx.ellipse(-2, 5, 8.5, 3.6, 0.55, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Glowing cyan sonar emitter diamond on forehead
    ctx.fillStyle = actionFlash > 0.1 ? '#fef08a' : '#67e8f9';
    ctx.beginPath();
    ctx.arc(10, -4.5, 2.8 + actionFlash * 2, 0, Math.PI * 2);
    ctx.fill();

    // Friendly dolphin eye & playful smile
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(12.5, -0.5, 2.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(13.2, -1.3, 0.95, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#0369a1';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(15, 3.5);
    ctx.quadraticCurveTo(18.5, 4.5, 21, 2.5);
    ctx.stroke();
  } else if (kind === 'lightning_jelly') {
    // 4) MEDUZA BŁYSKAWICA — pulsing translucent bell, glowing electric core, 6 waving tentacles
    const pulseBell = Math.sin(swimPhase * 1.1);
    const bellRx = 18 + pulseBell * 2.5;
    const bellRy = 14 - pulseBell * 2.1;

    // 6 undulating bioluminescent ribbon tentacles
    for (let tIdx = 0; tIdx < 6; tIdx++) {
      const tx = -12 + tIdx * 4.8;
      const len = 18 + (tIdx % 2) * 6;
      ctx.strokeStyle =
        tIdx % 2 === 0
          ? 'rgba(34, 211, 238, 0.85)'
          : 'rgba(253, 224, 71, 0.82)';
      ctx.lineWidth = tIdx % 2 === 0 ? 2.6 : 1.9;
      ctx.beginPath();
      ctx.moveTo(tx, 3);
      for (let seg = 1; seg <= 4; seg++) {
        const frac = seg / 4;
        const sway =
          Math.sin(swimPhase * 1.3 + tIdx * 1.15 - seg * 0.9) * (4.5 * frac);
        ctx.lineTo(tx + sway, 3 + frac * len);
      }
      ctx.stroke();
    }

    // Translucent volumetric dome bell
    const bellGrad = ctx.createRadialGradient(-4, -9, 2, 0, -2, bellRx + 4);
    bellGrad.addColorStop(0, 'rgba(224, 242, 254, 0.95)');
    bellGrad.addColorStop(0.45, 'rgba(34, 211, 238, 0.86)');
    bellGrad.addColorStop(0.82, 'rgba(99, 102, 241, 0.84)');
    bellGrad.addColorStop(1, 'rgba(49, 46, 129, 0.9)');
    ctx.fillStyle = bellGrad;
    ctx.strokeStyle = 'rgba(224, 242, 254, 0.85)';
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.ellipse(0, -3, bellRx, bellRy, 0, Math.PI, Math.PI * 2);
    ctx.quadraticCurveTo(bellRx * 0.5, 6, 0, 4);
    ctx.quadraticCurveTo(-bellRx * 0.5, 6, -bellRx, -3);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Glowing electric gold nucleus inside dome
    const coreGrad = ctx.createRadialGradient(0, -6, 1, 0, -6, 9 + actionFlash * 4);
    coreGrad.addColorStop(0, '#ffffff');
    coreGrad.addColorStop(0.5, '#fef08a');
    coreGrad.addColorStop(1, 'rgba(34, 211, 238, 0)');
    ctx.fillStyle = coreGrad;
    ctx.beginPath();
    ctx.arc(0, -6, 9 + actionFlash * 4, 0, Math.PI * 2);
    ctx.fill();

    // Cute glowing eyes on lower bell
    for (const ex of [-5.5, 5.5]) {
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(ex, -1.5, 2.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(ex + 0.7, -2.3, 1.0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Crackling micro-sparks orbiting dome when attacking
    if (actionFlash > 0.08) {
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 1.8;
      for (let s = 0; s < 3; s++) {
        const a = time * 12 + (s * Math.PI * 2) / 3;
        const r = bellRx + 4;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r * 0.7 - 3);
        ctx.lineTo(Math.cos(a + 0.35) * (r + 5), Math.sin(a + 0.35) * (r + 5) * 0.7 - 3);
        ctx.stroke();
      }
    }
  } else if (kind === 'builder_octopus') {
    // 5) OŚMIORNICA BUDOWLANA — expressive violet octopus, builder hard-hat, waving tentacles, golden wrench
    // 6 animated curling tentacles
    for (let i = 0; i < 6; i++) {
      const spread = (i - 2.5) * 6.4;
      const curl = Math.sin(swimPhase * 1.1 + i * 1.1) * 5.5;
      ctx.strokeStyle = i % 2 === 0 ? '#9333ea' : '#a855f7';
      ctx.lineWidth = 4.6;
      ctx.beginPath();
      ctx.moveTo(spread * 0.55, 6);
      ctx.quadraticCurveTo(spread + curl * 0.5, 14, spread * 1.15 + curl, 21);
      ctx.stroke();
      // Tiny light lavender suction tip
      ctx.fillStyle = '#e9d5ff';
      ctx.beginPath();
      ctx.arc(spread * 1.15 + curl, 21, 1.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Bulbous sculpted octopus head/mantle
    const headGrad = ctx.createRadialGradient(-4, -9, 2, 0, -3, 19);
    headGrad.addColorStop(0, '#e9d5ff');
    headGrad.addColorStop(0.42, '#a855f7');
    headGrad.addColorStop(0.85, '#7e22ce');
    headGrad.addColorStop(1, '#581c87');
    ctx.fillStyle = headGrad;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, -3, 16, 14.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Golden builder hard-hat with glowing repair headlamp
    const hatGrad = ctx.createLinearGradient(0, -23, 0, -10);
    hatGrad.addColorStop(0, '#fef08a');
    hatGrad.addColorStop(0.55, '#facc15');
    hatGrad.addColorStop(1, '#d97706');
    ctx.fillStyle = hatGrad;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(0, -12, 15.5, 9.5, 0, Math.PI, Math.PI * 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Hard-hat brim
    ctx.beginPath();
    ctx.ellipse(1, -12, 18, 3.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Headlamp jewel
    ctx.fillStyle = actionFlash > 0.1 ? '#4ade80' : '#bae6fd';
    ctx.beginPath();
    ctx.arc(5, -16.5, 2.8, 0, Math.PI * 2);
    ctx.fill();

    // Big friendly expressive eyes
    for (const ex of [-4.5, 6]) {
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(ex, -1.5, 4.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(ex + 1.1, -1.5, 2.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(ex + 1.7, -2.5, 0.9, 0, Math.PI * 2);
      ctx.fill();
    }

    // Coral-gold builder wrench held by front tentacle (swings when repairing/shooting!)
    ctx.save();
    ctx.translate(15, 4);
    ctx.rotate(-0.45 + Math.sin(swimPhase * 1.4) * 0.25 - actionFlash * 0.85);
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 3.8;
    ctx.beginPath();
    ctx.moveTo(0, 6);
    ctx.lineTo(0, -10);
    ctx.stroke();
    // Wrench C-head
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(0, -12, 4.4, 0.35 * Math.PI, 2.15 * Math.PI);
    ctx.stroke();
    ctx.restore();
  } else if (kind === 'sniper_seahorse') {
    // 6) KONIK MORSKI SNAJPER — armored emerald seahorse, fluttering dorsal fin, monocle scope, pearl snout
    const recoil = actionFlash * 4;
    const tailCurl = Math.sin(swimPhase * 1.05) * 0.18;

    // Rapid fluttering translucent emerald dorsal fin
    ctx.save();
    ctx.translate(-9, -1);
    ctx.rotate(fastFlutter * 0.42);
    ctx.fillStyle = 'rgba(110, 231, 183, 0.78)';
    ctx.strokeStyle = '#065f46';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(0, -6);
    ctx.quadraticCurveTo(-12, -4, -10, 3);
    ctx.quadraticCurveTo(-4, 6, 0, 5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Curled prehensile seahorse tail
    ctx.save();
    ctx.translate(-2, 11);
    ctx.rotate(tailCurl);
    ctx.strokeStyle = '#059669';
    ctx.lineWidth = 5.5;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-5, 11, 6, 15, 7, 9);
    ctx.stroke();
    ctx.strokeStyle = '#34d399';
    ctx.lineWidth = 2.4;
    ctx.stroke();
    ctx.restore();

    // Armored S-curved seahorse chest & neck
    const bodyGrad = ctx.createLinearGradient(-10, -14, 12, 14);
    bodyGrad.addColorStop(0, '#6ee7b7');
    bodyGrad.addColorStop(0.45, '#10b981');
    bodyGrad.addColorStop(1, '#065f46');
    ctx.fillStyle = bodyGrad;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.moveTo(-2, -16);
    ctx.bezierCurveTo(10, -14, 12, -2, 6, 8);
    ctx.bezierCurveTo(2, 14, -6, 14, -8, 6);
    ctx.bezierCurveTo(-10, -2, -8, -12, -2, -16);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Golden segmented belly ribs
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 1.6;
    for (const ry of [-4, 1, 6]) {
      ctx.beginPath();
      ctx.moveTo(-1, ry);
      ctx.quadraticCurveTo(4, ry + 1, 7.5, ry - 1);
      ctx.stroke();
    }

    // Seahorse head + gilded crown crest
    ctx.fillStyle = '#10b981';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(2 - recoil * 0.4, -13, 8.5, 7, -0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Crown spines
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.moveTo(-3 - recoil * 0.4, -18);
    ctx.lineTo(-1 - recoil * 0.4, -24);
    ctx.lineTo(2 - recoil * 0.4, -19);
    ctx.lineTo(5 - recoil * 0.4, -23);
    ctx.lineTo(6 - recoil * 0.4, -17);
    ctx.closePath();
    ctx.fill();

    // Elongated pearl sniper snout barrel
    const snoutGrad = ctx.createLinearGradient(8, -13, 24, -13);
    snoutGrad.addColorStop(0, '#10b981');
    snoutGrad.addColorStop(0.65, '#facc15');
    snoutGrad.addColorStop(1, '#fef08a');
    ctx.fillStyle = snoutGrad;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(8 - recoil, -15.5);
    ctx.lineTo(23 - recoil, -14.2);
    ctx.lineTo(23 - recoil, -10.8);
    ctx.lineTo(8 - recoil, -9.8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Muzzle pearl glint
    if (actionFlash > 0.08) {
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(24 - recoil, -12.5, 4.8 * actionFlash + 2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Tactical golden sniper monocle scope eye
    ctx.fillStyle = '#fef08a';
    ctx.strokeStyle = '#b45309';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(4 - recoil * 0.4, -13.5, 4.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(4.8 - recoil * 0.4, -13.5, 1.7, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // 7) ŻÓŁW MORSKI BASTION (turtle_artillery) — sweeping flippers, hexagonal armored shell, twin coral mortars
    const strokeAngle = Math.sin(swimPhase * 0.95) * 0.42;

    // Wide sweeping front sea-turtle flippers
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.translate(4, side * 12);
      ctx.rotate(side * (0.28 + strokeAngle));
      const flipGrad = ctx.createLinearGradient(0, 0, -10, side * 14);
      flipGrad.addColorStop(0, '#2dd4bf');
      flipGrad.addColorStop(1, '#0f766e');
      ctx.fillStyle = flipGrad;
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.ellipse(-2, side * 9, 12.5, 5.2, side * 1.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // Smaller steering hind flippers
      ctx.save();
      ctx.translate(-15, side * 9);
      ctx.rotate(side * (-0.3 - strokeAngle * 0.45));
      ctx.fillStyle = '#0d9488';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(-5, side * 3, 7, 3.6, side * 0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Wise determined turtle head extending forward
    ctx.fillStyle = '#2dd4bf';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(20, 0, 8.2, 6.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Turtle eyes
    for (const ey of [-3.2, 3.2]) {
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(23, ey, 1.7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(23.5, ey - 0.6, 0.7, 0, Math.PI * 2);
      ctx.fill();
    }

    // Domed teal-emerald armored shell with amber rim
    const shellGrad = ctx.createRadialGradient(-2, -4, 3, -1, 0, 21);
    shellGrad.addColorStop(0, '#5eead4');
    shellGrad.addColorStop(0.5, '#0d9488');
    shellGrad.addColorStop(0.88, '#115e59');
    shellGrad.addColorStop(1, '#134e4a');
    ctx.fillStyle = shellGrad;
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(-1, 0, 18.5, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Hexagonal central scute pattern on shell
    ctx.strokeStyle = 'rgba(254, 240, 138, 0.52)';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    for (let h = 0; h < 6; h++) {
      const ha = (h * Math.PI) / 3;
      const hx = -1 + Math.cos(ha) * 7.5;
      const hy = Math.sin(ha) * 6.2;
      if (h === 0) ctx.moveTo(hx, hy);
      else ctx.lineTo(hx, hy);
    }
    ctx.closePath();
    ctx.stroke();

    // Twin bronze-coral artillery mortar barrels mounted atop shell
    const mortarRecoil = actionFlash * 4.5;
    for (const my of [-5.5, 5.5]) {
      ctx.fillStyle = '#ea580c';
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.6;
      roundedRectPath(ctx, -6 - mortarRecoil, my - 2.6, 16, 5.2, 2.2);
      ctx.fill();
      ctx.stroke();

      // Golden barrel muzzle ring
      ctx.fillStyle = '#fde047';
      ctx.fillRect(7 - mortarRecoil, my - 2.9, 3.2, 5.8);

      if (actionFlash > 0.08) {
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.arc(12 - mortarRecoil, my, 4.2 * actionFlash + 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  ctx.restore(); // exit character local transform

  // Subtle floating rank stars beneath the living character (no bubble, no heavy frame)
  if (showRankStars) {
    const stars = '★'.repeat(Math.max(1, Math.min(3, rank)));
    ctx.font = '800 9.5px "Nunito", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(2, 12, 27, 0.72)';
    ctx.fillText(stars, 0.6, 26.8);
    ctx.fillStyle = '#fef08a';
    ctx.fillText(stars, 0, 26);
  }

  ctx.restore();
}

function drawBattleAllies(
  ctx: CanvasRenderingContext2D,
  allies: ActiveBattleAlly[],
  time: number
): void {
  for (const ally of allies) {
    drawBattleAllyModel(
      ctx,
      ally.kind,
      ally.x,
      ally.y,
      ally.angle,
      ally.swimPhase,
      ally.actionFlash,
      ally.rank,
      time
    );
  }
}

/* ============================================================================
   WINTER HOLIDAY EVENT ("LODOWA JAZDA") — ICE RINK, FESTIVE LIGHTS & SNOWFALL
   ============================================================================ */

function drawIceBloodSmears(
  ctx: CanvasRenderingContext2D,
  smears: IceBloodSmear[]
): void {
  if (smears.length === 0) return;
  ctx.save();
  for (const s of smears) {
    ctx.save();
    ctx.translate(s.x, s.y);
    ctx.rotate(s.angle);

    if (s.kind === 'streak') {
      // Elongated brushed crimson skid smear dragged across the ice by a sliding fish
      const grad = ctx.createLinearGradient(-s.radiusX, 0, s.radiusX, 0);
      grad.addColorStop(0, `rgba(153, 27, 27, ${s.alpha * 0.14})`);
      grad.addColorStop(0.32, `rgba(185, 28, 28, ${s.alpha * 0.78})`);
      grad.addColorStop(0.75, `rgba(220, 38, 38, ${s.alpha * 0.62})`);
      grad.addColorStop(1, `rgba(127, 29, 29, ${s.alpha * 0.08})`);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(0, 0, s.radiusX, s.radiusY, 0, 0, Math.PI * 2);
      ctx.fill();

      // Secondary parallel fin-scrape thin crimson smear lines
      ctx.strokeStyle = `rgba(153, 27, 27, ${s.alpha * 0.45})`;
      ctx.lineWidth = Math.max(1.2, s.radiusY * 0.34);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-s.radiusX * 0.85, -s.radiusY * 0.48);
      ctx.lineTo(s.radiusX * 0.72, -s.radiusY * 0.38);
      ctx.moveTo(-s.radiusX * 0.72, s.radiusY * 0.48);
      ctx.lineTo(s.radiusX * 0.82, s.radiusY * 0.34);
      ctx.stroke();
    } else {
      // Organic crimson blood puddle resting on the pale frozen ice surface
      const grad = ctx.createRadialGradient(
        -s.radiusX * 0.12,
        -s.radiusY * 0.12,
        Math.max(1, s.radiusY * 0.12),
        0,
        0,
        Math.max(s.radiusX, s.radiusY)
      );
      grad.addColorStop(0, `rgba(127, 29, 29, ${s.alpha * 0.94})`);
      grad.addColorStop(0.55, `rgba(185, 28, 28, ${s.alpha * 0.84})`);
      grad.addColorStop(0.85, `rgba(220, 38, 38, ${s.alpha * 0.56})`);
      grad.addColorStop(1, 'rgba(220, 38, 38, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(0, 0, s.radiusX, s.radiusY, 0, 0, Math.PI * 2);
      ctx.fill();

      // Organic outer splatter lobes
      const lobeOffset = (s.seed % 1) * Math.PI;
      ctx.fillStyle = `rgba(185, 28, 28, ${s.alpha * 0.62})`;
      ctx.beginPath();
      ctx.ellipse(
        Math.cos(lobeOffset) * s.radiusX * 0.62,
        Math.sin(lobeOffset) * s.radiusY * 0.55,
        s.radiusX * 0.34,
        s.radiusY * 0.28,
        lobeOffset,
        0,
        Math.PI * 2
      );
      ctx.fill();

      // Wet icy specular highlight glint on top of the frozen blood puddle
      ctx.fillStyle = `rgba(255, 228, 230, ${s.alpha * 0.28})`;
      ctx.beginPath();
      ctx.ellipse(
        -s.radiusX * 0.25,
        -s.radiusY * 0.26,
        s.radiusX * 0.22,
        s.radiusY * 0.12,
        -0.3,
        0,
        Math.PI * 2
      );
      ctx.fill();
    }

    ctx.restore();
  }
  ctx.restore();
}

function drawIceRinkBackdrop(
  ctx: CanvasRenderingContext2D,
  metrics: ArenaMetrics,
  time: number
): void {
  const { width, height } = metrics;

  // Crisp shimmering arctic ice rink gradient
  const grad = ctx.createLinearGradient(0, 0, 0, height);
  grad.addColorStop(0, '#0f3b68');
  grad.addColorStop(0.18, '#38bdf8');
  grad.addColorStop(0.5, '#bae6fd');
  grad.addColorStop(0.84, '#e0f2fe');
  grad.addColorStop(1, '#cffafe');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Festive Northern Lights (Aurora) ribbon across the top horizon
  ctx.save();
  const auroraGrad = ctx.createLinearGradient(0, 0, width, height * 0.24);
  auroraGrad.addColorStop(0, 'rgba(52, 211, 153, 0.22)');
  auroraGrad.addColorStop(0.5, 'rgba(56, 189, 248, 0.20)');
  auroraGrad.addColorStop(1, 'rgba(244, 114, 182, 0.18)');
  ctx.fillStyle = auroraGrad;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(width, 0);
  ctx.lineTo(width, height * 0.19 + Math.sin(time * 0.9) * 16);
  ctx.bezierCurveTo(
    width * 0.68,
    height * 0.24 + Math.cos(time * 1.1) * 18,
    width * 0.32,
    height * 0.14 + Math.sin(time * 0.8) * 18,
    0,
    height * 0.21
  );
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Glossy diagonal ice-rink surface reflections
  ctx.save();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.24)';
  for (let i = 0; i < 4; i++) {
    const sx = ((i * 290 + time * 10) % (width + 260)) - 130;
    ctx.beginPath();
    ctx.moveTo(sx, 0);
    ctx.lineTo(sx + 68, 0);
    ctx.lineTo(sx - 120, height);
    ctx.lineTo(sx - 188, height);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // Rink center decorative snowflake emblem etched into the ice
  const cx = width / 2;
  const cy = height * 0.48;
  const r = Math.min(width, height) * 0.17;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = 'rgba(14, 116, 144, 0.16)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.62, 0, Math.PI * 2);
  ctx.stroke();
  for (let arm = 0; arm < 6; arm++) {
    const a = (arm * Math.PI) / 3 + time * 0.04;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a) * r * 0.85, Math.sin(a) * r * 0.85);
    ctx.stroke();
  }
  ctx.restore();

  // Subtle crisscrossed skate blade scratch marks on the frozen surface
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
  ctx.lineWidth = 1.4;
  for (let i = 0; i < 14; i++) {
    const x0 = ((i * 157) % (width - 100)) + 50;
    const y0 = ((i * 113 + 80) % (metrics.fortressWallY - 120)) + 60;
    ctx.beginPath();
    ctx.arc(x0, y0, 32 + (i % 4) * 14, (i * 0.7) % Math.PI, (i * 0.7) % Math.PI + 1.3);
    ctx.stroke();
  }
  ctx.restore();
}

function drawIceCorridorWalls(
  ctx: CanvasRenderingContext2D,
  metrics: ArenaMetrics,
  time: number
): void {
  const { width, height, corridorLeft, corridorRight } = metrics;
  const bulbColors = ['#ef4444', '#facc15', '#22c55e', '#38bdf8', '#f472b6'];

  // Left & Right snow-packed glacial banks
  for (const side of ['left', 'right'] as const) {
    const isLeft = side === 'left';
    const x0 = isLeft ? 0 : corridorRight;
    const w = isLeft ? corridorLeft : width - corridorRight;
    const bankGrad = ctx.createLinearGradient(x0, 0, x0 + w, 0);
    if (isLeft) {
      bankGrad.addColorStop(0, '#0c4a6e');
      bankGrad.addColorStop(0.7, '#38bdf8');
      bankGrad.addColorStop(1, '#f0f9ff');
    } else {
      bankGrad.addColorStop(0, '#f0f9ff');
      bankGrad.addColorStop(0.3, '#38bdf8');
      bankGrad.addColorStop(1, '#0c4a6e');
    }
    ctx.fillStyle = bankGrad;
    ctx.fillRect(x0, 0, w, height);

    // Candy-cane striped wooden rink rail edge
    const railX = isLeft ? corridorLeft - 7 : corridorRight;
    const stripeH = 18;
    for (let y = 0; y < metrics.fortressWallY; y += stripeH) {
      ctx.fillStyle = Math.floor(y / stripeH) % 2 === 0 ? '#dc2626' : '#ffffff';
      ctx.fillRect(railX, y, 7, stripeH);
    }
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.6;
    ctx.strokeRect(railX, 0, 7, metrics.fortressWallY);

    // String of twinkling Christmas fairy lights running down each side
    const lightX = isLeft ? corridorLeft + 3 : corridorRight - 3;
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.5)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(lightX, 0);
    ctx.lineTo(lightX, metrics.fortressWallY);
    ctx.stroke();

    let idx = isLeft ? 0 : 2;
    for (let y = 26; y < metrics.fortressWallY - 14; y += 44) {
      const col = bulbColors[idx % bulbColors.length];
      const twinkle = 0.55 + Math.sin(time * 5.2 + idx * 1.4) * 0.45;
      ctx.save();
      ctx.fillStyle = col;
      ctx.globalAlpha = 0.28 * twinkle;
      ctx.beginPath();
      ctx.arc(lightX, y, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 0.95;
      ctx.beginPath();
      ctx.arc(lightX, y, 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(lightX - 1, y - 1, 1.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      idx++;
    }
  }
}

function drawIceFortress(
  ctx: CanvasRenderingContext2D,
  metrics: ArenaMetrics,
  hp: number,
  maxHp: number,
  hitFlash: number,
  healFlash: number,
  time: number
): void {
  const { width, height, fortressWallY } = metrics;
  const wallH = height - fortressWallY;

  ctx.save();
  // Festive Frosted Ice Castle Wall Base
  const wallGrad = ctx.createLinearGradient(0, fortressWallY, 0, height);
  wallGrad.addColorStop(0, '#e0f2fe');
  wallGrad.addColorStop(0.28, '#38bdf8');
  wallGrad.addColorStop(1, '#0c4a6e');
  ctx.fillStyle = wallGrad;
  ctx.fillRect(0, fortressWallY, width, wallH);

  // Scalloped fluffy snowbank topping along the fortress crest
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(0, fortressWallY + 14);
  for (let x = 0; x <= width + 36; x += 36) {
    ctx.quadraticCurveTo(x + 18, fortressWallY - 8, x + 36, fortressWallY + 10);
  }
  ctx.lineTo(width, fortressWallY + 22);
  ctx.lineTo(0, fortressWallY + 22);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#7dd3fc';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Green pine garland draped along the snow wall with twinkling holiday bulbs
  const bulbColors = ['#ef4444', '#facc15', '#38bdf8', '#f472b6'];
  ctx.strokeStyle = '#15803d';
  ctx.lineWidth = 7;
  ctx.beginPath();
  for (let x = 0; x < width; x += 72) {
    ctx.moveTo(x, fortressWallY + 14);
    ctx.quadraticCurveTo(x + 36, fortressWallY + 34, x + 72, fortressWallY + 14);
  }
  ctx.stroke();

  let bIdx = 0;
  for (let x = 36; x < width; x += 72) {
    const col = bulbColors[bIdx % bulbColors.length];
    const glow = 0.6 + Math.sin(time * 5.6 + bIdx * 1.1) * 0.4;
    ctx.fillStyle = col;
    ctx.globalAlpha = 0.35 * glow;
    ctx.beginPath();
    ctx.arc(x, fortressWallY + 26, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.beginPath();
    ctx.arc(x, fortressWallY + 26, 4.2, 0, Math.PI * 2);
    ctx.fill();
    bIdx++;
  }

  // Cute wrapped Christmas Gift Boxes lining the fortress base!
  const giftColors = [
    { box: '#dc2626', ribbon: '#facc15' },
    { box: '#16a34a', ribbon: '#ffffff' },
    { box: '#2563eb', ribbon: '#fde047' },
    { box: '#db2777', ribbon: '#ffffff' },
  ];
  for (let gx = 54, i = 0; gx < width - 54; gx += 126, i++) {
    const gc = giftColors[i % giftColors.length];
    const gy = fortressWallY + Math.min(40, wallH * 0.42);
    ctx.fillStyle = gc.box;
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2;
    roundedRectPath(ctx, gx - 13, gy, 26, 22, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = gc.ribbon;
    ctx.fillRect(gx - 2.5, gy, 5, 22);
    ctx.fillRect(gx - 13, gy + 8, 26, 4.5);
  }

  // Hit / Heal feedback flash
  if (hitFlash > 0) {
    ctx.fillStyle = `rgba(244, 63, 94, ${Math.min(0.45, hitFlash * 0.45)})`;
    ctx.fillRect(0, fortressWallY, width, wallH);
  } else if (healFlash > 0) {
    ctx.fillStyle = `rgba(74, 222, 128, ${Math.min(0.38, healFlash * 0.38)})`;
    ctx.fillRect(0, fortressWallY, width, wallH);
  }

  // Subtle HP crack indicator when fortress gets damaged
  if (hp / Math.max(1, maxHp) < 0.5) {
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.38)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(width * 0.35, fortressWallY + 18);
    ctx.lineTo(width * 0.38, fortressWallY + 38);
    ctx.lineTo(width * 0.34, fortressWallY + 56);
    ctx.stroke();
  }
  ctx.restore();
}

function drawMiniSantaHat(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale = 1,
  rot = 0
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#dc2626';
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(-10, 4);
  ctx.quadraticCurveTo(0, -14, 12, -2);
  ctx.lineTo(10, 4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Fluffy brim
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.ellipse(0, 4.5, 11.5, 3.6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Pom-pom
  ctx.beginPath();
  ctx.arc(12.5, -2.5, 3.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawIceSlidingEnemyWrapper(
  ctx: CanvasRenderingContext2D,
  e: Enemy,
  time: number
): void {
  const slideVx = e.iceSlideVx ?? 0;
  const wobble = Math.sin(e.iceWobble ?? time * 5 + e.phase) * 0.16;
  const tilt = Math.max(-0.42, Math.min(0.42, slideVx / 260)) + wobble + (e.iceSpin ?? 0);

  // Icy skate shadow & twin frost skid lines behind the sliding enemy
  ctx.save();
  ctx.translate(e.x, e.y);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-e.radius * 0.35, -e.radius * 0.4);
  ctx.lineTo(-e.radius * 0.35 - slideVx * 0.18, -e.radius * 1.45);
  ctx.moveTo(e.radius * 0.35, -e.radius * 0.4);
  ctx.lineTo(e.radius * 0.35 - slideVx * 0.18, -e.radius * 1.45);
  ctx.stroke();
  ctx.fillStyle = 'rgba(14, 116, 144, 0.22)';
  ctx.beginPath();
  ctx.ellipse(0, e.radius * 0.55, e.radius * 0.85, e.radius * 0.34, 0, 0, Math.PI * 2);
  ctx.fill();

  // Tilted, sliding enemy + festive mini Santa hat!
  ctx.rotate(tilt);
  ctx.translate(-e.x, -e.y);
  drawEnemy(ctx, e, time);
  drawMiniSantaHat(
    ctx,
    e.x,
    e.y - e.radius * 0.72,
    Math.max(0.65, Math.min(1.25, e.radius / 20)),
    -tilt * 0.35
  );
  ctx.restore();
}

function drawFallingSnowOverlay(
  ctx: CanvasRenderingContext2D,
  metrics: ArenaMetrics,
  time: number
): void {
  const { width, height } = metrics;
  const flakeCount = 72;
  ctx.save();
  for (let i = 0; i < flakeCount; i++) {
    const seed = i * 197.31;
    const layer = i % 3; // 0 = far/small, 1 = mid, 2 = near/large
    const speedY = 38 + layer * 28 + (i % 7) * 5;
    const radius = 1.6 + layer * 1.35;
    const baseX = (seed * 13.7) % width;
    const sway = Math.sin(time * (1.1 + layer * 0.4) + seed) * (18 + layer * 10);
    const x = ((baseX + sway + time * (10 + layer * 6)) % (width + 40) + (width + 40)) % (width + 40) - 20;
    const y = ((seed * 7.3 + time * speedY) % (height + 30)) - 15;

    ctx.fillStyle = layer === 2 ? 'rgba(255, 255, 255, 0.92)' : 'rgba(240, 249, 255, 0.72)';
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();

    // Crisp 6-point sparkle on the biggest foreground flakes
    if (layer === 2 && i % 2 === 0) {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.78)';
      ctx.lineWidth = 1.1;
      const arm = radius * 1.55;
      ctx.beginPath();
      ctx.moveTo(x - arm, y);
      ctx.lineTo(x + arm, y);
      ctx.moveTo(x, y - arm);
      ctx.lineTo(x, y + arm);
      ctx.stroke();
    }
  }
  ctx.restore();
}

/**
 * Chapter 2 — Crazy Dolphin & Cyber Dolphin enemies (swimming downward toward the reef).
 * Stylized 2026 Pixar-inspired expressive marine raiders with swirling manic eyes / cyber visor.
 */
function drawCrazyDolphinDown(
  ctx: CanvasRenderingContext2D,
  e: Enemy,
  time: number
): void {
  const isCyber = e.kind === 'cyber_dolphin';
  const r = e.radius;
  const wag = Math.sin(time * (isCyber ? 10 : 14) + e.phase) * 0.22;
  const finFlutter = Math.sin(time * 12 + e.phase) * 0.25;

  ctx.save();
  ctx.translate(e.x, e.y);

  // Subtle velocity aura
  ctx.save();
  ctx.globalAlpha = isCyber ? 0.28 : 0.2;
  ctx.fillStyle = isCyber ? '#22d3ee' : '#38bdf8';
  ctx.beginPath();
  ctx.ellipse(0, -r * 0.2, r * 1.15, r * 1.32, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Tail fluke (top, since swimming downward)
  ctx.save();
  ctx.translate(0, -r * 0.95);
  ctx.rotate(wag);
  ctx.fillStyle = isCyber ? '#0e7490' : '#0284c7';
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(0, 2);
  ctx.quadraticCurveTo(-r * 0.72, -r * 0.22, -r * 0.56, -r * 0.52);
  ctx.quadraticCurveTo(-r * 0.16, -r * 0.26, 0, -r * 0.34);
  ctx.quadraticCurveTo(r * 0.16, -r * 0.26, r * 0.56, -r * 0.52);
  ctx.quadraticCurveTo(r * 0.72, -r * 0.22, 0, 2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Pectoral side fins
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(side * r * 0.58, -r * 0.05);
    ctx.rotate(side * (0.35 + finFlutter));
    ctx.fillStyle = isCyber ? '#155e75' : '#0369a1';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.14);
    ctx.quadraticCurveTo(side * r * 0.52, -r * 0.02, side * r * 0.44, r * 0.36);
    ctx.quadraticCurveTo(side * r * 0.16, r * 0.24, 0, r * 0.14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Torpedo dolphin body
  const bodyGrad = ctx.createLinearGradient(-r * 0.7, -r, r * 0.7, r);
  if (isCyber) {
    bodyGrad.addColorStop(0, '#0f172a');
    bodyGrad.addColorStop(0.45, '#1e3a5f');
    bodyGrad.addColorStop(1, '#38bdf8');
  } else {
    bodyGrad.addColorStop(0, '#0284c7');
    bodyGrad.addColorStop(0.5, '#38bdf8');
    bodyGrad.addColorStop(1, '#bae6fd');
  }
  ctx.fillStyle = bodyGrad;
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(0, -r * 1.05);
  ctx.bezierCurveTo(r * 0.78, -r * 0.72, r * 0.72, r * 0.42, r * 0.28, r * 0.78);
  // Dolphin snout / rostrum pointing down
  ctx.quadraticCurveTo(r * 0.18, r * 1.18, 0, r * 1.24);
  ctx.quadraticCurveTo(-r * 0.18, r * 1.18, -r * 0.28, r * 0.78);
  ctx.bezierCurveTo(-r * 0.72, r * 0.42, -r * 0.78, -r * 0.72, 0, -r * 1.05);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Pale belly highlight
  ctx.fillStyle = isCyber ? 'rgba(186, 230, 253, 0.32)' : 'rgba(240, 249, 255, 0.58)';
  ctx.beginPath();
  ctx.ellipse(0, r * 0.12, r * 0.34, r * 0.56, 0, 0, Math.PI * 2);
  ctx.fill();

  // Dorsal fin ridge on back
  ctx.fillStyle = isCyber ? '#f43f5e' : '#0369a1';
  ctx.beginPath();
  ctx.moveTo(-r * 0.12, -r * 0.52);
  ctx.lineTo(0, -r * 0.85);
  ctx.lineTo(r * 0.12, -r * 0.52);
  ctx.closePath();
  ctx.fill();

  // Armored cyber plates & glowing sonic core OR wild manic eyes
  if (isCyber) {
    ctx.strokeStyle = '#22d3ee';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-r * 0.46, -r * 0.18);
    ctx.lineTo(r * 0.46, -r * 0.18);
    ctx.moveTo(-r * 0.42, r * 0.12);
    ctx.lineTo(r * 0.42, r * 0.12);
    ctx.stroke();

    // Glowing red-cyan cyber visor
    ctx.fillStyle = '#0f172a';
    roundedRectPath(ctx, -r * 0.48, r * 0.24, r * 0.96, r * 0.28, 5);
    ctx.fill();
    const pulse = 0.7 + Math.sin(time * 9 + e.phase) * 0.3;
    ctx.fillStyle = `rgba(244, 63, 94, ${pulse})`;
    roundedRectPath(ctx, -r * 0.38, r * 0.31, r * 0.76, r * 0.14, 4);
    ctx.fill();
  } else {
    // Crazy mismatched swirling manic eyes!
    const leftR = r * 0.2;
    const rightR = r * 0.16;
    ctx.fillStyle = '#fef08a';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(-r * 0.25, r * 0.35, leftR, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(r * 0.24, r * 0.38, rightR, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Goofy jittering pupils
    const jx = Math.sin(time * 16 + e.phase) * 1.8;
    const jy = Math.cos(time * 13 + e.phase) * 1.6;
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.arc(-r * 0.25 + jx, r * 0.36 + jy, r * 0.08, 0, Math.PI * 2);
    ctx.arc(r * 0.24 - jx, r * 0.38 - jy, r * 0.07, 0, Math.PI * 2);
    ctx.fill();

    // Cheeky shark-tooth grin
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(0, r * 0.62, r * 0.24, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  }

  // Hit flash overlay
  if (e.hitFlash > 0) {
    ctx.globalAlpha = Math.min(0.6, e.hitFlash * 0.6);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 0.82, r * 1.12, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}



