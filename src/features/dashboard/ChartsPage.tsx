import { useEffect, useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ComposedChart,
  LabelList,
  Line,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Alert } from "../../components/ui/Alert.tsx";
import { Card } from "../../components/ui/Card.tsx";
import { ChoiceField } from "../../components/ui/ChoiceField.tsx";
import { EmptyState } from "../../components/ui/EmptyState.tsx";
import { Icon } from "../../components/ui/Icon.tsx";
import { Skeleton } from "../../components/ui/Skeleton.tsx";
import { formatTrDate, formatTrMoney, formatTrNumber } from "../../lib/format.ts";
import { useTheme } from "../../lib/theme.ts";
import { useSiteScope } from "../sites/useSiteScope.ts";
import { loadCharts } from "./api.ts";
import type { ChartData } from "./api.ts";

type ChartLoad = {
  key: string;
  data: ChartData | null;
  error: string | null;
};

type Palette = Record<
  | "accent"
  | "navy"
  | "spark"
  | "fill-success"
  | "fill-warning"
  | "muted"
  | "line"
  | "surface"
  | "ink",
  string
>;

const PALETTE_KEYS = [
  "accent",
  "navy",
  "spark",
  "fill-success",
  "fill-warning",
  "muted",
  "line",
  "surface",
  "ink",
] as const;

function chartPalette(): Palette {
  const styles = getComputedStyle(document.documentElement);
  const palette = {} as Palette;
  for (const key of PALETTE_KEYS) {
    palette[key] = styles.getPropertyValue(`--color-${key}`).trim();
  }
  return palette;
}

function hasTaskData(data: ChartData): boolean {
  return data.tasks.some((point) => point.count > 0);
}

function hasFinanceData(data: ChartData): boolean {
  return data.months.some((point) => point.gelir > 0 || point.gider > 0);
}

function shorten(name: string): string {
  return name.length > 17 ? `${name.slice(0, 16)}…` : name;
}

/** Grafiğin ekran okuyucu karşılığı. */
function ChartValues({ values }: { values: readonly { key: string; text: string }[] }) {
  return (
    <ul className="sr-only">
      {values.map((value) => (
        <li key={value.key}>{value.text}</li>
      ))}
    </ul>
  );
}

function NoData({ text }: { text: string }) {
  return (
    <div className="flex min-h-48 flex-col items-center justify-center gap-3 rounded-control bg-subtle p-section text-center">
      <Icon name="chart" className="size-8 text-field" />
      <p className="max-w-xs text-body text-muted">{text}</p>
    </div>
  );
}

function Metric({ label, value, dot }: { label: string; value: string; dot: string }) {
  return (
    <div className="min-w-0 rounded-control bg-subtle px-4 py-3">
      <dt className="flex items-center gap-2 text-helper text-muted">
        <span aria-hidden="true" className={`size-2.5 rounded-full ${dot}`} />
        {label}
      </dt>
      <dd className="type-display mt-1 text-title break-words text-navy tabular-nums">{value}</dd>
    </div>
  );
}

export function ChartsPage() {
  const scope = useSiteScope("admin");
  const { resolved } = useTheme();
  const [load, setLoad] = useState<ChartLoad | null>(null);
  const siteId = typeof scope.siteId === "string" ? scope.siteId : null;
  const matched = load !== null && load.key === siteId ? load : null;
  const { sites, sitesLoading, sitesError, siteId: scopedSiteId, setSite } = scope;

  useEffect(() => {
    if (sitesLoading || sitesError || sites.length === 0 || scopedSiteId !== null) {
      return;
    }
    setSite(sites[0].id);
  }, [scopedSiteId, setSite, sites, sitesError, sitesLoading]);

  useEffect(() => {
    if (!siteId) {
      return;
    }
    const key = siteId;
    let cancelled = false;
    void loadCharts(siteId)
      .then((data) => {
        if (!cancelled) {
          setLoad({ key, data, error: null });
        }
      })
      .catch((caught: unknown) => {
        if (!cancelled) {
          setLoad({
            key,
            data: null,
            error: caught instanceof Error ? caught.message : "Grafikler alınamadı.",
          });
        }
      });
    return () => {
      cancelled = true;
    };
  }, [siteId]);

  return (
    <section className="flex min-w-0 flex-col gap-section">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="type-display text-heading text-navy">Grafikler</h2>
          <p className="mt-1 text-body text-muted">Seçili şantiyenin son 6 aylık görünümü.</p>
        </div>
        {siteId ? (
          <div className="w-full sm:w-72">
            <ChoiceField
              id="grafik-santiye"
              label="Şantiye"
              value={siteId}
              onChange={(event) => scope.setSite(event.target.value)}
            >
              {scope.sites.map((site) => (
                <option key={site.id} value={site.id}>
                  {site.name}
                </option>
              ))}
            </ChoiceField>
          </div>
        ) : null}
      </div>
      {scope.sitesError ? (
        <Alert>{scope.sitesError}</Alert>
      ) : scope.sitesLoading || scope.siteId === undefined ? (
        <Skeleton />
      ) : scope.sites.length === 0 ? (
        <EmptyState icon="chart" title="Henüz şantiye yok." description="Grafik için önce şantiye ekleyin." />
      ) : (
        <>
          {scope.hasMoreSites ? (
            <p className="text-helper text-muted">Listede ilk 100 şantiye vardır.</p>
          ) : null}
          {!matched ? (
            <Skeleton />
          ) : matched.error ? (
            <Alert>{matched.error}</Alert>
          ) : matched.data ? (
            <Charts key={resolved} data={matched.data} />
          ) : null}
        </>
      )}
    </section>
  );
}

