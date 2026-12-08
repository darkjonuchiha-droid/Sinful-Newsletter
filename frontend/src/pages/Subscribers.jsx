import { useEffect, useMemo, useState } from 'react';
import { useOutletContext, useSearchParams } from 'react-router-dom';
import { Ghost, Plus, RefreshCw, Search, Trash2, UserCheck, UserPlus, UserX, Users, X, ListPlus, ListMinus } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import Button from '../components/Button';
import Badge from '../components/Badge';
import StatusBadge from '../components/StatusBadge';
import Table from '../components/Table';
import Pagination from '../components/Pagination';
import EmptyState from '../components/EmptyState';
import LoadError from '../components/LoadError';
import Modal from '../components/Modal';
import Input from '../components/Input';
import Select from '../components/Select';
import { PageSpinner } from '../components/Spinner';
import { useApi } from '../lib/useApi';
import { api, errorMessage } from '../lib/api';
import { useToast } from '../components/Toast';
import { useConfirm } from '../components/ConfirmProvider';
import SubscriberDrawer, { statusOf } from './SubscriberDrawer';

const PAGE_SIZE = 50;

export default function Subscribers() {
  const { overview, refreshOverview } = useOutletContext();
  const toast = useToast();
  const confirm = useConfirm();
  const [params, setParams] = useSearchParams();
  const list = Number(params.get('list')) || 0;
  const q = params.get('q') || '';
  const [page, setPage] = useState(1);
  const [draft, setDraft] = useState(q);
  const [selected, setSelected] = useState(new Set());
  const [openUuid, setOpenUuid] = useState(null);
  const [addInput, setAddInput] = useState('');
  const [adding, setAdding] = useState(false);
  const [newListOpen, setNewListOpen] = useState(false);
  const [bulkList, setBulkList] = useState(null); // 'addlist' | 'removelist'

  // Filters live in the URL, so "show me the shadow-banned" is bookmarkable.
  const update = (changes) => {
    const next = new URLSearchParams(params);
    for (const [k, v] of Object.entries(changes)) { if (v) next.set(k, v); else next.delete(k); }
    setParams(next, { replace: true });
    setPage(1);
    setSelected(new Set());
  };

  // Search as you type, debounced.
  useEffect(() => {
    const id = setTimeout(() => { if (draft.trim() !== q) update({ q: draft.trim() }); }, 260);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draft]);

  const query = new URLSearchParams({ page: String(page), pageSize: String(PAGE_SIZE) });
  if (q) query.set('q', q);
  if (list) query.set('list', String(list));
  const subs = useApi(`/subscribers?${query}`);
  const lists = useApi('/lists');

  const refresh = () => { subs.reload(); lists.reload(); refreshOverview(); };

  const allLists = lists.data?.lists || [];
  const special = lists.data?.special || [];
  const rows = subs.data?.subscribers || [];
  const open = useMemo(() => rows.find((r) => r.uuid === openUuid) || null, [rows, openUuid]);
  const pageUuids = rows.map((r) => r.uuid);
  const allOnPage = pageUuids.length > 0 && pageUuids.every((u) => selected.has(u));

  const pending = (overview?.pendingLookups || []).filter((l) => l.kind === 'name2key');

  const add = async (e) => {
    e.preventDefault();
    const input = addInput.trim();
    if (!input) { toast.error('Type a UUID or a legacy name first'); return; }
    setAdding(true);
    try {
      const r = await api.post('/subscribers', { input });
      toast.success(r.note || 'Added');
      setAddInput('');
      refresh();
    } catch (err) { toast.error(errorMessage(err)); }
    finally { setAdding(false); }
  };

  const refreshNames = async () => {
    const ok = await confirm({
      title: 'Re-fetch every display name?',
      description: 'The kiosk resolves them over the next few minutes. Use this after updating the kiosk script, or when someone changes their display name.',
      confirmLabel: 'Re-fetch',
    });
    if (!ok) return;
    try {
      const r = await api.post('/subscribers/refresh-display', {});
      toast.success(`Re-fetching ${r.queued} display names`);
      refresh();
    } catch (err) { toast.error(errorMessage(err)); }
  };

  const bulk = async (action, listId, label) => {
    try {
      const r = await api.post('/subscribers/bulk', { action, uuids: [...selected], list_id: listId });
      toast.success(`${label}: ${r.affected} ${r.affected === 1 ? 'subscriber' : 'subscribers'}`);
      setSelected(new Set());
      refresh();
    } catch (err) { toast.error(errorMessage(err)); }
  };

  const bulkDelete = async () => {
    const ok = await confirm({
      title: `Remove ${selected.size} ${selected.size === 1 ? 'subscriber' : 'subscribers'}?`,
      description: 'They are deleted from the hub. Deactivate instead if you only want to pause them.',
      confirmLabel: 'Remove', tone: 'danger',
    });
    if (ok) bulk('delete', 0, 'Removed');
  };

  const deleteList = async (l) => {
    const ok = await confirm({
      title: `Delete the list “${l.name}”?`,
      description: 'The subscribers stay — only the grouping is removed.',
      confirmLabel: 'Delete list', tone: 'danger',
    });
    if (!ok) return;
    try {
      await api.del(`/lists/${l.id}`);
      toast.success('List deleted');
      update({ list: '' });
      lists.reload();
    } catch (err) { toast.error(errorMessage(err)); }
  };

  const toggle = (uuid) => setSelected((s) => {
    const n = new Set(s);
    if (n.has(uuid)) n.delete(uuid); else n.add(uuid);
    return n;
  });

  const columns = [
    {
      key: 'sel', className: 'w-10',
      header: <input type="checkbox" aria-label="Select all on this page" className="h-4 w-4 accent-rose-600"
        checked={allOnPage} onChange={(e) => setSelected(e.target.checked ? new Set(pageUuids) : new Set())} />,
      render: (r) => (
        <input type="checkbox" aria-label={`Select ${r.display_name || r.name}`} className="h-4 w-4 accent-rose-600"
          checked={selected.has(r.uuid)} onClick={(e) => e.stopPropagation()} onChange={() => toggle(r.uuid)} />
      ),
    },
    {
      key: 'name', header: 'Subscriber',
      render: (r) => (
        <>
          <span className="block font-medium text-ink-900">
            {r.display_name || <span className="text-ink-400" title="Waiting for the kiosk to resolve it">resolving…</span>}
          </span>
          <span className="block text-sm text-ink-500">{r.name}</span>
        </>
      ),
    },
    { key: 'uuid', header: 'UUID', className: 'hidden md:table-cell', render: (r) => <span className="font-mono text-xs text-ink-500" title={r.uuid}>{r.uuid.slice(0, 8)}…</span> },
    {
      key: 'lists', header: 'Lists', className: 'hidden sm:table-cell',
      render: (r) => (r.lists.length
        ? <div className="flex flex-wrap gap-1">{r.lists.map((l) => <Badge key={l.id} tone="gold">{l.name}</Badge>)}</div>
        : <span className="text-sm text-ink-400">—</span>),
    },
    { key: 'source', header: 'Joined via', className: 'hidden lg:table-cell', render: (r) => <span className="text-sm text-ink-600">{r.source}</span> },
    { key: 'status', header: 'Status', render: (r) => <StatusBadge type="subscriber" status={statusOf(r)} /> },
  ];

  const chip = (active) => [
    'inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm font-semibold transition-colors',
    active ? 'border-rose-600 bg-rose-600 text-white' : 'border-ink-200 bg-white text-ink-700 hover:border-rose-200 hover:bg-rose-50',
  ].join(' ');

  const currentList = allLists.find((l) => l.id === list);

  return (
    <>
      <PageHeader description="Add by UUID or legacy name — names are resolved by your kiosk in-world."
        actions={<Button variant="secondary" icon={RefreshCw} onClick={refreshNames}>Re-fetch display names</Button>} />

      {/* audiences */}
      <div className="mb-5 flex flex-wrap items-center gap-2">
        <button type="button" className={chip(list === 0)} onClick={() => update({ list: '' })}>
          All <span className="tabular opacity-75">{overview ? overview.subscribers + overview.inactive : ''}</span>
        </button>
        {allLists.map((l) => (
          <button key={l.id} type="button" className={chip(list === l.id)} onClick={() => update({ list: String(l.id) })}>
            {l.name} <span className="tabular opacity-75">{l.members}</span>
          </button>
        ))}
        {special.map((s) => (
          <button key={s.id} type="button" className={`${chip(list === s.id)} border-dashed`} onClick={() => update({ list: String(s.id) })}
            title="Automatic — never offered to residents at a kiosk">
            {s.id === -1 ? <Ghost size={14} aria-hidden="true" /> : <UserX size={14} aria-hidden="true" />}
            {s.name} <span className="tabular opacity-75">{s.members}</span>
          </button>
        ))}
        <Button variant="ghost" size="sm" icon={Plus} onClick={() => setNewListOpen(true)}>New list</Button>
        {currentList && <Button variant="ghost" size="sm" icon={Trash2} onClick={() => deleteList(currentList)}>Delete “{currentList.name}”</Button>}
      </div>

      {/* add + search */}
      <div className="mb-4 grid gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,20rem)]">
        <form onSubmit={add} className="flex gap-2">
          <input value={addInput} onChange={(e) => setAddInput(e.target.value)} aria-label="UUID or legacy name to add"
            placeholder='UUID or legacy name, e.g. "Lelouch Resident"'
            className="h-10 min-w-0 flex-1 rounded-full border border-ink-200 bg-white px-4 shadow-card focus:border-rose-600 focus:outline-none focus:ring-2 focus:ring-rose-600/20" />
          <Button type="submit" icon={UserPlus} loading={adding} className="rounded-full">Add</Button>
        </form>
        <div className="relative">
          <Search size={16} aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400" />
          <input type="search" value={draft} onChange={(e) => setDraft(e.target.value)} aria-label="Search subscribers"
            placeholder="Search name or UUID…"
            className="h-10 w-full rounded-full border border-ink-200 bg-white pl-10 pr-4 shadow-card focus:border-rose-600 focus:outline-none focus:ring-2 focus:ring-rose-600/20" />
        </div>
      </div>

      {pending.length > 0 && (
        <div className="mb-4 flex flex-wrap items-center gap-2 text-sm text-ink-500">
          Looking up:
          {pending.map((l) => <Badge key={l.id} tone="gold">{l.query}</Badge>)}
        </div>
      )}

      {/* bulk — floats over the page so selecting never shifts the rows under the cursor */}
      {selected.size > 0 && (
        <div role="toolbar" aria-label="Bulk actions"
          className="fixed inset-x-0 bottom-4 z-30 mx-auto flex w-fit max-w-[calc(100%-2rem)] animate-toast-in flex-wrap items-center gap-2 rounded-panel border border-rose-200 bg-white px-4 py-3 shadow-overlay">
          <span className="tabular mr-2 text-sm font-semibold text-rose-700">{selected.size} selected</span>
          <Button size="sm" icon={ListPlus} onClick={() => setBulkList('addlist')}>Add to list</Button>
          <Button variant="secondary" size="sm" icon={ListMinus} onClick={() => setBulkList('removelist')}>Remove from list</Button>
          <Button variant="secondary" size="sm" icon={UserCheck} onClick={() => bulk('activate', 0, 'Activated')}>Activate</Button>
          <Button variant="secondary" size="sm" icon={UserX} onClick={() => bulk('deactivate', 0, 'Deactivated')}>Deactivate</Button>
          <Button variant="secondary" size="sm" icon={Ghost} onClick={() => bulk('shadowban', 0, 'Shadow-banned')}>Shadow ban</Button>
          <Button variant="secondary" size="sm" onClick={() => bulk('unshadowban', 0, 'Shadow ban lifted for')}>Lift ban</Button>
          <Button variant="ghost" size="sm" icon={Trash2} onClick={bulkDelete}>Remove</Button>
          <Button variant="ghost" size="sm" icon={X} onClick={() => setSelected(new Set())}>Clear</Button>
        </div>
      )}

      {subs.loading && !subs.data ? <PageSpinner /> : subs.error && !subs.data ? (
        <LoadError error={subs.error} onRetry={subs.reload} />
      ) : (
        <>
          <div aria-busy={subs.stale || undefined} className={subs.stale ? 'opacity-60 transition-opacity' : ''}>
            <Table caption="Subscribers" columns={columns} rows={rows} rowKey="uuid" onRowClick={(r) => setOpenUuid(r.uuid)}
              rowClassName={(r) => (statusOf(r) === 'active' ? '' : 'text-ink-500')}
              empty={<EmptyState icon={Users} title={q || list ? 'Nobody matches' : 'No subscribers yet'}
                description={q || list ? 'Try another search or audience.' : 'Add someone above, or let residents subscribe at your kiosk.'} />} />
          </div>
          <Pagination page={subs.data.page} pageSize={subs.data.pageSize} total={subs.data.total} onChange={(p) => { setPage(p); setSelected(new Set()); window.scrollTo({ top: 0, behavior: "smooth" }); }} />
        </>
      )}

      {selected.size > 0 && <div aria-hidden="true" className="h-28" />}
      <SubscriberDrawer sub={open} lists={allLists} onClose={() => setOpenUuid(null)} onChanged={refresh} />
      <NewListModal open={newListOpen} onClose={() => setNewListOpen(false)} onCreated={() => { setNewListOpen(false); lists.reload(); }} />
      <BulkListModal mode={bulkList} count={selected.size} lists={allLists} onClose={() => setBulkList(null)}
        onApply={(listId, name) => {
          const mode = bulkList;
          setBulkList(null);
          bulk(mode, listId, mode === 'addlist' ? `Added to “${name}”` : `Removed from “${name}”`);
        }} />
    </>
  );
}

