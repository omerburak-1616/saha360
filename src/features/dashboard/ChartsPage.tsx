import { useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import {
  Bar,
  BarChart,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ChoiceField } from "../../components/ui/ChoiceField.tsx";
import { Spinner } from "../../components/ui/Spinner.tsx";
import { formatTrDate, formatTrMoney, formatTrNumber } from "../../lib/format.ts";
import { useSiteScope } from "../sites/useSiteScope.ts";
import { loadCharts } from "./api.ts";
import type { ChartData } from "./api.ts";

type ChartLoad = {
  key: string;
  data: ChartData | null;
  error: string | null;
};

function chartPalette(): { income: string; expense: string; neutral: string } {
  const styles = getComputedStyle(document.documentElement);
  return {
    income: styles.getPropertyValue("--color-success").trim() || "#3f6212",
    expense: styles.getPropertyValue("--color-danger").trim() || "#9f1239",
    neutral: styles.getPropertyValue("--color-muted").trim() || "#5c564c",
  };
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
      <div className="h-72 w-[36rem] sm:w-full">{children}</div>
    </div>
  );
}

export function ChartsPage() {
  const scope = useSiteScope("admin");
  const palette = useMemo(() => chartPalette(), []);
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

  const axis = { stroke: palette.neutral, fontSize: 14 };

  return (
    <section className="flex min-w-0 flex-col gap-section">
      <h2 className="text-heading font-semibold">Grafikler</h2>
      {scope.sitesError ? (
        <p role="alert" className="text-body text-danger">
          {scope.sitesError}
        </p>
      ) : scope.sitesLoading || scope.siteId === undefined ? (
        <Spinner />
      ) : scope.sites.length === 0 ? (
        <p className="text-body text-muted">Grafik için önce şantiye ekleyin.</p>
      ) : (
        <>
          <div className="max-w-xl">
            <ChoiceField
              id="grafik-santiye"
              label="Şantiye"
              value={scope.siteId ?? ""}
              onChange={(event) => scope.setSite(event.target.value)}
            >
              {scope.sites.map((site) => (
                <option key={site.id} value={site.id}>
                  {site.name}
                </option>
              ))}
            </ChoiceField>
          </div>
          {scope.hasMoreSites ? (
            <p className="text-helper text-muted">Listede ilk 20 şantiye vardır.</p>
          ) : null}
          {!matched ? (
            <Spinner />
          ) : matched.error ? (
            <p role="alert" className="text-body text-danger">
              {matched.error}
            </p>
          ) : matched.data ? (
            <div className="flex min-w-0 flex-col gap-section">
              <ChartBlock title="Görev durumları">
                {hasTaskData(matched.data) ? (
                  <>
                    <ChartScroll>
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={matched.data.tasks}>
                          <XAxis dataKey="label" tick={axis} />
                          <YAxis allowDecimals={false} tick={axis} width={48} />
                          <Tooltip formatter={(value) => formatTrNumber(Number(value))} />
                          <Bar dataKey="count" name="Görev" fill={palette.neutral} />
                        </BarChart>
                      </ResponsiveContainer>
                    </ChartScroll>
                    <ul className="mt-4 text-helper text-muted">
                      {matched.data.tasks.map((point) => (
                        <li key={point.label}>
                          {point.label}: {formatTrNumber(point.count)}
                        </li>
                      ))}
                    </ul>
                    {matched.data.tasksTruncated ? (
                      <p className="mt-2 text-helper text-muted">Grafik ilk 1000 görevi sayar.</p>
                    ) : null}
                  </>
                ) : (
                  <p className="text-body">Bu aralıkta kayıt yok.</p>
                )}
              </ChartBlock>
              <ChartBlock title="Stoktaki malzeme">
                {matched.data.stock.length > 0 ? (
                  <>
                    <ChartScroll>
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={matched.data.stock}>
                          <XAxis dataKey="name" tick={axis} interval={0} />
                          <YAxis tick={axis} width={56} />
                          <Tooltip formatter={(value) => formatTrNumber(Number(value))} />
                          <Bar dataKey="quantity" name="Miktar" fill={palette.neutral} />
                        </BarChart>
                      </ResponsiveContainer>
                    </ChartScroll>
                    <ul className="mt-4 text-helper text-muted">
                      {matched.data.stock.map((point, index) => (
                        <li key={`${point.name}-${index}`}>
                          {point.name}: {formatTrNumber(point.quantity)}
                        </li>
                      ))}
                    </ul>
                    {matched.data.stockTruncated ? (
                      <p className="mt-2 text-helper text-muted">
                        Grafikte miktarı en yüksek 20 malzeme vardır.
                      </p>
                    ) : null}
                  </>
                ) : (
                  <p className="text-body">Bu aralıkta kayıt yok.</p>
                )}
              </ChartBlock>
              <ChartBlock
                title={`Son 6 ay gelir-gider (${formatTrDate(matched.data.startDate)} – ${formatTrDate(matched.data.endDate)})`}
              >
                {hasFinanceData(matched.data) ? (
                  <>
                    <ChartScroll>
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={matched.data.months}>
                          <XAxis dataKey="label" tick={axis} />
                          <YAxis tick={axis} width={72} />
                          <Tooltip formatter={(value) => formatTrMoney(Number(value))} />
                          <Legend />
                          <Bar dataKey="gelir" name="Gelir" fill={palette.income} />
                          <Bar dataKey="gider" name="Gider" fill={palette.expense} />
                        </BarChart>
                      </ResponsiveContainer>
                    </ChartScroll>
                    <ul className="mt-4 text-helper text-muted">
                      {matched.data.months.map((point) => (
                        <li key={point.label}>
                          {point.label}: gelir {formatTrMoney(point.gelir)}, gider{" "}
                          {formatTrMoney(point.gider)}
                        </li>
                      ))}
                    </ul>
                    {matched.data.financeTruncated ? (
                      <p className="mt-2 text-helper text-muted">Grafik ilk 1000 kaydı toplar.</p>
                    ) : null}
                  </>
                ) : (
                  <p className="text-body">Bu aralıkta kayıt yok.</p>
                )}
              </ChartBlock>
            </div>
          ) : null}
        </>
      )}
    </section>
  );
}

function ChartBlock({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="min-w-0">
      <h3 className="mb-4 text-body font-semibold">{title}</h3>
      {children}
    </section>
  );
}
