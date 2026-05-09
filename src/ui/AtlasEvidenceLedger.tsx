import type { CSSProperties } from "react";

import { getWorldEvidenceLedgerView } from "../sim/worldEvidence";
import { getSisterRecognitionView } from "../sim/sisterRecognition";
import type {
  EvidenceLedgerRow,
  EvidenceLedgerStatus,
  PostcardLedgerRow
} from "../sim/worldEvidenceTypes";
import type {
  GameState,
  SisterSceneId,
  WorldEvidenceId,
  WorldPostcardId
} from "../sim/types";
import type { SisterSceneStatus } from "../sim/sisterRecognition";
import {
  getPostcardRouteLabel,
  getPostcardStatusLabel
} from "../village/atlasPostcards";
import { TierPostcard } from "./TierPostcard";
import "./AtlasEvidenceLedger.css";

type LedgerState =
  | "empty"
  | "discovered"
  | "remembered"
  | "locked-future"
  | "reduced-motion";

type PostcardVisualState =
  | "empty"
  | "discovered"
  | "remembered"
  | "locked-future";

type EvidenceVisualState = "empty" | "discovered" | "remembered";
type ChecklistState = "known" | "partial" | "unknown" | "locked-future";

interface LedgerCssProperties extends CSSProperties {
  "--rot"?: string;
  "--tape-rot"?: string;
}

const MIN_POSTCARD_SLOT_COUNT = 6;
const LEDGER_ROW_COUNT = 8;
const POSTCARD_ROTATIONS = [
  "-2.4deg",
  "1.8deg",
  "-1.1deg",
  "2.2deg",
  "-0.8deg",
  "1.4deg",
  "-1.8deg",
  "0.9deg"
] as const;
const TAPE_ROTATIONS = [
  "4deg",
  "-3deg",
  "2deg",
  "-2deg",
  "3deg",
  "-1deg",
  "2.4deg",
  "-2.6deg"
] as const;
const TIER_POSTCARD_IDS: Readonly<Partial<Record<WorldPostcardId, number>>> = {
  atlas_tier_1_greenline_postcard: 1
};

