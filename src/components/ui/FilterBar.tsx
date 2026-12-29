import type { ReactNode } from "react";
import { Icon } from "./Icon.tsx";

export function FilterBar({ children }: { children: ReactNode }) {
  return (
    <div
      role="group"
      aria-label="Filtreler"
      className="flex flex-col gap-4 rounded-card border border-line bg-surface p-card shadow-card lg:flex-row lg:items-start lg:px-6"
    >
      <p
        aria-hidden="true"
        className="flex items-center gap-2 text-helper font-semibold text-navy lg:mt-7 lg:h-11 lg:border-r lg:border-line lg:pr-6"
      >
        <Icon name="filter" className="size-5 text-accent" />
        Filtrele
      </p>
      <div className="grid min-w-0 flex-1 items-start gap-4 sm:grid-cols-2 lg:grid-cols-3 [&>p]:self-end">
        {children}
      </div>
    </div>
  );
}

/** Kullanıcının tek şantiyesi varsa seçim yerine o şantiyenin adı gösterilir. */
export function ScopeNote({ name }: { name: string }) {
  return (
    <p className="flex min-h-11 w-fit max-w-full items-center gap-2 rounded-full border border-line bg-surface py-2 pr-4 pl-3 text-helper text-muted">
      <Icon name="pin" className="size-4 text-accent" />
      <span className="min-w-0 truncate">
        Şantiye: <span className="font-semibold text-ink">{name}</span>
      </span>
    </p>
  );
}
