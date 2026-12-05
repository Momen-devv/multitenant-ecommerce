'use client';

import { useState } from 'react';
import { Field, FieldLabel } from './ui/field';
import { Input } from './ui/input';
import { Table, TableBody, TableCell, TableHeader, TableRow } from './ui/table';

type PreviewProps = {
  title: string;
  tableTitle: string;
  itemLabel: string;
  rows: { id?: string; name: string; status: string }[];
  sample?: boolean;
};

export function DashboardPreview({
  title,
  tableTitle,
  itemLabel,
  rows,
  sample = true,
}: PreviewProps) {
  const [filter, setFilter] = useState('');
  const query = filter.trim().toLowerCase();
  const visibleRows = rows.filter(({ name, status }) =>
    `${name} ${status}`.toLowerCase().includes(query),
  );

  return (
    <>
      <h1 className="text-2xl font-semibold">{title}</h1>
      {sample && (
        <p className="mt-1 text-sm text-gray-600">Preview with sample data.</p>
      )}
      <section
        aria-labelledby="preview-title"
        className="mt-6 overflow-hidden rounded-2xl border border-gray-200 bg-white"
      >
        <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-end sm:justify-between sm:p-6">
          <h2 id="preview-title" className="text-lg font-semibold">
            {tableTitle}
          </h2>
          <Field className="sm:w-56">
            <FieldLabel>
              {sample ? 'Filter sample rows' : 'Filter products'}
            </FieldLabel>
            <Input
              type="search"
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
            />
          </Field>
        </div>
        <div className="overflow-x-auto">
          <Table className="text-left text-sm">
            <TableHeader className="border-y border-gray-200 bg-gray-50 text-gray-600">
              <TableRow>
                <TableCell
                  isHeader
                  scope="col"
                  className="px-4 py-3 font-medium sm:px-6"
                >
                  {itemLabel}
                </TableCell>
                <TableCell
                  isHeader
                  scope="col"
                  className="px-4 py-3 font-medium sm:px-6"
                >
                  Status
                </TableCell>
              </TableRow>
            </TableHeader>
            <TableBody className="divide-y divide-gray-100">
              {visibleRows.map(({ id, name, status }) => (
                <TableRow key={id ?? name}>
                  <TableCell className="px-4 py-4 font-medium sm:px-6">
                    {name}
                  </TableCell>
                  <TableCell className="px-4 py-4 text-gray-600 sm:px-6">
                    {status}
                  </TableCell>
                </TableRow>
              ))}
              {visibleRows.length === 0 && (
                <TableRow>
                  <TableCell
                    colSpan={2}
                    className="px-4 py-4 text-gray-600 sm:px-6"
                  >
                    No matching rows.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </section>
    </>
  );
}
