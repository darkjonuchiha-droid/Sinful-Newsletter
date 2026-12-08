import { useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { useOverlay } from './overlay';

// Centred dialog for confirmations and short forms. Buttons go in `footer`
// (cancel first, the action last). dismissible=false holds it open while a
// request is in flight.
export default function Modal({ open, onClose, title, description, footer, dismissible = true, size = 'md', children }) {
  const panelRef = useRef(null);
  const titleId = useId();
  const descId = useId();
  const close = dismissible ? onClose : undefined;
  useOverlay(open, close, panelRef);

  if (!open) return null;
  const width = size === 'sm' ? 'max-w-sm' : size === 'lg' ? 'max-w-3xl' : 'max-w-lg';

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end justify-center p-4 sm:items-center">
      <div className="absolute inset-0 animate-fade-in bg-ink-950/40" onClick={close} aria-hidden="true" />
      <div ref={panelRef} role="dialog" aria-modal="true" aria-labelledby={titleId}
        aria-describedby={description ? descId : undefined} tabIndex={-1}
        className={`relative flex max-h-[90vh] w-full ${width} animate-modal-in flex-col rounded-panel bg-white shadow-overlay focus:outline-none`}>
        <div className="flex items-start justify-between gap-4 px-6 pt-5">
          <div>
            <h2 id={titleId} className="text-xl font-semibold">{title}</h2>
            {description && <p id={descId} className="mt-1 text-ink-600">{description}</p>}
          </div>
          {dismissible && (
            <button type="button" onClick={onClose} aria-label="Close"
              className="-mr-2 -mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-control text-ink-500 hover:bg-ink-100 hover:text-ink-800">
              <X size={18} aria-hidden="true" />
            </button>
          )}
        </div>
        {children && <div className="flex-1 overflow-y-auto px-6 pt-4">{children}</div>}
        {/* data-overlay-actions: on phones the modal sits at the bottom, so toasts rise above it. */}
        <div data-overlay-actions className="flex flex-col-reverse gap-2 px-6 pb-5 pt-6 sm:flex-row sm:justify-end">{footer}</div>
      </div>
    </div>,
    document.body,
  );
}
