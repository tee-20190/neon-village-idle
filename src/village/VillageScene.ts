import Phaser from "phaser";
import { BUILDINGS, ROUTE_ORDER } from "../sim/balance";
import { createInitialGameState } from "../sim/state";
import type { BuildingId, RouteId } from "../sim/types";
import {
  createVillageVisualReactionController,
  getVillageReducedMotionPreference,
  type VillageVisualReactionController
} from "../phaser/village/VillageVisualReactionController";
import {
  MIRI_NPC_ANCHOR,
  PLAYER_SPAWN,
  VILLAGE_SCENE_HEIGHT,
  VILLAGE_SCENE_WIDTH,
  type VillageSceneMode
} from "./sceneDimensions";
import { getVillageVisualState } from "./visualState";
import type { VillageVisualState } from "./visualTypes";
import {
  getNpcAmbientLine,
  type VillageNpcId
} from "./npcRecognition";
import {
  DEFAULT_HUB_ZONE_ID,
  HUB_ZONE_REGISTRY,
  getHubZoneForBuilding,
  getHubZoneTransitionsFrom,
  getPanelTriggerForBuilding,
  isHubZoneId,
  type HubZoneFacing,
  type HubZoneId,
  type HubZonePanelTrigger,
  type HubZoneTransitionTrigger
} from "./hubZones";
import { ROUTE_VISUAL_KEYS_BY_ORDER } from "./visualSelectors";
import type { CompanionVillagePlaceholder } from "./companionPlaceholders";

export const HUB_BACKDROP_TEXTURE_KEY = "hub_backdrop";
export const HUB_BACKDROP_URL = new URL(
  "../../visuals/generated/runtime/hub_backdrop_v2_2048.jpg",
  import.meta.url
).href;
export const EXPANDED_KEY_BINDINGS = "W,A,S,D,E";
export const PLAYER_AVATAR_TEXTURE_KEY = "player-avatar";
export const PLAYER_AVATAR_TEXTURE_WIDTH = 64;
export const PLAYER_AVATAR_TEXTURE_HEIGHT = 96;

const AVATAR_WALK_SPEED = 260;
const WALK_TARGET_EPSILON = 5;
const PLAYER_FOOT_COLLIDER = {
  width: 28,
  height: 18,
  offsetX: 18,
  offsetY: 72
} as const;

const sprite = (key: string, url: string) => ({ key, url });

export const BUILDING_SPRITES = {
  greenhouse: [
    sprite("building-glowhouse-t1", new URL("../../visuals/generated/buildings/sprites/glowhouse_t1.png", import.meta.url).href),
    sprite("building-glowhouse-t2", new URL("../../visuals/generated/buildings/sprites/glowhouse_t2.png", import.meta.url).href),
    sprite("building-glowhouse-t3", new URL("../../visuals/generated/buildings/sprites/glowhouse_t3.png", import.meta.url).href)
  ],
  workshop: [
    sprite("building-solder-nook-t1", new URL("../../visuals/generated/buildings/sprites/solder_nook_t1.png", import.meta.url).href),
    sprite("building-solder-nook-t2", new URL("../../visuals/generated/buildings/sprites/solder_nook_t2.png", import.meta.url).href),
    sprite("building-solder-nook-t3", new URL("../../visuals/generated/buildings/sprites/solder_nook_t3.png", import.meta.url).href)
  ],
  expedition_gate: [
    sprite("building-lantern-gate-t1", new URL("../../visuals/generated/buildings/sprites/lantern_gate_t1.png", import.meta.url).href),
    sprite("building-lantern-gate-t2", new URL("../../visuals/generated/buildings/sprites/lantern_gate_t2.png", import.meta.url).href),
    sprite("building-lantern-gate-t3", new URL("../../visuals/generated/buildings/sprites/lantern_gate_t3.png", import.meta.url).href)
  ],
  project_board: [
    sprite("building-project-board-t1", new URL("../../visuals/generated/buildings/sprites/project_board_t1.png", import.meta.url).href),
    sprite("building-project-board-t2", new URL("../../visuals/generated/buildings/sprites/project_board_t2.png", import.meta.url).href),
    sprite("building-project-board-t3", new URL("../../visuals/generated/buildings/sprites/project_board_t3.png", import.meta.url).href)
  ]
} as const satisfies Record<BuildingId, Array<{ key: string; url: string }>>;

interface PaintedHitZone {
  readonly xPct: number;
  readonly yPct: number;
  readonly wPct: number;
  readonly hPct: number;
}

export const PAINTED_HIT_ZONES = {
  // Glowhouse: far-right greenhouse building with patched glass roof and warm grow light.
  greenhouse: { xPct: 0.815, yPct: 0.32, wPct: 0.18, hPct: 0.39 },
  // Solder Nook: left-wing lean-to/workshop with blue tarp and amber interior glow.
  workshop: { xPct: 0.03, yPct: 0.33, wPct: 0.32, hPct: 0.36 },
  // Project Board: mid-right wall section with pinned notice/map markings.
  project_board: { xPct: 0.692, yPct: 0.34, wPct: 0.13, hPct: 0.26 },
  // Lantern Gate: center-mid plaza exit beneath the densest strung lantern cluster.
  expedition_gate: { xPct: 0.43, yPct: 0.28, wPct: 0.16, hPct: 0.25 }
} as const satisfies Record<BuildingId, PaintedHitZone>;

interface BuildingZone {
  id: BuildingId;
  name: string;
  x: number;
  y: number;
  width: number;
  height: number;
  zone: Phaser.GameObjects.Zone;
}

interface PanelTriggerZone {
  trigger: HubZonePanelTrigger;
  x: number;
  y: number;
  zone: Phaser.GameObjects.Zone;
}

interface TransitionZone {
  trigger: HubZoneTransitionTrigger;
  x: number;
  y: number;
  zone: Phaser.GameObjects.Zone;
  locked: boolean;
}

interface WalkTarget {
  readonly x: number;
  readonly y: number;
}

interface PendingInteraction extends WalkTarget {
  readonly facing: HubZoneFacing;
  readonly run: () => void;
}

interface BuildingRenderDefinition {
  id: BuildingId;
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface VillageSceneDiagnostics {
  readonly currentZoneId: HubZoneId;
  readonly trackedZoneObjectCount: number;
  readonly mountedZoneRefs: readonly string[];
}

type VisualQaWorldSurfaceKind =
  | "interaction-prompt"
  | "npc-bubble"
  | "world-label"
  | "world-overlay"
  | "fallback-zone-label"
  | "panel-trigger-label"
  | "transition-label"
  | "rainline-atlas-label"
  | "dock-postcard-rack"
  | "npc-label"
  | "zone-arrival-label"
  | "companion-placeholder-label";

type VisualQaWorldSurfaceScope = "scene" | "zone" | "companion";

interface VisualQaWorldRect {
  readonly left: number;
  readonly top: number;
  readonly right: number;
  readonly bottom: number;
  readonly width: number;
  readonly height: number;
}

interface VisualQaWorldSurface {
  readonly id: string;
  readonly kind: VisualQaWorldSurfaceKind;
  readonly text: string;
  readonly visible: boolean;
  readonly safeZone: boolean;
  readonly worldRect: VisualQaWorldRect;
}

interface VisualQaWorldSurfaceRegistration {
  readonly id: string;
  readonly kind: VisualQaWorldSurfaceKind;
  readonly scope: VisualQaWorldSurfaceScope;
  readonly safeZone: boolean;
  readonly getText: () => string;
  readonly getVisible: () => boolean;
  readonly getWorldRect: () => VisualQaWorldRect | null;
}

interface VisualQaWorldSnapshot {
  readonly sceneWidth: number;
  readonly sceneHeight: number;
  readonly worldPromptsSuppressed: boolean;
  readonly surfaces: readonly VisualQaWorldSurface[];
  readonly textSurfaces: readonly VisualQaWorldSurface[];
}

declare global {
  interface Window {
    __NEON_VISUAL_QA_WORLD__?: VisualQaWorldSnapshot;
  }
}

interface VillageSceneOptions {
  readonly mode?: VillageSceneMode;
  readonly onOpenAtlas?: () => void;
  readonly onEnterZone?: (zoneId: HubZoneId) => void;
  readonly currentZoneId?: HubZoneId;
  readonly reducedMotion?: boolean;
  readonly ambientCuesSuppressed?: boolean;
  readonly domBackdropActive?: boolean;
  readonly legacyHub?: boolean;
  readonly worldPromptsSuppressed?: boolean;
}

const BUILDING_ORDER = [
  "greenhouse",
  "workshop",
  "project_board",
  "expedition_gate"
] as const satisfies readonly BuildingId[];

export const BUILDING_RENDER_DEFS = Object.fromEntries(
  BUILDING_ORDER.map((buildingId) => [
    buildingId,
    getSceneRectForHitZone(buildingId)
  ])
) as Record<BuildingId, BuildingRenderDefinition>;

const DEFAULT_VISUAL_STATE: VillageVisualState = getVillageVisualState(
  createInitialGameState(0)
);

export const RAINLINE_ATLAS_OBJECT = {
  x: VILLAGE_SCENE_WIDTH * 0.65,
  y: VILLAGE_SCENE_HEIGHT * 0.64,
  width: 78,
  height: 56
} as const;

export function shouldShowRainlineAtlas(
  visualState: Pick<VillageVisualState, "prestige">
): boolean {
  return visualState.prestige.firstWatershedComplete;
}

export class VillageScene extends Phaser.Scene {
  private player?: Phaser.Physics.Arcade.Sprite;
  private cursors?: Phaser.Types.Input.Keyboard.CursorKeys;
  private keys?: Record<string, Phaser.Input.Keyboard.Key>;
  private buildings: BuildingZone[] = [];
  private panelTriggers: PanelTriggerZone[] = [];
  private transitionTriggers: TransitionZone[] = [];
  private zoneObjects: Phaser.GameObjects.GameObject[] = [];
  private prompt?: Phaser.GameObjects.Text;
  private npcBubble?: Phaser.GameObjects.Text;
  private npcLabel?: Phaser.GameObjects.Text;
  private rain?: Phaser.GameObjects.Group;
  private reactiveVisuals!: Phaser.GameObjects.Graphics;
  private reactionController: VillageVisualReactionController | null = null;
  private blockers!: Phaser.Physics.Arcade.StaticGroup;
  private visualState = DEFAULT_VISUAL_STATE;
  private nearestBuilding: BuildingZone | null = null;
  private nearestPanelTrigger: PanelTriggerZone | null = null;
  private nearestTransitionTrigger: TransitionZone | null = null;
  private nearNpc = false;
  private npcInteractionAnchor: {
    x: number;
    y: number;
    label: string;
    npcId: VillageNpcId;
  } | null = null;
  private reducedMotion = false;
  private droneProp?: Phaser.GameObjects.Container;
  private droneBaseY = 0;
  private readonly mode: VillageSceneMode;
  private readonly onOpenAtlas: () => void;
  private readonly onEnterZone: (zoneId: HubZoneId) => void;
  private readonly legacyHub: boolean;
  private currentZoneId: HubZoneId;
  private atlasContainer?: Phaser.GameObjects.Container;
  private atlasZone?: Phaser.GameObjects.Zone;
  private atlasTooltip?: Phaser.GameObjects.Text;
  private dockPostcardRack?: Phaser.GameObjects.Container;
  private dockPostcardRackText?: Phaser.GameObjects.Text;
  private ambientCuesSuppressed = false;
  private worldPromptsSuppressed = false;
  private domBackdropActive = false;
  private backdropImage?: Phaser.GameObjects.Image;
  private walkTarget: WalkTarget | null = null;
  private pendingInteraction: PendingInteraction | null = null;
  private avatarFacing: HubZoneFacing = "down";
  private readonly visitedZoneLabels = new Set<HubZoneId>();
  private zoneArrivalLabel?: Phaser.GameObjects.Text;
  private companionPlaceholders: readonly CompanionVillagePlaceholder[] = [];
  private companionPlaceholderObjects: Phaser.GameObjects.GameObject[] = [];
  private readonly visualQaWorldSurfaces =
    new Map<string, VisualQaWorldSurfaceRegistration>();

