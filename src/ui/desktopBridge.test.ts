import { afterEach, describe, expect, it, vi } from "vitest";
import {
  syncDesktopAchievementUnlocks,
  syncDesktopRichPresence,
  type NeonVillageDesktopApi
} from "./desktopBridge";

describe("desktop bridge achievement sync", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    Reflect.deleteProperty(window, "neonVillageDesktop");
  });

  it("no-ops in a normal browser without the desktop steam API", () => {
    expect(() =>
      syncDesktopAchievementUnlocks(["first_crew_home"])
    ).not.toThrow();
  });

  it("maps local achievements to Steam achievement keys once", async () => {
    const unlockAchievement = vi.fn().mockResolvedValue({
      ok: true,
      achievementId: "FIRST_CREW_HOME",
      activated: true
    });
    setDesktopApi({
      save: {
        readPayload: () => null,
        writePayload: vi.fn()
      },
      steam: {
        unlockAchievement
      }
    });

    syncDesktopAchievementUnlocks([
      "first_crew_home",
      "first_crew_home",
      "first_project_built"
    ]);
    await Promise.resolve();

    expect(unlockAchievement).toHaveBeenCalledTimes(2);
    expect(unlockAchievement).toHaveBeenNthCalledWith(1, "FIRST_CREW_HOME");
    expect(unlockAchievement).toHaveBeenNthCalledWith(2, "FIRST_PROJECT_BUILT");

    syncDesktopAchievementUnlocks(["first_crew_home"]);
    expect(unlockAchievement).toHaveBeenCalledTimes(2);
  });

  it("does not retry failed unlocks every tick in the same session", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    const unlockAchievement = vi.fn().mockResolvedValue({
      ok: false,
      achievementId: "ROUTE_MEMORY_LEARNED",
      error: "Steam client is unavailable."
    });
    setDesktopApi({
      save: {
        readPayload: () => null,
        writePayload: vi.fn()
      },
      steam: {
        unlockAchievement
      }
    });

    syncDesktopAchievementUnlocks(["route_memory_learned"]);
    await Promise.resolve();
    syncDesktopAchievementUnlocks(["route_memory_learned"]);

    expect(unlockAchievement).toHaveBeenCalledTimes(1);
    expect(warn).toHaveBeenCalledTimes(1);
  });

  it("sets desktop rich presence only when the value changes", async () => {
    const setRichPresence = vi.fn().mockResolvedValue({
      ok: true,
      key: "status",
      value: "Starting Rainline Commons"
    });
    setDesktopApi({
      save: {
        readPayload: () => null,
        writePayload: vi.fn()
      },
      steam: {
        unlockAchievement: vi.fn(),
        setRichPresence
      }
    });

    syncDesktopRichPresence("status", "Starting Rainline Commons");
    syncDesktopRichPresence("status", "Starting Rainline Commons");
    syncDesktopRichPresence("status", "Turning route finds into civic projects");
    await Promise.resolve();

    expect(setRichPresence).toHaveBeenCalledTimes(2);
    expect(setRichPresence).toHaveBeenNthCalledWith(
      1,
      "status",
      "Starting Rainline Commons"
    );
    expect(setRichPresence).toHaveBeenNthCalledWith(
      2,
      "status",
      "Turning route finds into civic projects"
    );
  });
});

function setDesktopApi(api: NeonVillageDesktopApi): void {
  Object.defineProperty(window, "neonVillageDesktop", {
    configurable: true,
    value: api
  });
}