export function AtlasEvidenceLedger({
  game,
  reducedMotion = false,
  onAcknowledgeEvidence,
  onAcknowledgePostcard,
  onFeaturePostcard,
  onAcknowledgeSisterScene
}: {
  game: GameState;
  reducedMotion?: boolean;
  onAcknowledgeEvidence?: (evidenceId: WorldEvidenceId) => void;
  onAcknowledgePostcard?: (postcardId: WorldPostcardId) => void;
  onFeaturePostcard?: (postcardId: WorldPostcardId | null) => void;
  onAcknowledgeSisterScene?: (sceneId: SisterSceneId) => void;
}) {
  const view = getWorldEvidenceLedgerView(game);
  const sister = getSisterRecognitionView(game);
  const postcardSlots = createPostcardSlots(view.postcardRows);
  const ledgerRows = createLedgerRows(view.evidenceRows);
  const ledgerState = getLedgerState(view.postcardRows, view.evidenceRows, reducedMotion);
  const checklistRows = getChecklistRows(view.postcardRows, view.discoveredEvidenceCount);

  return (
    <main
      className="ledger-page"
      data-region="root"
      data-ledger-state={ledgerState}
      data-reduced-motion={reducedMotion ? "true" : "false"}
      aria-label="Atlas Evidence Ledger"
    >
      <section data-region="paper-backing" aria-hidden="true" />
      <section data-region="page-frame-decoration" aria-hidden="true">
        <DecorativeTape className="corner-tape" />
      </section>

      <div className="content-field">
        <section
          data-region="postcard-line"
          aria-label="Destination postcard ledger"
        >
          <div data-region="postcard-tape" aria-hidden="true">
            <svg viewBox="0 0 1000 16" preserveAspectRatio="none">
              <path
                d="M 2 4 L 30 2.6 L 60 4.2 L 92 2.4 L 124 4.0 L 158 2.6 L 190 4.4 L 224 2.6 L 258 4.2 L 292 2.6 L 326 4.4 L 360 2.6 L 396 4.2 L 432 2.6 L 470 4.4 L 506 2.6 L 542 4.2 L 580 2.6 L 618 4.4 L 656 2.6 L 696 4.2 L 736 2.6 L 776 4.4 L 818 2.6 L 860 4.2 L 902 2.6 L 944 4.4 L 982 2.6 L 998 4.0 L 998 12.0 L 962 13.4 L 920 11.8 L 880 13.6 L 838 11.8 L 796 13.4 L 754 11.8 L 712 13.6 L 670 11.8 L 628 13.4 L 586 11.8 L 544 13.6 L 502 11.8 L 460 13.4 L 418 11.8 L 376 13.6 L 334 11.8 L 292 13.4 L 250 11.8 L 208 13.6 L 166 11.8 L 124 13.4 L 82 11.8 L 40 13.6 L 2 12.0 Z"
                fill="rgba(216,200,164,0.82)"
                stroke="rgba(8,10,18,0.10)"
                strokeWidth="0.6"
              />
            </svg>
          </div>

          <div className="postcard-row">
            {postcardSlots.map((postcard, index) => (
              <PostcardSlot
                key={postcard ? postcard.id : `empty-${index}`}
                postcard={postcard}
                index={index}
                highlighted={view.lastRevealPostcardId === postcard?.id}
                onAcknowledgePostcard={onAcknowledgePostcard}
                onFeaturePostcard={onFeaturePostcard}
              />
            ))}
          </div>
        </section>

        <section
          data-region="evidence-ledger"
          aria-label="Evidence brought back by expeditions"
        >
          <header data-region="ledger-capacity">
            {view.discoveredEvidenceCount}/{view.evidenceRows.length} filed
          </header>
          <div className="left-margin-evidence" aria-hidden="true">
            <span>evidence</span>
          </div>
          <div className="ledger-rows">
            {ledgerRows.map((row, index) => (
              <LedgerEvidenceRow
                key={row ? row.id : `empty-row-${index}`}
                row={row}
                index={index}
                postcard={row ? getPostcardForEvidence(view.postcardRows, row) : null}
                onAcknowledgeEvidence={onAcknowledgeEvidence}
              />
            ))}
          </div>
        </section>

        <div className="lower-block">
          <section data-region="checklist" aria-label="Atlas checklist">
            <header className="section-header">checklist</header>
            <div className="check-grid">
              {checklistRows.map((row) => (
                <article
                  key={row.id}
                  className="check-item"
                  data-check-id={row.id}
                  data-state={row.state}
                  aria-label={`${row.label}: ${row.status}`}
                >
                  <ChecklistGlyph state={row.state} />
                  <div className="check-label">{row.label}</div>
                  <div className="check-status">{row.status}</div>
                </article>
              ))}
            </div>
          </section>

          <section
            data-region="sister-callout"
            aria-live="polite"
            aria-label="Sister Recognition Chain"
            data-sister-unlocked={sister.unlocked ? "true" : "false"}
          >
            <div className="section-header dock">from the dock</div>
            <div className="from-dock-margin">from the dock -</div>

            {sister.pendingScene ? (
              <div
                className="sister-frame"
                data-sister-scene-id={sister.pendingScene.id}
                data-sister-scene-status={sister.pendingScene.status}
                data-trigger-type={sister.pendingScene.triggerType}
                data-replacement-kind={sister.pendingScene.visualReplacementKind}
                data-audio-cue-key={sister.pendingScene.audioCueKey}
              >
                <div data-region="sister-line" className="sister-line">
                  <strong>{sister.pendingScene.title}</strong>
                  <span>{sister.pendingScene.line}</span>
                </div>
                <div className="sister-body">{sister.pendingScene.body}</div>
                <div className="sister-wax" aria-hidden="true">
                  <SisterWaxSeal />
                </div>
                <button
                  type="button"
                  className="ledger-action sister-action"
                  onClick={() =>
                    onAcknowledgeSisterScene?.(sister.pendingScene!.id)
                  }
                >
                  File recognition
                </button>
              </div>
            ) : (
              <div
                data-region="sister-callout-empty"
                aria-label="Sealed empty sister line, reserved"
              >
                <div className="sealed-empty-tape" aria-hidden="true" />
                <div className="sealed-empty-wax" aria-hidden="true">
                  <SisterWaxSeal compact />
                </div>
                <div className="sealed-empty-note">reserved</div>
              </div>
            )}

            <div className="sister-scene-strip" aria-label="Sister scene status">
              {sister.sceneRows.map((scene) => (
                <article
                  key={scene.id}
                  className="sister-scene-status"
                  data-sister-scene-id={scene.id}
                  data-sister-scene-status={scene.status}
                  data-trigger-type={scene.triggerType}
                  data-replacement-kind={scene.visualReplacementKind}
                >
                  <span>{getSisterStatusLabel(scene.status)}</span>
                  <strong>{scene.title}</strong>
                </article>
              ))}
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}

function PostcardSlot({
  postcard,
  index,
  highlighted,
  onAcknowledgePostcard,
  onFeaturePostcard
}: {
  postcard: PostcardLedgerRow | null;
  index: number;
  highlighted: boolean;
  onAcknowledgePostcard?: (postcardId: WorldPostcardId) => void;
  onFeaturePostcard?: (postcardId: WorldPostcardId | null) => void;
}) {
  const state = getPostcardVisualState(postcard);
  const locked = !postcard || postcard.status === "undiscovered";
  const featured = postcard?.status === "featured";
  const routeLabel = postcard
    ? getPostcardRouteLabel(postcard.routeId)
    : "undiscovered";
  const flavor = postcard
    ? postcard.flavor
    : "A blank place where the next route proof can sit.";
  const title = postcard?.title ?? "empty slot";
  const tier = postcard ? TIER_POSTCARD_IDS[postcard.id] ?? null : null;
  const actionLabel =
    postcard?.status === "acknowledged" || featured ? "Logged" : "Log";

  return (
    <article
      data-region="postcard-slot"
      data-postcard-id={postcard?.id}
      data-slot-index={index}
      data-state={state}
      data-postcard-status={postcard?.status ?? "undiscovered"}
      data-replacement-kind={postcard?.visualReplacementKind}
      data-highlighted={highlighted ? "true" : "false"}
      tabIndex={0}
      style={getPostcardSlotStyle(index)}
      aria-label={`Postcard: ${title}, ${state}`}
    >
      <DecorativeTape className="slot-tape" />
      <div className="slot-frame">
        {postcard && state !== "empty" ? (
          <>
            {tier ? (
              <TierPostcard
                tier={tier}
                label={`Tier ${tier} - ${postcard.title} postcard`}
                className="ledger-tier-postcard"
              />
            ) : (
              <div className="painterly" aria-hidden="true">
                <div className="painterly-horizon" />
                <div className="painterly-glow" />
                <div className="painterly-lines" />
              </div>
            )}
            {state === "locked-future" && (
              <div className="slot-wax" aria-hidden="true">
                <WaxSeal label="G" />
              </div>
            )}
            <div className="slot-name">{postcard.title}</div>
            <div className="slot-sub">{getPostcardStatusLabel(postcard.status)}</div>
            <p className="slot-flavor">{flavor}</p>
            <div className="slot-route">{routeLabel}</div>
            <div className="slot-actions">
              <button
                type="button"
                className="ledger-action"
                disabled={
                  locked ||
                  postcard.status === "acknowledged" ||
                  postcard.status === "featured"
                }
                onClick={() => onAcknowledgePostcard?.(postcard.id)}
              >
                {actionLabel}
              </button>
              <button
                type="button"
                className="ledger-action"
                disabled={locked}
                onClick={() => onFeaturePostcard?.(featured ? null : postcard.id)}
              >
                {featured ? "Unfeature" : "Feature"}
              </button>
            </div>
          </>
        ) : (
          <div className="slot-empty-bracket" aria-hidden="true">
            <span className="b1">[</span>
            <span className="b2">?</span>
            <span className="b1">]</span>
          </div>
        )}
      </div>
    </article>
  );
}

function LedgerEvidenceRow({
  row,
  index,
  postcard,
  onAcknowledgeEvidence
}: {
  row: EvidenceLedgerRow | null;
  index: number;
  postcard: PostcardLedgerRow | null;
  onAcknowledgeEvidence?: (evidenceId: WorldEvidenceId) => void;
}) {
  const state = getEvidenceVisualState(row);
  if (!row) {
    return (
      <article
        data-region="ledger-row"
        data-row-index={index}
        data-state="empty"
        aria-label="Empty ledger row"
      />
    );
  }

  const locked = row.status === "locked";
  const acknowledged = row.status === "acknowledged";
  const routeLabel = postcard ? getPostcardRouteLabel(postcard.routeId) : "atlas";

  return (
    <article
      data-region="ledger-row"
      data-evidence-id={row.id}
      data-row-index={index}
      data-state={state}
      data-evidence-status={row.status}
      data-audio-cue-key={row.audioCueKey}
      aria-label={`Evidence: ${row.title}`}
    >
      <EvidenceGlyph index={index} />
      <div className="row-desc">
        <strong>{row.title}</strong>
        <span>{locked ? row.statusCopy : row.copy}</span>
      </div>
      <div className="row-tag">
        {routeLabel} / {getEvidenceStatusLabel(row.status)}
      </div>
      <button
        type="button"
        className="ledger-action row-action"
        disabled={locked || acknowledged}
        onClick={() => onAcknowledgeEvidence?.(row.id)}
      >
        {acknowledged ? "Filed" : "Acknowledge"}
      </button>
    </article>
  );
}

function DecorativeTape({ className }: { className: string }) {
  return (
    <div className={className} aria-hidden="true">
      <svg viewBox="0 0 92 22" preserveAspectRatio="none">
        <path
          d="M 1.4 4.2 Q 6 2.6 12 3.4 L 22 2.0 L 32 3.6 L 44 1.8 L 56 3.4 L 68 2.0 L 80 3.8 L 90.6 2.4 L 90.6 18.4 L 81 20.6 L 70 18.8 L 58 20.4 L 46 19.0 L 34 20.6 L 22 19.0 L 12 20.4 L 2 19.0 Z"
          fill="rgba(216,200,164,0.78)"
          stroke="rgba(8,10,18,0.10)"
          strokeWidth="0.6"
        />
      </svg>
    </div>
  );
}

function WaxSeal({ label }: { label: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle
        cx="12"
        cy="12"
        r="9.8"
        fill="rgba(255,202,122,0.95)"
        stroke="rgba(8,10,18,0.55)"
        strokeWidth="0.8"
      />
      <circle cx="9.6" cy="9.6" r="3.4" fill="rgba(255,250,230,0.18)" />
      <text
        x="12"
        y="16"
        textAnchor="middle"
        fontFamily="Fraunces, serif"
        fontStyle="italic"
        fontWeight="600"
        fontSize="11"
        fill="rgba(8,10,18,0.85)"
      >
        {label}
      </text>
    </svg>
  );
}

function SisterWaxSeal({ compact = false }: { compact?: boolean }) {
  const size = compact ? 18 : 28;
  const center = size / 2;
  const radius = compact ? 7.4 : 11.6;
  return (
    <svg viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
      <circle
        cx={center}
        cy={center}
        r={radius}
        fill="rgba(255,202,122,0.9)"
        stroke="rgba(8,10,18,0.55)"
        strokeWidth={compact ? 0.7 : 0.9}
      />
      <path
        d={
          compact
            ? "M 9 4.4 L 10 7.4 L 13.4 7.4 L 10.6 9.2 L 11.6 12.4 L 9 10.4 L 6.4 12.4 L 7.4 9.2 L 4.6 7.4 L 8 7.4 Z"
            : "M 14 7 L 15.6 12 L 21 12 L 16.6 14.8 L 18.2 19.8 L 14 16.6 L 9.8 19.8 L 11.4 14.8 L 7 12 L 12.4 12 Z"
        }
        fill="rgba(8,10,18,0.78)"
      />
    </svg>
  );
}

function EvidenceGlyph({ index }: { index: number }) {
  switch (index % 6) {
    case 0:
      return (
        <svg className="row-glyph" viewBox="0 0 18 18" aria-hidden="true">
          <path
            d="M 9 2 C 11.5 5 14 8 14 11.2 A 5 5 0 0 1 4 11.2 C 4 8 6.5 5 9 2 Z"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.1"
            strokeLinejoin="round"
          />
          <circle cx="9" cy="11" r="1.4" fill="rgba(255,202,122,0.92)" />
        </svg>
      );
    case 1:
      return (
        <svg className="row-glyph" viewBox="0 0 18 18" aria-hidden="true">
          <path
            d="M 1.5 11 L 4 8.5 L 6.2 11 L 8.6 8.5 L 11 11 L 13.2 8.5 L 16.5 11"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M 3 14 L 5.4 12 L 8 14 L 10.4 12 L 13 14 L 15.4 12"
            fill="none"
            stroke="currentColor"
            strokeWidth="0.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.55"
          />
        </svg>
      );
    case 2:
      return (
        <svg className="row-glyph" viewBox="0 0 18 18" aria-hidden="true">
          <ellipse cx="9" cy="11" rx="2.6" ry="2" fill="none" stroke="currentColor" strokeWidth="1" />
          <ellipse cx="5.4" cy="6.6" rx="1.3" ry="1.6" fill="none" stroke="currentColor" strokeWidth="1" />
          <ellipse cx="9" cy="5" rx="1.3" ry="1.7" fill="none" stroke="currentColor" strokeWidth="1" />
          <ellipse cx="12.6" cy="6.6" rx="1.3" ry="1.6" fill="none" stroke="currentColor" strokeWidth="1" />
        </svg>
      );
    case 3:
      return (
        <svg className="row-glyph" viewBox="0 0 18 18" aria-hidden="true">
          <path
            d="M 4 9 Q 3 6.6 5.6 6 Q 6.6 4 9 4.4 Q 11.4 4 12.6 6 Q 15 6.4 14.4 9 Z"
            fill="none"
            stroke="currentColor"
            strokeWidth="1"
            strokeLinejoin="round"
          />
          <path d="M 6.4 11 L 5.4 14 M 9.2 11 L 8.2 14.6 M 12 11 L 11 14" stroke="currentColor" strokeWidth="0.9" strokeLinecap="round" opacity="0.7" />
        </svg>
      );
    case 4:
      return (
        <svg className="row-glyph" viewBox="0 0 18 18" aria-hidden="true">
          <path
            d="M 3.4 3.4 L 12 3.4 L 14.6 6 L 14.6 14.6 L 3.4 14.6 Z"
            fill="none"
            stroke="currentColor"
            strokeWidth="1"
            strokeLinejoin="round"
          />
          <path d="M 12 3.4 L 12 6 L 14.6 6 M 5.6 9.4 L 12 9.4 M 5.6 11.6 L 11 11.6" stroke="currentColor" strokeWidth="0.8" strokeLinecap="round" opacity="0.65" />
        </svg>
      );
    default:
      return (
        <svg className="row-glyph" viewBox="0 0 18 18" aria-hidden="true">
          <path d="M 9 2.4 L 9 14" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" />
          <path d="M 5 5.4 L 13 5.4 M 5.4 8.4 L 12.6 8.4 M 6 11.4 L 12 11.4" stroke="currentColor" strokeWidth="0.9" strokeLinecap="round" opacity="0.7" />
          <circle cx="9" cy="2.4" r="1.1" fill="rgba(154,162,255,0.45)" stroke="currentColor" strokeWidth="0.6" />
        </svg>
      );
  }
}

function ChecklistGlyph({ state }: { state: ChecklistState }) {
  return (
    <svg className="check-glyph" viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M 4 12 Q 7 5 12 4 Q 17 5 20 12 Q 17 19 12 20 Q 7 19 4 12 Z"
        fill={state === "unknown" ? "rgba(8,10,18,0.08)" : "rgba(132,247,213,0.12)"}
        stroke="rgba(8,10,18,0.58)"
        strokeWidth="0.9"
      />
      <circle
        cx="12"
        cy="12"
        r={state === "known" ? 3.3 : state === "partial" ? 2.4 : 1.8}
        fill={state === "locked-future" ? "rgba(255,202,122,0.82)" : "rgba(8,10,18,0.55)"}
      />
    </svg>
  );
}

function createPostcardSlots(
  rows: readonly PostcardLedgerRow[]
): Array<PostcardLedgerRow | null> {
  const slots: Array<PostcardLedgerRow | null> = [...rows];
  while (slots.length < MIN_POSTCARD_SLOT_COUNT) {
    slots.push(null);
  }
  return slots;
}

function createLedgerRows(
  rows: readonly EvidenceLedgerRow[]
): Array<EvidenceLedgerRow | null> {
  return Array.from({ length: LEDGER_ROW_COUNT }, (_, index) => rows[index] ?? null);
}

function getLedgerState(
  postcards: readonly PostcardLedgerRow[],
  evidence: readonly EvidenceLedgerRow[],
  reducedMotion: boolean
): LedgerState {
  if (reducedMotion) return "reduced-motion";
  if (postcards.some((postcard) => postcard.status === "locked-preview")) {
    return "locked-future";
  }
  if (
    postcards.some((postcard) =>
      ["remembered", "acknowledged", "featured"].includes(postcard.status)
    ) ||
    evidence.some((row) => row.status === "acknowledged")
  ) {
    return "remembered";
  }
  if (
    postcards.some((postcard) => postcard.status === "discovered") ||
    evidence.some((row) => row.status === "new")
  ) {
    return "discovered";
  }
  return "empty";
}

function getPostcardVisualState(
  postcard: PostcardLedgerRow | null
): PostcardVisualState {
  if (!postcard || postcard.status === "undiscovered") return "empty";
  if (postcard.status === "locked-preview") return "locked-future";
  if (
    postcard.status === "remembered" ||
    postcard.status === "acknowledged" ||
    postcard.status === "featured"
  ) {
    return "remembered";
  }
  return "discovered";
}

function getEvidenceVisualState(
  row: EvidenceLedgerRow | null
): EvidenceVisualState {
  if (!row || row.status === "locked") return "empty";
  if (row.status === "acknowledged") return "remembered";
  return "discovered";
}

function getPostcardSlotStyle(index: number): LedgerCssProperties {
  return {
    "--rot": POSTCARD_ROTATIONS[index % POSTCARD_ROTATIONS.length],
    "--tape-rot": TAPE_ROTATIONS[index % TAPE_ROTATIONS.length]
  };
}

function getPostcardForEvidence(
  postcards: readonly PostcardLedgerRow[],
  row: EvidenceLedgerRow
): PostcardLedgerRow | null {
  return postcards.find((postcard) => postcard.id === row.postcardId) ?? null;
}

function getChecklistRows(
  postcards: readonly PostcardLedgerRow[],
  discoveredEvidenceCount: number
): Array<{
  id: "rainline" | "coast" | "cradle" | "spire" | "greenline";
  label: string;
  status: string;
  state: ChecklistState;
}> {
  const routePostcards = postcards.filter((postcard) => postcard.routeId);
  const discoveredRouteCount = routePostcards.filter(
    (postcard) => postcard.status !== "undiscovered"
  ).length;
  const greenline = postcards.find(
    (postcard) => postcard.id === "atlas_tier_1_greenline_postcard"
  );

  return [
    {
      id: "rainline",
      label: "rainline",
      status: discoveredEvidenceCount > 0 ? "known" : "unknown",
      state: discoveredEvidenceCount > 0 ? "known" : "unknown"
    },
    {
      id: "coast",
      label: "coast",
      status: discoveredRouteCount >= 2 ? "partial" : "unknown",
      state: discoveredRouteCount >= 2 ? "partial" : "unknown"
    },
    {
      id: "cradle",
      label: "cradle",
      status: "unknown",
      state: "unknown"
    },
    {
      id: "spire",
      label: "spire",
      status: "unknown",
      state: "unknown"
    },
    {
      id: "greenline",
      label: "the greenline",
      status: greenline?.status === "locked-preview" ? "locked future" : "sealed",
      state: greenline?.status === "locked-preview" ? "locked-future" : "unknown"
    }
  ];
}

function getEvidenceStatusLabel(status: EvidenceLedgerStatus): string {
  switch (status) {
    case "acknowledged":
      return "acknowledged";
    case "new":
      return "new";
    case "locked":
      return "locked";
  }
}

function getSisterStatusLabel(status: SisterSceneStatus): string {
  switch (status) {
    case "seen":
      return "seen";
    case "pending":
      return "pending";
    case "locked":
      return "locked";
  }
}
