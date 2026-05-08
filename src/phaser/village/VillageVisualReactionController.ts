import type { Scene } from "phaser";
import {
  VILLAGE_VISUAL_ASSET_MANIFEST,
  type VillageVisualAssetManifestEntry
} from "../../village/visualAssetManifest";
import { getVillageVisualTransitionKeys } from "../../village/visualState";
import type {
  VillageAssetId,
  VillageAmbientCueVisualKey,
  VillageAmbientCueVisualState,
  VillageTransitionKey,
  VillageVisualState
} from "../../village/visualTypes";
import {
  VILLAGE_SCENE_HEIGHT,
  VILLAGE_SCENE_WIDTH
} from "../../village/sceneDimensions";
import {
  DEFAULT_HUB_ZONE_ID,
  getVisibleVillageAssetIdsForHubZone,
  isVillageAssetVisibleInHubZone,
  type HubZoneId
} from "../../village/hubZones";

export interface VillageVisualReactionController {
  readonly currentHash: string | null;
  applyVisualState(next: VillageVisualState): void;
  setCurrentHubZone(zoneId: HubZoneId): void;
  setAmbientCuesSuppressed(suppressed: boolean): void;
  destroy(): void;
}

export interface VillageManifestTextureRegistration {
  readonly assetId: VillageAssetId;
  readonly key: string;
  readonly path: string;
}

