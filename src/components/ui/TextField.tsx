import type { InputHTMLAttributes } from "react";
import { FieldFrame } from "./FieldFrame.tsx";

type TextFieldProps = {
  id: string;
  label: string;
  hint?: string;
  error?: string;
} & Omit<InputHTMLAttributes<HTMLInputElement>, "id">;

export function TextField({
  id,
  label,
  hint,
  error,
  required,
  className = "",
  ...props
}: TextFieldProps) {
  return (
    <FieldFrame id={id} label={label} hint={hint} error={error} required={required}>
      <input
        id={id}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-hata` : hint ? `${id}-ipucu` : undefined}
        className={`control ${className}`}
        {...props}
      />
    </FieldFrame>
  );
}
