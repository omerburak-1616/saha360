import { formatTrDate, istanbulToday } from "../../lib/format.ts";

type DueDateProps = {
  value: string | null;
  done: boolean;
};

const DAY_MS = 86_400_000;

function remaining(value: string): { text: string; className: string } | null {
  const days = Math.round((Date.parse(value) - Date.parse(istanbulToday())) / DAY_MS);
  if (Number.isNaN(days)) {
    return null;
  }
  if (days < 0) {
    return { text: `${-days} gün gecikti`, className: "font-semibold text-danger" };
  }
  if (days === 0) {
    return { text: "Bugün", className: "font-semibold text-warning" };
  }
  return { text: `${days} gün kaldı`, className: days <= 3 ? "text-warning" : "text-muted" };
}

export function DueDate({ value, done }: DueDateProps) {
  const left = value && !done ? remaining(value) : null;
  return (
    <span className="block whitespace-nowrap tabular-nums">
      {formatTrDate(value)}
      {left ? <span className={`block text-helper ${left.className}`}>{left.text}</span> : null}
    </span>
  );
}
