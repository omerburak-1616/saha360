import type { ReactNode } from "react";
import { Icon } from "./Icon.tsx";

type AlertProps = {
  tone?: "danger" | "info" | "warning";
  children: ReactNode;
};

const frameClass = {
  danger: "border-danger/30 bg-danger/8",
  info: "border-accent/25 bg-accent-soft",
  warning: "border-warning/30 bg-warning/8",
} as const;

const iconClass = {
  danger: "bg-danger/15 text-danger",
  info: "bg-accent/15 text-accent",
  warning: "bg-warning/15 text-warning",
} as const;

export function Alert({ tone = "danger", children }: AlertProps) {
  return (
    <div
      role={tone === "danger" ? "alert" : undefined}
      className={`flex items-start gap-3 rounded-card border p-3 text-body text-ink ${frameClass[tone]}`}
    >
      <span
        className={`flex size-8 shrink-0 items-center justify-center rounded-control ${iconClass[tone]}`}
      >
        <Icon name={tone === "info" ? "info" : "alert"} />
      </span>
      <p className="min-w-0 flex-1 py-1">{children}</p>
    </div>
  );
}
