import type { ReactNode } from "react";

type CardProps = {
  title?: string;
  children: ReactNode;
};

export function Card({ title, children }: CardProps) {
  return (
    <section className="min-w-0 rounded-card bg-surface p-card">
      {title ? <h2 className="mb-4 text-body font-semibold">{title}</h2> : null}
      {children}
    </section>
  );
}
