type SkeletonProps = {
  variant?: "table" | "form" | "stats";
};

const ROWS = [0, 1, 2, 3, 4];

export function Skeleton({ variant = "table" }: SkeletonProps) {
  return (
    <div role="status">
      <span className="sr-only">Yükleniyor</span>
      {variant === "stats" ? (
        <div aria-hidden="true" className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {ROWS.slice(0, 4).map((row) => (
            <div
              key={row}
              className="flex h-40 flex-col justify-between rounded-card border border-line bg-surface p-card"
            >
              <div className="skeleton size-11" />
              <div className="skeleton h-8 w-1/2" />
            </div>
          ))}
        </div>
      ) : (
        <div
          aria-hidden="true"
          className="overflow-hidden rounded-card border border-line bg-surface shadow-card"
        >
          <div className="border-b border-line p-card sm:px-6">
            <div className="skeleton h-6 w-40" />
          </div>
          <div className="flex flex-col gap-5 p-card sm:p-section">
            {ROWS.map((row) =>
              variant === "form" ? (
                <div key={row} className="flex max-w-xl flex-col gap-2">
                  <div className="skeleton h-4 w-24" />
                  <div className="skeleton h-11" />
                </div>
              ) : (
                <div key={row} className="flex items-center gap-4">
                  <div className="skeleton size-9 shrink-0" />
                  <div className="skeleton h-5 w-1/4" />
                  <div className="skeleton h-5 flex-1" />
                  <div className="skeleton h-5 w-1/6" />
                </div>
              ),
            )}
          </div>
        </div>
      )}
    </div>
  );
}