  constructor(
    private readonly onVisitBuilding: (buildingId: BuildingId) => void,
    private readonly onTalkToNpc: () => void,
    options: VillageSceneOptions = {}
  ) {
    super("VillageScene");
    this.mode = options.mode ?? "full";
    this.onOpenAtlas = options.onOpenAtlas ?? (() => {});
    this.onEnterZone = options.onEnterZone ?? (() => {});
    this.currentZoneId = options.currentZoneId ?? DEFAULT_HUB_ZONE_ID;
    this.legacyHub = options.legacyHub ?? false;
    this.reducedMotion = options.reducedMotion ?? false;
    this.ambientCuesSuppressed = options.ambientCuesSuppressed ?? false;
    this.worldPromptsSuppressed = options.worldPromptsSuppressed ?? false;
    this.domBackdropActive = options.domBackdropActive ?? false;
  }

  preload() {
    this.load.image(HUB_BACKDROP_TEXTURE_KEY, HUB_BACKDROP_URL);
    for (const sprites of Object.values(BUILDING_SPRITES)) {
      for (const sprite of sprites) {
        this.load.image(sprite.key, sprite.url);
      }
    }
  }

  create() {
    this.reducedMotion =
      this.reducedMotion || getVillageReducedMotionPreference();
    this.updateBackdropVisibility();
    this.physics.world.setBounds(0, 0, VILLAGE_SCENE_WIDTH, VILLAGE_SCENE_HEIGHT);
    this.blockers = this.physics.add.staticGroup();

    this.backdropImage = this.add
      .image(0, 0, HUB_BACKDROP_TEXTURE_KEY)
      .setOrigin(0)
      .setDisplaySize(VILLAGE_SCENE_WIDTH, VILLAGE_SCENE_HEIGHT)
      .setDepth(-100);
    this.updateBackdropVisibility();

    this.reactiveVisuals = this.add.graphics().setDepth(6);
    this.reactionController = createVillageVisualReactionController(this, {
      layerRootName: "village-visual-reactions",
      reducedMotion: this.reducedMotion,
      currentZoneId: this.currentZoneId
    });
    this.reactionController.setAmbientCuesSuppressed(this.ambientCuesSuppressed);
    this.buildActiveZone();
    if (this.isWalkableMode()) {
      this.createPlayer();
    }
    if (!this.domBackdropActive) {
      this.createRain();
    }
    if (this.player) {
      this.physics.add.collider(this.player, this.blockers);
    }

    if (this.isWalkableMode()) {
      this.cursors = this.input.keyboard!.createCursorKeys();
      this.keys = this.input.keyboard!.addKeys(EXPANDED_KEY_BINDINGS) as Record<
        string,
        Phaser.Input.Keyboard.Key
      >;

      this.prompt = this.addVisualQaTextSurface(
        "interaction-prompt",
        "interaction-prompt",
        VILLAGE_SCENE_WIDTH / 2,
        448,
        this.getIdlePromptText(),
        {
          fontFamily: "Inter, Segoe UI, sans-serif",
          fontSize: "22px",
          color: "#ecfff8",
          backgroundColor: "rgba(7, 11, 18, 0.72)",
          padding: { x: 14, y: 8 },
          align: "center",
          wordWrap: { width: 520 },
          resolution: 2
        },
        { scope: "scene" }
      )
        .setOrigin(0.5)
        .setDepth(20);
      this.registerGroundClickHandler();
      this.showZoneArrivalLabel();
      this.updateWorldPromptVisibility();
    }
    this.publishVisualQaWorldMetadata();
  }

  update(time: number, delta: number) {
    if (this.isWalkableMode()) {
      this.updatePlayer(delta);
      this.updateInteractionPrompt();
    }
    this.updateReactiveVisuals(time);
    this.updateProps(time);
    this.updateRain(delta);

    if (
      this.nearNpc &&
      this.keys &&
      Phaser.Input.Keyboard.JustDown(this.keys.E)
    ) {
      this.talkToNpc();
      return;
    }

    if (
      this.nearestPanelTrigger &&
      this.keys &&
      Phaser.Input.Keyboard.JustDown(this.keys.E)
    ) {
      this.visitBuilding(this.nearestPanelTrigger.trigger.opensPanelFor);
      return;
    }

    if (
      this.nearestTransitionTrigger &&
      this.keys &&
      Phaser.Input.Keyboard.JustDown(this.keys.E)
    ) {
      this.resolveTransition(this.nearestTransitionTrigger.trigger);
      return;
    }

    if (
      this.nearestBuilding &&
      this.keys &&
      Phaser.Input.Keyboard.JustDown(this.keys.E)
    ) {
      if (this.legacyHub) {
        this.visitBuilding(this.nearestBuilding);
      } else {
        this.enterZoneFromBuildingImmediately(this.nearestBuilding);
      }
    }
  }

  setVisualState(state: VillageVisualState) {
    this.visualState = state;
    this.reactionController?.applyVisualState(state);
    this.updateNpcBubbleLine();
    this.updateRainlineAtlasVisibility();
    this.updateDockPostcardRackText();
    this.updateTransitionLockStates();
    if (this.reactiveVisuals && this.time) {
      this.updateReactiveVisuals(this.time.now);
    }
  }

  setCurrentZoneId(zoneId: HubZoneId) {
    if (this.legacyHub || this.currentZoneId === zoneId) return;
    this.enterZone(zoneId, { persist: false });
  }

  setCompanionPlaceholders(placeholders: readonly CompanionVillagePlaceholder[]) {
    this.companionPlaceholders = placeholders;
    this.refreshCompanionPlaceholders();
  }

  setAmbientCuesSuppressed(suppressed: boolean) {
    this.ambientCuesSuppressed = suppressed;
    this.reactionController?.setAmbientCuesSuppressed(suppressed);
  }

  setWorldPromptsSuppressed(suppressed: boolean) {
    this.worldPromptsSuppressed = suppressed;
    this.updateWorldPromptVisibility();
  }

  setDomBackdropActive(active: boolean) {
    this.domBackdropActive = active;
    this.updateBackdropVisibility();
  }

  getSceneDiagnosticsForTest(): VillageSceneDiagnostics {
    return {
      currentZoneId: this.currentZoneId,
      trackedZoneObjectCount: this.zoneObjects.length,
      mountedZoneRefs: [
        ...(this.atlasContainer ? ["atlasContainer"] : []),
        ...(this.atlasZone ? ["atlasZone"] : []),
        ...(this.atlasTooltip ? ["atlasTooltip"] : []),
        ...(this.dockPostcardRack ? ["dockPostcardRack"] : []),
        ...(this.dockPostcardRackText ? ["dockPostcardRackText"] : []),
        ...this.companionPlaceholderObjects.map(
          (_, index) => `companionPlaceholder:${index + 1}`
        ),
        ...(this.zoneArrivalLabel ? ["zoneArrivalLabel"] : [])
      ]
    };
  }

  private updateBackdropVisibility() {
    this.cameras?.main?.setBackgroundColor(
      this.domBackdropActive ? "rgba(0, 0, 0, 0)" : "#070b12"
    );
    this.backdropImage?.setVisible(this.legacyHub && !this.domBackdropActive);
  }

