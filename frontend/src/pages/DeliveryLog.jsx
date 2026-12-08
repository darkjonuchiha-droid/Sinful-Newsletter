import { useState } from 'react';
import { RotateCw, Send } from 'lucide-react';
import Drawer from '../components/Drawer';
import Button from '../components/Button';
import StatusBadge from '../components/StatusBadge';
import Table from '../components/Table';
import LoadError from '../components/LoadError';
import { useApi } from '../lib/useApi';
import { api, errorMessage } from '../lib/api';
import { formatDateTime } from '../lib/format';
import { useToast } from '../components/Toast';
import { useConfirm } from '../components/ConfirmProvider';
import { sendTo } from './sendTo';

// Who received a package, who is still pending, and one-click redelivery —
// to a single person, or to a whole audience it went to before.
export default function DeliveryLog({ pkg, onClose, onChanged }) {
  const toast = useToast();
  const confirm = useConfirm();
  const { data, error, loading, stale, reload } = useApi(pkg ? `/deliveries?package_id=${pkg.id}` : null);
  const [onlineOnly, setOnlineOnly] = useState({});
  const [busy, setBusy] = useState(null);

  const redeliverOne = async (row) => {
    setBusy(row.id);
    try {
      if (await sendTo(pkg.id, row.uuid, confirm)) {
        toast.success('Redelivery queued');
        reload();
        onChanged();
      }
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(null);
    }
  };

  const redeliverAudience = async (a) => {
    const oo = onlineOnly[a.list_id] ?? Boolean(pkg.only_online);
    const ok = await confirm({
      title: `Redeliver to ${a.name}?`,
      description: `${oo ? 'Only members currently online will receive it. ' : ''}Anyone already queued won't be queued twice.`,
      confirmLabel: 'Redeliver',
    });
    if (!ok) return;
    try {
      const body = { only_online: oo };
      if (a.list_id !== 0) body.list_ids = [a.list_id];
      const r = await api.post(`/packages/${pkg.id}/send`, body);
      toast.success(`Queued ${r.queued} deliveries to ${a.name}`);
      reload();
      onChanged();
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  const s = data?.stats || {};
  const columns = [
    {
      key: 'name', header: 'Recipient',
      render: (r) => (r.name ? (
        <>
          <span className="block font-medium text-ink-900">{r.display_name || r.name}</span>
          {r.display_name && r.display_name !== r.name && <span className="block text-sm text-ink-500">{r.name}</span>}
        </>
      ) : <span className="font-mono text-sm" title="No longer a subscriber">{r.uuid}</span>),
    },
    { key: 'status', header: 'Status', render: (r) => <StatusBadge type="delivery" status={r.status} /> },
    { key: 'queued', header: 'Queued', render: (r) => <span className="text-sm text-ink-600">{formatDateTime(r.queued_at)}</span> },
    { key: 'sent', header: 'Delivered', render: (r) => <span className="text-sm text-ink-600">{r.sent_at ? formatDateTime(r.sent_at) : '—'}</span> },
    { key: 'act', header: '', align: 'right', render: (r) => (
      <Button variant="ghost" size="sm" icon={RotateCw} loading={busy === r.id} onClick={() => redeliverOne(r)}>Redeliver</Button>
    ) },
  ];

  return (
    <Drawer open={Boolean(pkg)} onClose={onClose} width="lg" title={pkg?.name || ''}
      meta={data && (
        <span className="tabular">
          {s.sent || 0} delivered · {s.pending || 0} pending · {s.skipped || 0} skipped · {s.failed || 0} failed
        </span>
      )}
      footer={<Button variant="secondary" icon={RotateCw} onClick={reload} loading={stale}>Refresh</Button>}>
      {error && !data ? <LoadError error={error} onRetry={reload} /> : (
        <div className="space-y-6">
          {(data?.audiences || []).length > 0 && (
            <section>
              <h3 className="mb-2 text-sm font-semibold text-ink-600">Audiences</h3>
              <ul className="space-y-1.5">
                {data.audiences.map((a) => {
                  const deleted = a.name === null;
                  const oo = onlineOnly[a.list_id] ?? Boolean(pkg.only_online);
                  return (
                    <li key={a.list_id} className={`flex flex-wrap items-center gap-3 rounded-control border border-ink-200 bg-ink-50 px-3 py-2 ${deleted ? 'opacity-55' : ''}`}>
                      <span className="flex-1 font-medium">{a.name || 'Deleted list'}</span>
                      <label className="choice-focus flex items-center gap-1.5 text-sm text-ink-600">
                        <input type="checkbox" className="accent-rose-600" checked={oo} disabled={deleted}
                          onChange={(e) => setOnlineOnly((m) => ({ ...m, [a.list_id]: e.target.checked }))} />
                        only online
                      </label>
                      <Button variant="secondary" size="sm" icon={Send} disabled={deleted} onClick={() => redeliverAudience(a)}>Redeliver</Button>
                    </li>
                  );
                })}
              </ul>
            </section>
          )}
          <section>
            <h3 className="mb-2 text-sm font-semibold text-ink-600">Recent deliveries</h3>
            <div aria-busy={stale || undefined} className={stale ? 'opacity-60 transition-opacity' : ''}>
              <Table caption="Deliveries" columns={columns} rows={data?.deliveries || []} loading={loading && !data}
                empty={<p className="px-4 py-10 text-center text-ink-500">No deliveries yet for this package.</p>} />
            </div>
          </section>
        </div>
      )}
    </Drawer>
  );
}
