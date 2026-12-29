import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { Alert } from "../../components/ui/Alert.tsx";
import { Badge } from "../../components/ui/Badge.tsx";
import { Card } from "../../components/ui/Card.tsx";
import { Icon } from "../../components/ui/Icon.tsx";
import type { IconName } from "../../components/ui/Icon.tsx";
import { Skeleton } from "../../components/ui/Skeleton.tsx";
import { formatTrDate } from "../../lib/format.ts";
import {
  REQUEST_STATUS_LABEL,
  REQUEST_STATUS_TONE,
  formatAmount,
  listRequests,
  listStockMovements,
} from "../materials/api.ts";
import type { RequestListRow, StockMovementListRow } from "../materials/api.ts";
import { DirectionBadge } from "../materials/DirectionBadge.tsx";

const RECENT_LIMIT = 5;

type Activity = {
  requests: RequestListRow[];
  movements: StockMovementListRow[];
};

export function RecentActivity() {
  const [activity, setActivity] = useState<Activity | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    void Promise.all([
      listRequests({ siteId: null, requestedBy: null, page: 0 }),
      listStockMovements({ siteId: null, page: 0 }),
    ])
      .then(([requests, movements]) => {
        if (!cancelled) {
          setActivity({
            requests: requests.rows.slice(0, RECENT_LIMIT),
            movements: movements.rows.slice(0, RECENT_LIMIT),
          });
        }
      })
      .catch((caught: unknown) => {
        if (!cancelled) {
          setError(caught instanceof Error ? caught.message : "Son işlemler alınamadı.");
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (error) {
    return <Alert>{error}</Alert>;
  }
  if (!activity) {
    return <Skeleton />;
  }
  return (
    <div className="grid gap-section lg:grid-cols-2">
      <RecentCard
        title="Son malzeme talepleri"
        icon="inbox"
        to="/admin/talepler"
        empty={activity.requests.length === 0}
        emptyText="Henüz malzeme talebi yok. Çalışan talep açınca burada görünür."
      >
        {activity.requests.map((row) => (
          <RecentRow
            key={row.id}
            title={row.name}
            detail={`${row.siteName} · ${formatTrDate(row.createdAt)}`}
            amount={formatAmount(row.quantity, row.unit)}
          >
            <Badge tone={REQUEST_STATUS_TONE[row.status]}>{REQUEST_STATUS_LABEL[row.status]}</Badge>
          </RecentRow>
        ))}
      </RecentCard>
      <RecentCard
        title="Son stok hareketleri"
        icon="layers"
        to="/admin/stok"
        empty={activity.movements.length === 0}
        emptyText="Henüz stok hareketi yok. Giriş ve çıkışlar burada görünür."
      >
        {activity.movements.map((row) => (
          <RecentRow
            key={row.id}
            title={row.materialName}
            detail={`${row.siteName} · ${formatTrDate(row.createdAt)}`}
            amount={formatAmount(row.quantity, row.unit)}
          >
            <DirectionBadge direction={row.direction} />
          </RecentRow>
        ))}
      </RecentCard>
    </div>
  );
}

function RecentCard({
  title,
  icon,
  to,
  empty,
  emptyText,
  children,
}: {
  title: string;
  icon: IconName;
  to: string;
  empty: boolean;
  emptyText: string;
  children: ReactNode;
}) {
  return (
    <Card
      title={title}
      icon={icon}
      action={
        <Link
          to={to}
          className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-control text-helper font-semibold text-accent hover:underline"
        >
          Tümünü gör
          <Icon name="arrowRight" className="size-4" />
        </Link>
      }
    >
      {empty ? (
        <p className="rounded-control bg-subtle p-card text-body text-muted">{emptyText}</p>
      ) : (
        <ul className="divide-y divide-line">{children}</ul>
      )}
    </Card>
  );
}

function RecentRow({
  title,
  detail,
  amount,
  children,
}: {
  title: string;
  detail: string;
  amount: string;
  children: ReactNode;
}) {
  return (
    <li className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0">
      <div className="min-w-0">
        <p className="font-semibold break-words">{title}</p>
        <p className="text-helper text-muted">{detail}</p>
      </div>
      <div className="flex shrink-0 flex-col items-end gap-1.5 sm:flex-row-reverse sm:items-center sm:gap-4">
        {children}
        <span className="font-semibold tabular-nums">{amount}</span>
      </div>
    </li>
  );
}
