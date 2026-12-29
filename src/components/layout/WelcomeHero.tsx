import type { ReactNode } from "react";
import { useSession } from "../../features/auth/session-state.ts";
import { formatTrToday, istanbulHour } from "../../lib/format.ts";
import { Icon } from "../ui/Icon.tsx";
import { BlueprintArt } from "./BlueprintArt.tsx";

function greeting(): string {
  const hour = istanbulHour();
  if (hour >= 5 && hour < 12) {
    return "Günaydın";
  }
  return hour >= 12 && hour < 18 ? "İyi günler" : "İyi akşamlar";
}

type WelcomeHeroProps = {
  description: string;
  /** Rolün en sık yaptığı işler. */
  children?: ReactNode;
};

/** Her rolün açılış ekranındaki karşılama alanı. */
export function WelcomeHero({ description, children }: WelcomeHeroProps) {
  const { profile } = useSession();
  const firstName = profile?.full_name.trim().split(/\s+/)[0] ?? "";
  return (
    <section className="blueprint relative overflow-hidden rounded-card px-5 py-7 shadow-raised sm:px-8 sm:py-9">
      <BlueprintArt className="absolute right-6 -bottom-1 hidden h-[92%] lg:block" />
      <div className="relative max-w-2xl">
        <p className="flex items-center gap-2 text-helper font-semibold text-sidebar-muted">
          <Icon name="calendar" className="size-4 text-spark" />
          {formatTrToday()}
        </p>
        <h1 className="type-display mt-3 text-[clamp(1.75rem,1.4rem+1.6vw,2.5rem)] leading-[1.15]">
          {firstName ? `${greeting()}, ${firstName}` : greeting()}
        </h1>
        <p className="mt-2 max-w-lg text-body text-sidebar-muted">{description}</p>
        {children ? <div className="mt-6 flex flex-wrap gap-3">{children}</div> : null}
      </div>
    </section>
  );
}
