import { useEffect, useRef } from "react";
import {
  getDispatchLockerView,
  type DispatchLockerItem
} from "../sim/dropLocker";
import { DROP_SLOT_LABELS } from "../sim/dropPresentation";
import type { DropRarity, DropSlot, GameState } from "../sim/types";
import { DropIcon } from "./DropIcon";
import { DropRevealCard } from "./RevealCards";
import "./DispatchLockerPanel.css";

const DROP_SLOTS = ["lens", "kit", "charm"] as const satisfies readonly DropSlot[];
const INVENTORY_CAPACITY = 24;

const RARITY_LABELS: Record<DropRarity, string> = {
  common: "COM",
  uncommon: "UNC",
  rare: "RARE",
  epic: "EPIC",
  legendary: "LEG"
};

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
  const inventorySlots = Array.from({ length: INVENTORY_CAPACITY }, (_, index) => ({
    index,
    item: view.inventory[index] ?? null
  }));

  useEffect(() => {
    const firstRevealId = view.revealQueue[0]?.instance.instanceId ?? null;
    if (firstRevealId === null || firstRevealId === latestEventId.current) {
      return;
    }
    latestEventId.current = firstRevealId;
    onDropRevealEvent?.(firstRevealId);
  }, [onDropRevealEvent, view.revealQueue]);

  const chalkLine = getChalkLine(view);

  return (
    <section
      className={getLockerClassName(reducedMotion)}
      data-unlocked={view.unlocked ? "true" : "false"}
      data-reduced-motion={reducedMotion ? "true" : undefined}
    >
      <main className="locker-panel" data-region="root" aria-label="Dispatch Locker">
        <div className="interior">
          <section data-region="frame" aria-hidden="true">
            <div className="window">
              <div className="window-tint" />
              <div className="window-slats" />
              <div className="window-condensation" />
              <div className="window-frame" />
            </div>
            <div className="lantern" data-region="lantern-bulb" aria-hidden="true">
              <div className="lantern-cord" />
              <div className="lantern-bulb" />
            </div>
          </section>

          <section data-region="equipped-row" aria-label="Equipped expedition gear">
            {DROP_SLOTS.map((slot) => (
              <EquippedPedestal
                key={slot}
                slot={slot}
                item={view.equippedSlots[slot]}
              />
            ))}
          </section>

          <section data-region="inventory-grid" aria-label="Stowed equipment">
            <header data-region="capacity-readout">
              {view.inventory.length} / {INVENTORY_CAPACITY} stowed
            </header>
            <div className="pegboard">
              <div className="cubby-grid">
                {inventorySlots.map(({ index, item }) => (
                  <InventoryCubby
                    key={index}
                    index={index}
                    item={item}
                    selected={selected?.instance.instanceId === item?.instance.instanceId}
                    onSelectDrop={onSelectDrop}
                  />
                ))}
              </div>
            </div>
          </section>

          <section data-region="set-strip" aria-label="Set completion progress">
            {view.sets.map((setProgress, index) => (
              <div className="set-row-wrap" key={setProgress.set.id}>
                {index > 0 && <div className="set-divider" aria-hidden="true" />}
                <article
                  data-region="set-row"
                  data-set-id={setProgress.set.id}
                  aria-label={`${setProgress.set.name}: ${setProgress.ownedPieceDefIds.length} of ${setProgress.set.pieceDefIds.length} pieces`}
                >
                  <div className="set-name">{setProgress.set.name}</div>
                  <div className="set-progress">
                    {setProgress.set.pieceDefIds.map((pieceDefId) => (
                      <div
                        key={pieceDefId}
                        data-region="set-progress-segment"
                        data-filled={
                          setProgress.ownedPieceDefIds.includes(pieceDefId)
                            ? "true"
                            : "false"
                        }
                      />
                    ))}
                  </div>
                  <div className="set-tail">
                    <SetSeal active={setProgress.bonusActive} />
                    <div className="set-flavor">
                      {setProgress.bonusActive
                        ? "set hums in the locker."
                        : setProgress.ownedPieceDefIds.length > 0
                          ? setProgress.set.flavor
                          : "no pieces yet - patient."}
                    </div>
                  </div>
                </article>
              </div>
            ))}
          </section>

          <section data-region="chalkboard-pity" aria-live="polite">
            <div className="chalk-line">{chalkLine}</div>
          </section>
        </div>
      </main>

      {!view.unlocked && (
        <p className="dispatch-locker-copy">
          Flooded Server Farm opens this shelf after the crew proves the route.
        </p>
      )}

      {view.unlocked && view.revealQueue.length > 0 && (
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
            <DropRevealCard
              key={item.instance.instanceId}
              item={item}
              className="locker-reveal-card"
              reducedMotion={reducedMotion}
              onAcknowledge={() =>
                onAcknowledgeReveal(item.instance.instanceId)
              }
            />
          ))}
        </section>
      )}

      {view.unlocked && (
        <section className="locker-detail" aria-label="Selected route-find detail">
          {selected ? (
            <>
              <DropIcon
                dropId={selected.definition.id}
                label={selected.definition.name}
                slot={selected.definition.slot}
                size="detail"
              />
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
              Routes are ready. No route find has come home yet.
            </p>
          )}
        </section>
      )}
    </section>
  );
}

