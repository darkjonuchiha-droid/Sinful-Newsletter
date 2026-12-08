import { Ghost, Trash2, UserCheck, UserX } from 'lucide-react';
import Drawer from '../components/Drawer';
import Button from '../components/Button';
import StatusBadge from '../components/StatusBadge';
import CopyButton from '../components/CopyButton';
import { CheckCard } from './PackageEditor';
import { api, errorMessage } from '../lib/api';
import { formatDate } from '../lib/format';
import { useToast } from '../components/Toast';
import { useConfirm } from '../components/ConfirmProvider';

export function statusOf(s) {
  if (s.shadowbanned) return 'shadowbanned';
  return s.active ? 'active' : 'inactive';
}

// Everything about one subscriber in one place: identity, lists, and the
// actions that change how they stand.
export default function SubscriberDrawer({ sub, lists, onClose, onChanged }) {
  const toast = useToast();
  const confirm = useConfirm();
  if (!sub) return <Drawer open={false} onClose={onClose} />;

  const member = new Set((sub.lists || []).map((l) => l.id));

  const patch = async (body, done) => {
    try {
      await api.patch(`/subscribers/${sub.uuid}`, body);
      toast.success(done);
      onChanged();
    } catch (err) { toast.error(errorMessage(err)); }
  };

  const toggleList = async (listId, on) => {
    try {
      if (on) await api.post(`/lists/${listId}/members`, { uuid: sub.uuid });
      else await api.del(`/lists/${listId}/members/${sub.uuid}`);
      onChanged();
    } catch (err) { toast.error(errorMessage(err)); }
  };

  const remove = async () => {
    const ok = await confirm({
      title: `Remove ${sub.display_name || sub.name}?`,
      description: 'They are deleted from the hub entirely. To pause them instead, deactivate.',
      confirmLabel: 'Remove', tone: 'danger',
    });
    if (!ok) return;
    try {
      await api.del(`/subscribers/${sub.uuid}`);
      toast.success('Subscriber removed');
      onChanged();
      onClose();
    } catch (err) { toast.error(errorMessage(err)); }
  };

  return (
    <Drawer open onClose={onClose} title={sub.display_name || sub.name}
      meta={<><StatusBadge type="subscriber" status={statusOf(sub)} />{sub.display_name && sub.display_name !== sub.name && <span>{sub.name}</span>}</>}
      footer={<Button variant="danger" icon={Trash2} onClick={remove}>Remove</Button>}>
      <div className="space-y-6">
        <dl className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <dt className="text-sm text-ink-500">UUID</dt>
            <dd className="mt-1 flex flex-wrap items-center gap-2">
              <span className="font-mono text-sm">{sub.uuid}</span>
              <CopyButton value={sub.uuid} label="UUID" />
            </dd>
          </div>
          <div>
            <dt className="text-sm text-ink-500">Joined via</dt>
            <dd className="mt-1 font-medium">{sub.source}</dd>
          </div>
          <div>
            <dt className="text-sm text-ink-500">Since</dt>
            <dd className="mt-1 font-medium">{formatDate(sub.created_at)}</dd>
          </div>
        </dl>

        <section>
          <h3 className="mb-2 text-sm font-semibold text-ink-600">Status</h3>
          <div className="flex flex-wrap gap-2">
            {sub.active
              ? <Button variant="secondary" size="sm" icon={UserX} onClick={() => patch({ active: false }, 'Deactivated')}>Deactivate</Button>
              : <Button variant="secondary" size="sm" icon={UserCheck} onClick={() => patch({ active: true }, 'Activated')}>Activate</Button>}
            {sub.shadowbanned
              ? <Button variant="secondary" size="sm" icon={Ghost} onClick={() => patch({ shadowbanned: false }, 'Shadow ban lifted')}>Lift shadow ban</Button>
              : <Button variant="secondary" size="sm" icon={Ghost} onClick={() => patch({ shadowbanned: true }, 'Shadow-banned — they will notice nothing')}>Shadow ban</Button>}
          </div>
          <p className="mt-2 text-sm text-ink-500">
            A shadow-banned subscriber still looks subscribed to themselves but receives nothing.
          </p>
        </section>

        <section>
          <h3 className="mb-2 text-sm font-semibold text-ink-600">Lists</h3>
          {lists.length === 0 && <p className="text-sm text-ink-500">No lists yet.</p>}
          <div className="space-y-1.5">
            {lists.map((l) => (
              <CheckCard key={l.id} checked={member.has(l.id)} label={l.name}
                note={`${l.members} ${l.members === 1 ? 'member' : 'members'}`}
                onChange={(v) => toggleList(l.id, v)} />
            ))}
          </div>
        </section>
      </div>
    </Drawer>
  );
}

