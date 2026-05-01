import { useEffect, useRef } from "react";
import Phaser from "phaser";
import { VillageScene } from "./VillageScene";
import type { BuildingId } from "../sim/types";
import type { VillageVisualState } from "./visualState";

export default function PhaserVillage({
  visualState,
  onVisitBuilding,
  onTalkToNpc
}: {
  visualState: VillageVisualState;
  onVisitBuilding: (buildingId: BuildingId) => void;
  onTalkToNpc: () => void;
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
      () => talkRef.current()
    );
    sceneRef.current = scene;

    gameRef.current = new Phaser.Game({
      type: Phaser.AUTO,
      parent: mountRef.current,
      width: 960,
      height: 540,
      backgroundColor: "#070b12",
      pixelArt: true,
      physics: {
        default: "arcade",
        arcade: {
          debug: false
        }
      },
      scale: {
        mode: Phaser.Scale.RESIZE,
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
