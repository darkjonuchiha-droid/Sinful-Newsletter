import { useEffect, useRef, useState } from 'react';
import { Search } from 'lucide-react';
import Modal from '../components/Modal';
import Button from '../components/Button';
import Badge from '../components/Badge';
import { CheckCard } from './PackageEditor';
import { api, errorMessage } from '../lib/api';
import { UUID_RE } from '../lib/format';
import { useToast } from '../components/Toast';
import { useConfirm } from '../components/ConfirmProvider';
import { sendTo } from './sendTo';

// Send a package to one or more lists. Members of several picked lists get it
// once; the 👻/💤 system audiences are targetable on purpose.
export function SendListDialog({ pkg, lists, special, onClose, onSent }) {
  const toast = useToast();
  const [picked, setPicked] = useState([]);
  const [busy, setBusy] = useState(false);
  useEffect(() => { if (pkg) setPicked([]); }, [pkg]);

  const targets = [...lists, ...special.map((s) => ({ id: s.id, name: `${s.icon} ${s.name}`, members: s.members }))];

  const send = async () => {
    setBusy(true);
    try {
      const r = await api.post(`/packages/${pkg.id}/send`, { list_ids: picked });
      const names = targets.filter((t) => picked.includes(t.id)).map((t) => t.name).join(', ');
      toast.success(`Queued ${r.queued} deliveries to ${names}`);
      onSent();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal open={Boolean(pkg)} onClose={onClose} dismissible={!busy}
      title={`Send “${pkg?.name || ''}” to lists`}
      description="Members of more than one picked list receive it once."
      footer={<>
        <Button variant="secondary" onClick={onClose} disabled={busy}>Cancel</Button>
        <Button onClick={send} loading={busy} disabled={!picked.length}>Send</Button>
      </>}>
      <div className="max-h-80 space-y-1.5 overflow-y-auto pb-1">
        {targets.length === 0 && <p className="text-ink-500">No lists yet — create one on the Subscribers page.</p>}
        {targets.map((t) => (
          <CheckCard key={t.id} checked={picked.includes(t.id)} label={t.name}
            note={`${t.members} ${t.members === 1 ? 'member' : 'members'}`}
            onChange={(v) => setPicked((p) => (v ? [...p, t.id] : p.filter((x) => x !== t.id)))} />
        ))}
      </div>
    </Modal>
  );
}

// Send a package to one person: type to search subscribers, or paste any UUID.
export function SendOneDialog({ pkg, onClose, onSent }) {
  const toast = useToast();
  const confirm = useConfirm();
  const [q, setQ] = useState('');
  const [results, setResults] = useState([]);
  const seq = useRef(0);

  useEffect(() => { if (pkg) { setQ(''); setResults([]); } }, [pkg]);

  useEffect(() => {
    const term = q.trim();
    if (!term) { setResults([]); return undefined; }
    const mine = ++seq.current;
    const id = setTimeout(async () => {
      try {
        const data = await api.get(`/subscribers?q=${encodeURIComponent(term)}&pageSize=8`);
        if (mine === seq.current) setResults(data.subscribers.slice(0, 8));
      } catch { /* a slow or failed search just shows nothing */ }
    }, 220);
    return () => clearTimeout(id);
  }, [q]);

  const pick = async (input) => {
    try {
      if (await sendTo(pkg.id, input, confirm)) {
        toast.success('Delivery queued');
        onSent();
      }
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  const term = q.trim();
  const rawUuid = UUID_RE.test(term) && !results.some((s) => s.uuid === term.toLowerCase());

  return (
    <Modal open={Boolean(pkg)} onClose={onClose} title={`Send “${pkg?.name || ''}” to one person`}
      footer={<Button variant="secondary" onClick={onClose}>Cancel</Button>}>
      <div className="relative">
        <Search size={16} aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
        <input value={q} onChange={(e) => setQ(e.target.value)} data-autofocus aria-label="Search subscribers"
          placeholder="Type a name — or paste any UUID…"
          className="h-11 w-full rounded-control border border-ink-300 pl-9 pr-3 focus:border-rose-600 focus:outline-none focus:ring-2 focus:ring-rose-600/20" />
      </div>
      {term && (
        <ul className="mt-3 max-h-72 space-y-1.5 overflow-y-auto pb-1">
          {results.map((s) => (
            <li key={s.uuid}>
              <button type="button" onClick={() => pick(s.uuid)}
                className="flex w-full items-center gap-3 rounded-control border border-ink-200 px-3 py-2 text-left hover:border-rose-200 hover:bg-rose-50">
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium">{s.display_name || s.name}</span>
                  {s.display_name && s.display_name !== s.name && <span className="block truncate text-sm text-ink-500">{s.name}</span>}
                </span>
                {s.shadowbanned ? <Badge tone="critical">Shadow-banned</Badge> : null}
                {!s.active ? <Badge tone="neutral">Inactive</Badge> : null}
              </button>
            </li>
          ))}
          {rawUuid && (
            <li>
              <button type="button" onClick={() => pick(term.toLowerCase())}
                className="flex w-full items-center justify-between gap-3 rounded-control border border-dashed border-ink-300 px-3 py-2 text-left hover:border-rose-200 hover:bg-rose-50">
                <span className="font-medium">Send to this UUID <span className="font-normal text-ink-500">(not a subscriber)</span></span>
                <span className="font-mono text-xs text-ink-500">{term.slice(0, 8)}…</span>
              </button>
            </li>
          )}
          {!results.length && !rawUuid && (
            <li className="py-4 text-center text-sm text-ink-500">No subscriber matches “{term}”. Paste a full UUID to send to anyone.</li>
          )}
        </ul>
      )}
    </Modal>
  );
}