const MANIFEST_TEXTURE_URLS = {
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
    if (
      entry.path === "new" ||
      entry.assetKind === "building_variant" ||
      NON_ALPHA_CLEAN_BUILDING_TEXTURE_PATHS.has(entry.path)
    ) {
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
    readonly currentZoneId?: HubZoneId;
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
  private cueLayer: Phaser.GameObjects.Graphics;
  private debugLabel: Phaser.GameObjects.Text;
  private previous: VillageVisualState | null = null;
  private ambientCuesSuppressed = false;
  private currentZoneId: HubZoneId;

  constructor(
    private readonly scene: Scene,
    private readonly options: {
      readonly layerRootName: "village-visual-reactions";
      readonly reducedMotion: boolean;
      readonly currentZoneId?: HubZoneId;
    }
  ) {
    this.currentZoneId = options.currentZoneId ?? DEFAULT_HUB_ZONE_ID;
    this.root = scene.add.container(0, 0).setName(options.layerRootName);
    this.imageLayer = scene.add
      .container(0, 0)
      .setName("village-visual-reactions:images")
      .setDepth(7);
    this.graphics = scene.add.graphics().setDepth(8);
    this.cueLayer = scene.add.graphics().setDepth(9).setAlpha(0);
    this.debugLabel = scene.add
      .text(12, 516, "", {
        fontFamily: "monospace",
        fontSize: "20px",
        color: "#79d9ff",
        backgroundColor: "rgba(7, 11, 18, 0.62)",
        padding: { x: 12, y: 6 },
        resolution: 2
      })
      .setDepth(30)
      .setAlpha(0);
    this.root.add([this.imageLayer, this.graphics, this.cueLayer, this.debugLabel]);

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
    this.playAmbientCueBursts(next, transitionKeys);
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

  setCurrentHubZone(zoneId: HubZoneId): void {
    if (this.currentZoneId === zoneId) return;
    this.currentZoneId = zoneId;
    if (this.previous) {
      this.draw(this.previous, []);
      this.debugLabel.setText(`village ${this.previous.hash}`);
    }
  }

  setAmbientCuesSuppressed(suppressed: boolean): void {
    this.ambientCuesSuppressed = suppressed;
    if (suppressed) {
      this.cueLayer.clear().setAlpha(0);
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
    const visibleAssetIds = getVisibleVillageAssetIdsForHubZone(
      visual,
      this.currentZoneId
    );
    this.drawLighting(visual, visibleAssetIds);
    for (const assetId of visibleAssetIds) {
      this.drawAsset(assetId, transitionKeys.includes(`asset:${assetId}`));
    }
  }

  private drawLighting(
    visual: VillageVisualState,
    visibleAssetIds: readonly VillageAssetId[]
  ): void {
    const alpha = visual.ambience.lightingMode === "baselineRain" ? 0 : 0.08;
    if (alpha <= 0) return;
    if (!visibleAssetIds.some((assetId) => assetId.startsWith("lighting_change_"))) {
      return;
    }
    const color =
      visual.ambience.lightingMode === "postWatershedBlueRim"
        ? 0x79d9ff
        : visual.ambience.lightingMode === "beaconGold"
          ? 0xffca7a
          : 0x84f7d5;
    this.graphics.fillStyle(color, alpha).fillRect(0, 0, VILLAGE_SCENE_WIDTH, VILLAGE_SCENE_HEIGHT);
  }

  private playAmbientCueBursts(
    visual: VillageVisualState,
    transitionKeys: readonly VillageTransitionKey[]
  ): void {
    if (this.options.reducedMotion || this.ambientCuesSuppressed) return;

    const cueKeys = transitionKeys
      .map(getAmbientCueKeyFromTransition)
      .filter((key): key is VillageAmbientCueVisualKey => key !== null);
    if (cueKeys.length === 0) return;

    const cues = cueKeys
      .map((key) => visual.ambience.cues[key])
      .filter((cue) =>
        isVillageAssetVisibleInHubZone(cue.assetId, this.currentZoneId)
      );
    if (cues.length === 0) return;
    const duration = Math.max(...cues.map(getCueBurstDurationMs));
    this.cueLayer.clear().setAlpha(1);
    for (const cue of cues) {
      this.drawCueBurst(cue);
    }
    this.scene.tweens.add({
      targets: this.cueLayer,
      alpha: { from: 1, to: 0 },
      duration,
      ease: "Sine.easeOut",
      onComplete: () => {
        this.cueLayer.clear();
      }
    });
  }

  private drawCueBurst(cue: VillageAmbientCueVisualState): void {
    const entry = VILLAGE_VISUAL_ASSET_MANIFEST[cue.assetId];
    const alphaMultiplier =
      cue.intensity === "high" ? 1.42 : cue.intensity === "medium" ? 1.18 : 0.92;
    const ringColor =
      cue.intensity === "high" ? 0xffca7a : cue.intensity === "medium" ? 0x84f7d5 : 0x79d9ff;

    this.drawAsset(cue.assetId, true, this.cueLayer, alphaMultiplier);
    this.cueLayer
      .lineStyle(3, ringColor, 0.34 * alphaMultiplier)
      .strokeCircle(entry.anchor.x, entry.anchor.y, cue.intensity === "high" ? 34 : 24);
  }

  private drawAsset(
    assetId: VillageAssetId,
    isNew: boolean,
    graphics: Phaser.GameObjects.Graphics = this.graphics,
    alphaMultiplier = 1
  ): void {
    const entry = VILLAGE_VISUAL_ASSET_MANIFEST[assetId];
    if (entry.assetKind === "building_variant") return;

    const baseAlpha = isNew && !this.options.reducedMotion
      ? Math.min(1, entry.alpha + 0.12)
      : entry.alpha;
    const alpha = Math.min(1, baseAlpha * alphaMultiplier);
    if (graphics === this.graphics && shouldRenderManifestImage(entry)) {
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
          .setScale(entry.scale * 2)
          .setPosition(entry.anchor.x, entry.anchor.y);
        return;
      }
    }
    switch (entry.fallback) {
      case "vector_marker":
        this.drawMarker(graphics, entry.anchor.x, entry.anchor.y, alpha);
        break;
      case "vector_carving":
        this.drawCarving(graphics, entry.anchor.x, entry.anchor.y, alpha);
        break;
      case "vector_particle":
        this.drawParticle(graphics, entry.anchor.x, entry.anchor.y, alpha);
        break;
      case "tint_only":
        this.drawTint(graphics, entry.anchor.x, entry.anchor.y, alpha);
        break;
      case "vector_glow":
        this.drawGlow(graphics, entry.anchor.x, entry.anchor.y, alpha);
        break;
    }
  }

  private drawGlow(
    graphics: Phaser.GameObjects.Graphics,
    x: number,
    y: number,
    alpha: number
  ): void {
    graphics.fillStyle(0xffca7a, alpha * 0.16).fillCircle(x, y, 42);
    graphics.lineStyle(4, 0xffca7a, alpha * 0.72).strokeCircle(x, y, 18);
    graphics.fillStyle(0x84f7d5, alpha * 0.68).fillCircle(x, y, 4);
  }

  private drawMarker(
    graphics: Phaser.GameObjects.Graphics,
    x: number,
    y: number,
    alpha: number
  ): void {
    graphics.lineStyle(4, 0x84f7d5, alpha).lineBetween(x, y + 6, x, y + 22);
    graphics.fillStyle(0x79d9ff, alpha * 0.2).fillCircle(x, y, 14);
    graphics.fillStyle(0xffca7a, alpha).fillTriangle(x, y - 12, x + 12, y - 4, x, y + 6);
  }

  private drawCarving(
    graphics: Phaser.GameObjects.Graphics,
    x: number,
    y: number,
    alpha: number
  ): void {
    graphics.lineStyle(4, 0x9aa2ff, alpha).strokeRoundedRect(x - 14, y - 14, 26, 26, 6);
    graphics.lineStyle(4, 0xffca7a, alpha).lineBetween(x - 8, y + 6, x, y - 8);
    graphics.lineBetween(x, y - 8, x + 8, y + 6);
  }

  private drawParticle(
    graphics: Phaser.GameObjects.Graphics,
    x: number,
    y: number,
    alpha: number
  ): void {
    for (let i = 0; i < 5; i += 1) {
      const offset = i * 10 - 20;
      graphics.fillStyle(i % 2 === 0 ? 0xffca7a : 0x84f7d5, alpha * 0.8);
      graphics.fillCircle(x + offset, y + ((i % 3) - 1) * 8, 4);
    }
  }

  private drawTint(
    graphics: Phaser.GameObjects.Graphics,
    x: number,
    y: number,
    alpha: number
  ): void {
    graphics.fillStyle(0x79d9ff, alpha * 0.55).fillEllipse(x, y, 210, 46);
  }
}

function getAmbientCueKeyFromTransition(
  transitionKey: VillageTransitionKey
): VillageAmbientCueVisualKey | null {
  if (!transitionKey.startsWith("ambientCue:")) return null;
  return transitionKey.slice("ambientCue:".length) as VillageAmbientCueVisualKey;
}

function getCueBurstDurationMs(cue: VillageAmbientCueVisualState): number {
  if (cue.intensity === "high") return 900;
  if (cue.intensity === "medium") return 720;
  return 560;
}
