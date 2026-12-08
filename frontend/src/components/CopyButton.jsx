import { useEffect, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import Button from './Button';

// Copies a value and confirms in place — UUIDs, kiosk tokens, unsubscribe links.
export default function CopyButton({ value, label, text: idleText, variant = 'secondary', size = 'sm', className = '' }) {
  const [state, setState] = useState('idle');

  useEffect(() => {
    if (state === 'idle') return undefined;
    const id = setTimeout(() => setState('idle'), 2000);
    return () => clearTimeout(id);
  }, [state]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setState('copied');
    } catch {
      setState('failed');
    }
  };

  const text = state === 'copied' ? 'Copied' : state === 'failed' ? 'Press Ctrl+C' : idleText || 'Copy';
  return (
    <Button variant={variant} size={size} icon={state === 'copied' ? Check : Copy} onClick={copy}
      aria-label={label && state === 'idle' ? `Copy: ${label}` : undefined} className={className}>
      <span aria-live="polite">{text}</span>
    </Button>
  );
}