function EquippedPedestal({
  slot,
  item
}: {
  readonly slot: DropSlot;
  readonly item: DispatchLockerItem | null;
}) {
  return (
    <article
      data-region="equipped-pedestal"
      data-slot={slot}
      data-equipped={item ? "true" : "false"}
      data-rarity={item?.instance.rolledRarity ?? "empty"}
      aria-label={
        item
          ? `${DROP_SLOT_LABELS[slot]} - ${item.definition.name}, ${item.presentation.rarityLabel}, ${item.modifierLabel}`
          : `${DROP_SLOT_LABELS[slot]} pedestal empty`
      }
    >
      <div className="ped-slot-label">{slot}</div>
      <div className="ped-shelf-wrap">
        {item ? (
          <DropIcon
            dropId={item.definition.id}
            label={item.definition.name}
            slot={slot}
            size="pedestal"
          />
        ) : (
          <DropSilhouette slot={slot} empty pedestal />
        )}
        <div className="ped-underglow" />
      </div>
      <div data-region="rarity-tag-host" />
      <div className="ped-drop-name" data-field="drop-name">
        {item ? item.definition.name : `Empty ${DROP_SLOT_LABELS[slot]}`}
      </div>
      <div className="ped-modifier" data-field="modifier-readout">
        {item ? item.modifierLabel : "waiting for a route find"}
      </div>
      {item && (
        <div
          className="ped-rarity"
          data-field="rarity-tag"
          data-rarity={item.instance.rolledRarity}
        >
          {RARITY_LABELS[item.instance.rolledRarity]}
        </div>
      )}
    </article>
  );
}

function InventoryCubby({
  index,
  item,
  selected,
  onSelectDrop
}: {
  readonly index: number;
  readonly item: DispatchLockerItem | null;
  readonly selected: boolean;
  readonly onSelectDrop: (instanceId: number | null) => void;
}) {
  if (!item) {
    return (
      <button
        type="button"
        data-region="inventory-cubby"
        data-cubby-index={index}
        data-occupied="false"
        aria-label={`Empty cubby ${index}`}
        disabled
      >
        <span className="cubby-hook" />
      </button>
    );
  }

  return (
    <button
      type="button"
      data-region="inventory-cubby"
      data-cubby-index={index}
      data-occupied="true"
      data-instance-id={item.instance.instanceId}
      data-slot={item.definition.slot}
      data-rarity={item.instance.rolledRarity}
      data-set-id={item.set?.id ?? "unsorted"}
      data-selected={selected ? "true" : undefined}
      data-equipped={item.equipped ? "true" : undefined}
      aria-label={`Stowed: ${item.definition.name}`}
      onClick={() => onSelectDrop(item.instance.instanceId)}
    >
      <span className="cubby-hook" />
      <span className="cubby-content">
        <DropIcon
          dropId={item.definition.id}
          label={item.definition.name}
          slot={item.definition.slot}
          size="grid"
        />
      </span>
      <span className="cubby-label">{item.definition.name}</span>
    </button>
  );
}

function DropSilhouette({
  slot,
  empty = false,
  pedestal = false,
  compact = false
}: {
  readonly slot: DropSlot;
  readonly empty?: boolean;
  readonly pedestal?: boolean;
  readonly compact?: boolean;
}) {
  const className = [
    "drop-silhouette",
    `drop-silhouette-${slot}`,
    empty ? "empty" : "",
    pedestal ? "pedestal" : "",
    compact ? "compact" : ""
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <svg
      className={className}
      viewBox="0 0 120 90"
      preserveAspectRatio="xMidYEnd meet"
      aria-hidden="true"
    >
      {pedestal && (
        <>
          <path d="M8 70 L112 70 L108 76 L12 76 Z" className="silhouette-shelf" />
          <path d="M8 70 L112 70" className="silhouette-shelf-line" />
          <line x1="14" y1="73" x2="106" y2="73" className="silhouette-grain" />
          <line x1="20" y1="74.5" x2="100" y2="74.5" className="silhouette-grain dim" />
        </>
      )}
      {slot === "lens" && <LensGlyph empty={empty} />}
      {slot === "kit" && <KitGlyph empty={empty} />}
      {slot === "charm" && <CharmGlyph empty={empty} />}
    </svg>
  );
}

