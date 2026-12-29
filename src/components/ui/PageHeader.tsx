import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { Icon } from "./Icon.tsx";
import type { IconName } from "./Icon.tsx";

type PageHeaderProps = {
  title: string;
  description?: string;
  icon?: IconName;
  /** Form ekranlarında listeye dönüş adresi. */
  back?: string;
  children?: ReactNode;
};

export function PageHeader({ title, description, icon, back, children }: PageHeaderProps) {
  return (
    <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex min-w-0 items-center gap-4">
        {icon ? (
          <span className="blueprint hidden size-14 shrink-0 items-center justify-center rounded-card shadow-card sm:flex">
            <Icon name={icon} className="size-7" />
          </span>
        ) : null}
        <div className="min-w-0">
          {back ? (
            <Link
              to={back}
              className="-my-2 inline-flex min-h-11 items-center gap-1.5 rounded-control text-helper font-semibold text-accent hover:underline"
            >
              <Icon name="arrowLeft" className="size-4" />
              Listeye dön
            </Link>
          ) : null}
          <h1 className="type-display text-heading text-navy">{title}</h1>
          {description ? <p className="mt-1 text-body text-muted">{description}</p> : null}
        </div>
      </div>
      {children}
    </header>
  );
}
