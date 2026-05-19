# B4a Fiber Hook Regression Follow-Up

Status: FOLLOW-UP / NON-BLOCKING 2026-05-19.

## Summary

During B4a browser proof, the preferred React fiber dispatch hook used by the B3 curve review was unavailable in the in-app browser runtime. The B4a spec was amended to allow dev-only URL params on the existing QA state instead:

- `qaLight` to force raw Light / biomass probe values.
- `qaRig` to force the equipment branch.
- `qaPumphouse` to force the valve-vs-pressure-press branch.

This does not block B4a. The fallback is dev-gated, covered by `src/ui/qaState.test.ts`, and exercises the same Workshop B3 ledger and PrestigePanel surfaces needed for the B4a proof.

## Follow-Up Contract

- Restore and document a stable React fiber state-injection path for in-app browser probes, or formally retire that hook in favor of the dev-only URL-param fixture pattern.
- Keep the fix scoped to QA/browser-proof tooling. Do not change production progression, save state, or B4a balance math.
- Do not block B4b on this unless B4b explicitly requires fiber-only state injection.
