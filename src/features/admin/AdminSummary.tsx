import { lazy, Suspense, useEffect, useState } from "react";
import { Card } from "../../components/ui/Card.tsx";
import { Spinner } from "../../components/ui/Spinner.tsx";
import { formatTrNumber } from "../../lib/format.ts";

const ChartsPage = lazy(() =>
  import("../dashboard/ChartsPage.tsx").then((module) => ({ default: module.ChartsPage })),
);
import { countAnnouncements } from "../announcements/api.ts";
import { countActivePersonnel } from "../personnel/api.ts";
import { countSites } from "../sites/api.ts";

type Counts = {
  sites: number;
  personnel: number;
  announcements: number;
};

export function AdminSummary() {
  const [counts, setCounts] = useState<Counts | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    void Promise.all([countSites(), countActivePersonnel(), countAnnouncements()])
      .then(([sites, personnel, announcements]) => {
        if (cancelled) {
          return;
        }
        setCounts({ sites, personnel, announcements });
      })
      .catch((caught: unknown) => {
        if (cancelled) {
          return;
        }
        setError(caught instanceof Error ? caught.message : "Özet alınamadı.");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="flex flex-col gap-section">
      <h1 className="text-heading font-semibold">Özet</h1>
      {error ? (
        <p role="alert" className="text-body text-danger">
          {error}
        </p>
      ) : !counts ? (
        <Spinner />
      ) : (
        <div className="grid grid-cols-1 gap-section sm:grid-cols-3">
          <Card title="Şantiye">
            <p className="text-heading font-semibold">{formatTrNumber(counts.sites)}</p>
          </Card>
          <Card title="Aktif personel">
            <p className="text-heading font-semibold">{formatTrNumber(counts.personnel)}</p>
          </Card>
          <Card title="Açık duyuru">
            <p className="text-heading font-semibold">
              {formatTrNumber(counts.announcements)}
            </p>
          </Card>
        </div>
      )}
      <Suspense fallback={<Spinner label="Grafikler yükleniyor" />}>
        <ChartsPage />
      </Suspense>
    </div>
  );
}
