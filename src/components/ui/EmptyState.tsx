import type { ReactNode } from "react";
import { Icon } from "./Icon.tsx";
import type { IconName } from "./Icon.tsx";

type EmptyStateProps = {
  title: string;
  description: string;
  icon?: IconName;
  action?: ReactNode;
};

export function EmptyState({ title, description, icon = "inbox", action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center rounded-card border border-line bg-surface px-4 py-12 text-center shadow-card">
      <span aria-hidden="true" className="relative mb-6 flex h-20 w-28 items-center justify-center">
        <span className="absolute size-16 -translate-x-6 -rotate-12 rounded-card border border-line bg-subtle" />
        <span className="absolute size-16 translate-x-6 rotate-12 rounded-card border border-line bg-subtle" />
        <span className="blueprint relative flex size-18 items-center justify-center rounded-card shadow-raised">
          <Icon name={icon} className="size-8" />
        </span>
      </span>
      <p className="type-display text-title text-navy">{title}</p>
      <p className="mt-1 max-w-md text-body text-muted">{description}</p>
      {action ? <div className="mt-6">{action}</div> : null}
    </div>
  );
}
