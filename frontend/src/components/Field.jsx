import { useId } from 'react';

// Shared label / hint / error frame for Input and Select. The error is linked
// through aria-describedby and announced when it appears.
export default function Field({ id, label, hint, error, optionalLabel, className = '', children }) {
  const autoId = useId();
  const fieldId = id || autoId;
  const hintId = hint ? `${fieldId}-hint` : undefined;
  const errorId = error ? `${fieldId}-error` : undefined;
  const describedBy = [errorId, hintId].filter(Boolean).join(' ') || undefined;

  return (
    <div className={className}>
      {label && (
        <label htmlFor={fieldId} className="mb-1.5 flex items-baseline justify-between gap-3 text-sm font-semibold text-ink-800">
          <span>{label}</span>
          {optionalLabel && <span className="font-normal text-ink-500">{optionalLabel}</span>}
        </label>
      )}
      {children({ id: fieldId, describedBy, invalid: Boolean(error) })}
      {hint && !error && <p id={hintId} className="mt-1.5 text-sm text-ink-500">{hint}</p>}
      {error && <p id={errorId} role="alert" className="mt-1.5 text-sm font-semibold text-critical">{error}</p>}
    </div>
  );
}

export const controlClasses = (invalid) => [
  'block w-full rounded-control border bg-white text-base text-ink-900 placeholder:text-ink-400',
  'transition-colors duration-150 disabled:bg-ink-50 disabled:text-ink-500',
  'focus:outline-none focus-visible:outline-none focus:ring-2',
  invalid
    ? 'border-critical focus:border-critical focus:ring-critical/25'
    : 'border-ink-300 hover:border-ink-400 focus:border-rose-600 focus:ring-rose-600/20',
].join(' ');
