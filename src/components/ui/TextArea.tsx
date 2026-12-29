import type { TextareaHTMLAttributes } from "react";
import { FieldFrame } from "./FieldFrame.tsx";

type TextAreaProps = {
  id: string;
  label: string;
  hint?: string;
  error?: string;
} & Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "id">;

export function TextArea({
  id,
  label,
  hint,
  error,
  required,
  className = "",
  rows = 5,
  ...props
}: TextAreaProps) {
  return (
    <FieldFrame id={id} label={label} hint={hint} error={error} required={required} wide>
      <textarea
        id={id}
        rows={rows}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-hata` : hint ? `${id}-ipucu` : undefined}
        className={`control ${className}`}
        {...props}
      />
    </FieldFrame>
  );
}
