import {
  Box, CalendarClock, CalendarDays, ClipboardList, FileText, Gift, Mail, MapPin, MoreHorizontal,
  Music, Package as PackageIcon, Pencil, Send, Trash2, Users, UserCheck,
} from 'lucide-react';
import Badge from '../components/Badge';
import Menu from '../components/Menu';
import { formatDate, formatDateTime } from '../lib/format';

const TYPE_ICON = { landmark: MapPin, notecard: FileText, object: Box, sound: Music };

// One package as a row: what travels (tile), what it says, where it went and
// when it goes next, how far the last send got, how many it reached — and Send.
export default function PackageCard({ pkg, kioskItems, nextSchedule, onSendAll, onSendList, onSendOne, onSchedule, onLog, onEdit, onDelete }) {
  const s = pkg.stats || {};
  const pending = s.pending || 0;
  const sent = s.sent || 0;
  const skipped = s.skipped || 0;
  const failed = s.failed || 0;
  const total = pending + sent + skipped + failed;
  const done = sent + skipped + failed;
  const sending = pending > 0;
  const pct = total ? Math.round(((sending ? done : sent) / total) * 100) : null;

  const typeOf = new Map((kioskItems || []).map((i) => [i.name, i.type]));
  const pickup = pkg.pickup_lists || [];
  const audiences = s.audiences || [];

  const pill = pkg.is_public
    ? <Badge tone="brand">Get Latest · everyone</Badge>
    : pickup.length
      ? <Badge tone="brand">Pickup: {pickup.map((l) => l.name).join(', ')}</Badge>
      : <Badge tone="neutral">Send only</Badge>;

  return (
    <article className="group rounded-card border border-ink-200 bg-white p-3 shadow-card transition-shadow hover:shadow-lift sm:p-4">
      <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-4 xl:grid-cols-[auto_minmax(0,1fr)_9rem_7.5rem_auto] xl:items-center">
        <ContentsTile items={pkg.items} typeOf={typeOf} />

        {/* what it says, where it went, when it goes next */}
        <div className="min-w-0 self-center">
          <div className="flex flex-wrap items-center gap-1.5">
            {pill}
            {pkg.only_online ? <Badge tone="positive">Only online</Badge> : null}
            {sending && <Badge tone="caution" dot>Sending</Badge>}
          </div>
          <h2 className="mt-1.5 truncate text-lg font-semibold text-ink-900">{pkg.name}</h2>
          {pkg.message
            ? <p className="mt-0.5 line-clamp-2 whitespace-pre-line text-sm text-ink-600">{pkg.message}</p>
            : <p className="mt-0.5 text-sm italic text-ink-400">No message</p>}

          <ul className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-ink-600">
            <li className="flex min-w-0 items-center gap-1.5">
              <Users size={14} aria-hidden="true" className="shrink-0 text-ink-400" />
              <span className="truncate" title={audiences.join(', ')}>
                {audiences.length ? `Sent via ${audiences.join(', ')}` : 'Not sent yet'}
              </span>
            </li>
            <li className="flex min-w-0 items-center gap-1.5">
              {nextSchedule ? (
                <>
                  <CalendarClock size={14} aria-hidden="true" className="shrink-0 text-gold-600" />
                  <span className="truncate font-medium text-gold-700">Next {formatDateTime(nextSchedule.send_at)}</span>
                </>
              ) : (
                <>
                  <CalendarDays size={14} aria-hidden="true" className="shrink-0 text-ink-400" />
                  <span className="truncate">Created {formatDate(pkg.created_at)}</span>
                </>
              )}
            </li>
          </ul>

          {pkg.items.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-1">
              {pkg.items.map((name) => {
                const inKiosk = typeOf.has(name);
                return (
                  <Badge key={name} tone={inKiosk ? 'gold' : 'critical'} className={inKiosk ? '' : 'line-through'}>
                    <span title={inKiosk ? undefined : 'No longer in the kiosk — it will be left out'}>{name}</span>
                  </Badge>
                );
              })}
            </div>
          )}
        </div>

        {/* the figures and actions wrap under the story below xl */}
        <div className="col-span-2 grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-4 border-t border-ink-100 pt-3 xl:contents">
          {/* how far it got */}
          <div title={total ? `${sent} delivered · ${pending} pending · ${skipped} skipped · ${failed} failed` : undefined}>
            <div className="flex items-baseline gap-1.5">
              <span className="tabular text-lg font-semibold text-ink-900">{pct === null ? '—' : `${pct}%`}</span>
              <span className="text-xs text-ink-500">{sending ? `${done}/${total} processed` : total ? 'delivered' : 'not sent'}</span>
            </div>
            <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-rose-100" aria-hidden="true">
              <div className="h-full rounded-full bg-gradient-to-r from-rose-600 to-gold-400 transition-[width] duration-700"
                style={{ width: `${pct || 0}%` }} />
            </div>
            {failed > 0 && <p className="tabular mt-1 text-xs font-medium text-critical">{failed} failed</p>}
          </div>

          {/* reached */}
          <div className="flex items-center gap-2.5" title="Distinct subscribers who received it at least once">
            <span aria-hidden="true" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-control bg-rose-50 text-rose-600">
              <UserCheck size={18} />
            </span>
            <span className="leading-tight">
              <span className="tabular block text-lg font-semibold text-ink-900">{s.reached || 0}</span>
              <span className="block text-xs text-ink-500">Reached</span>
            </span>
          </div>

          {/* actions */}
          <div className="flex items-center gap-2 justify-self-end">
            <Menu label="Send" items={[
              { label: 'Send to all', icon: Send, onSelect: onSendAll },
              { label: 'Send to list…', icon: Users, onSelect: onSendList },
              { label: 'Send to one…', icon: Users, onSelect: onSendOne },
            ]} trigger={({ props, open }) => (
              <button {...props} aria-label={`Send ${pkg.name}`}
                className={`flex h-14 w-16 flex-col items-center justify-center gap-0.5 rounded-panel text-sm font-semibold transition-colors ${open ? 'bg-rose-600 text-white' : 'bg-rose-50 text-rose-700 hover:bg-rose-600 hover:text-white'}`}>
                <Send size={17} aria-hidden="true" />
                Send
              </button>
            )} />
            <Menu label="More" items={[
              { label: 'Schedule…', icon: CalendarClock, onSelect: onSchedule },
              { label: 'Delivery log', icon: ClipboardList, onSelect: onLog },
              { label: 'Edit', icon: Pencil, onSelect: onEdit },
              { label: 'Delete', icon: Trash2, onSelect: onDelete, danger: true },
            ]} trigger={({ props, open }) => (
              <button {...props} aria-label={`More actions for ${pkg.name}`}
                className={`flex h-14 w-9 items-center justify-center rounded-panel transition-colors ${open ? 'bg-ink-100 text-ink-900' : 'text-ink-500 hover:bg-ink-100 hover:text-ink-900'}`}>
                <MoreHorizontal size={18} aria-hidden="true" />
              </button>
            )} />
          </div>
        </div>
      </div>
    </article>
  );
}