const STATUS_DOT = ["bg-fill-warning", "bg-accent", "bg-fill-success"] as const;

// Tema değişince yeniden kurulur; renkler o anki belirteçlerden okunur.
function Charts({ data }: { data: ChartData }) {
  const palette = useMemo(() => chartPalette(), []);
  const animated = useMemo(
    () => !window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    [],
  );
  const motion = { isAnimationActive: animated, animationDuration: 500 };
  const tick = { fill: palette.muted, fontSize: 14 };
  const axis = { tick, stroke: palette.line, tickLine: false, axisLine: false };
  const tooltip = {
    cursor: { fill: palette.muted, fillOpacity: 0.1 },
    contentStyle: {
      background: palette.surface,
      border: `1px solid ${palette.line}`,
      borderRadius: 10,
      color: palette.ink,
    },
    labelStyle: { color: palette.ink, fontWeight: 600 },
    itemStyle: { color: palette.ink },
  };
  const statusFill = [palette["fill-warning"], palette.accent, palette["fill-success"]];
  const tasks = data.tasks.map((point, index) => ({ ...point, fill: statusFill[index] }));
  const taskTotal = data.tasks.reduce((sum, point) => sum + point.count, 0);
  const income = data.months.reduce((sum, point) => sum + point.gelir, 0);
  const expense = data.months.reduce((sum, point) => sum + point.gider, 0);
  const months = data.months.map((point) => ({ ...point, net: point.gelir - point.gider }));

  return (
    <div className="grid min-w-0 gap-section lg:grid-cols-5">
      <Card
        className="lg:col-span-2"
        icon="tasks"
        title="Görev durumları"
        description="Son 6 ayda açılan görevler"
      >
        {hasTaskData(data) ? (
          <>
            <div className="relative mx-auto size-52">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Tooltip formatter={(value) => formatTrNumber(Number(value))} {...tooltip} />
                  <Pie
                    data={tasks.filter((point) => point.count > 0)}
                    dataKey="count"
                    nameKey="label"
                    innerRadius="72%"
                    outerRadius="100%"
                    startAngle={90}
                    endAngle={-270}
                    paddingAngle={2}
                    cornerRadius={6}
                    stroke="none"
                    {...motion}
                  />
                </PieChart>
              </ResponsiveContainer>
              <p className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <span className="type-display text-metric text-navy tabular-nums">
                  {formatTrNumber(taskTotal)}
                </span>
                <span className="text-helper text-muted">görev</span>
              </p>
            </div>
            <ul className="mt-6 flex flex-col gap-4">
              {data.tasks.map((point, index) => {
                const share = Math.round((point.count / taskTotal) * 100);
                return (
                  <li key={point.label}>
                    <p className="flex items-baseline justify-between gap-3 text-body">
                      <span>{point.label}</span>
                      <span className="tabular-nums">
                        <span className="font-semibold">{formatTrNumber(point.count)}</span>
                        <span className="ml-2 text-helper text-muted">%{share}</span>
                      </span>
                    </p>
                    <span
                      aria-hidden="true"
                      className="mt-1.5 block h-2 overflow-hidden rounded-full bg-line"
                    >
                      <span
                        className={`bar-grow block h-full rounded-full ${STATUS_DOT[index]}`}
                        style={{ width: `${share}%` }}
                      />
                    </span>
                  </li>
                );
              })}
            </ul>
            {data.tasksTruncated ? (
              <p className="mt-4 text-helper text-muted">Grafik ilk 1000 görevi sayar.</p>
            ) : null}
          </>
        ) : (
          <NoData text="Bu aralıkta görev yok. Görev açılınca dağılımı burada görünür." />
        )}
      </Card>
      <Card
        className="lg:col-span-3"
        icon="layers"
        title="Stoktaki malzeme"
        description="Miktarlar her malzemenin kendi birimiyledir"
      >
        {data.stock.length > 0 ? (
          <>
            <div style={{ height: Math.max(data.stock.length * 44, 320) }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={data.stock}
                  layout="vertical"
                  margin={{ top: 0, right: 64, bottom: 0, left: 0 }}
                >
                  <defs>
                    <linearGradient id="stok-dolgu" x1="0" x2="1" y1="0" y2="0">
                      <stop offset="0%" stopColor={palette.accent} />
                      <stop offset="100%" stopColor={palette.spark} />
                    </linearGradient>
                  </defs>
                  <XAxis type="number" hide />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={148}
                    tickFormatter={(value) => shorten(String(value))}
                    {...axis}
                    tick={{ ...tick, fill: palette.ink }}
                  />
                  <Tooltip formatter={(value) => formatTrNumber(Number(value))} {...tooltip} />
                  <Bar
                    dataKey="quantity"
                    name="Miktar"
                    fill="url(#stok-dolgu)"
                    radius={6}
                    barSize={18}
                    minPointSize={4}
                    background={{ fill: palette.line, fillOpacity: 0.5, radius: 6 }}
                    {...motion}
                  >
                    <LabelList
                      dataKey="quantity"
                      position="right"
                      fill={palette.ink}
                      fontSize={14}
                      fontWeight={600}
                      formatter={(value) => formatTrNumber(Number(value))}
                    />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            <ChartValues
              values={data.stock.map((point, index) => ({
                key: `${point.name}-${index}`,
                text: `${point.name}: ${formatTrNumber(point.quantity)}`,
              }))}
            />
            {data.stockTruncated ? (
              <p className="mt-4 text-helper text-muted">
                Grafikte miktarı en yüksek 20 malzeme vardır.
              </p>
            ) : null}
          </>
        ) : (
          <NoData text="Stokta malzeme yok. Stok girişi yazılınca burada görünür." />
        )}
      </Card>
      <Card
        className="lg:col-span-5"
        icon="wallet"
        title="Son 6 ay gelir-gider"
        description={`${formatTrDate(data.startDate)} – ${formatTrDate(data.endDate)}`}
      >
        {hasFinanceData(data) ? (
          <>
            <dl className="mb-6 grid gap-3 sm:grid-cols-3">
              <Metric label="Gelir" value={formatTrMoney(income)} dot="bg-accent" />
              <Metric label="Gider" value={formatTrMoney(expense)} dot="bg-navy" />
              <Metric label="Net" value={formatTrMoney(income - expense)} dot="bg-fill-success" />
            </dl>
            <div className="max-w-full min-w-0 overflow-x-auto">
              <div className="h-80 min-w-[36rem]">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={months} barGap={6}>
                    <defs>
                      <linearGradient id="gelir-dolgu" x1="0" x2="0" y1="0" y2="1">
                        <stop offset="0%" stopColor={palette.spark} />
                        <stop offset="100%" stopColor={palette.accent} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid vertical={false} stroke={palette.line} strokeDasharray="4 4" />
                    <XAxis dataKey="label" {...axis} />
                    <YAxis
                      width={88}
                      tickFormatter={(value) => formatTrNumber(Number(value))}
                      {...axis}
                    />
                    <Tooltip formatter={(value) => formatTrMoney(Number(value))} {...tooltip} />
                    <Bar
                      dataKey="gelir"
                      name="Gelir"
                      fill="url(#gelir-dolgu)"
                      radius={[6, 6, 0, 0]}
                      maxBarSize={36}
                      {...motion}
                    />
                    <Bar
                      dataKey="gider"
                      name="Gider"
                      fill={palette.navy}
                      radius={[6, 6, 0, 0]}
                      maxBarSize={36}
                      {...motion}
                    />
                    <Line
                      dataKey="net"
                      name="Net"
                      type="linear"
                      stroke={palette["fill-success"]}
                      strokeWidth={2.5}
                      dot={{ r: 4, fill: palette.surface, strokeWidth: 2.5 }}
                      {...motion}
                    />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            </div>
            <ChartValues
              values={data.months.map((point) => ({
                key: point.label,
                text: `${point.label}: gelir ${formatTrMoney(point.gelir)}, gider ${formatTrMoney(point.gider)}`,
              }))}
            />
            {data.financeTruncated ? (
              <p className="mt-4 text-helper text-muted">Grafik ilk 1000 kaydı toplar.</p>
            ) : null}
          </>
        ) : (
          <NoData text="Bu aralıkta gelir veya gider yok. Kayıt eklenince burada görünür." />
        )}
      </Card>
    </div>
  );
}
