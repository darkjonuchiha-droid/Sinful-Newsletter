import { forwardRef, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import Field, { controlClasses } from './Field';

const Input = forwardRef(function Input(
  { id, label, hint, error, optional = false, multiline = false, revealable = false,
    type = 'text', rows = 4, className = '', inputClassName = '', ...rest }, ref,
) {
  const [revealed, setRevealed] = useState(false);
  return (
    <Field id={id} label={label} hint={hint} error={error} optionalLabel={optional ? 'optional' : null} className={className}>
      {({ id: fieldId, describedBy, invalid }) => {
        const shared = { ref, id: fieldId, 'aria-describedby': describedBy, 'aria-invalid': invalid || undefined, ...rest };
        if (multiline) {
          return <textarea rows={rows} className={`${controlClasses(invalid)} px-3 py-2 ${inputClassName}`} {...shared} />;
        }
        if (type === 'password' && revealable) {
          return (
            <div className="relative">
              <input type={revealed ? 'text' : 'password'} className={`${controlClasses(invalid)} h-10 pl-3 pr-11 ${inputClassName}`} {...shared} />
              <button type="button" onClick={() => setRevealed((v) => !v)} aria-pressed={revealed} aria-label="Show password"
                className="absolute inset-y-1 right-1 flex w-9 items-center justify-center rounded-control text-ink-500 hover:bg-ink-100 hover:text-ink-800">
                {revealed ? <EyeOff size={17} aria-hidden="true" /> : <Eye size={17} aria-hidden="true" />}
              </button>
            </div>
          );
        }
        return <input type={type} className={`${controlClasses(invalid)} h-10 px-3 ${inputClassName}`} {...shared} />;
      }}
    </Field>
  );
});

export default Input;