// Stands in for the event photo: a soft gradient tile that says what travels
// in the folder — one icon per kind of attachment, or an envelope if none.
function ContentsTile({ items, typeOf }) {
  const counts = {};
  for (const name of items) {
    const t = typeOf.get(name) || 'other';
    counts[t] = (counts[t] || 0) + 1;
  }
  const kinds = Object.entries(counts);
  const Main = items.length === 0 ? Mail : counts.object ? Gift : PackageIcon;
  return (
    <div aria-hidden="true"
      className="relative flex h-20 w-24 shrink-0 flex-col items-center justify-center overflow-hidden rounded-panel bg-gradient-to-br from-rose-100 via-rose-50 to-gold-100 sm:h-24 sm:w-32">
      <span className="absolute -right-4 -top-4 h-14 w-14 rounded-full bg-white/50" />
      <span className="absolute -bottom-6 -left-3 h-16 w-16 rounded-full bg-rose-200/40" />
      <Main size={26} className="relative text-rose-600" strokeWidth={1.6} />
      <span className="relative mt-1.5 flex items-center gap-1.5 text-[0.6875rem] font-semibold text-rose-700/80">
        {items.length === 0 ? 'Message only' : kinds.slice(0, 3).map(([t, n]) => {
          const Icon = TYPE_ICON[t] || Box;
          return <span key={t} className="tabular inline-flex items-center gap-0.5"><Icon size={11} />{n}</span>;
        })}
      </span>
    </div>
  );
}
