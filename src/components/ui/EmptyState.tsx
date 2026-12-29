import type { ReactNode } from "react";
import { Icon } from "./Icon.tsx";

type EmptyStateProps = {
  title: string;
  description: string;
  action?: ReactNode;
};

export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center rounded-card border border-dashed border-field bg-surface px-4 py-8 text-center">
      <span className="mb-4 flex size-12 items-center justify-center rounded-full bg-accent-soft text-accent">
        <Icon name="inbox" className="size-6" />
      </span>
      <p className="text-body font-semibold">{title}</p>
      <p className="mt-1 max-w-md text-helper text-muted">{description}</p>
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}
