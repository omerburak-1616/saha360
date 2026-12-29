import type { ReactNode } from "react";
import { Icon } from "./Icon.tsx";
import type { IconName } from "./Icon.tsx";

export type BadgeTone = "neutral" | "accent" | "success" | "warning" | "danger";

type BadgeProps = {
  tone?: BadgeTone;
  icon?: IconName;
  children: ReactNode;
};

const toneClass: Record<BadgeTone, string> = {
  neutral: "bg-muted/15 text-ink",
  accent: "bg-accent-soft text-accent",
  success: "bg-success/10 text-success",
  warning: "bg-warning/10 text-warning",
  danger: "bg-danger/10 text-danger",
};

export function Badge({ tone = "neutral", icon, children }: BadgeProps) {
  return (
    <span
      className={`inline-flex w-fit items-center gap-2 rounded-full px-3 py-1 text-helper font-semibold whitespace-nowrap ring-1 ring-current/20 ring-inset ${toneClass[tone]}`}
    >
      {icon ? (
        <Icon name={icon} className="size-4" />
      ) : (
        <span aria-hidden="true" className="size-2 rounded-full bg-current" />
      )}
      {children}
    </span>
  );
}
