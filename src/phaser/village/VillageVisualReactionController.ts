import type { Scene } from "phaser";
import {
  VILLAGE_VISUAL_ASSET_MANIFEST,
  type VillageVisualAssetManifestEntry
} from "../../village/visualAssetManifest";
import { getVillageVisualTransitionKeys } from "../../village/visualState";
import type {
  VillageAssetId,
  VillageTransitionKey,
  VillageVisualState
} from "../../village/visualTypes";
import {
  VILLAGE_SCENE_HEIGHT,
  VILLAGE_SCENE_WIDTH
} from "../../village/sceneDimensions";

export interface VillageVisualReactionController {
  readonly currentHash: string | null;
  applyVisualState(next: VillageVisualState): void;
  destroy(): void;
}

export interface VillageManifestTextureRegistration {
  readonly assetId: VillageAssetId;
  readonly key: string;
  readonly path: string;
}

const MANIFEST_TEXTURE_URLS = {
  "visuals/generated/buildings/glowhouse_t3.png": new URL(
    "../../../visuals/generated/buildings/glowhouse_t3.png",
    import.meta.url
  ).href,
  "visuals/generated/buildings/lantern_gate_t3.png": new URL(
    "../../../visuals/generated/buildings/lantern_gate_t3.png",
    import.meta.url
  ).href,
  "visuals/generated/buildings/project_board_t3.png": new URL(
    "../../../visuals/generated/buildings/project_board_t3.png",
    import.meta.url
  ).href,
  "visuals/generated/buildings/solder_nook_t3.png": new URL(
    "../../../visuals/generated/buildings/solder_nook_t3.png",
    import.meta.url
  ).href,
  "visuals/generated/lighting/beacon_warm_pool.png": new URL(
    "../../../visuals/generated/lighting/beacon_warm_pool.png",
    import.meta.url
  ).href,
  "visuals/generated/lighting/skylights_lane_reflection.png": new URL(
    "../../../visuals/generated/lighting/skylights_lane_reflection.png",
    import.meta.url
  ).href,
  "visuals/generated/seals/seal_01_leafline.png": new URL(
    "../../../visuals/generated/seals/seal_01_leafline.png",
    import.meta.url
  ).href,
  "visuals/generated/seals/seal_02_circuit.png": new URL(
    "../../../visuals/generated/seals/seal_02_circuit.png",
    import.meta.url
  ).href,
  "visuals/generated/seals/seal_03_rainstar.png": new URL(
    "../../../visuals/generated/seals/seal_03_rainstar.png",
    import.meta.url
  ).href
} as const satisfies Readonly<Record<string, string>>;
const MANIFEST_TEXTURE_URL_MAP: Readonly<Record<string, string>> =
  MANIFEST_TEXTURE_URLS;
const NON_ALPHA_CLEAN_BUILDING_TEXTURE_PATHS = new Set<string>([
  "visuals/generated/buildings/glowhouse_t3.png",
  "visuals/generated/buildings/lantern_gate_t3.png",
  "visuals/generated/buildings/project_board_t3.png",
  "visuals/generated/buildings/solder_nook_t3.png"
]);

