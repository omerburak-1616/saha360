import type { ButtonHTMLAttributes } from "react";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "danger";
};

const variantClass = {
  primary: "bg-accent text-surface hover:opacity-90",
  secondary: "border border-ink/15 bg-surface text-ink hover:bg-canvas",
  danger: "bg-danger text-surface hover:opacity-90",
} as const;

export function Button({
  variant = "primary",
  className,
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={[
        "inline-flex items-center justify-center rounded-card px-4 py-2 text-body font-semibold",
        "disabled:cursor-not-allowed disabled:opacity-60",
        variantClass[variant],
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      {...props}
    />
  );
}
