import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { Button } from "../../components/ui/Button.tsx";
import { Card } from "../../components/ui/Card.tsx";
import { ChoiceField } from "../../components/ui/ChoiceField.tsx";
import { DataTable } from "../../components/ui/DataTable.tsx";
import type { DataTableColumn } from "../../components/ui/DataTable.tsx";
import { EmptyState } from "../../components/ui/EmptyState.tsx";
import { ListPager } from "../../components/ui/ListPager.tsx";
import { Spinner } from "../../components/ui/Spinner.tsx";
import { TextArea } from "../../components/ui/TextArea.tsx";
import { TextField } from "../../components/ui/TextField.tsx";
import { Toast } from "../../components/ui/Toast.tsx";
import { formatTrDate } from "../../lib/format.ts";
import { focusFirst } from "../../lib/input.ts";
import { useSession } from "../auth/session-state.ts";
import { useSiteScope } from "../sites/useSiteScope.ts";
import type { SiteScopeMode } from "../sites/useSiteScope.ts";
import {
  formatAmount,
  listMaterialChoices,
  listStockMovements,
  parseStockInForm,
  receiveStock,
} from "./api.ts";
import type { MaterialChoice, StockMovementListRow } from "./api.ts";

type StockMovementListProps = {
  siteScope: SiteScopeMode;
  canWrite: boolean;
};

type MovementLoad = {
  key: string;
  rows: StockMovementListRow[];
  hasMore: boolean;
  error: string | null;
};

const columns: readonly DataTableColumn<StockMovementListRow>[] = [
  { key: "date", header: "Tarih", cell: (row) => formatTrDate(row.createdAt) },
  { key: "site", header: "Şantiye", cell: (row) => row.siteName },
  { key: "name", header: "Malzeme", cell: (row) => row.materialName },
  { key: "direction", header: "Hareket", cell: (row) => row.directionLabel },
  {
    key: "amount",
    header: "Miktar",
    cell: (row) => (
      <span className="whitespace-nowrap">
        {formatAmount(row.quantity, row.unit || "—")}
      </span>
    ),
  },
  { key: "note", header: "Açıklama", wrap: true, cell: (row) => row.note || "—" },
];

