import type { ReactNode } from "react";

export function FilterBar({ children }: { children: ReactNode }) {
  return (
    <div
      role="group"
      aria-label="Filtreler"
      className="grid items-start gap-4 rounded-card border border-line bg-surface p-card shadow-card sm:grid-cols-2 lg:grid-cols-3"
    >
      {children}
    </div>
  );
}
