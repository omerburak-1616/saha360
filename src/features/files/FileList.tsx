import { useEffect, useState } from "react";
import { Button } from "../../components/ui/Button.tsx";
import { ChoiceField } from "../../components/ui/ChoiceField.tsx";
import { DataTable } from "../../components/ui/DataTable.tsx";
import type { DataTableColumn } from "../../components/ui/DataTable.tsx";
import { EmptyState } from "../../components/ui/EmptyState.tsx";
import { ListPager } from "../../components/ui/ListPager.tsx";
import { Spinner } from "../../components/ui/Spinner.tsx";
import { Toast } from "../../components/ui/Toast.tsx";
import { formatTrDate } from "../../lib/format.ts";
import { useSession } from "../auth/session-state.ts";
import { useSiteScope } from "../sites/useSiteScope.ts";
import type { SiteScopeMode } from "../sites/useSiteScope.ts";
import { MIME_LABEL, formatFileSize, listDocuments, openDocument } from "./api.ts";
import type { FileListRow } from "./api.ts";
import { FileUpload } from "./FileUpload.tsx";

type FileListProps = {
  siteScope: SiteScopeMode;
};

type FileLoad = {
  key: string;
  rows: FileListRow[];
  hasMore: boolean;
  error: string | null;
};

export function FileList({ siteScope }: FileListProps) {
  const { profile } = useSession();
  const scope = useSiteScope(siteScope);
  const [reloadKey, setReloadKey] = useState(0);
  const [notice, setNotice] = useState<string | null>(null);
  const [openingId, setOpeningId] = useState<string | null>(null);
  const [openError, setOpenError] = useState<string | null>(null);
  const [load, setLoad] = useState<FileLoad | null>(null);
  const listActive = scope.siteId !== undefined && !(siteScope === "member" && scope.siteId === null);
  const queryKey = listActive ? `${scope.siteId ?? ""}|${scope.page}|${reloadKey}` : "";
  const matched = load !== null && load.key === queryKey ? load : null;
  const loading = listActive && matched === null;
  const rows = matched?.rows ?? [];
  const hasMore = matched?.hasMore ?? false;
  const error = matched?.error ?? null;

  useEffect(() => {
    if (!listActive) {
      return;
    }
    const siteId = scope.siteId ?? null;
    const page = scope.page;
    const key = queryKey;
    let cancelled = false;
    void listDocuments({ siteId: siteId === undefined ? null : siteId, page })
      .then((result) => {
        if (!cancelled) {
          setLoad({ key, rows: result.rows, hasMore: result.hasMore, error: null });
        }
      })
      .catch((caught: unknown) => {
        if (!cancelled) {
          setLoad({
            key,
            rows: [],
            hasMore: false,
            error: caught instanceof Error ? caught.message : "Belgeler alınamadı.",
          });
        }
      });
    return () => {
      cancelled = true;
    };
  }, [listActive, queryKey, scope.page, scope.siteId]);

  async function onOpen(row: FileListRow) {
    setOpenError(null);
    setOpeningId(row.id);
    try {
      const url = await openDocument(row);
      const opened = window.open(url, "_blank", "noopener,noreferrer");
      if (!opened) {
        setOpenError("Dosya açılamadı.");
      }
    } catch (caught) {
      setOpenError(caught instanceof Error ? caught.message : "Dosya açılamadı.");
    } finally {
      setOpeningId(null);
    }
  }

  const columns: readonly DataTableColumn<FileListRow>[] = [
    { key: "site", header: "Şantiye", cell: (row) => row.siteName },
    { key: "name", header: "Ad", wrap: true, cell: (row) => row.fileName },
    { key: "mime", header: "Tür", cell: (row) => MIME_LABEL[row.mime] ?? "—" },
    {
      key: "size",
      header: "Boyut",
      cell: (row) => <span className="whitespace-nowrap">{formatFileSize(row.sizeBytes)}</span>,
    },
    {
      key: "date",
      header: "Tarih",
      cell: (row) => <span className="whitespace-nowrap">{formatTrDate(row.createdAt)}</span>,
    },
    {
      key: "open",
      header: "Dosya",
      cell: (row) => (
        <Button disabled={openingId === row.id} onClick={() => void onOpen(row)}>
          {openingId === row.id ? "Açılıyor" : "Aç"}
        </Button>
      ),
    },
  ];

  const showSiteFilter = siteScope === "admin" ? scope.sites.length > 0 : scope.sites.length > 1;
  const waiting = scope.sitesLoading || (siteScope === "member" && scope.siteId === undefined);
  const uploadSiteId = typeof scope.siteId === "string" ? scope.siteId : null;

  return (
    <div className="flex flex-col gap-section">
      <h1 className="text-heading font-semibold">Belgeler</h1>
      {notice ? <Toast tone="success" message={notice} onClose={() => setNotice(null)} /> : null}
      {scope.sitesError ? (
        <p role="alert" className="text-body text-danger">
          {scope.sitesError}
        </p>
      ) : waiting ? (
        <Spinner />
      ) : siteScope === "member" && scope.sites.length === 0 ? (
        <EmptyState
          title="Bağlı şantiye yok."
          description="Belge adları, bağlı olduğunuz şantiyede burada görünür."
        />
      ) : scope.sites.length === 0 ? (
        <EmptyState
          title="Henüz şantiye yok."
          description="Belge yüklemek için önce şantiye ekleyin."
        />
      ) : (
        <>
          {showSiteFilter ? (
            <div className="max-w-xl">
              <ChoiceField
                id="belge-santiye"
                label="Şantiye"
                value={scope.siteId ?? ""}
                onChange={(event) => scope.setSite(event.target.value)}
              >
                {siteScope === "admin" ? <option value="">Tüm şantiyeler</option> : null}
                {scope.sites.map((site) => (
                  <option key={site.id} value={site.id}>
                    {site.name}
                  </option>
                ))}
              </ChoiceField>
            </div>
          ) : scope.siteName ? (
            <p className="text-body">Şantiye: {scope.siteName}</p>
          ) : null}
          {scope.hasMoreSites ? (
            <p className="text-helper text-muted">Listede ilk 20 şantiye vardır.</p>
          ) : null}
          {profile && uploadSiteId ? (
            <FileUpload
              siteId={uploadSiteId}
              uploadedBy={profile.id}
              onUploaded={() => {
                setNotice("Belge yüklendi.");
                setReloadKey((value) => value + 1);
              }}
            />
          ) : (
            <p className="text-helper text-muted">Yüklemek için şantiye seçin.</p>
          )}
          {openError ? (
            <p role="alert" className="text-body text-danger">
              {openError}
            </p>
          ) : null}
          {loading ? (
            <Spinner />
          ) : error ? (
            <p role="alert" className="text-body text-danger">
              {error}
            </p>
          ) : rows.length === 0 ? (
            <EmptyState
              title="Belge yok."
              description="JPEG, PNG, WebP veya PDF yükleyin. Listede ad ve boyut görünür."
            />
          ) : (
            <>
              <DataTable
                caption="Belge listesi"
                columns={columns}
                rows={rows}
                getRowKey={(row) => row.id}
              />
              {scope.page > 0 || hasMore ? (
                <ListPager
                  page={scope.page}
                  hasMore={hasMore}
                  onPrevious={() => scope.setPage(scope.page - 1)}
                  onNext={() => scope.setPage(scope.page + 1)}
                />
              ) : null}
            </>
          )}
        </>
      )}
    </div>
  );
}