  private buildActiveZone() {
    this.teardownActiveZone();

    if (this.legacyHub) {
      this.createBuildings();
      this.createProps();
      this.createRainlineAtlas();
      this.createNpc();
      return;
    }

    const zone = HUB_ZONE_REGISTRY[this.currentZoneId];
    this.reactionController?.setCurrentHubZone(this.currentZoneId);
    if (!this.domBackdropActive) {
      this.renderFallbackPlate(zone);
    }
    if (this.currentZoneId === "commons-plaza") {
      this.createBuildings();
      if (!this.domBackdropActive) {
        this.createProps();
      }
    }
    this.createZonePanelTriggers(zone.panelTriggers);
    this.createZoneTransitionTriggers(zone.transitions);
    if (this.currentZoneId === "rainline-dock") {
      this.createRainlineAtlas();
      this.createDockPostcardRack();
    }
    this.createNpc();
    this.refreshCompanionPlaceholders();
    this.reactionController?.applyVisualState(this.visualState);
  }

  private teardownActiveZone() {
    this.clearCompanionPlaceholderObjects();
    this.clearVisualQaWorldSurfaces("zone");
    for (const object of this.zoneObjects) {
      object.destroy();
    }
    this.zoneObjects = [];
    this.buildings = [];
    this.panelTriggers = [];
    this.transitionTriggers = [];
    this.nearestBuilding = null;
    this.nearestPanelTrigger = null;
    this.nearestTransitionTrigger = null;
    this.nearNpc = false;
    this.npcInteractionAnchor = null;
    this.droneProp = undefined;
    this.atlasContainer = undefined;
    this.atlasZone = undefined;
    this.atlasTooltip = undefined;
    this.dockPostcardRack = undefined;
    this.dockPostcardRackText = undefined;
    this.npcLabel = undefined;
    this.zoneArrivalLabel = undefined;
    this.blockers?.clear(true, true);
  }

  private trackZoneObject<T extends Phaser.GameObjects.GameObject>(
    object: T
  ): T {
    this.zoneObjects.push(object);
    return object;
  }

  // Visual QA projects these world-space surfaces into the DOM viewport.
  // Route new Phaser labels through this helper so safe-zone checks see them.
  private addVisualQaTextSurface(
    id: string,
    kind: VisualQaWorldSurfaceKind,
    x: number,
    y: number,
    text: string | string[],
    style: Phaser.Types.GameObjects.Text.TextStyle,
    options: {
      readonly scope?: VisualQaWorldSurfaceScope;
      readonly safeZone?: boolean;
    } = {}
  ): Phaser.GameObjects.Text {
    const textObject = this.add.text(x, y, text, style);
    this.registerVisualQaTextSurface(id, kind, textObject, options);
    return textObject;
  }

  private registerVisualQaTextSurface(
    id: string,
    kind: VisualQaWorldSurfaceKind,
    textObject: Phaser.GameObjects.Text,
    options: {
      readonly scope?: VisualQaWorldSurfaceScope;
      readonly safeZone?: boolean;
    } = {}
  ) {
    this.visualQaWorldSurfaces.set(id, {
      id,
      kind,
      scope: options.scope ?? "zone",
      safeZone: options.safeZone ?? true,
      getText: () => textObject.text,
      getVisible: () => this.isVisualQaGameObjectVisible(textObject),
      getWorldRect: () => this.getVisualQaGameObjectBounds(textObject)
    });
  }

  private registerVisualQaRectSurface(
    id: string,
    kind: VisualQaWorldSurfaceKind,
    getWorldRect: () => VisualQaWorldRect | null,
    options: {
      readonly scope?: VisualQaWorldSurfaceScope;
      readonly safeZone?: boolean;
      readonly text?: string;
      readonly getVisible?: () => boolean;
    } = {}
  ) {
    this.visualQaWorldSurfaces.set(id, {
      id,
      kind,
      scope: options.scope ?? "zone",
      safeZone: options.safeZone ?? true,
      getText: () => options.text ?? "",
      getVisible: options.getVisible ?? (() => true),
      getWorldRect
    });
  }

  private clearVisualQaWorldSurfaces(scope: VisualQaWorldSurfaceScope) {
    for (const [id, surface] of this.visualQaWorldSurfaces.entries()) {
      if (surface.scope === scope) {
        this.visualQaWorldSurfaces.delete(id);
      }
    }
    this.publishVisualQaWorldMetadata();
  }

  private makeWorldRectFromCenter(
    x: number,
    y: number,
    width: number,
    height: number
  ): VisualQaWorldRect {
    const left = x - width / 2;
    const top = y - height / 2;
    return {
      left,
      top,
      right: left + width,
      bottom: top + height,
      width,
      height
    };
  }

  private isVisualQaGameObjectVisible(object: unknown): boolean {
    let current:
      | {
          active?: boolean;
          visible?: boolean;
          alpha?: number;
          parentContainer?: unknown;
        }
      | undefined = object as {
      active?: boolean;
      visible?: boolean;
      alpha?: number;
      parentContainer?: unknown;
    };

    while (current) {
      if (current.active === false || current.visible === false) return false;
      if (typeof current.alpha === "number" && current.alpha <= 0.01) {
        return false;
      }
      current = current.parentContainer as typeof current | undefined;
    }

    return true;
  }

  private getVisualQaGameObjectBounds(
    object: Phaser.GameObjects.GameObject
  ): VisualQaWorldRect | null {
    if (
      !(
        "getBounds" in object &&
        typeof object.getBounds === "function"
      )
    ) {
      return null;
    }

    try {
      const bounds = object.getBounds();
      return {
        left: bounds.left,
        top: bounds.top,
        right: bounds.right,
        bottom: bounds.bottom,
        width: bounds.width,
        height: bounds.height
      };
    } catch {
      return null;
    }
  }

  private refreshCompanionPlaceholders() {
    this.clearCompanionPlaceholderObjects();
    if (!this.add) return;

    const visiblePlaceholders = this.companionPlaceholders.filter(
      (placeholder) => placeholder.zoneId === this.currentZoneId
    );
    for (const placeholder of visiblePlaceholders.slice(0, 3)) {
      const container = this.add
        .container(placeholder.anchor.x, placeholder.anchor.y)
        .setDepth(9)
        .setName(`companion-placeholder:${placeholder.instanceId}`);
      const body = this.add.graphics();
      body
        .fillStyle(0x07111e, 0.82)
        .fillRoundedRect(-52, -28, 104, 56, 8)
        .lineStyle(2, 0xffca7a, 0.6)
        .strokeRoundedRect(-52, -28, 104, 56, 8);
      body.fillStyle(0x84f7d5, 0.2).fillRect(-36, -8, 72, 16);
      this.registerVisualQaRectSurface(
        `companion-placeholder:${placeholder.instanceId}`,
        "world-overlay",
        () => this.makeWorldRectFromCenter(container.x, container.y, 104, 56),
        {
          scope: "companion",
          text: placeholder.name,
          getVisible: () => this.isVisualQaGameObjectVisible(container)
        }
      );
      const initials = this.addVisualQaTextSurface(
        `companion-placeholder-initials:${placeholder.instanceId}`,
        "companion-placeholder-label",
        0,
        -7,
        placeholder.initials,
        {
          fontFamily: "ui-monospace, SFMono-Regular, Consolas, monospace",
          fontSize: "17px",
          color: "#ecfff8",
          resolution: 2
        },
        { scope: "companion" }
      )
        .setOrigin(0.5);
      const label = this.addVisualQaTextSurface(
        `companion-placeholder-label:${placeholder.instanceId}`,
        "companion-placeholder-label",
        0,
        34,
        placeholder.name,
        {
          fontFamily: "Inter, Segoe UI, sans-serif",
          fontSize: "13px",
          color: "#ecfff8",
          backgroundColor: "rgba(7, 11, 18, 0.72)",
          padding: { x: 7, y: 3 },
          resolution: 2
        },
        { scope: "companion" }
      )
        .setOrigin(0.5, 0);
      container.add([body, initials, label]);
      this.companionPlaceholderObjects.push(container);
    }
  }

  private clearCompanionPlaceholderObjects() {
    this.clearVisualQaWorldSurfaces("companion");
    for (const object of this.companionPlaceholderObjects) {
      object.destroy();
    }
    this.companionPlaceholderObjects = [];
  }

  private renderFallbackPlate(zone: (typeof HUB_ZONE_REGISTRY)[HubZoneId]) {
    const graphics = this.trackZoneObject(this.add.graphics().setDepth(-120));
    const baseColor = hexColorToNumber(zone.fallbackPlateColor);
    graphics.fillStyle(baseColor, 1);
    graphics.fillRect(0, 0, VILLAGE_SCENE_WIDTH, VILLAGE_SCENE_HEIGHT);
    graphics.fillStyle(0x79d9ff, 0.08);
    graphics.fillRect(0, 0, VILLAGE_SCENE_WIDTH, VILLAGE_SCENE_HEIGHT * 0.44);
    graphics.fillStyle(0xffca7a, 0.07);
    graphics.fillRect(0, VILLAGE_SCENE_HEIGHT * 0.62, VILLAGE_SCENE_WIDTH, 90);
    graphics.lineStyle(2, 0x84f7d5, 0.14);
    for (let x = 80; x < VILLAGE_SCENE_WIDTH; x += 120) {
      graphics.lineBetween(x, 80, x - 52, VILLAGE_SCENE_HEIGHT - 28);
    }
    graphics.lineStyle(2, 0xecfff8, 0.16);
    graphics.strokeRect(24, 24, VILLAGE_SCENE_WIDTH - 48, VILLAGE_SCENE_HEIGHT - 48);

    this.trackZoneObject(
      this.addVisualQaTextSurface(
        `fallback-zone-label:${this.currentZoneId}`,
        "fallback-zone-label",
        28,
        VILLAGE_SCENE_HEIGHT - 28,
        zone.displayName,
        {
          fontFamily: "ui-monospace, SFMono-Regular, Consolas, monospace",
          fontSize: "13px",
          color: "#ecfff8",
          backgroundColor: "rgba(7, 11, 18, 0.62)",
          padding: { x: 8, y: 4 },
          resolution: 2
        },
        { scope: "zone" }
      )
        .setOrigin(0, 1)
        .setDepth(-80)
    );
  }

