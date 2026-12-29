import { useId } from "react";
import type { ReactNode } from "react";

export type DataTableColumn<Row> = {
  key: string;
  header: string;
  cell: (row: Row) => ReactNode;
  wrap?: boolean;
  align?: "right";
  /** primary: telefonda kartın başlığı olur. actions: telefonda kartın altına iner. */
  kind?: "primary" | "actions";
};

type DataTableProps<Row> = {
  caption: string;
  columns: readonly DataTableColumn<Row>[];
  rows: readonly Row[];
  getRowKey: (row: Row) => string;
};

// Telefonda satırlar CSS ile karta döner. Açık roller, tablo anlamını o düzende de korur.
export function DataTable<Row>({
  caption,
  columns,
  rows,
  getRowKey,
}: DataTableProps<Row>) {
  const titleId = useId();
  return (
    <section className="w-full min-w-0 overflow-hidden rounded-card border border-line bg-surface shadow-card">
      <header className="flex items-center justify-between gap-4 border-b border-line px-4 py-4 sm:px-6">
        <h2 id={titleId} className="type-display text-title text-navy">
          {caption}
        </h2>
        <p className="shrink-0 text-helper text-muted tabular-nums">
          Bu sayfada {rows.length} kayıt
        </p>
      </header>
      <div className="max-w-full overflow-x-auto">
        <table
          role="table"
          aria-labelledby={titleId}
          className={`data-table w-full border-collapse text-left text-body ${
            columns.length > 4 ? "sm:min-w-[56rem]" : ""
          }`}
        >
          <thead role="rowgroup" className="bg-subtle">
            <tr role="row" className="border-b border-line">
              {columns.map((column) => (
                <th
                  key={column.key}
                  role="columnheader"
                  scope="col"
                  className={`px-4 py-3 text-helper font-semibold whitespace-nowrap text-muted first:pl-6 last:pr-6 ${
                    column.align === "right" ? "text-right" : ""
                  }`}
                >
                  {column.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody role="rowgroup">
            {rows.map((row) => (
              <tr
                key={getRowKey(row)}
                role="row"
                className="border-b border-line transition-colors duration-150 last:border-b-0 hover:bg-subtle"
              >
                {columns.map((column) => (
                  <td
                    key={column.key}
                    role="cell"
                    data-label={column.header}
                    data-kind={column.kind}
                    className={[
                      "align-middle sm:px-4 sm:py-4 sm:first:pl-6 sm:last:pr-6",
                      column.wrap ? "sm:min-w-52" : column.kind === "primary" ? "sm:min-w-40" : "",
                      column.align === "right" ? "sm:text-right" : "",
                    ].join(" ")}
                  >
                    <div className="min-w-0">{column.cell(row)}</div>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
