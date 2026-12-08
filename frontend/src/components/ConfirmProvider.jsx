import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import Modal from './Modal';
import Button from './Button';

// confirm({ title, description, confirmLabel, cancelLabel, tone }) -> Promise<boolean>.
// Every destructive or outward-facing action in the hub goes through this.
// For tone 'danger' focus starts on the safe button, so Enter never destroys.
const ConfirmContext = createContext(null);

export function ConfirmProvider({ children }) {
  const [req, setReq] = useState(null);
  const resolver = useRef(null);

  const confirm = useCallback((options) => {
    setReq(typeof options === 'string' ? { description: options } : options);
    return new Promise((resolve) => { resolver.current = resolve; });
  }, []);

  const settle = (value) => {
    setReq(null);
    resolver.current?.(value);
    resolver.current = null;
  };

  const api = useMemo(() => ({ confirm }), [confirm]);

  return (
    <ConfirmContext.Provider value={api}>
      {children}
      <Modal
        open={Boolean(req)}
        onClose={() => settle(false)}
        size="sm"
        title={req?.title || 'Are you sure?'}
        description={req?.description}
        footer={
          <>
            <Button variant="secondary" data-autofocus={req?.tone === 'danger' || undefined} onClick={() => settle(false)}>
              {req?.cancelLabel || 'Cancel'}
            </Button>
            <Button variant={req?.tone === 'danger' ? 'danger' : 'primary'} data-autofocus={req?.tone !== 'danger' || undefined} onClick={() => settle(true)}>
              {req?.confirmLabel || 'Confirm'}
            </Button>
          </>
        }
      />
    </ConfirmContext.Provider>
  );
}

export function useConfirm() {
  const ctx = useContext(ConfirmContext);
  if (!ctx) throw new Error('useConfirm must be used inside <ConfirmProvider>');
  return ctx.confirm;
}
