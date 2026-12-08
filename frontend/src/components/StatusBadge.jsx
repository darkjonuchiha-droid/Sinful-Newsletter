import Badge from './Badge';

// The one place that decides the colour and wording of every status.
// delivery: what happened to one package for one subscriber.
// subscriber: how the person stands on the list.
const TONES = {
  delivery: {
    queued: 'caution', inflight: 'info', sent: 'positive',
    skipped: 'neutral', failed: 'critical',
  },
  subscriber: { active: 'positive', inactive: 'neutral', shadowbanned: 'critical' },
  schedule: { pending: 'caution', sent: 'positive', cancelled: 'neutral' },
};

const LABELS = {
  delivery: {
    queued: 'Pending', inflight: 'Delivering', sent: 'Delivered',
    skipped: 'Skipped (offline)', failed: 'Failed',
  },
  subscriber: { active: 'Active', inactive: 'Inactive', shadowbanned: 'Shadow-banned' },
  schedule: { pending: 'Scheduled', sent: 'Sent', cancelled: 'Cancelled' },
};

export default function StatusBadge({ type = 'delivery', status, className }) {
  const tone = (TONES[type] && TONES[type][status]) || 'neutral';
  const label = (LABELS[type] && LABELS[type][status]) || status;
  return <Badge tone={tone} dot className={className}>{label}</Badge>;
}
