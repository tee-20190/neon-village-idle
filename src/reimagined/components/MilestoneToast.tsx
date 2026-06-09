import { useEffect } from "react";
import { formatTickerLine } from "../display";
import type { LogEntry } from "../sim/types";

interface Props {
  entry: LogEntry | null;
  onDismiss: () => void;
}

export function MilestoneToast({ entry, onDismiss }: Props) {
  useEffect(() => {
    if (!entry) return;
    const reduceMotion =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timeout = window.setTimeout(onDismiss, reduceMotion ? 1500 : 1800);
    return () => window.clearTimeout(timeout);
  }, [entry, onDismiss]);

  if (!entry) return null;

  return (
    <button
      type="button"
      className="wta-milestone-toast"
      aria-label="Dismiss milestone filed notice"
      onClick={onDismiss}
    >
      <span className="wta-milestone-toast-kicker">Milestone</span>
      <strong>{milestoneTitle(entry)}</strong>
      <span className="wta-milestone-toast-stamp">Filed</span>
    </button>
  );
}

function milestoneTitle(entry: LogEntry): string {
  return formatTickerLine(entry)
    .replace(/\s+filed\..*$/i, "")
    .replace(/\s+-\s+milestone$/i, "")
    .replace(/\.$/, "");
}