export function getVillageReducedMotionPreference(): boolean {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function getVillageManifestTextureKey(assetId: VillageAssetId): string {
  return `village-asset:${assetId}`;
}

export function registerManifestTextures(
  scene: Scene,
  manifest: Readonly<Record<VillageAssetId, VillageVisualAssetManifestEntry>> =
    VILLAGE_VISUAL_ASSET_MANIFEST,
  resolvePath: (path: string) => string = (path) => path
): readonly VillageManifestTextureRegistration[] {
  const registered: VillageManifestTextureRegistration[] = [];

  for (const [assetId, entry] of Object.entries(manifest) as Array<
    [VillageAssetId, VillageVisualAssetManifestEntry]
  >) {
    if (entry.path === "new" || entry.assetKind === "building_variant") {
      continue;
    }
    const key = getVillageManifestTextureKey(assetId);
    if (scene.textures.exists(key)) continue;
    const path = resolvePath(entry.path);
    scene.load.image(key, path);
    registered.push({ assetId, key, path });
  }

  return registered;
}

function resolveVillageManifestTexturePath(path: string): string {
  return MANIFEST_TEXTURE_URL_MAP[path] ?? path;
}

function shouldRenderManifestImage(
  entry: VillageVisualAssetManifestEntry
): boolean {
  return (
    entry.path !== "new" &&
    entry.assetKind !== "building_variant" &&
    !NON_ALPHA_CLEAN_BUILDING_TEXTURE_PATHS.has(entry.path)
  );
}

export function createVillageVisualReactionController(
  scene: Scene,
  options: {
    readonly layerRootName: "village-visual-reactions";
    readonly reducedMotion: boolean;
  }
): VillageVisualReactionController {
  return new PhaserVillageVisualReactionController(scene, options);
}

class PhaserVillageVisualReactionController
  implements VillageVisualReactionController {
  private root: Phaser.GameObjects.Container;
  private imageLayer: Phaser.GameObjects.Container;
  private images = new Map<VillageAssetId, Phaser.GameObjects.Image>();
  private graphics: Phaser.GameObjects.Graphics;
  private debugLabel: Phaser.GameObjects.Text;
  private previous: VillageVisualState | null = null;

  constructor(
    private readonly scene: Scene,
    private readonly options: {
      readonly layerRootName: "village-visual-reactions";
      readonly reducedMotion: boolean;
    }
  ) {
    this.root = scene.add.container(0, 0).setName(options.layerRootName);
    this.imageLayer = scene.add
      .container(0, 0)
      .setName("village-visual-reactions:images")
      .setDepth(7);
    this.graphics = scene.add.graphics().setDepth(8);
    this.debugLabel = scene.add
      .text(6, 258, "", {
        fontFamily: "monospace",
        fontSize: "10px",
        color: "#79d9ff",
        backgroundColor: "rgba(7, 11, 18, 0.62)",
        padding: { x: 6, y: 3 }
      })
      .setDepth(30)
      .setAlpha(isDevBuild() ? 0.78 : 0);
    this.root.add([this.imageLayer, this.graphics, this.debugLabel]);

    const registrations = registerManifestTextures(
      scene,
      VILLAGE_VISUAL_ASSET_MANIFEST,
      resolveVillageManifestTexturePath
    );
    if (registrations.length > 0) {
      scene.load.once("complete", () => {
        if (this.previous) {
          this.draw(this.previous, []);
        }
      });
      if (!scene.load.isLoading()) {
        scene.load.start();
      }
    }
  }

  get currentHash(): string | null {
    return this.previous?.hash ?? null;
  }

  applyVisualState(next: VillageVisualState): void {
    const changed = this.previous?.hash !== next.hash;
    const transitionKeys = this.previous
      ? getVillageVisualTransitionKeys(this.previous, next)
      : [];
    this.previous = next;
    this.draw(next, transitionKeys);
    this.debugLabel.setText(`village ${next.hash}`);
    if (changed && !this.options.reducedMotion) {
      this.scene.tweens.add({
        targets: this.graphics,
        alpha: { from: 0.52, to: 1 },
        duration: 420,
        ease: "Sine.easeOut"
      });
    }
  }

  destroy(): void {
    this.root.destroy(true);
  }

  private draw(
    visual: VillageVisualState,
    transitionKeys: readonly VillageTransitionKey[]
  ): void {
    const graphics = this.graphics;
    graphics.clear();
    for (const img of this.images.values()) {
      img.setVisible(false);
    }
    this.drawLighting(visual);
    for (const assetId of visual.activeAssetIds) {
      this.drawAsset(assetId, transitionKeys.includes(`asset:${assetId}`));
    }
  }

  private drawLighting(visual: VillageVisualState): void {
    const alpha = visual.ambience.lightingMode === "baselineRain" ? 0 : 0.08;
    if (alpha <= 0) return;
    const color =
      visual.ambience.lightingMode === "postWatershedBlueRim"
        ? 0x79d9ff
        : visual.ambience.lightingMode === "beaconGold"
          ? 0xffca7a
          : 0x84f7d5;
    this.graphics.fillStyle(color, alpha).fillRect(0, 0, VILLAGE_SCENE_WIDTH, VILLAGE_SCENE_HEIGHT);
  }

  private drawAsset(assetId: VillageAssetId, isNew: boolean): void {
    const entry = VILLAGE_VISUAL_ASSET_MANIFEST[assetId];
    const alpha = isNew && !this.options.reducedMotion
      ? Math.min(1, entry.alpha + 0.12)
      : entry.alpha;
    if (shouldRenderManifestImage(entry)) {
      const key = getVillageManifestTextureKey(assetId);
      if (this.scene.textures.exists(key)) {
        let img = this.images.get(assetId);
        if (!img) {
          img = this.scene.add
            .image(entry.anchor.x, entry.anchor.y, key)
            .setDepth(7);
          this.imageLayer.add(img);
          this.images.set(assetId, img);
        }
        img
          .setVisible(true)
          .setAlpha(alpha)
          .setScale(entry.scale)
          .setPosition(entry.anchor.x, entry.anchor.y);
        return;
      }
    }
    switch (entry.fallback) {
      case "vector_marker":
        this.drawMarker(entry.anchor.x, entry.anchor.y, alpha);
        break;
      case "vector_carving":
        this.drawCarving(entry.anchor.x, entry.anchor.y, alpha);
        break;
      case "vector_particle":
        this.drawParticle(entry.anchor.x, entry.anchor.y, alpha);
        break;
      case "tint_only":
        this.drawTint(entry.anchor.x, entry.anchor.y, alpha);
        break;
      case "vector_glow":
        this.drawGlow(entry.anchor.x, entry.anchor.y, alpha);
        break;
    }
  }

  private drawGlow(x: number, y: number, alpha: number): void {
    this.graphics.fillStyle(0xffca7a, alpha * 0.16).fillCircle(x, y, 21);
    this.graphics.lineStyle(2, 0xffca7a, alpha * 0.72).strokeCircle(x, y, 9);
    this.graphics.fillStyle(0x84f7d5, alpha * 0.68).fillCircle(x, y, 2);
  }

  private drawMarker(x: number, y: number, alpha: number): void {
    this.graphics.lineStyle(2, 0x84f7d5, alpha).lineBetween(x, y + 3, x, y + 11);
    this.graphics.fillStyle(0x79d9ff, alpha * 0.2).fillCircle(x, y, 7);
    this.graphics.fillStyle(0xffca7a, alpha).fillTriangle(x, y - 6, x + 6, y - 2, x, y + 3);
  }

  private drawCarving(x: number, y: number, alpha: number): void {
    this.graphics.lineStyle(2, 0x9aa2ff, alpha).strokeRoundedRect(x - 7, y - 7, 13, 13, 3);
    this.graphics.lineStyle(2, 0xffca7a, alpha).lineBetween(x - 4, y + 3, x, y - 4);
    this.graphics.lineBetween(x, y - 4, x + 4, y + 3);
  }

  private drawParticle(x: number, y: number, alpha: number): void {
    for (let i = 0; i < 5; i += 1) {
      const offset = i * 5 - 10;
      this.graphics.fillStyle(i % 2 === 0 ? 0xffca7a : 0x84f7d5, alpha * 0.8);
      this.graphics.fillCircle(x + offset, y + ((i % 3) - 1) * 4, 2);
    }
  }

  private drawTint(x: number, y: number, alpha: number): void {
    this.graphics.fillStyle(0x79d9ff, alpha * 0.55).fillEllipse(x, y, 105, 23);
  }
}

function isDevBuild(): boolean {
  return import.meta.env.DEV;
}
