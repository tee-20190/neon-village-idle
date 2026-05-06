import { useEffect, useRef } from "react";
import Phaser from "phaser";
import { VillageScene } from "./VillageScene";
import { VILLAGE_SCENE_HEIGHT, VILLAGE_SCENE_WIDTH } from "./sceneDimensions";
import type { BuildingId } from "../sim/types";
import type { VillageVisualState } from "./visualState";

export default function PhaserVillage({
  visualState,
  onVisitBuilding,
  onTalkToNpc,
  mode = "strip"
}: {
  visualState: VillageVisualState;
  onVisitBuilding: (buildingId: BuildingId) => void;
  onTalkToNpc: () => void;
  mode?: "strip" | "expanded";
}) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const gameRef = useRef<Phaser.Game | null>(null);
  const sceneRef = useRef<VillageScene | null>(null);
  const visitRef = useRef(onVisitBuilding);
  const talkRef = useRef(onTalkToNpc);
  visitRef.current = onVisitBuilding;
  talkRef.current = onTalkToNpc;

  useEffect(() => {
    if (!mountRef.current || gameRef.current) return;

    const scene = new VillageScene(
      (buildingId) => visitRef.current(buildingId),
      () => talkRef.current(),
      { mode }
    );
    sceneRef.current = scene;

    gameRef.current = new Phaser.Game({
      type: Phaser.AUTO,
      parent: mountRef.current,
      width: VILLAGE_SCENE_WIDTH,
      height: VILLAGE_SCENE_HEIGHT,
      backgroundColor: "#070b12",
      pixelArt: false,
      roundPixels: false,
      render: {
        antialias: true,
        antialiasGL: true,
        pixelArt: false,
        roundPixels: false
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
  }, []);

  useEffect(() => {
    sceneRef.current?.setVisualState(visualState);
  }, [visualState]);

  return (
    <div
      ref={mountRef}
      className="village-canvas"
      data-objective-building={visualState.objective.targetBuildingId ?? "none"}
    />
  );
}
