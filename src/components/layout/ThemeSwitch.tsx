import { setThemeChoice, useTheme } from "../../lib/theme.ts";
import type { ThemeChoice } from "../../lib/theme.ts";
import { Icon } from "../ui/Icon.tsx";
import type { IconName } from "../ui/Icon.tsx";

const OPTIONS: readonly { value: ThemeChoice; label: string; icon: IconName }[] = [
  { value: "light", label: "Açık", icon: "sun" },
  { value: "dark", label: "Koyu", icon: "moon" },
  { value: "system", label: "Cihaz", icon: "monitor" },
];

export function ThemeSwitch() {
  const { choice } = useTheme();
  return (
    <div role="group" aria-label="Tema" className="grid grid-cols-3 gap-1 rounded-control bg-canvas p-1">
      {OPTIONS.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={choice === option.value}
          onClick={() => setThemeChoice(option.value)}
          className={`flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-lg px-2 text-helper transition-colors duration-150 ${
            choice === option.value
              ? "bg-surface font-semibold text-accent shadow-card"
              : "text-muted hover:text-ink"
          }`}
        >
          <Icon name={option.icon} className="size-4" />
          {option.label}
        </button>
      ))}
    </div>
  );
}
