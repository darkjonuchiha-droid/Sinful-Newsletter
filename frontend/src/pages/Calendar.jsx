import { useMemo, useState } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight, Clock } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import Button from '../components/Button';
import EmptyState from '../components/EmptyState';
import LoadError from '../components/LoadError';
import { PageSpinner } from '../components/Spinner';
import { useApi } from '../lib/useApi';
import { api, errorMessage } from '../lib/api';
import { formatDateTime, formatSLT, formatTime } from '../lib/format';
import { useToast } from '../components/Toast';
import { useConfirm } from '../components/ConfirmProvider';

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

function startOfMonth(d) { return new Date(d.getFullYear(), d.getMonth(), 1); }

export default function Calendar() {
  const toast = useToast();
  const confirm = useConfirm();
  const [month, setMonth] = useState(() => startOfMonth(new Date()));
  const { data, error, loading, reload } = useApi('/schedules');

  const y = month.getFullYear();
  const m = month.getMonth();
  const today = new Date();
  const isThisMonth = today.getFullYear() === y && today.getMonth() === m;

  // Bucket non-cancelled schedules by local calendar day of the shown month.
  const byDay = useMemo(() => {
    const out = {};
    for (const s of data?.schedules || []) {
      if (s.status === 'cancelled') continue;
      const t = new Date(s.send_at);
      if (t.getFullYear() === y && t.getMonth() === m) (out[t.getDate()] ||= []).push(s);
    }
    for (const list of Object.values(out)) list.sort((a, b) => a.send_at.localeCompare(b.send_at));
    return out;
  }, [data, y, m]);

  const firstOffset = (new Date(y, m, 1).getDay() + 6) % 7; // Monday-start
  const daysInMonth = new Date(y, m + 1, 0).getDate();
  const trailing = (7 - ((firstOffset + daysInMonth) % 7)) % 7;
  const busyDays = Object.keys(byDay).map(Number).sort((a, b) => a - b);
  const pendingCount = busyDays.reduce((n, d) => n + byDay[d].filter((s) => s.status === 'pending').length, 0);

  const cancel = async (s) => {
    const ok = await confirm({
      title: 'Cancel this scheduled send?',
      description: `“${s.name}”${s.list_name ? ` to ${s.list_name}` : ''} on ${formatDateTime(s.send_at)} (${formatSLT(s.send_at)} SLT).`,
      confirmLabel: 'Cancel send', cancelLabel: 'Keep it', tone: 'danger',
    });
    if (!ok) return;
    try {
      await api.del(`/schedules/${s.id}`);
      toast.success('Scheduled send cancelled');
      reload();
    } catch (err) { toast.error(errorMessage(err)); }
  };

  const shift = (n) => setMonth(new Date(y, m + n, 1));

  return (
    <>
      <PageHeader title="Calendar"
        description="Scheduled sends fire on the kiosk's next heartbeat. Tap a scheduled one to cancel it."
        actions={
          <div className="flex items-center gap-1.5">
            <Button variant="secondary" size="sm" icon={ChevronLeft} onClick={() => shift(-1)} aria-label="Previous month" />
            <Button variant="secondary" size="sm" onClick={() => setMonth(startOfMonth(new Date()))} disabled={isThisMonth}>Today</Button>
            <Button variant="secondary" size="sm" icon={ChevronRight} onClick={() => shift(1)} aria-label="Next month" />
          </div>
        } />

      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="font-display text-2xl font-semibold text-ink-900">
          {month.toLocaleString([], { month: 'long', year: 'numeric' })}
        </h2>
        <div className="flex items-center gap-4 text-sm text-ink-500">
          <Legend className="border-gold-400 bg-gold-50" label="Scheduled" />
          <Legend className="border-positive-line bg-positive-soft" label="Sent" />
          {pendingCount > 0 && <span className="tabular">{pendingCount} still to go</span>}
        </div>
      </div>

      {loading && !data ? <PageSpinner /> : error && !data ? <LoadError error={error} onRetry={reload} /> : (
        <>
          {/* month grid — tablet and up */}
          <div className="hidden overflow-hidden rounded-card border border-ink-200 bg-white shadow-card md:block">
            <div className="grid grid-cols-7 border-b border-ink-200 bg-canvas">
              {WEEKDAYS.map((w) => (
                <div key={w} className="px-3 py-2 text-xs font-semibold uppercase tracking-wider text-ink-500">{w}</div>
              ))}
            </div>
            <div className="grid grid-cols-7">
              {Array.from({ length: firstOffset }, (_, i) => <div key={`b${i}`} className="min-h-28 border-b border-r border-ink-100 bg-canvas/60" />)}
              {Array.from({ length: daysInMonth }, (_, i) => {
                const d = i + 1;
                const isToday = isThisMonth && today.getDate() === d;
                return (
                  <div key={d} className={`min-h-28 border-b border-r border-ink-100 p-2 ${isToday ? 'bg-rose-50/60' : ''}`}>
                    <span className={`tabular inline-flex h-7 w-7 items-center justify-center rounded-full text-sm ${isToday ? 'bg-rose-600 font-semibold text-white' : 'text-ink-600'}`}>
                      {d}
                    </span>
                    <div className="mt-1 space-y-1">
                      {(byDay[d] || []).map((s) => <Chip key={s.id} s={s} onCancel={cancel} />)}
                    </div>
                  </div>
                );
              })}
              {Array.from({ length: trailing }, (_, i) => <div key={`t${i}`} className="min-h-28 border-b border-r border-ink-100 bg-canvas/60" />)}
            </div>
          </div>

          {/* agenda — phones */}
          <div className="md:hidden">
            {busyDays.length === 0 ? (
              <EmptyState icon={CalendarDays} title="Nothing this month"
                description="Schedule a package from its card on the Packages page." />
            ) : (
              <ol className="space-y-3">
                {busyDays.map((d) => (
                  <li key={d} className="rounded-panel border border-ink-200 bg-white p-3 shadow-card">
                    <p className="mb-2 text-sm font-semibold text-ink-700">
                      {new Date(y, m, d).toLocaleDateString([], { weekday: 'long', day: 'numeric', month: 'short' })}
                    </p>
                    <div className="space-y-1.5">
                      {byDay[d].map((s) => <Chip key={s.id} s={s} onCancel={cancel} roomy />)}
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </div>

          {busyDays.length === 0 && (
            <p className="mt-4 hidden text-center text-sm text-ink-500 md:block">
              Nothing scheduled this month — schedule a package from its card on the Packages page.
            </p>
          )}
        </>
      )}
    </>
  );
}

function Legend({ className, label }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span aria-hidden="true" className={`h-3 w-3 rounded-sm border ${className}`} />
      {label}
    </span>
  );
}

function Chip({ s, onCancel, roomy = false }) {
  const pending = s.status === 'pending';
  const time = formatTime(s.send_at);
  const tone = pending
    ? 'border-gold-400 bg-gold-50 text-gold-700 hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700'
    : 'border-positive-line bg-positive-soft text-positive';
  const title = pending
    ? `Scheduled: ${formatDateTime(s.send_at)} (${formatSLT(s.send_at)} SLT) — tap to cancel`
    : `Sent ${formatDateTime(s.fired_at || s.send_at)}`;

  // Grid cells are narrow: time on one line, package and audience below it.
  // The phone agenda has room for one line plus the SLT time.
  const body = roomy ? (
    <>
      {pending && <Clock size={14} aria-hidden="true" className="shrink-0" />}
      <span className="tabular shrink-0 font-semibold">{time}</span>
      <span className="min-w-0 flex-1 truncate">{s.name}{s.list_name && <span className="opacity-75"> → {s.list_name}</span>}</span>
      <span className="shrink-0 text-xs text-ink-500">{formatSLT(s.send_at)} SLT</span>
    </>
  ) : (
    <span className="block min-w-0">
      <span className="tabular flex items-center gap-1 font-semibold">
        {pending && <Clock size={11} aria-hidden="true" />}{time}
      </span>
      <span className="block truncate font-medium">{s.name}</span>
      {s.list_name && <span className="block truncate opacity-75">→ {s.list_name}</span>}
    </span>
  );
  const cls = `w-full rounded-md border text-left ${roomy ? 'flex items-center gap-2 px-2.5 py-2 text-sm' : 'block px-1.5 py-1 text-xs leading-4'} ${tone}`;

  if (!pending) return <div className={cls} title={title}>{body}</div>;
  return (
    <button type="button" onClick={() => onCancel(s)} title={title} className={`${cls} transition-colors`}>
      {body}
    </button>
  );
}
