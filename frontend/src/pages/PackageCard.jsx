import { CalendarClock, ClipboardList, Pencil, Send, Trash2, Users } from 'lucide-react';
import Badge from '../components/Badge';
import Button from '../components/Button';
import Menu from '../components/Menu';
import { formatDateTime } from '../lib/format';

// One package: what it says, what travels with it, and how its last send went.
export default function PackageCard({ pkg, kioskItems, onSendAll, onSendList, onSendOne, onSchedule, onLog, onEdit, onDelete }) {
  const s = pkg.stats || {};
  const pending = s.pending || 0;
  const sent = s.sent || 0;
  const skipped = s.skipped || 0;
  const failed = s.failed || 0;
  const total = pending + sent + skipped + failed;
  const done = sent + skipped + failed;
  const inventory = new Set((kioskItems || []).map((i) => i.name));
  const pickup = pkg.pickup_lists || [];

  const figures = [
    { label: 'Sent', value: sent },
    { label: 'Reached', value: s.reached || 0, hint: 'Distinct subscribers who received it at least once' },
    { label: 'Pending', value: pending, tone: pending ? 'text-caution' : '' },
    ...(skipped ? [{ label: 'Skipped', value: skipped }] : []),
    { label: 'Failed', value: failed, tone: failed ? 'text-critical' : '' },
  ];

  return (
    <article className="rounded-card border border-ink-200 bg-white p-5 shadow-card transition-shadow hover:shadow-lift">
      <div className="flex flex-col gap-5 lg:flex-row">
        {/* the story */}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-xl font-semibold text-ink-900">{pkg.name}</h2>
            {!pkg.is_public && (pickup.length
              ? <Badge tone="brand">Pickup: {pickup.map((l) => l.name).join(', ')}</Badge>
              : <Badge tone="neutral">Send only</Badge>)}
            {pkg.only_online ? <Badge tone="positive">Only online</Badge> : null}
            {pending > 0 && <Badge tone="caution" dot>Sending</Badge>}
          </div>
          <p className="mt-1 text-sm text-ink-500">Created {formatDateTime(pkg.created_at)}</p>

          {pkg.message && <p className="mt-3 line-clamp-2 whitespace-pre-line text-ink-600">{pkg.message}</p>}

          <div className="mt-3 flex flex-wrap gap-1.5">
            {pkg.items.length === 0 && <Badge tone="neutral">Message only</Badge>}
            {pkg.items.map((name) => (
              <Badge key={name} tone={inventory.has(name) ? 'gold' : 'critical'}
                className={inventory.has(name) ? '' : 'line-through'}>
                {name}
              </Badge>
            ))}
          </div>

          {pending > 0 && total > 0 && (
            <div className="mt-4 max-w-md">
              <div className="h-1.5 overflow-hidden rounded-full bg-rose-100">
                <div className="h-full rounded-full bg-gradient-to-r from-rose-600 to-gold-400 transition-[width] duration-700"
                  style={{ width: `${Math.round((done / total) * 100)}%` }} />
              </div>
              <p className="tabular mt-1.5 text-sm text-ink-500">{done} of {total} processed</p>
            </div>
          )}
        </div>

        {/* the ledger and the actions */}
        <div className="flex shrink-0 flex-col gap-4 border-ink-200 lg:w-72 lg:border-l lg:pl-5">
          <dl className="grid grid-cols-3 gap-x-3 gap-y-2 lg:grid-cols-2">
            {figures.map((f) => (
              <div key={f.label} title={f.hint}>
                <dt className="text-xs font-semibold uppercase tracking-wide text-ink-500">{f.label}</dt>
                <dd className={`tabular text-xl font-light ${f.tone || 'text-ink-900'}`}>{f.value}</dd>
              </div>
            ))}
          </dl>

          {(s.audiences || []).length > 0 && (
            <p className="text-sm text-ink-500">Sent via {s.audiences.join(', ')}</p>
          )}

          <div className="grid grid-cols-2 gap-2">
            <div className="col-span-2">
              <Menu label="Send" icon={Send} items={[
                { label: 'Send to all', icon: Send, onSelect: onSendAll },
                { label: 'Send to list…', icon: Users, onSelect: onSendList },
                { label: 'Send to one…', icon: Users, onSelect: onSendOne },
              ]} />
            </div>
            <Button variant="secondary" size="sm" icon={CalendarClock} onClick={onSchedule}>Schedule</Button>
            <Button variant="secondary" size="sm" icon={ClipboardList} onClick={onLog}>Log</Button>
            <Button variant="secondary" size="sm" icon={Pencil} onClick={onEdit}>Edit</Button>
            <Button variant="ghost" size="sm" icon={Trash2} onClick={onDelete}>Delete</Button>
          </div>
        </div>
      </div>
    </article>
  );
}
