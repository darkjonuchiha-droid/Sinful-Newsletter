import { useEffect, useRef } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { CalendarDays, Gift, RadioTower, Users } from 'lucide-react';
import Shell from '../components/Shell';
import KioskStatus, { KioskCard } from './KioskStatus';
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
  const offlineSats = (data?.satellites || []).filter((s) => !s.online).length;

  const items = [
    {
      to: '/packages', label: 'Packages', icon: Gift,
      count: inFlight, countLabel: `${inFlight} deliveries in flight`,
    },
    { to: '/subscribers', label: 'Subscribers', icon: Users },
    { to: '/calendar', label: 'Calendar', icon: CalendarDays },
    {
      to: '/kiosks', label: 'Kiosks', icon: RadioTower,
      count: offlineSats, countLabel: `${offlineSats} satellites offline`, countTone: 'muted',
    },
  ];

  const title = items.find((i) => pathname.startsWith(i.to))?.label || 'Hub';
  useEffect(() => { document.title = `${title} — Sinful Newsletter`; }, [title]);

  return (
    <Shell items={items} title={title} status={(
      <>
        {inFlight > 0 && (
          <span className="tabular hidden items-center gap-1.5 whitespace-nowrap rounded-full border border-caution-line bg-caution-soft px-2.5 py-1 text-xs font-semibold text-caution sm:inline-flex">
            <span aria-hidden="true" className="h-1.5 w-1.5 animate-pulse rounded-full bg-caution" />
            {inFlight} in flight
          </span>
        )}
        <span className="lg:hidden"><KioskStatus overview={data} /></span>
      </>
    )} sideCard={<KioskCard overview={data} />}>
      <Outlet context={{ overview: data, refreshOverview: reload }} />
    </Shell>
  );
}
