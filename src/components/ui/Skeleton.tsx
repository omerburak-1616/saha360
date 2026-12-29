type SkeletonProps = {
  variant?: "table" | "form" | "stats";
};

const ROWS = [0, 1, 2, 3, 4];

export function Skeleton({ variant = "table" }: SkeletonProps) {
  return (
    <div role="status">
      <span className="sr-only">Yükleniyor</span>
      {variant === "stats" ? (
        <div aria-hidden="true" className="grid gap-4 sm:grid-cols-3">
          {ROWS.slice(0, 3).map((row) => (
            <div key={row} className="skeleton h-24" />
          ))}
        </div>
      ) : (
        <div
          aria-hidden="true"
          className="flex flex-col gap-4 rounded-card border border-line bg-surface p-card sm:p-section"
        >
          {ROWS.map((row) =>
            variant === "form" ? (
              <div key={row} className="flex max-w-xl flex-col gap-2">
                <div className="skeleton h-4 w-24" />
                <div className="skeleton h-11" />
              </div>
            ) : (
              <div key={row} className="flex gap-4">
                <div className="skeleton h-6 w-1/4" />
                <div className="skeleton h-6 flex-1" />
                <div className="skeleton h-6 w-1/6" />
              </div>
            ),
          )}
        </div>
      )}
    </div>
  );
}
