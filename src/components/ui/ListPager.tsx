import { Button } from "./Button.tsx";

type ListPagerProps = {
  page: number;
  hasMore: boolean;
  disabled?: boolean;
  onPrevious: () => void;
  onNext: () => void;
};

export function ListPager({
  page,
  hasMore,
  disabled = false,
  onPrevious,
  onNext,
}: ListPagerProps) {
  return (
    <div className="flex flex-wrap items-center gap-4">
      <Button variant="secondary" disabled={disabled || page === 0} onClick={onPrevious}>
        Önceki
      </Button>
      <p className="text-helper text-muted">Sayfa {page + 1}</p>
      <Button variant="secondary" disabled={disabled || !hasMore} onClick={onNext}>
        Sonraki
      </Button>
    </div>
  );
}
