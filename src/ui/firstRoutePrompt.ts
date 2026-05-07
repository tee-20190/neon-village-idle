import type { GameState } from "../sim/types";
import { getFirstRouteChoiceOptions } from "../sim/worldAscension";

export function shouldPromptForFirstRouteAfterWatershed(
  previous: GameState,
  next: GameState
): boolean {
  return (
    previous.world.firstRouteId === null &&
    next.world.firstRouteId === null &&
    previous.prestige.watershed.generation === 0 &&
    next.prestige.watershed.generation > previous.prestige.watershed.generation &&
    getFirstRouteChoiceOptions(next).length > 0
  );
}
