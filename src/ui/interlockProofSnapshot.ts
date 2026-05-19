import {
  getGearwellEquipmentView,
  getPressureAssistedPressPreview,
  getPumphouseValvePreview,
  getRates,
  getRouteSteamReward
} from "../sim/core";
import { RESOURCE_HARD_CAPS } from "../sim/finiteCap";
import { GEARWELL_RESOURCE_MAPPINGS } from "../sim/gearwellEconomy";
import type { GameState, ResourceId, RouteId } from "../sim/types";
import { formatResourceAmount } from "./format";

export interface InterlockProofSnapshot {
  readonly schema: "interlock-proof-v2";
  readonly label: string;
  readonly selectedRoute: RouteId;
  readonly resources: Record<
    ResourceId,
    {
      readonly amount: number;
      readonly formatted: string;
      readonly cap: number;
      readonly displayLabel: string;
      readonly fictionLabel: string;
      readonly status: string;
    }
  >;
  readonly rates: {
    readonly raw: {
      readonly biomassPerSecond: number;
      readonly biomassPerSecondBeforeWorkshopRig: number;
      readonly biomassPerPart: number;
      readonly expeditionMultiplier: number;
      readonly expeditionSpeedMultiplier: number;
    };
    readonly effective: {
      readonly biomassPerSecond: number;
      readonly biomassPerPart: number;
      readonly pressureAssistedBiomassCost: number;
      readonly pressureAssistedSavedBiomass: number;
    };
  };
  readonly lightSoftCap: ReturnType<typeof getRates>["lightSoftCap"];
  readonly steam: {
    readonly balance: number;
    readonly formattedBalance: string;
    readonly nextSelectedRouteReturnYield: number;
  };
  readonly pumphouse: {
    readonly unlocked: boolean;
    readonly pressureValveLevel: number;
    readonly lifetimeSteamSpent: number;
    readonly lastPressureSource: string | null;
    readonly valvePreview: ReturnType<typeof getPumphouseValvePreview>;
  };
  readonly equippedRig: {
    readonly slotLabel: string;
    readonly itemName: string | null;
    readonly rolledValue: number | null;
    readonly biomassMultiplier: number;
  };
  readonly conversionPreviews: {
    readonly pressureAssistedPress: ReturnType<
      typeof getPressureAssistedPressPreview
    >;
    readonly normalLightToSalvage: {
      readonly baselineBiomassCost: number;
      readonly formattedBaselineBiomassCost: string;
    };
  };
}

export function createInterlockProofSnapshot(
  game: GameState,
  selectedRoute: RouteId,
  label = "current"
): InterlockProofSnapshot {
  const rates = getRates(game);
  const equipmentView = getGearwellEquipmentView(game);
  const pressurePreview = getPressureAssistedPressPreview(game);
  const valvePreview = getPumphouseValvePreview(game);
  const resources = Object.fromEntries(
    GEARWELL_RESOURCE_MAPPINGS.map((mapping) => [
      mapping.resourceId,
      {
        amount: game.resources[mapping.resourceId],
        formatted: formatResourceAmount(
          mapping.resourceId,
          game.resources[mapping.resourceId]
        ),
        cap: RESOURCE_HARD_CAPS[mapping.resourceId],
        displayLabel: mapping.displayLabel,
        fictionLabel: mapping.fictionLabel,
        status: mapping.status
      }
    ])
  ) as InterlockProofSnapshot["resources"];

  return {
    schema: "interlock-proof-v2",
    label,
    selectedRoute,
    resources,
    rates: {
      raw: {
        biomassPerSecond: rates.rawBiomassPerSecond,
        biomassPerSecondBeforeWorkshopRig:
          rates.rawBiomassPerSecond / equipmentView.biomassMultiplier,
        biomassPerPart: rates.biomassPerPart,
        expeditionMultiplier: rates.expeditionMultiplier,
        expeditionSpeedMultiplier: rates.expeditionSpeedMultiplier
      },
      effective: {
        biomassPerSecond: rates.biomassPerSecond,
        biomassPerPart: rates.biomassPerPart,
        pressureAssistedBiomassCost: pressurePreview.effectiveBiomassCost,
        pressureAssistedSavedBiomass: pressurePreview.savedBiomass
      }
    },
    lightSoftCap: rates.lightSoftCap,
    steam: {
      balance: game.resources.steam,
      formattedBalance: formatResourceAmount("steam", game.resources.steam),
      nextSelectedRouteReturnYield: getRouteSteamReward(game, selectedRoute)
    },
    pumphouse: {
      unlocked: game.works.pumphouse.unlocked,
      pressureValveLevel: game.works.pumphouse.pressureValveLevel,
      lifetimeSteamSpent: game.works.pumphouse.lifetimeSteamSpent,
      lastPressureSource: game.works.pumphouse.lastPressureSource,
      valvePreview
    },
    equippedRig: {
      slotLabel: equipmentView.slotLabel,
      itemName: equipmentView.equippedItem?.instance.name ?? null,
      rolledValue: equipmentView.equippedItem?.instance.rolledValue ?? null,
      biomassMultiplier: equipmentView.biomassMultiplier
    },
    conversionPreviews: {
      pressureAssistedPress: pressurePreview,
      normalLightToSalvage: {
        baselineBiomassCost: rates.biomassPerPart,
        formattedBaselineBiomassCost: formatResourceAmount(
          "biomass",
          rates.biomassPerPart
        )
      }
    }
  };
}
