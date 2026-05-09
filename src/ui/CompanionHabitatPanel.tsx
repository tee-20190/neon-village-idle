import { useEffect, useRef, type CSSProperties } from "react";
import {
  getCompanionHabitatView,
  type CompanionCodexRow,
  type CompanionCodexTierRow,
  type CompanionDisplayedSlot,
  type CompanionHabitatFilter,
  type CompanionHabitatItem
} from "../sim/companionHabitat";
import { COMPANION_SURFACE_COPY } from "../sim/companionPresentation";
import type { CompanionDisplaySlotIndex } from "../sim/companions";
import type { GameState } from "../sim/types";
import { CompanionRevealCard } from "./RevealCards";
import "./CompanionHabitatPanel.css";

const CODEX_CELL_COUNT = 30;
const PERCH_LABELS = ["PERCH I", "PERCH II", "PERCH III"] as const;
const TIER_FLAVOR: Record<string, string> = {
  "25%": "the journals fill",
  "50%": "the room remembers",
  "75%": "the village hears them",
  "100%": "the rainline answers"
};

type HabitatState = "idle" | "feed" | "equip" | "new-arrival" | "reduced-motion";
type PerchStyle = CSSProperties & { "--bond"?: string };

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
  const firstEmptySlot =
    view.displayedSlots.find((slot) => !slot.item)?.slotIndex ?? 0;
  const habitatState = getHabitatState(view, reducedMotion);
  const codexRows = getFilteredCodexRows(view.codexRows, view.selectedHabitat);

  useEffect(() => {
    const firstRevealId = view.revealQueue[0]?.instance.instanceId ?? null;
    if (firstRevealId === null || firstRevealId === latestEventId.current) {
      return;
    }
    latestEventId.current = firstRevealId;
    onCompanionRevealEvent?.(firstRevealId);
  }, [onCompanionRevealEvent, view.revealQueue]);

  return (
    <section
      className={reducedMotion ? "habitat-panel reduced-motion" : "habitat-panel"}
      data-region="root"
      data-habitat-state={habitatState}
      data-reduced-motion={reducedMotion ? "true" : undefined}
      aria-label="Companion Habitat"
    >
      <div className="interior">
        <HabitatFrame />

        <section
          className="perch-row"
          data-region="perch-row"
          aria-label="Currently displayed companions"
        >
          {view.displayedSlots.map((slot) => (
            <Perch
              key={slot.slotIndex}
              slot={slot}
              selected={selected}
              onSelectCompanion={onSelectCompanion}
              onDisplayCompanion={onDisplayCompanion}
              onRemoveDisplayedCompanion={onRemoveDisplayedCompanion}
            />
          ))}
        </section>

        {view.revealQueue.length > 0 && (
          <section
            className="habitat-reveal-stack"
            data-region="new-arrival-strip"
            aria-label="New companion reveals"
          >
            <div className="arrival-heading">
              <strong>New companions</strong>
              {view.revealQueue.length > 1 && (
                <button type="button" onClick={onAcknowledgeAllReveals}>
                  Mark all seen
                </button>
              )}
            </div>
            {view.revealQueue.map((item) => (
              <CompanionRevealCard
                key={item.instance.instanceId}
                item={item}
                className="habitat-reveal-card"
                reducedMotion={reducedMotion}
                onAcknowledge={() =>
                  onAcknowledgeReveal(item.instance.instanceId)
                }
              />
            ))}
          </section>
        )}

        <section className="codex-wrap" aria-label="Companion codex section">
          <header className="capacity-readout" data-region="capacity-readout">
            {view.codexProgress.discoveredCount} / {view.codexProgress.totalCount} known in the journal
          </header>
          <div className="habitat-filter-rail" aria-label="Habitat filters">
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
          <div className="codex-grid" data-region="codex-grid" aria-label="Companion codex">
            <div className="grid-inner">
              {Array.from({ length: CODEX_CELL_COUNT }, (_, index) => (
                <CodexCell
                  key={codexRows[index]?.definition.id ?? `future-${index}`}
                  index={index}
                  row={codexRows[index] ?? null}
                  selectedInstanceId={selected?.instance.instanceId ?? null}
                  onSelectCompanion={onSelectCompanion}
                />
              ))}
            </div>
          </div>
        </section>

        <CompletionStrip tiers={view.codexTiers} />

        <section
          className="selected-companion-drawer"
          data-region="selected-detail"
          aria-label="Selected companion detail"
        >
          {selected ? (
            <>
              <CompanionSilhouette item={selected} discovered />
              <div>
                <span>Selected companion</span>
                <strong>{selected.definition.name}</strong>
                <p>{selected.presentation.selectedBody}</p>
                <small>{selected.presentation.selectedDetail}</small>
              </div>
              {selected.displayedSlotIndex === null ? (
                <button
                  type="button"
                  onClick={() =>
                    onDisplayCompanion(
                      selected.instance.instanceId,
                      firstEmptySlot
                    )
                  }
                >
                  Display selected
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    if (selected.displayedSlotIndex !== null) {
                      onRemoveDisplayedCompanion(selected.displayedSlotIndex);
                    }
                  }}
                >
                  Clear selected perch
                </button>
              )}
            </>
          ) : (
            <p>{view.unlocked ? COMPANION_SURFACE_COPY.noSelection : COMPANION_SURFACE_COPY.lockedBody}</p>
          )}
        </section>

        <section
          className="slate-bond"
          data-region="slate-bond"
          aria-live="polite"
          aria-label="Bond window flavor"
        >
          <div className="slate-text">{getSlateLine(view, habitatState)}</div>
        </section>
      </div>
    </section>
  );
}

