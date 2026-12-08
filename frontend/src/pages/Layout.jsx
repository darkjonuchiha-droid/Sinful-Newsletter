import { useEffect, useRef } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { CalendarDays, Gift, Users } from 'lucide-react';
import Shell from '../components/Shell';
import KioskStatus from './KioskStatus';
import { useApi } from '../lib/useApi';

// The signed-in frame. One small request feeds both the nav badge (deliveries
// still in flight) and the kiosk status pill; it refreshes on every page change
// and every 20s, which is also how a running blast updates itself.
export default function Layout() {
  const { pathname } = useLocation();
  const overview = useApi('/overview');
  const { reload } = overview;
  const data = overview.data;

  const mounted = useRef(false);
  useEffect(() => {
    if (mounted.current) reload();
    mounted.current = true;
  }, [pathname, reload]);

  useEffect(() => {
    const id = setInterval(reload, 20000);
    return () => clearInterval(id);
  }, [reload]);

  const inFlight = (data?.sending || []).reduce((n, s) => n + (s.pending || 0), 0);

  const items = [
    {
      to: '/packages', label: 'Packages', icon: Gift,
      count: inFlight, countLabel: `${inFlight} deliveries in flight`,
    },
    { to: '/subscribers', label: 'Subscribers', icon: Users },
    { to: '/calendar', label: 'Calendar', icon: CalendarDays },
  ];

  return (
    <Shell items={items} status={<KioskStatus overview={data} />}>
      <Outlet context={{ overview: data, refreshOverview: reload }} />
    </Shell>
  );
}
