import type { ReactNode } from "react";
import { Icon } from "./Icon.tsx";
import type { IconName } from "./Icon.tsx";

type CardProps = {
  title?: string;
  description?: string;
  icon?: IconName;
  action?: ReactNode;
  className?: string;
  children: ReactNode;
};

export function Card({ title, description, icon, action, className = "", children }: CardProps) {
  return (
    <section
      className={`min-w-0 rounded-card border border-line bg-surface p-card shadow-card sm:p-section ${className}`}
    >
      {title ? (
        <header className="mb-5 flex items-start gap-3">
          {icon ? (
            <span className="flex size-10 shrink-0 items-center justify-center rounded-control bg-accent-soft text-accent">
              <Icon name={icon} />
            </span>
          ) : null}
          <div className="min-w-0 flex-1 self-center">
            <h2 className="type-display text-title text-navy">{title}</h2>
            {description ? <p className="mt-0.5 text-helper text-muted">{description}</p> : null}
          </div>
          {action}
        </header>
      ) : null}
      {children}
    </section>
  );
}
