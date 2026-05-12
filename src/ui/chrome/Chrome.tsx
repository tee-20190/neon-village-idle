import type { ButtonHTMLAttributes, ReactNode } from "react";
import "./chrome.css";

export type ChromeState =
  | "rest"
  | "hover"
  | "pressed"
  | "focus"
  | "active"
  | "disabled"
  | "capped"
  | "locked";

export type ChromeButtonVariant =
  | "primary"
  | "secondary"
  | "tertiary"
  | "danger";

export interface TopBarResource {
  readonly id: string;
  readonly label: string;
  readonly value: string;
  readonly shortLabel?: string;
  readonly iconUrl?: string;
  readonly state?: Extract<ChromeState, "rest" | "capped" | "locked">;
}

export interface QuickbarItem {
  readonly id: string;
  readonly label: string;
  readonly icon: ReactNode;
  readonly title: string;
  readonly state: Extract<ChromeState, "rest" | "active" | "disabled" | "locked">;
  readonly badge?: number;
  readonly onClick: () => void;
}

export type NotificationToastType =
  | "drop"
  | "companion"
  | "codex"
  | "evidence"
  | "sister";

export interface ToastContent {
  readonly id: string;
  readonly type: NotificationToastType;
  readonly eyebrow?: string;
  readonly heading: string;
  readonly body?: string;
  readonly audioCueKey?: string;
}

export function TopBar({
  eyebrow,
  title,
  brandLogoUrl,
  resources,
  miriLine,
  actions,
  className = ""
}: {
  readonly eyebrow: string;
  readonly title: string;
  readonly brandLogoUrl?: string;
  readonly resources: readonly TopBarResource[];
  readonly miriLine?: string;
  readonly actions?: ReactNode;
  readonly className?: string;
}) {
  const hasResources = resources.length > 0;

  return (
    <header
      className={["chrome-top-bar", className].filter(Boolean).join(" ")}
      data-region="top-bar"
      data-has-resources={hasResources ? "true" : "false"}
    >
      <div className="chrome-top-bar-zone" data-region="top-bar-zone-label">
        {brandLogoUrl && <img src={brandLogoUrl} alt="" aria-hidden="true" />}
        <div>
          <span>{eyebrow}</span>
          <strong>{title}</strong>
        </div>
      </div>
      {hasResources && (
        <div className="chrome-top-bar-resources" data-region="top-bar-resources">
          {resources.map((resource) => (
            <div
              key={resource.id}
              data-region="top-bar-resource"
              data-state={resource.state ?? "rest"}
              title={`${resource.label}: ${resource.value}`}
            >
              {resource.iconUrl && <img src={resource.iconUrl} alt="" aria-hidden="true" />}
              <strong>{resource.value}</strong>
              <span>{resource.shortLabel ?? resource.label}</span>
              <i aria-hidden="true" />
            </div>
          ))}
        </div>
      )}
      <div className="chrome-top-bar-right">
        {miriLine && (
          <div data-region="top-bar-miri-slot">
            <span>Miri</span>
            <p>{miriLine}</p>
          </div>
        )}
        {actions}
      </div>
    </header>
  );
}

export function Quickbar({
  items,
  className = ""
}: {
  readonly items: readonly QuickbarItem[];
  readonly className?: string;
}) {
  return (
    <nav
      className={["chrome-quickbar", className].filter(Boolean).join(" ")}
      data-region="quickbar"
      aria-label="Quick access"
    >
      {items.map((item) => (
        <button
          key={item.id}
          type="button"
          data-region="quickbar-tile"
          data-state={item.state}
          disabled={item.state === "disabled" || item.state === "locked"}
          title={item.title}
          onClick={item.onClick}
        >
          <span className="chrome-quickbar-icon" aria-hidden="true">
            {item.icon}
          </span>
          <span>{item.label}</span>
          {item.badge ? <b>{item.badge}</b> : null}
          <i className="chrome-quickbar-pin" aria-hidden="true" />
          {["tl", "tr", "bl", "br"].map((corner) => (
            <i
              key={corner}
              className={`chrome-brass-cap ${corner}`}
              aria-hidden="true"
            />
          ))}
        </button>
      ))}
    </nav>
  );
}

export function PanelFrame({
  eyebrow,
  title,
  children,
  onClose,
  breadcrumb,
  escHint = "Esc",
  className = ""
}: {
  readonly eyebrow: string;
  readonly title: string;
  readonly children: ReactNode;
  readonly onClose: () => void;
  readonly breadcrumb?: string;
  readonly escHint?: string;
  readonly className?: string;
}) {
  return (
    <section
      className={["chrome-panel-frame", className].filter(Boolean).join(" ")}
      data-region="panel-frame"
      data-state="active"
      aria-label="Active panel"
    >
      {["tl", "tr", "bl", "br"].map((corner) => (
        <span
          key={corner}
          className={`chrome-panel-corner ${corner}`}
          data-region="brass-corner-cap"
          aria-hidden="true"
        />
      ))}
      <div className="chrome-panel-header">
        <div>
          <span>{eyebrow}</span>
          <h2>{title}</h2>
          {breadcrumb && <NavChrome kind="breadcrumb" label={breadcrumb} />}
        </div>
        <NavChrome kind="close" label="Close panel" escHint={escHint} onClick={onClose} />
      </div>
      <div className="chrome-panel-body">{children}</div>
    </section>
  );
}

