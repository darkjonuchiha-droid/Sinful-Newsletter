// Small status pill: pale background, deep text, hairline ring. A leading dot
// helps tell tones apart without relying on colour alone.
const TONES = {
  neutral: 'bg-ink-100 text-ink-700 ring-ink-200',
  positive: 'bg-positive-soft text-positive ring-positive-line',
  caution: 'bg-caution-soft text-caution ring-caution-line',
  critical: 'bg-critical-soft text-critical ring-critical-line',
  info: 'bg-info-soft text-info ring-info-line',
  brand: 'bg-rose-50 text-rose-700 ring-rose-200',
  gold: 'bg-gold-100 text-gold-600 ring-gold-200',
};

export default function Badge({ tone = 'neutral', dot = false, className = '', children }) {
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-semibold ring-1 ring-inset ${TONES[tone]} ${className}`}>
      {dot && <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-current" />}
      {children}
    </span>
  );
}
