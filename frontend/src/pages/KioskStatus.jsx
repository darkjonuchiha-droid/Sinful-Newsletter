import { Link } from 'react-router-dom';
import { ChevronRight, Radio } from 'lucide-react';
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
        'inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-xs font-semibold',
        online ? 'border-positive-line bg-positive-soft text-positive' : 'border-critical-line bg-critical-soft text-critical',
      ].join(' ')}>
      <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${online ? 'bg-positive' : 'bg-critical'}`} />
      {online ? 'Kiosk online' : 'Kiosk offline'}
      {sats.length > 0 && <span className="tabular font-normal opacity-80">· {up}/{sats.length} sat</span>}
    </span>
  );
}

// The sidebar's foot: the kiosk's pulse as a small card, with the satellites.
export function KioskCard({ overview }) {
  if (!overview) return null;
  const online = overview.kioskOnline;
  const sats = overview.satellites || [];
  const up = sats.filter((s) => s.online).length;
  return (
    <Link to="/kiosks" className="group block overflow-hidden rounded-panel border border-rose-100 bg-white p-4 shadow-card transition-shadow hover:shadow-lift">
      <div className="flex items-center gap-3">
        <span aria-hidden="true"
          className={`relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${online ? 'bg-positive-soft text-positive' : 'bg-critical-soft text-critical'}`}>
          <Radio size={18} />
          {online && <span className="absolute inset-0 animate-ping rounded-full bg-positive/20 [animation-duration:2.4s]" />}
        </span>
        <div className="min-w-0">
          <p className="font-semibold text-ink-900">{online ? 'Kiosk online' : 'Kiosk offline'}</p>
          <p className="truncate text-xs text-ink-500">
            {overview.kioskLastSeen ? `Seen ${formatDateTime(overview.kioskLastSeen)}` : 'Never connected'}
          </p>
        </div>
      </div>
      {sats.length > 0 && (
        <p className="tabular mt-3 border-t border-ink-100 pt-3 text-xs text-ink-600">
          {up} of {sats.length} {sats.length === 1 ? 'satellite' : 'satellites'} online
        </p>
      )}
      {!online && (
        <p className="mt-3 border-t border-ink-100 pt-3 text-xs text-ink-600">
          Sends wait in the queue until it checks in.
        </p>
      )}
      <p className="mt-3 flex items-center gap-1 border-t border-ink-100 pt-3 text-xs font-semibold text-rose-700">
        Manage kiosks <ChevronRight size={13} aria-hidden="true" className="transition-transform group-hover:translate-x-0.5" />
      </p>
    </Link>
  );
}