export function Button({
  variant = "secondary",
  state,
  className = "",
  disabled,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  readonly variant?: ChromeButtonVariant;
  readonly state?: ChromeState;
}) {
  const computedState = disabled ? "disabled" : state ?? "rest";
  return (
    <button
      {...props}
      disabled={disabled}
      className={["chrome-button", className].filter(Boolean).join(" ")}
      data-region="button"
      data-button-variant={variant}
      data-state={computedState}
    />
  );
}

export function NavChrome({
  kind,
  label,
  escHint,
  onClick
}: {
  readonly kind: "close" | "back" | "breadcrumb" | "esc-hint";
  readonly label: string;
  readonly escHint?: string;
  readonly onClick?: () => void;
}) {
  if (kind === "breadcrumb") {
    return (
      <span data-region="nav-chrome-element" data-element="breadcrumb">
        {label}
      </span>
    );
  }

  if (kind === "esc-hint") {
    return (
      <span data-region="nav-chrome-element" data-element="esc-hint">
        {label}
      </span>
    );
  }

  return (
    <button
      type="button"
      className="chrome-nav-button"
      data-region="nav-chrome-element"
      data-element={kind}
      data-state="rest"
      aria-label={label}
      title={escHint ? `${label} (${escHint})` : label}
      onClick={onClick}
    >
      {kind === "close" ? (
        <svg viewBox="0 0 18 18" aria-hidden="true">
          <line x1="4" y1="4" x2="14" y2="14" />
          <line x1="14" y1="4" x2="4" y2="14" />
        </svg>
      ) : (
        <svg viewBox="0 0 18 18" aria-hidden="true">
          <line x1="4" y1="9" x2="14" y2="9" />
          <polyline points="8,4 4,9 8,14" />
        </svg>
      )}
      {escHint && <span>{escHint}</span>}
    </button>
  );
}

export function Tooltip({
  size,
  children
}: {
  readonly size: "tiny" | "standard" | "rich";
  readonly children: ReactNode;
}) {
  return (
    <div data-region="tooltip" data-tooltip-size={size} role="tooltip">
      {children}
      <svg className="chrome-tooltip-arrow" viewBox="0 0 8 5" aria-hidden="true">
        <path d="M0 0 L4 5 L8 0 Z" />
      </svg>
    </div>
  );
}

export function NotificationToast({
  toast,
  reducedMotion = false,
  onDismiss
}: {
  readonly toast: ToastContent;
  readonly reducedMotion?: boolean;
  readonly onDismiss?: (id: string) => void;
}) {
  return (
    <article
      data-region="notification-toast"
      data-toast-type={toast.type}
      data-state="active"
      data-audio-cue-key={toast.audioCueKey}
      data-reduced-motion={reducedMotion ? "true" : undefined}
      role="status"
      aria-live="polite"
    >
      <span className="chrome-toast-eyebrow">
        {toast.eyebrow ?? toast.type}
      </span>
      {onDismiss && (
        <button
          type="button"
          className="chrome-toast-close"
          aria-label="Dismiss notification"
          onClick={() => onDismiss(toast.id)}
        >
          <svg viewBox="0 0 12 12" aria-hidden="true">
            <line x1="2.5" y1="2.5" x2="9.5" y2="9.5" />
            <line x1="9.5" y1="2.5" x2="2.5" y2="9.5" />
          </svg>
        </button>
      )}
      <strong>{toast.heading}</strong>
      {toast.body && <p>{toast.body}</p>}
      <span className="chrome-toast-edge" aria-hidden="true" />
    </article>
  );
}

export function LoadingTransition({
  line = "lighting the lanterns...",
  reducedMotion = false,
  className = ""
}: {
  readonly line?: string;
  readonly reducedMotion?: boolean;
  readonly className?: string;
}) {
  return (
    <div
      className={["chrome-loading-transition", className].filter(Boolean).join(" ")}
      data-region="loading-transition"
      data-reduced-motion={reducedMotion ? "true" : undefined}
      role="status"
      aria-live="polite"
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="9" />
        <path d="M12 3 A 9 9 0 0 1 21 12" />
      </svg>
      <span>{reducedMotion ? "loading..." : line}</span>
    </div>
  );
}

export function ErrorToast({
  title,
  detail,
  onDismiss
}: {
  readonly title: string;
  readonly detail?: string;
  readonly onDismiss?: () => void;
}) {
  return (
    <div data-region="error-toast" data-error-type="generic-error" role="status" aria-live="polite">
      <span>Hiccup</span>
      {onDismiss && (
        <button type="button" aria-label="Dismiss error" onClick={onDismiss}>
          x
        </button>
      )}
      <strong>{title}</strong>
      {detail && <p>{detail}</p>}
    </div>
  );
}

export function SaveFailedBanner({
  title,
  detail,
  onDismiss
}: {
  readonly title: string;
  readonly detail?: string;
  readonly onDismiss?: () => void;
}) {
  return (
    <div data-region="save-failed-banner" role="status" aria-live="polite">
      <span aria-hidden="true" />
      <div>
        <strong>{title}</strong>
        {detail && <p>{detail}</p>}
      </div>
      {onDismiss && (
        <button type="button" aria-label="Dismiss save message" onClick={onDismiss}>
          x
        </button>
      )}
    </div>
  );
}
