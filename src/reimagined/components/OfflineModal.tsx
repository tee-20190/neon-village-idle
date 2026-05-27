import { fmt } from "../format";
import {
  MAX_OFFLINE_MS,
  formatOfflineDuration,
  type OfflineReport
} from "../sim/offline";

interface Props {
  report: OfflineReport;
  onDismiss: () => void;
}

export function OfflineModal({ report, onDismiss }: Props) {
  return (
    <div className="wta-offline-overlay" role="dialog" aria-label="Offline progress">
      <div className="wta-offline-card">
        <div className="wta-offline-kicker">The Works kept turning</div>
        <h2 className="wta-offline-title">
          Away for {formatOfflineDuration(report.elapsedMs)}
        </h2>
        <div className="wta-offline-grid">
          {report.scrapGained > 0 && <Stat label="Scrap" val={fmt(report.scrapGained)} />}
          {report.powerGained > 0 && <Stat label="Power" val={fmt(report.powerGained)} />}
          {report.lightGained > 0 && <Stat label="Light" val={fmt(report.lightGained)} />}
          {report.chargeGained > 0 && <Stat label="Charge" val={fmt(report.chargeGained)} />}
          {report.routesCompleted > 0 && (
            <Stat label="Routes" val={String(report.routesCompleted)} />
          )}
        </div>
        <div className="wta-offline-ledger">
          <strong>{report.diagnosis.headline}</strong>
          {report.diagnosis.ledger.map((line) => (
            <span key={line.label}>
              <small>{line.label}</small>
              <b>{line.value}</b>
              <em>{line.detail}</em>
            </span>
          ))}
        </div>
        <div className="wta-offline-ledger">
          <strong>While away</strong>
          {report.diagnosis.whileAwayUnlocks.map((line) => (
            <span key={line.label}>
              <small>{line.label}</small>
              <b>{line.value}</b>
              <em>{line.detail}</em>
            </span>
          ))}
        </div>
        <div className="wta-offline-ledger">
          <strong>Forward projection</strong>
          {report.diagnosis.forwardProjection.map((line) => (
            <span key={line.label}>
              <small>{line.label}</small>
              <b>{line.value}</b>
              <em>{line.detail}</em>
            </span>
          ))}
        </div>
        <p className="wta-offline-flavor">
          Bottleneck: {report.diagnosis.bottleneck}
        </p>
        <p className="wta-offline-flavor">
          Next threshold: {report.diagnosis.nextThreshold}
        </p>
        <p className="wta-offline-flavor">
          Offline progress runs at {Math.round(report.efficiency * 100)}% efficiency,
          capped at {formatOfflineDuration(MAX_OFFLINE_MS)}.
        </p>
        <button className="wta-title-button" onClick={onDismiss}>
          Resume
        </button>
      </div>
    </div>
  );
}

function Stat({ label, val }: { label: string; val: string }) {
  return (
    <div className="wta-offline-stat">
      <span className="wta-offline-stat-label">{label}</span>
      <strong className="wta-offline-stat-val">{val}</strong>
    </div>
  );
}
