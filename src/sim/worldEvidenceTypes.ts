import type { RouteId, WorldEvidenceId, WorldPostcardId } from "./types";

export type EvidenceLedgerStatus = "locked" | "new" | "acknowledged";

export type PostcardLedgerStatus =
  | "undiscovered"
  | "discovered"
  | "remembered"
  | "locked-preview"
  | "acknowledged"
  | "featured";

export interface EvidenceLedgerRow {
  id: WorldEvidenceId;
  title: string;
  copy: string;
  statusCopy: string;
  status: EvidenceLedgerStatus;
  postcardId: WorldPostcardId;
  audioCueKey: "sfx_world_evidence_postcard";
}

export interface PostcardLedgerRow {
  id: WorldPostcardId;
  title: string;
  routeId: RouteId | null;
  flavor: string;
  status: PostcardLedgerStatus;
  lockedPreview: boolean;
  visualReplacementKind: "route_postcard" | "greenline_locked_preview";
}

export interface WorldEvidenceLedgerView {
  evidenceRows: readonly EvidenceLedgerRow[];
  postcardRows: readonly PostcardLedgerRow[];
  discoveredEvidenceCount: number;
  discoveredPostcardCount: number;
  rememberedRoutePostcardCount: number;
  featuredPostcardTitle: string | null;
  lastRevealPostcardId: WorldPostcardId | null;
}