function HabitatFrame() {
  return (
    <section data-region="frame" aria-hidden="true">
      <svg className="frame-svg" viewBox="0 0 1200 800" preserveAspectRatio="none">
        <defs>
          <filter id="habitat-moss-glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="2" />
          </filter>
        </defs>
        <rect x="0" y="0" width="1200" height="14" fill="#10131f" opacity="0.85" />
        <line x1="0" y1="14" x2="1200" y2="14" stroke="rgba(132,247,213,0.10)" strokeWidth="1" />
        <Vine x={168} mirror={false} />
        <Vine x={936} mirror />
      </svg>

      <div className="glass-col">
        {[0, 1, 2].map((paneIndex) => (
          <div className="pane" key={paneIndex}>
            <span className="drop" style={{ "--x": "24%", "--len": "12px", "--dur": "1.7s", "--delay": `${0.2 + paneIndex * 0.2}s` } as CSSProperties} />
            <span className="drop" style={{ "--x": "62%", "--len": "10px", "--dur": "2.1s", "--delay": `${0.8 + paneIndex * 0.2}s` } as CSSProperties} />
            <span className="violet-pin" />
          </div>
        ))}
      </div>

      <div className="lantern-string" data-region="lantern-string">
        <svg viewBox="0 0 600 100" preserveAspectRatio="none">
          <path
            d="M 10,20 Q 150,52 300,40 T 590,30"
            stroke="#10131f"
            strokeWidth="1.4"
            fill="none"
            strokeDasharray="4 3"
            opacity="0.95"
          />
          {[72, 180, 312].map((x, index) => (
            <g className="bulb" style={{ animationDelay: `${0.4 + index * 0.9}s` }} key={x}>
              <line x1={x} y1={index === 0 ? 30 : 38} x2={x} y2={index === 0 ? 42 : 50} stroke="#10131f" strokeWidth="1" />
              <circle cx={x} cy={index === 0 ? 50 : 58} r="8" fill="#ffca7a" opacity="0.96" />
              <circle cx={x} cy={index === 0 ? 50 : 58} r="14" fill="#ffca7a" opacity="0.18" />
            </g>
          ))}
        </svg>
      </div>
    </section>
  );
}

