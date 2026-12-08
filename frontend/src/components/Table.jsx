import Spinner from './Spinner';

// Data table inside a card.
// columns: [{ key, header, render?(row), align?, className? }]
// onRowClick(row) makes rows open something (usually a Drawer); rows then
// become focusable and open with Enter or Space.
const ALIGN = { left: 'text-left', right: 'text-right', center: 'text-center' };

export default function Table({ columns, rows, rowKey = 'id', onRowClick, loading = false, empty, caption, className = '', rowClassName }) {
  const keyOf = (row, i) => (typeof rowKey === 'function' ? rowKey(row) : row[rowKey] ?? i);

  return (
    <div className={`overflow-hidden rounded-panel border border-ink-200 bg-white shadow-card ${className}`}>
      {/* relative: sr-only text inside cells is absolutely positioned; without a
          positioned ancestor it escapes the scroll box and widens the page. */}
      <div className="relative overflow-x-auto">
        <table className="tabular w-full border-collapse text-base">
          {caption && <caption className="sr-only">{caption}</caption>}
          <thead>
            <tr className="border-b border-ink-200 bg-ink-50">
              {columns.map((col) => (
                <th key={col.key} scope="col"
                  className={`whitespace-nowrap px-4 py-2.5 text-sm font-semibold text-ink-600 ${ALIGN[col.align || 'left']} ${col.className || ''}`}>
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr>
                <td colSpan={columns.length} className="px-4 py-10 text-center text-rose-600">
                  <Spinner size={22} label="Loading" />
                </td>
              </tr>
            )}
            {!loading && rows.map((row, i) => (
              <tr key={keyOf(row, i)}
                onClick={onRowClick ? () => onRowClick(row) : undefined}
                onKeyDown={onRowClick ? (e) => {
                  if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) {
                    e.preventDefault();
                    onRowClick(row);
                  }
                } : undefined}
                tabIndex={onRowClick ? 0 : undefined}
                className={[
                  'border-b border-ink-100 last:border-b-0',
                  onRowClick ? 'cursor-pointer hover:bg-rose-50/60 focus-visible:bg-rose-50 focus-visible:outline-offset-[-2px]' : '',
                  rowClassName ? rowClassName(row) : '',
                ].join(' ')}>
                {columns.map((col) => (
                  <td key={col.key} className={`px-4 py-3 align-middle ${ALIGN[col.align || 'left']} ${col.className || ''}`}>
                    {col.render ? col.render(row) : row[col.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {/* Outside the scroll box: a table row is as wide as all its columns, so on
          a phone this message would run off the side of the card. */}
      {!loading && rows.length === 0 && (empty || <p className="px-4 py-10 text-center text-ink-500">Nothing here yet.</p>)}
    </div>
  );
}
