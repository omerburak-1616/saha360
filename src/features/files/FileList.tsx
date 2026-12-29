import { useEffect, useState } from "react";
import { Skeleton } from "../../components/ui/Skeleton.tsx";
import { PageHeader } from "../../components/ui/PageHeader.tsx";
import { FilterBar, ScopeNote } from "../../components/ui/FilterBar.tsx";
import { Alert } from "../../components/ui/Alert.tsx";
import { Button } from "../../components/ui/Button.tsx";
import { RowConfirm } from "../../components/ui/RowConfirm.tsx";
import { ChoiceField } from "../../components/ui/ChoiceField.tsx";
import { DataTable } from "../../components/ui/DataTable.tsx";
import type { DataTableColumn } from "../../components/ui/DataTable.tsx";
import { EmptyState } from "../../components/ui/EmptyState.tsx";
import { Icon } from "../../components/ui/Icon.tsx";
import { ListPager } from "../../components/ui/ListPager.tsx";
import { Toast } from "../../components/ui/Toast.tsx";
import { formatTrDate } from "../../lib/format.ts";
import { useSession } from "../auth/session-state.ts";
import { useSiteScope } from "../sites/useSiteScope.ts";
import type { SiteScopeMode } from "../sites/useSiteScope.ts";
import { MIME_LABEL, deleteDocument, formatFileSize, listDocuments, openDocument } from "./api.ts";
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
  const [pendingId, setPendingId] = useState<string | null>(null);
  const canDelete = profile?.role === "admin" || profile?.role === "santiye_sefi";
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

  async function onDelete(row: FileListRow) {
    setPendingId(row.id);
    setOpenError(null);
    try {
      await deleteDocument(row);
      setNotice("Belge silindi.");
      setReloadKey((value) => value + 1);
    } catch (caught) {
      setOpenError(caught instanceof Error ? caught.message : "Belge silinemedi.");
    } finally {
      setPendingId(null);
    }
  }

  const columns: DataTableColumn<FileListRow>[] = [
    {
      key: "name",
      header: "Belge",
      wrap: true,
      kind: "primary",
      cell: (row) => (
        <span className="flex items-center gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-control bg-accent-soft text-accent">
            <Icon name={row.mime.startsWith("image/") ? "image" : "file"} />
          </span>
          <span className="min-w-0 font-semibold break-words">{row.fileName}</span>
        </span>
      ),
    },
    { key: "site", header: "Şantiye", cell: (row) => row.siteName },
    { key: "mime", header: "Tür", cell: (row) => MIME_LABEL[row.mime] ?? "—" },
    {
      key: "size",
      header: "Boyut",
      cell: (row) => <span className="whitespace-nowrap tabular-nums">{formatFileSize(row.sizeBytes)}</span>,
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
        <Button size="sm" variant="secondary" icon="file" disabled={openingId === row.id} onClick={() => void onOpen(row)}>
          {openingId === row.id ? "Açılıyor" : "Aç"}
        </Button>
      ),
    },
  ];
  if (canDelete) {
    columns.push({
      key: "delete",
      header: "İşlem",
      kind: "actions",
      cell: (row) => (
        <RowConfirm
          question={`“${row.fileName}” belgesi silinsin mi?`}
          confirmLabel="Sil"
          pending={pendingId === row.id}
          onConfirm={() => {
            void onDelete(row);
          }}
        />
      ),
    });
  }

  const showSiteFilter = siteScope === "admin" ? scope.sites.length > 0 : scope.sites.length > 1;
  const waiting = scope.sitesLoading || (siteScope === "member" && scope.siteId === undefined);
  const uploadSiteId = typeof scope.siteId === "string" ? scope.siteId : null;

  return (
    <div className="flex flex-col gap-section">
      <PageHeader icon="file" title="Belgeler" description="Şantiye fotoğrafları ve belgeleri." />
      {notice ? <Toast tone="success" message={notice} onClose={() => setNotice(null)} /> : null}
      {scope.sitesError ? (
        <Alert>{scope.sitesError}</Alert>
      ) : waiting ? (
        <Skeleton />
      ) : siteScope === "member" && scope.sites.length === 0 ? (
        <EmptyState
          icon="file"
          title="Bağlı şantiye yok."
          description="Belge adları, bağlı olduğunuz şantiyede burada görünür."
        />
      ) : scope.sites.length === 0 ? (
        <EmptyState
          icon="file"
          title="Henüz şantiye yok."
          description="Belge yüklemek için önce şantiye ekleyin."
        />
      ) : (
        <>
          {showSiteFilter ? (
            <FilterBar>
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
            </FilterBar>
          ) : scope.siteName ? (
            <ScopeNote name={scope.siteName} />
          ) : null}
          {scope.hasMoreSites ? (
            <p className="text-helper text-muted">Listede ilk 100 şantiye vardır.</p>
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
            <Alert tone="info">
              Tüm şantiyelerin belgeleri listeleniyor. Belge yüklemek için filtreden tek bir şantiye seçin.
            </Alert>
          )}
          {openError ? (
            <Toast tone="danger" message={openError} onClose={() => setOpenError(null)} />
          ) : null}
          {loading ? (
            <Skeleton />
          ) : error ? (
            <Alert>{error}</Alert>
          ) : rows.length === 0 ? (
            <EmptyState
              icon="file"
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
