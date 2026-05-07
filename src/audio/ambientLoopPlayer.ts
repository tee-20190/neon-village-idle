import * as AudioEngine from "./AudioEngine";

const MAX_SIMULTANEOUS_AMBIENT_LOOPS = 2;

let activeLoopIds: readonly string[] = [];

export function update(activeLoops: readonly string[]): void {
  const nextLoopIds = activeLoops
    .filter((assetId) => assetId.startsWith("ambient_loop_"))
    .slice(0, MAX_SIMULTANEOUS_AMBIENT_LOOPS);

  if (areLoopSetsEqual(activeLoopIds, nextLoopIds)) return;

  const previousLoopIds = activeLoopIds;
  const arriving = nextLoopIds.filter((assetId) => !previousLoopIds.includes(assetId));
  const departing = previousLoopIds.filter((assetId) => !nextLoopIds.includes(assetId));
  activeLoopIds = nextLoopIds;

  if (nextLoopIds.length === 0) {
    if (previousLoopIds.length > 0) AudioEngine.stopAmbientLoop();
    return;
  }

  if (arriving.length > 0) {
    for (const assetId of arriving) {
      AudioEngine.playAmbientLoop(assetId);
    }
    return;
  }

  if (departing.length > 0) {
    AudioEngine.playAmbientLoop(nextLoopIds[0]);
  }
}

export function resetAmbientLoopPlayerForTest(): void {
  activeLoopIds = [];
}

function areLoopSetsEqual(
  left: readonly string[],
  right: readonly string[]
): boolean {
  return (
    left.length === right.length &&
    left.every((assetId, index) => assetId === right[index])
  );
}
