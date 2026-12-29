import type { ReactNode } from "react";
import { Icon } from "./Icon.tsx";

type AlertProps = {
  tone?: "danger" | "info" | "warning";
  children: ReactNode;
};

const toneClass = {
  danger: "border-danger/40 bg-danger/10 text-danger",
  info: "border-accent/30 bg-accent-soft text-ink",
  warning: "border-warning/40 bg-warning/10 text-warning",
} as const;

export function Alert({ tone = "danger", children }: AlertProps) {
  return (
    <div
      role={tone === "danger" ? "alert" : undefined}
      className={`flex items-start gap-3 rounded-card border px-4 py-3 text-body ${toneClass[tone]}`}
    >
      <Icon name={tone === "info" ? "info" : "alert"} className="mt-0.5 size-5" />
      <p className="min-w-0 flex-1">{children}</p>
    </div>
  );
}
