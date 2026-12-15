import { useState } from "react";
import type { FormEvent } from "react";
import { Badge } from "../../components/ui/Badge.tsx";
import { Button } from "../../components/ui/Button.tsx";
import { Card } from "../../components/ui/Card.tsx";
import { DataTable } from "../../components/ui/DataTable.tsx";
import type { DataTableColumn } from "../../components/ui/DataTable.tsx";
import { EmptyState } from "../../components/ui/EmptyState.tsx";
import { Spinner } from "../../components/ui/Spinner.tsx";
import { TextField } from "../../components/ui/TextField.tsx";
import { Toast } from "../../components/ui/Toast.tsx";

type ShellSampleProps = {
  heading: string;
  summary: string;
  emptyTitle: string;
  emptyDescription: string;
  fieldId: string;
};

type SampleRow = {
  id: string;
  code: string;
  site: string;
  task: string;
  owner: string;
  status: "Açık" | "Tamam";
  date: string;
  note: string;
};

const sampleRows: readonly SampleRow[] = [
  {
    id: "ornek-1",
    code: "GRV-001",
    site: "Örnek şantiye",
    task: "Kalıp kontrolü",
    owner: "Şantiye şefi",
    status: "Açık",
    date: "15.12.2026",
    note: "Örnek satır. Veritabanından gelmez.",
  },
  {
    id: "ornek-2",
    code: "GRV-002",
    site: "Örnek şantiye",
    task: "Malzeme sayımı",
    owner: "Çalışan",
    status: "Tamam",
    date: "14.12.2026",
    note: "Yatay kaydırma örneği için geniş satır.",
  },
];

const columns: readonly DataTableColumn<SampleRow>[] = [
  { key: "code", header: "Kod", cell: (row) => row.code },
  { key: "site", header: "Şantiye", cell: (row) => row.site },
  { key: "task", header: "Görev", cell: (row) => row.task },
  { key: "owner", header: "Sorumlu", cell: (row) => row.owner },
  {
    key: "status",
    header: "Durum",
    cell: (row) => (
      <Badge tone={row.status === "Tamam" ? "success" : "accent"}>{row.status}</Badge>
    ),
  },
  { key: "date", header: "Tarih", cell: (row) => row.date },
  { key: "note", header: "Not", cell: (row) => row.note },
];

export function ShellSample({
  heading,
  summary,
  emptyTitle,
  emptyDescription,
  fieldId,
}: ShellSampleProps) {
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = String(new FormData(event.currentTarget).get("ad") ?? "").trim();
    if (!value) {
      setError("Bu alan boş bırakılamaz.");
      setMessage(null);
      return;
    }
    setError(null);
    setMessage("Örnek bildirim gösterildi. Kayıt tutulmadı.");
  }

  return (
    <div className="flex min-w-0 flex-col gap-section">
      <header>
        <h1 className="text-heading font-semibold">{heading}</h1>
        <p className="mt-2 text-body text-muted">{summary}</p>
      </header>

      <EmptyState title={emptyTitle} description={emptyDescription} />

      <Card title="Bileşen örneği">
        <form className="flex max-w-md flex-col gap-4" noValidate onSubmit={onSubmit}>
          <TextField
            id={fieldId}
            name="ad"
            label="Örnek ad"
            hint="Etikete tıklayınca bu alana odak gelir."
            error={error ?? undefined}
            required
          />
          <Button type="submit" className="w-full sm:w-auto">
            Bildirimi göster
          </Button>
        </form>
        {message ? (
          <div className="mt-4">
            <Toast message={message} onClose={() => setMessage(null)} />
          </div>
        ) : null}
        <div className="mt-4">
          <Spinner label="Örnek: yükleniyor" />
        </div>
      </Card>

      <Card title="Örnek tablo">
        <DataTable
          caption="Bileşen örneği tablosu"
          columns={columns}
          rows={sampleRows}
          getRowKey={(row) => row.id}
        />
      </Card>
    </div>
  );
}
