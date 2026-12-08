// What to show when a list has nothing yet: say what will appear here, and
// offer the action that fills it.
export default function EmptyState({ icon: Icon, title, description, action, titleAs: Title = 'h2', className = '' }) {
  return (
    <div className={`flex flex-col items-start gap-3 px-6 py-12 sm:items-center sm:text-center ${className}`}>
      {Icon && (
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-rose-50 text-rose-600">
          <Icon size={22} aria-hidden="true" />
        </span>
      )}
      <div className="max-w-md">
        <Title className="text-lg font-semibold">{title}</Title>
        {description && <p className="mt-1 text-ink-600">{description}</p>}
      </div>
      {action && <div className="mt-1">{action}</div>}
    </div>
  );
}
