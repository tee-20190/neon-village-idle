import { useEffect, useRef } from "react";
import Phaser from "phaser";
import { VillageScene } from "./VillageScene";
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
      width: 480,
      height: 270,
      backgroundColor: "#070b12",
      pixelArt: true,
      physics: {
        default: "arcade",
        arcade: {
          debug: false
        }
      },
      scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH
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

  return <div ref={mountRef} className="village-canvas" />;
}
