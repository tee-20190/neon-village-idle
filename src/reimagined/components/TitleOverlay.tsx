interface Props {
  onEnter: () => void;
}

export function TitleOverlay({ onEnter }: Props) {
  return (
    <div className="wta-title-overlay">
      <div className="wta-title-gearwell-trace" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>
      <div className="wta-title-overlay-inner">
        <h1 className="wta-title-mark">What Turns Above</h1>
        <p className="wta-title-tag">Climb the deeps.</p>
        <p className="wta-title-flavor">
          You are a Fixer in The Works - the bottom tier of a mechanism that has
          never stopped turning. Scrap, refine, brighten, charge, ascend.
        </p>
        <button className="wta-title-button" onClick={onEnter}>
          Enter The Works
        </button>
      </div>
    </div>
  );
}
