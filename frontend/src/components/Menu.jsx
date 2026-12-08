import { useEffect, useId, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import Button from './Button';

// Small dropdown for a button with several related actions (the package Send
// menu). Closes on outside click, Escape and after a pick; arrow keys move
// through the items.
//   trigger: optional ({ open, toggle, props }) => element, for a custom look
//            (spread `props` onto the button for the ARIA wiring)
export default function Menu({ label, icon, variant = 'primary', size = 'sm', items, align = 'right', trigger }) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);
  const listRef = useRef(null);
  const id = useId();

  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => { if (!wrapRef.current?.contains(e.target)) setOpen(false); };
    const onKey = (e) => {
      if (e.key === 'Escape') { setOpen(false); return; }
      if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
      e.preventDefault();
      const buttons = [...(listRef.current?.querySelectorAll('button') || [])];
      if (!buttons.length) return;
      const i = buttons.indexOf(document.activeElement);
      const next = e.key === 'ArrowDown' ? i + 1 : i - 1;
      buttons[(next + buttons.length) % buttons.length].focus();
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div ref={wrapRef} className="relative">
      {trigger ? trigger({
        open,
        props: {
          type: 'button', 'aria-haspopup': 'menu', 'aria-expanded': open,
          'aria-controls': open ? id : undefined, onClick: () => setOpen((v) => !v),
        },
      }) : (
        <Button variant={variant} size={size} icon={icon} aria-haspopup="menu" aria-expanded={open}
          aria-controls={open ? id : undefined} onClick={() => setOpen((v) => !v)} block>
          {label}
          <ChevronDown size={14} aria-hidden="true" className={open ? 'rotate-180 transition-transform' : 'transition-transform'} />
        </Button>
      )}
      {open && (
        <div ref={listRef} id={id} role="menu"
          className={`absolute z-30 mt-1.5 min-w-[13rem] overflow-hidden rounded-panel border border-ink-200 bg-white py-1 shadow-overlay ${align === 'right' ? 'right-0' : 'left-0'}`}>
          {items.map((item) => (
            <button key={item.label} type="button" role="menuitem"
              onClick={() => { setOpen(false); item.onSelect(); }}
              className={`flex w-full items-center gap-2 px-3.5 py-2 text-left text-base font-medium hover:bg-rose-50 ${item.danger ? 'text-critical hover:text-critical-strong' : 'text-ink-700 hover:text-rose-700'}`}>
              {item.icon && <item.icon size={15} aria-hidden="true" />}
              {item.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
