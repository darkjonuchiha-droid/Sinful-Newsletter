import { useEffect } from 'react';
import { useOutletContext } from 'react-router-dom';
import { Clock, ExternalLink, MapPin, Package as PackageIcon, Radio, RadioTower, RefreshCw, Trash2, UserPlus } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import Button from '../components/Button';
import Badge from '../components/Badge';
import EmptyState from '../components/EmptyState';
import LoadError from '../components/LoadError';
import { PageSpinner } from '../components/Spinner';
import { useApi } from '../lib/useApi';
import { api, errorMessage } from '../lib/api';
import { formatDateTime, formatDate } from '../lib/format';
import { useToast } from '../components/Toast';
import { useConfirm } from '../components/ConfirmProvider';

// Second Life map link: opens the map page, which hands off to the viewer.
function mapUrl(region, pos) {
  const [x, y, z] = pos ? pos.split('/') : ['128', '128', '25'];
  return `https://maps.secondlife.com/secondlife/${encodeURIComponent(region)}/${x}/${y}/${z}`;
}

export default function Kiosks() {
  const { refreshOverview } = useOutletContext();
  const toast = useToast();
  const confirm = useConfirm();
  const { data, error, loading, stale, reload } = useApi('/kiosks');

  useEffect(() => {
    const id = setInterval(reload, 30000); // statuses age out on their own
    return () => clearInterval(id);
  }, [reload]);

  const sats = data?.satellites || [];
  const offline = sats.filter((s) => !s.online);

  const changed = () => { reload(); refreshOverview(); };

  const forget = async (s) => {
    const ok = await confirm({
      title: `Forget “${s.label}”?`,
      description: s.online
        ? 'It is still checking in, so it will reappear within five minutes. Delete or reset it in-world first.'
        : 'It disappears from the hub. If it still exists in-world it registers again on its next check-in. Its signups stay.',
      confirmLabel: 'Forget', cancelLabel: 'Keep', tone: 'danger',
    });
    if (!ok) return;
    try {
      await api.del(`/kiosks/satellites/${s.key}`);
      toast.success(`Forgot “${s.label}”`);
      changed();
    } catch (err) { toast.error(errorMessage(err)); }
  };

  const forgetOffline = async () => {
    const ok = await confirm({
      title: `Forget ${offline.length} offline ${offline.length === 1 ? 'satellite' : 'satellites'}?`,
      description: `${offline.map((s) => s.label).join(', ')}. Any that still exist in-world register again when they next check in.`,
      confirmLabel: 'Forget offline', cancelLabel: 'Keep', tone: 'danger',
    });
    if (!ok) return;
    try {
      const r = await api.post('/kiosks/forget-offline', {});
      toast.success(`Forgot ${r.forgotten} ${r.forgotten === 1 ? 'satellite' : 'satellites'}`);
      changed();
    } catch (err) { toast.error(errorMessage(err)); }
  };

  return (
    <>
      <PageHeader
        description="Your delivery kiosk and the signup satellites around the grid. A kiosk deleted in-world can't report itself gone — forget it here."
        actions={<>
          <Button variant="secondary" icon={RefreshCw} onClick={reload} loading={stale}>Refresh</Button>
          {offline.length > 0 && <Button variant="danger" icon={Trash2} onClick={forgetOffline}>Forget offline ({offline.length})</Button>}
        </>} />

      {loading && !data ? <PageSpinner /> : error && !data ? <LoadError error={error} onRetry={reload} /> : (
        <>
          <PrimaryCard k={data.primary} />

          <div className="mb-3 mt-7 flex items-baseline justify-between gap-3">
            <h2 className="text-lg font-semibold">Satellites</h2>
            <p className="tabular text-sm text-ink-500">
              {sats.length ? `${sats.length - offline.length} of ${sats.length} online` : 'none registered'}
            </p>
          </div>

          {sats.length === 0 ? (
            <div className="rounded-card border border-ink-200 bg-white shadow-card">
              <EmptyState icon={RadioTower} title="No satellites yet"
                description="Rez a board with the satellite script anywhere on the grid; it shows up here on its first check-in." />
            </div>
          ) : (
            <ul className="space-y-3">
              {sats.map((s) => <SatelliteRow key={s.key} s={s} onForget={() => forget(s)} />)}
            </ul>
          )}
        </>
      )}
    </>
  );
}