  private createBuildings() {
    for (const buildingId of BUILDING_ORDER) {
      const def = BUILDING_RENDER_DEFS[buildingId];
      const building: BuildingZone = {
        ...def,
        name: getVillageBuildingLabel(buildingId),
        zone: this.add.zone(def.x, def.y, def.width, def.height)
      };
      building.zone
        .setName(`painted-hit-zone:${buildingId}`)
        .setInteractive({ useHandCursor: true })
        .on("pointerdown", () =>
          this.legacyHub
            ? this.visitBuilding(building)
            : this.enterZoneFromBuilding(building)
        );
      this.trackZoneObject(building.zone);
      this.buildings.push(building);
    }
  }

  private createZonePanelTriggers(
    triggers: readonly HubZonePanelTrigger[]
  ) {
    for (const trigger of triggers) {
      const { x, y } = trigger.anchor;
      const container = this.trackZoneObject(
        this.add.container(x, y).setDepth(8).setName(`panel-trigger:${trigger.opensPanelFor}`)
      );
      this.registerVisualQaRectSurface(
        `panel-trigger-overlay:${trigger.opensPanelFor}`,
        "world-overlay",
        () => this.makeWorldRectFromCenter(x, y, 124, 96),
        {
          scope: "zone",
          text: trigger.label,
          getVisible: () => this.isVisualQaGameObjectVisible(container)
        }
      );
      const body = this.add.graphics();
      body
        .fillStyle(0x07111e, 0.82)
        .fillRoundedRect(-62, -28, 124, 56, 8)
        .lineStyle(3, 0x84f7d5, 0.68)
        .strokeRoundedRect(-62, -28, 124, 56, 8);
      body.fillStyle(0xffca7a, 0.78).fillRect(-34, -4, 68, 8);
      body.fillStyle(0x79d9ff, 0.56).fillCircle(-42, -6, 5);
      body.fillStyle(0x84f7d5, 0.64).fillCircle(42, 6, 5);
      const label = this.addVisualQaTextSurface(
        `panel-trigger-label:${trigger.opensPanelFor}`,
        "panel-trigger-label",
        0,
        40,
        trigger.label,
        {
          fontFamily: "Inter, Segoe UI, sans-serif",
          fontSize: "15px",
          color: "#ecfff8",
          backgroundColor: "rgba(7, 11, 18, 0.72)",
          padding: { x: 8, y: 4 },
          resolution: 2
        },
        { scope: "zone" }
      )
        .setOrigin(0.5, 0);
      container.add([body, label]);

      const zone = this.trackZoneObject(
        this.add
          .zone(x, y, 150, 100)
          .setName(`panel-trigger-hit-zone:${trigger.opensPanelFor}`)
          .setDepth(12)
          .setInteractive({ useHandCursor: true })
          .on("pointerdown", () => this.enterPanelFromTrigger(trigger, x, y))
      );
      this.panelTriggers.push({ trigger, x, y, zone });
    }
  }

  private createZoneTransitionTriggers(
    triggers: readonly HubZoneTransitionTrigger[]
  ) {
    for (const trigger of triggers) {
      if (trigger.triggerKind === "building_hit_zone") continue;
      const anchor = this.getTransitionAnchor(trigger);
      const locked = !this.isTransitionUnlockedForVisualState(trigger);
      const container = this.trackZoneObject(
        this.add
          .container(anchor.x, anchor.y)
          .setDepth(7)
          .setName(`transition-trigger:${trigger.fromZone}->${trigger.toZone}`)
      );
      this.registerVisualQaRectSurface(
        `transition-overlay:${trigger.fromZone}->${trigger.toZone}`,
        "world-overlay",
        () => this.makeWorldRectFromCenter(anchor.x, anchor.y, 116, 82),
        {
          scope: "zone",
          text: locked ? "Locked path" : this.getTransitionLabel(trigger),
          getVisible: () => this.isVisualQaGameObjectVisible(container)
        }
      );
      const body = this.add.graphics();
      const color = locked ? 0x4b5568 : 0xffca7a;
      body
        .fillStyle(0x07111e, 0.72)
        .fillRoundedRect(-58, -20, 116, 40, 8)
        .lineStyle(3, color, locked ? 0.34 : 0.72)
        .strokeRoundedRect(-58, -20, 116, 40, 8);
      body.fillStyle(color, locked ? 0.28 : 0.82).fillTriangle(0, -8, -10, 8, 10, 8);
      const label = this.addVisualQaTextSurface(
        `transition-label:${trigger.fromZone}->${trigger.toZone}`,
        "transition-label",
        0,
        30,
        locked ? "Locked path" : this.getTransitionLabel(trigger),
        {
          fontFamily: "Inter, Segoe UI, sans-serif",
          fontSize: "14px",
          color: "#ecfff8",
          backgroundColor: "rgba(7, 11, 18, 0.72)",
          padding: { x: 8, y: 4 },
          resolution: 2
        },
        { scope: "zone" }
      )
        .setOrigin(0.5, 0);
      container.add([body, label]);

      const zone = this.trackZoneObject(
        this.add
          .zone(anchor.x, anchor.y, 150, 92)
          .setName(`transition-hit-zone:${trigger.fromZone}->${trigger.toZone}`)
          .setDepth(12)
          .setInteractive({ useHandCursor: true })
          .on("pointerdown", () => this.enterZoneFromTransition(trigger, anchor))
      );
      this.transitionTriggers.push({
        trigger,
        x: anchor.x,
        y: anchor.y,
        zone,
        locked
      });
    }
  }

  private getTransitionAnchor(trigger: HubZoneTransitionTrigger): {
    x: number;
    y: number;
  } {
    if (trigger.fromZone === "lantern-gate-plaza" && trigger.toZone === "rainline-dock") {
      return { x: 858, y: 390 };
    }
    if (trigger.fromZone === "rainline-dock") {
      return { x: 92, y: 402 };
    }
    return {
      x: HUB_ZONE_REGISTRY[trigger.fromZone].defaultSpawnPoint.x,
      y: Math.min(
        VILLAGE_SCENE_HEIGHT - 62,
        HUB_ZONE_REGISTRY[trigger.fromZone].defaultSpawnPoint.y + 54
      )
    };
  }

  private getTransitionLabel(trigger: HubZoneTransitionTrigger): string {
    if (trigger.toZone === "commons-plaza") return "Exit to Commons";
    if (trigger.toZone === "lantern-gate-plaza") return "Back to Gate";
    return HUB_ZONE_REGISTRY[trigger.toZone].displayName;
  }

  private updateReactiveVisuals(time: number) {
    if (!this.reactiveVisuals) return;

    this.reactiveVisuals.clear();
    this.drawObjectiveTarget(this.reactiveVisuals, time);
    this.drawRouteMemoryDetail(this.reactiveVisuals);
    this.drawFirstPrestigeMarker(this.reactiveVisuals, time);
    this.drawRouteMarkers(this.reactiveVisuals);
    this.drawProjectBoardIndicator(this.reactiveVisuals, time);
    this.drawLanternGateActivity(this.reactiveVisuals, time);
  }

  private drawObjectiveTarget(
    graphics: Phaser.GameObjects.Graphics,
    time: number
  ) {
    const targetBuildingId = this.visualState.objective.targetBuildingId;
    if (!targetBuildingId) return;

    const def = this.getObjectiveTargetSurface(targetBuildingId);
    if (!def) return;
    const pulse = this.getPulse(time, 190);
    const color = this.visualState.objective.availableNow ? 0x84f7d5 : 0xffca7a;
    const ringWidth = def.width * 0.74 + pulse * 12;
    const ringHeight = Math.max(26, def.height * 0.18) + pulse * 8;
    const markerY = def.markerY;

    graphics.fillStyle(color, 0.045 + pulse * 0.04);
    graphics.fillEllipse(def.x, markerY, ringWidth + 28, ringHeight + 14);
    graphics.lineStyle(3, color, 0.28 + pulse * 0.26);
    graphics.strokeEllipse(def.x, markerY, ringWidth, ringHeight);
    graphics.fillStyle(color, 0.5 + pulse * 0.18);
    graphics.fillTriangle(
      def.x,
      def.topY - 12,
      def.x - 10,
      def.topY - 28,
      def.x + 10,
      def.topY - 28
    );
  }

  private getObjectiveTargetSurface(buildingId: BuildingId): {
    readonly x: number;
    readonly y: number;
    readonly width: number;
    readonly height: number;
    readonly markerY: number;
    readonly topY: number;
  } | null {
    if (this.legacyHub || this.currentZoneId === "commons-plaza") {
      const def = BUILDING_RENDER_DEFS[buildingId];
      return {
        ...def,
        markerY: def.y + def.height * 0.34,
        topY: def.y - def.height / 2
      };
    }

    if (this.currentZoneId !== getHubZoneForBuilding(buildingId)) return null;
    const trigger = getPanelTriggerForBuilding(this.currentZoneId, buildingId);
    if (!trigger) return null;
    return {
      x: trigger.anchor.x,
      y: trigger.anchor.y,
      width: 124,
      height: 56,
      markerY: trigger.anchor.y,
      topY: trigger.anchor.y - 28
    };
  }

