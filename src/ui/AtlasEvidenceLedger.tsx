import { getWorldEvidenceLedgerView } from "../sim/worldEvidence";
import { getSisterRecognitionView } from "../sim/sisterRecognition";
import type {
  GameState,
  SisterSceneId,
  WorldEvidenceId,
  WorldPostcardId
} from "../sim/types";
import type { SisterSceneStatus } from "../sim/sisterRecognition";
import type { EvidenceLedgerStatus } from "../sim/worldEvidenceTypes";
import {
  getPostcardRouteLabel,
  getPostcardStatusLabel
} from "../village/atlasPostcards";
import "./AtlasEvidenceLedger.css";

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
  return (
    <section
      className={`atlas-evidence-ledger${reducedMotion ? " reduced-motion" : ""}`}
      data-reduced-motion={reducedMotion ? "true" : "false"}
      aria-label="Atlas Evidence Ledger"
    >
      <div className="atlas-evidence-ledger-header">
        <span>Atlas Evidence</span>
        <strong>{view.discoveredEvidenceCount}/7 filed</strong>
      </div>

      <div className="atlas-evidence-list" aria-label="Evidence records">
        {view.evidenceRows.map((row) => (
          <article
            key={row.id}
            className="atlas-evidence-row"
            data-evidence-id={row.id}
            data-evidence-status={row.status}
            data-audio-cue-key={row.audioCueKey}
          >
            <span className="atlas-evidence-status">
              {getEvidenceStatusLabel(row.status)}
            </span>
            <strong>{row.title}</strong>
            <p>{row.status === "locked" ? row.statusCopy : row.copy}</p>
            <button
              type="button"
              disabled={row.status === "locked" || row.status === "acknowledged"}
              onClick={() => onAcknowledgeEvidence?.(row.id)}
            >
              {row.status === "acknowledged" ? "Acknowledged" : "Acknowledge"}
            </button>
          </article>
        ))}
      </div>

      <div
        className="atlas-postcard-ledger"
        aria-label="Destination postcard ledger"
      >
        <div className="atlas-postcard-ledger-header">
          <span>Postcard line</span>
          <strong>Expedition discoveries only</strong>
        </div>
        <div className="atlas-postcard-list">
          {view.postcardRows.map((postcard) => {
            const isLocked = postcard.status === "undiscovered";
            const isFeatured = postcard.status === "featured";
            return (
              <article
                key={postcard.id}
                className={
                  view.lastRevealPostcardId === postcard.id
                    ? "atlas-postcard-row reveal"
                    : "atlas-postcard-row"
                }
                data-postcard-id={postcard.id}
                data-postcard-status={postcard.status}
                data-replacement-kind={postcard.visualReplacementKind}
              >
                <span className="atlas-postcard-status">
                  {getPostcardStatusLabel(postcard.status)}
                </span>
                <strong>{postcard.title}</strong>
                <span>{getPostcardRouteLabel(postcard.routeId)}</span>
                <p>{postcard.flavor}</p>
                <div className="atlas-postcard-actions">
                  <button
                    type="button"
                    disabled={
                      isLocked ||
                      postcard.status === "acknowledged" ||
                      isFeatured
                    }
                    onClick={() => onAcknowledgePostcard?.(postcard.id)}
                  >
                    {postcard.status === "acknowledged" || isFeatured
                      ? "Logged"
                      : "Log"}
                  </button>
                  <button
                    type="button"
                    disabled={isLocked}
                    onClick={() =>
                      onFeaturePostcard?.(isFeatured ? null : postcard.id)
                    }
                  >
                    {isFeatured ? "Unfeature" : "Feature"}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      <div
        className="atlas-sister-recognition"
        aria-label="Sister Recognition Chain"
        data-sister-unlocked={sister.unlocked ? "true" : "false"}
      >
        <div className="atlas-sister-recognition-header">
          <span>Sister Recognition</span>
          <strong>{sister.seenSceneCount}/3 seen</strong>
        </div>
        {sister.pendingScene && (
          <article
            className="atlas-sister-scenelet reveal"
            data-sister-scene-id={sister.pendingScene.id}
            data-sister-scene-status={sister.pendingScene.status}
            data-trigger-type={sister.pendingScene.triggerType}
            data-replacement-kind={sister.pendingScene.visualReplacementKind}
            data-audio-cue-key={sister.pendingScene.audioCueKey}
          >
            <span className="atlas-sister-status">Pending</span>
            <strong>{sister.pendingScene.title}</strong>
            <p>{sister.pendingScene.line}</p>
            <div className="atlas-sister-placeholder">
              {sister.pendingScene.body}
            </div>
            <button
              type="button"
              onClick={() => onAcknowledgeSisterScene?.(sister.pendingScene!.id)}
            >
              File recognition
            </button>
          </article>
        )}
        <div className="atlas-sister-scene-list">
          {sister.sceneRows.map((scene) => (
            <article
              key={scene.id}
              className="atlas-sister-row"
              data-sister-scene-id={scene.id}
              data-sister-scene-status={scene.status}
              data-trigger-type={scene.triggerType}
              data-replacement-kind={scene.visualReplacementKind}
            >
              <span className="atlas-sister-status">
                {getSisterStatusLabel(scene.status)}
              </span>
              <strong>{scene.title}</strong>
              <p>{scene.status === "locked" ? scene.statusCopy : scene.line}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function getEvidenceStatusLabel(status: EvidenceLedgerStatus): string {
  switch (status) {
    case "acknowledged":
      return "Acknowledged";
    case "new":
      return "New";
    case "locked":
      return "Locked";
  }
}

function getSisterStatusLabel(status: SisterSceneStatus): string {
  switch (status) {
    case "seen":
      return "Seen";
    case "pending":
      return "Pending";
    case "locked":
      return "Locked";
  }
}
