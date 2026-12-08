import { ChevronLeft, ChevronRight } from 'lucide-react';
import Button from './Button';

// Previous / next under a paged table. Renders nothing when it all fits.
export default function Pagination({ page, pageSize, total, onChange, className = '' }) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  if (pages <= 1) return null;
  const from = (page - 1) * pageSize + 1;
  const to = Math.min(total, page * pageSize);
  return (
    <nav aria-label="Pagination" className={`mt-4 flex flex-wrap items-center justify-between gap-3 ${className}`}>
      <p className="tabular text-sm text-ink-600" aria-live="polite">{from}–{to} of {total}</p>
      <div className="flex gap-2">
        <Button variant="secondary" size="sm" icon={ChevronLeft} disabled={page <= 1} onClick={() => onChange(page - 1)}>Previous</Button>
        <Button variant="secondary" size="sm" icon={ChevronRight} disabled={page >= pages} onClick={() => onChange(page + 1)}>Next</Button>
      </div>
    </nav>
  );
}
