// A single figure from data the hub already returns. The icon disc carries the
// tone; the number is the thing you read.
const TONES = {
  rose: 'bg-rose-50 text-rose-600',
  gold: 'bg-gold-100 text-gold-600',
  positive: 'bg-positive-soft text-positive',
  caution: 'bg-caution-soft text-caution',
  info: 'bg-info-soft text-info',
};

export default function StatTile({ icon: Icon, label, value, note, tone = 'rose' }) {
  return (
    <div className="rounded-card border border-ink-200 bg-white p-4 shadow-card">
      <div className="flex items-center gap-2.5">
        <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${TONES[tone]}`}>
          <Icon size={16} aria-hidden="true" />
        </span>
        <span className="text-sm font-semibold text-ink-600">{label}</span>
      </div>
      <p className="tabular mt-2 text-4xl font-light leading-none text-ink-900">{value}</p>
      {note && <p className="mt-2 text-sm text-ink-500">{note}</p>}
    </div>
  );
}
