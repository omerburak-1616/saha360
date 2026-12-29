import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { Alert } from "../../components/ui/Alert.tsx";
import { Badge } from "../../components/ui/Badge.tsx";
import { Button } from "../../components/ui/Button.tsx";
import { Card } from "../../components/ui/Card.tsx";
import { ChoiceField } from "../../components/ui/ChoiceField.tsx";
import { DataTable } from "../../components/ui/DataTable.tsx";
import type { DataTableColumn } from "../../components/ui/DataTable.tsx";
import { EmptyState } from "../../components/ui/EmptyState.tsx";
import { FilterBar, ScopeNote } from "../../components/ui/FilterBar.tsx";
import { ListPager } from "../../components/ui/ListPager.tsx";
import { PageHeader } from "../../components/ui/PageHeader.tsx";
import { Skeleton } from "../../components/ui/Skeleton.tsx";
import { TextArea } from "../../components/ui/TextArea.tsx";
import { TextField } from "../../components/ui/TextField.tsx";
import { Toast } from "../../components/ui/Toast.tsx";
import { formatTrDate } from "../../lib/format.ts";
import { focusFirst } from "../../lib/input.ts";
import { useSession } from "../auth/session-state.ts";
import { useSiteScope } from "../sites/useSiteScope.ts";
import type { SiteScopeMode } from "../sites/useSiteScope.ts";
import {
  correctStock,
  formatAmount,
  listMaterialChoices,
  listStockMovements,
  materialsPath,
  parseStockCorrectForm,
  parseStockInForm,
  receiveStock,
} from "./api.ts";
import type { MaterialChoice, StockMovementListRow } from "./api.ts";
import { DirectionBadge } from "./DirectionBadge.tsx";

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
  {
    key: "name",
    header: "Malzeme",
    kind: "primary",
    cell: (row) => <span className="font-semibold">{row.materialName}</span>,
  },
  {
    key: "direction",
    header: "Hareket",
    cell: (row) => <DirectionBadge direction={row.direction} />,
  },
  {
    key: "amount",
    header: "Miktar",
    align: "right",
    cell: (row) => (
      <span
        className={`font-semibold whitespace-nowrap tabular-nums ${
          row.direction === "giris" ? "text-success" : "text-warning"
        }`}
      >
        {row.direction === "giris" ? "+" : "−"}
        {formatAmount(row.quantity, row.unit || "—")}
      </span>
    ),
  },
  { key: "date", header: "Tarih", cell: (row) => formatTrDate(row.createdAt) },
  { key: "site", header: "Şantiye", cell: (row) => row.siteName },
  { key: "note", header: "Açıklama", wrap: true, cell: (row) => row.note || "—" },
];

