// Top of every page's content well: a line of description and the page's
// actions. The page title itself is the <h1> in the shell header.
export default function PageHeader({ description, actions, children, className = '' }) {
  return (
    <div className={`mb-5 flex flex-wrap items-center justify-between gap-3 ${className}`}>
      {description && <p className="min-w-0 max-w-2xl text-ink-600">{description}</p>}
      {children}
      {actions && <div className="ml-auto flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}
