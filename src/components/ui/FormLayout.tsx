import type { ReactNode } from "react";
import { Card } from "./Card.tsx";
import { Icon } from "./Icon.tsx";
import type { IconName } from "./Icon.tsx";

type FormLayoutProps = {
  icon: IconName;
  /** Kayıttan önce bilinmesi gereken kurallar. */
  tips: readonly string[];
  children: ReactNode;
};

export function FormLayout({ icon, tips, children }: FormLayoutProps) {
  return (
    <div className="grid items-start gap-section lg:grid-cols-[minmax(0,1fr)_20rem]">
      <Card>{children}</Card>
      <aside className="blueprint rounded-card p-section shadow-card lg:sticky lg:top-24">
        <span className="flex size-12 items-center justify-center rounded-control bg-white/10 ring-1 ring-white/20 ring-inset">
          <Icon name={icon} className="size-6" />
        </span>
        <h2 className="type-display mt-5 text-title">Kaydetmeden önce</h2>
        <ul className="mt-3 flex flex-col gap-3 text-helper text-sidebar-muted">
          {tips.map((tip) => (
            <li key={tip} className="flex items-start gap-2.5">
              <Icon name="check" className="mt-0.5 size-4 text-spark" />
              {tip}
            </li>
          ))}
        </ul>
      </aside>
    </div>
  );
}
