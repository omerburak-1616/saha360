import type { ButtonHTMLAttributes } from "react";
import { Icon } from "./Icon.tsx";
import type { IconName } from "./Icon.tsx";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "danger" | "dangerOutline" | "brand" | "brandOutline";
  size?: "md" | "sm";
  icon?: IconName;
};

// brand ve brandOutline yalnızca lacivert pafta zemini üzerinde kullanılır.
const variantClass = {
  primary: "bg-accent text-on-accent shadow-button hover:brightness-110",
  secondary:
    "border border-line bg-surface text-ink shadow-card hover:border-accent hover:text-accent",
  danger: "bg-danger text-on-accent hover:brightness-110",
  dangerOutline: "border border-line bg-surface text-danger hover:border-danger hover:bg-danger/10",
  brand: "bg-sidebar-ink text-sidebar-deep hover:bg-sidebar-muted",
  brandOutline: "border border-white/25 bg-white/10 text-sidebar-ink hover:bg-white/20",
} as const;

// Küçük boy yalnızca fareyle kullanılan genişlikte küçülür; telefonda 44 px kalır.
const sizeClass = {
  md: "min-h-11 px-4 py-2 text-body",
  sm: "min-h-11 px-3 py-1 text-helper sm:min-h-9",
} as const;

export function Button({
  variant = "primary",
  size = "md",
  icon,
  className,
  type = "button",
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={[
        "inline-flex cursor-pointer items-center justify-center gap-2 rounded-control font-semibold whitespace-nowrap",
        "transition duration-150 enabled:active:scale-[0.98]",
        "disabled:cursor-not-allowed disabled:opacity-60",
        sizeClass[size],
        variantClass[variant],
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      {...props}
    >
      {icon ? <Icon name={icon} className={size === "sm" ? "size-4" : "size-5"} /> : null}
      {children}
    </button>
  );
}
