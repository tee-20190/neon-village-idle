import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { createInitialGameState } from "../sim/state";
import type { GameState, VillageProjectId } from "../sim/types";
import {
  ProjectBoardPanel,
  PROJECT_BOARD_FEATURE_ART_URLS
} from "./ProjectBoardPanel";

function makeGameWithCompletedProjects(
  completedProjectIds: VillageProjectId[]
): GameState {
  return {
    ...createInitialGameState(),
    villageProjects: {
      completedProjectIds
    }
  };
}

function renderProjectBoard(game: GameState) {
  return render(
    <ProjectBoardPanel
      game={game}
      highlightedProjectId="map-the-switchyard"
      objectiveActionLabel="Map switchyard"
      onComplete={vi.fn()}
    />
  );
}

afterEach(() => {
  cleanup();
});

describe("ProjectBoardPanel", () => {
  it("keeps the Switchyard feature art hidden before the map project is complete", () => {
    renderProjectBoard(makeGameWithCompletedProjects([]));

    expect(screen.queryByLabelText("Switchyard mapped board art")).toBeNull();
  });

  it("renders the optimized Switchyard feature art after the map project is complete", () => {
    renderProjectBoard(makeGameWithCompletedProjects(["map-the-switchyard"]));

    const feature = screen.getByLabelText("Switchyard mapped board art");
    const image = feature.querySelector<HTMLImageElement>("img");

    expect(feature.getAttribute("data-project-art")).toBe("map-the-switchyard");
    expect(feature.getAttribute("data-state")).toBe("switchyard-mapped");
    expect(image?.getAttribute("src")).toBe(
      PROJECT_BOARD_FEATURE_ART_URLS.switchyardActive
    );
    expect(image?.getAttribute("src")).toContain(
      "project_board_switchyard_active_512.webp"
    );
    expect(screen.getByText("Switchyard mapped")).toBeTruthy();
  });

  it("keeps the feature card copy visible if the image fails", () => {
    renderProjectBoard(makeGameWithCompletedProjects(["map-the-switchyard"]));

    const feature = screen.getByLabelText("Switchyard mapped board art");
    const image = feature.querySelector<HTMLImageElement>("img");
    expect(image).toBeTruthy();

    fireEvent.error(image!);

    expect(image?.hidden).toBe(true);
    expect(screen.getByText("Switchyard mapped")).toBeTruthy();
  });
});
