import type { InputHTMLAttributes } from "react";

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
  className,
  ...props
}: TextFieldProps) {
  const describedBy = error ? `${id}-hata` : hint ? `${id}-ipucu` : undefined;

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-body font-semibold">
        {label}
        {required ? (
          <span className="font-normal text-muted"> (zorunlu)</span>
        ) : null}
      </label>
      <input
        id={id}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={[
          "w-full rounded-card border border-ink/20 bg-surface px-4 py-2 text-body text-ink",
          className,
        ]
          .filter(Boolean)
          .join(" ")}
        {...props}
      />
      {error ? (
        <p id={`${id}-hata`} className="text-helper text-danger">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-ipucu`} className="text-helper text-muted">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
