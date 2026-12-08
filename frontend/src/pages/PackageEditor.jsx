import { useEffect, useMemo, useState } from 'react';
import { ChevronDown, ChevronLeft, FileText, MapPin, Package, Search, Sparkles, X } from 'lucide-react';
import Modal from '../components/Modal';
import Button from '../components/Button';
import Input from '../components/Input';
import Notice from '../components/Notice';
import { api, errorMessage } from '../lib/api';
import { useToast } from '../components/Toast';

const CATS = [
  { key: 'landmark', label: 'Landmarks', icon: MapPin },
  { key: 'notecard', label: 'Notecards', icon: FileText },
  { key: 'object', label: 'Objects', icon: Package },
  { key: 'other', label: 'Other', icon: Sparkles },
];
const ICON_OF = { landmark: MapPin, notecard: FileText, object: Package };
const catOf = (type) => (['landmark', 'notecard', 'object'].includes(type) ? type : 'other');

// Create or edit a package: the message, who may collect it with Get Latest,
// delivery rules, and the items that travel in the folder.
export default function PackageEditor({ open, pkg, kiosk, lists, onClose, onSaved }) {
  const toast = useToast();
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');
  const [items, setItems] = useState([]);
  const [everyone, setEveryone] = useState(true);
  const [pickup, setPickup] = useState([]);
  const [onlyOnline, setOnlyOnline] = useState(false);
  const [pickupOpen, setPickupOpen] = useState(false);
  const [cat, setCat] = useState(null);
  const [q, setQ] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!open) return;
    setName(pkg?.name || '');
    setMessage(pkg?.message || '');
    setItems(pkg?.items || []);
    setEveryone(pkg ? Boolean(pkg.is_public) : true);
    setPickup((pkg?.pickup_lists || []).map((l) => l.id));
    setOnlyOnline(Boolean(pkg?.only_online));
    setPickupOpen(false);
    setCat(null);
    setQ('');
    setError(null);
  }, [open, pkg]);

  const inventory = kiosk?.inventory || [];
  const available = useMemo(() => inventory.filter((i) => !items.includes(i.name)), [inventory, items]);
  const inCat = cat ? available.filter((i) => catOf(i.type) === cat && (!q || i.name.toLowerCase().includes(q.toLowerCase()))) : [];

  const summary = everyone
    ? 'Everyone'
    : pickup.length === 0
      ? 'Send only — nobody can collect it'
      : lists.filter((l) => pickup.includes(l.id)).map((l) => l.name).join(', ');

  const save = async () => {
    if (!name.trim()) { setError('Give the package a name.'); return; }
    setSaving(true);
    setError(null);
    const body = {
      name: name.trim(), message: message.trim(), items,
      only_online: onlyOnline, is_public: everyone, pickup_lists: everyone ? [] : pickup,
    };
    try {
      if (pkg) await api.put(`/packages/${pkg.id}`, body);
      else await api.post('/packages', body);
      toast.success(pkg ? 'Package saved' : 'Package created');
      onSaved();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} size="lg" dismissible={!saving}
      title={pkg ? 'Edit package' : 'New package'}
      description="The message, who can collect it, and what travels in the folder."
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={saving}>Cancel</Button>
          <Button onClick={save} loading={saving}>{pkg ? 'Save package' : 'Create package'}</Button>
        </>
      }>
      <div className="space-y-7 pb-2">
        <section className="space-y-4">
          <SectionTitle>The message</SectionTitle>
          <Input label="Name" hint="Becomes the folder name subscribers receive." maxLength={60}
            value={name} onChange={(e) => setName(e.target.value)} placeholder="Midnight Masquerade — Invitation" data-autofocus />
          <div>
            <Input label="Message" multiline rows={5} maxLength={800} value={message}
              onChange={(e) => setMessage(e.target.value)} placeholder="Sent as an instant message with the folder…" />
            <p className="tabular mt-1 text-right text-sm text-ink-500">{message.length} / 800</p>
          </div>
        </section>

        <section className="space-y-4">
          <SectionTitle>Delivery rules</SectionTitle>

          <div>
            <p className="mb-1.5 text-sm font-semibold text-ink-800">Get Latest pickup</p>
            <button type="button" onClick={() => setPickupOpen((v) => !v)} aria-expanded={pickupOpen}
              className={`flex w-full items-center justify-between gap-3 rounded-control border px-3 py-2.5 text-left transition-colors ${pickupOpen ? 'border-rose-200 bg-rose-50' : 'border-ink-300 bg-white hover:border-ink-400'}`}>
              <span className="truncate">{summary}</span>
              <ChevronDown size={16} aria-hidden="true" className={`shrink-0 text-ink-500 transition-transform ${pickupOpen ? 'rotate-180' : ''}`} />
            </button>
            {pickupOpen && (
              <div className="mt-2 max-h-64 space-y-1.5 overflow-y-auto">
                <CheckCard checked={everyone} onChange={(v) => setEveryone(v)} label="Everyone" note="any resident who touches a kiosk" />
                {lists.map((l) => (
                  <CheckCard key={l.id} disabled={everyone} checked={!everyone && pickup.includes(l.id)}
                    onChange={(v) => setPickup((p) => (v ? [...p, l.id] : p.filter((x) => x !== l.id)))}
                    label={l.name} note={`${l.members} ${l.members === 1 ? 'member' : 'members'}`} />
                ))}
                {lists.length === 0 && <p className="text-sm text-ink-500">No lists yet — create them on the Subscribers page.</p>}
              </div>
            )}
            <p className="mt-1.5 text-sm text-ink-500">
              {everyone ? 'Anyone can collect this at a kiosk or satellite.'
                : pickup.length ? 'Only these lists can collect it; everyone else is served the newest package they can have.'
                  : 'Nobody can collect it at a kiosk. You can still send it to anyone.'}
            </p>
          </div>

          <div>
            <p className="mb-1.5 text-sm font-semibold text-ink-800">Delivery</p>
            <CheckCard checked={onlyOnline} onChange={setOnlyOnline} label="Only online" note="skips subscribers who are offline" />
            <p className="mt-1.5 text-sm text-ink-500">Offline subscribers are skipped rather than queued — no spam. They can still use Get Latest, or you can redeliver from the log.</p>
          </div>
        </section>

        <section className="space-y-3">
          <SectionTitle>Attachments</SectionTitle>
          {!kiosk?.online && (
            <Notice tone="caution">The kiosk is offline — this item list is from its last report and may be out of date.</Notice>
          )}
          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-panel border border-ink-200 bg-ink-50 p-3">
              <p className="mb-2 text-sm font-semibold text-ink-600">In this package <span className="tabular text-ink-500">({items.length})</span></p>
              {items.length === 0 && <p className="text-sm text-ink-500">Nothing yet — a message-only package.</p>}
              <ul className="space-y-1.5">
                {items.map((n) => {
                  const it = inventory.find((i) => i.name === n);
                  const Icon = it ? (ICON_OF[it.type] || Sparkles) : X;
                  return (
                    <li key={n} className={`flex items-center gap-2 rounded-control border bg-white px-2.5 py-1.5 text-sm ${it ? 'border-ink-200' : 'border-critical-line bg-critical-soft'}`}>
                      <Icon size={15} aria-hidden="true" className={it ? 'text-ink-500' : 'text-critical'} />
                      <span className="min-w-0 flex-1 truncate">{n}</span>
                      {!it && <span className="text-xs font-semibold text-critical">not in kiosk</span>}
                      <button type="button" onClick={() => setItems((x) => x.filter((y) => y !== n))} aria-label={`Remove ${n}`}
                        className="flex h-6 w-6 items-center justify-center rounded text-ink-400 hover:bg-critical-soft hover:text-critical">
                        <X size={14} aria-hidden="true" />
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="rounded-panel border border-ink-200 p-3">
              {inventory.length === 0 ? (
                <p className="text-sm text-ink-500">The kiosk hasn't reported any items yet. Drop landmarks, notecards or objects into the kiosk prim in-world.</p>
              ) : !cat ? (
                <>
                  <p className="mb-2 text-sm font-semibold text-ink-600">Kiosk items — pick a category</p>
                  <div className="space-y-1.5">
                    {CATS.map((c) => {
                      const n = available.filter((i) => catOf(i.type) === c.key).length;
                      return (
                        <button key={c.key} type="button" disabled={!n} onClick={() => { setCat(c.key); setQ(''); }}
                          className="flex w-full items-center gap-2.5 rounded-control border border-ink-200 bg-white px-3 py-2 text-left text-sm font-medium hover:border-rose-200 hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:border-ink-200 disabled:hover:bg-white">
                          <c.icon size={15} aria-hidden="true" className="text-ink-500" />
                          <span className="flex-1">{c.label}</span>
                          <span className="tabular text-ink-500">{n}</span>
                        </button>
                      );
                    })}
                  </div>
                </>
              ) : (
                <>
                  <div className="mb-2 flex items-center justify-between">
                    <button type="button" onClick={() => setCat(null)} className="inline-flex items-center gap-1 text-sm font-semibold text-rose-700 hover:underline">
                      <ChevronLeft size={15} aria-hidden="true" /> Categories
                    </button>
                    <span className="text-sm text-ink-500">{CATS.find((c) => c.key === cat).label}</span>
                  </div>
                  <div className="relative mb-2">
                    <Search size={15} aria-hidden="true" className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-ink-400" />
                    <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search items…" aria-label="Search items"
                      className="h-9 w-full rounded-control border border-ink-300 pl-8 pr-3 text-sm focus:border-rose-600 focus:outline-none focus:ring-2 focus:ring-rose-600/20" />
                  </div>
                  <div className="max-h-60 space-y-1.5 overflow-y-auto">
                    {inCat.length === 0 && <p className="py-3 text-center text-sm text-ink-500">{q ? 'No items match.' : 'Everything here is already attached.'}</p>}
                    {inCat.map((i) => {
                      const Icon = ICON_OF[i.type] || Sparkles;
                      return (
                        <button key={i.name} type="button" disabled={!i.ok} onClick={() => setItems((x) => [...x, i.name])}
                          title={i.ok ? 'Click to attach' : 'Not copy+transfer — it would be given away permanently, so it cannot be sent'}
                          className="flex w-full items-center gap-2.5 rounded-control border border-ink-200 bg-white px-3 py-2 text-left text-sm hover:border-rose-200 hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:border-ink-200 disabled:hover:bg-white">
                          <Icon size={15} aria-hidden="true" className="text-ink-500" />
                          <span className="min-w-0 flex-1 truncate">{i.name}</span>
                          {!i.ok && <span className="text-xs font-semibold text-ink-500">no transfer</span>}
                        </button>
                      );
                    })}
                  </div>
                </>
              )}
            </div>
          </div>
        </section>

        {error && <Notice tone="critical">{error}</Notice>}
      </div>
    </Modal>
  );
}

function SectionTitle({ children }) {
  return <h3 className="border-b border-ink-200 pb-2 text-sm font-semibold uppercase tracking-wide text-gold-600">{children}</h3>;
}

export function CheckCard({ checked, onChange, label, note, disabled = false }) {
  return (
    <label className={[
      'choice-focus flex cursor-pointer items-center gap-3 rounded-control border px-3 py-2.5 transition-colors',
      checked ? 'border-rose-200 bg-rose-50' : 'border-ink-200 bg-white hover:border-ink-300',
      disabled ? 'cursor-not-allowed opacity-45' : '',
    ].join(' ')}>
      <input type="checkbox" className="h-4 w-4 shrink-0 accent-rose-600" checked={checked} disabled={disabled}
        onChange={(e) => onChange(e.target.checked)} />
      <span className="font-medium text-ink-900">{label}</span>
      {note && <span className="ml-auto text-right text-sm text-ink-500">{note}</span>}
    </label>
  );
}
