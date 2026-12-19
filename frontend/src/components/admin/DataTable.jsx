import { Card } from '../common/Card';
import { LoadingState } from '../common/LoadingState';
import { EmptyState } from './EmptyState';
import { Plus, ChevronLeft, ChevronRight, Trash2 } from 'lucide-react';

export function DataTable({
  columns,
  data,
  loading = false,
  emptyTitle = 'No records found',
  emptySubtitle = '',
  onRowAction,
  page = 1,
  pageSize = 10,
  total = 0,
  onPageChange,
  onSearchChange,
  searchValue = '',
  className = '',
}) {
  if (loading) {
    return (
      <div className="flex min-h-[300px] items-center justify-center">
        <LoadingState label="Loading records..." />
      </div>
    );
  }

  const hasData = data && data.length > 0;
  const totalPages = Math.ceil(total / pageSize) || 1;

  return (
    <Card padding="none" className={className}>
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left border-collapse">
          <thead>
            <tr className="border-b border-charcoal-200 bg-charcoal-50">
              {columns.map((col) => (
                <th
                  key={col.key}
                  className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-charcoal-500"
                >
                  {col.label}
                </th>
              ))}
              {onRowAction && (
                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-charcoal-500 w-20">
                  Actions
                </th>
              )}
            </tr>
          </thead>
          <tbody>
            {hasData ? (
              data.map((row) => (
                <tr
                  key={row.id}
                  className="border-b border-charcoal-200 hover:bg-charcoal-50 transition-colors"
                >
                  {columns.map((col) => (
                    <td key={col.key} className="px-4 py-4 text-charcoal-900">
                      {typeof col.render === 'function'
                        ? col.render(row)
                        : row[col.key]}
                    </td>
                  ))}
                  {onRowAction && (
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-2">
                        {onRowAction.view && (
                          <button
                            type="button"
                            onClick={() => onRowAction.view(row)}
                            className="min-h-9 min-w-9 inline-flex items-center justify-center rounded-md text-charcoal-400 hover:text-brand-600 hover:bg-charcoal-100 cursor-pointer"
                            aria-label={`View ${row.id}`}
                          >
                            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        )}
                        {onRowAction.edit && (
                          <button
                            type="button"
                            onClick={() => onRowAction.edit(row)}
                            className="min-h-9 min-w-9 inline-flex items-center justify-center rounded-md text-charcoal-400 hover:text-brand-600 hover:bg-charcoal-100 cursor-pointer"
                            aria-label={`Edit ${row.id}`}
                          >
                            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        )}
                        {onRowAction.delete && (
                          <button
                            type="button"
                            onClick={() => onRowAction.delete(row)}
                            className="min-h-9 min-w-9 inline-flex items-center justify-center rounded-md text-charcoal-400 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                            aria-label={`Delete ${row.id}`}
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    </td>
                  )}
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan={columns.length + (onRowAction ? 1 : 0)}
                  className="px-4 py-12 text-center"
                >
                  <EmptyState
                    title={emptyTitle}
                    subtitle={emptySubtitle}
                  />
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {total > 0 && (
        <div className="border-t border-charcoal-200 bg-charcoal-50 px-4 py-3 flex items-center justify-between">
          <p className="text-xs text-charcoal-500">
            Showing <b>{Math.min((page - 1) * pageSize + 1, total)}</b> to{' '}
            <b>{Math.min(page * pageSize, total)}</b> of <b>{total}</b> results
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => onPageChange && onPageChange(page - 1)}
              className="min-h-9 min-w-9 inline-flex items-center justify-center rounded-md border border-charcoal-300 bg-white px-3 text-xs font-medium text-charcoal-700 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-charcoal-50 cursor-pointer"
            >
              <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <span className="text-xs text-charcoal-500">
              Page {page} of {totalPages}
            </span>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => onPageChange && onPageChange(page + 1)}
              className="min-h-9 min-w-9 inline-flex items-center justify-center rounded-md border border-charcoal-300 bg-white px-3 text-xs font-medium text-charcoal-700 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-charcoal-50 cursor-pointer"
            >
              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </Card>
  );
}

export default DataTable;
