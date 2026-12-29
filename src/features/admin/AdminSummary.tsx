import { lazy, Suspense, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { WelcomeHero } from "../../components/layout/WelcomeHero.tsx";
import { Alert } from "../../components/ui/Alert.tsx";
import { Button } from "../../components/ui/Button.tsx";
import { Skeleton } from "../../components/ui/Skeleton.tsx";
import { StatCard } from "../../components/ui/StatCard.tsx";
import { formatTrNumber } from "../../lib/format.ts";
import { countAnnouncements } from "../announcements/api.ts";
import { countPendingRequests } from "../materials/api.ts";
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
  pendingRequests: number;
};

export function AdminSummary() {
  const navigate = useNavigate();
  const [counts, setCounts] = useState<Counts | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    void Promise.all([
      countSites(),
      countActivePersonnel(),
      countAnnouncements(),
      countPendingRequests(),
    ])
      .then(([sites, personnel, announcements, pendingRequests]) => {
        if (cancelled) {
          return;
        }
        setCounts({ sites, personnel, announcements, pendingRequests });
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
      <WelcomeHero description="Tüm şantiyelerin güncel durumu, son işlemler ve grafikler bu ekranda.">
        <Button variant="brand" icon="plus" onClick={() => navigate("/admin/gorevler/yeni")}>
          Yeni görev
        </Button>
        <Button
          variant="brandOutline"
          icon="megaphone"
          onClick={() => navigate("/admin/duyurular/yeni")}
        >
          Duyuru yaz
        </Button>
        <Button
          variant="brandOutline"
          icon="wallet"
          onClick={() => navigate("/admin/finans/yeni")}
        >
          Gelir-gider ekle
        </Button>
      </WelcomeHero>
      {error ? (
        <Alert>{error}</Alert>
      ) : !counts ? (
        <Skeleton variant="stats" />
      ) : (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <StatCard
            label="Şantiye"
            detail="Kayıtlı tüm şantiyeler"
            icon="building"
            value={formatTrNumber(counts.sites)}
            to="/admin/santiyeler"
          />
          <StatCard
            label="Aktif personel"
            detail="Şef ve çalışan hesapları"
            icon="users"
            tone="navy"
            value={formatTrNumber(counts.personnel)}
            to="/admin/personel"
          />
          <StatCard
            label="Bekleyen talep"
            detail={counts.pendingRequests > 0 ? "Onayınızı bekliyor" : "Bekleyen talep yok"}
            icon="inbox"
            tone={counts.pendingRequests > 0 ? "warning" : "success"}
            value={formatTrNumber(counts.pendingRequests)}
            to="/admin/talepler"
          />
          <StatCard
            label="Açık duyuru"
            detail="Şantiyelerde yayında"
            icon="megaphone"
            tone="navy"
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
