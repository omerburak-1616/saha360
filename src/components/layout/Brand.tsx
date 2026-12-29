import { Icon } from "../ui/Icon.tsx";

type BrandProps = {
  caption?: string;
  iconOnly?: boolean;
};

export function Brand({ caption, iconOnly = false }: BrandProps) {
  return (
    <span className="flex items-center gap-3 whitespace-nowrap">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-card bg-accent text-on-accent">
        <Icon name="building" className="size-6" />
      </span>
      <span className={`transition-opacity duration-150 ${iconOnly ? "opacity-0" : "opacity-100"}`}>
        <span className="block text-title font-semibold">Saha360</span>
        {caption ? <span className="block text-helper opacity-80">{caption}</span> : null}
      </span>
    </span>
  );
}
