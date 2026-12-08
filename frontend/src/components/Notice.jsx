// Inline banner for page-level messages. critical is announced immediately.
export default function Notice({ tone = 'info', className = '', children }) {
  const tones = {
    info: 'border-info-line bg-info-soft text-info',
    caution: 'border-caution-line bg-caution-soft text-caution',
    critical: 'border-critical-line bg-critical-soft text-critical',
    positive: 'border-positive-line bg-positive-soft text-positive',
  };
  return (
    <div role={tone === 'critical' ? 'alert' : 'status'} className={`rounded-control border px-3.5 py-2.5 text-base ${tones[tone]} ${className}`}>
      {children}
    </div>
  );
}