  private drawLanternGateActivity(
    graphics: Phaser.GameObjects.Graphics,
    time: number
  ) {
    if (!this.visualState.projects.beacon.completed) return;
    if (!this.isCurrentZoneOneOf(["commons-plaza", "lantern-gate-plaza"])) return;

    const gate = BUILDING_RENDER_DEFS.expedition_gate;
    const pulse = this.getPulse(time, 170);
    const lensY = gate.y - gate.height * 0.18;

    graphics.lineStyle(4, 0xffca7a, 0.72);
    graphics.lineBetween(gate.x, lensY + 36, gate.x, lensY + 8);
    graphics.fillStyle(0xffca7a, 0.9);
    graphics.fillCircle(gate.x, lensY, 6);
    graphics.lineStyle(2, 0xffca7a, 0.28 + pulse * 0.2);
    graphics.strokeCircle(gate.x, lensY, 18);
    graphics.fillStyle(0xffca7a, 0.06 + pulse * 0.06);
    graphics.fillCircle(gate.x, lensY, 28);
  }

  private drawProjectBoardIndicator(
    graphics: Phaser.GameObjects.Graphics,
    time: number
  ) {
    if (this.visualState.completedProjectCount <= 0) return;
    if (!this.isCurrentZoneOneOf(["commons-plaza", "project-board-archive"])) return;

    const board = BUILDING_RENDER_DEFS.project_board;
    const pulse = this.getPulse(time, 220);
    const x = board.x + board.width * 0.12;
    const y = board.y - board.height * 0.14;
    graphics.fillStyle(0xffca7a, 0.07 + pulse * 0.07);
    graphics.fillCircle(x, y, 18);
    graphics.fillStyle(0xffca7a, 0.66 + pulse * 0.16);
    graphics.fillCircle(x, y, 4);
  }

  private drawRouteMarkers(graphics: Phaser.GameObjects.Graphics) {
    if (!this.isCurrentZoneOneOf(["lantern-gate-plaza", "project-board-archive"])) return;
    const completedRoutes = this.getCompletedRouteIds();
    const colors = [0x84f7d5, 0x79d9ff, 0xffca7a, 0xff8c8c, 0x9aa2ff];

    for (const [index] of completedRoutes.entries()) {
      const x = 350 + index * 38;
      const y = 442;
      const color = colors[index % colors.length];
      graphics.lineStyle(2, color, 0.48);
      graphics.lineBetween(x, y + 4, x, y + 18);
      graphics.fillStyle(color, 0.16);
      graphics.fillCircle(x, y, 12);
      graphics.fillStyle(color, 0.84);
      graphics.fillCircle(x, y, 4);
    }
  }

  private drawFirstPrestigeMarker(
    graphics: Phaser.GameObjects.Graphics,
    time: number
  ) {
    if (
      !this.visualState.prestige.majorExpeditionCompleteThisWatershed &&
      !this.visualState.prestige.firstWatershedComplete
    ) return;
    if (!this.isCurrentZoneOneOf(["commons-plaza", "lantern-gate-plaza", "rainline-dock"])) return;

    const pulse = this.getPulse(time, 260);
    const x = VILLAGE_SCENE_WIDTH * 0.58;
    const y = VILLAGE_SCENE_HEIGHT * 0.74;
    graphics.fillStyle(0xffca7a, 0.07 + pulse * 0.05);
    graphics.fillRoundedRect(x - 36, y - 22, 72, 46, 8);
    graphics.lineStyle(4, 0xffca7a, 0.48 + pulse * 0.16);
    graphics.strokeRoundedRect(x - 36, y - 22, 72, 46, 8);
    graphics.lineStyle(4, 0x84f7d5, 0.52);
    graphics.lineBetween(x - 20, y + 12, x + 20, y + 12);
    graphics.fillStyle(0x84f7d5, 0.78);
    graphics.fillCircle(x, y + 12, 6);
    graphics.fillStyle(0xffca7a, 0.66);
    graphics.fillRect(x - 4, y - 14, 8, 18);
  }

  private drawRouteMemoryDetail(graphics: Phaser.GameObjects.Graphics) {
    if (
      this.visualState.purchasedPrimerCount <= 0 &&
      this.visualState.purchasedSealCount <= 0
    ) {
      return;
    }
    if (!this.isCurrentZoneOneOf(["lantern-gate-plaza", "project-board-archive"])) {
      return;
    }

    const x = 610;
    const y = 424;
    graphics.lineStyle(4, 0x79d9ff, 0.38);
    graphics.lineBetween(x - 138, y, x + 126, y);
    graphics.lineStyle(2, 0x9aa2ff, 0.32);
    for (let i = 0; i < ROUTE_ORDER.length; i += 1) {
      const knotX = x - 116 + i * 24;
      graphics.lineBetween(knotX, y - 6, knotX + 8, y + 8);
    }
    graphics.fillStyle(0x07111e, 0.72);
    graphics.fillRoundedRect(x + 82, y - 10, 22, 20, 4);
    graphics.lineStyle(2, 0x79d9ff, 0.68);
    graphics.strokeRoundedRect(x + 82, y - 10, 22, 20, 4);
    graphics.fillStyle(0x84f7d5, 0.64);
    graphics.fillRect(x + 88, y - 4, 12, 4);
    graphics.fillRect(x + 88, y + 2, 8, 4);
  }

  private getCompletedRouteIds(): RouteId[] {
    return ROUTE_ORDER.filter((_routeId, index) => {
      const key = ROUTE_VISUAL_KEYS_BY_ORDER[index];
      return this.visualState.routes[key].unlocked;
    });
  }

  private isCurrentZoneOneOf(zoneIds: readonly HubZoneId[]): boolean {
    return this.legacyHub || zoneIds.includes(this.currentZoneId);
  }

  private createProps() {
    this.drawDroneDock(VILLAGE_SCENE_WIDTH * 0.37, VILLAGE_SCENE_HEIGHT * 0.79);
    this.drawSteamGrate(VILLAGE_SCENE_WIDTH * 0.62, VILLAGE_SCENE_HEIGHT * 0.84);
  }

  private createRainlineAtlas() {
    const { x, y, width, height } = RAINLINE_ATLAS_OBJECT;
    const atlas = this.trackZoneObject(this.add
      .container(x, y)
      .setDepth(9)
      .setName("rainline-atlas-object"));
    this.registerVisualQaRectSurface(
      "rainline-atlas-object",
      "world-overlay",
      () => this.makeWorldRectFromCenter(x, y, width, height),
      {
        scope: "zone",
        text: "Rainline Atlas",
        getVisible: () => this.isVisualQaGameObjectVisible(atlas)
      }
    );
    const body = this.add.graphics();
    body
      .fillStyle(0x07111e, 0.84)
      .fillRoundedRect(-width / 2, -height / 2, width, height, 8);
    body
      .lineStyle(3, 0x84f7d5, 0.68)
      .strokeRoundedRect(-width / 2, -height / 2, width, height, 8);
    body.lineStyle(2, 0xffca7a, 0.58);
    body.lineBetween(-22, -12, 18, -12);
    body.lineBetween(-20, 2, 24, 2);
    body.lineBetween(-16, 16, 18, 16);
    body.fillStyle(0x79d9ff, 0.8).fillCircle(-23, -12, 4);
    body.fillStyle(0xffca7a, 0.86).fillCircle(24, 2, 4);
    body.fillStyle(0x84f7d5, 0.88).fillCircle(18, 16, 4);
    const label = this.addVisualQaTextSurface(
      "rainline-atlas-monogram",
      "rainline-atlas-label",
      0,
      -1,
      "AT",
      {
        fontFamily: "Inter, Segoe UI, sans-serif",
        fontSize: "16px",
        fontStyle: "900",
        color: "#ecfff8",
        resolution: 2
      },
      { scope: "zone" }
    )
      .setOrigin(0.5)
      .setAlpha(0.9);
    atlas.add([body, label]);

    this.atlasZone = this.trackZoneObject(this.add
      .zone(x, y, width + 16, height + 12)
      .setName("rainline-atlas-hit-zone")
      .setDepth(11)
      .setInteractive({ useHandCursor: true })
      .on("pointerover", () => this.showRainlineAtlasTooltip(true))
      .on("pointerout", () => this.showRainlineAtlasTooltip(false))
      .on("pointerdown", () =>
        this.queueInteractionAt(x, y, "up", () => this.openRainlineAtlas())
      ));

    this.atlasTooltip = this.trackZoneObject(this.addVisualQaTextSurface(
      "rainline-atlas-tooltip",
      "rainline-atlas-label",
      x,
      y - height / 2 - 12,
      "Rainline Atlas",
      {
        fontFamily: "Inter, Segoe UI, sans-serif",
        fontSize: "16px",
        color: "#ecfff8",
        backgroundColor: "rgba(7, 11, 18, 0.78)",
        padding: { x: 10, y: 6 },
        resolution: 2
      },
      { scope: "zone" }
    )
      .setOrigin(0.5, 1)
      .setDepth(21)
      .setAlpha(0));

    this.atlasContainer = atlas;
    this.updateRainlineAtlasVisibility();
  }

