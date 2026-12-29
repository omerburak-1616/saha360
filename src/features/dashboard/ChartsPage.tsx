import { useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Alert } from "../../components/ui/Alert.tsx";
import { Card } from "../../components/ui/Card.tsx";
import { ChoiceField } from "../../components/ui/ChoiceField.tsx";
import { EmptyState } from "../../components/ui/EmptyState.tsx";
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
  "accent" | "success" | "warning" | "danger" | "muted" | "line" | "surface" | "ink",
  string
>;

const PALETTE_KEYS = [
  "accent",
  "success",
  "warning",
  "danger",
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

function ChartScroll({ children }: { children: ReactNode }) {
  return (
    <div className="max-w-full min-w-0 overflow-x-auto">
      <div className="h-72 min-w-[28rem]">{children}</div>
    </div>
  );
}

function ChartValues({ values }: { values: readonly { key: string; text: string }[] }) {
  return (
    <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-1 text-helper text-muted">
      {values.map((value) => (
        <li key={value.key}>{value.text}</li>
      ))}
    </ul>
  );
}

function NoData() {
  return <p className="text-body text-muted">Bu aralıkta kayıt yok.</p>;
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
        <h2 className="text-heading font-semibold text-navy">Grafikler</h2>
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
        <EmptyState title="Henüz şantiye yok." description="Grafik için önce şantiye ekleyin." />
      ) : (
        <>
          {scope.hasMoreSites ? (
            <p className="text-helper text-muted">Listede ilk 20 şantiye vardır.</p>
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

// Tema değişince yeniden kurulur; renkler o anki belirteçlerden okunur.
function Charts({ data }: { data: ChartData }) {
  const palette = useMemo(() => chartPalette(), []);
  const animated = useMemo(
    () => !window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    [],
  );
  const tick = { fill: palette.muted, fontSize: 14 };
  const axis = { tick, stroke: palette.line, tickLine: false };
  const grid = <CartesianGrid vertical={false} stroke={palette.line} />;
  const bar = { isAnimationActive: animated, animationDuration: 400, maxBarSize: 48 };
  const tooltip = {
    cursor: { fill: palette.muted, fillOpacity: 0.12 },
    contentStyle: {
      background: palette.surface,
      border: `1px solid ${palette.line}`,
      borderRadius: 8,
      color: palette.ink,
    },
    labelStyle: { color: palette.ink },
    itemStyle: { color: palette.ink },
  };
  const statusFill = [palette.warning, palette.accent, palette.success];
  const tasks = data.tasks.map((point, index) => ({ ...point, fill: statusFill[index] }));

  return (
    <div className="grid min-w-0 gap-section lg:grid-cols-2">
      <Card title="Görev durumları">
        {hasTaskData(data) ? (
          <>
            <ChartScroll>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={tasks}>
                  {grid}
                  <XAxis dataKey="label" {...axis} />
                  <YAxis allowDecimals={false} width={48} {...axis} />
                  <Tooltip formatter={(value) => formatTrNumber(Number(value))} {...tooltip} />
                  <Bar dataKey="count" name="Görev" radius={[4, 4, 0, 0]} {...bar} />
                </BarChart>
              </ResponsiveContainer>
            </ChartScroll>
            <ChartValues
              values={data.tasks.map((point) => ({
                key: point.label,
                text: `${point.label}: ${formatTrNumber(point.count)}`,
              }))}
            />
            {data.tasksTruncated ? (
              <p className="mt-2 text-helper text-muted">Grafik ilk 1000 görevi sayar.</p>
            ) : null}
          </>
        ) : (
          <NoData />
        )}
      </Card>
      <Card title="Stoktaki malzeme">
        {data.stock.length > 0 ? (
          <>
            <ChartScroll>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.stock}>
                  {grid}
                  <XAxis
                    dataKey="name"
                    interval={0}
                    angle={data.stock.length > 4 ? -35 : 0}
                    textAnchor={data.stock.length > 4 ? "end" : "middle"}
                    height={data.stock.length > 4 ? 88 : 32}
                    {...axis}
                  />
                  <YAxis width={56} {...axis} />
                  <Tooltip formatter={(value) => formatTrNumber(Number(value))} {...tooltip} />
                  <Bar
                    dataKey="quantity"
                    name="Miktar"
                    fill={palette.accent}
                    radius={[4, 4, 0, 0]}
                    {...bar}
                  />
                </BarChart>
              </ResponsiveContainer>
            </ChartScroll>
            <ChartValues
              values={data.stock.map((point, index) => ({
                key: `${point.name}-${index}`,
                text: `${point.name}: ${formatTrNumber(point.quantity)}`,
              }))}
            />
            {data.stockTruncated ? (
              <p className="mt-2 text-helper text-muted">
                Grafikte miktarı en yüksek 20 malzeme vardır.
              </p>
            ) : null}
          </>
        ) : (
          <NoData />
        )}
      </Card>
      <Card
        className="lg:col-span-2"
        title="Son 6 ay gelir-gider"
        description={`${formatTrDate(data.startDate)} – ${formatTrDate(data.endDate)}`}
      >
        {hasFinanceData(data) ? (
          <>
            <ChartScroll>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.months}>
                  {grid}
                  <XAxis dataKey="label" {...axis} />
                  <YAxis
                    width={88}
                    tickFormatter={(value) => formatTrNumber(Number(value))}
                    {...axis}
                  />
                  <Tooltip formatter={(value) => formatTrMoney(Number(value))} {...tooltip} />
                  <Legend />
                  <Bar
                    dataKey="gelir"
                    name="Gelir"
                    fill={palette.success}
                    radius={[4, 4, 0, 0]}
                    {...bar}
                  />
                  <Bar
                    dataKey="gider"
                    name="Gider"
                    fill={palette.danger}
                    radius={[4, 4, 0, 0]}
                    {...bar}
                  />
                </BarChart>
              </ResponsiveContainer>
            </ChartScroll>
            <ChartValues
              values={data.months.map((point) => ({
                key: point.label,
                text: `${point.label}: gelir ${formatTrMoney(point.gelir)}, gider ${formatTrMoney(point.gider)}`,
              }))}
            />
            {data.financeTruncated ? (
              <p className="mt-2 text-helper text-muted">Grafik ilk 1000 kaydı toplar.</p>
            ) : null}
          </>
        ) : (
          <NoData />
        )}
      </Card>
    </div>
  );
}