function NewListModal({ open, onClose, onCreated }) {
  const toast = useToast();
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  useEffect(() => { if (open) { setName(''); setError(null); } }, [open]);

  const create = async (e) => {
    e?.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await api.post('/lists', { name: name.trim() });
      toast.success('List created');
      onCreated();
    } catch (err) { setError(errorMessage(err)); }
    finally { setBusy(false); }
  };

  return (
    <Modal open={open} onClose={onClose} size="sm" dismissible={!busy} title="New list"
      description="List names also appear as buttons on your kiosk's subscribe menu."
      footer={<>
        <Button variant="secondary" onClick={onClose} disabled={busy}>Cancel</Button>
        <Button onClick={create} loading={busy} disabled={!name.trim()}>Create list</Button>
      </>}>
      <form onSubmit={create} className="pb-1">
        <Input label="Name" maxLength={20} hint="Up to 20 characters." value={name} error={error}
          onChange={(e) => setName(e.target.value)} data-autofocus />
      </form>
    </Modal>
  );
}

function BulkListModal({ mode, count, lists, onClose, onApply }) {
  const [listId, setListId] = useState('');
  useEffect(() => { if (mode) setListId(lists[0] ? String(lists[0].id) : ''); }, [mode, lists]);
  const target = lists.find((l) => String(l.id) === listId);
  return (
    <Modal open={Boolean(mode)} onClose={onClose} size="sm"
      title={mode === 'addlist' ? `Add ${count} to a list` : `Remove ${count} from a list`}
      footer={<>
        <Button variant="secondary" onClick={onClose}>Cancel</Button>
        <Button disabled={!target} onClick={() => onApply(target.id, target.name)}>Apply</Button>
      </>}>
      {lists.length === 0
        ? <p className="pb-1 text-ink-500">Create a list first.</p>
        : <Select label="List" value={listId} onChange={(e) => setListId(e.target.value)}
            options={lists.map((l) => ({ value: String(l.id), label: `${l.name} (${l.members})` }))} />}
    </Modal>
  );
}
