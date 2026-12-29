import type { ButtonHTMLAttributes } from "react";
import { Icon } from "./Icon.tsx";
import type { IconName } from "./Icon.tsx";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "danger" | "dangerOutline";
  size?: "md" | "sm";
  icon?: IconName;
};

const variantClass = {
  primary: "bg-accent text-on-accent shadow-card hover:brightness-110",
  secondary: "border border-line bg-surface text-ink hover:border-accent hover:bg-accent-soft",
  danger: "bg-danger text-on-accent shadow-card hover:brightness-110",
  dangerOutline: "border border-line bg-surface text-danger hover:border-danger hover:bg-danger/10",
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
        "inline-flex cursor-pointer items-center justify-center gap-2 rounded-card font-semibold whitespace-nowrap",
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
