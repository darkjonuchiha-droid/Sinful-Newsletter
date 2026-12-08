import { useEffect, useRef, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { LogOut, Menu, X } from 'lucide-react';
import { useAuth } from '../auth/AuthContext';
import { useOverlay } from './overlay';
import { useToast } from './Toast';
import Spinner from './Spinner';

// The app frame: a white top bar with the wordmark, pill navigation and the
// kiosk's live status, over a blush page.
//   items: [{ to, label, icon, end?, count?, countLabel? }] — count > 0 shows a pill
export default function Shell({ items, status, children }) {
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => setMenuOpen(false), [location.pathname]);
  useOverlay(menuOpen, () => setMenuOpen(false), menuRef);

  const nav = (onNavigate) => (
    <ul className="flex flex-col gap-1 sm:flex-row sm:items-center">
      {items.map(({ to, label, icon: Icon, end, count, countLabel }) => (
        <li key={to}>
          <NavLink to={to} end={end} onClick={onNavigate}
            className={({ isActive }) => [
              'flex items-center gap-2 rounded-full px-3.5 py-2 text-base font-semibold transition-colors',
              isActive ? 'bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-200' : 'text-ink-600 hover:bg-ink-50 hover:text-ink-900',
            ].join(' ')}>
            <Icon size={17} aria-hidden="true" />
            {label}
            {count > 0 && (
              <span className="tabular ml-0.5 rounded-full bg-rose-600 px-1.5 py-0.5 text-xs font-semibold leading-none text-white">
                <span aria-hidden="true">{count > 99 ? '99+' : count}</span>
                <span className="sr-only">{countLabel}</span>
              </span>
            )}
          </NavLink>
        </li>
      ))}
    </ul>
  );

  return (
    <div className="min-h-screen">
      <a href="#main" className="sr-only z-[70] rounded-control bg-white px-3 py-2 font-semibold text-rose-700 focus:not-sr-only focus:fixed focus:left-3 focus:top-3">
        Skip to content
      </a>

      <header className="sticky top-0 z-30 border-b border-ink-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-content items-center gap-4 px-5 py-3 sm:px-8">
          <Wordmark />
          <nav aria-label="Sections" className="hidden sm:block">{nav()}</nav>
          <div className="ml-auto flex items-center gap-2">
            {status}
            <UserBlock />
            <button type="button" onClick={() => setMenuOpen(true)} aria-expanded={menuOpen} aria-label="Open menu"
              className="flex h-9 w-9 items-center justify-center rounded-control text-ink-600 hover:bg-ink-100 sm:hidden">
              <Menu size={20} aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {menuOpen && (
        <div className="fixed inset-0 z-40 sm:hidden">
          <div className="absolute inset-0 animate-fade-in bg-ink-950/30" onClick={() => setMenuOpen(false)} aria-hidden="true" />
          <div ref={menuRef} role="dialog" aria-modal="true" aria-label="Sections" tabIndex={-1}
            className="absolute inset-x-0 top-0 animate-fade-in rounded-b-panel bg-white p-4 shadow-overlay focus:outline-none">
            <div className="mb-3 flex items-center justify-between">
              <Wordmark />
              <button type="button" onClick={() => setMenuOpen(false)} aria-label="Close"
                className="flex h-9 w-9 items-center justify-center rounded-control text-ink-500 hover:bg-ink-100">
                <X size={18} aria-hidden="true" />
              </button>
            </div>
            <nav aria-label="Sections">{nav(() => setMenuOpen(false))}</nav>
          </div>
        </div>
      )}

      <main id="main" tabIndex={-1} className="focus:outline-none">
        <div className="mx-auto max-w-content px-5 py-8 sm:px-8">{children}</div>
      </main>
    </div>
  );
}

export function Wordmark() {
  return (
    <span className="flex items-baseline gap-2">
      <span className="text-xl font-semibold tracking-tight text-ink-900">Sinful</span>
      <span className="text-xs font-semibold uppercase tracking-[0.3em] text-rose-600">Newsletter</span>
    </span>
  );
}

function UserBlock() {
  const { logout } = useAuth();
  const toast = useToast();
  const [busy, setBusy] = useState(false);

  const onLogout = async () => {
    setBusy(true);
    try {
      await logout();
    } catch {
      toast.error('Could not log out');
      setBusy(false);
    }
  };

  return (
    <button type="button" onClick={onLogout} disabled={busy} aria-busy={busy || undefined}
      className="hidden items-center gap-1.5 rounded-control px-2.5 py-1.5 text-sm font-semibold text-ink-500 hover:bg-ink-100 hover:text-ink-900 disabled:opacity-60 sm:inline-flex">
      {busy ? <Spinner size={15} /> : <LogOut size={15} aria-hidden="true" />}
      Log out
    </button>
  );
}
