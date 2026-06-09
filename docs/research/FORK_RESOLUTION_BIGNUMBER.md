# Fork resolution — BigNumber vs finite-cap

> Resolved 2026-05-04. Reconfirmed in `docs/archive/PHASE_1_PLAN.md` Slice 0.9.

The BigNumber argument is real. Idle players often expect long arcs, prestige compounding, and resource values that eventually exceed normal JavaScript-number comfort. A `break_eternity.js`-style scaffold would future-proof late-game scaling, make it easier to add deep prestige layers, and reduce anxiety around overflow as content grows. It also aligns with the NGU side of the stated inspiration set: some players enjoy enormous numbers because they signal absurd, durable progression.

But Rainline Commons is not primarily selling absurd number escalation. The chosen lane is cozy idle: Cell to Singularity's presentation pull, FAPI's personality, and Idle Iktah's readable long-term goals. In that lane, the more valuable promise is comprehension. The player should understand what a project costs, what a route unlock means, and why the village changed. Arbitrary-precision numbers add implementation debt, formatting complexity, save/migration risk, simulator complexity, and a subtle tonal push toward "bigger number is the fantasy."

**Commitment: stay finite-cap for Steam EA.**

Slice 0.9 should therefore be a finite-cap commitment slice, not a BigNumber scaffold. It should centralize number formatting, define safe resource caps, add overflow tests, polish suffix-free or low-suffix display, and make simulator runs prove the current and near-future content plan stays within numeric bounds. This preserves the cozy identity and keeps design pressure on meaningful resets, visible village changes, readable upgrades, and emotional progression.

BigNumber remains a post-EA contingency, not a Phase 1 dependency.
