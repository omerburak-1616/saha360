import type { ReactNode } from "react";

export type DataTableColumn<Row> = {
  key: string;
  header: string;
  cell: (row: Row) => ReactNode;
  wrap?: boolean;
  align?: "right";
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
  return (
    <div className="w-full max-w-full overflow-x-auto rounded-card border border-line bg-surface shadow-card">
      <table
        role="table"
        className={`data-table w-full border-collapse text-left text-body ${
          columns.length > 4 ? "sm:min-w-[52rem]" : ""
        }`}
      >
        <caption className="sr-only">{caption}</caption>
        <thead role="rowgroup" className="bg-canvas">
          <tr role="row" className="border-b border-line">
            {columns.map((column) => (
              <th
                key={column.key}
                role="columnheader"
                scope="col"
                className={`px-4 py-3 text-helper font-semibold whitespace-nowrap text-muted ${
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
              className="border-b border-line transition-colors duration-150 last:border-b-0 hover:bg-accent-soft/40"
            >
              {columns.map((column) => (
                <td
                  key={column.key}
                  role="cell"
                  data-label={column.header}
                  className={[
                    "px-4 py-3 align-middle",
                    column.wrap ? "sm:min-w-52" : "",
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
  );
}
