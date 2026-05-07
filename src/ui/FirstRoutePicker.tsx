import { useEffect, useMemo, useRef, useState } from "react";

import {
  getFirstRouteChoiceOptions,
  type FirstRouteChoiceSort
} from "../sim/core";
import type { GameState, RouteId } from "../sim/types";
import { useDialogFocus } from "./useDialogFocus";

export function FirstRoutePicker({
  game,
  onConfirm,
  onSkip
}: {
  game: GameState;
  onConfirm: (routeId: RouteId) => void;
  onSkip: () => void;
}) {
  const dialogRef = useRef<HTMLElement | null>(null);
  const [sort, setSort] = useState<FirstRouteChoiceSort>("name");
  const options = useMemo(
    () => getFirstRouteChoiceOptions(game, sort),
    [game, sort]
  );
  const [selectedRouteId, setSelectedRouteId] = useState<RouteId | null>(
    options[0]?.routeId ?? null
  );

  useEffect(() => {
    if (
      selectedRouteId &&
      options.some((option) => option.routeId === selectedRouteId)
    ) {
      return;
    }
    setSelectedRouteId(options[0]?.routeId ?? null);
  }, [options, selectedRouteId]);
  useDialogFocus(dialogRef, onSkip);

  return (
    <div className="modal-scrim" role="presentation">
      <section
        ref={dialogRef}
        className="confirmation-modal first-route-picker"
        role="dialog"
        aria-modal="true"
        aria-labelledby="first-route-picker-title"
        tabIndex={-1}
      >
        <div className="eyebrow">Rainline Atlas</div>
        <h2 id="first-route-picker-title">Pick your first route</h2>
        <p>
          Choose one cleared route to pin as the first permanent line in the
          atlas.
        </p>
        <div className="first-route-sort" aria-label="First route sort">
          <button
            className={sort === "name" ? "active" : ""}
            onClick={() => setSort("name")}
          >
            Sort by name
          </button>
          <button
            className={sort === "clears" ? "active" : ""}
            onClick={() => setSort("clears")}
          >
            Sort by clears
          </button>
        </div>
        {options.length > 0 ? (
          <div className="first-route-list" aria-label="Cleared route choices">
            {options.map((option) => (
              <button
                key={option.routeId}
                className={[
                  "first-route-option",
                  selectedRouteId === option.routeId ? "active" : ""
                ]
                  .filter(Boolean)
                  .join(" ")}
                aria-pressed={selectedRouteId === option.routeId}
                onClick={() => setSelectedRouteId(option.routeId)}
              >
                <span className="atlas-route-glyph">{option.glyph}</span>
                <span>
                  <strong>{option.name}</strong>
                  <small>
                    {option.clearCount} lifetime clear
                    {option.clearCount === 1 ? "" : "s"}
                  </small>
                </span>
              </button>
            ))}
          </div>
        ) : (
          <p className="panel-copy">No cleared routes are ready to pin yet.</p>
        )}
        <div className="confirmation-actions">
          <button className="secondary-action" onClick={onSkip}>
            Choose later
          </button>
          <button
            className="primary-action"
            disabled={!selectedRouteId}
            onClick={() => {
              if (selectedRouteId) onConfirm(selectedRouteId);
            }}
          >
            Confirm first route
          </button>
        </div>
      </section>
    </div>
  );
}
