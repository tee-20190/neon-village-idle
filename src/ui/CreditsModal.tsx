import { useRef } from "react";

import { useDialogFocus } from "./useDialogFocus";

export default function CreditsModal({ onClose }: { onClose: () => void }) {
  const dialogRef = useRef<HTMLElement | null>(null);
  useDialogFocus(dialogRef, onClose);

  return (
    <div className="modal-scrim" role="presentation">
      <section
        ref={dialogRef}
        className="confirmation-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="credits-title"
        tabIndex={-1}
      >
        <div className="eyebrow">Credits</div>
        <h2 id="credits-title">Rainline Commons Credits</h2>
        <p>© 2026 [studio name placeholder]</p>
        <p>
          Locked palette and Claude.ai title, atlas, and plate artifacts
          originated May 6-7, 2026.
        </p>
        <div className="confirmation-actions single-action">
          <button className="primary-action" onClick={onClose}>
            Back to title
          </button>
        </div>
      </section>
    </div>
  );
}
