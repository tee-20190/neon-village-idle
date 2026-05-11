import "./DropIcon.css";

export type DropIconSize = "grid" | "pedestal" | "detail" | "hero";
export type DropIconSlot = "lens" | "kit" | "charm";

export const DROP_ICON_ASSET_URLS: Readonly<Record<string, string>> = {
  "drop.silt_glass": new URL(
    "../../visuals/generated/drops/optimized/silt_glass_192.webp",
    import.meta.url
  ).href,
  "drop.canal_spool": new URL(
    "../../visuals/generated/drops/optimized/canal_spool_192.webp",
    import.meta.url
  ).href,
  "drop.drain_hook": new URL(
    "../../visuals/generated/drops/optimized/drain_hook_192.webp",
    import.meta.url
  ).href,
  "drop.pebble_knot": new URL(
    "../../visuals/generated/drops/optimized/pebble_knot_192.webp",
    import.meta.url
  ).href,
  "drop.amber_loupe": new URL(
    "../../visuals/generated/drops/optimized/amber_loupe_192.webp",
    import.meta.url
  ).href,
  "drop.wick_trimmer": new URL(
    "../../visuals/generated/drops/optimized/wick_trimmer_192.webp",
    import.meta.url
  ).href,
  "drop.match_tin": new URL(
    "../../visuals/generated/drops/optimized/match_tin_192.webp",
    import.meta.url
  ).href,
  "drop.lantern_bead": new URL(
    "../../visuals/generated/drops/optimized/lantern_bead_192.webp",
    import.meta.url
  ).href
} as const;

const DROP_ICON_HERO_ASSET_URLS: Readonly<Record<string, string>> = {
  "drop.silt_glass": new URL(
    "../../visuals/generated/drops/optimized/silt_glass_256.webp",
    import.meta.url
  ).href,
  "drop.canal_spool": new URL(
    "../../visuals/generated/drops/optimized/canal_spool_256.webp",
    import.meta.url
  ).href,
  "drop.drain_hook": new URL(
    "../../visuals/generated/drops/optimized/drain_hook_256.webp",
    import.meta.url
  ).href,
  "drop.pebble_knot": new URL(
    "../../visuals/generated/drops/optimized/pebble_knot_256.webp",
    import.meta.url
  ).href,
  "drop.amber_loupe": new URL(
    "../../visuals/generated/drops/optimized/amber_loupe_256.webp",
    import.meta.url
  ).href,
  "drop.wick_trimmer": new URL(
    "../../visuals/generated/drops/optimized/wick_trimmer_256.webp",
    import.meta.url
  ).href,
  "drop.match_tin": new URL(
    "../../visuals/generated/drops/optimized/match_tin_256.webp",
    import.meta.url
  ).href,
  "drop.lantern_bead": new URL(
    "../../visuals/generated/drops/optimized/lantern_bead_256.webp",
    import.meta.url
  ).href
} as const;

export function DropIcon({
  dropId,
  label,
  slot,
  size = "grid",
  className = ""
}: {
  readonly dropId: string;
  readonly label: string;
  readonly slot?: DropIconSlot;
  readonly size?: DropIconSize;
  readonly className?: string;
}) {
  const assetUrl = getDropIconAssetUrl(dropId, size);
  return (
    <span
      className={["drop-icon", className].filter(Boolean).join(" ")}
      data-region="drop-icon"
      data-drop-id={dropId}
      data-drop-slot={slot}
      data-drop-icon-size={size}
      data-drop-icon-state={assetUrl ? "asset" : "blank"}
      role="img"
      aria-label={label}
    >
      {assetUrl ? (
        <img src={assetUrl} alt="" aria-hidden="true" />
      ) : (
        <BlankDropIcon slot={slot} />
      )}
    </span>
  );
}

export function getDropIconAssetUrl(
  dropId: string,
  size: DropIconSize = "grid"
): string | null {
  const assetMap =
    size === "hero" || size === "detail"
      ? DROP_ICON_HERO_ASSET_URLS
      : DROP_ICON_ASSET_URLS;
  return assetMap[dropId] ?? null;
}

function BlankDropIcon({ slot }: { readonly slot?: DropIconSlot }) {
  return (
    <svg viewBox="0 0 96 96" aria-hidden="true" focusable="false">
      <circle className="blank-ring" cx="48" cy="48" r="33" />
      {slot === "lens" && (
        <>
          <circle className="blank-mark" cx="43" cy="42" r="18" />
          <path className="blank-line" d="M56 56 L70 70" />
        </>
      )}
      {slot === "kit" && (
        <>
          <path className="blank-mark" d="M28 34 H68 L62 68 H34 Z" />
          <path className="blank-line" d="M38 34 V25 M58 34 V25" />
        </>
      )}
      {slot === "charm" && (
        <>
          <path className="blank-line" d="M32 27 Q48 42 64 27" />
          <path className="blank-mark" d="M48 39 Q31 49 36 66 Q42 78 48 78 Q54 78 60 66 Q65 49 48 39 Z" />
        </>
      )}
      {!slot && <path className="blank-mark" d="M31 31 H65 V65 H31 Z" />}
      <path className="blank-glint" d="M33 24 L37 20 M59 75 L64 80" />
    </svg>
  );
}
