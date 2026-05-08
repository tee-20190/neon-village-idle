import { useEffect, useRef } from "react";
import {
  getCompanionHabitatView,
  type CompanionHabitatFilter,
  type CompanionHabitatItem
} from "../sim/companionHabitat";
import type { CompanionDisplaySlotIndex } from "../sim/companions";
import type { GameState } from "../sim/types";
import "./CompanionHabitatPanel.css";

export function CompanionHabitatPanel({
  game,
  onSelectCompanion,
  onDisplayCompanion,
  onRemoveDisplayedCompanion,
  onSelectHabitat,
  onAcknowledgeReveal,
  onAcknowledgeAllReveals,
  onCompanionRevealEvent,
  reducedMotion = false
}: {
  game: GameState;
  onSelectCompanion: (instanceId: number | null) => void;
  onDisplayCompanion: (
    instanceId: number,
    slotIndex: CompanionDisplaySlotIndex
  ) => void;
  onRemoveDisplayedCompanion: (slotIndex: CompanionDisplaySlotIndex) => void;
  onSelectHabitat: (habitat: CompanionHabitatFilter) => void;
  onAcknowledgeReveal: (instanceId: number) => void;
  onAcknowledgeAllReveals: () => void;
  onCompanionRevealEvent?: (instanceId: number) => void;
  reducedMotion?: boolean;
}) {
  const view = getCompanionHabitatView(game);
  const latestEventId = useRef<number | null>(null);
  const selected = view.selectedItem;
  const visibleGroup =
    view.habitatGroups.find((group) => group.id === view.selectedHabitat) ??
    view.habitatGroups[0];

  useEffect(() => {
    const firstRevealId = view.revealQueue[0]?.instance.instanceId ?? null;
    if (firstRevealId === null || firstRevealId === latestEventId.current) {
      return;
    }
    latestEventId.current = firstRevealId;
    onCompanionRevealEvent?.(firstRevealId);
  }, [onCompanionRevealEvent, view.revealQueue]);

  if (!view.unlocked) {
    return (
      <section
        className={getHabitatClassName(reducedMotion)}
        data-reduced-motion={reducedMotion ? "true" : undefined}
        aria-label="Companion Habitat"
      >
        <div className="companion-habitat-header">
          <div>
            <span className="eyebrow">Companion Habitat</span>
            <h3>Habitat locked</h3>
          </div>
          <span className="companion-habitat-status">TEXT PLACEHOLDER</span>
        </div>
        <p className="companion-habitat-copy">
          Remembered Rows opens this habitat after the village learns to keep
          its old routes warm.
        </p>
      </section>
    );
  }

  return (
    <section
      className={getHabitatClassName(reducedMotion)}
      data-reduced-motion={reducedMotion ? "true" : undefined}
      aria-label="Companion Habitat"
    >
      <div className="companion-habitat-header">
        <div>
          <span className="eyebrow">Companion Habitat</span>
          <h3>Companion habitat + codex</h3>
        </div>
        <span className="companion-habitat-status">TEXT PLACEHOLDER</span>
      </div>

      {view.revealQueue.length > 0 && (
        <section className="companion-reveal-stack" aria-label="New companion reveals">
          <div className="companion-section-title">
            <strong>New companions</strong>
            {view.revealQueue.length > 1 && (
              <button type="button" onClick={onAcknowledgeAllReveals}>
                Mark all seen
              </button>
            )}
          </div>
          {view.revealQueue.map((item) => (
            <article
              key={item.instance.instanceId}
              className="companion-reveal-card"
            >
              <CompanionInitials item={item} />
              <div>
                <strong>{item.definition.name}</strong>
                <span>
                  Found near {item.originName}. {item.habitatLabel}.
                </span>
                <small>{item.modifierLabel}</small>
              </div>
              <button
                type="button"
                onClick={() => onAcknowledgeReveal(item.instance.instanceId)}
              >
                Seen
              </button>
            </article>
          ))}
        </section>
      )}

      <div className="companion-habitat-layout">
        <section className="companion-display-slots" aria-label="Displayed companions">
          <div className="companion-section-title">
            <strong>Displayed</strong>
          </div>
          {view.displayedSlots.map((slot) => (
            <article key={slot.slotIndex} className="companion-display-slot">
              <span>Slot {slot.slotIndex + 1}</span>
              {slot.item ? (
                <>
                  <CompanionInitials item={slot.item} />
                  <strong>{slot.item.definition.name}</strong>
                  <small>{slot.item.modifierLabel}</small>
                  <button
                    type="button"
                    onClick={() => onRemoveDisplayedCompanion(slot.slotIndex)}
                  >
                    Clear slot
                  </button>
                </>
              ) : (
                <>
                  <div className="companion-initials empty">--</div>
                  <strong>Empty perch</strong>
                  <small>No companion displayed here.</small>
                  <button
                    type="button"
                    disabled={!selected}
                    onClick={() =>
                      selected &&
                      onDisplayCompanion(
                        selected.instance.instanceId,
                        slot.slotIndex
                      )
                    }
                  >
                    Display selected
                  </button>
                </>
              )}
            </article>
          ))}
        </section>

        <section className="companion-inventory" aria-label="Companion roster">
          <div className="companion-section-title">
            <strong>Roster</strong>
            <span>{view.inventory.length} companions</span>
          </div>
          <div className="companion-habitat-tabs" aria-label="Habitat filters">
            {view.habitatGroups.map((group) => (
              <button
                key={group.id}
                type="button"
                aria-pressed={group.id === view.selectedHabitat}
                onClick={() => onSelectHabitat(group.id)}
              >
                {group.label}
              </button>
            ))}
          </div>
          {visibleGroup.items.length === 0 ? (
            <p className="companion-habitat-copy">
              No companion has claimed this habitat yet.
            </p>
          ) : (
            <div className="companion-inventory-list">
              {visibleGroup.items.map((item) => (
                <article
                  key={item.instance.instanceId}
                  className={[
                    "companion-inventory-row",
                    item.selected ? "selected" : "",
                    item.displayedSlotIndex !== null ? "displayed" : ""
                  ]
                    .filter(Boolean)
                    .join(" ")}
                >
                  <button
                    type="button"
                    onClick={() => onSelectCompanion(item.instance.instanceId)}
                  >
                    <CompanionInitials item={item} />
                    <span>
                      <strong>{item.definition.name}</strong>
                      <small>
                        {item.habitatLabel} / bond {item.instance.bondLevel}
                      </small>
                    </span>
                  </button>
                  <button
                    type="button"
                    disabled={item.displayedSlotIndex !== null}
                    onClick={() => onDisplayCompanion(item.instance.instanceId, 0)}
                  >
                    {item.displayedSlotIndex !== null
                      ? `Slot ${item.displayedSlotIndex + 1}`
                      : "Display"}
                  </button>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>

      <section className="companion-detail" aria-label="Selected companion detail">
        {selected ? (
          <>
            <CompanionInitials item={selected} />
            <div>
              <span>Selected companion</span>
              <strong>{selected.definition.name}</strong>
              <p>{selected.definition.flavor}</p>
              <small>
                {selected.habitatLabel} / {selected.originName} /{" "}
                {selected.modifierLabel}
              </small>
            </div>
          </>
        ) : (
          <p className="companion-habitat-copy">
            Select a companion to inspect its text contract.
          </p>
        )}
      </section>

      <section className="companion-codex" aria-label="Companion codex">
        <div className="companion-section-title">
          <strong>Codex</strong>
          <span>
            {view.codexProgress.discoveredCount}/{view.codexProgress.totalCount}
          </span>
        </div>
        <div className="companion-codex-tiers" aria-label="Codex completion tiers">
          {view.codexTiers.map((tier) => (
            <span key={tier.id} className={tier.unlocked ? "unlocked" : ""}>
              {tier.label} +{tier.bonusValue}%
            </span>
          ))}
        </div>
        <div className="companion-codex-grid">
          {view.codexRows.map((row) => (
            <article
              key={row.definition.id}
              className={row.discovered ? "discovered" : "undiscovered"}
            >
              <div
                className={`companion-initials ${row.definition.paletteKey}`}
                aria-hidden="true"
              >
                {row.discovered ? row.definition.initials : "??"}
              </div>
              <strong>
                {row.discovered ? row.definition.name : "Undiscovered"}
              </strong>
              <small>{row.definition.habitat}</small>
            </article>
          ))}
        </div>
      </section>
    </section>
  );
}

function CompanionInitials({ item }: { item: CompanionHabitatItem }) {
  return (
    <div
      className={`companion-initials ${item.definition.paletteKey}`}
      aria-hidden="true"
    >
      {item.definition.initials}
    </div>
  );
}

function getHabitatClassName(reducedMotion: boolean): string {
  return reducedMotion ? "companion-habitat reduced-motion" : "companion-habitat";
}