function Vine({ x, mirror }: { x: number; mirror: boolean }) {
  const direction = mirror ? -1 : 1;
  return (
    <g opacity="0.9">
      <path
        d={`M ${x},12 C ${x - direction * 8},80 ${x + direction * 20},140 ${x + direction * 6},210 C ${x},250 ${x + direction * 16},272 ${x + direction * 2},288`}
        stroke="#10131f"
        strokeWidth="1.6"
        fill="none"
        strokeLinecap="round"
      />
      {[50, 92, 138, 186, 232, 276].map((y, index) => (
        <ellipse
          key={y}
          cx={x + direction * (index % 2 === 0 ? -8 : 16)}
          cy={y}
          rx="9"
          ry="4"
          fill="#080a12"
          stroke="rgba(132,247,213,0.52)"
          strokeWidth="0.8"
          transform={`rotate(${direction * (index % 2 === 0 ? -20 : 22)} ${x} ${y})`}
        />
      ))}
      <g opacity="0.22" filter="url(#habitat-moss-glow)">
        <ellipse cx={x + direction * 16} cy="92" rx="10" ry="4.2" fill="#84f7d5" />
        <ellipse cx={x + direction * 16} cy="186" rx="10" ry="4.5" fill="#84f7d5" />
        <ellipse cx={x + direction * 10} cy="276" rx="8.5" ry="4" fill="#84f7d5" />
      </g>
    </g>
  );
}

function Perch({
  slot,
  selected,
  onSelectCompanion,
  onDisplayCompanion,
  onRemoveDisplayedCompanion
}: {
  slot: CompanionDisplayedSlot;
  selected: CompanionHabitatItem | null;
  onSelectCompanion: (instanceId: number | null) => void;
  onDisplayCompanion: (
    instanceId: number,
    slotIndex: CompanionDisplaySlotIndex
  ) => void;
  onRemoveDisplayedCompanion: (slotIndex: CompanionDisplaySlotIndex) => void;
}) {
  const item = slot.item;
  const label = PERCH_LABELS[slot.slotIndex];
  const style: PerchStyle = item ? { "--bond": getBondPercent(item) } : {};

  return (
    <article
      className="perch"
      data-region="perch"
      data-slot={String(slot.slotIndex + 1)}
      data-occupied={item ? "true" : "false"}
      data-selected={item?.selected ? "true" : "false"}
      aria-label={
        item
          ? `${label} - ${item.definition.name} in residence, ${item.modifierLabel}`
          : `${label} - no resident`
      }
      style={style}
    >
      <div className="perch-label">{label}</div>
      <div className="perch-stage">
        <PerchScene item={item} />
      </div>
      {item ? (
        <>
          <button
            type="button"
            className="perch-name"
            data-field="companion-name"
            onClick={() => onSelectCompanion(item.instance.instanceId)}
          >
            {item.definition.name}
          </button>
          <div className="bond-bar" data-field="bond-bar" aria-hidden="true" />
          <div className="passive" data-field="passive-readout">
            {item.modifierLabel}
          </div>
          <button
            type="button"
            className="perch-action"
            onClick={() => onRemoveDisplayedCompanion(slot.slotIndex)}
          >
            Clear slot
          </button>
        </>
      ) : (
        <>
          <div className="perch-name empty">Open perch</div>
          <div className="empty-sub">no resident - quiet</div>
          <button
            type="button"
            className="perch-action"
            disabled={!selected}
            onClick={() =>
              selected &&
              onDisplayCompanion(selected.instance.instanceId, slot.slotIndex)
            }
          >
            Display selected
          </button>
        </>
      )}
    </article>
  );
}

function PerchScene({ item }: { item: CompanionHabitatItem | null }) {
  return (
    <svg viewBox="0 0 200 110" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
      <ellipse
        cx="100"
        cy="94"
        rx="60"
        ry="8"
        fill="none"
        stroke={item ? "rgba(132,247,213,0.52)" : "rgba(132,247,213,0.22)"}
        strokeWidth="1"
        strokeDasharray="3 3"
      />
      <rect x="24" y="92" width="152" height="10" fill="#10131f" rx="1" />
      <line x1="32" y1="96" x2="172" y2="96" stroke="rgba(132,247,213,0.10)" strokeWidth="0.5" />
      <path
        d="M 60,68 L 140,68 L 144,92 L 56,92 Z"
        fill="#080a12"
        stroke="rgba(132,247,213,0.22)"
        strokeWidth="0.7"
      />
      <path
        d="M 60,68 L 76,58 L 92,66 L 80,72 Z"
        fill="#080a12"
        stroke="rgba(132,247,213,0.22)"
        strokeWidth="0.7"
      />
      {item && (
        <g transform="translate(100, 48)">
          <CompanionSilhouette item={item} discovered compact />
        </g>
      )}
    </svg>
  );
}

