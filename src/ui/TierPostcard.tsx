import "./TierPostcard.css";

export const TIER_POSTCARD_ASSET_URLS: Readonly<Record<number, string>> = {
  1: new URL(
    "../../visuals/generated/atlas/optimized/tier_1_greenline_postcard_384.webp",
    import.meta.url
  ).href
} as const;

export function TierPostcard({
  tier,
  label = `Tier ${tier} postcard`,
  className = ""
}: {
  readonly tier: number;
  readonly label?: string;
  readonly className?: string;
}) {
  const assetUrl = getTierPostcardAssetUrl(tier);
  return (
    <figure
      className={["tier-postcard", className].filter(Boolean).join(" ")}
      data-region="tier-postcard"
      data-tier={tier}
      data-postcard-art-state={assetUrl ? "asset" : "blank"}
      role="img"
      aria-label={assetUrl ? label : `Tier ${tier} postcard art pending`}
    >
      {assetUrl ? (
        <img src={assetUrl} alt="" aria-hidden="true" loading="lazy" />
      ) : (
        <BlankTierPostcard tier={tier} />
      )}
    </figure>
  );
}

export function getTierPostcardAssetUrl(tier: number): string | null {
  return TIER_POSTCARD_ASSET_URLS[tier] ?? null;
}

function BlankTierPostcard({ tier }: { readonly tier: number }) {
  return (
    <svg viewBox="0 0 180 112" aria-hidden="true" focusable="false">
      <rect className="blank-paper" x="10" y="10" width="160" height="92" rx="3" />
      <path className="blank-horizon" d="M20 68 C48 54 70 60 94 50 C122 39 142 45 160 34" />
      <path className="blank-rainline" d="M22 38 H158 M22 48 H128 M22 58 H146" />
      <circle className="blank-seal" cx="142" cy="78" r="14" />
      <text className="blank-tier" x="142" y="83" textAnchor="middle">
        {tier}
      </text>
    </svg>
  );
}
