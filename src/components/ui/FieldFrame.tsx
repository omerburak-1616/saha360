import type { ReactNode } from "react";

type FieldFrameProps = {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  required?: boolean;
  hideLabel?: boolean;
  wide?: boolean;
  children: ReactNode;
};

export function FieldFrame({
  id,
  label,
  hint,
  error,
  required,
  hideLabel = false,
  wide = false,
  children,
}: FieldFrameProps) {
  return (
    <div className={`field flex min-w-0 flex-col gap-2 ${wide ? "field-wide" : ""}`}>
      <label htmlFor={id} className={hideLabel ? "sr-only" : "text-helper font-semibold"}>
        {label}
        {required ? (
          <>
            <span aria-hidden="true" className="text-danger">
              {" "}
              *
            </span>
            <span className="sr-only"> (zorunlu)</span>
          </>
        ) : null}
      </label>
      {children}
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
