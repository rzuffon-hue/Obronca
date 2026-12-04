import { BASE_SKIN_DEFS, BASE_TIER_VISUALS, PIXAR_MODELS } from './base';
import { PUZZLE_ARTWORK_URLS } from './puzzle';

const MENU_IMAGE_URLS = [
  '/src/assets/images/menu_panorama_2026_1796206386278.jpg',
  '/src/assets/images/menu_story_map_bg_1796206386535.jpg',
  '/src/assets/images/pixar_cover_hero_1796124238570.jpg',
  '/src/assets/images/pixar_stage1_fortress_1796124239693.jpg',
  '/src/assets/images/pixar_stage2_shipwreck_1796124243291.jpg',
  '/src/assets/images/pixar_stage3_volcano_1796124241931.jpg',
  '/src/assets/images/pixar_stage4_kelp_1796124242011.jpg',
  '/src/assets/images/stage_ch2_dolphins_1796385195425.jpg',
  '/src/assets/images/world_ocean_floor_tile_1796213389064.jpg',
];

export const ALL_APP_IMAGE_URLS: string[] = Array.from(
  new Set([
    ...MENU_IMAGE_URLS,
    ...Object.values(BASE_TIER_VISUALS).map((t) => t.imageSrc),
    ...Object.values(BASE_SKIN_DEFS).map((s) => s.imageSrc),
    PIXAR_MODELS.heroFish,
    PIXAR_MODELS.baseHubBg,
    PIXAR_MODELS.baseSanctuaryMap,
    ...Object.values(PUZZLE_ARTWORK_URLS),
    ...Object.values(PIXAR_MODELS.allies),
    ...Object.values(PIXAR_MODELS.buildings),
    ...Object.values(PIXAR_MODELS.decorations),
    '/src/assets/images/card_frost_santa_shark_1796374626410.jpg',
    '/src/assets/images/card_ice_leviathan_1796374627332.jpg',
  ])
);

const preloadedImageCache = new Map<string, HTMLImageElement>();

function preloadSingleImage(url: string): Promise<void> {
  if (preloadedImageCache.has(url)) {
    return Promise.resolve();
  }

  return new Promise<void>((resolve) => {
    const img = new Image();
    img.decoding = 'async';
    img.referrerPolicy = 'no-referrer';

    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      resolve();
    };

    const timer = window.setTimeout(finish, 9000);

    img.onload = () => {
      preloadedImageCache.set(url, img);
      if (typeof img.decode === 'function') {
        img
          .decode()
          .then(finish)
          .catch(finish);
      } else {
        finish();
      }
    };
    img.onerror = finish;
    img.src = url;
  });
}

/**
 * Preloads & decodes every image asset used in Coral Bastion before revealing the app,
 * invoking `onProgress(loaded, total)` as each graphic completes.
 */
export async function preloadAllAppImages(
  onProgress?: (loaded: number, total: number) => void
): Promise<void> {
  const urls = ALL_APP_IMAGE_URLS;
  const total = urls.length;
  if (total === 0) {
    onProgress?.(1, 1);
    return;
  }

  let loaded = 0;
  onProgress?.(0, total);

  await Promise.all(
    urls.map((url) =>
      preloadSingleImage(url).finally(() => {
        loaded += 1;
        onProgress?.(loaded, total);
      })
    )
  );
}
