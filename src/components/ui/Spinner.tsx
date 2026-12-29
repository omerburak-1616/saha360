type SpinnerProps = {
  label?: string;
  /** Lacivert pafta zemini üzerinde açık renk kullanır. */
  onBrand?: boolean;
};

export function Spinner({ label = "Yükleniyor", onBrand = false }: SpinnerProps) {
  return (
    <p
      role="status"
      className={`inline-flex items-center gap-2 text-helper ${onBrand ? "text-sidebar-muted" : "text-muted"}`}
    >
      <span
        aria-hidden="true"
        className={`size-4 animate-spin rounded-full border-2 ${
          onBrand ? "border-white/20 border-t-spark" : "border-ink/20 border-t-accent"
        }`}
      />
      {label}
    </p>
  );
}
