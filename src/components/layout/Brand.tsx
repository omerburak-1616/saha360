type BrandProps = {
  caption?: string;
  iconOnly?: boolean;
};

export function Brand({ caption, iconOnly = false }: BrandProps) {
  return (
    <span className="flex items-center gap-3 whitespace-nowrap">
      <svg
        aria-hidden="true"
        viewBox="0 0 40 40"
        fill="none"
        strokeWidth={3}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="size-10 shrink-0"
      >
        <rect width="40" height="40" rx="10" className="fill-accent" />
        <path
          className="stroke-on-accent"
          d="M20 7a13 13 0 1 1-11.3 6.5M14 26v-5M20 26V14M26 26v-8"
        />
      </svg>
      <span className={`transition-opacity duration-150 ${iconOnly ? "opacity-0" : "opacity-100"}`}>
        <span className="type-display block text-title">Saha360</span>
        {caption ? <span className="block text-helper opacity-75">{caption}</span> : null}
      </span>
    </span>
  );
}
