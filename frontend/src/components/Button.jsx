import { forwardRef } from 'react';
import { Link } from 'react-router-dom';
import Spinner from './Spinner';

// primary: the action of the screen (rose). secondary: neutral, bordered.
// ghost: low emphasis. danger: destructive confirmations only.
const VARIANTS = {
  primary: 'bg-rose-600 text-white hover:bg-rose-700 active:bg-rose-800 disabled:bg-rose-600/50',
  secondary: 'border border-ink-300 bg-white text-ink-900 hover:border-rose-200 hover:bg-rose-50 active:bg-rose-100 disabled:text-ink-400',
  ghost: 'text-ink-600 hover:bg-rose-50 hover:text-rose-700 active:bg-rose-100 disabled:text-ink-400',
  danger: 'bg-critical-strong text-white hover:bg-critical active:bg-critical disabled:bg-critical-strong/50',
};

const SIZES = {
  sm: 'h-8 gap-1.5 px-3 text-sm',
  md: 'h-10 gap-2 px-4 text-base',
  lg: 'h-12 gap-2.5 px-5 text-lg',
};
const ICON_SIZES = { sm: 15, md: 17, lg: 20 };

const Button = forwardRef(function Button(
  { variant = 'primary', size = 'md', loading = false, disabled = false, icon: Icon, to, href,
    type = 'button', block = false, className = '', children, ...rest }, ref,
) {
  const classes = [
    'inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded-control font-semibold',
    'transition-colors duration-150 disabled:cursor-not-allowed',
    VARIANTS[variant], SIZES[size], block ? 'w-full' : '', className,
  ].join(' ');
  const iconSize = ICON_SIZES[size];
  const content = (
    <>
      {loading ? <Spinner size={iconSize} /> : Icon ? <Icon size={iconSize} aria-hidden="true" /> : null}
      {children}
    </>
  );

  if (to) return <Link ref={ref} to={to} className={classes} {...rest}>{content}</Link>;
  if (href) return <a ref={ref} href={href} className={classes} {...rest}>{content}</a>;
  return (
    <button ref={ref} type={type} disabled={disabled || loading} aria-busy={loading || undefined} className={classes} {...rest}>
      {content}
    </button>
  );
});

export default Button;