function PrimaryCard({ k }) {
  return (
    <section className="relative overflow-hidden rounded-card border border-ink-200 bg-white p-5 shadow-card">
      <span aria-hidden="true" className="absolute -bottom-24 -left-16 hidden sm:block h-48 w-48 rounded-full bg-rose-50/70" />
      <div className="relative flex flex-wrap items-start gap-5">
        <StatusIcon online={k.online} big icon={Radio} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-xl font-semibold">Primary kiosk</h2>
            <Badge tone={k.online ? 'positive' : 'critical'} dot>{k.online ? 'Online' : 'Offline'}</Badge>
          </div>
          <p className="mt-0.5 text-sm text-ink-500">Delivers every package and resolves names. Only one can be primary.</p>
          <Location region={k.region} pos={k.pos} parcel={k.parcel} script="kiosk v2.1" className="mt-3" />
        </div>
        <dl className="grid grid-cols-2 gap-x-8 gap-y-1 text-sm">
          <dt className="text-ink-500">Last check-in</dt>
          <dd className="tabular font-medium text-ink-900">{k.lastSeen ? formatDateTime(k.lastSeen) : 'never'}</dd>
          <dt className="text-ink-500">Items inside</dt>
          <dd className="tabular flex items-center gap-1 font-medium text-ink-900"><PackageIcon size={13} aria-hidden="true" className="text-ink-400" />{k.items}</dd>
        </dl>
      </div>
    </section>
  );
}

function SatelliteRow({ s, onForget }) {
  return (
    <li className={`rounded-card border bg-white p-4 shadow-card ${s.online ? 'border-ink-200' : 'border-dashed border-ink-300 bg-white/70'}`}>
      <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-4 gap-y-3 md:grid-cols-[auto_minmax(0,1fr)_auto_auto]">
        <StatusIcon online={s.online} icon={RadioTower} />
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-1.5">
            <h3 className={`truncate text-base font-semibold ${s.online ? 'text-ink-900' : 'text-ink-600'}`}>{s.label}</h3>
            <Badge tone={s.online ? 'positive' : 'neutral'} dot>{s.online ? 'Online' : 'Offline'}</Badge>
            {s.list && <Badge tone="gold">Joins “{s.list}”</Badge>}
          </div>
          <Location region={s.region} pos={s.pos} parcel={s.parcel} script="satellite v1.1" className="mt-1.5" />
        </div>

        <div className="col-span-2 flex flex-wrap items-center gap-x-6 gap-y-1 border-t border-ink-100 pt-3 text-sm md:col-span-1 md:border-0 md:pt-0">
          <span className="flex items-center gap-1.5" title="Subscribers who joined at this satellite">
            <UserPlus size={14} aria-hidden="true" className="text-rose-600" />
            <span className="tabular font-semibold text-ink-900">{s.signups}</span>
            <span className="text-ink-500">signups</span>
          </span>
          <span className="flex items-center gap-1.5 text-ink-600" title={s.firstSeen ? `First seen ${formatDate(s.firstSeen)}` : undefined}>
            <Clock size={14} aria-hidden="true" className="text-ink-400" />
            <span className="tabular">{s.online ? 'Seen' : 'Last seen'} {formatDateTime(s.lastSeen)}</span>
          </span>
        </div>

        <div className="col-span-2 justify-self-end md:col-span-1">
          <Button variant={s.online ? 'ghost' : 'secondary'} size="sm" icon={Trash2} onClick={onForget}>Forget</Button>
        </div>
      </div>
    </li>
  );
}

function StatusIcon({ online, icon: Icon, big = false }) {
  const size = big ? 'h-14 w-14' : 'h-11 w-11';
  return (
    <span aria-hidden="true"
      className={`relative flex ${size} shrink-0 items-center justify-center rounded-full ${online ? 'bg-positive-soft text-positive' : 'bg-ink-100 text-ink-400'}`}>
      <Icon size={big ? 24 : 19} />
      {online && <span className="absolute inset-0 animate-ping rounded-full bg-positive/15 [animation-duration:2.6s]" />}
    </span>
  );
}

// Region, parcel and coordinates, with a map link. Older scripts report only
// the region (or nothing), so say what an update would add.
function Location({ region, pos, parcel, script, className = '' }) {
  if (!region) {
    return (
      <p className={`flex items-center gap-1.5 text-sm text-ink-500 ${className}`}>
        <MapPin size={14} aria-hidden="true" className="text-ink-400" />
        Location unknown — re-paste the {script} script to report it.
      </p>
    );
  }
  return (
    <div className={`flex flex-wrap items-center gap-x-3 gap-y-1 text-sm ${className}`}>
      <span className="flex min-w-0 flex-wrap items-center gap-x-1.5 text-ink-700">
        <MapPin size={14} aria-hidden="true" className="shrink-0 text-rose-600" />
        {parcel && <span className="break-words font-medium text-ink-900">{parcel}</span>}
        {parcel && <span aria-hidden="true" className="text-ink-300">·</span>}
        <span className="break-words">{region}</span>
        {pos && <span className="tabular font-mono text-xs text-ink-500">({pos.replaceAll('/', ', ')})</span>}
      </span>
      <a href={mapUrl(region, pos)} target="_blank" rel="noreferrer"
        className="inline-flex items-center gap-1 font-semibold text-rose-700 hover:underline">
        Map <ExternalLink size={12} aria-hidden="true" />
      </a>
      {!pos && <span className="text-xs text-ink-500">Exact spot appears after the {script} script.</span>}
    </div>
  );
}
