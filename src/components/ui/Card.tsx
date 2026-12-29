import type { ReactNode } from "react";

type CardProps = {
  title?: string;
  description?: string;
  className?: string;
  children: ReactNode;
};

export function Card({ title, description, className = "", children }: CardProps) {
  return (
    <section
      className={`min-w-0 rounded-card border border-line bg-surface p-card shadow-card sm:p-section ${className}`}
    >
      {title ? (
        <header className="mb-4">
          <h2 className="text-title font-semibold text-navy">{title}</h2>
          {description ? <p className="mt-1 text-helper text-muted">{description}</p> : null}
        </header>
      ) : null}
      {children}
    </section>
  );
}