  private createDockPostcardRack() {
    const rack = this.trackZoneObject(
      this.add
        .container(500, 418)
        .setDepth(8)
        .setName("dock-postcard-rack")
    );
    this.registerVisualQaRectSurface(
      "dock-postcard-rack",
      "dock-postcard-rack",
      () => this.makeWorldRectFromCenter(rack.x, rack.y, 300, 92),
      {
        scope: "zone",
        text: "Remembered postcards",
        getVisible: () => this.isVisualQaGameObjectVisible(rack)
      }
    );
    const body = this.add.graphics();
    body
      .fillStyle(0x07111e, 0.82)
      .fillRoundedRect(-150, -46, 300, 92, 8)
      .lineStyle(3, 0xffca7a, 0.58)
      .strokeRoundedRect(-150, -46, 300, 92, 8);
    body.fillStyle(0x84f7d5, 0.28).fillRect(-128, -12, 52, 28);
    body.fillStyle(0xffca7a, 0.24).fillRect(-62, -12, 52, 28);
    body.fillStyle(0x79d9ff, 0.22).fillRect(4, -12, 52, 28);
    const text = this.addVisualQaTextSurface(
      "dock-postcard-rack-text",
      "dock-postcard-rack",
      70,
      -32,
      "",
      {
        fontFamily: "Inter, Segoe UI, sans-serif",
        fontSize: "14px",
        color: "#ecfff8",
        lineSpacing: 4,
        wordWrap: { width: 150 },
        resolution: 2
      },
      { scope: "zone" }
    )
      .setOrigin(0.5, 0);
    rack.add([body, text]);
    this.dockPostcardRack = rack;
    this.dockPostcardRackText = text;
    this.updateDockPostcardRackText();
  }

  private updateRainlineAtlasVisibility() {
    const visible = shouldShowRainlineAtlas(this.visualState);
    this.atlasContainer?.setVisible(visible);
    this.atlasZone?.setVisible(visible);
    if (visible) {
      this.atlasZone?.setInteractive({ useHandCursor: true });
    } else {
      this.atlasTooltip?.setAlpha(0);
      this.atlasZone?.disableInteractive();
    }
  }

  private updateDockPostcardRackText() {
    const visible = shouldShowRainlineAtlas(this.visualState);
    this.dockPostcardRack?.setVisible(visible);
    if (!this.dockPostcardRackText) return;
    if (!visible) {
      this.dockPostcardRackText.setText("");
      return;
    }
    this.dockPostcardRackText.setText(
      [
        `Remembered postcards: ${Math.min(this.visualState.rememberedRoutePostcardCount, 6)}/6`,
        `Evidence filed: ${this.visualState.discoveredWorldEvidenceCount}/7`,
        this.visualState.featuredPostcardTitle
          ? `Featured: ${this.visualState.featuredPostcardTitle}`
          : "Featured: none",
        "Greenline: locked preview, not open in EA",
        this.visualState.sisterRecognition.dockSummary
      ].join("\n")
    );
  }

  private showRainlineAtlasTooltip(visible: boolean) {
    if (!shouldShowRainlineAtlas(this.visualState)) return;
    this.atlasTooltip?.setAlpha(visible ? 0.92 : 0);
  }

  private openRainlineAtlas() {
    this.onOpenAtlas();
  }

  private drawDroneDock(x: number, y: number) {
    const pad = this.trackZoneObject(this.add.graphics().setDepth(4));
    pad.fillStyle(0x07111e, 0.62).fillRoundedRect(x - 46, y - 14, 92, 28, 8);
    pad.lineStyle(3, 0x79d9ff, 0.42).strokeRoundedRect(x - 46, y - 14, 92, 28, 8);
    pad.fillStyle(0xffca7a, 0.42).fillRect(x - 30, y - 4, 22, 8);
    pad.fillStyle(0x84f7d5, 0.38).fillRect(x + 12, y - 4, 22, 8);
    this.addBlocker(x, y, 82, 26);

    const drone = this.trackZoneObject(this.add.container(x + 18, y - 28).setDepth(6));
    const body = this.add.graphics();
    body.fillStyle(0x101827, 0.96).fillRoundedRect(-14, -6, 28, 12, 6);
    body.lineStyle(2, 0x84f7d5, 0.72).strokeRoundedRect(-14, -6, 28, 12, 6);
    body.fillStyle(0xffca7a, 0.88).fillCircle(0, 0, 3);
    body.lineStyle(2, 0x79d9ff, 0.55);
    body.lineBetween(-18, 0, -30, -6);
    body.lineBetween(18, 0, 30, -6);
    body.fillStyle(0x79d9ff, 0.5).fillEllipse(-34, -6, 18, 5);
    body.fillStyle(0x79d9ff, 0.5).fillEllipse(34, -6, 18, 5);
    drone.add(body);
    this.droneProp = drone;
    this.droneBaseY = drone.y;
  }

  private drawSteamGrate(x: number, y: number) {
    const grate = this.trackZoneObject(this.add.graphics().setDepth(4));
    grate.fillStyle(0x07111e, 0.58).fillEllipse(x, y + 14, 86, 22);
    grate.lineStyle(3, 0x79d9ff, 0.28).strokeEllipse(x, y + 14, 74, 16);
    grate.lineStyle(3, 0x79d9ff, 0.22);
    grate.lineBetween(x - 18, y + 4, x - 30, y - 20);
    grate.lineBetween(x, y + 2, x + 2, y - 24);
    grate.lineBetween(x + 18, y + 4, x + 30, y - 18);
  }

  private updateProps(time: number) {
    if (!this.droneProp || this.reducedMotion) return;

    const bob = Math.sin(time / 380);
    this.droneProp.setY(this.droneBaseY + bob * 3);
    this.droneProp.setRotation(Math.sin(time / 550) * 0.035);
  }

  private createNpc() {
    const anchor = this.getActiveNpcAnchor();
    if (!anchor) return;

    const { x, y } = anchor.anchor;
    const npcFacing: HubZoneFacing = anchor.facing;
    const label = anchor.npcId === "sister" ? "Sister" : "Miri";
    const bodyColor = anchor.npcId === "sister" ? 0x84f7d5 : 0xffca7a;
    const haloColor = anchor.npcId === "sister" ? 0xffca7a : 0x9aa2ff;
    const npc = this.trackZoneObject(this.add.graphics().setDepth(5));
    npc.fillStyle(haloColor, 0.18).fillCircle(x, y - 4, 22);
    npc.lineStyle(2, haloColor, 0.58).strokeCircle(x, y - 4, 14);
    npc.fillStyle(0x07111e, 0.92).fillCircle(x, y - 4, 11);
    npc.fillStyle(bodyColor, 0.96).fillCircle(x, y - 4, 5);
    npc.lineStyle(1, bodyColor, 0.72).strokeCircle(x, y - 4, 7);
    npc.lineStyle(1, 0x84f7d5, 0.44).lineBetween(x - 16, y + 16, x + 16, y + 16);
    this.trackZoneObject(this.add
      .zone(x, y, 64, 72)
      .setDepth(8)
      .setInteractive({ useHandCursor: true })
      .on("pointerdown", () =>
        this.queueInteractionAt(x, y, npcFacing, () => this.talkToNpc())
      ));

    this.npcLabel = this.trackZoneObject(this.addVisualQaTextSurface(
      `npc-label:${anchor.npcId}`,
      "npc-label",
      x,
      y + 24,
      label,
      {
        fontFamily: "Inter, Segoe UI, sans-serif",
        fontSize: "16px",
        color: anchor.npcId === "sister" ? "#84f7d5" : "#ffca7a",
        resolution: 2
      },
      { scope: "zone" }
    )
      .setOrigin(0.5)
      .setDepth(7));

    this.npcBubble = this.trackZoneObject(this.addVisualQaTextSurface(
      "npc-bubble",
      "npc-bubble",
      x - 26,
      y - 12,
      getNpcAmbientLine(anchor.npcId, this.visualState, this.currentZoneId),
      {
        fontFamily: "Inter, Segoe UI, sans-serif",
        fontSize: "15px",
        color: "#ecfff8",
        backgroundColor: "rgba(7, 11, 18, 0.72)",
        padding: { x: 12, y: 8 },
        wordWrap: { width: 270 },
        resolution: 2
      },
      { scope: "zone" }
    )
      .setOrigin(1, 0)
      .setDepth(7)
      .setAlpha(this.isWalkableMode() ? 0.88 : 0));
    this.npcInteractionAnchor = { x, y, label, npcId: anchor.npcId };
    this.updateWorldPromptVisibility();
  }

  private updateWorldPromptVisibility() {
    const visible =
      this.isWalkableMode() &&
      !this.worldPromptsSuppressed &&
      !this.prefersTapPrompts();
    this.prompt?.setVisible?.(visible);
    this.npcBubble?.setVisible?.(visible);
    this.npcLabel?.setVisible?.(visible);
    this.zoneArrivalLabel?.setVisible?.(visible);
    this.publishVisualQaWorldMetadata();
  }

  private getActiveNpcAnchor():
    | {
        readonly anchor: { readonly x: number; readonly y: number };
        readonly npcId: VillageNpcId;
        readonly facing: HubZoneFacing;
        readonly priority: number;
      }
    | null {
    if (this.legacyHub) {
      return {
        anchor: MIRI_NPC_ANCHOR,
        npcId: "miri",
        facing: "down",
        priority: 10
      };
    }
    return (
      HUB_ZONE_REGISTRY[this.currentZoneId].npcAnchors
        .filter((candidate) => this.shouldRenderNpcAnchor(candidate.npcId))
        .sort((left, right) => right.priority - left.priority)[0] ?? null
    );
  }

  private shouldRenderNpcAnchor(npcId: VillageNpcId): boolean {
    if (npcId === "sister") {
      return this.visualState.prestige.firstWatershedComplete;
    }
    return true;
  }

