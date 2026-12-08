import { forwardRef } from 'react';
import { ChevronDown } from 'lucide-react';
import Field, { controlClasses } from './Field';

const Select = forwardRef(function Select({ id, label, hint, error, options, className = '', children, ...rest }, ref) {
  return (
    <Field id={id} label={label} hint={hint} error={error} className={className}>
      {({ id: fieldId, describedBy, invalid }) => (
        <div className="relative">
          <select ref={ref} id={fieldId} aria-describedby={describedBy} aria-invalid={invalid || undefined}
            className={`${controlClasses(invalid)} h-10 appearance-none pl-3 pr-9`} {...rest}>
            {options ? options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>) : children}
          </select>
          <ChevronDown size={16} aria-hidden="true" className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-ink-500" />
        </div>
      )}
    </Field>
  );
});

export default Select;
