import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { Icon } from "./Icon.tsx";
import type { IconName } from "./Icon.tsx";

type StatCardProps = {
  label: string;
  value: ReactNode;
  icon: IconName;
  detail?: string;
  tone?: "accent" | "navy" | "success" | "warning" | "danger";
  to?: string;
};

const toneClass = {
  accent: "bg-accent-soft text-accent",
  navy: "bg-navy/10 text-navy",
  success: "bg-success/10 text-success",
  warning: "bg-warning/10 text-warning",
  danger: "bg-danger/10 text-danger",
} as const;

const frameClass =
  "group flex min-w-0 flex-col rounded-card border border-line bg-surface p-card shadow-card sm:p-5";

export function StatCard({ label, value, icon, detail, tone = "accent", to }: StatCardProps) {
  const content = (
    <>
      <span className="flex items-center justify-between gap-3">
        <span
          className={`flex size-11 shrink-0 items-center justify-center rounded-control ${toneClass[tone]}`}
        >
          <Icon name={icon} className="size-6" />
        </span>
        {to ? (
          <Icon
            name="arrowRight"
            className="size-5 text-field transition duration-150 group-hover:translate-x-1 group-hover:text-accent"
          />
        ) : null}
      </span>
      <span className="type-display mt-4 block text-heading break-words text-navy tabular-nums sm:text-metric">
        {value}
      </span>
      <span className="mt-1 block text-body font-semibold">{label}</span>
      {detail ? <span className="block text-helper text-muted">{detail}</span> : null}
    </>
  );
  return to ? (
    <Link
      to={to}
      className={`${frameClass} transition duration-150 hover:-translate-y-0.5 hover:border-accent hover:shadow-raised`}
    >
      {content}
    </Link>
  ) : (
    <div className={frameClass}>{content}</div>
  );
}
