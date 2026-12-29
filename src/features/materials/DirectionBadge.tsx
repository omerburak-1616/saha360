import { Badge } from "../../components/ui/Badge.tsx";
import type { StockDirection } from "../../types/database.ts";
import { DIRECTION_LABEL } from "./api.ts";

export function DirectionBadge({ direction }: { direction: StockDirection }) {
  return (
    <Badge
      tone={direction === "giris" ? "success" : "warning"}
      icon={direction === "giris" ? "arrowDown" : "arrowUp"}
    >
      {DIRECTION_LABEL[direction]}
    </Badge>
  );
}
