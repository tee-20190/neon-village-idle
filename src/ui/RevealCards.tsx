import type { CompanionHabitatItem } from "../sim/companionHabitat";
import type { DispatchLockerItem } from "../sim/dropLocker";
import type { DropRarity } from "../sim/types";
import { DropIcon } from "./DropIcon";
import { RarityFrame, type RarityFrameTier } from "./RarityFrame";
import "./RevealCards.css";

interface RevealCardActionProps {
  readonly onAcknowledge?: () => void;
  readonly reducedMotion?: boolean;
  readonly className?: string;
}

export function DropRevealCard({
  item,
  onAcknowledge,
  reducedMotion = false,
  className = ""
}: {
  readonly item: DispatchLockerItem;
} & RevealCardActionProps) {
  const setBadge = getSetBadgeLabel(item);
  return (
    <RarityFrame
      tier={item.instance.rolledRarity}
      className={["nv-reveal-card", className].filter(Boolean).join(" ")}
      dataRegion="reveal-card"
      cardType="drop"
      ariaLabel={`${item.instance.rolledRarity} drop reveal: ${item.definition.name}`}
      reducedMotion={reducedMotion}
    >
      <div className="card-icon" data-region="card-icon">
        <DropIcon
          dropId={item.definition.id}
          label={item.definition.name}
          slot={item.definition.slot}
          size="hero"
        />
      </div>
      <div className="card-name" data-region="card-name">
        {item.definition.name}
      </div>
      <div className="card-meta" data-region="card-meta">
        <span className="meta-tag">{item.presentation.slotLabel}</span>
        <span className="meta-readout">{item.presentation.modifierLabel}</span>
      </div>
      <div className="card-origin" data-region="card-origin">
        from: {item.originName.toLowerCase()}
      </div>
      <div className="card-flavor" data-region="card-flavor">
        {item.definition.flavor}
      </div>
      {setBadge && <SetMemberBadge label={setBadge} />}
      {onAcknowledge && (
        <button
          type="button"
          className="reveal-card-action"
          onClick={onAcknowledge}
        >
          Seen
        </button>
      )}
    </RarityFrame>
  );
}

export function CompanionRevealCard({
  item,
  onAcknowledge,
  reducedMotion = false,
  className = "",
  tier
}: {
  readonly item: CompanionHabitatItem;
  readonly tier?: RarityFrameTier;
} & RevealCardActionProps) {
  const frameTier = tier ?? getCompanionRevealTier(item);
  return (
    <RarityFrame
      tier={frameTier}
      className={["nv-reveal-card", "companion", className]
        .filter(Boolean)
        .join(" ")}
      dataRegion="reveal-card"
      cardType="companion"
      ariaLabel={`${frameTier} companion reveal: ${item.definition.name}`}
      reducedMotion={reducedMotion}
    >
      <div className="card-icon companion-icon" data-region="card-icon">
        <CompanionRevealGlyph initials={item.definition.initials} />
      </div>
      <div className="card-name" data-region="card-name">
        {item.definition.name}
      </div>
      <div className="card-meta" data-region="card-meta">
        <span className="meta-tag">{formatAffinityLabel(item.definition.affinity)}</span>
        <span className="meta-readout">{item.modifierLabel}</span>
      </div>
      <div className="card-origin" data-region="card-origin">
        habitat: {item.habitatLabel.toLowerCase()}
      </div>
      <div className="card-flavor" data-region="card-flavor">
        {item.definition.flavor}
      </div>
      {onAcknowledge && (
        <button
          type="button"
          className="reveal-card-action"
          onClick={onAcknowledge}
        >
          Seen
        </button>
      )}
    </RarityFrame>
  );
}

export function getCompanionRevealTier(
  item: CompanionHabitatItem
): DropRarity {
  if (item.definition.discoveryWeight <= 0.85) return "epic";
  if (item.definition.discoveryWeight <= 0.9) return "rare";
  if (item.definition.discoveryWeight <= 0.95) return "uncommon";
  return "common";
}

function SetMemberBadge({ label }: { readonly label: string }) {
  return (
    <div className="set-badge" data-region="set-badge">
      <svg viewBox="0 0 20 20" aria-hidden="true" focusable="false">
        <path
          className="chain"
          d="M7.1 6.2 L5.2 8.1 C3.8 9.5 3.8 11.8 5.2 13.2 C6.6 14.6 8.9 14.6 10.3 13.2 L11.7 11.8"
        />
        <path
          className="chain"
          d="M8.3 8.2 L9.7 6.8 C11.1 5.4 13.4 5.4 14.8 6.8 C16.2 8.2 16.2 10.5 14.8 11.9 L12.9 13.8"
        />
      </svg>
      <span className="label">{label}</span>
    </div>
  );
}

function getSetBadgeLabel(item: DispatchLockerItem): string | null {
  if (!item.set || !item.definition.setMembership) return null;
  const pieceIndex = item.set.pieceDefIds.indexOf(item.definition.id);
  if (pieceIndex < 0) return item.set.name;
  return `${item.set.name} - ${pieceIndex + 1}/${item.set.pieceDefIds.length}`;
}

function formatAffinityLabel(value: string): string {
  return value.replaceAll("_", " ");
}

function CompanionRevealGlyph({ initials }: { readonly initials: string }) {
  return (
    <svg viewBox="0 0 120 120" aria-hidden="true" focusable="false">
      <g transform="translate(60 58)">
        <path
          d="M-30 13 C-30 -10 -18 -30 0 -30 C18 -30 30 -10 30 13 C30 31 18 40 0 40 C-18 40 -30 31 -30 13 Z"
          className="silhouette"
        />
        <path
          d="M-18 -19 C-31 -31 -40 -16 -28 -5 M18 -19 C31 -31 40 -16 28 -5"
          className="silhouette-sub"
        />
        <circle cx="-10" cy="1" r="3" className="silhouette-pip" />
        <circle cx="10" cy="1" r="3" className="silhouette-pip" />
        <text
          x="0"
          y="24"
          textAnchor="middle"
          className="companion-glyph-text"
        >
          {initials}
        </text>
      </g>
    </svg>
  );
}