function LensGlyph({ empty }: { readonly empty: boolean }) {
  return (
    <g className="silhouette-object" transform="translate(60 42)">
      {!empty && (
        <circle
          cx="0"
          cy="0"
          r="22"
          fill="none"
          className="silhouette-equipped-ring"
        />
      )}
      <circle cx="0" cy="0" r="18" className="silhouette-body" />
      <circle cx="0" cy="0" r="11" className="silhouette-inner" />
      <rect x="-3" y="17" width="6" height="9" rx="1" className="silhouette-inner" />
      {!empty && (
        <>
          <circle cx="0" cy="0" r="2.4" className="silhouette-amber" />
          <circle cx="0" cy="0" r="4" className="silhouette-amber-halo" />
        </>
      )}
    </g>
  );
}

function KitGlyph({ empty }: { readonly empty: boolean }) {
  return (
    <g className="silhouette-object" transform="translate(60 44)">
      {!empty && (
        <rect
          x="-22"
          y="-18"
          width="44"
          height="36"
          rx="6"
          fill="none"
          className="silhouette-equipped-ring"
        />
      )}
      <path
        d="M-16 -8 Q-18 14 -10 18 L10 18 Q18 14 16 -8 L12 -10 L-12 -10 Z"
        className="silhouette-body"
      />
      <path d="M-12 -10 L12 -10 L8 -2 L-8 -2 Z" className="silhouette-inner" />
      <rect x="-8" y="-18" width="3" height="10" rx="1" className="silhouette-inner" />
      <rect x="5" y="-18" width="3" height="10" rx="1" className="silhouette-inner" />
      {!empty && <rect x="-3" y="2" width="6" height="3" rx="0.6" className="silhouette-amber" />}
    </g>
  );
}

function CharmGlyph({ empty }: { readonly empty: boolean }) {
  return (
    <g className="silhouette-object" transform="translate(60 42)">
      {!empty && (
        <ellipse
          cx="0"
          cy="6"
          rx="20"
          ry="22"
          fill="none"
          className="silhouette-equipped-ring"
        />
      )}
      <path
        d="M-14 -18 Q-2 -2 0 8 Q2 -2 14 -18"
        fill="none"
        className="silhouette-cord"
      />
      <path
        d="M0 -2 Q-9 4 -8 14 Q-4 22 0 22 Q4 22 8 14 Q9 4 0 -2 Z"
        className="silhouette-body"
      />
      {!empty && (
        <>
          <circle cx="0" cy="11" r="2.6" className="silhouette-amber" />
          <circle cx="0" cy="11" r="5" className="silhouette-amber-halo" />
        </>
      )}
    </g>
  );
}

function SetSeal({ active }: { readonly active: boolean }) {
  return (
    <svg
      className="set-seal"
      viewBox="0 0 24 24"
      aria-hidden="true"
      data-active={active ? "true" : "false"}
    >
      <circle cx="12" cy="12" r="8" fill="none" />
      <path
        d="M12 7 L13.4 11 L17.5 11 L14.2 13.4 L15.4 17.5 L12 15 L8.6 17.5 L9.8 13.4 L6.5 11 L10.6 11 Z"
        fill="none"
      />
    </svg>
  );
}

function getChalkLine(view: ReturnType<typeof getDispatchLockerView>): string {
  if (!view.unlocked) {
    return "the locker waits for the first proven route.";
  }
  if (view.revealQueue.length > 0) {
    return "the crew brought back something small and useful.";
  }
  if (view.inventory.length === 0) {
    return "the hooks are ready for the first route find.";
  }
  if (view.sets.some((setProgress) => setProgress.bonusActive)) {
    return "one set is humming under the lantern.";
  }
  return "the crew's been bringing back small things lately.";
}

function getLockerClassName(reducedMotion: boolean): string {
  return reducedMotion
    ? "dispatch-locker locker-visual reduced-motion"
    : "dispatch-locker locker-visual";
}
