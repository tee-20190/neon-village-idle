# Verification record

Maintenance review dated 2026-09-11, starting from `17a13a5` on `main`.
The checks cover the root browser project, including its retained legacy tests.
The separate `desktop/` package and unpublished experimental branches are outside
this scope. A successful build is not a deployment or full-game readiness claim.

## Reproduce

Use Node 22.12+ and npm from the repository root:

```sh
npm ci
npm run docs:check
npm run test
npm run build
npm run first-cycle:proof
npm run balance:reimagined
npm audit
npx playwright install chromium
npm run visual:qa:reimagined
```

On Windows, `npm.cmd`/`npx.cmd` avoid PowerShell execution-policy issues.
The visual harness starts its own server. Its output directory is replaced on
each run; copy any evidence you want to keep first. CI configuration is in
[main-verification.yml](../.github/workflows/main-verification.yml).

The final clean install used Windows, Node 24.19.0 and npm 11.17.0, installing
183 packages successfully. All 953 tests in 128 files passed after that clean
install. The TypeScript/Vite production build passed. The
documentation check verified 31 local link targets; 16 historical commit
references were checked against Git. `git diff --check` passed.

`npm run preview -- --strictPort --port 5188` served the production output.
Its title and **Enter The Works** interaction loaded the game without console
warnings or errors. This was a local preview, not an internet deployment.

## Observed behavior

The visual matrix passed 85 captures across 17 states and five viewports
(390×844 through 1440×900), with zero errors, warnings, console errors or page
errors. Desktop loadout and mobile route-return captures were visually inspected.
The [README screenshot](images/loadout-prototype.png) is the harness's
`desktop-wide__combined-loadout.png` capture, copied without image editing.
Its seeded state illustrates equipment comparison; it is separate from the
fresh-start interaction below.

In-app Chromium interaction used a fresh origin without QA parameters:

1. The title's **Enter The Works** button opened the current game.
2. The crank increased Scrap and recorded the pull.
3. Buying **Hire Fixer** spent 8 Scrap and increased workers from one to two.
4. Reload preserved the purchased upgrade and the two workers.
5. Console inspection returned no warning or error messages in this interaction.

The first-cycle harness reported first Major Expedition readiness at 6:52,
4:49 and 4:04 for its idle-leaning, moderate-active and spam-active profiles.
All three are explicitly `prototype-compressed`. These are simulated timings,
not measured human sessions. The balance harness passed 24/24 checks.

## Maintenance findings

- Root dependency audit initially reported 12 advisories, including one critical.
  Patched Vite, Vitest, vite-node and transitive dependencies reduced the root
  audit to zero. This is the advisory database result at review time, not a
  guarantee of security or a review of the desktop package.
- Vitest migration required constructible legacy mocks and explicit two-minute
  budgets for long simulation tests. Assertions were retained. Ordinary tests
  keep the default timeout.
- Mobile milestone notices initially extended past the right viewport edge.
  They now use fixed side gutters on narrow screens.
- Resource gain animations restarted on every production frame. Gains now
  coalesce during a pulse window; a regression test checks node stability,
  expiration and subsequent pulses during continuous production.
- Optional asset utilities no longer depend on a personal directory. Bash syntax,
  missing-batch rejection, Python help, missing-source rejection and conflicting
  output-path rejection were checked. Full audio/image conversion was not run;
  original media and runtime assets were left intact.

## Publication review boundary

A signature scan inspected 2,653 text blobs reachable through all local Git refs
for selected GitHub, AWS, service-token, credential-URL and private-key patterns.
No matches were found. It excluded 257 binary blobs and 70 large image/video
blobs. Current source/docs/config filename and text checks found no conventional
credential files or obvious private contact entries. No credential values were
printed or added to documentation.

This is a bounded review, not a comprehensive secret, privacy or rights audit.
Historical asset records, technical plans and source references are retained;
their tooling and upstream provenance has not been rewritten. No raw session
transcript or machine-specific portfolio handoff was added by this pass.

## Remaining limits before public showcasing

- Repository visibility remains private; unauthenticated employers cannot read
  its source or CI results. Changing visibility requires an explicit decision.
- No deployed demo was verified. Browser evidence is local Chromium only.
- No human fun, retention, complete accessibility, hardware or cross-browser
  claim was established.
- Browser storage errors remain a known limitation. There is no account/cloud
  synchronization or polished save-import recovery flow.
- Source assets and history need an owner review of redistribution permissions
  before public release. No license was selected or changed.
- Legacy code, large modules and source imagery increase navigation and clone
  cost. Root docs identify the current reader path without removing technical
  history merely to reduce its visible size.
