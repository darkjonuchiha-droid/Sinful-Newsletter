import { useEffect, useRef, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { Heart, LogOut, Menu, X } from 'lucide-react';
import { useAuth } from '../auth/AuthContext';
import { useOverlay } from './overlay';
import { useToast } from './Toast';
import Spinner from './Spinner';

// The app frame: a white rounded board on blush paper — a soft pink sidebar
// (wordmark, sections, the kiosk card, sign out) beside a header with the
// breadcrumb and page title, over a tinted content well.
//   items:    [{ to, label, icon, end?, count?, countLabel?, countTone? }] — count > 0 shows a pill ('muted' = grey)
//   title:    the current page's title (the page <h1>)
//   status:   small live indicator for the header (kiosk pill)
//   sideCard: the card at the foot of the sidebar
export default function Shell({ items, title, status, sideCard, children }) {
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => setMenuOpen(false), [location.pathname]);
  useOverlay(menuOpen, () => setMenuOpen(false), menuRef);

  const nav = (onNavigate) => (
    <ul className="flex flex-col gap-1">
      {items.map(({ to, label, icon: Icon, end, count, countLabel, countTone }) => (
        <li key={to}>
          <NavLink to={to} end={end} onClick={onNavigate}
            className={({ isActive }) => [
              'relative flex items-center gap-3 rounded-control px-3 py-2.5 text-base font-medium transition-colors',
              isActive
                ? 'text-rose-700 before:absolute before:-left-4 before:top-1/2 before:h-6 before:w-1 before:-translate-y-1/2 before:rounded-r-full before:bg-rose-600'
                : 'text-ink-600 hover:bg-white/70 hover:text-ink-900',
            ].join(' ')}>
            <Icon size={18} aria-hidden="true" />
            {label}
            {count > 0 && (
              <span className={`tabular ml-auto rounded-full px-1.5 py-0.5 text-xs font-semibold leading-none ${countTone === 'muted' ? 'bg-ink-200 text-ink-700' : 'bg-rose-600 text-white'}`}>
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
    <div className="min-h-screen bg-[#F4E9F0] p-0 lg:p-6">
      <a href="#main" className="sr-only z-[70] rounded-control bg-white px-3 py-2 font-semibold text-rose-700 focus:not-sr-only focus:fixed focus:left-3 focus:top-3">
        Skip to content
      </a>

      <div className="mx-auto flex min-h-screen max-w-[90rem] gap-4 bg-white p-0 shadow-lift lg:min-h-[calc(100vh-3rem)] lg:rounded-[28px] lg:p-4">
        {/* sidebar — desktop */}
        <aside className="sticky top-4 hidden h-[calc(100vh-5rem)] w-60 shrink-0 flex-col rounded-[22px] bg-rose-50/70 px-4 py-6 lg:flex">
          <div className="px-3"><Wordmark /></div>
          <nav aria-label="Sections" className="mt-8">{nav()}</nav>
          <div className="mt-auto space-y-3">
            {sideCard}
            <SignOut className="w-full justify-center border border-ink-200 bg-white/80 py-2.5" />
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col gap-4">
          {/* header */}
          <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-ink-200 bg-white/95 px-5 py-3 backdrop-blur lg:static lg:rounded-[22px] lg:border lg:px-6 lg:py-4">
            <button type="button" onClick={() => setMenuOpen(true)} aria-expanded={menuOpen} aria-label="Open menu"
              className="-ml-1 flex h-9 w-9 items-center justify-center rounded-control text-ink-600 hover:bg-ink-100 lg:hidden">
              <Menu size={20} aria-hidden="true" />
            </button>
            <div className="min-w-0">
              <p className="text-xs font-medium text-ink-500">
                <span className="text-rose-600">Hub</span> <span aria-hidden="true">/</span> {title}
              </p>
              <h1 className="truncate text-2xl font-semibold tracking-tight">{title}</h1>
            </div>
            <div className="ml-auto flex items-center gap-2">{status}</div>
          </header>

          <main id="main" tabIndex={-1} className="flex-1 focus:outline-none">
            <div className="min-h-full bg-canvas px-4 py-5 sm:px-6 lg:rounded-[22px] lg:border lg:border-ink-200/70">
              {children}
            </div>
          </main>

          <footer className="px-5 pb-4 text-xs text-ink-500 lg:px-2 lg:pb-0">
            © {new Date().getFullYear()} Sinful · Newsletter hub
          </footer>
        </div>
      </div>

      {/* sidebar — phones and tablets */}
      {menuOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 animate-fade-in bg-ink-950/30" onClick={() => setMenuOpen(false)} aria-hidden="true" />
          <div ref={menuRef} role="dialog" aria-modal="true" aria-label="Sections" tabIndex={-1}
            className="absolute inset-y-0 left-0 flex w-72 animate-fade-in flex-col bg-rose-50 px-4 py-5 shadow-overlay focus:outline-none">
            <div className="mb-6 flex items-center justify-between px-3">
              <Wordmark />
              <button type="button" onClick={() => setMenuOpen(false)} aria-label="Close"
                className="flex h-9 w-9 items-center justify-center rounded-control text-ink-500 hover:bg-white">
                <X size={18} aria-hidden="true" />
              </button>
            </div>
            <nav aria-label="Sections">{nav(() => setMenuOpen(false))}</nav>
            <div className="mt-auto space-y-3">
              {sideCard}
              <SignOut className="w-full justify-center border border-ink-200 bg-white py-2.5" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function Wordmark() {
  return (
    <span className="flex items-center gap-2">
      <span aria-hidden="true" className="flex h-8 w-8 items-center justify-center rounded-[10px] bg-gradient-to-br from-rose-500 to-rose-700 text-white shadow-card">
        <Heart size={16} fill="currentColor" />
      </span>
      <span className="flex flex-col leading-none">
        <span className="text-lg font-semibold tracking-tight text-ink-900">Sinful</span>
        <span className="mt-0.5 text-[0.625rem] font-semibold uppercase tracking-[0.3em] text-rose-600">Newsletter</span>
      </span>
    </span>
  );
}

function SignOut({ className = '' }) {
  const { logout } = useAuth();
  const toast = useToast();
  const [busy, setBusy] = useState(false);

  const onLogout = async () => {
    setBusy(true);
    try {
      await logout();
    } catch {
      toast.error('Could not sign out');
      setBusy(false);
    }
  };

  return (
    <button type="button" onClick={onLogout} disabled={busy} aria-busy={busy || undefined}
      className={`inline-flex items-center gap-2 rounded-control px-3 text-sm font-semibold text-ink-600 transition-colors hover:text-rose-700 disabled:opacity-60 ${className}`}>
      {busy ? <Spinner size={15} /> : <LogOut size={16} aria-hidden="true" />}
      Sign out
    </button>
  );
}