export function StockMovementList({ siteScope, canWrite }: StockMovementListProps) {
  const { profile } = useSession();
  const scope = useSiteScope(siteScope);
  const [load, setLoad] = useState<MovementLoad | null>(null);
  const [reload, setReload] = useState(0);
  const [choices, setChoices] = useState<{
    siteId: string;
    rows: MaterialChoice[];
    hasMore: boolean;
    error: string | null;
  } | null>(null);
  const [materialId, setMaterialId] = useState("");
  const [quantity, setQuantity] = useState("");
  const [note, setNote] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const listActive = scope.siteId !== undefined && !(siteScope === "member" && scope.siteId === null);
  const queryKey = listActive ? `${scope.siteId ?? ""}|${scope.page}|${reload}` : "";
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
    void listStockMovements({ siteId: siteId === undefined ? null : siteId, page })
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
            error: caught instanceof Error ? caught.message : "Stok hareketleri alınamadı.",
          });
        }
      });
    return () => {
      cancelled = true;
    };
  }, [listActive, queryKey, scope.page, scope.siteId]);

  useEffect(() => {
    if (!canWrite || !scope.siteId) {
      return;
    }
    const siteId = scope.siteId;
    let cancelled = false;
    void listMaterialChoices(siteId)
      .then((result) => {
        if (!cancelled) {
          setChoices({ siteId, rows: result.rows, hasMore: result.hasMore, error: null });
        }
      })
      .catch((caught: unknown) => {
        if (!cancelled) {
          setChoices({
            siteId,
            rows: [],
            hasMore: false,
            error: caught instanceof Error ? caught.message : "Malzemeler alınamadı.",
          });
        }
      });
    return () => {
      cancelled = true;
    };
  }, [canWrite, reload, scope.siteId]);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!profile || !canWrite) {
      return;
    }
    setFormError(null);
    const parsed = parseStockInForm({ materialId, quantity, note });
    if (!parsed.ok) {
      setFieldErrors(parsed.errors);
      focusFirst(parsed.errors);
      return;
    }
    const loaded = choices;
    const known = loaded !== null && loaded.siteId === scope.siteId ? loaded.rows : [];
    if (!known.some((card) => card.id === parsed.value.materialId)) {
      setFieldErrors({ "stock-material": "Malzeme seçin." });
      focusFirst({ "stock-material": "Malzeme seçin." });
      return;
    }
    setFieldErrors({});
    setPending(true);
    try {
      await receiveStock(parsed.value, profile.id);
      setQuantity("");
      setNote("");
      setMaterialId("");
      setNotice("Stok girişi kaydedildi.");
      setReload((value) => value + 1);
    } catch (caught) {
      setFormError(caught instanceof Error ? caught.message : "Stok girişi kaydedilemedi.");
    } finally {
      setPending(false);
    }
  }

  const showSiteFilter = siteScope === "admin" ? scope.sites.length > 0 : scope.sites.length > 1;
  const waiting = scope.sitesLoading || (siteScope === "member" && scope.siteId === undefined);
  const materialChoices = choices?.siteId === scope.siteId ? choices : null;

  return (
    <div className="flex flex-col gap-section">
      <h1 className="text-heading font-semibold">Stok hareketleri</h1>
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
          description="Stok hareketi, bağlı olduğunuz şantiyede burada görünür."
        />
      ) : (
        <>
          {showSiteFilter ? (
            <div className="max-w-xl">
              <ChoiceField
                id="stok-santiye"
                label="Şantiye"
                value={scope.siteId ?? ""}
                onChange={(event) => {
                  setMaterialId("");
                  scope.setSite(event.target.value);
                }}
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
          {canWrite && scope.siteId ? (
            materialChoices === null ? (
              <Spinner />
            ) : materialChoices.error ? (
              <p role="alert" className="text-body text-danger">
                {materialChoices.error}
              </p>
            ) : materialChoices.rows.length === 0 ? (
              <EmptyState
                title="Malzeme kartı yok."
                description="Stok girişi için önce malzeme kartı ekleyin."
              />
            ) : (
              <Card title="Stok girişi">
                <form noValidate className="flex max-w-xl flex-col gap-4" onSubmit={onSubmit}>
                  {formError ? (
                    <p role="alert" className="text-body text-danger">
                      {formError}
                    </p>
                  ) : null}
                  <ChoiceField
                    id="stock-material"
                    label="Malzeme"
                    required
                    value={materialId}
                    error={fieldErrors["stock-material"]}
                    onChange={(event) => setMaterialId(event.target.value)}
                  >
                    <option value="">Seçin</option>
                    {materialChoices.rows.map((card) => (
                      <option key={card.id} value={card.id}>
                        {card.name} ({formatAmount(card.quantity, card.unit)})
                      </option>
                    ))}
                  </ChoiceField>
                  {materialChoices.hasMore ? (
                    <p className="text-helper text-muted">Malzeme listesinde ilk 20 kart vardır.</p>
                  ) : null}
                  <TextField
                    id="stock-quantity"
                    label="Miktar"
                    required
                    inputMode="decimal"
                    value={quantity}
                    error={fieldErrors["stock-quantity"]}
                    onChange={(event) => setQuantity(event.target.value)}
                  />
                  <TextArea
                    id="stock-note"
                    label="Açıklama"
                    maxLength={500}
                    value={note}
                    error={fieldErrors["stock-note"]}
                    onChange={(event) => setNote(event.target.value)}
                  />
                  <Button type="submit" className="w-full sm:w-auto" disabled={pending}>
                    {pending ? "Kaydediliyor" : "Giriş yaz"}
                  </Button>
                </form>
              </Card>
            )
          ) : canWrite ? (
            <p className="text-helper text-muted">Stok girişi için bir şantiye seçin.</p>
          ) : null}
          {loading ? (
            <Spinner />
          ) : error ? (
            <p role="alert" className="text-body text-danger">
              {error}
            </p>
          ) : rows.length === 0 ? (
            <EmptyState
              title="Bu şantiyede stok hareketi yok."
              description="Onaylanan talep çıkış, stok girişi ise artış olarak burada görünür."
            />
          ) : (
            <>
              <DataTable
                caption="Stok hareketleri"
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
