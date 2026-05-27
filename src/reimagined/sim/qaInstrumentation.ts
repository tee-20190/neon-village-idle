export interface QaInstrumentationRow {
  id: string;
  label: string;
  query: string;
  expectedSelector: string;
  purpose: string;
}

export function deriveQaInstrumentationRows(): QaInstrumentationRow[] {
  return [
    {
      id: "works",
      label: "Opening Works loop",
      query: "?qaState=works",
      expectedSelector: ".wta-root .wta-stage",
      purpose: "First-session crank and route readiness floor."
    },
    {
      id: "route-active",
      label: "Active route",
      query: "?qaState=route-active",
      expectedSelector: ".wta-card.is-route-active",
      purpose: "Route timer, Workbench wait state, and Stage travel cue."
    },
    {
      id: "route-returned",
      label: "Route return proof",
      query: "?qaState=route-returned",
      expectedSelector: '[data-objective-target="route-return"]',
      purpose: "Return autopsy, reward handoff, and remembered proof."
    },
    {
      id: "closed-beta-ready",
      label: "Closed-beta readiness",
      query: "?qaState=closed-beta-ready",
      expectedSelector: '[data-region="closed-beta-readiness"]',
      purpose: "Local readiness rows, manual blockers, and beta truth surface."
    },
    {
      id: "quiet-hours",
      label: "Quiet Hours",
      query: "?qaState=quiet-hours",
      expectedSelector: '[data-quiet-mode="true"]',
      purpose: "Low-noise presentation without progression changes."
    },
    {
      id: "capture-mode",
      label: "Capture mode",
      query: "?qaState=capture-mode",
      expectedSelector: '[data-capture-mode="true"]',
      purpose: "Store/trailer screenshot stability for local captures."
    },
    {
      id: "presentation-stage",
      label: "Presentation stage",
      query: "?qaState=capture-mode&stageView=presentation",
      expectedSelector: '[data-presentation-mode="true"]',
      purpose: "Wordmark-on-Gearwell screenshot state for first public captures."
    }
  ];
}
