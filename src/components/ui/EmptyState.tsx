type EmptyStateProps = {
  title: string;
  description: string;
};

export function EmptyState({ title, description }: EmptyStateProps) {
  return (
    <div className="rounded-card border border-dashed border-ink/20 px-4 py-8 text-center">
      <p className="text-body font-semibold">{title}</p>
      <p className="mt-2 text-helper text-muted">{description}</p>
    </div>
  );
}
