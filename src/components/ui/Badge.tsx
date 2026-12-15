import type { ReactNode } from "react";

type BadgeTone = "neutral" | "accent" | "success" | "danger";

type BadgeProps = {
  tone?: BadgeTone;
  children: ReactNode;
};

const toneClass: Record<BadgeTone, string> = {
  neutral: "bg-canvas text-ink",
  accent: "bg-accent/10 text-accent",
  success: "bg-success/10 text-success",
  danger: "bg-danger/10 text-danger",
};

export function Badge({ tone = "neutral", children }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-card px-2 py-2 text-helper font-semibold ${toneClass[tone]}`}
    >
      {children}
    </span>
  );
}
