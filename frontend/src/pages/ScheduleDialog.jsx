import { useEffect, useState } from 'react';
import Modal from '../components/Modal';
import Button from '../components/Button';
import Input from '../components/Input';
import Select from '../components/Select';
import { api, errorMessage } from '../lib/api';
import { formatSLT, toLocalInput } from '../lib/format';
import { useToast } from '../components/Toast';

// Program a package for later — e.g. compose on Tuesday, deliver Thursday.
// SLT is shown beside the local time because SL advertises events in SLT.
export default function ScheduleDialog({ pkg, lists, special, onClose, onScheduled }) {
  const toast = useToast();
  const [when, setWhen] = useState('');
  const [audience, setAudience] = useState('0');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!pkg) return;
    const d = new Date(Date.now() + 24 * 3600 * 1000);
    d.setMinutes(0, 0, 0);
    setWhen(toLocalInput(d));
    setAudience('0');
  }, [pkg]);

  const valid = when && !Number.isNaN(new Date(when).getTime());

  const save = async () => {
    setBusy(true);
    try {
      await api.post(`/packages/${pkg.id}/schedule`, { send_at: new Date(when).toISOString(), list_id: Number(audience) });
      toast.success('Send scheduled');
      onScheduled();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const options = [
    { value: '0', label: 'All subscribers' },
    ...lists.map((l) => ({ value: String(l.id), label: `${l.name} (${l.members})` })),
    ...special.map((s) => ({ value: String(s.id), label: `${s.icon} ${s.name} (${s.members})` })),
  ];

  return (
    <Modal open={Boolean(pkg)} onClose={onClose} dismissible={!busy} title={`Schedule “${pkg?.name || ''}”`}
      description="Delivery starts within a few minutes of the time you pick."
      footer={<>
        <Button variant="secondary" onClick={onClose} disabled={busy}>Cancel</Button>
        <Button onClick={save} loading={busy} disabled={!valid}>Schedule</Button>
      </>}>
      <div className="space-y-4 pb-1">
        <Input label="Date and time" type="datetime-local" value={when} onChange={(e) => setWhen(e.target.value)} data-autofocus
          hint={valid ? `= ${formatSLT(new Date(when).toISOString())} SLT (Second Life time)` : undefined} />
        <Select label="Audience" value={audience} onChange={(e) => setAudience(e.target.value)} options={options} />
      </div>
    </Modal>
  );
}
