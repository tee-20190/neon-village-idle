import { useEffect, useRef } from "react";
import {
  getDispatchLockerView,
  type DispatchLockerItem
} from "../sim/dropLocker";
import { DROP_SLOT_LABELS } from "../sim/dropPresentation";
import type { GameState } from "../sim/types";
import "./DispatchLockerPanel.css";

export function DispatchLockerPanel({
  game,
  onSelectDrop,
  onEquipDrop,
  onAcknowledgeReveal,
  onAcknowledgeAllReveals,
  onDropRevealEvent,
  reducedMotion = false
}: {
  game: GameState;
  onSelectDrop: (instanceId: number | null) => void;
  onEquipDrop: (instanceId: number) => void;
  onAcknowledgeReveal: (instanceId: number) => void;
  onAcknowledgeAllReveals: () => void;
  onDropRevealEvent?: (instanceId: number) => void;
  reducedMotion?: boolean;
}) {
  const view = getDispatchLockerView(game);
  const latestEventId = useRef<number | null>(null);
  const selected = view.selectedItem;

  useEffect(() => {
    const firstRevealId = view.revealQueue[0]?.instance.instanceId ?? null;
    if (firstRevealId === null || firstRevealId === latestEventId.current) {
      return;
    }
    latestEventId.current = firstRevealId;
    onDropRevealEvent?.(firstRevealId);
  }, [onDropRevealEvent, view.revealQueue]);

  if (!view.unlocked) {
    return (
      <section
        className={getLockerClassName(reducedMotion)}
        data-reduced-motion={reducedMotion ? "true" : undefined}
        aria-label="Dispatch Locker"
      >
        <div className="dispatch-locker-header">
          <div>
            <span className="eyebrow">Dispatch Locker</span>
            <h3>Route finds locked</h3>
          </div>
          <span className="locker-status">TEXT PLACEHOLDER</span>
        </div>
        <p className="dispatch-locker-copy">
          Flooded Server Farm opens this shelf after the crew proves the route.
        </p>
      </section>
    );
  }

  return (
    <section
      className={getLockerClassName(reducedMotion)}
      data-reduced-motion={reducedMotion ? "true" : undefined}
      aria-label="Dispatch Locker"
    >
      <div className="dispatch-locker-header">
        <div>
          <span className="eyebrow">Dispatch Locker</span>
          <h3>Route finds</h3>
        </div>
        <span className="locker-status">TEXT PLACEHOLDER</span>
      </div>

      {view.revealQueue.length > 0 && (
        <section className="drop-reveal-stack" aria-label="New drop reveals">
          <div className="locker-section-title">
            <strong>New route finds</strong>
            {view.revealQueue.length > 1 && (
              <button type="button" onClick={onAcknowledgeAllReveals}>
                Mark all seen
              </button>
            )}
          </div>
          {view.revealQueue.map((item) => (
            <article
              key={item.instance.instanceId}
              className="drop-reveal-card"
            >
              <DropGlyph item={item} />
              <div>
                <strong>{item.presentation.title}</strong>
                <span>
                  {item.presentation.revealBody}
                </span>
                <small>
                  {item.presentation.detailLine}
                </small>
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

      <div className="dispatch-locker-layout">
        <section className="locker-slots" aria-label="Equipped route finds">
          <div className="locker-section-title">
            <strong>Equipped</strong>
          </div>
          {(["lens", "kit", "charm"] as const).map((slot) => (
            <article key={slot} className="locker-slot">
              <span>{DROP_SLOT_LABELS[slot]}</span>
              {view.equippedSlots[slot] ? (
                <>
                  <DropGlyph item={view.equippedSlots[slot]!} />
                  <strong>{view.equippedSlots[slot]!.definition.name}</strong>
                  <small>{view.equippedSlots[slot]!.modifierLabel}</small>
                </>
              ) : (
                <>
                  <div className="drop-glyph empty">--</div>
                  <strong>Empty {DROP_SLOT_LABELS[slot]}</strong>
                  <small>No active drop in this slot.</small>
                </>
              )}
            </article>
          ))}
        </section>

        <section className="locker-inventory" aria-label="Route-find inventory">
          <div className="locker-section-title">
            <strong>Inventory</strong>
            <span>{view.inventory.length} finds</span>
          </div>
          {view.inventory.length === 0 ? (
            <p className="dispatch-locker-copy">
              Routes are ready. No route find has come home yet.
            </p>
          ) : (
            <div className="locker-inventory-list">
              {view.inventory.map((item) => (
                <article
                  key={item.instance.instanceId}
                  className={[
                    "locker-inventory-row",
                    selected?.instance.instanceId === item.instance.instanceId
                      ? "selected"
                      : "",
                    item.equipped ? "equipped" : ""
                  ]
                    .filter(Boolean)
                    .join(" ")}
                >
                  <button
                    type="button"
                    onClick={() => onSelectDrop(item.instance.instanceId)}
                  >
                    <DropGlyph item={item} />
                    <span>
                      <strong>{item.definition.name}</strong>
                      <small>
                        {DROP_SLOT_LABELS[item.definition.slot]} /{" "}
                        {item.instance.rolledRarity} / {item.set?.name}
                      </small>
                    </span>
                  </button>
                  <button
                    type="button"
                    disabled={item.equipped}
                    onClick={() => onEquipDrop(item.instance.instanceId)}
                  >
                    {item.equipped
                      ? "Equipped"
                      : `Equip ${DROP_SLOT_LABELS[item.definition.slot]}`}
                  </button>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>

      <section className="locker-detail" aria-label="Selected route-find detail">
        {selected ? (
          <>
            <DropGlyph item={selected} />
            <div>
              <span>Selected find</span>
              <strong>{selected.definition.name}</strong>
              <p>{selected.definition.flavor}</p>
              <small>
                {DROP_SLOT_LABELS[selected.definition.slot]} /{" "}
                {selected.instance.rolledRarity} / {selected.modifierLabel} /{" "}
                {selected.originName} / {selected.set?.name}
              </small>
            </div>
            <button
              type="button"
              disabled={selected.equipped}
              onClick={() => onEquipDrop(selected.instance.instanceId)}
            >
              {selected.equipped
                ? "Equipped"
                : `Equip ${DROP_SLOT_LABELS[selected.definition.slot]}`}
            </button>
          </>
        ) : (
          <p className="dispatch-locker-copy">
            Select a route find to inspect its text contract.
          </p>
        )}
      </section>

      <section
        className="locker-summary"
        aria-label="Route-find set and modifier summary"
      >
        <div>
          <div className="locker-section-title">
            <strong>Set progress</strong>
          </div>
          <ul>
            {view.sets.map((setProgress) => (
              <li key={setProgress.set.id}>
                <span>{setProgress.set.name}</span>
                <strong>
                  {setProgress.ownedPieceDefIds.length}/
                  {setProgress.set.pieceDefIds.length} owned
                </strong>
                <small>
                  {setProgress.equippedPieceDefIds.length} equipped
                  {setProgress.bonusActive ? " / bonus active" : ""}
                </small>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <div className="locker-section-title">
            <strong>Active modifiers</strong>
          </div>
          <ul>
            {Object.entries(view.modifiers.byChannel).map(([channel, value]) => (
              <li key={channel}>
                <span>{channel.replaceAll("_", " ")}</span>
                <strong>+{formatModifier(value)}%</strong>
                <small>
                  set +{formatModifier(
                    view.modifiers.setBonusByChannel[
                      channel as keyof typeof view.modifiers.setBonusByChannel
                    ]
                  )}%
                </small>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </section>
  );
}

function DropGlyph({ item }: { item: DispatchLockerItem }) {
  return (
    <div className={`drop-glyph ${item.definition.slot}`} aria-hidden="true">
      {getInitials(item.definition.name)}
    </div>
  );
}

function getLockerClassName(reducedMotion: boolean): string {
  return reducedMotion ? "dispatch-locker reduced-motion" : "dispatch-locker";
}

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function formatModifier(value: number): string {
  return Number.isInteger(value) ? value.toFixed(0) : value.toFixed(1);
}
