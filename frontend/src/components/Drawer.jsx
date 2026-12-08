import { useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { useOverlay } from './overlay';

// Side panel from the right for the details of a row; the table stays visible
// behind it. `meta` sits under the title, `footer` pins the actions.
export default function Drawer({ open, onClose, title, meta, footer, width = 'md', children }) {
  const panelRef = useRef(null);
  const titleId = useId();
  useOverlay(open, onClose, panelRef);

  if (!open) return null;
  const maxWidth = width === 'lg' ? 'sm:max-w-3xl' : 'sm:max-w-lg';

  return createPortal(
    <div className="fixed inset-0 z-40">
      <div className="absolute inset-0 animate-fade-in bg-ink-950/25" onClick={onClose} aria-hidden="true" />
      <aside ref={panelRef} role="dialog" aria-modal="true" aria-labelledby={titleId} tabIndex={-1}
        className={`absolute inset-y-0 right-0 flex w-full ${maxWidth} animate-drawer-in flex-col bg-white shadow-overlay focus:outline-none`}>
        <header className="flex items-start justify-between gap-4 border-b border-ink-200 px-6 py-4">
          <div className="min-w-0">
            <h2 id={titleId} className="truncate text-xl font-semibold">{title}</h2>
            {meta && <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-ink-600">{meta}</div>}
          </div>
          <button type="button" onClick={onClose} aria-label="Close"
            className="-mr-2 flex h-9 w-9 shrink-0 items-center justify-center rounded-control text-ink-500 hover:bg-ink-100 hover:text-ink-800">
            <X size={18} aria-hidden="true" />
          </button>
        </header>
        <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>
        {footer && <footer data-overlay-actions className="flex flex-wrap justify-end gap-2 border-t border-ink-200 bg-ink-50 px-6 py-3">{footer}</footer>}
      </aside>
    </div>,
    document.body,
  );
}
