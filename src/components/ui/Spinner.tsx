type SpinnerProps = {
  label?: string;
};

export function Spinner({ label = "Yükleniyor" }: SpinnerProps) {
  return (
    <p role="status" className="inline-flex items-center gap-2 text-helper text-muted">
      <span
        aria-hidden="true"
        className="size-4 animate-spin rounded-full border-2 border-ink/20 border-t-accent"
      />
      {label}
    </p>
  );
}
