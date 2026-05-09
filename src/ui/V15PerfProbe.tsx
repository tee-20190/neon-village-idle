import { useEffect, useState } from "react";

interface V15PerfSnapshot {
  readonly status: "measuring" | "ready";
  readonly zonePlateReadyMs: number;
  readonly frameMs: number;
  readonly revealCardMountMs: number;
  readonly layoutShiftTotal: number;
  readonly zonePlateCount: number;
  readonly revealCardCount: number;
  readonly toastCount: number;
  readonly memoryPrimerCount: number;
}

const EMPTY_SNAPSHOT: V15PerfSnapshot = {
  status: "measuring",
  zonePlateReadyMs: 0,
  frameMs: 0,
  revealCardMountMs: 0,
  layoutShiftTotal: 0,
  zonePlateCount: 0,
  revealCardCount: 0,
  toastCount: 0,
  memoryPrimerCount: 0
};

export function shouldRenderV15PerfProbe(): boolean {
  if (!import.meta.env.DEV || typeof window === "undefined") return false;
  return new URLSearchParams(window.location.search).get("qaPerf") === "v15";
}

export function V15PerfProbe() {
  const [snapshot, setSnapshot] = useState<V15PerfSnapshot>(EMPTY_SNAPSHOT);

  useEffect(() => {
    if (!shouldRenderV15PerfProbe()) return;

    let cancelled = false;
    let layoutShiftTotal = 0;
    const startedAt = performance.now();
    const initialRevealCardCount = document.querySelectorAll(
      '[data-region="reveal-card"]'
    ).length;
    const observer =
      "PerformanceObserver" in window
        ? new PerformanceObserver((list) => {
            for (const entry of list.getEntries()) {
              const layoutEntry = entry as PerformanceEntry & {
                readonly value?: number;
                readonly hadRecentInput?: boolean;
              };
              if (!layoutEntry.hadRecentInput) {
                layoutShiftTotal += layoutEntry.value ?? 0;
              }
            }
          })
        : null;

    try {
      observer?.observe({ type: "layout-shift" });
    } catch {
      observer?.disconnect();
    }

    const finish = window.setTimeout(() => {
      const revealReadyAt = performance.now();
      window.requestAnimationFrame((firstFrameAt) => {
        window.requestAnimationFrame((secondFrameAt) => {
          if (cancelled) return;
          const zonePlate = document.querySelector('[data-region="zone-backdrop"]');
          const revealCardCount = document.querySelectorAll(
            '[data-region="reveal-card"]'
          ).length;
          setSnapshot({
            status: "ready",
            zonePlateReadyMs: zonePlate
              ? Math.max(0, firstFrameAt - startedAt)
              : -1,
            frameMs: Math.max(0, secondFrameAt - firstFrameAt),
            revealCardMountMs:
              revealCardCount > 0
                ? initialRevealCardCount > 0
                  ? 0
                  : Math.max(0, revealReadyAt - startedAt)
                : -1,
            layoutShiftTotal,
            zonePlateCount: zonePlate ? 1 : 0,
            revealCardCount,
            toastCount: document.querySelectorAll("[data-toast-type]").length,
            memoryPrimerCount: document.querySelectorAll(".memory-primer").length
          });
          observer?.disconnect();
        });
      });
    }, 360);

    return () => {
      cancelled = true;
      window.clearTimeout(finish);
      observer?.disconnect();
    };
  }, []);

  if (!shouldRenderV15PerfProbe()) return null;

  return (
    <output
      hidden
      data-region="v15-perf-probe"
      data-status={snapshot.status}
      data-zone-plate-ready-ms={snapshot.zonePlateReadyMs.toFixed(2)}
      data-frame-ms={snapshot.frameMs.toFixed(2)}
      data-reveal-card-mount-ms={snapshot.revealCardMountMs.toFixed(2)}
      data-layout-shift-total={snapshot.layoutShiftTotal.toFixed(4)}
      data-zone-plate-count={snapshot.zonePlateCount}
      data-reveal-card-count={snapshot.revealCardCount}
      data-toast-count={snapshot.toastCount}
      data-memory-primer-count={snapshot.memoryPrimerCount}
    />
  );
}