function CodexCell({
  index,
  row,
  selectedInstanceId,
  onSelectCompanion
}: {
  index: number;
  row: CompanionCodexRow | null;
  selectedInstanceId: number | null;
  onSelectCompanion: (instanceId: number | null) => void;
}) {
  const discovered = Boolean(row?.discovered);
  const instanceId = row?.instance?.instanceId ?? null;
  const ariaLabel = row
    ? discovered
      ? `Discovered: ${row.definition.name}`
      : `Unrevealed companion, cell ${index + 1} of ${CODEX_CELL_COUNT}`
    : `Future companion slot, cell ${index + 1} of ${CODEX_CELL_COUNT}`;

  return (
    <button
      type="button"
      className={
        instanceId !== null && instanceId === selectedInstanceId
          ? "codex-cell selected"
          : "codex-cell"
      }
      data-region="codex-cell"
      data-cell-index={String(index)}
      data-discovered={discovered ? "true" : "false"}
      data-def-id={row?.definition.id ?? ""}
      data-future={row ? undefined : "true"}
      disabled={instanceId === null}
      aria-label={ariaLabel}
      onClick={() => instanceId !== null && onSelectCompanion(instanceId)}
    >
      <span className="silhouette">
        {row?.instance ? (
          <CompanionSilhouette item={toCodexItem(row)} discovered />
        ) : (
          <GenericSilhouette />
        )}
      </span>
      {discovered ? (
        <>
          <span className="cell-name">{row?.definition.name}</span>
          <span className="cell-detail">{row?.presentation.detail}</span>
        </>
      ) : (
        <span className="cell-q">?</span>
      )}
    </button>
  );
}

function CompletionStrip({ tiers }: { tiers: CompanionCodexTierRow[] }) {
  return (
    <section
      className="completion-strip"
      data-region="completion-strip"
      aria-label="Codex completion progress"
    >
      {tiers.map((tier) => (
        <article
          key={tier.id}
          className="tier"
          data-region="completion-tier"
          data-tier={tier.label.replace("%", "")}
          data-reached={tier.unlocked ? "true" : "false"}
          aria-label={`${tier.label} - ${getTierFlavor(tier)} - ${
            tier.unlocked ? "reached" : "not yet"
          }`}
        >
          <div className="tier-label">{tier.label}</div>
          <WaxSeal />
          <div className="tier-fill">
            <i />
          </div>
          <div className="tier-flavor">{getTierFlavor(tier)}</div>
        </article>
      ))}
    </section>
  );
}

function WaxSeal() {
  return (
    <svg className="wax-seal" viewBox="0 0 14 14" aria-hidden="true">
      <circle cx="7" cy="7" r="6" fill="none" stroke="#84f7d5" strokeWidth="1" />
      <polygon
        points="7,3 8.2,5.8 11,6 8.7,8 9.5,11 7,9.4 4.5,11 5.3,8 3,6 5.8,5.8"
        fill="#84f7d5"
      />
    </svg>
  );
}

