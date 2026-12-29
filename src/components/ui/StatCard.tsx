import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { Icon } from "./Icon.tsx";
import type { IconName } from "./Icon.tsx";

type StatCardProps = {
  label: string;
  value: ReactNode;
  icon: IconName;
  tone?: "accent" | "success" | "danger";
  to?: string;
};

const toneClass = {
  accent: "bg-accent-soft text-accent",
  success: "bg-success/10 text-success",
  danger: "bg-danger/10 text-danger",
} as const;

const frameClass =
  "flex min-w-0 items-center gap-4 rounded-card border border-line bg-surface p-card shadow-card transition duration-150 hover:-translate-y-0.5 hover:shadow-raised sm:p-section";

export function StatCard({ label, value, icon, tone = "accent", to }: StatCardProps) {
  const content = (
    <>
      <span className={`flex size-12 shrink-0 items-center justify-center rounded-card ${toneClass[tone]}`}>
        <Icon name={icon} className="size-6" />
      </span>
      <span className="min-w-0">
        <span className="block text-helper text-muted">{label}</span>
        <span className="block text-heading font-semibold break-words text-navy tabular-nums">
          {value}
        </span>
      </span>
    </>
  );
  return to ? (
    <Link to={to} className={frameClass}>
      {content}
    </Link>
  ) : (
    <div className={frameClass}>{content}</div>
  );
}