  private createPlayer() {
    if (this.textures.exists(PLAYER_AVATAR_TEXTURE_KEY)) {
      this.textures.remove(PLAYER_AVATAR_TEXTURE_KEY);
    }

    const texture = this.textures.createCanvas(
      PLAYER_AVATAR_TEXTURE_KEY,
      PLAYER_AVATAR_TEXTURE_WIDTH,
      PLAYER_AVATAR_TEXTURE_HEIGHT
    );
    const ctx = texture!.getContext();

    ctx.shadowColor = "#84f7d5";
    ctx.shadowBlur = 22;
    ctx.fillStyle = "rgba(132, 247, 213, 0.26)";
    ctx.beginPath();
    ctx.arc(32, 45, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    ctx.strokeStyle = "rgba(132, 247, 213, 0.78)";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(32, 45, 19, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = "#07111e";
    ctx.beginPath();
    ctx.moveTo(32, 16);
    ctx.lineTo(52, 45);
    ctx.lineTo(32, 74);
    ctx.lineTo(12, 45);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = "#ffca7a";
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = "#84f7d5";
    ctx.beginPath();
    ctx.arc(32, 45, 8, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "rgba(255, 202, 122, 0.92)";
    ctx.beginPath();
    ctx.moveTo(32, 88);
    ctx.lineTo(24, 70);
    ctx.lineTo(40, 70);
    ctx.closePath();
    ctx.fill();
    texture!.refresh();

    const spawn = this.legacyHub
      ? PLAYER_SPAWN
      : HUB_ZONE_REGISTRY[this.currentZoneId].defaultSpawnPoint;
    this.player = this.physics.add.sprite(
      spawn.x,
      spawn.y,
      PLAYER_AVATAR_TEXTURE_KEY
    );
    this.player
      .setSize(PLAYER_FOOT_COLLIDER.width, PLAYER_FOOT_COLLIDER.height)
      .setOffset(PLAYER_FOOT_COLLIDER.offsetX, PLAYER_FOOT_COLLIDER.offsetY);
    this.player.setDepth(10);
    this.player.setCollideWorldBounds(true);
  }

  private createRain() {
    this.rain = this.add.group();
    for (let i = 0; i < 86; i += 1) {
      const line = this.add
        .rectangle(
          Phaser.Math.Between(0, VILLAGE_SCENE_WIDTH),
          Phaser.Math.Between(0, VILLAGE_SCENE_HEIGHT),
          i % 7 === 0 ? 3 : 2,
          Phaser.Math.Between(16, 36),
          0x79d9ff,
          i % 6 === 0 ? 0.32 : 0.2
        )
        .setDepth(12);
      this.rain.add(line);
    }
  }

  private registerGroundClickHandler() {
    this.input.on(
      "pointerdown",
      (
        pointer: Phaser.Input.Pointer,
        currentlyOver: Phaser.GameObjects.GameObject[] = []
      ) => {
        if (
          this.reducedMotion ||
          currentlyOver.length > 0 ||
          !this.isWalkableMode()
        ) {
          return;
        }
        this.walkTo(pointer.worldX ?? pointer.x, pointer.worldY ?? pointer.y);
      }
    );
  }

  walkTo(x: number, y: number) {
    this.pendingInteraction = null;
    this.walkTarget = {
      x: clamp(x, 0, VILLAGE_SCENE_WIDTH),
      y: clamp(y, 0, VILLAGE_SCENE_HEIGHT)
    };
  }

  private queueInteractionAt(
    x: number,
    y: number,
    facing: HubZoneFacing,
    run: () => void
  ) {
    if (this.reducedMotion || !this.player || !this.isWalkableMode()) {
      this.clearWalkTarget();
      this.setAvatarFacing(facing);
      run();
      return;
    }

    const target = {
      x: clamp(x, 0, VILLAGE_SCENE_WIDTH),
      y: clamp(y, 0, VILLAGE_SCENE_HEIGHT)
    };
    this.pendingInteraction = { ...target, facing, run };
    this.walkTarget = target;
  }

  private clearWalkTarget() {
    this.walkTarget = null;
    this.pendingInteraction = null;
  }

  private moveTowardWalkTarget(delta: number) {
    if (!this.player || !this.walkTarget) return;

    const dx = this.walkTarget.x - this.player.x;
    const dy = this.walkTarget.y - this.player.y;
    const distance = Math.hypot(dx, dy);
    const maxStep = AVATAR_WALK_SPEED * (delta / 1000);

    if (distance <= Math.max(WALK_TARGET_EPSILON, maxStep)) {
      const pendingInteraction = this.pendingInteraction;
      this.player.setVelocity(0, 0);
      this.player.setPosition(this.walkTarget.x, this.walkTarget.y);
      this.walkTarget = null;
      this.pendingInteraction = null;
      if (pendingInteraction) {
        this.setAvatarFacing(pendingInteraction.facing);
        pendingInteraction.run();
      }
      return;
    }

    this.setAvatarFacing(this.getFacingFromDelta(dx, dy));
    this.player.setVelocity(
      (dx / distance) * AVATAR_WALK_SPEED,
      (dy / distance) * AVATAR_WALK_SPEED
    );
  }

  private getFacingFromDelta(dx: number, dy: number): HubZoneFacing {
    if (Math.abs(dx) > Math.abs(dy)) {
      return dx < 0 ? "left" : "right";
    }
    return dy < 0 ? "up" : "down";
  }

  private setAvatarFacing(facing: HubZoneFacing) {
    this.avatarFacing = facing;
    if (!this.player) return;
    this.player.setFlipX?.(facing === "left");
  }

  private showZoneArrivalLabel() {
    if (!this.isWalkableMode() || this.visitedZoneLabels.has(this.currentZoneId)) {
      return;
    }
    const add = this.add as Phaser.GameObjects.GameObjectFactory | undefined;
    if (!add?.text) return;

    this.visitedZoneLabels.add(this.currentZoneId);
    const label = this.trackZoneObject(
      this.addVisualQaTextSurface(
          `zone-arrival-label:${this.currentZoneId}`,
          "zone-arrival-label",
          VILLAGE_SCENE_WIDTH / 2,
          this.prefersTapPrompts() ? 122 : 118,
          this.reducedMotion
            ? HUB_ZONE_REGISTRY[this.currentZoneId].displayName
            : `Entered ${HUB_ZONE_REGISTRY[this.currentZoneId].displayName}`,
          {
            fontFamily: "Inter, Segoe UI, sans-serif",
            fontSize: this.reducedMotion ? "17px" : "18px",
            color: "#ecfff8",
            backgroundColor: "rgba(7, 11, 18, 0.76)",
            padding: { x: 12, y: 6 },
            resolution: 2
          },
          { scope: "zone" }
        )
        .setOrigin(0.5)
        .setDepth(22)
        .setAlpha(0.94)
    );
    this.zoneArrivalLabel = label;
    this.updateWorldPromptVisibility();

    if (!this.reducedMotion) {
      this.tweens?.add({
        targets: label,
        alpha: 0,
        delay: 1600,
        duration: 450
      });
    }
  }

  private updatePlayer(delta = 16) {
    if (!this.player) return;
    const speed = AVATAR_WALK_SPEED;
    let vx = 0;
    let vy = 0;

    if (this.cursors?.left.isDown || this.keys?.A?.isDown) vx -= speed;
    if (this.cursors?.right.isDown || this.keys?.D?.isDown) vx += speed;
    if (this.cursors?.up.isDown || this.keys?.W?.isDown) vy -= speed;
    if (this.cursors?.down.isDown || this.keys?.S?.isDown) vy += speed;

    if (vx !== 0 && vy !== 0) {
      vx *= 0.707;
      vy *= 0.707;
    }

    if (vx !== 0 || vy !== 0) {
      this.clearWalkTarget();
      this.setAvatarFacing(this.getFacingFromDelta(vx, vy));
      this.player.setVelocity(vx, vy);
      return;
    }

    if (this.walkTarget) {
      this.moveTowardWalkTarget(delta);
      return;
    }

    this.player.setVelocity(vx, vy);
  }

  private updateInteractionPrompt() {
    if (!this.player || !this.prompt) return;
    let nearest: BuildingZone | null = null;
    let nearestDistance = Number.POSITIVE_INFINITY;

    for (const building of this.buildings) {
      const distance = Phaser.Math.Distance.Between(
        this.player.x,
        this.player.y,
        building.x,
        building.y
      );
      if (distance < nearestDistance) {
        nearest = building;
        nearestDistance = distance;
      }
    }

    let nearestPanel: PanelTriggerZone | null = null;
    let nearestPanelDistance = Number.POSITIVE_INFINITY;
    for (const panelTrigger of this.panelTriggers) {
      const distance = Phaser.Math.Distance.Between(
        this.player.x,
        this.player.y,
        panelTrigger.x,
        panelTrigger.y
      );
      if (distance < nearestPanelDistance) {
        nearestPanel = panelTrigger;
        nearestPanelDistance = distance;
      }
    }

    let nearestTransition: TransitionZone | null = null;
    let nearestTransitionDistance = Number.POSITIVE_INFINITY;
    for (const transitionTrigger of this.transitionTriggers) {
      const distance = Phaser.Math.Distance.Between(
        this.player.x,
        this.player.y,
        transitionTrigger.x,
        transitionTrigger.y
      );
      if (distance < nearestTransitionDistance) {
        nearestTransition = transitionTrigger;
        nearestTransitionDistance = distance;
      }
    }

    const npcDistance = this.npcInteractionAnchor
      ? Phaser.Math.Distance.Between(
          this.player.x,
          this.player.y,
          this.npcInteractionAnchor.x,
          this.npcInteractionAnchor.y
        )
      : Number.POSITIVE_INFINITY;
    const nearestInteractiveDistance = Math.min(
      nearestDistance,
      nearestPanelDistance,
      nearestTransitionDistance
    );
    this.nearNpc = npcDistance < 76 && npcDistance <= nearestInteractiveDistance;
    this.nearestBuilding = nearestDistance < 132 ? nearest : null;
    this.nearestPanelTrigger =
      nearestPanelDistance < 132 ? nearestPanel : null;
    this.nearestTransitionTrigger =
      nearestTransitionDistance < 132 ? nearestTransition : null;
    if (this.nearNpc) {
      this.nearestBuilding = null;
      this.nearestPanelTrigger = null;
      this.nearestTransitionTrigger = null;
      this.prompt.setText(
        this.getActionPromptText(
          `Talk to ${this.npcInteractionAnchor?.label ?? "NPC"}`
        )
      );
    } else if (this.nearestPanelTrigger) {
      this.nearestBuilding = null;
      this.nearestTransitionTrigger = null;
      this.prompt.setText(
        this.getActionPromptText(
          this.nearestPanelTrigger.trigger.interactionPrompt
        )
      );
    } else if (this.nearestTransitionTrigger) {
      this.nearestBuilding = null;
      this.prompt.setText(
        this.nearestTransitionTrigger.locked
          ? "Path locked until the first Watershed"
          : this.getActionPromptText(
              this.getTransitionLabel(this.nearestTransitionTrigger.trigger)
            )
      );
    } else if (this.nearestBuilding) {
      this.prompt.setText(
        this.getActionPromptText(
          this.legacyHub
            ? this.nearestBuilding.name
            : `Enter ${this.nearestBuilding.name}`
        )
      );
    } else {
      this.prompt.setText(this.getIdlePromptText());
    }
    this.publishVisualQaWorldMetadata();
  }

  private getActionPromptText(rawAction: string): string {
    const action = rawAction.replace(/^E\s*[-:]\s*/i, "");
    return this.prefersTapPrompts()
      ? `Tap: ${action}`
      : `Press E or click: ${action}`;
  }

  private getIdlePromptText(): string {
    if (this.prefersTapPrompts()) {
      return this.legacyHub
        ? "Tap buildings for quick access."
        : `${HUB_ZONE_REGISTRY[this.currentZoneId].displayName} - tap ground or objects.`;
    }

    return this.legacyHub
      ? "WASD/arrows - visit buildings for quick access."
      : `${HUB_ZONE_REGISTRY[this.currentZoneId].displayName} - click ground to walk.`;
  }

  private prefersTapPrompts(): boolean {
    const view = this.scale?.canvas?.ownerDocument?.defaultView;
    const compactViewport =
      typeof view?.innerWidth === "number" && view.innerWidth <= 700;
    const coarsePointer =
      view?.matchMedia?.("(pointer: coarse)")?.matches ?? false;
    return compactViewport || coarsePointer;
  }

  private updateRain(delta: number) {
    if (this.reducedMotion) return;
    if (!this.rain) return;

    const distance = delta * 0.5;
    this.rain.children.each((child) => {
      const drop = child as Phaser.GameObjects.Rectangle;
      drop.y += distance;
      drop.x -= distance * 0.2;
      if (drop.y > VILLAGE_SCENE_HEIGHT + 20) {
        drop.y = -20;
        drop.x = Phaser.Math.Between(0, VILLAGE_SCENE_WIDTH);
      }
      return true;
    });
  }

  enterZoneFromBuilding(building: BuildingZone) {
    if (this.legacyHub) {
      this.visitBuilding(building);
      return;
    }
    const transition = this.getTransitionForBuilding(building.id);
    if (!transition) return;
    this.queueInteractionAt(
      transition.entryPoint.x,
      transition.entryPoint.y,
      transition.facing,
      () => this.enterZone(transition.toZone)
    );
  }

  private enterZoneFromBuildingImmediately(building: BuildingZone) {
    const transition = this.getTransitionForBuilding(building.id);
    if (!transition) return;
    this.setAvatarFacing(transition.facing);
    this.enterZone(transition.toZone);
  }

  private getTransitionForBuilding(
    buildingId: BuildingId
  ): HubZoneTransitionTrigger | undefined {
    const transition = getHubZoneTransitionsFrom("commons-plaza").find(
      (candidate) =>
        candidate.triggerKind === "building_hit_zone" &&
        candidate.sourceBuildingId === buildingId
    );
    return transition;
  }

  private enterPanelFromTrigger(
    trigger: HubZonePanelTrigger,
    x: number,
    y: number
  ) {
    this.queueInteractionAt(x, y, "up", () =>
      this.visitBuilding(trigger.opensPanelFor)
    );
  }

  private enterZoneFromTransition(
    trigger: HubZoneTransitionTrigger,
    anchor = this.getTransitionAnchor(trigger)
  ) {
    this.queueInteractionAt(anchor.x, anchor.y, trigger.facing, () =>
      this.resolveTransition(trigger)
    );
  }

  private resolveTransition(trigger: HubZoneTransitionTrigger) {
    if (!this.isTransitionUnlockedForVisualState(trigger)) {
      if (!this.reducedMotion) {
        this.cameras.main.flash(90, 255, 202, 122, false);
      }
      return;
    }
    this.enterZone(trigger.toZone);
  }

  enterZone(
    zoneId: HubZoneId,
    options: { persist?: boolean } = { persist: true }
  ) {
    if (!isHubZoneId(zoneId)) return;
    this.clearWalkTarget();
    this.currentZoneId = zoneId;
    if (options.persist !== false) {
      this.onEnterZone(zoneId);
    }
    this.buildActiveZone();
    const spawn = HUB_ZONE_REGISTRY[zoneId].defaultSpawnPoint;
    this.player?.setPosition(spawn.x, spawn.y);
    this.showZoneArrivalLabel();
    if (!this.reducedMotion) {
      this.cameras.main.flash(90, 132, 247, 213, false);
    }
  }

  visitBuilding(building: BuildingZone | BuildingId) {
    const buildingId = typeof building === "string" ? building : building.id;
    this.onVisitBuilding(buildingId);
    if (!this.reducedMotion) {
      this.cameras.main.flash(120, 132, 247, 213, false);
    }
  }

  private talkToNpc() {
    if (this.npcInteractionAnchor?.npcId !== "sister") {
      this.onTalkToNpc();
    }
    this.updateNpcBubbleLine();
    if (!this.reducedMotion) {
      this.cameras.main.flash(90, 255, 202, 122, false);
    }
  }

  private updateNpcBubbleLine() {
    const npcId = this.npcInteractionAnchor?.npcId ?? "miri";
    this.npcBubble?.setText(
      getNpcAmbientLine(npcId, this.visualState, this.currentZoneId)
    );
    this.publishVisualQaWorldMetadata();
  }

  private publishVisualQaWorldMetadata() {
    if (!import.meta.env.DEV || typeof window === "undefined") return;
    const surfaces = Array.from(this.visualQaWorldSurfaces.values())
      .map((surface): VisualQaWorldSurface | null => {
        const worldRect = surface.getWorldRect();
        if (!worldRect) return null;
        return {
          id: surface.id,
          kind: surface.kind,
          text: surface.getText(),
          visible: surface.getVisible(),
          safeZone: surface.safeZone,
          worldRect
        };
      })
      .filter((surface): surface is VisualQaWorldSurface => Boolean(surface));

    window.__NEON_VISUAL_QA_WORLD__ = {
      sceneWidth: VILLAGE_SCENE_WIDTH,
      sceneHeight: VILLAGE_SCENE_HEIGHT,
      worldPromptsSuppressed: this.worldPromptsSuppressed,
      surfaces,
      textSurfaces: surfaces
    };
  }

  private isTransitionUnlockedForVisualState(
    trigger: HubZoneTransitionTrigger
  ): boolean {
    switch (trigger.gating?.kind ?? "always") {
      case "always":
        return true;
      case "first_watershed_complete":
        return this.visualState.prestige.firstWatershedComplete;
    }
  }

  private updateTransitionLockStates() {
    for (const transition of this.transitionTriggers) {
      transition.locked = !this.isTransitionUnlockedForVisualState(
        transition.trigger
      );
    }
  }

  private getPulse(time: number, speed: number): number {
    if (this.reducedMotion) return 0.5;
    return 0.5 + Math.sin(time / speed) * 0.5;
  }

  private addBlocker(x: number, y: number, width: number, height: number) {
    const blocker = this.add.rectangle(x, y, width, height, 0xffffff, 0);
    this.physics.add.existing(blocker, true);
    this.blockers.add(blocker);
  }

  private isWalkableMode(): boolean {
    return this.mode === "full" || this.mode === "expanded";
  }
}

function getSceneRectForHitZone(buildingId: BuildingId): BuildingRenderDefinition {
  const zone = PAINTED_HIT_ZONES[buildingId];
  const width = VILLAGE_SCENE_WIDTH * zone.wPct;
  const height = VILLAGE_SCENE_HEIGHT * zone.hPct;
  return {
    id: buildingId,
    x: VILLAGE_SCENE_WIDTH * (zone.xPct + zone.wPct / 2),
    y: VILLAGE_SCENE_HEIGHT * (zone.yPct + zone.hPct / 2),
    width,
    height
  };
}

function getVillageBuildingLabel(buildingId: BuildingId): string {
  if (buildingId === "project_board") return "Project Board";
  return BUILDINGS[buildingId].displayName;
}

function hexColorToNumber(hex: string): number {
  const normalized = hex.replace("#", "");
  const parsed = Number.parseInt(normalized, 16);
  return Number.isFinite(parsed) ? parsed : 0x16202a;
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}
