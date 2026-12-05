import React from 'react';

export interface ColumnDef<T> {
  key: string;
  header: string;
  render: (row: T) => React.ReactNode;
  className?: string;
}

export function DataTable<T>({
  columns,
  data,
  rowKey,
  emptyText = 'No records available.',
}: {
  columns: ColumnDef<T>[];
  data: T[];
  rowKey: (row: T, index: number) => string;
  emptyText?: string;
}) {
  if (data.length === 0) {
    return (
      <div className="clinical-card p-8 text-center text-sm text-ink-muted">
        {emptyText}
      </div>
    );
  }

  return (
    <div className="clinical-card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-border bg-beige/50 text-xs font-semibold uppercase tracking-wide text-ink-muted">
              {columns.map((col) => (
                <th key={col.key} className={`px-4 py-3 ${col.className || ''}`}>
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {data.map((row, idx) => (
              <tr key={rowKey(row, idx)} className="hover:bg-beige/25 transition-colors">
                {columns.map((col) => (
                  <td key={col.key} className={`px-4 py-3 align-top ${col.className || ''}`}>
                    {col.render(row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
