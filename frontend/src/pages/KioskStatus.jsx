import { formatDateTime } from '../lib/format';

// The kiosk is the thing that actually delivers, so its pulse is always on
// screen. Satellites are counted beside it when any are registered.
export default function KioskStatus({ overview }) {
  if (!overview) return null;
  const online = overview.kioskOnline;
  const sats = overview.satellites || [];
  const up = sats.filter((s) => s.online).length;

  const title = [
    overview.kioskLastSeen ? `Primary kiosk last seen ${formatDateTime(overview.kioskLastSeen)}` : 'The kiosk has never connected',
    ...sats.map((s) => `${s.online ? 'online' : 'offline'} — ${s.label}${s.region ? ` (${s.region})` : ''}${s.list ? ` → ${s.list}` : ''}`),
  ].join('\n');

  return (
    <span title={title}
      className={[
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold',
        online ? 'border-positive-line bg-positive-soft text-positive' : 'border-critical-line bg-critical-soft text-critical',
      ].join(' ')}>
      <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${online ? 'bg-positive' : 'bg-critical'}`} />
      {online ? 'Kiosk online' : 'Kiosk offline'}
      {sats.length > 0 && <span className="tabular font-normal opacity-80">· {up}/{sats.length} sat</span>}
    </span>
  );
}
