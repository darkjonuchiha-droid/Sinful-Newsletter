import { ChevronLeft, ChevronRight } from 'lucide-react';

// Under a paged list: "Showing 1–50 of 63" and numbered round page buttons.
// Renders nothing when it all fits.
export default function Pagination({ page, pageSize, total, onChange, className = '' }) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  if (pages <= 1) return null;
  const from = (page - 1) * pageSize + 1;
  const to = Math.min(total, page * pageSize);

  return (
    <nav aria-label="Pagination" className={`mt-5 flex flex-wrap items-center justify-between gap-3 ${className}`}>
      <p className="tabular text-sm text-ink-500" aria-live="polite">
        Showing <span className="font-semibold text-ink-800">{from}–{to}</span> of {total}
      </p>
      <ul className="flex items-center gap-1.5">
        <li>
          <Round label="Previous page" disabled={page <= 1} onClick={() => onChange(page - 1)} tone="soft">
            <ChevronLeft size={16} aria-hidden="true" />
          </Round>
        </li>
        {pageList(page, pages).map((p, i) => (
          <li key={p === '…' ? `gap${i}` : p}>
            {p === '…'
              ? <span aria-hidden="true" className="flex h-8 w-6 items-center justify-center text-ink-400">…</span>
              : (
                <Round label={`Page ${p}`} current={p === page} onClick={() => onChange(p)}>
                  <span className="tabular">{p}</span>
                </Round>
              )}
          </li>
        ))}
        <li>
          <Round label="Next page" disabled={page >= pages} onClick={() => onChange(page + 1)} tone="solid">
            <ChevronRight size={16} aria-hidden="true" />
          </Round>
        </li>
      </ul>
    </nav>
  );
}

function Round({ label, current = false, disabled = false, tone, onClick, children }) {
  const look = current
    ? 'bg-rose-600 text-white shadow-card'
    : tone === 'solid'
      ? 'bg-ink-900 text-white hover:bg-rose-700'
      : tone === 'soft'
        ? 'bg-ink-100 text-ink-700 hover:bg-rose-100 hover:text-rose-700'
        : 'text-ink-600 hover:bg-rose-50 hover:text-rose-700';
  return (
    <button type="button" aria-label={label} aria-current={current ? 'page' : undefined} disabled={disabled}
      onClick={onClick}
      className={`flex h-8 min-w-8 items-center justify-center rounded-full px-1 text-sm font-semibold transition-colors disabled:pointer-events-none disabled:opacity-35 ${look}`}>
      {children}
    </button>
  );
}

// 1 … 4 5 6 … 12 — first, last, and the neighbours of the current page.
function pageList(page, pages) {
  if (pages <= 7) return Array.from({ length: pages }, (_, i) => i + 1);
  const set = new Set([1, pages, page - 1, page, page + 1]);
  if (page <= 3) [2, 3, 4].forEach((n) => set.add(n));
  if (page >= pages - 2) [pages - 3, pages - 2, pages - 1].forEach((n) => set.add(n));
  const nums = [...set].filter((n) => n >= 1 && n <= pages).sort((a, b) => a - b);
  const out = [];
  nums.forEach((n, i) => {
    if (i && n - nums[i - 1] > 1) out.push('…');
    out.push(n);
  });
  return out;
}
