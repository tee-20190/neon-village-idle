# Number Scale Path B Decision - 2026-05-17

Status: B1 research deliverable. No BigNumber migration in this slice.

## Question

Path B reopened NGU-depth scope. The current runtime still uses ordinary JavaScript
numbers plus finite resource caps. This note compares the three viable number-scale
paths before a later slice changes resource math, formatting, save schema, or the
balance simulator.

## Current Facts

- Runtime resources are `biomass`, `parts`, `supplies`, `scrap`, `routeData`,
  `blueprints`, and `routeMemory`.
- `docs/workstreams/FINITE_CAP_CEILING_0.9.md` remains true for current shipped
  math: finite caps are guardrails until a later slice explicitly changes them.
- Slice B1 adds a one-slot Gearwell equipment proof, but it still uses normal
  numbers and keeps the baseline unmodified unless the player equips a prototype
  item.
- The Gearwell fiction introduces `Steam`, `Charge`, and `Lore` as new/not
  implemented resources. They are not save fields yet.

## Option A - Raise Finite Caps

Summary: keep ordinary numbers, raise caps materially, and retune formulas so
late-game Path B layers have more headroom.

Save-schema impact:
- Low to medium. Existing numeric resource fields can remain numbers.
- A save-version bump is still likely if caps or resource normalization semantics
  change, but old values can be clamped or preserved with simple migration rules.
- New resources such as Steam, Charge, and Lore still require explicit fields.

Formatting impact:
- Low. Existing formatters can continue to show readable compact numbers.
- Needs a stricter suffix policy once values leave the current readable range.
- Does not force a Decimal/BigNumber formatter across every UI panel.

Balance-sim impact:
- Medium. `RESOURCE_HARD_CAPS`, finite-cap report thresholds, and headroom
  assertions need rebaselining.
- Existing `npm.cmd run balance:sim` remains useful because ordinary arithmetic
  still models the economy.

Implementation risk:
- Lowest of the three paths.
- Also the weakest NGU answer. It buys time but probably still underdelivers if
  the product claims veteran NGU-scale progression.

## Option B - Soft-Cap Bridge

Summary: keep normal numbers for early/midgame, then introduce soft caps,
log-scaled gains, or prestige-dimension compression above current cap territory.

Save-schema impact:
- Medium. Existing resources can remain numeric at first, but saves need explicit
  metadata for which resources are soft-capped, compressed, or prestige-scaled.
- New save fields are likely for derived scaling state, not only raw resource
  values.

Formatting impact:
- Medium. The UI needs to explain base amount, effective amount, and soft-cap
  penalty without hiding the math.
- Ledger panels can carry this if the greybox pattern survives: glance gauges
  show current state; optimizer ledger shows raw/effective/cap math.

Balance-sim impact:
- Medium to high. The simulator must report both raw and effective rates and
  assert that soft-cap curves do not create dead zones.
- Still easier than BigNumber because ordinary JS numbers can cover the bridge
  while the curve remains bounded.

Implementation risk:
- Medium. The main risk is dishonest complexity: a soft cap can feel like a
  throttle unless paired with meaningful unlocks and prestige escapes.
- Best near-term proof path because it tests Path B scale without migrating the
  entire codebase to arbitrary precision.

## Option C - Full BigNumber Adoption

Summary: migrate resources, rates, costs, rewards, save fields, formatters, and
sim assertions to a Decimal/BigNumber style representation.

Save-schema impact:
- High. Resource payloads likely move from numbers to strings or tagged decimal
  objects. Every old save needs a deterministic numeric-to-decimal migration.
- All loaders, validators, offline progress, cap normalization, and import/export
  flows need audit.

Formatting impact:
- High. Every resource, cost, reward, rate, route preview, project preview,
  prestige preview, and telemetry/export surface needs BigNumber-aware formatting.
- This is where NGU credibility improves, but the UI must avoid turning every
  panel into unreadable exponent soup.

Balance-sim impact:
- High. The simulator needs Decimal math or a carefully separated model layer.
- Existing finite-cap assertions become obsolete or only apply to early-game
  bounded resources.
- Regression tests must compare semantic outputs, not raw JS number equality.

Implementation risk:
- Highest. This touches the whole sim/UI/save stack and can consume multiple
  slices before it improves player-facing depth.
- It is the only option that fully supports open-ended NGU-scale escalation, but
  it should not happen before the first 50-100 hour optimizer model is specified.

## Decision For The Next Slice

Do not choose full BigNumber as an immediate implementation step from B1 alone.
B1 proves the explicit ledger can display more optimizer math, but it does not
yet prove the long-run progression model that would justify a whole-stack
number migration.

Recommended next number-scale path: **Option B, soft-cap bridge proof**.

Reason:
- Option A is safe but too small to back the Path B promise by itself.
- Option C is credible but too invasive before the actual 50-100 hour system
  model exists.
- Option B lets the project test higher-ceiling behavior, explicit raw/effective
  math, and prestige escape valves while preserving current save/math stability.

Required follow-up before any migration:
- Write a slice that names the exact resource(s) crossing the current cap range.
- Specify whether Steam, Charge, and Lore become real `ResourceId`s in that slice.
- Define formatter examples for glance gauges and ledger rows.
- Add simulator assertions for raw rate, effective rate, soft-cap penalty, and
  time-to-next-prestige under the new curve.
- Only then decide whether the soft-cap bridge is sufficient or whether a full
  BigNumber migration is earned.
