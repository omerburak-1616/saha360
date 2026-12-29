import type { BadgeTone } from "./Badge.tsx";

export type StatusSegment = {
  label: string;
  count: number;
  tone: BadgeTone;
};

type StatusSummaryProps = {
  title: string;
  segments: readonly StatusSegment[];
};

const barClass: Record<BadgeTone, string> = {
  neutral: "bg-field",
  accent: "bg-accent",
  success: "bg-fill-success",
  warning: "bg-fill-warning",
  danger: "bg-fill-danger",
};

/** Ekrandaki satırların durum dağılımı. Ek sorgu atmaz, yalnızca yüklenen satırları sayar. */
export function StatusSummary({ title, segments }: StatusSummaryProps) {
  const filled = segments.filter((segment) => segment.count > 0);
  if (filled.length === 0) {
    return null;
  }
  return (
    <section className="flex flex-col gap-4 rounded-card border border-line bg-surface p-card shadow-card sm:px-6 lg:flex-row lg:items-center lg:gap-8">
      <h2 className="shrink-0 text-helper font-semibold text-navy">{title}</h2>
      <div aria-hidden="true" className="flex h-3 min-w-0 gap-1 lg:flex-1">
        {filled.map((segment) => (
          <span
            key={segment.label}
            className={`bar-grow min-w-3 rounded-full ${barClass[segment.tone]}`}
            style={{ flexGrow: segment.count }}
          />
        ))}
      </div>
      <ul className="flex flex-wrap gap-x-6 gap-y-2">
        {segments.map((segment) => (
          <li key={segment.label} className="flex items-center gap-2 text-helper text-muted">
            <span aria-hidden="true" className={`size-2.5 rounded-full ${barClass[segment.tone]}`} />
            {segment.label}
            <span className="font-semibold text-ink tabular-nums">{segment.count}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
