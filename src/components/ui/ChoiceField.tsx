import type { ReactNode, SelectHTMLAttributes } from "react";
import type { BadgeTone } from "./Badge.tsx";
import { FieldFrame } from "./FieldFrame.tsx";

type ChoiceFieldProps = {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  hideLabel?: boolean;
  /** Verilirse seçim, seçili durumun renginde bir rozet gibi görünür. */
  tone?: BadgeTone;
  children: ReactNode;
} & Omit<SelectHTMLAttributes<HTMLSelectElement>, "id" | "children">;

export function ChoiceField({
  id,
  label,
  hint,
  error,
  hideLabel,
  tone,
  required,
  className = "",
  children,
  ...props
}: ChoiceFieldProps) {
  return (
    <FieldFrame
      id={id}
      label={label}
      hint={hint}
      error={error}
      required={required}
      hideLabel={hideLabel}
    >
      <select
        id={id}
        required={required}
        data-tone={tone}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-hata` : hint ? `${id}-ipucu` : undefined}
        className={`control cursor-pointer ${className}`}
        {...props}
      >
        {children}
      </select>
    </FieldFrame>
  );
}
