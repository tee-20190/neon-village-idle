import { useEffect, useRef } from "react";
import {
  getDispatchLockerView,
  type DispatchLockerItem
} from "../sim/dropLocker";
import type { DropSlot, GameState } from "../sim/types";
import "./DispatchLockerPanel.css";

const SLOT_LABELS: Record<DropSlot, string> = {
  lens: "Lens",
  kit: "Kit",
  charm: "Charm"
};

export function DispatchLockerPanel({
  game,
  onSelectDrop,
  onEquipDrop,
  onAcknowledgeReveal,
  onAcknowledgeAllReveals,
  onDropRevealEvent
}: {
  game: GameState;
  onSelectDrop: (instanceId: number | null) => void;
  onEquipDrop: (instanceId: number) => void;
  onAcknowledgeReveal: (instanceId: number) => void;
  onAcknowledgeAllReveals: () => void;
  onDropRevealEvent?: (instanceId: number) => void;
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
      <section className="dispatch-locker" aria-label="Dispatch Locker">
        <div className="dispatch-locker-header">
          <div>
            <span className="eyebrow">Dispatch Locker</span>
            <h3>Locked</h3>
          </div>
          <span className="locker-status">TEXT PLACEHOLDER</span>
        </div>
        <p className="dispatch-locker-copy">
          Flooded Server Farm unlocks the locker. Until then, the gate keeps a
          plain slate for future drop reveals.
        </p>
      </section>
    );
  }

  return (
    <section className="dispatch-locker" aria-label="Dispatch Locker">
      <div className="dispatch-locker-header">
        <div>
          <span className="eyebrow">Dispatch Locker</span>
          <h3>Drops and reveals</h3>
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
                <strong>{item.definition.name}</strong>
                <span>
                  {item.instance.rolledRarity} {SLOT_LABELS[item.definition.slot]} -
                  {" "}
                  {item.modifierLabel}
                </span>
                <small>
                  {item.originName} / {item.set?.name ?? "No set"}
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
        <section className="locker-slots" aria-label="Equipped drops">
          <div className="locker-section-title">
            <strong>Equipped</strong>
          </div>
          {(["lens", "kit", "charm"] as const).map((slot) => (
            <article key={slot} className="locker-slot">
              <span>{SLOT_LABELS[slot]}</span>
              {view.equippedSlots[slot] ? (
                <>
                  <DropGlyph item={view.equippedSlots[slot]!} />
                  <strong>{view.equippedSlots[slot]!.definition.name}</strong>
                  <small>{view.equippedSlots[slot]!.modifierLabel}</small>
                </>
              ) : (
                <>
                  <div className="drop-glyph empty">--</div>
                  <strong>Empty {SLOT_LABELS[slot]}</strong>
                  <small>No active drop in this slot.</small>
                </>
              )}
            </article>
          ))}
        </section>

        <section className="locker-inventory" aria-label="Drop inventory">
          <div className="locker-section-title">
            <strong>Inventory</strong>
            <span>{view.inventory.length} drops</span>
          </div>
          {view.inventory.length === 0 ? (
            <p className="dispatch-locker-copy">
              Routes are ready. No drop has come home yet.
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
                        {SLOT_LABELS[item.definition.slot]} /{" "}
                        {item.instance.rolledRarity} / {item.set?.name}
                      </small>
                    </span>
                  </button>
                  <button
                    type="button"
                    disabled={item.equipped}
                    onClick={() => onEquipDrop(item.instance.instanceId)}
                  >
                    {item.equipped ? "Equipped" : `Equip ${SLOT_LABELS[item.definition.slot]}`}
                  </button>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>

      <section className="locker-detail" aria-label="Selected drop detail">
        {selected ? (
          <>
            <DropGlyph item={selected} />
            <div>
              <span>Selected drop</span>
              <strong>{selected.definition.name}</strong>
              <p>{selected.definition.flavor}</p>
              <small>
                {SLOT_LABELS[selected.definition.slot]} /{" "}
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
                : `Equip ${SLOT_LABELS[selected.definition.slot]}`}
            </button>
          </>
        ) : (
          <p className="dispatch-locker-copy">
            Select a drop to inspect its text contract.
          </p>
        )}
      </section>

      <section className="locker-summary" aria-label="Drop set and modifier summary">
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
