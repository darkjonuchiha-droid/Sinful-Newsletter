import { createContext, useCallback, useContext, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { CircleCheck, TriangleAlert, X } from 'lucide-react';

// Short confirmations after an action, named with the action's own verb
// ("Package saved"). const toast = useToast(); toast.success('…').
const ToastContext = createContext(null);
const DURATION_MS = 5000;

// Dialog buttons pinned to the bottom (a drawer footer, a modal on a phone)
// carry data-overlay-actions; toasts rise above them rather than covering them.
function overlayActionsLift() {
  let lift = 0;
  for (const el of document.querySelectorAll('[data-overlay-actions]')) {
    const r = el.getBoundingClientRect();
    if (r.height > 0 && r.bottom >= window.innerHeight - 24) lift = Math.max(lift, window.innerHeight - r.top);
  }
  return Math.round(lift);
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const [lift, setLift] = useState(0);
  const nextId = useRef(1);

  useLayoutEffect(() => {
    if (toasts.length) setLift(overlayActionsLift());
  }, [toasts]);

  const dismiss = useCallback((id) => setToasts((list) => list.filter((x) => x.id !== id)), []);

  const push = useCallback((tone, message) => {
    const id = nextId.current++;
    setToasts((list) => [...list.slice(-3), { id, tone, message }]);
    setTimeout(() => dismiss(id), tone === 'error' ? DURATION_MS * 2 : DURATION_MS);
  }, [dismiss]);

  const api = useMemo(() => ({ success: (m) => push('success', m), error: (m) => push('error', m) }), [push]);

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-[60] flex flex-col items-center gap-2 p-4 sm:items-end"
        style={lift ? { paddingBottom: lift + 16 } : undefined}>
        <div aria-live="polite" className="flex flex-col gap-2">
          {toasts.filter((x) => x.tone !== 'error').map((x) => <ToastItem key={x.id} toast={x} onDismiss={dismiss} />)}
        </div>
        <div aria-live="assertive" className="flex flex-col gap-2">
          {toasts.filter((x) => x.tone === 'error').map((x) => <ToastItem key={x.id} toast={x} onDismiss={dismiss} />)}
        </div>
      </div>
    </ToastContext.Provider>
  );
}

function ToastItem({ toast, onDismiss }) {
  const isError = toast.tone === 'error';
  const Icon = isError ? TriangleAlert : CircleCheck;
  return (
    <div className="pointer-events-auto flex w-[min(24rem,calc(100vw-2rem))] animate-toast-in items-start gap-3 rounded-panel bg-ink-900 px-4 py-3 text-white shadow-overlay">
      <Icon size={18} aria-hidden="true" className={`mt-0.5 shrink-0 ${isError ? 'text-critical-line' : 'text-rose-300'}`} />
      <p className="flex-1 text-base">{toast.message}</p>
      <button type="button" onClick={() => onDismiss(toast.id)} aria-label="Dismiss"
        className="-mr-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-control text-ink-300 hover:bg-white/10 hover:text-white">
        <X size={16} aria-hidden="true" />
      </button>
    </div>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used inside <ToastProvider>');
  return ctx;
}
