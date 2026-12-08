import { useEffect, useMemo, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { CalendarClock, Gift, Plus, Search, SearchX, X } from 'lucide-react';
import Button from '../components/Button';
import Pagination from '../components/Pagination';
import EmptyState from '../components/EmptyState';
import LoadError from '../components/LoadError';
import { PageSpinner } from '../components/Spinner';
import { useApi } from '../lib/useApi';
import { api, errorMessage } from '../lib/api';
import { formatDateTime, formatSLT } from '../lib/format';
import { useToast } from '../components/Toast';
import { useConfirm } from '../components/ConfirmProvider';
import PackageCard from './PackageCard';
import PackageEditor from './PackageEditor';
import DeliveryLog from './DeliveryLog';
import ScheduleDialog from './ScheduleDialog';
import { SendListDialog, SendOneDialog } from './SendDialogs';

const PAGE_SIZE = 6;

export default function Packages() {
  const { overview, refreshOverview } = useOutletContext();
  const toast = useToast();
  const confirm = useConfirm();
  const pkgs = useApi('/packages');
  const kiosk = useApi('/kiosk-status');
  const lists = useApi('/lists');
  const schedules = useApi('/schedules');

  const [editing, setEditing] = useState(undefined); // undefined = closed, null = new, pkg = edit
  const [logFor, setLogFor] = useState(null);
  const [scheduleFor, setScheduleFor] = useState(null);
  const [listFor, setListFor] = useState(null);
  const [oneFor, setOneFor] = useState(null);
  const [tab, setTab] = useState('all');
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);

  const refreshAll = () => { pkgs.reload(); schedules.reload(); lists.reload(); refreshOverview(); };

  // While anything is sending, keep the progress bars moving.
  const sending = (pkgs.data?.packages || []).some((p) => (p.stats?.pending || 0) > 0);
  const { reload: reloadPkgs } = pkgs;
  useEffect(() => {
    if (!sending) return undefined;
    // The overview feeds the header's in-flight count and the nav badge.
    const id = setInterval(() => { reloadPkgs(); refreshOverview(); }, 6000);
    return () => { clearInterval(id); refreshOverview(); }; // one last refresh when a send finishes
  }, [sending, reloadPkgs, refreshOverview]);

  const sendAll = async (pkg) => {
    const n = overview?.subscribers ?? '?';
    const ok = await confirm({
      title: `Send “${pkg.name}” to everyone?`,
      description: `${n} active subscribers.${overview && !overview.kioskOnline ? ' The kiosk is offline — deliveries will queue and go out when it reconnects.' : ''}`,
      confirmLabel: 'Send to all',
    });
    if (!ok) return;
    try {
      const r = await api.post(`/packages/${pkg.id}/send`, {});
      toast.success(`Queued ${r.queued} deliveries`);
      refreshAll();
    } catch (err) { toast.error(errorMessage(err)); }
  };

  const remove = async (pkg) => {
    const ok = await confirm({
      title: `Delete “${pkg.name}”?`,
      description: 'Its delivery history goes with it. This cannot be undone.',
      confirmLabel: 'Delete package', tone: 'danger',
    });
    if (!ok) return;
    try {
      await api.del(`/packages/${pkg.id}`);
      toast.success('Package deleted');
      refreshAll();
    } catch (err) { toast.error(errorMessage(err)); }
  };

  const cancelSchedule = async (s) => {
    const ok = await confirm({
      title: 'Cancel this scheduled send?',
      description: `“${s.name}” on ${formatDateTime(s.send_at)}.`,
      confirmLabel: 'Cancel send', cancelLabel: 'Keep it', tone: 'danger',
    });
    if (!ok) return;
    try {
      await api.del(`/schedules/${s.id}`);
      toast.success('Scheduled send cancelled');
      schedules.reload();
    } catch (err) { toast.error(errorMessage(err)); }
  };

  const allLists = lists.data?.lists || [];
  const special = lists.data?.special || [];
  const upcoming = (schedules.data?.schedules || [])
    .filter((s) => s.status === 'pending')
    .sort((a, b) => a.send_at.localeCompare(b.send_at));
  const nextFor = useMemo(() => {
    const m = new Map();
    for (const s of upcoming) if (!m.has(s.package_id)) m.set(s.package_id, s);
    return m;
  }, [upcoming]);

  // Views over the same packages — nothing here is stored.
  const all = pkgs.data?.packages || [];
  const total = (p) => ['pending', 'sent', 'skipped', 'failed'].reduce((n, k) => n + (p.stats?.[k] || 0), 0);
  const TABS = [
    { key: 'all', label: 'All', test: () => true },
    { key: 'sending', label: 'Sending', test: (p) => (p.stats?.pending || 0) > 0 },
    { key: 'scheduled', label: 'Scheduled', test: (p) => nextFor.has(p.id) },
    { key: 'unsent', label: 'Never sent', test: (p) => total(p) === 0 },
  ];
  const needle = q.trim().toLowerCase();
  const shown = all
    .filter(TABS.find((t) => t.key === tab).test)
    .filter((p) => !needle || p.name.toLowerCase().includes(needle) || (p.message || '').toLowerCase().includes(needle));
  const pages = Math.max(1, Math.ceil(shown.length / PAGE_SIZE));
  const current = Math.min(page, pages);
  const pageRows = shown.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);

  return (
    <>
      {/* toolbar: views, search, compose */}
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <div role="tablist" aria-label="Show packages" className="flex flex-wrap gap-1 rounded-full bg-white p-1 shadow-card ring-1 ring-ink-200/70">
          {TABS.map((t) => {
            const n = all.filter(t.test).length;
            const active = tab === t.key;
            return (
              <button key={t.key} type="button" role="tab" aria-selected={active}
                onClick={() => { setTab(t.key); setPage(1); }}
                className={`rounded-full px-3.5 py-1.5 text-sm font-semibold transition-colors ${active ? 'bg-rose-600 text-white shadow-card' : 'text-ink-600 hover:bg-rose-50 hover:text-rose-700'}`}>
                {t.label} <span className={`tabular ${active ? 'text-white/80' : 'text-ink-400'}`}>({n})</span>
              </button>
            );
          })}
        </div>
        <div className="relative ml-auto w-full sm:w-64">
          <Search size={16} aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400" />
          <input type="search" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }}
            aria-label="Search packages" placeholder="Search packages…"
            className="h-10 w-full rounded-full border border-ink-200 bg-white pl-10 pr-4 shadow-card focus:border-rose-600 focus:outline-none focus:ring-2 focus:ring-rose-600/20" />
        </div>
        <Button icon={Plus} onClick={() => setEditing(null)} className="rounded-full">New package</Button>
      </div>

      {upcoming.length > 0 && (
        <section className="mb-5 rounded-panel border border-gold-200 bg-gold-50/60">
          <h2 className="flex items-center gap-2 px-4 pt-3 text-xs font-semibold uppercase tracking-wider text-gold-700">
            <CalendarClock size={14} aria-hidden="true" /> Coming up
          </h2>
          <ul className="divide-y divide-gold-200/60">
            {upcoming.map((s) => (
              <li key={s.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-4 py-2.5">
                <span className="font-medium">{s.name}{s.list_name && <span className="font-normal text-ink-500"> → {s.list_name}</span>}</span>
                <span className="tabular text-sm text-ink-600">{formatDateTime(s.send_at)} · {formatSLT(s.send_at)} SLT</span>
                <Button variant="ghost" size="sm" icon={X} className="ml-auto" onClick={() => cancelSchedule(s)}>Cancel</Button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {pkgs.loading && !pkgs.data ? <PageSpinner /> : pkgs.error && !pkgs.data ? (
        <LoadError error={pkgs.error} onRetry={pkgs.reload} />
      ) : all.length === 0 ? (
        <div className="rounded-card border border-ink-200 bg-white shadow-card">
          <EmptyState icon={Gift} title="No packages yet"
            description="Compose a package — a message, a landmark, an invitation — and it goes out from your kiosk."
            action={<Button icon={Plus} onClick={() => setEditing(null)}>New package</Button>} />
        </div>
      ) : shown.length === 0 ? (
        <div className="rounded-card border border-ink-200 bg-white shadow-card">
          <EmptyState icon={SearchX} title="Nothing here"
            description={needle ? `No packages match “${q.trim()}”.` : 'No packages in this view right now.'}
            action={<Button variant="secondary" onClick={() => { setTab('all'); setQ(''); }}>Show all packages</Button>} />
        </div>
      ) : (
        <>
          <div className="space-y-3">
            {pageRows.map((p) => (
              <PackageCard key={p.id} pkg={p} kioskItems={kiosk.data?.inventory} nextSchedule={nextFor.get(p.id)}
                onSendAll={() => sendAll(p)} onSendList={() => setListFor(p)} onSendOne={() => setOneFor(p)}
                onSchedule={() => setScheduleFor(p)} onLog={() => setLogFor(p)}
                onEdit={() => { kiosk.reload(); setEditing(p); }} onDelete={() => remove(p)} />
            ))}
          </div>
          <Pagination page={current} pageSize={PAGE_SIZE} total={shown.length}
            onChange={(n) => { setPage(n); window.scrollTo({ top: 0, behavior: 'smooth' }); }} />
        </>
      )}

      <PackageEditor open={editing !== undefined} pkg={editing || null} kiosk={kiosk.data} lists={allLists}
        onClose={() => setEditing(undefined)} onSaved={() => { setEditing(undefined); refreshAll(); }} />
      <DeliveryLog pkg={logFor} onClose={() => setLogFor(null)} onChanged={refreshAll} />
      <ScheduleDialog pkg={scheduleFor} lists={allLists} special={special}
        onClose={() => setScheduleFor(null)} onScheduled={() => { setScheduleFor(null); schedules.reload(); }} />
      <SendListDialog pkg={listFor} lists={allLists} special={special}
        onClose={() => setListFor(null)} onSent={() => { setListFor(null); refreshAll(); }} />
      <SendOneDialog pkg={oneFor} onClose={() => setOneFor(null)} onSent={() => { setOneFor(null); refreshAll(); }} />
    </>
  );
}
