import type { Scene } from "phaser";
import { VILLAGE_VISUAL_ASSET_MANIFEST } from "../../village/visualAssetManifest";
import { getVillageVisualTransitionKeys } from "../../village/visualState";
import type {
  VillageAssetId,
  VillageTransitionKey,
  VillageVisualState
} from "../../village/visualTypes";

export interface VillageVisualReactionController {
  readonly currentHash: string | null;
  applyVisualState(next: VillageVisualState): void;
  destroy(): void;
}

export function getVillageReducedMotionPreference(): boolean {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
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
    this.graphics = scene.add.graphics().setDepth(8);
    this.debugLabel = scene.add
      .text(12, 516, "", {
        fontFamily: "monospace",
        fontSize: "10px",
        color: "#79d9ff",
        backgroundColor: "rgba(7, 11, 18, 0.62)",
        padding: { x: 6, y: 3 }
      })
      .setDepth(30)
      .setAlpha(isDevBuild() ? 0.78 : 0);
    this.root.add([this.graphics, this.debugLabel]);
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
    this.graphics.fillStyle(color, alpha).fillRect(0, 0, 960, 540);
  }

  private drawAsset(assetId: VillageAssetId, isNew: boolean): void {
    const entry = VILLAGE_VISUAL_ASSET_MANIFEST[assetId];
    const alpha = isNew && !this.options.reducedMotion
      ? Math.min(1, entry.alpha + 0.12)
      : entry.alpha;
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
    this.graphics.fillStyle(0xffca7a, alpha * 0.16).fillCircle(x, y, 42);
    this.graphics.lineStyle(2, 0xffca7a, alpha * 0.72).strokeCircle(x, y, 18);
    this.graphics.fillStyle(0x84f7d5, alpha * 0.68).fillCircle(x, y, 4);
  }

  private drawMarker(x: number, y: number, alpha: number): void {
    this.graphics.lineStyle(2, 0x84f7d5, alpha).lineBetween(x, y + 5, x, y + 22);
    this.graphics.fillStyle(0x79d9ff, alpha * 0.2).fillCircle(x, y, 13);
    this.graphics.fillStyle(0xffca7a, alpha).fillTriangle(x, y - 12, x + 12, y - 3, x, y + 5);
  }

  private drawCarving(x: number, y: number, alpha: number): void {
    this.graphics.lineStyle(2, 0x9aa2ff, alpha).strokeRoundedRect(x - 13, y - 13, 26, 26, 5);
    this.graphics.lineStyle(2, 0xffca7a, alpha).lineBetween(x - 7, y + 5, x, y - 7);
    this.graphics.lineBetween(x, y - 7, x + 8, y + 6);
  }

  private drawParticle(x: number, y: number, alpha: number): void {
    for (let i = 0; i < 5; i += 1) {
      const offset = i * 9 - 18;
      this.graphics.fillStyle(i % 2 === 0 ? 0xffca7a : 0x84f7d5, alpha * 0.8);
      this.graphics.fillCircle(x + offset, y + ((i % 3) - 1) * 8, 3);
    }
  }

  private drawTint(x: number, y: number, alpha: number): void {
    this.graphics.fillStyle(0x79d9ff, alpha * 0.55).fillEllipse(x, y, 210, 46);
  }
}

function isDevBuild(): boolean {
  return Boolean(
    (import.meta as unknown as { env?: { DEV?: boolean } }).env?.DEV
  );
}
