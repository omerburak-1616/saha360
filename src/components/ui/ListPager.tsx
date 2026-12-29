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
    <nav aria-label="Sayfalar" className="flex items-center justify-between gap-4 sm:justify-end">
      <Button
        variant="secondary"
        icon="arrowLeft"
        disabled={disabled || page === 0}
        onClick={onPrevious}
      >
        Önceki
      </Button>
      <p className="text-helper font-semibold text-muted tabular-nums">Sayfa {page + 1}</p>
      <Button
        variant="secondary"
        icon="arrowRight"
        className="flex-row-reverse"
        disabled={disabled || !hasMore}
        onClick={onNext}
      >
        Sonraki
      </Button>
    </nav>
  );
}