function CompanionSilhouette({
  item,
  discovered,
  compact = false
}: {
  item: CompanionHabitatItem;
  discovered: boolean;
  compact?: boolean;
}) {
  return (
    <svg
      className={`companion-silhouette ${item.definition.paletteKey}`}
      viewBox={compact ? "-40 -35 80 70" : "0 0 40 30"}
      aria-hidden="true"
    >
      <path
        d={
          compact
            ? "M -28,12 Q -12,-22 10,-14 Q 30,-10 30,12 Q 22,28 -4,24 Q -24,24 -28,12 Z"
            : "M 6,18 Q 10,8 22,10 Q 32,12 32,18 Q 30,24 18,22 Q 8,22 6,18 Z"
        }
        fill="#080a12"
        stroke={discovered ? "rgba(132,247,213,0.52)" : "#10131f"}
        strokeWidth={compact ? "1.4" : "0.7"}
      />
      <path
        d={compact ? "M 22,-8 Q 34,-13 38,-2" : "M 30,14 Q 34,12 36,16"}
        stroke="rgba(132,247,213,0.52)"
        strokeWidth={compact ? "1.1" : "0.6"}
        fill="none"
      />
      <circle
        cx={compact ? "14" : "29"}
        cy={compact ? "-6" : "14"}
        r={compact ? "2.2" : "0.9"}
        fill="#ffca7a"
      />
      <text
        x={compact ? "0" : "20"}
        y={compact ? "11" : "19"}
        textAnchor="middle"
        className="silhouette-initials"
      >
        {item.definition.initials}
      </text>
    </svg>
  );
}

function GenericSilhouette() {
  return (
    <svg viewBox="0 0 40 30" aria-hidden="true">
      <ellipse cx="20" cy="17" rx="9" ry="5" fill="#10131f" />
      <circle cx="28" cy="13" r="2.6" fill="#10131f" />
      <line x1="14" y1="22" x2="14" y2="26" stroke="#10131f" strokeWidth="1.4" />
      <line x1="18" y1="22" x2="18" y2="26" stroke="#10131f" strokeWidth="1.4" />
      <line x1="22" y1="22" x2="22" y2="26" stroke="#10131f" strokeWidth="1.4" />
      <line x1="26" y1="22" x2="26" y2="26" stroke="#10131f" strokeWidth="1.4" />
    </svg>
  );
}

function toCodexItem(row: CompanionCodexRow): CompanionHabitatItem {
  return {
    instance: row.instance!,
    definition: row.definition,
    acknowledged: true,
    selected: false,
    displayedSlotIndex: null,
    habitatLabel: "",
    originName: "",
    modifierLabel: "",
    presentation: {
      revealTitle: "",
      revealBody: "",
      revealDetail: "",
      selectedBody: "",
      selectedDetail: "",
      rosterDetail: "",
      displayedDetail: ""
    }
  };
}

function getHabitatState(
  view: ReturnType<typeof getCompanionHabitatView>,
  reducedMotion: boolean
): HabitatState {
  if (reducedMotion) return "reduced-motion";
  if (view.revealQueue.length > 0) return "new-arrival";
  if (view.selectedItem?.displayedSlotIndex !== null && view.selectedItem) {
    return "equip";
  }
  if (view.selectedItem) return "feed";
  return "idle";
}

function getFilteredCodexRows(
  rows: CompanionCodexRow[],
  filter: CompanionHabitatFilter
): CompanionCodexRow[] {
  if (filter === "all") return rows;
  return rows.filter((row) => row.definition.habitat === filter);
}

function getBondPercent(item: CompanionHabitatItem): string {
  const base = item.instance.bondLevel * 18;
  const xp = Math.min(32, Math.max(0, item.instance.bondXp / 4));
  return `${Math.min(100, Math.max(12, base + xp + 12))}%`;
}

function getSlateLine(
  view: ReturnType<typeof getCompanionHabitatView>,
  habitatState: HabitatState
): string {
  if (!view.unlocked) return COMPANION_SURFACE_COPY.lockedBody;
  if (habitatState === "new-arrival") {
    const first = view.revealQueue[0];
    return `${first.definition.name} found the warm path back.`;
  }
  const displayedCount = view.displayedSlots.filter((slot) => slot.item).length;
  if (displayedCount > 0) {
    return `${displayedCount} ${
      displayedCount === 1 ? "has" : "have"
    } been close to the lanterns lately.`;
  }
  if (view.selectedItem) {
    return `${view.selectedItem.definition.name} is listening from the ${view.selectedItem.habitatLabel}.`;
  }
  return COMPANION_SURFACE_COPY.emptyRoster;
}

function getTierFlavor(tier: CompanionCodexTierRow): string {
  return TIER_FLAVOR[tier.label] ?? "the room remembers";
}
