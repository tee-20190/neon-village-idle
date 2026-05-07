import { useEffect, useRef, useState } from "react";
import Phaser from "phaser";
import { FEATURE_FLAGS } from "../config/featureFlags";
import { VillageScene } from "./VillageScene";
import RainlinePlate from "./RainlinePlate";
import {
  VILLAGE_SCENE_HEIGHT,
  VILLAGE_SCENE_WIDTH,
  type VillageSceneMode
} from "./sceneDimensions";
import type { BuildingId } from "../sim/types";
import type { VillageVisualState } from "./visualState";

export default function PhaserVillage({
  visualState,
  onVisitBuilding,
  onTalkToNpc,
  onOpenAtlas = () => {},
  mode = "full",
  reducedMotion = false,
  ambientCuesSuppressed = false
}: {
  visualState: VillageVisualState;
  onVisitBuilding: (buildingId: BuildingId) => void;
  onTalkToNpc: () => void;
  onOpenAtlas?: () => void;
  mode?: VillageSceneMode;
  reducedMotion?: boolean;
  ambientCuesSuppressed?: boolean;
}) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const gameRef = useRef<Phaser.Game | null>(null);
  const sceneRef = useRef<VillageScene | null>(null);
  const [plateMisaligned, setPlateMisaligned] = useState(false);
  const visitRef = useRef(onVisitBuilding);
  const talkRef = useRef(onTalkToNpc);
  const atlasRef = useRef(onOpenAtlas);
  const domBackdropActive =
    FEATURE_FLAGS.enableRainlinePlateV1 && !plateMisaligned;
  visitRef.current = onVisitBuilding;
  talkRef.current = onTalkToNpc;
  atlasRef.current = onOpenAtlas;

  useEffect(() => {
    if (!mountRef.current || gameRef.current) return;

    const scene = new VillageScene(
      (buildingId) => visitRef.current(buildingId),
      () => talkRef.current(),
      {
        mode,
        onOpenAtlas: () => atlasRef.current(),
        reducedMotion,
        ambientCuesSuppressed,
        domBackdropActive
      }
    );
    sceneRef.current = scene;

    gameRef.current = new Phaser.Game({
      type: Phaser.AUTO,
      parent: mountRef.current,
      width: VILLAGE_SCENE_WIDTH,
      height: VILLAGE_SCENE_HEIGHT,
      backgroundColor: "#070b12",
      transparent: domBackdropActive,
      pixelArt: false,
      roundPixels: false,
      render: {
        antialias: true,
        antialiasGL: true,
        pixelArt: false,
        roundPixels: false
      },
      audio: {
        noAudio: true
      },
      physics: {
        default: "arcade",
        arcade: {
          debug: false
        }
      },
      scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH,
        zoom: 1
      },
      scene
    });

    return () => {
      gameRef.current?.destroy(true);
      gameRef.current = null;
      sceneRef.current = null;
    };
  }, [mode, reducedMotion]);

  useEffect(() => {
    sceneRef.current?.setDomBackdropActive?.(domBackdropActive);
  }, [domBackdropActive]);

  useEffect(() => {
    sceneRef.current?.setVisualState(visualState);
  }, [visualState]);

  useEffect(() => {
    sceneRef.current?.setAmbientCuesSuppressed(ambientCuesSuppressed);
  }, [ambientCuesSuppressed]);

  return (
    <div
      className="village-canvas"
      data-objective-building={visualState.objective.targetBuildingId ?? "none"}
    >
      <div className="village-stage">
        {FEATURE_FLAGS.enableRainlinePlateV1 ? (
          <RainlinePlate
            reducedMotion={reducedMotion}
            onAnchorMisalignment={setPlateMisaligned}
          />
        ) : null}
        <div ref={mountRef} className="village-phaser-mount" />
      </div>
    </div>
  );
}