export function StockMovementList({ siteScope, canWrite }: StockMovementListProps) {
  const { profile } = useSession();
  const navigate = useNavigate();
  const scope = useSiteScope(siteScope);
  // Tek şantiye varsa "tümü" ile aynı şeydir; form için ayrıca seçim istenmez.
  const siteId =
    siteScope === "admin" && scope.siteId === null && scope.sites.length === 1
      ? scope.sites[0].id
      : scope.siteId;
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
  const [correctMaterialId, setCorrectMaterialId] = useState("");
  const [correctDirection, setCorrectDirection] = useState("");
  const [correctQuantity, setCorrectQuantity] = useState("");
  const [correctNote, setCorrectNote] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [correctErrors, setCorrectErrors] = useState<Record<string, string>>({});
  const [correctError, setCorrectError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [correctPending, setCorrectPending] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const listActive =
    !scope.sitesLoading && siteId !== undefined && !(siteScope === "member" && siteId === null);
  const queryKey = listActive ? `${siteId ?? ""}|${scope.page}|${reload}` : "";
  const matched = load !== null && load.key === queryKey ? load : null;
  const loading = listActive && matched === null;
  const rows = matched?.rows ?? [];
  const hasMore = matched?.hasMore ?? false;
  const error = matched?.error ?? null;

  useEffect(() => {
    if (!listActive) {
      return;
    }
    const page = scope.page;
    const key = queryKey;
    let cancelled = false;
    void listStockMovements({ siteId: siteId ?? null, page })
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
  }, [listActive, queryKey, scope.page, siteId]);

  useEffect(() => {
    if (!canWrite || !siteId) {
      return;
    }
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
  }, [canWrite, reload, siteId]);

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
    const known = loaded !== null && loaded.siteId === siteId ? loaded.rows : [];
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

  async function onCorrect(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!profile || !canWrite) {
      return;
    }
    setCorrectError(null);
    const parsed = parseStockCorrectForm({
      materialId: correctMaterialId,
      direction: correctDirection,
      quantity: correctQuantity,
      note: correctNote,
    });
    if (!parsed.ok) {
      setCorrectErrors(parsed.errors);
      focusFirst(parsed.errors);
      return;
    }
    const loaded = choices;
    const known = loaded !== null && loaded.siteId === siteId ? loaded.rows : [];
    if (!known.some((card) => card.id === parsed.value.materialId)) {
      setCorrectErrors({ "correct-material": "Malzeme seçin." });
      focusFirst({ "correct-material": "Malzeme seçin." });
      return;
    }
    setCorrectErrors({});
    setCorrectPending(true);
    try {
      await correctStock(parsed.value, profile.id);
      setCorrectQuantity("");
      setCorrectNote("");
      setCorrectMaterialId("");
      setCorrectDirection("");
      setNotice("Düzeltme hareketi kaydedildi.");
      setReload((value) => value + 1);
    } catch (caught) {
      setCorrectError(
        caught instanceof Error ? caught.message : "Düzeltme hareketi kaydedilemedi.",
      );
    } finally {
      setCorrectPending(false);
    }
  }

  const showSiteFilter = scope.sites.length > 1;
  const waiting = scope.sitesLoading || (siteScope === "member" && scope.siteId === undefined);
  const materialChoices = siteId && choices?.siteId === siteId ? choices : null;
  const siteName = scope.sites.find((site) => site.id === siteId)?.name ?? null;
  const materialOptions = materialChoices?.rows.map((card) => (
    <option key={card.id} value={card.id}>
      {card.name} ({formatAmount(card.quantity, card.unit)})
    </option>
  ));

  return (
    <div className="flex flex-col gap-section">
      <PageHeader
        icon="layers"
        title="Stok hareketleri"
        description="Mevcut miktarlar ile giriş ve çıkış hareketleri."
      />
      {notice ? <Toast tone="success" message={notice} onClose={() => setNotice(null)} /> : null}
      {scope.sitesError ? (
        <Alert>{scope.sitesError}</Alert>
      ) : waiting ? (
        <Skeleton />
      ) : siteScope === "member" && scope.sites.length === 0 ? (
        <EmptyState
          icon="layers"
          title="Bağlı şantiye yok."
          description="Stok hareketi, bağlı olduğunuz şantiyede burada görünür."
        />
      ) : (
        <>
          {showSiteFilter ? (
            <FilterBar>
              <ChoiceField
                id="stok-santiye"
                label="Şantiye"
                value={siteId ?? ""}
                onChange={(event) => {
                  setMaterialId("");
                  setCorrectMaterialId("");
                  setFieldErrors({});
                  setCorrectErrors({});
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
            </FilterBar>
          ) : siteName ? (
            <ScopeNote name={siteName} />
          ) : null}
          {scope.hasMoreSites ? (
            <p className="text-helper text-muted">Listede ilk 100 şantiye vardır.</p>
          ) : null}
          {canWrite && !siteId && scope.sites.length > 0 ? (
            <Alert tone="info">
              Tüm şantiyelerin hareketleri listeleniyor. Mevcut stoku görmek ve hareket yazmak için
              filtreden tek bir şantiye seçin.
            </Alert>
          ) : null}
          {canWrite && siteId ? (
            materialChoices === null ? (
              <Skeleton />
            ) : materialChoices.error ? (
              <Alert>{materialChoices.error}</Alert>
            ) : materialChoices.rows.length === 0 ? (
              <EmptyState
                icon="layers"
                title="Malzeme kartı yok."
                description="Stok girişi için önce malzeme kartı ekleyin."
                action={
                  profile ? (
                    <Button
                      icon="plus"
                      onClick={() => navigate(`${materialsPath(profile.role)}/yeni`)}
                    >
                      Yeni malzeme
                    </Button>
                  ) : undefined
                }
              />
            ) : (
              <>
                <Card
                  title="Mevcut stok"
                  description="Seçili şantiyedeki güncel miktarlar"
                  icon="layers"
                >
                  <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    {materialChoices.rows.map((card) => (
                      <StockTile key={card.id} card={card} />
                    ))}
                  </ul>
                  {materialChoices.hasMore ? (
                    <p className="mt-4 text-helper text-muted">Malzeme listesinde ilk 100 kart vardır.</p>
                  ) : null}
                </Card>
                <div className="grid items-start gap-section lg:grid-cols-2">
                  <Card icon="arrowDown" title="Stok girişi" description="Şantiyeye gelen malzemeyi yazın.">
                    <form noValidate className="form-grid" onSubmit={onSubmit}>
                      {formError ? <Alert>{formError}</Alert> : null}
                      <ChoiceField
                        id="stock-material"
                        label="Malzeme"
                        required
                        value={materialId}
                        error={fieldErrors["stock-material"]}
                        onChange={(event) => setMaterialId(event.target.value)}
                      >
                        <option value="">Seçin</option>
                        {materialOptions}
                      </ChoiceField>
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
                        rows={3}
                        maxLength={500}
                        value={note}
                        error={fieldErrors["stock-note"]}
                        onChange={(event) => setNote(event.target.value)}
                      />
                      <Button
                        type="submit"
                        icon="arrowDown"
                        className="w-full sm:w-auto"
                        disabled={pending}
                      >
                        {pending ? "Kaydediliyor" : "Giriş yaz"}
                      </Button>
                    </form>
                  </Card>
                  <Card
                    icon="pencil"
                    title="Düzeltme hareketi"
                    description="Yanlış hareket silinmez. Fark, yeni giriş veya çıkış olarak yazılır."
                  >
                    <form noValidate className="form-grid" onSubmit={onCorrect}>
                      {correctError ? <Alert>{correctError}</Alert> : null}
                      <ChoiceField
                        id="correct-material"
                        label="Malzeme"
                        required
                        value={correctMaterialId}
                        error={correctErrors["correct-material"]}
                        onChange={(event) => setCorrectMaterialId(event.target.value)}
                      >
                        <option value="">Seçin</option>
                        {materialOptions}
                      </ChoiceField>
                      <ChoiceField
                        id="correct-direction"
                        label="Hareket"
                        required
                        value={correctDirection}
                        error={correctErrors["correct-direction"]}
                        onChange={(event) => setCorrectDirection(event.target.value)}
                      >
                        <option value="">Seçin</option>
                        <option value="giris">Giriş</option>
                        <option value="cikis">Çıkış</option>
                      </ChoiceField>
                      <TextField
                        id="correct-quantity"
                        label="Miktar"
                        required
                        inputMode="decimal"
                        value={correctQuantity}
                        error={correctErrors["correct-quantity"]}
                        onChange={(event) => setCorrectQuantity(event.target.value)}
                      />
                      <TextArea
                        id="correct-note"
                        label="Açıklama"
                        rows={3}
                        required
                        maxLength={500}
                        value={correctNote}
                        error={correctErrors["correct-note"]}
                        onChange={(event) => setCorrectNote(event.target.value)}
                      />
                      <Button
                        type="submit"
                        variant="secondary"
                        className="w-full sm:w-auto"
                        disabled={correctPending}
                      >
                        {correctPending ? "Kaydediliyor" : "Düzeltme yaz"}
                      </Button>
                    </form>
                  </Card>
                </div>
              </>
            )
          ) : null}
          {loading ? (
              <Skeleton />
            ) : error ? (
              <Alert>{error}</Alert>
            ) : rows.length === 0 ? (
              <EmptyState
                icon="layers"
                title={siteId ? "Bu şantiyede stok hareketi yok." : "Henüz stok hareketi yok."}
                description="Onaylanan talep çıkış, stok girişi ise artış olarak burada görünür."
              />
            ) : (
              <>
                <DataTable
                  caption="Hareket geçmişi"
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

function StockTile({ card }: { card: MaterialChoice }) {
  const empty = card.quantity <= 0;
  return (
    <li
      className={`flex min-w-0 flex-col justify-between gap-3 rounded-control border p-card ${
        empty ? "border-danger/30 bg-danger/5" : "border-line bg-subtle"
      }`}
    >
      <p className="text-helper font-semibold break-words text-muted">{card.name}</p>
      <div className="flex flex-wrap items-end justify-between gap-2">
        <p className="type-display text-[1.375rem] leading-7 text-navy tabular-nums">
          {formatAmount(card.quantity, card.unit)}
        </p>
        {empty ? <Badge tone="danger">Tükendi</Badge> : null}
      </div>
    </li>
  );
}
