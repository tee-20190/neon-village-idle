// Number / duration formatters.

export function fmt(n: number, precision = 1): string {
  if (!Number.isFinite(n)) return "-";
  if (n < 0) return "-" + fmt(-n, precision);
  if (n < 10) return n.toFixed(precision);
  if (n < 1_000) return n.toFixed(0);
  if (n < 10_000) return n.toFixed(0);
  if (n < 1_000_000) return (n / 1_000).toFixed(2) + "K";
  if (n < 1_000_000_000) return (n / 1_000_000).toFixed(2) + "M";
  if (n < 1_000_000_000_000) return (n / 1_000_000_000).toFixed(2) + "B";
  return n.toExponential(2);
}

export function fmtRate(n: number): string {
  if (n === 0) return "0.0/s";
  if (Math.abs(n) < 0.1) return n.toFixed(2) + "/s";
  return fmt(n, 1) + "/s";
}

export function fmtDuration(ms: number): string {
  if (!Number.isFinite(ms) || ms < 0) return "-";
  if (ms < 1000) return Math.ceil(ms) + "ms";
  if (ms < 60_000) return (ms / 1000).toFixed(1) + "s";
  const mins = Math.floor(ms / 60_000);
  const secs = Math.floor((ms % 60_000) / 1000);
  return `${mins}m ${secs}s`;
}

export function fmtSigned(n: number, precision = 2): string {
  if (n > 0) return "+" + fmt(n, precision);
  if (n < 0) return fmt(n, precision);
  return "0";
}
