import { lazy, Suspense, useEffect, useState } from "react";
import { Alert } from "../../components/ui/Alert.tsx";
import { PageHeader } from "../../components/ui/PageHeader.tsx";
import { Skeleton } from "../../components/ui/Skeleton.tsx";
import { StatCard } from "../../components/ui/StatCard.tsx";
import { formatTrNumber } from "../../lib/format.ts";
import { countAnnouncements } from "../announcements/api.ts";
import { countActivePersonnel } from "../personnel/api.ts";
import { countSites } from "../sites/api.ts";
import { RecentActivity } from "./RecentActivity.tsx";

const ChartsPage = lazy(() =>
  import("../dashboard/ChartsPage.tsx").then((module) => ({ default: module.ChartsPage })),
);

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
      <PageHeader title="Özet" description="Tüm şantiyelerin güncel durumu ve son işlemler." />
      {error ? (
        <Alert>{error}</Alert>
      ) : !counts ? (
        <Skeleton variant="stats" />
      ) : (
        <div className="grid gap-4 sm:grid-cols-3">
          <StatCard
            label="Şantiye"
            icon="building"
            value={formatTrNumber(counts.sites)}
            to="/admin/santiyeler"
          />
          <StatCard
            label="Aktif personel"
            icon="users"
            value={formatTrNumber(counts.personnel)}
            to="/admin/personel"
          />
          <StatCard
            label="Açık duyuru"
            icon="megaphone"
            value={formatTrNumber(counts.announcements)}
            to="/admin/duyurular"
          />
        </div>
      )}
      <RecentActivity />
      <Suspense fallback={<Skeleton />}>
        <ChartsPage />
      </Suspense>
    </div>
  );
}
