import { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { CalendarClock, Gift, Plus, RefreshCw, Users, X, Layers } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import Button from '../components/Button';
import StatTile from '../components/StatTile';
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

  const refreshAll = () => { pkgs.reload(); schedules.reload(); lists.reload(); refreshOverview(); };

  // While anything is sending, keep the progress bars moving.
  const sending = (pkgs.data?.packages || []).some((p) => (p.stats?.pending || 0) > 0);
  const { reload: reloadPkgs } = pkgs;
  useEffect(() => {
    if (!sending) return undefined;
    // The overview feeds the stat tiles and the nav's in-flight badge.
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
  const inFlight = (overview?.sending || []).reduce((n, s) => n + (s.pending || 0), 0);
  const failed = (overview?.sending || []).reduce((n, s) => n + (s.failed || 0), 0);
  const upcoming = (schedules.data?.schedules || [])
    .filter((s) => s.status === 'pending')
    .sort((a, b) => a.send_at.localeCompare(b.send_at));

  return (
    <>
      <PageHeader title="Packages"
        description="A message plus the items that travel with it — landmarks, notecards, objects — delivered as a folder."
        actions={<Button icon={Plus} onClick={() => setEditing(null)}>New package</Button>} />

      {overview && (
        <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
          <StatTile icon={Users} tone="rose" label="Subscribers" value={overview.subscribers}
            note={overview.inactive ? `${overview.inactive} inactive` : 'all active'} />
          <StatTile icon={Layers} tone="gold" label="Lists" value={allLists.length}
            note={allLists.length ? 'audience segments' : 'none yet'} />
          <StatTile icon={Gift} tone="positive" label="Packages" value={overview.packages}
            note={overview.packages ? 'composed' : 'none yet'} />
          <StatTile icon={RefreshCw} tone={inFlight ? 'caution' : 'info'} label="In flight" value={inFlight}
            note={failed ? `${failed} failed` : inFlight ? 'being delivered' : 'nothing queued'} />
        </div>
      )}

      {upcoming.length > 0 && (
        <section className="mb-6 rounded-panel border border-ink-200 bg-white shadow-card">
          <h2 className="flex items-center gap-2 border-b border-ink-200 px-4 py-3 text-sm font-semibold text-ink-600">
            <CalendarClock size={16} aria-hidden="true" className="text-gold-600" /> Scheduled
          </h2>
          <ul className="divide-y divide-ink-100">
            {upcoming.map((s) => (
              <li key={s.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-4 py-3">
                <span className="font-medium">{s.name}{s.list_name && <span className="font-normal text-ink-500"> → {s.list_name}</span>}</span>
                <span className="tabular text-sm text-ink-500">{formatDateTime(s.send_at)} · {formatSLT(s.send_at)} SLT</span>
                <Button variant="ghost" size="sm" icon={X} className="ml-auto" onClick={() => cancelSchedule(s)}>Cancel</Button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {pkgs.loading && !pkgs.data ? <PageSpinner /> : pkgs.error && !pkgs.data ? (
        <LoadError error={pkgs.error} onRetry={pkgs.reload} />
      ) : pkgs.data.packages.length === 0 ? (
        <div className="rounded-card border border-ink-200 bg-white shadow-card">
          <EmptyState icon={Gift} title="No packages yet"
            description="Compose a package — a message, a landmark, an invitation — and it goes out from your kiosk."
            action={<Button icon={Plus} onClick={() => setEditing(null)}>New package</Button>} />
        </div>
      ) : (
        <div className="space-y-4">
          {pkgs.data.packages.map((p) => (
            <PackageCard key={p.id} pkg={p} kioskItems={kiosk.data?.inventory}
              onSendAll={() => sendAll(p)} onSendList={() => setListFor(p)} onSendOne={() => setOneFor(p)}
              onSchedule={() => setScheduleFor(p)} onLog={() => setLogFor(p)}
              onEdit={() => { kiosk.reload(); setEditing(p); }} onDelete={() => remove(p)} />
          ))}
        </div>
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
