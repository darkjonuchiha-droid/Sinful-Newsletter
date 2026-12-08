import { api } from '../lib/api';

// Send one package to one person. A shadow-banned recipient is refused by the
// hub (409) unless the admin explicitly confirms — a ban should never leak
// just because someone typed a name or clicked an old Redeliver.
export async function sendTo(pkgId, input, confirm) {
  try {
    await api.post(`/packages/${pkgId}/sendto`, { input });
    return true;
  } catch (err) {
    if (err.data && err.data.shadowbanned) {
      const ok = await confirm({
        title: `${err.data.name} is shadow-banned`,
        description: 'They are excluded from every send. Deliver this package to them anyway?',
        confirmLabel: 'Deliver anyway',
        tone: 'danger',
      });
      if (!ok) return false;
      await api.post(`/packages/${pkgId}/sendto`, { input, force: true });
      return true;
    }
    throw err;
  }
}
